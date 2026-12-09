const path = require('path')
const ts = require('typescript')
const extractor = require('../../packages/uni-app/api-extractor.json')

test('uni-app 保留 Vue 类型补充且声明构建不引入小程序实现', () => {
  const directory = path.resolve(__dirname, '../../packages/uni-app')
  const filename = path.join(directory, 'tsconfig.json')
  const { config, error } = ts.readConfigFile(filename, ts.sys.readFile)
  expect(error).toBeUndefined()
  const parsed = ts.parseJsonConfigFileContent(config, ts.sys, directory)
  expect(parsed.errors).toEqual([])
  const program = ts.createProgram(parsed.fileNames, parsed.options)
  const sources = program.getSourceFiles()
  expect(
    sources.some((source) =>
      source.fileName.endsWith('/shims-vue-runtime.d.ts')
    )
  ).toBe(true)
  expect(
    sources.filter(
      (source) =>
        !source.isDeclarationFile &&
        !path.relative(directory, source.fileName).startsWith(`src${path.sep}`)
    )
  ).toEqual([])

  const outputs = []
  const result = program.emit(
    program.getSourceFile(path.join(directory, 'src/index.ts')),
    (name) => outputs.push(path.normalize(name)),
    undefined,
    true
  )
  expect(result.emitSkipped).toBe(false)
  expect(outputs).toContain(
    path.resolve(directory, extractor.mainEntryPointFilePath)
  )
})
