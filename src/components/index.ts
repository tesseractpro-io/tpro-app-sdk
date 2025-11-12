/**
 * Components provided by the TProApp SDK
 *
 * This module re-exports components and utilities that are available
 * to all TProApps without requiring them as separate dependencies.
 */

// Re-export all Lucide React icons
export * as icons from 'lucide-react'

// Re-export UI components
import { Button, buttonVariants } from './ui/button.js'
import { Checkbox } from './ui/checkbox.js'

export const ui = {
  Button,
  buttonVariants,
  Checkbox,
}
