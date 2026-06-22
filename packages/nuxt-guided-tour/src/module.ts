import { defineNuxtModule, addComponentsDir, addImports, createResolver } from '@nuxt/kit'

export interface ModuleOptions {
  /**
   * Prefix for auto-imported components.
   * @default 'Tour'
   */
  prefix?: string

  /**
   * Name the tour composable is auto-imported under.
   *
   * Defaults to `useGuidedTour` to avoid colliding with `@nuxt/ui` v4's
   * built-in `useTour` auto-import (the two have completely different,
   * incompatible APIs). Set a custom string to rename it, or set to `false`
   * to disable the auto-import entirely and import it explicitly from
   * `nuxt-guided-tour/composables`.
   * @default 'useGuidedTour'
   */
  composableName?: string | false

  /**
   * Highlight ring color (any valid CSS color).
   * @default '#22c55e' (green)
   */
  highlightColor?: string

  /**
   * Brighter variant used for the pulse peak. If not set, auto-derived
   * by mixing the highlight color with white.
   */
  highlightColorBright?: string
}

export default defineNuxtModule<ModuleOptions>({
  meta: {
    name: 'nuxt-guided-tour',
    configKey: 'guidedTour',
    compatibility: {
      nuxt: '>=3.0.0'
    }
  },
  defaults: {
    prefix: 'Tour',
    composableName: 'useGuidedTour',
    highlightColor: '#22c55e',
    highlightColorBright: '#4ade80'
  },
  async setup(options, nuxt) {
    const { resolve } = createResolver(import.meta.url)

    // Register components with configurable prefix
    addComponentsDir({
      path: resolve('./runtime/components'),
      prefix: options.prefix
    })

    // Register the composable under a collision-proof name (opt-out via `false`).
    // The underlying exported symbol stays `useTour`; only the auto-import alias
    // changes, so it never clashes with `@nuxt/ui` v4's built-in `useTour`.
    // Consumers can always import it explicitly from `nuxt-guided-tour/composables`.
    if (options.composableName !== false) {
      addImports({
        name: 'useTour', // exported symbol in the runtime file
        as: options.composableName || 'useGuidedTour', // global name consumers call
        from: resolve('./runtime/composables/useTour')
      })
    }

    // Push tour CSS
    nuxt.options.css.push(resolve('./runtime/styles/tour.css'))

    // Inject highlight color overrides if customised
    const base = options.highlightColor ?? '#7c3aed'
    const bright = options.highlightColorBright ?? `color-mix(in srgb, ${base} 60%, white)`

    nuxt.options.app.head = nuxt.options.app.head || {}
    const head = nuxt.options.app.head as { style?: Array<{ textContent: string }> }
    head.style = head.style || []
    head.style.push({
      textContent: `:root{--tour-highlight:${base};--tour-highlight-bright:${bright}}`
    })
  }
})
