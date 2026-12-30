import { flushPromises, mount } from '@vue/test-utils'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import LoginView from '@/views/auth/LoginView.vue'

const { getPublicSettingsMock, pushMock } = vi.hoisted(() => ({
  getPublicSettingsMock: vi.fn(),
  pushMock: vi.fn()
}))

const publicSettings = {
  registration_enabled: true,
  turnstile_enabled: false,
  turnstile_site_key: '',
  tencent_captcha_enabled: false,
  tencent_captcha_app_id: '',
  aliyun_captcha_enabled: false,
  aliyun_captcha_scene_id: '',
  aliyun_captcha_prefix: '',
  linuxdo_oauth_enabled: false,
  dingtalk_oauth_enabled: false,
  wechat_oauth_enabled: false,
  backend_mode_enabled: false,
  oidc_oauth_enabled: false,
  oidc_oauth_provider_name: 'OIDC',
  github_oauth_enabled: false,
  google_oauth_enabled: false,
  password_reset_enabled: false,
  passkey_enabled: false,
  login_agreement_enabled: false,
  login_agreement_documents: []
}

vi.mock('vue-router', () => ({
  useRouter: () => ({
    push: pushMock,
    currentRoute: { value: { query: {} } }
  })
}))

vi.mock('vue-i18n', () => ({
  createI18n: () => ({
    global: {
      t: (key: string) => key
    }
  }),
  useI18n: () => ({
    locale: 'zh',
    t: (key: string) => key
  })
}))

vi.mock('@/stores', () => ({
  useAuthStore: () => ({
    login: vi.fn(),
    loginWithPasskey: vi.fn(),
    login2FA: vi.fn()
  }),
  useAppStore: () => ({
    siteName: 'Test Gateway',
    siteLogo: '/test-brand.svg',
    cachedPublicSettings: { site_subtitle: 'Configured subtitle' },
    showError: vi.fn(),
    showSuccess: vi.fn(),
    showWarning: vi.fn()
  })
}))

vi.mock('@/api/auth', () => ({
  buildOAuthLoginStartURL: vi.fn(),
  getPublicSettings: (...args: unknown[]) => getPublicSettingsMock(...args),
  isTotp2FARequired: vi.fn(() => false),
  isWeChatWebOAuthEnabled: vi.fn(() => false),
  startOAuthLogin: vi.fn()
}))

function mountLogin() {
  return mount(LoginView, {
    global: {
      stubs: {
        DingTalkOAuthSection: true,
        EmailOAuthButtons: true,
        Icon: true,
        LinuxDoOAuthSection: true,
        LoginAgreementPrompt: true,
        OidcOAuthSection: true,
        RouterLink: { template: '<a><slot /></a>' },
        TotpLoginModal: true,
        TurnstileWidget: true,
        WechatOAuthSection: true,
        transition: false
      }
    }
  })
}

describe('LoginView', () => {
  beforeEach(() => {
    getPublicSettingsMock.mockReset()
    pushMock.mockReset()
    getPublicSettingsMock.mockResolvedValue(publicSettings)
  })

  it('uses the configured branding and preserves password controls', async () => {
    getPublicSettingsMock.mockResolvedValueOnce({ ...publicSettings, password_reset_enabled: true })
    const wrapper = mountLogin()
    await flushPromises()

    expect(wrapper.get('header').text()).toContain('Test Gateway')
    expect(wrapper.get('footer').text()).toContain('Test Gateway')
    expect(wrapper.get('h2').text()).toBe('auth.welcomeBack')
    expect(wrapper.find('.subtitle').exists()).toBe(false)
    expect(wrapper.get('h1').text()).toContain('Configured subtitle')
    expect(wrapper.get('header img').attributes('src')).toBe('/test-brand.svg')
    expect(wrapper.text()).toContain('auth.forgotPassword')
    expect(wrapper.get('#password').attributes('type')).toBe('password')
    await wrapper.get('[aria-label="auth.showPassword"]').trigger('click')
    expect(wrapper.get('#password').attributes('type')).toBe('text')
  })

  it('renders localized validation feedback and clears it on input', async () => {
    const wrapper = mountLogin()
    await flushPromises()
    await wrapper.get('form').trigger('submit')
    expect(wrapper.get('#email-error').text()).toBe('auth.emailRequired')
    expect(wrapper.get('#password-error').text()).toBe('auth.passwordRequired')
    await wrapper.get('#email').setValue('invalid')
    expect(wrapper.find('#email-error').exists()).toBe(false)
    await wrapper.get('form').trigger('submit')
    expect(wrapper.get('#email-error').text()).toBe('auth.invalidEmail')
  })

  it('shows the registration entry when registration is enabled', async () => {
    const wrapper = mountLogin()
    await flushPromises()

    expect(wrapper.text()).toContain('auth.signUpNow')
  })

  it('hides the registration entry when registration is disabled', async () => {
    getPublicSettingsMock.mockResolvedValueOnce({
      ...publicSettings,
      registration_enabled: false
    })

    const wrapper = mountLogin()
    await flushPromises()

    expect(wrapper.text()).not.toContain('auth.signUpNow')
  })
})
