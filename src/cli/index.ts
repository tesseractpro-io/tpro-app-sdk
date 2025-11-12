#!/usr/bin/env node

import { Command } from 'commander'
import { createCommand } from './commands/create.js'
import { devCommand } from './commands/dev.js'
import { buildCommand } from './commands/build.js'
import { publishCommand } from './commands/publish.js'

const program = new Command()

program
  .name('tpro-app')
  .description('CLI tool for building Tesseract Pro Apps')
  .version('0.1.0')

program.addCommand(createCommand)
program.addCommand(devCommand)
program.addCommand(buildCommand)
program.addCommand(publishCommand)

program.parse()
