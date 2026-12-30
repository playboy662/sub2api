import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { enableAutoUnmount, mount, RouterLinkStub } from '@vue/test-utils'

import HomeView from '../HomeView.vue'

const { appStore, authStore } = vi.hoisted(() => ({
  appStore: {
    cachedPublicSettings: {} as Record<string, unknown>,
    siteName: 'Fallback site',
    siteLogo: '',
    docUrl: '',
    publicSettingsLoaded: true,
    fetchPublicSettings: vi.fn(),
  },
  authStore: {
    isAuthenticated: false,
    isAdmin: false,
    user: null as { email?: string } | null,
    checkAuth: vi.fn(),
  },
}))

vi.mock('@/stores', () => ({
  useAppStore: () => appStore,
  useAuthStore: () => authStore,
}))

vi.mock('@/stores/app', () => ({
  useAppStore: () => appStore,
}))

vi.mock('vue-i18n', async (importOriginal) => {
  const actual = await importOriginal<typeof import('vue-i18n')>()
  return {
    ...actual,
    useI18n: () => ({ t: (key: string) => key }),
  }
})

function mountHome(settings: Record<string, unknown> = {}) {
  appStore.cachedPublicSettings = {
    site_name: 'Test site',
    site_subtitle: 'Test subtitle',
    ...settings,
  }

  return mount(HomeView, {
    attachTo: document.body,
    global: {
      stubs: {
        RouterLink: RouterLinkStub,
        LocaleSwitcher: { template: '<div data-testid="locale-switcher" />' },
        Icon: { template: '<span data-testid="icon" />' },
      },
    },
  })
}

function compactDestination(wrapper: ReturnType<typeof mountHome>) {
  return wrapper.get('[data-testid="compact-home"]').findComponent(RouterLinkStub).props('to')
}

function modelPlazaDestination(wrapper: ReturnType<typeof mountHome>) {
  return wrapper
    .findAllComponents(RouterLinkStub)
    .find((link) => link.props('to') === '/model-plaza')
    ?.props('to')
}

enableAutoUnmount(afterEach)
afterEach(() => {
  vi.useRealTimers()
  vi.restoreAllMocks()
})

describe('HomeView', () => {
  beforeEach(() => {
    authStore.isAuthenticated = false
    authStore.isAdmin = false
    authStore.user = null
    authStore.checkAuth.mockClear()
    appStore.fetchPublicSettings.mockClear()
    localStorage.clear()
    vi.spyOn(window, 'matchMedia').mockReturnValue({
      matches: false,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    } as unknown as MediaQueryList)
  })

  it('renders custom HTML ahead of compact mode', () => {
    const wrapper = mountHome({
      compact_home_enabled: true,
      home_content: '<section id="custom-home">Custom home</section>',
    })

    expect(wrapper.get('#custom-home').text()).toBe('Custom home')
    expect(wrapper.find('[data-testid="compact-home"]').exists()).toBe(false)
  })

  it('renders custom URL content ahead of compact mode', () => {
    const wrapper = mountHome({
      compact_home_enabled: true,
      home_content: ' https://example.com/home ',
    })

    expect(wrapper.get('iframe').attributes('src')).toBe('https://example.com/home')
    expect(wrapper.find('[data-testid="compact-home"]').exists()).toBe(false)
  })

  it('treats whitespace-only custom content as empty and selects compact mode', () => {
    const wrapper = mountHome({ compact_home_enabled: true, home_content: ' \n\t ' })

    expect(wrapper.get('[data-testid="compact-home"]').text()).toContain('Test site')
  })

  it.each([undefined, false])('selects the default home when compact mode is %s', (enabled) => {
    const settings = enabled === undefined ? {} : { compact_home_enabled: enabled }
    const wrapper = mountHome(settings)

    expect(wrapper.find('[data-testid="compact-home"]').exists()).toBe(false)
    expect(wrapper.find('#live').exists()).toBe(true)
  })

  it('links unauthenticated visitors to login', () => {
    expect(compactDestination(mountHome({ compact_home_enabled: true }))).toBe('/login')
  })

  it('links authenticated users to their dashboard', () => {
    authStore.isAuthenticated = true

    expect(compactDestination(mountHome({ compact_home_enabled: true }))).toBe('/dashboard')
  })

  it('links administrators to the admin dashboard', () => {
    authStore.isAuthenticated = true
    authStore.isAdmin = true

    const wrapper = mountHome({ compact_home_enabled: true })
    expect(compactDestination(wrapper)).toBe('/admin/dashboard')
    expect(authStore.checkAuth).toHaveBeenCalledOnce()
    expect(appStore.fetchPublicSettings).not.toHaveBeenCalled()
  })

  it('shows the model plaza link to anonymous visitors when public access is enabled', () => {
    const wrapper = mountHome({
      compact_home_enabled: true,
      model_plaza_enabled: true,
      model_plaza_require_auth: false,
    })

    expect(modelPlazaDestination(wrapper)).toBe('/model-plaza')
  })

  it('hides the model plaza link from anonymous visitors when sign-in is required', () => {
    const wrapper = mountHome({
      compact_home_enabled: true,
      model_plaza_enabled: true,
      model_plaza_require_auth: true,
    })

    expect(modelPlazaDestination(wrapper)).toBeUndefined()
  })

  it('shows the model plaza link to authenticated visitors when sign-in is required', () => {
    authStore.isAuthenticated = true

    const wrapper = mountHome({
      compact_home_enabled: true,
      model_plaza_enabled: true,
      model_plaza_require_auth: true,
    })

    expect(modelPlazaDestination(wrapper)).toBe('/model-plaza')
  })

  it('shows the model plaza link in the default home header', () => {
    const wrapper = mountHome({
      model_plaza_enabled: true,
      model_plaza_require_auth: false,
    })

    expect(modelPlazaDestination(wrapper)).toBe('/model-plaza')
  })

  it('hides the model plaza link when the feature is disabled', () => {
    const wrapper = mountHome({
      compact_home_enabled: true,
      model_plaza_enabled: false,
      model_plaza_require_auth: false,
    })

    expect(modelPlazaDestination(wrapper)).toBeUndefined()
  })

  it('respects branding, registration and documentation settings', () => {
    const wrapper = mountHome({
      registration_enabled: true,
      doc_url: 'https://docs.example.org',
      site_logo: '/custom.svg',
    })
    expect(wrapper.get('.logo img').attributes('src')).toBe('/custom.svg')
    expect(wrapper.get('.logo').text()).toBe('Test site')
    expect(wrapper.get('main p').text()).toBe('Test subtitle')
    expect(wrapper.get('.actions a:last-child').attributes('href')).toBe('https://docs.example.org/')
    expect(wrapper.findAllComponents(RouterLinkStub).map((link) => link.props('to'))).toEqual([
      '/login',
      '/register',
    ])
  })

  it('uses the local guide for unsafe URLs and routes admins to their dashboard', () => {
    authStore.isAuthenticated = authStore.isAdmin = true
    const wrapper = mountHome({ doc_url: 'javascript:alert(1)' })
    expect(wrapper.get('.actions a:last-child').attributes('href')).toBe('#start')
    expect(wrapper.findAllComponents(RouterLinkStub).map((link) => link.props('to'))).toEqual([
      '/admin/dashboard',
      '/admin/dashboard',
    ])
  })

  it('closes the mobile menu and scrolls to the requested section without a route reset', async () => {
    const wrapper = mountHome()
    const target = wrapper.get('#live').element
    target.scrollIntoView = vi.fn()
    await wrapper.get('.menu').trigger('click')
    expect(wrapper.get('.menu').attributes('aria-expanded')).toBe('true')
    await wrapper.get('nav a[href="#live"]').trigger('click')
    expect(wrapper.get('.menu').attributes('aria-expanded')).toBe('false')
    expect(target.scrollIntoView).toHaveBeenCalledWith({ behavior: 'smooth' })
  })

  it('routes visitors to login when registration is disabled', () => {
    const wrapper = mountHome({ registration_enabled: false })
    expect(wrapper.findAllComponents(RouterLinkStub).map((link) => link.props('to'))).toEqual([
      '/login',
      '/login',
    ])
  })

  it('keeps the desktop latest-value marker in sync with the first call and keeps the setup link local', async () => {
    vi.useFakeTimers()
    vi.mocked(window.matchMedia).mockImplementation(
      (query) =>
        ({
          matches: query === '(min-width: 1080px)',
          addEventListener: vi.fn(),
          removeEventListener: vi.fn(),
        }) as unknown as MediaQueryList,
    )
    const wrapper = mountHome({ site_subtitle: '', doc_url: 'https://docs.example.org' })
    expect(wrapper.get('main p').text()).toBe('portal.desktopLead')
    expect(wrapper.get('.faq-heading a').attributes('href')).toBe('#start')
    expect(wrapper.get('.filename').text()).toBe('example.py')
    expect(wrapper.get('.tools .example').text()).toBe('portal.illustration')
    expect(wrapper.get('#dot').attributes('data-value')).toBe('1,193')
    await vi.advanceTimersByTimeAsync(4200)
    expect(wrapper.get('#dot').attributes('data-value')).toBe(wrapper.get('#feed .row > span:last-child').text())
  })

  it('updates the same 20 samples for chart, totals and feed, pauses and releases its timer', async () => {
    vi.useFakeTimers()
    vi.spyOn(Math, 'random').mockReturnValue(0.5)
    const wrapper = mountHome()
    const chart = () => wrapper.get('#curve').attributes('d')!
    const initial = chart()
    expect(wrapper.get('.example').text()).toBe('portal.illustration')
    await vi.advanceTimersByTimeAsync(3599)
    expect(chart()).toBe(initial)
    await vi.advanceTimersByTimeAsync(1)
    expect(chart()).not.toBe(initial)
    await vi.advanceTimersByTimeAsync(600) // Allow the outgoing row to leave.
    expect(chart().split(' C')).toHaveLength(20)
    expect(wrapper.findAll('#feed .row')).toHaveLength(5)
    expect(wrapper.findAll('#feed .row > span')).toHaveLength(15)
    expect(wrapper.get('#feed .row > span').text()).toBe('portal.user #550')
    expect(wrapper.get('#feed .row > span:last-child').text()).toBe('825')
    expect(wrapper.findAll('.stat strong').map((el) => el.text())).toEqual(['16,027', '801'])
    const updated = chart()
    await wrapper.get('#toggle').trigger('click')
    await vi.advanceTimersByTimeAsync(7200)
    expect(chart()).toBe(updated)
    await wrapper.get('#toggle').trigger('click')
    await vi.advanceTimersByTimeAsync(3600)
    expect(chart()).not.toBe(updated)
    await vi.advanceTimersByTimeAsync(600)
    wrapper.unmount()
    expect(vi.getTimerCount()).toBe(0)
  })

  it('waits for explicit opt-in to updates with reduced motion', async () => {
    vi.useFakeTimers()
    vi.mocked(window.matchMedia).mockImplementation(
      (query) =>
        ({
          matches: query.includes('reduced-motion'),
          addEventListener: vi.fn(),
          removeEventListener: vi.fn(),
        }) as unknown as MediaQueryList,
    )
    const wrapper = mountHome()
    await vi.advanceTimersByTimeAsync(7200)
    expect(wrapper.get('#toggle').text()).toBe('portal.resume')
    expect(wrapper.get('.stat strong').text()).toBe('15,612')
  })
})
