/**
 * Storage scope flags (bitwise)
 */
export enum StorageScope {
  /** Scoped to the app ID (always enforced) */
  APPID = 0x1,
  /** Scoped to the user (always enforced) */
  USER = 0x2,
  /** Scoped to the current market */
  MARKET = 0x4,
  /** Scoped to the current space */
  SPACE = 0x8,
  /** Scoped to the current timeframe */
  TIMEFRAME = 0x10,
}

/**
 * Options for creating a storage scope
 */
export interface StorageScopeOptions {
  /** Include market in scope */
  market?: boolean
  /** Include space in scope */
  space?: boolean
  /** Include timeframe in scope */
  timeframe?: boolean
}

/**
 * Current market context
 */
export interface MarketContext {
  /** Market symbol (e.g., "BTCUSD") */
  symbol: string
  /** Market ID */
  market_id: string
  /** Market name */
  name: string
  /** Exchange */
  exchange: string
}

/**
 * Current space context
 */
export interface SpaceContext {
  /** Space ID */
  space_id: string
  /** Space name */
  name: string
}

/**
 * Current timeframe context
 */
export interface TimeframeContext {
  /** Timeframe in seconds */
  timeframe: number
  /** Timeframe label (e.g., "1H", "1D") */
  label: string
}

/**
 * Current chart bar
 */
export interface CurrentBar {
  /** Open price */
  open: number
  /** High price */
  high: number
  /** Low price */
  low: number
  /** Close price */
  close: number
  /** Volume */
  volume: number
  /** Timestamp (milliseconds) */
  time: number
}

/**
 * Historical bar
 */
export interface HistoricalBar extends CurrentBar {}

/**
 * SDK Context - provides access to the host application
 */
export interface TProAppContext {
  /** Current market */
  readonly market: MarketContext
  /** Current space */
  readonly space: SpaceContext
  /** Current timeframe */
  readonly timeframe: TimeframeContext

  /**
   * Get value from storage
   * @param key Storage key
   * @param scope Storage scope options
   * @returns The stored value or undefined
   */
  storage_get<T = any>(key: string, scope?: StorageScopeOptions): Promise<T | undefined>

  /**
   * Set value in storage
   * @param key Storage key
   * @param value Value to store (must be JSON serializable)
   * @param scope Storage scope options
   */
  storage_set(key: string, value: any, scope?: StorageScopeOptions): Promise<void>

  /**
   * Delete value from storage
   * @param key Storage key
   * @param scope Storage scope options
   */
  storage_delete(key: string, scope?: StorageScopeOptions): Promise<void>

  /**
   * Get all storage keys for the given scope
   * @param scope Storage scope options
   * @returns Array of storage keys
   */
  storage_keys(scope?: StorageScopeOptions): Promise<string[]>

  /**
   * Subscribe to storage changes
   * @param callback Called when storage changes
   * @returns Unsubscribe function
   */
  storage_on_change(callback: (event: StorageChangeEvent) => void): () => void

  /**
   * Get current bar data
   * @returns Current bar or null if not available
   */
  get_current_bar(): Promise<CurrentBar | null>

  /**
   * Get historical bar data
   * @param from Start timestamp (milliseconds)
   * @param to End timestamp (milliseconds)
   * @param limit Maximum number of bars to return
   * @returns Array of historical bars
   */
  get_historical_bars(from: number, to: number, limit?: number): Promise<HistoricalBar[]>

  /**
   * Subscribe to bar updates
   * @param callback Called on each bar update
   * @returns Unsubscribe function
   */
  on_bar_update(callback: (bar: CurrentBar) => void): () => void

  /**
   * Subscribe to market changes
   * @param callback Called when market changes
   * @returns Unsubscribe function
   */
  on_market_change(callback: (market: MarketContext) => void): () => void

  /**
   * Subscribe to timeframe changes
   * @param callback Called when timeframe changes
   * @returns Unsubscribe function
   */
  on_timeframe_change(callback: (timeframe: TimeframeContext) => void): () => void

  /**
   * Subscribe to space changes
   * @param callback Called when space changes
   * @returns Unsubscribe function
   */
  on_space_change(callback: (space: SpaceContext) => void): () => void

  /**
   * Show a toast notification
   * @param message Message to display
   * @param type Toast type
   * @param duration Duration in milliseconds (default: 3000)
   */
  show_toast(message: string, type?: 'info' | 'success' | 'warning' | 'error', duration?: number): void

  /**
   * Log message (only visible in development)
   * @param messages Messages to log
   */
  log(...messages: any[]): void
}

/**
 * Storage change event
 */
export interface StorageChangeEvent {
  /** Storage key that changed */
  key: string
  /** New value */
  value: any
  /** Scope that changed */
  scope: number
  /** Space ID (if scoped) */
  space_id?: string
  /** Market ID (if scoped) */
  market_id?: string
  /** Timeframe (if scoped) */
  timeframe?: number
}

/**
 * App manifest
 */
export interface TProAppManifest {
  /** App name */
  name: string
  /** App version */
  version: string
  /** Short description */
  description?: string
  /** Author name */
  author?: string
  /** Author email */
  author_email?: string
  /** Icon URL (optional, can be provided during publish) */
  icon?: string
  /** Minimum required SDK version */
  min_sdk_version?: string
}

/**
 * App definition
 */
export interface TProApp {
  /** App manifest */
  manifest: TProAppManifest
  /** App mount function */
  mount: (container: HTMLElement, context: TProAppContext) => void | Promise<void>
  /** App unmount function (optional) */
  unmount?: () => void | Promise<void>
}

/**
 * Define a TProApp
 */
export type DefineApp = (app: TProApp) => TProApp
