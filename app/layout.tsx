import type { Metadata, Viewport } from 'next'
import { Be_Vietnam_Pro, JetBrains_Mono } from 'next/font/google'
import './globals.css'
import { ThemeProvider } from '@/components/theme-provider'
import { Navbar } from '@/components/navbar'
import { MobileTabBar } from '@/components/mobile-tab-bar'
import { Footer } from '@/components/footer'

const beVietnamPro = Be_Vietnam_Pro({
  weight: ['400', '500', '600', '700', '800'],
  subsets: ['latin', 'vietnamese'],
  variable: '--font-sans',
  display: 'swap',
})

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin', 'vietnamese'],
  variable: '--font-mono',
  display: 'swap',
})

export const metadata: Metadata = {
  title: {
    default: 'Phòng tránh lừa đảo | #PHONGCHONGLUADAO',
    template: '%s | Phòng tránh lừa đảo',
  },
  description: 'Chúng tôi có mặt với sứ mệnh giúp nhận diện và phòng tránh bị dính vào các bẫy lừa đảo của tội phạm sử dụng công nghệ cao.',
  keywords: ['phong tranh lua dao', 'phongchongluadao', 'kiểm tra lừa đảo', 'tra cứu stk lừa đảo', 'bóc tách tên miền cờ bạc', 'chanlemomo', 'f88zd12', 'quét virus', 'an ninh mạng việt nam'],
  authors: [{ name: 'Vũ Xuân Nam' }],
  creator: 'Vũ Xuân Nam',
  manifest: '/manifest.json',
  appleWebApp: { capable: true, statusBarStyle: 'default', title: 'Phòng tránh lừa đảo' },
  openGraph: {
    type: 'website',
    locale: 'vi_VN',
    siteName: 'Phòng tránh lừa đảo',
    title: 'Phòng tránh lừa đảo — Kiểm Chứng Để An Toàn',
    description: 'Chúng tôi có mặt với sứ mệnh giúp nhận diện và phòng tránh bị dính vào các bẫy lừa đảo của tội phạm sử dụng công nghệ cao.',
  },
  icons: { icon: '/icons/icon.svg', apple: '/icons/icon.svg' },
}

export const viewport: Viewport = {
  themeColor: '#1F8A65',
  viewportFit: 'cover',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="vi" suppressHydrationWarning className={`${beVietnamPro.variable} ${jetbrainsMono.variable}`}>
      <head>
        <link rel="manifest" href="/manifest.json" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
      </head>
      <body className="min-h-screen bg-background text-foreground font-sans antialiased flex flex-col">
        <ThemeProvider attribute="class" defaultTheme="light" enableSystem disableTransitionOnChange>
          <Navbar />
          <main className="flex-1">{children}</main>
          <Footer />
          <MobileTabBar />
        </ThemeProvider>
      </body>
    </html>
  )
}
