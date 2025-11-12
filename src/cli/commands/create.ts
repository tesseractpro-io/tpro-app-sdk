import { Command } from 'commander'
import prompts from 'prompts'
import chalk from 'chalk'
import fs from 'fs/promises'
import path from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

export const createCommand = new Command('create')
  .description('Create a new TProApp project')
  .argument('[name]', 'Project name')
  .action(async (name?: string) => {
    let projectName = name

    if (!projectName) {
      const response = await prompts({
        type: 'text',
        name: 'name',
        message: 'Project name:',
        initial: 'my-tpro-app',
        validate: (value) => (value ? true : 'Project name is required'),
      })
      projectName = response.name
    }

    if (!projectName) {
      console.error(chalk.red('Project name is required'))
      process.exit(1)
    }

    const targetDir = path.resolve(process.cwd(), projectName)

    // Check if directory exists
    try {
      await fs.access(targetDir)
      console.error(chalk.red(`Directory ${projectName} already exists`))
      process.exit(1)
    } catch {
      // Directory doesn't exist, continue
    }

    console.log(chalk.blue(`Creating TProApp project: ${projectName}`))

    // Create directory
    await fs.mkdir(targetDir, { recursive: true })

    // Copy template files
    const templateDir = path.resolve(__dirname, '../../../templates/basic')

    try {
      await fs.access(templateDir)
      await copyDir(templateDir, targetDir)
    } catch {
      // Template doesn't exist, create basic files
      await createBasicTemplate(targetDir, projectName)
    }

    console.log(chalk.green('\n✓ Project created successfully!'))
    console.log(chalk.blue('\nNext steps:'))
    console.log(chalk.white(`  cd ${projectName}`))
    console.log(chalk.white('  npm install'))
    console.log(chalk.white('  npm run dev'))
    console.log(chalk.white('\nThen add the dev server URL to TesseractPro as a development app.'))
  })

async function copyDir(src: string, dest: string) {
  await fs.mkdir(dest, { recursive: true })
  const entries = await fs.readdir(src, { withFileTypes: true })

  for (const entry of entries) {
    const srcPath = path.join(src, entry.name)
    const destPath = path.join(dest, entry.name)

    if (entry.isDirectory()) {
      await copyDir(srcPath, destPath)
    } else {
      await fs.copyFile(srcPath, destPath)
    }
  }
}

async function createBasicTemplate(targetDir: string, projectName: string) {
  // package.json
  await fs.writeFile(
    path.join(targetDir, 'package.json'),
    JSON.stringify(
      {
        name: projectName,
        version: '1.0.0',
        type: 'module',
        scripts: {
          dev: 'tpro-app dev',
          build: 'tpro-app build',
          publish: 'tpro-app publish',
        },
        dependencies: {
          '@tesseractpro/tpro-app-sdk': '^0.1.0',
        },
      },
      null,
      2
    )
  )

  // tsconfig.json
  await fs.writeFile(
    path.join(targetDir, 'tsconfig.json'),
    JSON.stringify(
      {
        compilerOptions: {
          target: 'ES2022',
          module: 'ESNext',
          moduleResolution: 'bundler',
          lib: ['ES2022', 'DOM'],
          strict: true,
          esModuleInterop: true,
          skipLibCheck: true,
        },
        include: ['src/**/*'],
      },
      null,
      2
    )
  )

  // src directory
  await fs.mkdir(path.join(targetDir, 'src'))

  // src/index.ts
  await fs.writeFile(
    path.join(targetDir, 'src/index.ts'),
    `import { defineApp } from '@tesseractpro/tpro-app-sdk'

export default defineApp({
  manifest: {
    name: '${projectName}',
    version: '1.0.0',
    description: 'A TesseractPro App',
    author: 'Your Name',
  },

  mount: async (container, context) => {
    // Create UI
    container.innerHTML = \`
      <div style="padding: 20px; font-family: sans-serif;">
        <h1>Hello from ${projectName}!</h1>
        <p>Market: \${context.market.symbol}</p>
        <p>Timeframe: \${context.timeframe.label}</p>
        <button id="save-btn">Save Data</button>
        <button id="load-btn">Load Data</button>
        <div id="output"></div>
      </div>
    \`

    const saveBtn = container.querySelector('#save-btn')
    const loadBtn = container.querySelector('#load-btn')
    const output = container.querySelector('#output')

    saveBtn?.addEventListener('click', async () => {
      await context.storage_set('counter', { count: Date.now() })
      context.show_toast('Data saved!', 'success')
    })

    loadBtn?.addEventListener('click', async () => {
      const data = await context.storage_get<{ count: number }>('counter')
      if (output) {
        output.textContent = \`Loaded: \${JSON.stringify(data)}\`
      }
    })

    // Subscribe to bar updates
    const unsubscribe = context.on_bar_update((bar) => {
      context.log('New bar:', bar)
    })

    // Return cleanup function
    return () => {
      unsubscribe()
    }
  },

  unmount: () => {
    // Cleanup
  },
})
`
  )

  // .gitignore
  await fs.writeFile(
    path.join(targetDir, '.gitignore'),
    `node_modules
dist
.DS_Store
`
  )

  // README.md
  await fs.writeFile(
    path.join(targetDir, 'README.md'),
    `# ${projectName}

A TesseractPro App

## Development

\`\`\`bash
npm install
npm run dev
\`\`\`

Then add the dev server URL to TesseractPro as a development app.

## Build

\`\`\`bash
npm run build
\`\`\`

## Publish

\`\`\`bash
npm run publish
\`\`\`
`
  )
}
