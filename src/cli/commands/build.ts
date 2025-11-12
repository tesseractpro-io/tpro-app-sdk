import { Command } from 'commander'
import chalk from 'chalk'
import { build } from 'vite'
import path from 'path'
import fs from 'fs/promises'

export const buildCommand = new Command('build')
  .description('Build app for production')
  .option('-e, --entry <file>', 'Entry file', 'src/index.tsx')
  .option('-o, --output <dir>', 'Output directory', 'dist')
  .action(async (options) => {
    const entry = options.entry
    const output = options.output
    const root = process.cwd()

    const entryPath = path.resolve(root, entry)
    const outputPath = path.resolve(root, output)

    // Check if entry file exists
    try {
      await fs.access(entryPath)
    } catch {
      console.error(chalk.red(`Entry file not found: ${entry}`))
      process.exit(1)
    }

    console.log(chalk.blue('Building TProApp...'))

    try {
      // Clean output directory
      await fs.rm(outputPath, { recursive: true, force: true })

      // Build with Vite
      await build({
        root,
        build: {
          outDir: output,
          lib: {
            entry: entryPath,
            formats: ['es'],
            fileName: () => 'app.js',
          },
          rollupOptions: {
            external: ['react', 'react-dom', 'react-dom/client', 'react/jsx-runtime'],
          },
          minify: true,
          sourcemap: false,
        },
        define: {
          'process.env.NODE_ENV': JSON.stringify('production'),
        },
      })

      console.log(chalk.green('\n✓ Build complete!'))
      console.log(chalk.white(`\nOutput: ${outputPath}/app.js`))
      console.log(chalk.white('\nYou can now publish this app using: npm run publish'))
    } catch (error) {
      console.error(chalk.red('\n✗ Build failed'))
      console.error(error)
      process.exit(1)
    }
  })
