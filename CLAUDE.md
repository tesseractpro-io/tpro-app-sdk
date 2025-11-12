# TProApp SDK - Development Guide

This file provides guidance to Claude Code when working with the TProApp SDK.

## Overview

The TProApp SDK (`@tesseractpro/tpro-app-sdk`) provides tools for building TesseractPro apps with:
- TypeScript support
- Hot Module Replacement (HMR) for development
- CLI tools for creating, building, and publishing apps
- Type-safe context API for accessing market data, storage, and events

## Project Structure

```
tpro-app-sdk/
├── src/
│   ├── cli/          # CLI commands (create, dev, build, publish)
│   ├── dev/          # Development server with HMR
│   ├── types/        # TypeScript type definitions
│   └── index.ts      # Main exports
├── scripts/
│   └── bump-version.sh  # Version bumping script
└── package.json
```

## Publishing to npm

When publishing a new version of the SDK to npm, follow these steps:

### 1. Ensure all changes are committed

```bash
cd packages/tpro-app-sdk
git status  # Should show clean working tree
```

### 2. Bump the version

Use the provided script to bump the version. This will:
- Update package.json version
- Commit the version change
- Create a git tag

```bash
# For a patch version (0.5.1 -> 0.5.2)
./scripts/bump-version.sh patch

# For a minor version (0.5.2 -> 0.6.0)
./scripts/bump-version.sh minor

# For a major version (0.6.0 -> 1.0.0)
./scripts/bump-version.sh major
```

**IMPORTANT:** Always use this script instead of `npm version` because it handles the workspace configuration correctly.

### 3. Publish to npm

```bash
npm publish --access public
```

This will:
- Run the build process automatically (via `prepublishOnly` script)
- Compile TypeScript to JavaScript
- Publish to npm registry with public access

### 4. Verify publication

Check that the package is available on npm:
```bash
npm view @tesseractpro/tpro-app-sdk
```

## Common Issues

### "Git working directory not clean" error

If you get this error when running `npm version`:
- Make sure all changes are committed first
- Use `./scripts/bump-version.sh` instead of `npm version`

### "Unsupported URL Type: workspace:*" error

This happens when npm tries to handle workspace dependencies. The bump-version.sh script handles this correctly.

### Missing build files

If the build is missing files, run manually:
```bash
npm run build
```

## Development Workflow

1. Make changes to SDK code in `src/`
2. Test changes locally by linking the package
3. Commit changes with conventional commit messages
4. Bump version using `./scripts/bump-version.sh`
5. Publish to npm using `npm publish --access public`

## Version Guidelines

Follow semantic versioning:
- **Patch** (0.5.1 -> 0.5.2): Bug fixes, no breaking changes
- **Minor** (0.5.2 -> 0.6.0): New features, backwards compatible
- **Major** (0.6.0 -> 1.0.0): Breaking changes

## Related Documentation

- Main project CLAUDE.md: `/TesseractPro/CLAUDE.md`
- Package README: `./README.md`
- TypeScript types: `./src/types/index.ts`
