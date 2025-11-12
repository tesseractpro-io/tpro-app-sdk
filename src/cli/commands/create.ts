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
          react: '^18.2.0',
          'react-dom': '^18.2.0',
        },
        devDependencies: {
          '@types/react': '^18.2.0',
          '@types/react-dom': '^18.2.0',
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
          jsx: 'react-jsx',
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

  // src/index.tsx
  await fs.writeFile(
    path.join(targetDir, 'src/index.tsx'),
    `import { defineApp } from '@tesseractpro/tpro-app-sdk'
import { createRoot } from 'react-dom/client'
import { useState, useEffect } from 'react'

function App({ context }) {
  const [currentPrice, setCurrentPrice] = useState(0)
  const [savedData, setSavedData] = useState(null)

  useEffect(() => {
    // Subscribe to bar updates
    const unsubscribe = context.on_bar_update((bar) => {
      setCurrentPrice(bar.close)
      context.log('New bar:', bar)
    })

    // Load saved data
    context.storage_get('app_data').then(setSavedData)

    return () => unsubscribe()
  }, [context])

  const handleSave = async () => {
    const data = { timestamp: Date.now(), price: currentPrice }
    await context.storage_set('app_data', data)
    setSavedData(data)
    context.show_toast('Data saved!', 'success')
  }

  const handleLoad = async () => {
    const data = await context.storage_get('app_data')
    setSavedData(data)
    if (data) {
      context.show_toast('Data loaded!', 'info')
    }
  }

  return (
    <div style={{ padding: '20px', fontFamily: 'sans-serif' }}>
      <h1>Hello from ${projectName}!</h1>

      <div style={{ marginBottom: '10px' }}>
        <strong>Market:</strong> {context.market.symbol}
      </div>
      <div style={{ marginBottom: '10px' }}>
        <strong>Timeframe:</strong> {context.timeframe.label}
      </div>
      <div style={{ marginBottom: '20px' }}>
        <strong>Current Price:</strong> {currentPrice > 0 ? currentPrice.toFixed(2) : 'Loading...'}
      </div>

      <div style={{ display: 'flex', gap: '10px', marginBottom: '10px' }}>
        <button onClick={handleSave}>Save Data</button>
        <button onClick={handleLoad}>Load Data</button>
      </div>

      {savedData && (
        <div style={{
          marginTop: '10px',
          padding: '10px',
          backgroundColor: '#f0f0f0',
          borderRadius: '4px'
        }}>
          <strong>Saved Data:</strong>
          <pre>{JSON.stringify(savedData, null, 2)}</pre>
        </div>
      )}
    </div>
  )
}

export default defineApp({
  manifest: {
    name: '${projectName}',
    version: '1.0.0',
    description: 'A TesseractPro App',
    author: 'Your Name',
  },

  mount: async (container, context) => {
    // Create React root and render
    const root = createRoot(container)
    root.render(<App context={context} />)

    // Return cleanup function
    return () => {
      root.unmount()
    }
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
