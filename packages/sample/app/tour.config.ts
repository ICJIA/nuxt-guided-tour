import type { TourConfig, IntroSlide } from 'nuxt-guided-tour/types'

/**
 * Intro slides shown before the guided tour begins.
 * These are completely optional — remove or leave the array empty to skip
 * straight to the hands-on tour.
 */
export const introSlides: IntroSlide[] = [
  {
    title: 'Welcome to the Sample App',
    icon: 'i-heroicons-sparkles',
    content: [
      'This little site is a live playground for the nuxt-guided-tour module.',
      'The next slide explains how the tour works — then you will see it in action on the page.'
    ],
    callout: {
      icon: 'i-heroicons-light-bulb',
      title: 'Good to know',
      text: 'You can skip these slides at any time and jump straight to the hands-on tour.'
    },
    footer: 'Swap this copy for your own onboarding story.'
  },
  {
    title: 'How the Tour Works',
    icon: 'i-heroicons-map',
    content: [
      'The tour walks the page one element at a time, drawing a vivid green highlight ring around each target and explaining what it does.'
    ],
    benefits: [
      {
        icon: 'i-heroicons-cursor-arrow-rays',
        title: 'Highlight Rings',
        description: 'A pulsing green ring focuses attention on the current element.'
      },
      {
        icon: 'i-heroicons-key',
        title: 'Keyboard Navigation',
        description: 'Arrow keys move between steps; Escape ends the tour.'
      },
      {
        icon: 'i-heroicons-megaphone',
        title: 'Screen Reader Support',
        description: 'Every step is announced through an ARIA live region.'
      }
    ],
    footer: 'Press → or click Next to begin.'
  }
]

/**
 * Tour configuration — defines each step of the guided tour.
 *
 * Each step points to a DOM element using a CSS selector. The convention is to
 * use data-tour="step-id" attributes on your HTML elements (see index.vue).
 *
 * This sample walks the page top-to-bottom and shows off several features:
 *   - varied popover `position` (bottom for the header, top for the footer)
 *   - `align` to nudge a popover toward the start/end of its edge
 *   - a `tip` line for extra context
 *   - a `shortcuts` list rendered inside the popover
 */
export const tourConfig: TourConfig = {
  // Increment this to force everyone (even returning visitors) to see the tour
  // again. Bumped to 2 when the tour was expanded from 4 steps to 11.
  version: 2,

  // Auto-start the tour for first-time visitors
  autoStart: true,

  // Wait 800ms for the UI to settle before showing the welcome modal
  autoStartDelay: 800,

  // localStorage key: stored as "sample-tour-v2"
  storageKeyPrefix: 'sample-tour',

  // Tour steps — walks the page from the header down to the footer
  steps: [
    {
      id: 'logo',
      target: '[data-tour="logo"]',
      title: 'Welcome aboard',
      content: 'This is the app brand. Most tours open with a friendly hello before diving into the details.',
      icon: 'i-heroicons-sparkles',
      position: 'bottom',
      align: 'start'
    },
    {
      id: 'nav-home',
      target: '[data-tour="nav-home"]',
      title: 'Home',
      content: 'Jump back to the landing page from anywhere in the app.',
      icon: 'i-heroicons-home',
      position: 'bottom'
    },
    {
      id: 'nav-about',
      target: '[data-tour="nav-about"]',
      title: 'About',
      content: 'Background on the project, the team, and what we are building.',
      icon: 'i-heroicons-information-circle',
      position: 'bottom'
    },
    {
      id: 'nav-contact',
      target: '[data-tour="nav-contact"]',
      title: 'Contact',
      content: 'Reach out with questions, feedback, or support requests.',
      icon: 'i-heroicons-envelope',
      position: 'bottom'
    },
    {
      id: 'tour-button',
      target: '[data-tour="tour-button"]',
      title: 'Replay the tour',
      content: 'Already took the tour? This button restarts it whenever you like.',
      tip: 'Drop a <TourTrigger> anywhere in your UI to give users an on-demand refresher.',
      icon: 'i-heroicons-question-mark-circle',
      position: 'bottom',
      align: 'end',
      shortcuts: [
        { label: 'Next step', mac: ['→'], win: ['→'] },
        { label: 'Previous step', mac: ['←'], win: ['←'] },
        { label: 'Exit tour', mac: ['esc'], win: ['esc'] }
      ]
    },
    {
      id: 'hero',
      target: '[data-tour="hero"]',
      title: 'Hero section',
      content: 'The headline area where you make your pitch.',
      tip: 'Any element with a data-tour attribute can become a step — steps target CSS selectors.',
      icon: 'i-heroicons-megaphone',
      position: 'bottom'
    },
    {
      id: 'stats',
      target: '[data-tour="stats"]',
      title: 'By the numbers',
      content: 'Tiny footprint, fully accessible, and no new runtime dependencies for your users.',
      icon: 'i-heroicons-chart-bar',
      position: 'bottom'
    },
    {
      id: 'launch-card',
      target: '[data-tour="launch-card"]',
      title: 'Launch card',
      content: 'A call-to-action card that starts the tour on click — handy for first-time visitors.',
      icon: 'i-heroicons-play-circle',
      position: 'top'
    },
    {
      id: 'features',
      target: '[data-tour="features"]',
      title: 'Feature grid',
      content: 'Highlight a whole region in one step, or add data-tour to each card for granular, card-by-card steps.',
      tip: 'Popovers reposition automatically to stay inside the viewport.',
      icon: 'i-heroicons-squares-2x2',
      position: 'top'
    },
    {
      id: 'cta',
      target: '[data-tour="cta"]',
      title: 'Call to action',
      content: 'End on the action you want users to take. Press Next to wrap up.',
      icon: 'i-heroicons-rocket-launch',
      position: 'top'
    },
    {
      id: 'footer',
      target: '[data-tour="footer"]',
      title: "That's the tour!",
      content: 'Open tour.config.ts to see exactly how these eleven steps are defined.',
      icon: 'i-heroicons-check-badge',
      position: 'top'
    }
  ]
}
