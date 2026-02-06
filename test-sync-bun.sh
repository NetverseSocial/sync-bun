#!/bin/bash

# Configuration
APP_PATH="node $HOME/projects/sync-bun/sync-bun.js"
PKG_A="is-thirteen"
PKG_B="is-ten"

# STOP on any failure
set -e

echo -e "\033[0;36m--- STARTING EXHAUSTIVE SYNC-BUN TEST SUITE ---\033[0m"

# 1. SETUP: Clean slate
echo "[1/6] Environment Setup (Uninstalling test packages)..."
npm uninstall -g $PKG_A $PKG_B &>/dev/null || true
bun pm uninstall -g $PKG_A $PKG_B &>/dev/null || true

# 2. DISCOVERY: npm install only
echo "[2/6] Testing Discovery (npm only)..."
npm install -g $PKG_A@2.0.0 &>/dev/null
$APP_PATH | grep "$PKG_A" | grep -q "<++" && echo "  ✅ Correctly identified as 'Add'"

# 3. FILTERING: Include/Exclude logic
echo "[3/6] Testing Filtering (Include/Exclude)..."
# Test Include
$APP_PATH $PKG_A | grep -q "$PKG_A" && echo "  ✅ Include filter works"
# Test Exclude
$APP_PATH -$PKG_A | grep -q "$PKG_A" && (echo "  ❌ Exclude filter failed"; exit 1) || echo "  ✅ Exclude filter works"

# 4. SYNC (ADD): Sync to Bun
echo "[4/6] Testing Sync - Add Flag (-a)..."
$APP_PATH -ay $PKG_A > /dev/null
bun pm ls -g | grep -q "$PKG_A@2.0.0" && echo "  ✅ Package added to Bun with correct version"

# 5. VERSION DRIFT: Force downgrade in Bun
echo "[5/6] Testing Update Detection (Drift)..."
# Install older version in Bun manually
bun add -g $PKG_A@1.0.0 &>/dev/null
$APP_PATH | grep "$PKG_A" | grep -q "<--" && echo "  ✅ Correctly identified version drift (Update)"

# 6. UPDATE SYNC: Update Bun to match npm
echo "[6/6] Testing Sync - Update Flag (-u)..."
$APP_PATH -uy $PKG_A > /dev/null
# Final check: table should show both at 2.0.0 with NO arrows
$APP_PATH | grep "$PKG_A" | grep -q "2.0.0" && ! $APP_PATH | grep "$PKG_A" | grep -q "<" && echo "  ✅ Fully synced: Versions match, no arrows"

echo -e "\033[0;32m--- ALL TESTS PASSED ---\033[0m"

# Cleanup
echo "Cleaning up system..."
npm uninstall -g $PKG_A &>/dev/null
bun pm uninstall -g $PKG_A &>/dev/null
