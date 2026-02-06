#!/usr/bin/env node
const { execSync } = require('child_process');

// Ensure we can find readline-sync
try {
  module.paths.push(execSync('npm root -g').toString().trim());
} catch (e) {}

const green = (s) => `\x1b[32m${s}\x1b[0m`;
const yellow = (s) => `\x1b[33m${s}\x1b[0m`;
const cyan = (s) => `\x1b[36m${s}\x1b[0m`;

const args = process.argv.slice(2);
const flags = {
  add: args.some(a => a.startsWith('-') && a.includes('a')),
  update: args.some(a => a.startsWith('-') && a.includes('u')),
  yes: args.some(a => a.startsWith('-') && a.includes('y')),
  help: args.some(a => a.startsWith('-') && a.includes('h'))
};

if (flags.help) {
  console.log(`${cyan("npm to bun Sync Manager")}\nUsage: sync-bun [-auy] [modules...]\n-a: Add missing\n-u: Update outdated\n-y: Auto-confirm`);
  process.exit(0);
}

const filterList = args.filter(a => !a.startsWith('-') || (a.startsWith('-') && !/^[auyh-]+$/.test(a)));
const isExcludeMode = filterList.some(f => f.startsWith('-'));
const normalizedFilter = filterList.map(f => f.replace(/^-/, ''));

// 1. Get npm packages via JSON (Reliable)
const getNpmPkgs = () => {
  try {
    const out = execSync("npm list -g --depth=0 --json", { stdio: ['pipe', 'pipe', 'ignore'] }).toString();
    const data = JSON.parse(out);
    const deps = data.dependencies || {};
    return Object.fromEntries(Object.entries(deps).map(([k, v]) => [k, v.version]));
  } catch (e) { return {}; }
};

// 2. Get bun packages via Text Tree (Most reliable for Bun)
const getBunPkgs = () => {
  try {
    const out = execSync("bun pm list -g", { stdio: ['pipe', 'pipe', 'ignore'] }).toString();
    const lines = out.split('\n');
    const map = {};
    lines.forEach(line => {
      // Matches "├── name@ver" or "└── name@ver"
      const match = line.match(/[├└]──\s+(.+?)@([\d\.]+.*)/);
      if (match) {
        map[match[1]] = match[2];
      }
    });
    return map;
  } catch (e) { return {}; }
};

console.log(cyan("Comparing Global Modules..."));
const npmMap = getNpmPkgs();
const bunMap = getBunPkgs();

let allNames = Array.from(new Set([...Object.keys(npmMap), ...Object.keys(bunMap)]))
  .filter(n => !['npm', 'corepack'].includes(n)).sort();

if (normalizedFilter.length > 0) {
  allNames = allNames.filter(n => isExcludeMode ? !normalizedFilter.includes(n) : normalizedFilter.includes(n));
}

console.log("-".repeat(60));
console.log(`${"Package".padEnd(25)} | ${"npm".padEnd(12)} | bun`);
console.log("-".repeat(60));

const toSync = [];
allNames.forEach(name => {
  const nVer = npmMap[name] || "n/a";
  const bVer = bunMap[name] || "n/a";
  let arrow = "   ";

  if (nVer !== "n/a" && bVer === "n/a") {
    arrow = green("<++ (Add)");
    if (flags.add) toSync.push(`${name}@${nVer}`);
  } else if (nVer !== "n/a" && bVer !== "n/a" && nVer !== bVer) {
    // Simple version comparison
    if (nVer !== bVer) {
        arrow = yellow("<-- (Update)");
        if (flags.update) toSync.push(`${name}@${nVer}`);
    }
  }
  console.log(`${name.padEnd(25)} | ${nVer.padEnd(12)} | ${bVer} ${arrow}`);
});

console.log("-".repeat(60));

if (toSync.length > 0) {
  let proceed = flags.yes;
  if (!proceed) {
    try {
      const rl = require('readline-sync');
      proceed = rl.keyInYN(yellow(`Sync ${toSync.length} package(s) to Bun? `));
    } catch (e) { proceed = false; }
  }
  if (proceed) {
    toSync.forEach(p => {
      console.log(green(`Syncing ${p}...`));
      execSync(`bun add -g ${p}`, { stdio: 'inherit' });
    });
  }
} else if (!flags.add && !flags.update) {
  console.log(cyan("Safe Mode. Use -a --add (same ver) or -u --update (latest ver)."));
}
