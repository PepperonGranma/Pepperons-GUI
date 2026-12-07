import { isNewerVersion } from './command-constraints.mjs'

// GitHub lists only the newest published release at releases/latest: never a draft or
// a prerelease. The app tells people about it and links to it; installing stays theirs.
export const APP_LATEST_RELEASE_API = 'https://api.github.com/repos/PepperonGranma/Pepperons-GUI/releases/latest'
export const APP_RELEASES_URL = 'https://github.com/PepperonGranma/Pepperons-GUI/releases/latest'
const RELEASE_PAGE = /^https:\/\/github\.com\/PepperonGranma\/Pepperons-GUI\/releases\/tag\/[\w.-]+$/

/** What the app shows about its own updates, before or without an answer from GitHub. */
export function noAppRelease(currentVersion) {
  return { currentVersion, latestVersion: '', releaseUrl: APP_RELEASES_URL, updateAvailable: false }
}

/** Reads GitHub's latest-release answer. Anything unexpected offers no update. */
export function readAppRelease(release, currentVersion) {
  const latestVersion = typeof release?.tag_name === 'string' ? release.tag_name.trim().replace(/^v/, '') : ''
  if (!/^\d+(\.\d+)*$/.test(latestVersion) || release?.draft || release?.prerelease) return noAppRelease(currentVersion)
  // The link opens in the browser, so it must be one of this project's release pages.
  const releaseUrl = typeof release.html_url === 'string' && RELEASE_PAGE.test(release.html_url) ? release.html_url : APP_RELEASES_URL
  return { currentVersion, latestVersion, releaseUrl, updateAvailable: isNewerVersion(latestVersion, currentVersion) }
}
