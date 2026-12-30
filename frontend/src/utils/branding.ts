import { sanitizeUrl } from '@/utils/url'

export const DEFAULT_SITE_NAME = 'RelayAPI'
export const DEFAULT_SITE_LOGO = '/logo.svg?v=relayapi'

export function resolveSiteName(value?: string): string {
  const name = value?.trim()
  return !name || name.toLowerCase() === 'sub2api' ? DEFAULT_SITE_NAME : name
}

export function customSiteSubtitle(value?: string): string {
  const subtitle = value?.trim()
  return !subtitle || subtitle === 'Subscription to API Conversion Platform' || subtitle === 'AI API Gateway Platform'
    ? ''
    : subtitle
}

export function resolveSiteLogo(value?: string): string {
  const url = sanitizeUrl(value || '', { allowRelative: true, allowDataUrl: true })
  return !url || url === '/logo.svg' ? DEFAULT_SITE_LOGO : url
}

export function updateFavicon(logoUrl: string): void {
  const url = resolveSiteLogo(logoUrl)
  let link = document.querySelector<HTMLLinkElement>('link[rel="icon"]')
  if (!link) {
    link = document.createElement('link')
    link.rel = 'icon'
    document.head.appendChild(link)
  }
  if (/\.svg(?:[?#]|$)/i.test(url)) link.type = 'image/svg+xml'
  else link.removeAttribute('type')
  if (link.getAttribute('href') !== url) link.href = url
}
