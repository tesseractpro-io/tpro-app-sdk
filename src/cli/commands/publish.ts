import { Command } from 'commander'
import chalk from 'chalk'
import prompts from 'prompts'
import fs from 'fs/promises'
import path from 'path'
import axios from 'axios'

export const publishCommand = new Command('publish')
  .description('Publish app to TesseractPro')
  .option('-b, --bundle <file>', 'Bundle file path', 'dist/app.js')
  .option('-i, --icon <file>', 'Icon file path')
  .option('--api-key <key>', 'API key for authentication')
  .option('--api-url <url>', 'API base URL', 'https://api.tesseractpro.dev')
  .action(async (options) => {
    const bundlePath = path.resolve(process.cwd(), options.bundle)
    const apiUrl = options.api_url

    // Check if bundle exists
    try {
      await fs.access(bundlePath)
    } catch {
      console.error(chalk.red(`Bundle file not found: ${options.bundle}`))
      console.log(chalk.white('\nRun "npm run build" first to create the bundle.'))
      process.exit(1)
    }

    // Read package.json for manifest
    let manifest: any
    try {
      const packageJson = JSON.parse(await fs.readFile(path.resolve(process.cwd(), 'package.json'), 'utf-8'))
      manifest = {
        name: packageJson.name,
        version: packageJson.version,
        description: packageJson.description || '',
        author: packageJson.author || '',
      }
    } catch {
      console.error(chalk.red('Failed to read package.json'))
      process.exit(1)
    }

    // Get API key
    let apiKey = options.apiKey
    if (!apiKey) {
      const response = await prompts({
        type: 'password',
        name: 'apiKey',
        message: 'TesseractPro API key:',
        validate: (value) => (value ? true : 'API key is required'),
      })
      apiKey = response.apiKey
    }

    if (!apiKey) {
      console.error(chalk.red('API key is required'))
      process.exit(1)
    }

    console.log(chalk.blue('Publishing app...'))

    try {
      // Read bundle file
      const bundleContent = await fs.readFile(bundlePath, 'utf-8')

      // Prepare the data payload
      const payload: any = {
        name: manifest.name,
        version: manifest.version,
        description: manifest.description,
        manifest: JSON.stringify(manifest),
        bundle: bundleContent,
      }

      // Add icon if provided
      if (options.icon) {
        const iconPath = path.resolve(process.cwd(), options.icon)
        try {
          const iconContent = await fs.readFile(iconPath, 'base64')
          payload.icon = iconContent
        } catch {
          console.log(chalk.yellow('⚠ Icon file not found, continuing without icon'))
        }
      }

      // Upload to server
      const response = await axios.post(`${apiUrl}/api/tpro-apps/submit`, payload, {
        headers: {
          Authorization: `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
        },
      })

      console.log(chalk.green('\n✓ App published successfully!'))
      console.log(chalk.white(`\nApp ID: ${response.data.app_id || 'pending approval'}`))
      console.log(chalk.white('Your app has been submitted for review.'))
    } catch (error: any) {
      console.error(chalk.red('\n✗ Publish failed'))
      console.error(error.response?.data || error.message || error)
      process.exit(1)
    }
  })
