import { build } from 'vite'
import path from 'path'
import express from 'express'
import cors from 'cors'
import chokidar from 'chokidar'
import chalk from 'chalk'
import fs from 'fs/promises'
import { createServer as createHttpServer } from 'http'
import { WebSocketServer } from 'ws'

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
  const entryPath = path.resolve(root, options.entry)
  const outDir = path.resolve(root, '.dev-build')

  let isBuilding = false
  let buildQueued = false
  const wsClients = new Set<any>()

  // Build function
  async function buildApp(notifyClients = true) {
    if (isBuilding) {
      buildQueued = true
      return
    }

    isBuilding = true
    console.log(chalk.blue('Building...'))

    try {
      await build({
        root,
        mode: 'development',
        logLevel: 'error',
        build: {
          outDir,
          emptyOutDir: true,
          lib: {
            entry: entryPath,
            formats: ['es'],
            fileName: () => 'app.js',
          },
          rollupOptions: {
            external: ['react', 'react-dom', 'react-dom/client', 'react/jsx-runtime'],
            output: {
              globals: {
                'react': 'window.React',
                'react-dom': 'window.ReactDOM',
                'react-dom/client': 'window.ReactDOM',
                'react/jsx-runtime': 'window.React.jsxRuntime',
              },
            },
          },
          minify: false,
          sourcemap: true,
        },
        define: {
          'process.env.NODE_ENV': JSON.stringify('development'),
        },
      })
      console.log(chalk.green('✓ Build complete'))

      // Notify connected clients to reload
      if (notifyClients) {
        wsClients.forEach(client => {
          if (client.readyState === 1) { // WebSocket.OPEN
            client.send(JSON.stringify({ type: 'reload' }))
          }
        })
      }
    } catch (error) {
      console.error(chalk.red('✗ Build failed:'), error)
    } finally {
      isBuilding = false
      if (buildQueued) {
        buildQueued = false
        setTimeout(() => buildApp(), 100)
      }
    }
  }

  // Initial build (don't notify on initial build)
  await buildApp(false)

  // Watch for changes
  const srcDir = path.resolve(root, 'src')
  const watcher = chokidar.watch(srcDir, {
    ignoreInitial: true,
    ignored: /(^|[\/\\])\../,
  })

  watcher.on('change', (filePath) => {
    console.log(chalk.gray(`\nFile changed: ${path.relative(root, filePath)}`))
    buildApp()
  })

  // Start HTTP server
  const app = express()
  app.use(cors())

  // Serve the built file
  app.get('/src/index.tsx', async (_req, res) => {
    const bundlePath = path.join(outDir, 'app.js')
    try {
      const content = await fs.readFile(bundlePath, 'utf-8')
      res.type('application/javascript')
      res.send(content)
    } catch (error) {
      res.status(500).send('Build not ready')
    }
  })

  // Also serve at root for convenience
  app.get('/', async (_req, res) => {
    const bundlePath = path.join(outDir, 'app.js')
    try {
      const content = await fs.readFile(bundlePath, 'utf-8')
      res.type('application/javascript')
      res.send(content)
    } catch (error) {
      res.status(500).send('Build not ready')
    }
  })

  // Create HTTP server
  const httpServer = createHttpServer(app)

  // Setup WebSocket server for HMR
  const wss = new WebSocketServer({ server: httpServer, path: '/__hmr' })

  wss.on('connection', (ws) => {
    console.log(chalk.gray('[HMR] Client connected'))
    wsClients.add(ws)

    ws.on('close', () => {
      console.log(chalk.gray('[HMR] Client disconnected'))
      wsClients.delete(ws)
    })
  })

  httpServer.listen(port, () => {
    console.log(chalk.blue(`\n  TProApp dev server running at:\n`))
    console.log(chalk.green(`  ➜  Local:   http://localhost:${port}/src/index.tsx`))
    console.log(chalk.blue(`\n  Add this URL to TesseractPro as a development app.\n`))
    console.log(chalk.gray(`  Watching for changes...\n`))
  })

  return httpServer
}
