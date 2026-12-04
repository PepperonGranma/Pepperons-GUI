// The device tests change the app's saved settings while they run. They only run against
// an app that scripts/e2e-run.cjs started on a throwaway profile, never against someone's
// own settings: that launcher marks its profile, and every test checks for the mark.
const { setTimeout: delay } = require('node:timers/promises')

const TEST_PROFILE_KEY = 'pepperon-test-profile'

async function requireTestProfile(evaluate) {
  if (await evaluate(`localStorage.getItem(${JSON.stringify(TEST_PROFILE_KEY)})`) === '1') return
  throw new Error('This app is on a real profile, and the device tests change saved settings. '
    + 'Run them with npm run test:e2e, which starts the app on a throwaway profile, '
    + 'or start one with npm run test:e2e -- --open and run a single test against it.')
}

// Puts saved settings back, checks that they took, then reloads the page so the app
// uses them. `saved` maps storage keys to their values (null for a key that was absent).
// Returns true when every key holds its saved value; otherwise reports the keys that
// do not and marks the test as failed.
async function restoreSavedSettings(evaluate, saved) {
  let wrong
  try {
    wrong = await evaluate(`(() => {
      const saved = ${JSON.stringify(saved)};
      for (const [key, value] of Object.entries(saved)) value === null ? localStorage.removeItem(key) : localStorage.setItem(key, value);
      const wrong = Object.keys(saved).filter((key) => localStorage.getItem(key) !== saved[key]);
      // Reload after this evaluation answers: a reload inside it can lose the answer.
      setTimeout(() => location.reload(), 0);
      return wrong;
    })()`)
  } catch (error) {
    wrong = Object.keys(saved)
    console.error(`Could not restore saved settings: ${error.message}`)
  }
  // Do not evaluate while Chromium replaces the page: some Electron builds never answer.
  await delay(3_500)
  if (!wrong.length) return true
  console.error(`FAIL saved settings were not restored: ${wrong.join(', ')}`)
  process.exitCode = 1
  return false
}

module.exports = { TEST_PROFILE_KEY, requireTestProfile, restoreSavedSettings }
