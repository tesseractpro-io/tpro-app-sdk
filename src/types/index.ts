/**
 * Storage scope flags (bitwise)
 */
export enum StorageScope {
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
 * Picked point from chart
 */
export interface PickedPoint {
  /** Price at picked point */
  price: number
  /** Time at picked point (milliseconds) */
  time: number
}

/**
 * Drawing style options
 */
export interface DrawStyle {
  /** Fill color (e.g., "rgba(255, 0, 0, 0.5)") */
  fill_color?: string
  /** Stroke/border color */
  stroke_color?: string
  /** Stroke width in pixels */
  stroke_width?: number
  /** Line dash pattern [dash length, gap length] */
  line_dash?: number[]
  /** Font size for text (default: 12) */
  font_size?: number
  /** Font weight for text */
  font_weight?: 'normal' | 'bold'
  /** Text alignment */
  text_align?: 'left' | 'center' | 'right'
  /** Text baseline */
  text_baseline?: 'top' | 'middle' | 'bottom'
}

/**
 * Point in pixel space
 */
export interface Point {
  x: number
  y: number
}

/**
 * Chart redraw callback options
 */
export interface ChartRedrawOptions {
  /** Canvas width in pixels */
  width: number
  /** Canvas height in pixels */
  height: number
}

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
   * Pick points from the chart
   * @param count Number of points to pick
   * @param labels Labels for each pick (or single label for all)
   * @returns Array of picked points, or null if cancelled
   * @throws Error if chart changes or space changes during picking
   */
  pick(count: number, labels: string | string[]): Promise<PickedPoint[] | null>

  /**
   * Drawing API - draw on the active chart's tools layer
   */
  draw: {
    /**
     * Draw a line
     * @param x1 Start X coordinate (pixels)
     * @param y1 Start Y coordinate (pixels)
     * @param x2 End X coordinate (pixels)
     * @param y2 End Y coordinate (pixels)
     * @param style Drawing style options
     */
    line(x1: number, y1: number, x2: number, y2: number, style?: DrawStyle): void

    /**
     * Draw a rectangle
     * @param x Top-left X coordinate (pixels)
     * @param y Top-left Y coordinate (pixels)
     * @param width Width (pixels)
     * @param height Height (pixels)
     * @param style Drawing style options
     */
    rectangle(x: number, y: number, width: number, height: number, style?: DrawStyle): void

    /**
     * Draw a polygon (connected lines)
     * @param points Array of points in pixel coordinates
     * @param style Drawing style options
     */
    polygon(points: Point[], style?: DrawStyle): void

    /**
     * Draw text
     * @param text Text to draw
     * @param x X coordinate (pixels)
     * @param y Y coordinate (pixels)
     * @param style Drawing style options
     */
    text(text: string, x: number, y: number, style?: DrawStyle): void
  }

  /**
   * Time conversion utilities
   */
  time: {
    /**
     * Convert time (milliseconds) to X pixel coordinate
     * @param time Time in milliseconds
     * @returns X pixel coordinate, or null if conversion not available
     */
    to_x(time: number): number | null

    /**
     * Convert X pixel coordinate to time (milliseconds)
     * @param x X pixel coordinate
     * @returns Time in milliseconds, or null if conversion not available
     */
    to_time(x: number): number | null
  }

  /**
   * Price conversion utilities
   */
  price: {
    /**
     * Convert price to Y pixel coordinate
     * @param price Price value
     * @returns Y pixel coordinate, or null if conversion not available
     */
    to_y(price: number): number | null

    /**
     * Convert Y pixel coordinate to price
     * @param y Y pixel coordinate
     * @returns Price value, or null if conversion not available
     */
    to_price(y: number): number | null
  }

  /**
   * Subscribe to chart redraw events
   * This is called whenever the active chart redraws, allowing the app to redraw its visualizations
   * @param callback Called on each chart redraw with options including canvas dimensions
   * @returns Unsubscribe function
   */
  on_chart_redraw(callback: (options: ChartRedrawOptions) => void): () => void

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
 * React component type for TProApps
 */
export type TProAppComponent = (props: { context: TProAppContext }) => any

/**
 * App definition
 */
export interface TProApp {
  /** App manifest */
  manifest: TProAppManifest
  /** React component */
  component: TProAppComponent
}

/**
 * Define a TProApp
 */
export type DefineApp = (app: TProApp) => TProApp
