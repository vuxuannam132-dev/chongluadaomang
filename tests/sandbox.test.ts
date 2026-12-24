import { test } from 'node:test'
import assert from 'node:assert/strict'
import { assertPublicUrl, isPrivateAddress } from '../lib/safe-fetch'
import { SANDBOX_CSP, toStaticSnapshot } from '../lib/sandbox'

test('private and reserved addresses are refused', () => {
  for (const ip of ['127.0.0.1', '10.1.2.3', '172.20.0.1', '192.168.1.1', '169.254.169.254', '0.0.0.0', '100.64.0.1',
    '::1', 'fe80::1', 'fd00::1', '::ffff:127.0.0.1', '::ffff:7f00:1', 'not-an-ip']) {
    assert.equal(isPrivateAddress(ip), true, ip)
  }
  for (const ip of ['8.8.8.8', '1.1.1.1', '172.32.0.1', '2606:4700:4700::1111']) assert.equal(isPrivateAddress(ip), false, ip)
})

test('URL guard rejects other schemes and disguised local hosts', async () => {
  for (const url of ['file:///etc/passwd', 'ftp://a.com', 'http://[::1]/', 'http://2130706433/', 'http://localhost/']) {
    await assert.rejects(() => assertPublicUrl(url), url)
  }
})

test('snapshot removes scripts, handlers, frames, refresh and links', () => {
  const dirty = `<head><base href="http://evil/"><meta http-equiv="refresh" content="0;url=x"></head>
  <body onload="steal()"><script>alert(1)</script><SCRIPT src=a.js></SCRIPT><script>unclosed
  </script><iframe src=b></iframe><img src=c.png onerror=hack()><svg/onload=x()></svg>
  <a href="javascript:x()">đi</a><form action="http://evil/p"><button formaction=/q>gửi</button></form><p>Nội dung</p></body>`
  const clean = toStaticSnapshot(dirty, 'https://site.example/"><script>')
  assert.doesNotMatch(clean.replace(/<base [^>]*>/, ''), /<script|<iframe|onload|onerror|javascript:|action=|refresh|http:\/\/evil/i)
  assert.match(clean, /Nội dung/)
  assert.match(clean, /<img src=c\.png/)
  assert.doesNotMatch(clean, /href="https:\/\/site\.example\/"><script>/)
})

test('CSP forbids scripts and same-origin', () => {
  assert.match(SANDBOX_CSP, /^sandbox;/)
  assert.doesNotMatch(SANDBOX_CSP, /allow-|script-src/)
})
