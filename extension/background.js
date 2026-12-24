import { SOURCES, parseDomainList } from './lists.js'

const REFRESH_MINUTES = 24 * 60
const RULE_ID = { gambling: 1, scam: 2 }
const DEFAULT_SETTINGS = { gambling: true, scam: true }

async function download(source) {
  const res = await fetch(source.url, { cache: 'no-cache' })
  if (!res.ok) throw new Error(`${source.name}: HTTP ${res.status}`)
  return parseDomainList(await res.text())
}

/** Mỗi nhóm là một luật chứa toàn bộ tên miền; nguồn lỗi thì giữ luật cũ. */
async function refresh() {
  const { settings = DEFAULT_SETTINGS } = await chrome.storage.local.get('settings')
  const counts = {}
  const errors = []
  for (const [category, id] of Object.entries(RULE_ID)) {
    if (!settings[category]) {
      await chrome.declarativeNetRequest.updateDynamicRules({ removeRuleIds: [id] })
      counts[category] = 0
      continue
    }
    try {
      const lists = await Promise.all(SOURCES.filter((s) => s.category === category).map(download))
      const domains = [...new Set(lists.flat())]
      await chrome.declarativeNetRequest.updateDynamicRules({
        removeRuleIds: [id],
        addRules: [{
          id,
          priority: 1,
          action: { type: 'redirect', redirect: { extensionPath: `/blocked.html?type=${category}` } },
          condition: { requestDomains: domains, resourceTypes: ['main_frame'] },
        }],
      })
      counts[category] = domains.length
    } catch (error) {
      errors.push(String(error.message || error))
    }
  }
  const previous = (await chrome.storage.local.get('status')).status
  await chrome.storage.local.set({
    status: { counts: { ...previous?.counts, ...counts }, errors, updatedAt: Date.now() },
  })
}

chrome.runtime.onInstalled.addListener(() => {
  chrome.alarms.create('refresh', { periodInMinutes: REFRESH_MINUTES })
  refresh()
})
chrome.alarms.onAlarm.addListener(refresh)
chrome.runtime.onMessage.addListener((message, _sender, reply) => {
  if (message !== 'refresh') return false
  refresh().then(() => reply(true))
  return true
})
