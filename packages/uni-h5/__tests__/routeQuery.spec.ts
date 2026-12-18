import { createMemoryHistory, createRouter } from 'vue-router'
import { encodeQueryString } from '../../uni-api/src/protocols/route/encodeQueryString'
import { navigate, normalizePageQuery } from '../src/service/api/route/utils'

jest.mock('../src/framework/setup/page', () => ({
  createPageState: () => ({ __id__: 1 }),
}))
jest.mock('../src/service/api/route/appRoute', () => ({}))

describe('H5 route query encoding', () => {
  const path = '/pages/detail/index'
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [{ path, component: {} }],
  })
  const next = '/p?name=A%26B&x=%252B#detail'
  const url = path + '?next=' + encodeURIComponent(next)
  const oldGetApp = (global as any).getApp

  beforeAll(() => {
    ;(global as any).getApp = () => ({ $router: router })
  })

  afterAll(() => {
    ;(global as any).getApp = oldGetApp
  })

  test('direct entry preserves escapes inside a query value', () => {
    const route = router.resolve(url)
    expect(normalizePageQuery(route.query)).toEqual({ next })
  })

  test.each(['navigateTo', 'redirectTo', 'reLaunch'] as const)(
    '%s matches direct entry, including after a reload',
    async (type) => {
      await navigate({ type, url: encodeQueryString(url) })
      const route = router.currentRoute.value
      expect(route.query).toEqual({ next })
      expect(normalizePageQuery(router.resolve(route.fullPath).query)).toEqual({
        next,
      })
    }
  )

  test('preserves repeated values, empty strings and literal plus signs', async () => {
    await navigate({
      type: 'navigateTo',
      url: encodeQueryString(path + '?tag=%2526&tag=%2B&empty=&q=a+b'),
    })
    const { query } = router.currentRoute.value
    expect(query).toEqual({ tag: ['%26', '+'], empty: '', q: 'a b' })
    expect(normalizePageQuery(query)).toEqual({
      tag: '%26,+',
      empty: '',
      q: 'a b',
    })
  })
})
