// Runs the device tests against the app on a throwaway profile, so they never touch
// anyone's own settings, profiles or pending phone-setting restores.
//
//   npm run test:e2e                        every device suite, in order
//   npm run test:e2e -- hardening device    only these suites
//   npm run test:e2e -- --open              start the app on a test profile and leave it open
//
// --exe=PATH      the app to test: PEPPERON_TEST_EXE, else release/win-unpacked, else a
//                 development launch of this checkout (after npm run build)
// --port=N        remote-debugging port (default 9333)
// --profile=DIR   use this profile folder and keep it afterwards, instead of a temporary one
//
// The scrcpy runtime is copied from the real profile, which is otherwise only read.
const assert = require('node:assert/strict')
const { execFileSync, spawn } = require('node:child_process')
const fs = require('node:fs')
const os = require('node:os')
const path = require('node:path')
const { setTimeout: delay } = require('node:timers/promises')
const { TEST_PROFILE_KEY } = require('./e2e-test-profile.cjs')

const root = path.resolve(__dirname, '..')
const SUITES = {
  commands: ['scripts/e2e-command-profile.cjs'],
  'constraint-ui': ['scripts/e2e-command-constraints.cjs'],
  ui: ['scripts/e2e-interface.cjs'],
  guide: ['scripts/e2e-interface.cjs', '--guide-only'],
  device: ['scripts/e2e-connected-device.cjs'],
  hardening: ['scripts/e2e-hardening.cjs'],
  startup: ['scripts/e2e-startup.cjs'],
}
// Keep the test window at full speed while it is covered or minimized. Chromium
// otherwise slows its timers, and the tests' short pauses outlast their timeouts.
const FULL_SPEED = [
  '--disable-renderer-backgrounding',
  '--disable-background-timer-throttling',
  '--disable-backgrounding-occluded-windows',
  '--disable-features=CalculateNativeWinOcclusion',
]
const READY = `document.readyState==='complete' && !document.querySelector('.startup-loader') && Boolean(document.querySelector('nav'))`

const args = process.argv.slice(2)
const option = (name) => args.find((arg) => arg.startsWith(`--${name}=`))?.slice(name.length + 3)
const keepOpen = args.includes('--open')
const requested = args.filter((arg) => !arg.startsWith('--'))
const port = Number(option('port') || 9333)

function application() {
  const packaged = path.join(root, 'release', 'win-unpacked', 'Pepperon GUI.exe')
  const exe = option('exe') || process.env.PEPPERON_TEST_EXE || (fs.existsSync(packaged) ? packaged : '')
  if (exe) {
    assert(fs.existsSync(exe), `No app at ${exe}`)
    return { command: path.resolve(exe), args: [], exe: path.resolve(exe) }
  }
  assert(fs.existsSync(path.join(root, 'dist', 'index.html')), 'Run npm run build first, or pass --exe=PATH')
  return { command: require('electron'), args: [root], exe: '' }
}

// The tests need a scrcpy runtime; copy the one the real profile has. Start the shared
// ADB server from the real copy first, so it does not run from (and lock) the temporary one.
function provideRuntime(profile) {
  const target = path.join(profile, 'runtime')
  const source = path.join(process.env.APPDATA || path.join(os.homedir(), 'AppData', 'Roaming'), 'scrcpy-studio', 'runtime')
  if (!fs.existsSync(path.join(source, 'scrcpy.exe'))) {
    console.warn(`No scrcpy runtime at ${source}; the app on the test profile will have none.`)
    return
  }
  try { execFileSync(path.join(source, 'adb.exe'), ['start-server'], { stdio: 'ignore', windowsHide: true }) } catch {}
  if (!fs.existsSync(path.join(target, 'scrcpy.exe'))) fs.cpSync(source, target, { recursive: true })
}

async function listening() {
  try { await fetch(`http://127.0.0.1:${port}/json/version`, { signal: AbortSignal.timeout(1_000) }); return true } catch { return false }
}

async function connect() {
  for (let attempt = 0; attempt < 60; attempt++) {
    try {
      const pages = await (await fetch(`http://127.0.0.1:${port}/json`)).json()
      const page = pages.find((item) => item.type === 'page' && item.title.replace(/&#39;/g, "'") === 'Pepperon GUI')
      if (page) {
        const socket = new WebSocket(page.webSocketDebuggerUrl)
        await new Promise((resolve, reject) => {
          socket.addEventListener('open', resolve, { once: true })
          socket.addEventListener('error', reject, { once: true })
        })
        let nextId = 0
        const pending = new Map()
        socket.addEventListener('message', (event) => {
          const message = JSON.parse(event.data)
          const request = pending.get(message.id)
          if (!request) return
          pending.delete(message.id)
          clearTimeout(request.timer)
          if (message.error) request.reject(new Error(JSON.stringify(message.error)))
          else if (message.result.exceptionDetails) request.reject(new Error(message.result.exceptionDetails.exception?.description || 'Renderer evaluation failed'))
          else request.resolve(message.result.result.value)
        })
        const evaluate = (expression) => new Promise((resolve, reject) => {
          const id = ++nextId
          const timer = setTimeout(() => { pending.delete(id); reject(new Error('Timed out talking to the app')) }, 15_000)
          pending.set(id, { resolve, reject, timer })
          socket.send(JSON.stringify({ id, method: 'Runtime.evaluate', params: { expression, awaitPromise: true, returnByValue: true } }))
        })
        return { socket, evaluate }
      }
    } catch {}
    await delay(500)
  }
  throw new Error(`The app did not open a page on port ${port}`)
}

async function waitReady(evaluate) {
  for (let attempt = 0; attempt < 120; attempt++) {
    try { if (await evaluate(READY)) return } catch {}
    await delay(250)
  }
  throw new Error('The app did not finish loading')
}

function run(suite, env) {
  return new Promise((resolve) => {
    const [script, ...rest] = SUITES[suite]
    const child = spawn(process.execPath, [path.join(root, script), ...rest], { cwd: root, env, stdio: 'inherit' })
    child.on('exit', (code) => resolve(code ?? 1))
  })
}

async function main() {
  const unknown = requested.filter((suite) => !SUITES[suite])
  assert(!unknown.length, `Unknown suite: ${unknown.join(', ')}. Suites: ${Object.keys(SUITES).join(', ')}`)
  const suites = requested.length ? requested : Object.keys(SUITES)
  assert(!(await listening()), `Port ${port} is already in use; pick another with --port=N`)

  const app = application()
  const ownProfile = !option('profile') && !keepOpen
  const profile = option('profile') ? path.resolve(option('profile')) : fs.mkdtempSync(path.join(os.tmpdir(), 'pepperon-gui-test-profile-'))
  fs.mkdirSync(profile, { recursive: true })
  provideRuntime(profile)

  const env = { ...process.env, PEPPERON_PROFILE_DIR: profile }
  // The runtime in the test profile is how the launcher tells which profile the app uses.
  delete env.SCRCPY_PATH
  const child = spawn(app.command, [...app.args, `--remote-debugging-port=${port}`, ...FULL_SPEED], {
    cwd: root, env, stdio: 'ignore', detached: keepOpen,
  })
  let exited = false
  child.on('exit', () => { exited = true })
  console.log(`Testing ${app.exe || 'this checkout'} on test profile ${profile}`)

  const failed = []
  let connection
  let verified = false
  try {
    connection = await connect()
    await waitReady(connection.evaluate)
    // A build older than this launcher ignores PEPPERON_PROFILE_DIR and opens the real
    // profile. The app reports the runtime it found; only the test profile has that copy.
    const runtimePath = await connection.evaluate(`window.scrcpyStudio.getRuntimeStatus().then((runtime) => runtime.path || '')`)
    const inside = runtimePath ? path.relative(profile, runtimePath) : '..'
    assert(!inside.startsWith('..') && !path.isAbsolute(inside), `The app is not using the test profile (its scrcpy runtime is ${runtimePath || 'missing'}). `
      + 'Test a build that supports PEPPERON_PROFILE_DIR (newer than 1.5.2), with a scrcpy runtime installed in your own profile to copy.')
    verified = true
    // Mark the profile as a test profile. A new one starts as a returning user would,
    // with the first-run tour already seen; the interface tests open it themselves.
    const fresh = await connection.evaluate(`(() => {
      const fresh = localStorage.getItem(${JSON.stringify(TEST_PROFILE_KEY)}) === null;
      localStorage.setItem(${JSON.stringify(TEST_PROFILE_KEY)}, '1');
      if (fresh) { localStorage.setItem('scrcpy-studio:onboarding-v1', 'seen'); setTimeout(() => location.reload(), 0) }
      return fresh;
    })()`)
    if (fresh) { await delay(3_500); await waitReady(connection.evaluate) }

    if (keepOpen) {
      connection.socket.close()
      child.unref()
      console.log(`\nPepperon GUI is open on this test profile. Run one test against it, for example:\n`)
      console.log(`  $env:SCRCPY_STUDIO_DEBUG_URL='http://127.0.0.1:${port}'; npm run test:hardening\n`)
      console.log(`Close the app when you are done. Start it on the same profile again with --profile="${profile}".`)
      return
    }

    const suiteEnv = { ...env, SCRCPY_STUDIO_DEBUG_URL: `http://127.0.0.1:${port}` }
    if (app.exe) suiteEnv.PEPPERON_TEST_EXE = app.exe
    for (const suite of suites) {
      await waitReady(connection.evaluate)
      console.log(`\n===== ${suite}`)
      const code = await run(suite, suiteEnv)
      if (code !== 0) failed.push(suite)
    }
  } catch (error) {
    if (keepOpen) {
      connection?.socket.close()
      child.kill()
    }
    throw error
  } finally {
    if (!keepOpen) {
      // Quit the normal way, so the app finishes its own shutdown.
      if (connection && !exited) {
        await connection.evaluate(`(async () => {
          await window.scrcpyStudio.stop().catch(() => undefined);
          ${verified ? "await window.scrcpyStudio.setAppSetting('closeToTray', false).catch(() => undefined);" : ''}
          setTimeout(() => window.scrcpyStudio.windowAction('close'), 0);
        })()`).catch(() => undefined)
      }
      connection?.socket.close()
      for (let waited = 0; !exited && waited < 20_000; waited += 250) await delay(250)
      if (!exited) {
        console.warn('The app did not close on its own; ending it.')
        child.kill()
        await delay(1_000)
      }
      if (ownProfile) {
        try { fs.rmSync(profile, { recursive: true, force: true, maxRetries: 10, retryDelay: 500 }) }
        catch (error) { console.warn(`Could not remove the test profile ${profile}: ${error.message}`) }
      }
    }
  }
  if (keepOpen) return
  console.log(`\n${failed.length ? `FAILED: ${failed.join(', ')}` : `PASSED: ${suites.join(', ')}`}`)
  if (failed.length) process.exitCode = 1
}

main().catch((error) => { console.error(error.stack || error); process.exitCode = 1 })
