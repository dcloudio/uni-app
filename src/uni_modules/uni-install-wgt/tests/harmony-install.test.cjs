// Execute the actual Harmony coordinator and Worker with real temporary files.
// Only Runtime, crypto and platform ZIP/Zstandard entry points are substituted.
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const vm = require('node:vm');
const crypto = require('node:crypto');
const { stripTypeScriptTypes } = require('node:module');
const plugin = path.resolve(__dirname, '..');
const appId = '__UNI__HARMONY';

function preprocess(source, jsvm = true) {
  const enabled = new Set(['APP-HARMONY', ...(jsvm ? ['APP-HARMONY-JSVM'] : [])]);
  const active = [true];
  const result = [];
  for (const line of source.split('\n')) {
    const directive = line.match(/^\s*\/\/ #(ifdef|ifndef) (\S+)/);
    if (directive) {
      active.push(active.at(-1) && (enabled.has(directive[2]) === (directive[1] === 'ifdef')));
    } else if (/^\s*\/\/ #endif/.test(line)) {
      assert.ok(active.length > 1);
      active.pop();
    } else if (active.at(-1)) result.push(line);
  }
  assert.equal(active.length, 1);
  return result.join('\n').replace(/^import [\s\S]*? from ['"][^'"\n]+['"]\s*;?/gm, '')
    .replace(/^export /gm, '');
}
class JSONObject {
  constructor(value) { Object.assign(this, value); }
  static keys(value) { return Object.keys(value); }
  getString(key) { return typeof this[key] === 'string' ? this[key] : null; }
  getNumber(key) { return typeof this[key] === 'number' ? this[key] : null; }
  getBoolean(key) { return typeof this[key] === 'boolean' ? this[key] : null; }
  getArray(key) { return Array.isArray(this[key]) ? this[key] : null; }
  getJSON(key) {
    const value = this[key];
    return value && typeof value === 'object' && !Array.isArray(value) ? new JSONObject(value) : null;
  }
}
function manifest(name) {
  return { id: appId, version: { name, code: name.replaceAll('.', '') }, 'uni-app-x': { compilerRuleVersion: 2 } };
}
function harness(t, { jsvmMacro = false, syncDebug = false, compilerRuleVersion = 2 } = {}) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'harmony-install-'));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  const appRoot = path.join(root, 'apps', 'HBuilder');
  const cacheRoot = path.join(root, 'cache');
  const stagingRoot = path.join(cacheRoot, 'uni-app-x-wgt', 'staging');
  const initialPath = path.join(root, 'resfile', 'www');
  function writeTree(dir, files) {
    for (const [relative, contents] of Object.entries(files)) {
      const dest = path.join(dir, relative);
      fs.mkdirSync(path.dirname(dest), { recursive: true });
      fs.writeFileSync(dest, contents);
    }
  }
  writeTree(initialPath, { 'manifest.json': JSON.stringify(manifest('1.0.0')), 'app-config.js': 'config-A', 'app-service.js': 'service-A', 'static/deleted.txt': 'old' });
  let executingPath = initialPath;
  let executingVersion = '1.0.0';
  let selectedPath = initialPath;
  let rejectRuntime = false;
  let decompressError = false;
  let copyError = false;
  let createError = false;
  let postError = false;
  let renameError = false;
  let unzipThrow = false;
  let unzipCalls = 0;
  const jobs = [];
  const zips = [];
  const snapshots = [];
  const workers = [];
  const commits = [];
  const renames = [];
  const nativeFs = {
    accessSync: fs.existsSync,
    lstatSync: fs.lstatSync,
    statSync: fs.statSync,
    listFileSync: fs.readdirSync,
    readTextSync: (p) => fs.readFileSync(p, 'utf8'),
    mkdirSync: (p, recursive) => fs.mkdirSync(p, { recursive }),
    unlinkSync: fs.unlinkSync,
    copyFileSync(from, to) {
      if (copyError === true || (typeof copyError === 'string' && from.includes(copyError))) throw new Error('injected copy failure');
      fs.copyFileSync(from, to);
    },
    renameSync(from, to) {
      if (renameError === 'cross-device' && path.dirname(to) === appRoot) throw new Error('Cross-device link');
      if (renameError && renameError !== 'cross-device') throw new Error('injected rename failure');
      fs.renameSync(from, to);
      renames.push({ from: path.normalize(from), to: path.normalize(to) });
    },
  };
  const fileManager = {
    rmdirSync: (p) => fs.rmSync(p, { recursive: true }),
    unzip(options) {
      unzipCalls++;
      if (unzipThrow) throw new Error('injected unzip exception');
      zips.push(options);
    },
  };
  const context = vm.createContext({
    console,
    getEnv: () => ({ CACHE_PATH: cacheRoot }),
    fs: nativeFs,
    util: { generateRandomUUID: crypto.randomUUID, TextEncoder: class { encodeInto(value) { return new TextEncoder().encode(value); } } },
    cryptoFramework: { createMd() {
      const hash = crypto.createHash('md5');
      return { updateSync: ({ data }) => hash.update(data), digestSync: () => ({ data: hash.digest() }) };
    } },
    UTS: { JSON: { parseObject: (s) => { try { return new JSONObject(JSON.parse(s)); } catch { return null; } } } },
    UTSJSONObject: JSONObject,
    WorkerTaskImpl: class {},
    UniError: class extends Error {},
    SourceError: class extends Error {},
    JSON: { stringify: JSON.stringify, parseObject: (s) => { try { return new JSONObject(JSON.parse(s)); } catch { return null; } } },
    UTSHarmony: {
      getAppId: () => appId,
      getAppWgtVersion: () => executingVersion,
      getSelectedWgtResourcePath: () => executingPath,
      getUniCompilerRuleVersion: () => compilerRuleVersion,
      isSyncDebug: () => syncDebug,
      getAppRootPath: () => appRoot,
      convert2AbsFullPath: (p) => p === 'unresolvable' ? '' : p.replace(/^unifile:\/\/cache\//, cacheRoot + '/').replace(/^file:\/\//, ''),
      setAppPath(id, version, p) {
        assert.equal(id, appId);
        if (rejectRuntime) return 1;
        selectedPath = p;
        commits.push({ version, path: p });
        return 0;
      },
    },
    uni: {
      getFileSystemManager: () => fileManager,
      __zstdDecompressFile(from, to) {
        if (decompressError === 'return-failure') {
          return { success: false, errCode: 9010002, errMsg: 'injected zstd failure result', outputPath: to };
        }
        if (decompressError) throw new Error('injected zstd exception');
        fs.copyFileSync(from, to);
        return { success: true, errCode: 0, errMsg: '', outputPath: to };
      },
      createWorker() {
        if (createError) throw new Error('injected create failure');
        const task = new context.InstallWgtWorker();
        const worker = {
          terminated: false,
          onMessage(cb) { this.message = cb; },
          onError(cb) { this.error = cb; },
          postMessage(message) {
            if (postError) throw new Error('injected post failure');
            snapshots.push(structuredClone(message));
            jobs.push(() => { if (!worker.terminated) task.onMessage(structuredClone(message)); });
          },
          terminate() { this.terminated = true; },
        };
        task.postMessage = (message) => jobs.push(() => { if (!worker.terminated) worker.message(structuredClone(message)); });
        workers.push(worker);
        return worker;
      },
    },
  });
  vm.runInContext('Number.prototype.toInt = function () { return Math.trunc(this); };', context);
  for (const file of ['utssdk/unierror.uts', 'utssdk/interface.uts', 'utssdk/harmony-message.uts', 'workers/install-wgt-worker.uts', 'utssdk/index.uts']) {
    const code = stripTypeScriptTypes(preprocess(fs.readFileSync(path.join(plugin, file), 'utf8'), jsvmMacro));
    vm.runInContext(code, context, { filename: file });
  }
  context.InstallWgtWorker = vm.runInContext('InstallWgtWorker', context);
  const installWgt = vm.runInContext('installWgt', context);
  const pump = () => { while (jobs.length) jobs.shift()(); };
  function input(version, delta = null, files = {}) {
    const meta = manifest(version);
    if (delta) meta['app-wgtu'] = delta;
    const contents = { 'manifest.json': JSON.stringify(meta), ...(!delta ? { 'app-config.js': `config-${version}`, 'app-service.js': `service-${version}` } : {}), ...files };
    const p = path.join(root, `input-${crypto.randomUUID()}.wgt`);
    fs.writeFileSync(p, JSON.stringify(contents));
    return p;
  }
  function extract(fail = false) {
    const zip = zips.shift();
    assert.ok(zip, 'Worker reached async unzip');
    if (fail) zip.fail(fail === 'no-message' ? {} : { errMsg: 'injected unzip failure' });
    else {
      writeTree(zip.targetPath, JSON.parse(fs.readFileSync(zip.zipFilePath, 'utf8')));
      zip.success({});
    }
    pump();
  }
  return { root, appRoot, cacheRoot, stagingRoot, initialPath, input, installWgt, pump, extract, snapshots, commits, workers, renames,
    set rejectRuntime(value) { rejectRuntime = value; },
    set decompressError(value) { decompressError = value; },
    set copyError(value) { copyError = value; },
    set createError(value) { createError = value; },
    set postError(value) { postError = value; },
    set renameError(value) { renameError = value; },
    set unzipThrow(value) { unzipThrow = value; },
    get unzipCalls() { return unzipCalls; },
    removeZstdProvider() { context.uni.__zstdDecompressFile = undefined; },
    restart() { executingPath = selectedPath; executingVersion = JSON.parse(fs.readFileSync(path.join(selectedPath, 'manifest.json'))).version.name; },
  };
}

test('Harmony: full install then queued differential uses installed base before restart', (t) => {
  const h = harness(t);
  const calls = [];
  h.installWgt({ filePath: `file://${h.input('1.1.0', null, { 'static/deleted.txt': 'B' })}`, success: () => calls.push('B'), complete: () => calls.push('B-complete') });
  h.installWgt({ filePath: h.input('1.2.0', { baseVersion: '1.1.0', deleteFiles: ['/static/deleted.txt'] }, { 'static/new.txt': 'C', 'app-service.js': 'service-C' }), success: () => calls.push('C') });
  h.pump();
  assert.equal(h.snapshots.length, 1, 'second request waits for async extraction');
  assert.equal(h.commits.length, 0);
  h.extract();
  assert.equal(h.snapshots[1].runtimeAppVersion, '1.1.0');
  assert.equal(h.snapshots[1].currentResourcePath, h.commits[0].path);
  assert.equal(path.normalize(h.snapshots[0].stagingRoot), h.stagingRoot);
  h.extract();
  assert.deepEqual(calls, ['B', 'B-complete', 'C']);
  const installed = h.commits[1].path;
  assert.equal(fs.readFileSync(`${installed}/app-config.js`, 'utf8'), 'config-1.1.0');
  assert.equal(fs.readFileSync(`${installed}/app-service.js`, 'utf8'), 'service-C');
  assert.equal(fs.existsSync(`${installed}/static/deleted.txt`), false);
  assert.equal(fs.readFileSync(`${installed}/static/new.txt`, 'utf8'), 'C');
  assert.equal(fs.readFileSync(`${h.initialPath}/app-service.js`, 'utf8'), 'service-A');
  const handoffs = h.renames.filter(({ to }) => path.dirname(to) === h.appRoot);
  assert.equal(handoffs.length, 2);
  assert.ok(handoffs.every(({ from }) => from.startsWith(h.stagingRoot + path.sep)));
  assert.equal(fs.existsSync(`${h.appRoot}/.install-staging`), false);
  assert.deepEqual(fs.readdirSync(h.stagingRoot), []);
  assert.ok(h.workers.every((w) => w.terminated));
  h.restart();
  h.installWgt({ filePath: h.input('1.3.0', { baseVersion: '1.2.0' }) });
  h.pump();
  assert.equal(h.snapshots[2].runtimeAppVersion, '1.2.0');
  assert.equal(h.snapshots[2].currentResourcePath, installed);
  h.extract();
  assert.equal(h.commits.length, 3);
});

test('Harmony: first differential copies packaged resources and preserves old tree', (t) => {
  const h = harness(t);
  h.installWgt({ filePath: h.input('1.0.1', { baseVersion: '1.0.0', deleteFiles: ['/static/deleted.txt'] }, { 'static/new.txt': 'new' }) });
  h.pump(); h.extract();
  assert.equal(h.commits.length, 1);
  assert.equal(fs.existsSync(`${h.initialPath}/static/deleted.txt`), true);
  assert.equal(fs.existsSync(`${h.commits[0].path}/static/deleted.txt`), false);
});

test('Harmony: cross-filesystem final rename fails without copying and releases queue', (t) => {
  const h = harness(t);
  const failures = [];
  h.renameError = 'cross-device';
  h.installWgt({ filePath: h.input('1.1.0'), fail: (e) => failures.push(e.errCode) });
  h.pump(); h.extract();
  assert.deepEqual(failures, [103604]);
  assert.equal(h.commits.length, 0);
  assert.deepEqual(fs.readdirSync(h.appRoot), []);
  assert.deepEqual(fs.readdirSync(h.stagingRoot), []);
  assert.equal(fs.readFileSync(`${h.initialPath}/app-service.js`, 'utf8'), 'service-A');
  h.renameError = false;
  h.installWgt({ filePath: h.input('1.1.0') });
  h.pump(); h.extract();
  assert.equal(h.commits.length, 1);
});

test('Harmony: sync-debug flag does not reject installation or skip versioned registration', (t) => {
  const h = harness(t, { syncDebug: true });
  const calls = [];
  h.installWgt({ filePath: h.input('1.1.0'), success: () => calls.push('full') });
  h.installWgt({ filePath: h.input('1.2.0', { baseVersion: '1.1.0' }), success: () => calls.push('delta') });
  h.pump(); h.extract(); h.extract();
  assert.deepEqual(calls, ['full', 'delta']);
  assert.equal(h.commits.length, 2);
  assert.equal(h.snapshots[1].runtimeAppVersion, '1.1.0');
  assert.equal(h.snapshots[1].currentResourcePath, h.commits[0].path);
  assert.match(h.commits[1].path, /\/[a-f0-9]{32}\/www$/);
  assert.deepEqual(fs.readdirSync(h.stagingRoot), []);
});

test('Harmony: compiler rule mismatch uses the shared WGT check rather than a snapshot rejection', (t) => {
  const h = harness(t, { compilerRuleVersion: -1 });
  const failures = [];
  h.installWgt({ filePath: h.input('1.1.0'), fail: (e) => failures.push(e.errCode) });
  h.pump(); h.extract();
  assert.deepEqual(failures, [103619]);
  assert.equal(h.commits.length, 0);
});

test('Harmony: synchronous Zstandard failure result cleans transaction and releases queue without throwing', (t) => {
  const h = harness(t);
  const failures = [];
  h.decompressError = 'return-failure';
  h.installWgt({ filePath: h.input('1.1.0'), fail: (e) => failures.push(e) });
  h.pump();
  assert.equal(failures.length, 1);
  assert.equal(failures[0].errCode, 103606);
  assert.equal(failures[0].errMsg, 'injected zstd failure result');
  assert.equal(h.unzipCalls, 0);
  assert.deepEqual(fs.readdirSync(h.stagingRoot), []);
  h.decompressError = false;
  h.installWgt({ filePath: h.input('1.1.0') });
  h.pump(); h.extract();
  assert.equal(h.commits.length, 1);
});

test('Harmony: rejected Runtime commit keeps directory and does not advance next base', (t) => {
  const h = harness(t);
  const failures = [];
  h.rejectRuntime = true;
  h.installWgt({ filePath: h.input('1.1.0'), fail: (e) => failures.push(e.errCode) });
  h.installWgt({ filePath: h.input('1.0.1', { baseVersion: '1.0.0' }) });
  h.pump(); h.extract();
  assert.deepEqual(failures, [103605]);
  assert.equal(h.commits.length, 0, 'rejected Runtime registration must not commit');
  assert.equal(h.snapshots[1].runtimeAppVersion, '1.0.0');
  assert.equal(h.snapshots[1].currentResourcePath, h.initialPath);
  assert.ok(fs.readdirSync(h.appRoot).some((p) => /^[a-f0-9]{32}$/.test(p)));
  h.rejectRuntime = false;
  h.extract();
  assert.equal(h.commits.length, 1);
});

for (const [kind, code] of [['decompressError', 103606], ['unzipThrow', 103607], ['copyError', 103623], ['renameError', 103604]]) {
  test(`Harmony: ${kind} cleans transaction and allows next request`, (t) => {
    const h = harness(t);
    const failures = [];
    h[kind] = true;
    h.installWgt({ filePath: h.input('1.0.1', { baseVersion: '1.0.0' }), fail: (e) => failures.push(e.errCode) });
    h.pump();
    if (kind === 'copyError' || kind === 'renameError') h.extract();
    assert.deepEqual(failures, [code]);
    assert.deepEqual(fs.readdirSync(h.stagingRoot), []);
    assert.equal(h.commits.length, 0);
    h[kind] = false;
    h.installWgt({ filePath: h.input('1.1.0') });
    h.pump(); h.extract();
    assert.equal(h.commits.length, 1);
  });
}

test('Harmony: asynchronous ZIP failure releases queue', (t) => {
  const h = harness(t);
  const failures = [];
  h.installWgt({ filePath: h.input('1.1.0'), fail: (e) => failures.push(e.errCode) });
  h.installWgt({ filePath: h.input('1.2.0') });
  h.pump(); h.extract(true); h.extract();
  assert.deepEqual(failures, [103607]);
  assert.equal(h.commits[0].version, '1.2.0');
});

for (const kind of ['createError', 'postError']) {
  test(`Harmony: ${kind} finishes callbacks and releases queue`, (t) => {
    const h = harness(t);
    const failures = [];
    h[kind] = true;
    h.installWgt({ filePath: h.input('1.1.0'), fail: (e) => failures.push(e.errCode) });
    assert.deepEqual(failures, [103612]);
    assert.ok(h.workers.every((w) => w.terminated));
    h[kind] = false;
    h.installWgt({ filePath: h.input('1.1.0') });
    h.pump(); h.extract();
    assert.equal(h.commits.length, 1);
  });
}

for (const callback of ['success', 'complete']) {
  test(`Harmony: throwing ${callback} still advances queue`, (t) => {
    const h = harness(t);
    const calls = [];
    h.installWgt({ filePath: h.input('1.1.0'), success: () => { calls.push('success'); if (callback === 'success') throw new Error('callback'); }, complete: () => { calls.push('complete'); if (callback === 'complete') throw new Error('callback'); } });
    h.installWgt({ filePath: h.input('1.2.0') });
    h.pump();
    assert.throws(() => h.extract(), /callback/);
    h.pump(); h.extract();
    assert.deepEqual(calls, ['success', 'complete']);
    assert.equal(h.commits.length, 2);
  });
}

test('Harmony: invalid inputs fail before installation', (t) => {
  const h = harness(t);
  const failures = [];
  for (const filePath of ['', 'unresolvable', h.root, `${h.root}/missing`]) {
    h.installWgt({ filePath, fail: (e) => failures.push(e.errCode) });
    h.pump();
  }
  assert.deepEqual(failures, [1030601, 1030601, 1030601, 1030601]);
  assert.equal(h.unzipCalls, 0);
});


test('Harmony: overlay copy failure reports 103624 and preserves executing files', (t) => {
  const h = harness(t);
  const failures = [];
  h.copyError = '/unzip/';
  h.installWgt({ filePath: h.input('1.0.1', { baseVersion: '1.0.0' }, { 'app-service.js': 'new' }), fail: (e) => failures.push(e.errCode) });
  h.pump(); h.extract();
  assert.deepEqual(failures, [103624]);
  assert.equal(fs.readFileSync(`${h.initialPath}/app-service.js`, 'utf8'), 'service-A');
  assert.deepEqual(fs.readdirSync(h.stagingRoot), []);
});

test('Harmony: file/directory replacements and empty files survive differential copy', (t) => {
  const h = harness(t);
  fs.mkdirSync(`${h.initialPath}/to-file/child`, { recursive: true });
  fs.writeFileSync(`${h.initialPath}/to-file/child/data`, 'old');
  fs.writeFileSync(`${h.initialPath}/to-dir`, 'old');
  h.installWgt({ filePath: h.input('1.0.1', { baseVersion: '1.0.0', deleteFiles: ['/static/deleted.txt'] }, {
    'to-file': '', 'to-dir/child': 'new', 'static/deleted.txt': 're-added',
  }) });
  h.pump(); h.extract();
  const installed = h.commits[0].path;
  assert.equal(fs.statSync(`${installed}/to-file`).size, 0);
  assert.equal(fs.readFileSync(`${installed}/to-dir/child`, 'utf8'), 'new');
  assert.equal(fs.readFileSync(`${installed}/static/deleted.txt`, 'utf8'), 're-added');
});

test('Harmony: Worker error uses errMsg, ignores late terminal and advances queue', (t) => {
  const h = harness(t);
  const failures = [];
  h.installWgt({ filePath: h.input('1.1.0'), fail: (e) => failures.push(e) });
  h.installWgt({ filePath: h.input('1.2.0') });
  const crashed = h.workers[0];
  crashed.error({ errMsg: 'platform worker crash' });
  assert.equal(failures[0].cause.message, 'phase=worker-runtime; platform worker crash');
  assert.equal(failures[0].errCode, 103612);
  assert.equal(crashed.terminated, true);
  crashed.message({ type: 'terminal-failure', transactionId: 1, code: 103607 });
  assert.equal(failures.length, 1);
  h.pump(); h.extract();
  assert.equal(h.commits[0].version, '1.2.0');
});

test('Harmony: throwing fail callback still completes and allows another install', (t) => {
  const h = harness(t);
  const calls = [];
  h.installWgt({ filePath: h.input('1.1.0'), fail: () => { calls.push('fail'); throw new Error('failure callback'); }, complete: () => calls.push('complete') });
  h.installWgt({ filePath: h.input('1.2.0') });
  h.pump();
  assert.throws(() => h.extract(true), /failure callback/);
  h.pump(); h.extract();
  assert.deepEqual(calls, ['fail', 'complete']);
  assert.equal(h.commits.length, 1);
});


test('Harmony: optional Worker errMsg may be absent', (t) => {
  const h = harness(t);
  const failures = [];
  h.installWgt({ filePath: h.input('1.1.0'), fail: (e) => failures.push(e) });
  h.workers[0].error({});
  assert.equal(failures.length, 1);
  assert.equal(failures[0].errCode, 103612);
  assert.equal(failures[0].cause.message, 'phase=worker-runtime; Worker error without errMsg');
  h.installWgt({ filePath: h.input('1.2.0') });
  h.pump(); h.extract();
  assert.equal(h.commits.length, 1);
});

test('Harmony: optional unzip errMsg may be absent', (t) => {
  const h = harness(t);
  const failures = [];
  h.installWgt({ filePath: h.input('1.1.0'), fail: (e) => failures.push(e) });
  h.pump(); h.extract('no-message');
  assert.equal(failures.length, 1);
  assert.equal(failures[0].errCode, 103607);
  assert.equal(failures[0].errMsg, 'ZIP extraction failed');
  assert.deepEqual(fs.readdirSync(h.stagingRoot), []);
});


for (const jsvmMacro of [false, true]) {
test(`Harmony: ArkTS plugin installs without a page-engine check (JSVM macro=${jsvmMacro})`, (t) => {
  const h = harness(t, { jsvmMacro });
  const failures = [];
  h.installWgt({ filePath: h.input('1.1.0'), fail: (e) => failures.push(e.errCode) });
  h.pump(); h.extract();
  assert.deepEqual(failures, []);
  assert.equal(h.commits.length, 1);
});
}


test('Harmony: internal failure exposes its phase as plain diagnostic data', (t) => {
  const h = harness(t);
  h.createError = true;
  const failures = [];
  h.installWgt({ filePath: h.input('1.1.0'), fail: (e) => failures.push(e) });
  assert.match(failures[0].errMsg, /phase=create-worker; injected create failure/);
  assert.equal(failures[0].data.causeMessage, 'phase=create-worker; injected create failure');
});

test('Harmony: absent Worker Zstandard binding fails with 103606 and cleans txn', (t) => {
  const h = harness(t);
  h.removeZstdProvider();
  const failures = [];
  h.installWgt({ filePath: h.input('1.1.0'), fail: (e) => failures.push(e) });
  h.pump();
  assert.equal(failures[0].errCode, 103606);
  assert.match(failures[0].errMsg, /__zstdDecompressFile/);
  assert.match(JSON.parse(JSON.stringify(failures[0])).data.message, /__zstdDecompressFile/);
  assert.deepEqual(fs.readdirSync(h.stagingRoot), []);
});
