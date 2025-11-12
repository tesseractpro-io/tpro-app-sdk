export * from './types/index.js'

import type { TProApp } from './types/index.js'

/**
 * Define a Tesseract Pro App
 *
 * @example
 * ```typescript
 * import { defineApp } from '@tesseractpro/tpro-app-sdk'
 *
 * export default defineApp({
 *   manifest: {
 *     name: 'My App',
 *     version: '1.0.0',
 *     description: 'A simple app',
 *     author: 'Your Name'
 *   },
 *   mount: async (container, context) => {
 *     container.innerHTML = '<h1>Hello from My App!</h1>'
 *
 *     // Listen to bar updates
 *     context.on_bar_update((bar) => {
 *       console.log('New bar:', bar)
 *     })
 *
 *     // Store some data
 *     await context.storage_set('my_key', { value: 123 })
 *   },
 *   unmount: () => {
 *     // Cleanup
 *   }
 * })
 * ```
 */
export function defineApp(app: TProApp): TProApp {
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

  // Validate mount function
  if (typeof app.mount !== 'function') {
    throw new Error('App mount function is required')
  }

  return app
}
