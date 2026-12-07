import assert from 'node:assert/strict'
import { test } from 'node:test'
import { APP_RELEASES_URL, noAppRelease, readAppRelease } from '../electron/app-update.mjs'

const page = (tag) => `https://github.com/PepperonGranma/Pepperons-GUI/releases/tag/${tag}`
const release = (tag, extra = {}) => ({ tag_name: tag, html_url: page(tag), draft: false, prerelease: false, ...extra })

test('a newer release is offered with its own release page', () => {
  assert.deepEqual(readAppRelease(release('v1.5.4'), '1.5.3'), { currentVersion: '1.5.3', latestVersion: '1.5.4', releaseUrl: page('v1.5.4'), updateAvailable: true })
  assert.equal(readAppRelease(release('v1.10.0'), '1.9.9').updateAvailable, true, 'versions compare as numbers, not text')
  assert.equal(readAppRelease(release('2.0'), '1.5.3').updateAvailable, true, 'a tag without the v prefix is read too')
})

test('the same or an older release offers nothing', () => {
  assert.equal(readAppRelease(release('v1.5.3'), '1.5.3').updateAvailable, false)
  assert.equal(readAppRelease(release('v1.5.2'), '1.5.3').updateAvailable, false)
  assert.equal(readAppRelease(release('v1.5.3'), '1.5.3').latestVersion, '1.5.3', 'the latest version is still reported')
})

test('drafts, prereleases and unreadable answers offer nothing', () => {
  assert.deepEqual(readAppRelease(release('v1.6.0', { prerelease: true }), '1.5.3'), noAppRelease('1.5.3'))
  assert.deepEqual(readAppRelease(release('v1.6.0', { draft: true }), '1.5.3'), noAppRelease('1.5.3'))
  for (const answer of [null, undefined, {}, { tag_name: '' }, { tag_name: 'v1.6.0-beta.1' }, { tag_name: 'latest' }, { tag_name: 42 }]) {
    assert.deepEqual(readAppRelease(answer, '1.5.3'), noAppRelease('1.5.3'), `offered an update for ${JSON.stringify(answer)}`)
  }
})

test('the link only ever opens one of this project\'s release pages', () => {
  for (const html_url of ['https://github.com/someone-else/Pepperons-GUI/releases/tag/v1.6.0', 'https://example.com/releases/tag/v1.6.0',
    'http://github.com/PepperonGranma/Pepperons-GUI/releases/tag/v1.6.0', `${page('v1.6.0')}/../../../evil`, undefined]) {
    const result = readAppRelease(release('v1.6.0', { html_url }), '1.5.3')
    assert.equal(result.releaseUrl, APP_RELEASES_URL, `linked to ${html_url}`)
    assert.equal(result.updateAvailable, true)
  }
})
