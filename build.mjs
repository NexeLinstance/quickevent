// build.mjs
import { execSync } from 'child_process';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = __dirname;

// ------------------------
// Read version from src/version.js
// ------------------------
function readVersion() {
  const versionPath = path.join(root, 'src', 'version.js');
  const content = fs.readFileSync(versionPath, 'utf8');
  const match = content.match(/version\s*=\s*["']([^"']+)["']/);
  if (!match) {
    throw new Error('Could not read version from src/version.js');
  }
  return match[1];
}

// ------------------------
// Update package.json
// ------------------------
function updatePackageJson(version) {
  const pkgPath = path.join(root, 'package.json');
  const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8'));
  
  if (pkg.version === version) {
    console.log(`package.json already at ${version}`);
    return false;
  }

  pkg.version = version;
  fs.writeFileSync(pkgPath, JSON.stringify(pkg, null, 2) + '\n');
  console.log(`Updated package.json → ${version}`);
  return true;
}

// ------------------------
// Update package-lock.json
// ------------------------
function updatePackageLock(version) {
  const lockPath = path.join(root, 'package-lock.json');
  if (!fs.existsSync(lockPath)) {
    console.log('package-lock.json not found, skipping');
    return false;
  }

  const lock = JSON.parse(fs.readFileSync(lockPath, 'utf8'));
  
  if (lock.version === version) {
    console.log(`package-lock.json already at ${version}`);
    return false;
  }

  lock.version = version;
  if (lock.packages && lock.packages['']) {
    lock.packages[''].version = version;
  }
  
  fs.writeFileSync(lockPath, JSON.stringify(lock, null, 2) + '\n');
  console.log(`Updated package-lock.json → ${version}`);
  return true;
}

// ------------------------
// Run build
// ------------------------
function run(cmd) {
  console.log(`\n> ${cmd}`);
  execSync(cmd, { stdio: 'inherit', cwd: root });
}

try {
  const version = readVersion();
  console.log(`\n📦 Syncing version: ${version}\n`);

  const pkgChanged = updatePackageJson(version);
  const lockChanged = updatePackageLock(version);

  if (pkgChanged || lockChanged) {
    console.log('\n✅ Version synced. Building...\n');
  } else {
    console.log('\n✅ Versions already in sync. Building...\n');
  }

  run('npm run bundle');

  console.log('\n✅ Build complete! Files are in /dist');
  console.log('   - dist/quickevent.min.js');
  console.log('   - dist/lib/purify.min.js');
  console.log('   - dist/quickevent-markers.css');

} catch (error) {
  console.error('\n❌ Build failed:');
  console.error(error.message);
  process.exit(1);
}
