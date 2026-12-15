import path from 'path'
import jscc from 'rollup-plugin-jscc'
import ts from 'typescript'

test.each([true, false])(
  'App 内置组件按 Vapor 模式加载 Navigator (%s)',
  async (vapor) => {
    const plugin = jscc({ values: { _VAPOR_: +vapor } })
    const source = await (plugin.load as Function).call(
      {},
      path.resolve(__dirname, '../../src/x/components/index.ts')
    )
    const { outputText } = ts.transpileModule(source.code, {
      compilerOptions: { module: ts.ModuleKind.CommonJS },
    })
    const components: Record<string, unknown> = {}
    const load = jest.fn(() => ({}))
    new Function('exports', 'require', outputText)(components, load)
    if (vapor) {
      expect(load).not.toHaveBeenCalled()
      expect(components).not.toHaveProperty('Navigator')
    } else {
      expect(load).toHaveBeenCalledWith('./navigator/navigator')
      expect(components).toHaveProperty('Navigator')
    }
  }
)
