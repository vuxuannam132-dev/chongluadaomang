import { NextRequest, NextResponse } from 'next/server'
import { buildMobileConfig, buildWindowsScript, parseDohUrl } from '@/lib/shield-config'

const FILES = {
  iphone: { name: 'la-chan-chong-lua-dao.mobileconfig', type: 'application/x-apple-aspen-config', build: buildMobileConfig },
  windows: { name: 'bat-dns-chan-lua-dao.ps1', type: 'text/plain; charset=utf-8', build: (u: URL) => buildWindowsScript(u, 'install') },
  'windows-remove': { name: 'go-dns-chan-lua-dao.ps1', type: 'text/plain; charset=utf-8', build: (u: URL) => buildWindowsScript(u, 'remove') },
}

export async function GET(_request: NextRequest, { params }: { params: Promise<{ device: string }> }) {
  const { device } = await params
  if (!Object.hasOwn(FILES, device)) return NextResponse.json({ error: 'Không có tệp này' }, { status: 404 })
  const doh = parseDohUrl(process.env.NEXT_PUBLIC_DOH_URL)
  if (!doh) return NextResponse.json({ error: 'Máy chủ DNS chưa được cấu hình.' }, { status: 503 })

  const file = FILES[device as keyof typeof FILES]
  return new NextResponse(file.build(doh), {
    headers: { 'Content-Type': file.type, 'Content-Disposition': `attachment; filename="${file.name}"` },
  })
}
