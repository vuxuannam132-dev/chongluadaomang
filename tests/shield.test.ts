import { test } from 'node:test'
import assert from 'node:assert/strict'
import { parseDomainList } from '../extension/lists.js'
import { blockedReply, inSortedList, isBlocked, readQuestion } from '../worker/dns'
import { buildMobileConfig, buildWindowsScript, parseDohUrl } from '../lib/shield-config'

const list = ['b.com', 'casino.vn', 'kubet.net', 'z-bet.io'].sort().join('\n')

const query = (name: string) => {
  const labels = name.split('.').flatMap((l) => [l.length, ...Buffer.from(l)])
  return Uint8Array.from([0x12, 0x34, 1, 0, 0, 1, 0, 0, 0, 0, 0, 1, ...labels, 0, 0, 1, 0, 1, 0, 0, 41, 16, 0, 0, 0, 0, 0, 0, 0])
}

test('parses hosts and plain formats, skips comments, IPs and protected domains', () => {
  const text = '# chú thích\n0.0.0.0 Bad.com\nplain.net # ghi chú\n0.0.0.0 0.0.0.0\ndichvucong.gov.vn\ngoogle.com\n<html>\n\n'
  assert.deepEqual(parseDomainList(text), ['bad.com', 'plain.net'])
})

test('binary search finds first, last and nothing else', () => {
  for (const d of list.split('\n')) assert.equal(inSortedList(list, d), true, d)
  for (const d of ['a.com', 'bb.com', 'zz.io', 'casino.v', '']) assert.equal(inSortedList(list, d), false, d)
  assert.equal(inSortedList('', 'b.com'), false)
})

test('blocking covers subdomains but not look-alikes', () => {
  assert.equal(isBlocked(list, 'WWW.Kubet.net'), true)
  assert.equal(isBlocked(list, 'notkubet.net'), false)
  assert.equal(isBlocked(list, 'net'), false)
})

test('DNS question is read and answered with NXDOMAIN', () => {
  const q = query('a.kubet.net')
  const question = readQuestion(q)!
  assert.equal(question.name, 'a.kubet.net')
  const reply = blockedReply(q, question.end)
  assert.equal(reply.length, question.end)
  assert.deepEqual([...reply.slice(0, 2)], [0x12, 0x34])
  assert.equal(reply[2] & 0x80, 0x80)
  assert.equal(reply[3] & 0x0f, 3)
  assert.deepEqual([...reply.slice(4, 12)], [0, 1, 0, 0, 0, 0, 0, 0])
})

test('malformed DNS messages are rejected', () => {
  assert.equal(readQuestion(new Uint8Array(4)), null)
  assert.equal(readQuestion(query('abc.com').slice(0, 15)), null)
})

test('only clean https DoH URLs are accepted', () => {
  assert.ok(parseDohUrl('https://dns.example.workers.dev/dns-query'))
  for (const bad of [undefined, '', 'http://a.com', "https://a.com/'; rm", 'https://a.com/<x>']) {
    assert.equal(parseDohUrl(bad), null, String(bad))
  }
})

test('profile and scripts carry the server address', () => {
  const doh = parseDohUrl('https://dns.example.com/dns-query')!
  assert.match(buildMobileConfig(doh), /com\.apple\.dnsSettings\.managed/)
  assert.match(buildMobileConfig(doh), /<string>https:\/\/dns\.example\.com\/dns-query<\/string>/)
  assert.match(buildWindowsScript(doh, 'install'), /-DohTemplate 'https:\/\/dns\.example\.com\/dns-query'/)
  assert.match(buildWindowsScript(doh, 'remove'), /ResetServerAddresses/)
})
