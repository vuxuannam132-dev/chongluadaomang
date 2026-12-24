// Tải danh sách nguồn, gộp, sắp xếp và ghi ra worker/blocklist.txt.
import { writeFile } from 'node:fs/promises'
import { SOURCES, parseDomainList } from '../extension/lists.js'

const lists = await Promise.all(
  SOURCES.map(async (source) => {
    const res = await fetch(source.url)
    if (!res.ok) throw new Error(`${source.name}: HTTP ${res.status}`)
    const domains = parseDomainList(await res.text())
    if (!domains.length) throw new Error(`${source.name}: danh sách rỗng`)
    console.log(`${source.name}: ${domains.length} (${source.license})`)
    return domains
  })
)
// sort() mặc định so theo mã ký tự, khớp với cách tìm nhị phân trong worker/dns.ts.
const merged = [...new Set(lists.flat())].sort()
await writeFile(new URL('../worker/blocklist.txt', import.meta.url), merged.join('\n'))
console.log(`Tổng cộng ${merged.length} tên miền.`)
