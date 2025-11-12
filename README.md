# TesseractPro App SDK

Official SDK for building TesseractPro Apps - extend TesseractPro with custom functionality.

## Quick Start

Create a new TProApp:

```bash
npx @tesseractpro/tpro-app-sdk create my-app
cd my-app
npm install
npm run dev
```

## Features

- 🚀 **Hot Reload**: Instant updates during development
- 🔒 **Isolated Execution**: Apps run in sandboxed environments
- 📊 **Chart Integration**: Access real-time market data and chart context
- 💾 **Scoped Storage**: Flexible data storage with bitwise scopes (USER, MARKET, SPACE, TIMEFRAME)
- 🔄 **Real-time Sync**: Cross-device data synchronization
- 📦 **ESM Bundles**: Single-file deployment
- 🛠️ **CLI Tools**: Built-in development server and publishing

## CLI Commands

```bash
# Create a new app
npx @tesseractpro/tpro-app-sdk create <app-name>

# Start development server
npm run dev

# Build for production
npm run build

# Publish to TesseractPro
npm run publish
```

## Example App

```typescript
import { defineApp } from '@tesseractpro/tpro-app-sdk'

export default defineApp({
  manifest: {
    name: 'My App',
    version: '1.0.0',
    description: 'A custom TesseractPro app',
    author: 'Your Name',
  },

  mount: async (container, context) => {
    // Create UI
    container.innerHTML = `
      <div style="padding: 20px;">
        <h1>Hello from ${context.market.symbol}!</h1>
        <p>Timeframe: ${context.timeframe.label}</p>
      </div>
    `

    // Subscribe to bar updates
    const unsubscribe = context.on_bar_update((bar) => {
      console.log('New bar:', bar)
    })

    // Store data
    await context.storage_set('my_key', { value: 123 })

    // Load data
    const data = await context.storage_get('my_key')

    // Return cleanup function
    return () => {
      unsubscribe()
    }
  },

  unmount: () => {
    // Cleanup when app is closed
  },
})
```

## SDK API

### Context Properties

- `context.market` - Current market info (symbol, name, exchange)
- `context.space` - Current space info
- `context.timeframe` - Current timeframe info

### Storage Methods

- `storage_get<T>(key, scope?)` - Get stored value
- `storage_set(key, value, scope?)` - Store value
- `storage_delete(key, scope?)` - Delete value
- `storage_keys(scope?)` - List all keys
- `storage_on_change(callback)` - Subscribe to changes

### Chart Methods

- `get_current_bar()` - Get current bar data
- `get_historical_bars(from, to, limit?)` - Get historical data
- `on_bar_update(callback)` - Subscribe to bar updates

### Event Subscriptions

- `on_market_change(callback)` - Subscribe to market changes
- `on_timeframe_change(callback)` - Subscribe to timeframe changes
- `on_space_change(callback)` - Subscribe to space changes

### UI Methods

- `show_toast(message, type?, duration?)` - Show notification
- `log(...messages)` - Development logging

## Storage Scopes

Control data isolation with bitwise scope flags:

```typescript
// User-level (default)
await context.storage_set('key', value)

// Market-specific
await context.storage_set('key', value, { market: true })

// Space + market specific
await context.storage_set('key', value, {
  space: true,
  market: true
})

// Full isolation (space + market + timeframe)
await context.storage_set('key', value, {
  space: true,
  market: true,
  timeframe: true
})
```

Data automatically syncs across devices in real-time!

## Documentation

Visit [docs.tesseractpro.dev](https://docs.tesseractpro.dev) for full documentation.

## Support

- Website: [tesseractpro.dev](https://tesseractpro.dev)
- Issues: [GitHub Issues](https://github.com/tesseractpro-io/tpro-app-sdk/issues)

## License

MIT © Tesseract Pro
