import { readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'
import { DEFAULT_SITE_LOGO, resolveSiteLogo } from '@/utils/branding'

const dir = dirname(fileURLToPath(import.meta.url))

describe('site_logo sanitization', () => {
  it.each([
    '../AppSidebar.vue',
    '../AuthLayout.vue',
    '../../modelPlaza/PlazaNavBar.vue',
    '../../../views/HomeView.vue',
    '../../../views/KeyUsageView.vue',
    '../../../views/auth/LoginLayout.vue',
    '../../../views/public/LegalDocumentView.vue'
  ])('%s uses the shared logo sanitizer', (file) => {
    const source = readFileSync(resolve(dir, file), 'utf8')
    expect(source).toMatch(/computed\(\(\) => resolveSiteLogo\(/)
  })

  it.each(['javascript:alert(1)', '//example.org/icon', 'data:text/html,unsafe', ''])(
    'falls back to the bundled icon for %s',
    (url) => expect(resolveSiteLogo(url)).toBe(DEFAULT_SITE_LOGO)
  )

  it.each(['/custom.svg', 'data:image/png,example', 'https://example.org/logo.png'])(
    'preserves a configured image at %s',
    (url) => expect(resolveSiteLogo(url)).toBe(url)
  )
})
