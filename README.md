# npm to bun Sync Manager (Universal)

A high-performance CLI tool to bridge the gap between your `npm` and `bun` global environments. 

## The Problem
Many AI agents (like Claude) and legacy scripts default to `npm install -g`, but you want the execution speed of `bun` for the actual binaries. Manually keeping these in sync is tedious and leads to version drift.

## The Solution
`sync-bun` compares your global modules across both runtimes, identifies missing packages or version mismatches, and allows you to sync them with a single command.

## Features
- **Smart Discovery:** Side-by-side version comparison table.
- **Drift Detection:** Visual indicators (`<--`, `<++`) for outdated or missing packages.
- **Advanced Filtering:** Include or Exclude specific modules using `name` or `-name`.
- **NVM Ready:** Dynamically resolves paths regardless of your active Node version.
- **Interactive:** Prompts for confirmation unless the `-y` flag is used.

---

## Installation

1. Clone this repository to your chosen path (e.g., `~/sync-bun`).
2. Install the interactive dependency globally:
        npm install -g readline-sync

### Set up your Alias
To use `sync-bun` from anywhere, add this line to your shell profile (`~/.zshrc` or `~/.bashrc`):

    alias sync-bun='node <path-to-your>/sync-bun.js'
    
*(Example: `alias sync-bun='node ~/projects/sync-bun/sync-bun.js'`)*

---

## Usage Examples

### 1. Safe Mode (Check Status)
View the comparison table without making any changes.

    sync-bun

### 2. Basic Syncing
Add missing packages and update outdated ones.

    sync-bun -a      # Add missing packages (matching npm version)
    sync-bun -u      # Update outdated packages (to match newer npm)
    sync-bun -y      # Skip confirmation prompt (auto-yes)
    sync-bun -auy    # Add and Update everything (all flags combined)

### 3. Advanced Filtering
Only sync specific modules, or protect certain modules from being touched.

    # Only sync 'playwriter'
    sync-bun -a playwriter

    # Sync a list of modules: 'playwriter' and 'my-module'
    sync-bun -a playwriter my-module

    # Sync everything EXCEPT 'typescript' and 'eslint'
    sync-bun -au -typescript -eslint

---

## Dashboard Indicators
- **`<++ (Add)`** : Package exists in npm but is missing in Bun.
- **`<-- (Update)`** : npm has a newer version than Bun.
- **`--> (Bun New)`** : Bun has a newer version than npm (No sync required).

## Development & Testing
A robust test suite is included in `test-sync-bun.sh`. It simulates real-world version drift and verifies that all flags and filters function correctly across different Node versions.

To run tests:

    ./test-sync-bun.sh

## License
MIT
