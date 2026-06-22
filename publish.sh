#!/usr/bin/env bash
set -euo pipefail

# nuxt-guided-tour publish script — run from the monorepo ROOT.
#
# Publishes the packages/nuxt-guided-tour module to npm. It lives at the repo
# root (not inside packages/) so you can run it right after committing changes
# without hunting for it.
#
# Usage:
#   ./publish.sh                 — bump patch version and publish (default)
#   ./publish.sh patch           — bump patch version and publish
#   ./publish.sh minor           — bump minor version and publish
#   ./publish.sh major           — bump major version and publish
#   ./publish.sh minor 123456    — bump + publish, passing a 2FA OTP (skips the
#                                  y/N confirm; needed for npm 2FA / CI)
#   ./publish.sh --dry-run       — build + pack dry run only; no version change,
#                                  no publish (great for a pre-flight check)
#   ./publish.sh minor --dry-run — dry run for a specific bump, so the CHANGELOG
#                                  check matches the version a real publish would use

PACKAGE_NAME="nuxt-guided-tour"
PKG_DIR="packages/nuxt-guided-tour"
CHANGELOG="CHANGELOG.md"
BUMP="${1:-patch}"
OTP="${2:-}"
DRY_RUN=false

# --dry-run may be passed alone (defaults to a patch bump) or after a bump type,
# e.g. `./publish.sh minor --dry-run`.
if [[ "$BUMP" == "--dry-run" ]]; then
  DRY_RUN=true
  BUMP="patch"
elif [[ "$OTP" == "--dry-run" ]]; then
  DRY_RUN=true
  OTP=""
fi

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

info()  { echo -e "${GREEN}[guided-tour]${NC} $1"; }
warn()  { echo -e "${YELLOW}[guided-tour]${NC} $1"; }
error() { echo -e "${RED}[guided-tour]${NC} $1" >&2; }

# Read a field from the module's package.json without depending on jq.
pkg_field() {
  node -p "require('./$PKG_DIR/package.json').$1"
}

# Restore the module package.json if we bail after bumping.
revert_version() {
  git checkout -- "$PKG_DIR/package.json"
}

# ─── Preflight checks ───────────────────────────────────────────────

# Must be run from the monorepo root (where this script lives).
if [[ ! -f "package.json" || ! -f "$PKG_DIR/package.json" ]]; then
  error "Run this from the monorepo root (couldn't find $PKG_DIR/package.json)."
  exit 1
fi

# Verify we're pointed at the right package.
ACTUAL_NAME=$(pkg_field name)
if [[ "$ACTUAL_NAME" != "$PACKAGE_NAME" ]]; then
  error "$PKG_DIR/package.json name is '$ACTUAL_NAME', expected '$PACKAGE_NAME'."
  exit 1
fi

# Check npm login.
if ! npm whoami &>/dev/null; then
  warn "Not logged in to npm. Logging in now..."
  npm login
fi
info "Logged in as: $(npm whoami)"

# Refuse to publish a dirty tree, so the release commit is just the version bump.
if [[ -n "$(git status --porcelain)" ]]; then
  error "Uncommitted changes detected. Commit or stash before publishing."
  git status --short
  exit 1
fi

# Validate bump type.
if [[ "$BUMP" != "patch" && "$BUMP" != "minor" && "$BUMP" != "major" ]]; then
  error "Invalid bump type: '$BUMP'. Use patch, minor, or major."
  exit 1
fi

# Sanity-check OTP format if provided (npm 2FA codes are 6 digits).
if [[ -n "$OTP" && ! "$OTP" =~ ^[0-9]{6}$ ]]; then
  warn "OTP '$OTP' doesn't look like a 6-digit code — passing it through anyway."
fi

# ─── First-time detection ───────────────────────────────────────────

FIRST_TIME=false
if ! npm view "$PACKAGE_NAME" version &>/dev/null 2>&1; then
  FIRST_TIME=true
  warn "Package '$PACKAGE_NAME' not found on npm — this is a first-time publish."
fi

# ─── Version bump ───────────────────────────────────────────────────

CURRENT_VERSION=$(pkg_field version)
info "Current version: $CURRENT_VERSION"
info "Bumping: $BUMP"
# Bump in Node rather than `npm version`. This is a pnpm monorepo whose sibling
# packages use the `workspace:*` protocol; `npm version` is workspace-aware from
# the root config and errors on that protocol. Editing the one package.json
# sidesteps it entirely.
NEW_VERSION=$(BUMP="$BUMP" PKG_DIR="$PKG_DIR" node -e '
  const fs = require("fs")
  const path = `./${process.env.PKG_DIR}/package.json`
  const pkg = JSON.parse(fs.readFileSync(path, "utf8"))
  const [maj, min, pat] = pkg.version.split(".").map(Number)
  const bump = process.env.BUMP
  const next = bump === "major" ? [maj + 1, 0, 0]
    : bump === "minor" ? [maj, min + 1, 0]
    : [maj, min, pat + 1]
  pkg.version = next.join(".")
  fs.writeFileSync(path, JSON.stringify(pkg, null, 2) + "\n")
  console.log(pkg.version)
')
info "New version: $NEW_VERSION"

# ─── CHANGELOG check ────────────────────────────────────────────────

# Require a CHANGELOG entry for the new version before publishing.
if ! grep -q "\[$NEW_VERSION\]" "$CHANGELOG"; then
  error "$CHANGELOG has no entry for [$NEW_VERSION]. Add one before publishing."
  revert_version
  exit 1
fi
info "$CHANGELOG entry for $NEW_VERSION found."

# ─── Build ──────────────────────────────────────────────────────────

info "Building module..."
echo ""
( cd "$PKG_DIR" && npm run build )
echo ""

# ─── Dry run ────────────────────────────────────────────────────────

info "Running publish dry run..."
echo ""
if [[ "$FIRST_TIME" == true ]]; then
  ( cd "$PKG_DIR" && npm publish --access public --dry-run --no-workspaces )
else
  ( cd "$PKG_DIR" && npm publish --dry-run --no-workspaces )
fi
echo ""

if [[ "$DRY_RUN" == true ]]; then
  # Revert the version bump since we're not publishing.
  revert_version
  info "Dry run complete. No changes made."
  exit 0
fi

# ─── Confirm ────────────────────────────────────────────────────────

# An OTP is an explicit, time-sensitive signal of intent — skip the prompt so
# the code doesn't expire while waiting (and so non-interactive runs work).
if [[ -n "$OTP" ]]; then
  info "OTP provided — skipping confirmation and publishing now."
else
  echo ""
  if [[ "$FIRST_TIME" == true ]]; then
    warn "About to publish $PACKAGE_NAME@$NEW_VERSION for the FIRST TIME."
  else
    warn "About to publish $PACKAGE_NAME@$NEW_VERSION"
  fi
  read -p "Proceed? (y/N) " -n 1 -r
  echo ""

  if [[ ! $REPLY =~ ^[Yy]$ ]]; then
    revert_version
    info "Aborted. No changes made."
    exit 0
  fi
fi

# ─── Publish ────────────────────────────────────────────────────────

# --no-workspaces publishes just this package and stops npm from scanning the
# `workspace:*` sibling packages. ${OTP:+--otp "$OTP"} expands to nothing when no
# OTP was given, or to the --otp flag and code when one was. If omitted and 2FA
# is on, npm prompts.
if [[ "$FIRST_TIME" == true ]]; then
  ( cd "$PKG_DIR" && npm publish --access public --no-workspaces ${OTP:+--otp "$OTP"} )
else
  ( cd "$PKG_DIR" && npm publish --no-workspaces ${OTP:+--otp "$OTP"} )
fi

# ─── Git commit + tag ───────────────────────────────────────────────

git add "$PKG_DIR/package.json"
git commit -m "release: v$NEW_VERSION"
git tag "v$NEW_VERSION"

git push && git push --tags

# ─── Done ───────────────────────────────────────────────────────────

echo ""
info "Published $PACKAGE_NAME@$NEW_VERSION"
info "npm: https://www.npmjs.com/package/$PACKAGE_NAME"
info ""
info "Consumers can update with:"
info "  npm install $PACKAGE_NAME@latest   # or pnpm add / yarn add"
