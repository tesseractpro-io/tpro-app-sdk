export * from './types/index.js'
export * as components from './components/index.js'
export * from './hooks/index.js'

import type { TProApp } from './types/index.js'
import { createElement } from 'react'
import { createRoot } from 'react-dom/client'

/**
 * Define a Tesseract Pro App
 *
 * @example
 * ```typescript
 * import { defineApp } from '@tesseractpro/tpro-app-sdk'
 *
 * function MyApp({ context }) {
 *   return <h1>Hello from My App!</h1>
 * }
 *
 * export default defineApp({
 *   manifest: {
 *     name: 'My App',
 *     version: '1.0.0',
 *     description: 'A simple app',
 *     author: 'Your Name'
 *   },
 *   component: MyApp
 * })
 * ```
 */
export function defineApp(app: TProApp): any {
  // Validate manifest
  if (!app.manifest) {
    throw new Error('App manifest is required')
  }

  if (!app.manifest.name) {
    throw new Error('App manifest.name is required')
  }

  if (!app.manifest.version) {
    throw new Error('App manifest.version is required')
  }

  if (!app.component) {
    throw new Error('App component is required')
  }

  const Component = app.component

  // Return app with mount function
  return {
    manifest: app.manifest,
    mount: async (container: HTMLElement, context: any) => {
      const root = createRoot(container)
      root.render(createElement(Component, { context }))

      // Return cleanup function
      return () => {
        root.unmount()
      }
    },
  }
}
