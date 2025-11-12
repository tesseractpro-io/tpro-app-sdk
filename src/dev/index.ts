import { createServer } from 'vite'
import path from 'path'

export interface DevServerOptions {
  /** Port to run dev server on */
  port?: number
  /** Entry file path */
  entry: string
  /** Project root directory */
  root?: string
}

/**
 * Start development server for TProApp
 */
export async function startDevServer(options: DevServerOptions) {
  const port = options.port || 3000
  const root = options.root || process.cwd()

  const server = await createServer({
    root,
    server: {
      port,
      cors: true,
      strictPort: false,
    },
    build: {
      lib: {
        entry: path.resolve(root, options.entry),
        formats: ['es'],
        fileName: () => 'app.js',
      },
      rollupOptions: {
        external: [],
      },
    },
    define: {
      'process.env.NODE_ENV': JSON.stringify('development'),
    },
  })

  await server.listen()

  const info = server.config.logger.info
  info(`\n  TProApp dev server running at:\n`)
  server.printUrls()
  info(`\n  Add this URL to TesseractPro as a development app.\n`)

  return server
}
