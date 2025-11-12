import { useState, useEffect, useCallback, useRef } from 'react'
import type { StorageScopeOptions } from '../types/index.js'

export interface UseStorageStateOptions {
  key: string
  scope?: StorageScopeOptions
  defaultValue?: any
}

/**
 * A hook that works like useState but persists to TProApp storage
 *
 * @param context - The TProApp context object
 * @param options - Configuration options
 * @returns A tuple of [value, setValue] similar to useState
 *
 * @example
 * ```tsx
 * function MyApp({ context }) {
 *   const [count, setCount] = useStorageState(context, {
 *     key: 'my_counter',
 *     scope: { market: true },  // Scoped to current market
 *     defaultValue: 0
 *   })
 *
 *   return (
 *     <button onClick={() => setCount(count + 1)}>
 *       Count: {count}
 *     </button>
 *   )
 * }
 * ```
 */
export function useStorageState<T = any>(
  context: any,
  options: UseStorageStateOptions
): [T, (value: T | ((prev: T) => T)) => void] {
  const { key, scope, defaultValue } = options

  const [value, setValue] = useState<T>(defaultValue)
  const [isLoaded, setIsLoaded] = useState(false)
  const isMountedRef = useRef(true)

  // Load initial value from storage
  useEffect(() => {
    isMountedRef.current = true

    const loadValue = async () => {
      try {
        const stored = await context.storage_get(key, scope)

        if (isMountedRef.current) {
          if (stored !== undefined && stored !== null) {
            setValue(stored)
          }
          setIsLoaded(true)
        }
      } catch (error) {
        console.error('Failed to load from storage:', error)
        if (isMountedRef.current) {
          setIsLoaded(true)
        }
      }
    }

    loadValue()

    return () => {
      isMountedRef.current = false
    }
  }, [context, key, scope])

  // Update function that also persists to storage
  const updateValue = useCallback(
    (newValue: T | ((prev: T) => T)) => {
      setValue((prevValue) => {
        const valueToStore = typeof newValue === 'function'
          ? (newValue as (prev: T) => T)(prevValue)
          : newValue

        // Persist to storage asynchronously
        context.storage_set(key, valueToStore, scope).catch((error: any) => {
          console.error('Failed to save to storage:', error)
        })

        return valueToStore
      })
    },
    [context, key, scope]
  )

  return [value, updateValue]
}
