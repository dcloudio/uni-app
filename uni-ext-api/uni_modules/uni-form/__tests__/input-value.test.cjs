const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const vm = require('node:vm')
const { test } = require('node:test')

const source = fs.readFileSync(path.join(__dirname, '../components/input/input.uvue'), 'utf8')
const script = source.match(/<script setup[^>]*>([\s\S]*?)<\/script>/)[1]

function valueWatcher(platform) {
  const flags = new Set(['APP', platform])
  const enabled = [true]
  const code = script.split('\n').filter(line => {
    const directive = line.match(/^\s*\/\/ #(ifdef|ifndef) (.+)$/)
    if (directive) {
      const matches = directive[2].split('||').some(name => flags.has(name.trim()))
      enabled.push(enabled.at(-1) && (directive[1] === 'ifdef' ? matches : !matches))
      return false
    }
    if (line.trim() === '// #endif') {
      enabled.pop()
      return false
    }
    return enabled.at(-1)
  }).join('\n')
  const watcher = code.match(/watch\(\(\) => props\.value, \([^)]*\) => \{([\s\S]*?)\n\t\}\)/)
  assert.ok(watcher, `${platform} has a value watcher`)
  return new vm.Script(`(() => {${watcher[1]}\n})()`)
}

for (const platform of ['APP-ANDROID', 'APP-IOS', 'APP-HARMONY']) {
  const watcher = valueWatcher(platform)
  const nativeReceiver = platform === 'APP-HARMONY' ? 'inputElement' : 'inputView'

  function update(currentText, newValue, maxlength = -1) {
    const inputValue = { value: currentText }
    const writes = []
    watcher.runInNewContext({
      newValue,
      inputValue,
      normalizeByMaxLength: value => maxlength < 0 ? value : value.substring(0, maxlength),
      [nativeReceiver]: {
        updateValue(value) {
          writes.push(value)
        },
      },
    })
    return { text: inputValue.value, writes }
  }

  test(`${platform} input applies numeric zero after the text is cleared`, () => {
    assert.deepEqual(update('', 0), { text: '0', writes: ['0'] })
    assert.deepEqual(update(' ', 0), { text: '0', writes: ['0'] })
    assert.deepEqual(update('0', 0), { text: '0', writes: [] })
  })

  test(`${platform} input preserves decimal formatting when v-model.number echoes an equivalent value`, () => {
    assert.deepEqual(update('1.20', 1.2), { text: '1.20', writes: [] })
    assert.deepEqual(update('0.00', 0), { text: '0.00', writes: [] })
    assert.deepEqual(update('1.20', '1.2'), { text: '1.2', writes: ['1.2'] })
    assert.deepEqual(update('1.20x', 1.2), { text: '1.2', writes: ['1.2'] })
  })

  test(`${platform} input writes the truncated value even when it matches the cached text`, () => {
    assert.deepEqual(update('1', '11', 1), { text: '1', writes: ['1'] })
  })

  test(`${platform} input writes an empty string for a null value even when the cache is empty`, () => {
    assert.deepEqual(update('', null), { text: '', writes: [''] })
  })
}
