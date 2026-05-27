import type { Metadata } from 'next'
import './globals.css'
import { AuthProvider } from '@/lib/auth-context'
import { MemberAuthProvider } from '@/lib/member-auth-context'
import { Toaster } from 'react-hot-toast'

export const metadata: Metadata = {
  title: 'Era Flasher — Member System',
  description: 'Sistem loyalitas member Era Flasher — Service HP Professional',
  icons: {
    icon: '/favicon.png',
  },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id">
      <body>
        <AuthProvider>
          <MemberAuthProvider>
            {children}
            <Toaster
              position="top-right"
              toastOptions={{
                style: {
                  background: '#1E1E2A',
                  color: 'rgba(255,255,255,0.87)',
                  border: '1px solid rgba(255,255,255,0.1)',
                  borderRadius: '12px',
                  fontFamily: 'DM Sans, sans-serif',
                  fontSize: '14px',
                },
                success: {
                  iconTheme: { primary: '#C9922B', secondary: '#0A0A0F' },
                },
              }}
            />
          </MemberAuthProvider>
        </AuthProvider>
      </body>
    </html>
  )
}
