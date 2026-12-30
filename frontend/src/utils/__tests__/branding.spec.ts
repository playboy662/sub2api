import { beforeEach, describe, expect, it } from 'vitest'
import { customSiteSubtitle, DEFAULT_SITE_LOGO, resolveSiteName, updateFavicon } from '@/utils/branding'

describe('updateFavicon', () => {
  beforeEach(() => {
    document.head.innerHTML = '<link rel="icon" href="/logo.svg">'
  })

  it('replaces the default favicon with the configured logo', () => {
    updateFavicon('https://example.com/custom-logo.png')

    const link = document.querySelector<HTMLLinkElement>('link[rel="icon"]')
    expect(link?.href).toBe('https://example.com/custom-logo.png')
  })

  it('restores the versioned R icon when a custom logo is cleared', () => {
    updateFavicon('/brand.png')
    updateFavicon('')
    const link = document.querySelector<HTMLLinkElement>('link[rel="icon"]')
    expect(link?.getAttribute('href')).toBe(DEFAULT_SITE_LOGO)
    expect(link?.type).toBe('image/svg+xml')
  })

  it('ignores unsafe logo URLs', () => {
    updateFavicon('javascript:alert(1)')

    const link = document.querySelector<HTMLLinkElement>('link[rel="icon"]')
    expect(link?.getAttribute('href')).toBe(DEFAULT_SITE_LOGO)
  })
})

describe('default branding', () => {
  it('only replaces upstream defaults and empty values', () => {
    expect(resolveSiteName(' sub2api ')).toBe('RelayAPI')
    expect(resolveSiteName('Sub2API Labs')).toBe('Sub2API Labs')
    expect(customSiteSubtitle('Subscription to API Conversion Platform')).toBe('')
    expect(customSiteSubtitle('AI API Gateway Platform')).toBe('')
    expect(customSiteSubtitle('Custom gateway')).toBe('Custom gateway')
  })
})
