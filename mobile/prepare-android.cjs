const fs = require('node:fs')
const path = require('node:path')
const { spawnSync } = require('node:child_process')

function run(script) {
  const result = spawnSync('npm', ['run', script], {
    cwd: __dirname,
    stdio: 'inherit',
    shell: process.platform === 'win32',
  })
  if (result.error || result.status !== 0) {
    throw result.error || new Error(`${script} failed`)
  }
}

const android = path.join(__dirname, 'android')
if (!fs.existsSync(android)) run('android:init')
run('android:sync')

const resources = path.join(android, 'app', 'src', 'main', 'res')
fs.cpSync(path.join(__dirname, 'icon-resources'), resources, { recursive: true })
fs.copyFileSync(
  path.join(resources, 'mipmap-anydpi-v26', 'ic_launcher.xml'),
  path.join(resources, 'mipmap-anydpi-v26', 'ic_launcher_round.xml'),
)

const gradleFile = path.join(android, 'app', 'build.gradle')
const gradle = fs.readFileSync(gradleFile, 'utf8')
const version = require('./package.json').version
const versionCode = process.env.SMART_POS_ANDROID_VERSION_CODE || '20000'
if (!/^\d+$/.test(versionCode) || !/versionCode\s+\d+/.test(gradle) || !/versionName\s+["'][^"']+["']/.test(gradle)) {
  throw new Error('Unable to set Android version information.')
}
fs.writeFileSync(gradleFile, gradle
  .replace(/versionCode\s+\d+/, `versionCode ${versionCode}`)
  .replace(/versionName\s+["'][^"']+["']/, `versionName "${version}"`))
