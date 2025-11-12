import { Command } from 'commander'
import chalk from 'chalk'
import { startDevServer } from '../../dev/index.js'
import path from 'path'
import fs from 'fs/promises'

export const devCommand = new Command('dev')
  .description('Start development server')
  .option('-p, --port <port>', 'Port to run dev server on', '3000')
  .option('-e, --entry <file>', 'Entry file', 'src/index.tsx')
  .action(async (options) => {
    const port = parseInt(options.port)
    const entry = options.entry
    const root = process.cwd()

    // Check if entry file exists
    const entryPath = path.resolve(root, entry)
    try {
      await fs.access(entryPath)
    } catch {
      console.error(chalk.red(`Entry file not found: ${entry}`))
      console.log(chalk.white('\nMake sure you have a src/index.tsx file in your project.'))
      process.exit(1)
    }

    console.log(chalk.blue('Starting TProApp dev server...\n'))

    try {
      await startDevServer({
        port,
        entry,
        root,
      })
    } catch (error) {
      console.error(chalk.red('Failed to start dev server:'))
      console.error(error)
      process.exit(1)
    }
  })
