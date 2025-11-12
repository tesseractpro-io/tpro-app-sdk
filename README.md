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

Apps can use React, TypeScript, and any npm packages you need!

## Features

- 🚀 **Hot Reload**: Instant updates during development
- 🔒 **Isolated Execution**: Apps run in sandboxed environments
- 📊 **Chart Integration**: Access real-time market data and chart context
- 💾 **Scoped Storage**: Flexible data storage with bitwise scopes (MARKET, SPACE, TIMEFRAME)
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
import { createRoot } from 'react-dom/client'
import { useState, useEffect } from 'react'

// Your React component
function MyApp({ context }) {
  const [currentPrice, setCurrentPrice] = useState(0)
  const [savedData, setSavedData] = useState(null)

  useEffect(() => {
    // Subscribe to bar updates
    const unsubscribe = context.on_bar_update((bar) => {
      setCurrentPrice(bar.close)
    })

    // Load saved data
    context.storage_get('my_data').then(setSavedData)

    return () => unsubscribe()
  }, [context])

  const handleSave = async () => {
    const data = { timestamp: Date.now(), price: currentPrice }
    await context.storage_set('my_data', data)
    setSavedData(data)
    context.show_toast('Data saved!', 'success')
  }

  return (
    <div style={{ padding: '20px' }}>
      <h1>Trading Journal</h1>
      <div>
        <strong>Market:</strong> {context.market.symbol}
      </div>
      <div>
        <strong>Timeframe:</strong> {context.timeframe.label}
      </div>
      <div>
        <strong>Current Price:</strong> {currentPrice.toFixed(2)}
      </div>

      <button onClick={handleSave} style={{ marginTop: '10px' }}>
        Save Data
      </button>

      {savedData && (
        <div style={{ marginTop: '10px' }}>
          Last saved: {new Date(savedData.timestamp).toLocaleString()}
        </div>
      )}
    </div>
  )
}

export default defineApp({
  manifest: {
    name: 'Trading Journal',
    version: '1.0.0',
    description: 'Track your trading activity',
    author: 'Your Name',
  },

  mount: async (container, context) => {
    // Create React root and render
    const root = createRoot(container)
    root.render(<MyApp context={context} />)

    // Return cleanup function
    return () => {
      root.unmount()
    }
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

Full documentation coming soon.

## Support

For support, please contact the TesseractPro team.

## License

MIT © Tesseract Pro
