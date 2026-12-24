// middleware.ts
import { NextRequest, NextResponse } from 'next/server'
import { SANDBOX_CSP } from '@/lib/sandbox'

// Rate limiting is temporarily disabled per user request for testing without restrictions
export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl

  // Admin route & API lockdown: require installed Desktop Admin Client token
  if (pathname.startsWith('/admin') || pathname.startsWith('/api/admin')) {
    const expectedToken = process.env.ADMIN_DESKTOP_TOKEN?.trim() ?? ''
    const providedToken = request.headers.get('x-admin-desktop-token')?.trim() ?? ''

    let tokensMatch = expectedToken.length > 0 && expectedToken.length === providedToken.length
    if (tokensMatch) {
      let diff = 0
      for (let i = 0; i < expectedToken.length; i++) {
        diff |= expectedToken.charCodeAt(i) ^ providedToken.charCodeAt(i)
      }
      tokensMatch = diff === 0
    }

    if (!tokensMatch) {
      if (pathname.startsWith('/api/admin')) {
        return NextResponse.json(
          { error: 'Truy cập bị từ chối: Cổng quản trị chỉ hoạt động trên Ứng dụng Admin Desktop.' },
          { status: 403 }
        )
      }
      return new NextResponse('404 - Page Not Found', {
        status: 404,
        headers: { 'Content-Type': 'text/plain; charset=utf-8' },
      })
    }
  }

  // Admin session protection (Desktop App only)
  if (pathname.startsWith('/admin') && pathname !== '/admin/login') {
    const sessionCookie = request.cookies.get('admin_session')
    if (!sessionCookie?.value) {
      return NextResponse.redirect(new URL('/admin/login', request.url))
    }
  }

  const response = NextResponse.next()
  if (pathname.startsWith('/api/sandbox')) {
    response.headers.set('X-Frame-Options', 'SAMEORIGIN')
    response.headers.set('Content-Security-Policy', SANDBOX_CSP)
  } else {
    response.headers.set('X-Frame-Options', 'DENY')
  }
  response.headers.set('X-Content-Type-Options', 'nosniff')
  response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin')
  return response
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|icons|manifest.json|sw.js).*)'],
}

