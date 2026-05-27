import { ImageResponse } from '@vercel/og'
import { NextRequest } from 'next/server'

export const runtime = 'edge'

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const name = searchParams.get('name') || 'Member Era Flasher'
    const id = searchParams.get('id') || 'EF-0001'
    const rank = (searchParams.get('rank') || 'bronze').toLowerCase()

    const rankColors: Record<string, string> = {
      bronze: '#CD7F32',
      silver: '#9CA3AF',
      gold: '#F59E0B',
      platinum: '#22D3EE',
    }

    const rankGradients: Record<string, string> = {
      bronze: 'linear-gradient(135deg, #CD7F32, #A0522D)',
      silver: 'linear-gradient(135deg, #9CA3AF, #6B7280)',
      gold: 'linear-gradient(135deg, #F59E0B, #D97706)',
      platinum: 'linear-gradient(135deg, #22D3EE, #0891B2)',
    }

    const rankLabels: Record<string, string> = {
      bronze: 'BRONZE MEMBER',
      silver: 'SILVER MEMBER',
      gold: 'GOLD MEMBER',
      platinum: 'PLATINUM MEMBER',
    }

    const color = rankColors[rank] || '#CD7F32'
    const gradient = rankGradients[rank] || rankGradients.bronze
    const label = rankLabels[rank] || 'MEMBER'

    return new ImageResponse(
      (
        <div
          style={{
            height: '100%',
            width: '100%',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: '#0A0A0F',
            backgroundImage: 'radial-gradient(circle at 50% 50%, #1e1b4b 0%, #09090b 100%)',
            padding: '40px',
          }}
        >
          {/* Card Border glow */}
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              width: '800px',
              height: '450px',
              borderRadius: '30px',
              border: `2px solid ${color}40`,
              background: 'rgba(15, 15, 23, 0.95)',
              padding: '40px',
              position: 'relative',
              overflow: 'hidden',
            }}
          >
            {/* Background design glow */}
            <div
              style={{
                position: 'absolute',
                top: '-150px',
                right: '-150px',
                width: '350px',
                height: '350px',
                borderRadius: '1000px',
                background: color,
                opacity: 0.1,
                filter: 'blur(50px)',
              }}
            />

            {/* Header */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                width: '100%',
                borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
                paddingBottom: '20px',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center' }}>
                <div
                  style={{
                    width: '40px',
                    height: '40px',
                    borderRadius: '10px',
                    background: 'linear-gradient(135deg, #C9922B, #E8B84B)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    marginRight: '15px',
                  }}
                >
                  <span style={{ fontSize: '20px', color: '#000', fontWeight: 'bold' }}>⚡</span>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                  <span style={{ color: '#fff', fontSize: '22px', fontWeight: 'bold', letterSpacing: '1px' }}>
                    ERA FLASHER
                  </span>
                  <span style={{ color: 'rgba(255, 255, 255, 0.3)', fontSize: '12px', letterSpacing: '2px' }}>
                    MEMBER SYSTEM
                  </span>
                </div>
              </div>
              <span
                style={{
                  color: color,
                  fontSize: '14px',
                  fontWeight: 'bold',
                  letterSpacing: '2px',
                  border: `1px solid ${color}30`,
                  padding: '6px 16px',
                  borderRadius: '20px',
                  background: `${color}10`,
                }}
              >
                {label}
              </span>
            </div>

            {/* Body */}
            <div
              style={{
                display: 'flex',
                flexDirection: 'row',
                alignItems: 'center',
                flex: 1,
                marginTop: '30px',
              }}
            >
              {/* Profile Initial */}
              <div
                style={{
                  width: '120px',
                  height: '120px',
                  borderRadius: '1000px',
                  background: gradient,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '48px',
                  fontWeight: 'bold',
                  color: '#fff',
                  border: '4px solid rgba(255, 255, 255, 0.1)',
                  marginRight: '40px',
                }}
              >
                {name.charAt(0).toUpperCase()}
              </div>

              {/* Member Details */}
              <div style={{ display: 'flex', flexDirection: 'column', flex: 1 }}>
                <span
                  style={{
                    color: '#fff',
                    fontSize: '36px',
                    fontWeight: 'bold',
                    letterSpacing: '-0.5px',
                  }}
                >
                  {name}
                </span>
                <span
                  style={{
                    color: 'rgba(255, 255, 255, 0.5)',
                    fontSize: '18px',
                    fontFamily: 'monospace',
                    marginTop: '5px',
                    letterSpacing: '1px',
                  }}
                >
                  ID: {id}
                </span>
                <div style={{ display: 'flex', gap: '30px', marginTop: '20px' }}>
                  <div style={{ display: 'flex', flexDirection: 'column' }}>
                    <span style={{ color: 'rgba(255, 255, 255, 0.3)', fontSize: '10px', letterSpacing: '1px' }}>
                      STATUS
                    </span>
                    <span style={{ color: '#fff', fontSize: '16px', fontWeight: 'bold', marginTop: '2px' }}>
                      ACTIVE
                    </span>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column' }}>
                    <span style={{ color: 'rgba(255, 255, 255, 0.3)', fontSize: '10px', letterSpacing: '1px' }}>
                      PARTNER
                    </span>
                    <span style={{ color: color, fontSize: '16px', fontWeight: 'bold', marginTop: '2px' }}>
                      ERA CELLULAR
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Footer */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                width: '100%',
                borderTop: '1px solid rgba(255, 255, 255, 0.05)',
                paddingTop: '15px',
                marginTop: '15px',
              }}
            >
              <span style={{ color: 'rgba(255, 255, 255, 0.2)', fontSize: '12px' }}>
                Service HP Professional · Garansi Terpercaya
              </span>
              <span style={{ color: '#C9922B', fontSize: '12px', fontWeight: 'bold' }}>
                www.eraflasher.com
              </span>
            </div>
          </div>
        </div>
      ),
      {
        width: 1200,
        height: 630,
      }
    )
  } catch (err: unknown) {
    console.error('OG Generation error:', err)
    return new Response(`Failed to generate image`, { status: 500 })
  }
}
