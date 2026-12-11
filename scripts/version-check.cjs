// Pre-zip version gate: the four places the app version lives must agree.
// Usage: node scripts/version-check.cjs [expectedVersion] [expectedCode]
const { readFileSync } = require('node:fs');

const app = JSON.parse(readFileSync('app.json', 'utf8')).expo;
const pkg = JSON.parse(readFileSync('package.json', 'utf8'));
const lock = JSON.parse(readFileSync('package-lock.json', 'utf8'));
const gradle = readFileSync('android/app/build.gradle', 'utf8');

const gradleCode = (gradle.match(/versionCode\s+(\d+)/) || [])[1];
const gradleName = (gradle.match(/versionName\s+"([^"]+)"/) || [])[1];

const found = {
  'app.json expo.version': app.version,
  'app.json android.versionCode': String(app.android && app.android.versionCode),
  'package.json version': pkg.version,
  'package-lock.json version': lock.version,
  'package-lock.json packages[""].version': lock.packages && lock.packages[''] ? lock.packages[''].version : undefined,
  'android/app/build.gradle versionName': gradleName,
  'android/app/build.gradle versionCode': gradleCode,
};

const versions = new Set([app.version, pkg.version, lock.version, lock.packages[''].version, gradleName]);
const codes = new Set([String(app.android.versionCode), String(gradleCode)]);
const [wantVersion, wantCode] = process.argv.slice(2);
const problems = [];

if (versions.size !== 1) problems.push(`version strings disagree: ${[...versions].join(' / ')}`);
if (codes.size !== 1) problems.push(`version codes disagree: ${[...codes].join(' / ')}`);
if (wantVersion && [...versions][0] !== wantVersion) problems.push(`version is ${[...versions][0]}, expected ${wantVersion}`);
if (wantCode && [...codes][0] !== wantCode) problems.push(`versionCode is ${[...codes][0]}, expected ${wantCode}`);

for (const [k, v] of Object.entries(found)) console.log(`${v === undefined ? 'MISSING' : v}\t${k}`);

if (problems.length) {
  console.error(`\nVERSION CHECK FAILED\n- ${problems.join('\n- ')}`);
  process.exit(1);
}
console.log(`\nversion check OK: ${[...versions][0]} / versionCode ${[...codes][0]}`);
