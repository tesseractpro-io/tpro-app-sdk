#!/bin/bash
set -e

TYPE=${1:-patch}
PACKAGE_JSON="package.json"

# Read current version
CURRENT_VERSION=$(grep '"version"' $PACKAGE_JSON | head -1 | sed 's/.*"\(.*\)".*/\1/')
IFS='.' read -ra VERSION_PARTS <<< "$CURRENT_VERSION"

MAJOR=${VERSION_PARTS[0]}
MINOR=${VERSION_PARTS[1]}
PATCH=${VERSION_PARTS[2]}

# Bump version based on type
case $TYPE in
  major)
    MAJOR=$((MAJOR + 1))
    MINOR=0
    PATCH=0
    ;;
  minor)
    MINOR=$((MINOR + 1))
    PATCH=0
    ;;
  patch)
    PATCH=$((PATCH + 1))
    ;;
  *)
    echo "Unknown version type: $TYPE"
    exit 1
    ;;
esac

NEW_VERSION="$MAJOR.$MINOR.$PATCH"

# Update package.json
sed -i.bak "s/\"version\": \"$CURRENT_VERSION\"/\"version\": \"$NEW_VERSION\"/" $PACKAGE_JSON
rm -f $PACKAGE_JSON.bak

# Commit and tag
git add $PACKAGE_JSON
git commit -m "chore: bump version to $NEW_VERSION"
git tag "v$NEW_VERSION"

echo "v$NEW_VERSION"
