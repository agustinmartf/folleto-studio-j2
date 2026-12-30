import { Analytics } from '@vercel/analytics/next'
import type { Metadata, Viewport } from 'next'
import { Barlow_Condensed, Geist, Montserrat } from 'next/font/google'
import { Toaster } from '@/components/ui/toast'
import { TooltipProvider } from '@/components/ui/tooltip'
import './globals.css'
import './imprecionante.css'

const montserrat = Montserrat({ subsets: ['latin'], variable: '--font-montserrat', preload: false })
const geist = Geist({ subsets: ['latin'], variable: '--font-geist' })
const barlow = Barlow_Condensed({
  subsets: ['latin'],
  weight: ['500', '600', '700', '800'],
  variable: '--font-barlow',
})

export const metadata: Metadata = {
  title: 'Editor de folletos · Mercado Central',
  description: 'Maquetá folletos de supermercado en A4 con módulos de producto, precios promocionales y cálculo de impuestos.',
  generator: 'v0.app',
  icons: {
    icon: [
      { url: '/icon-light-32x32.png', media: '(prefers-color-scheme: light)' },
      { url: '/icon-dark-32x32.png', media: '(prefers-color-scheme: dark)' },
      { url: '/icon.svg', type: 'image/svg+xml' },
    ],
    apple: '/apple-icon.png',
  },
}

export const viewport: Viewport = {
  colorScheme: 'light',
  themeColor: '#fcfcfd',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="es-AR" className={`${geist.variable} ${barlow.variable} ${montserrat.variable} bg-background`}>
      <body className="antialiased">
        <Toaster>
          <TooltipProvider>{children}</TooltipProvider>
        </Toaster>
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}
