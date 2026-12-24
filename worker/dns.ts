/** Phần xử lý DNS thuần túy của máy chủ DoH (không phụ thuộc Cloudflare). */
const HEADER_BYTES = 12
const NXDOMAIN = 3

/** Tìm nhị phân trong chuỗi đã sắp xếp, mỗi dòng một tên miền: không tốn CPU dựng cấu trúc. */
export function inSortedList(list: string, domain: string): boolean {
  let low = 0
  let high = list.length
  while (low < high) {
    const mid = (low + high) >> 1
    const start = list.lastIndexOf('\n', mid - 1) + 1
    const end = list.indexOf('\n', start)
    const stop = end === -1 ? list.length : end
    const line = list.slice(start, stop)
    if (line === domain) return true
    if (line < domain) low = stop + 1
    else high = start
  }
  return false
}

/** Chặn cả tên miền con: a.b.xau.com bị chặn khi danh sách có xau.com. */
export function isBlocked(list: string, name: string): boolean {
  const labels = name.toLowerCase().split('.')
  return labels.slice(0, -1).some((_, i) => inSortedList(list, labels.slice(i).join('.')))
}

export function readQuestion(message: Uint8Array): { name: string; end: number } | null {
  if (message.length < HEADER_BYTES || ((message[4] << 8) | message[5]) !== 1) return null
  const labels: string[] = []
  let offset = HEADER_BYTES
  while (offset < message.length && message[offset] !== 0) {
    const length = message[offset]
    if (length > 63 || offset + 1 + length >= message.length) return null
    labels.push(String.fromCharCode(...message.subarray(offset + 1, offset + 1 + length)))
    offset += length + 1
  }
  const end = offset + 5
  return end <= message.length ? { name: labels.join('.'), end } : null
}

/** Trả lời "không tồn tại" cho câu hỏi đã nhận. */
export function blockedReply(query: Uint8Array, questionEnd: number): Uint8Array {
  const reply = query.slice(0, questionEnd)
  reply[2] = 0x80 | (query[2] & 0x01)
  reply[3] = 0x80 | NXDOMAIN
  reply.fill(0, 6, HEADER_BYTES)
  return reply
}
