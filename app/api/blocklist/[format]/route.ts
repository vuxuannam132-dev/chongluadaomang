import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'

export async function GET(_request: NextRequest, { params }: { params: Promise<{ format: string }> }) {
  const { format } = await params
  try {
    const threats = await prisma.liveThreatEvent.findMany({ where: { status: 'ACTIVE', sourceFeed: { not: 'USER_SCAN' } }, select: { indicator: true }, orderBy: { detectedAt: 'desc' } })
    const domains = threats.map((t) => t.indicator)
    const generatedAt = new Date().toISOString()
    const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://digitalshield.vn'
    if (format === 'adguard') {
      const lines = [`! Title: Digital Shield Blocklist`, `! Homepage: ${appUrl}`, `! Generated: ${generatedAt}`, `! Count: ${domains.length}`, '', ...domains.map((d) => `||${d}^`)].join('\n')
      return new NextResponse(lines, { headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'public, max-age=3600', 'Content-Disposition': 'attachment; filename="digitalshield-adguard.txt"' } })
    }
    if (format === 'hosts') {
      const lines = [`# Digital Shield Blocklist`, `# Generated: ${generatedAt}`, '', ...domains.map((d) => `0.0.0.0 ${d}`), ...domains.map((d) => `0.0.0.0 www.${d}`)].join('\n')
      return new NextResponse(lines, { headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'public, max-age=3600', 'Content-Disposition': 'attachment; filename="digitalshield-hosts.txt"' } })
    }
    return NextResponse.json({ domains, generatedAt, count: domains.length })
  } catch (e) {
    console.error('Blocklist:', e)
    return NextResponse.json({ error: 'Loi tao blocklist' }, { status: 500 })
  }
}
