import { NextRequest, NextResponse } from 'next/server'
import QRCode from 'qrcode'
import { requireAuth } from '@/lib/auth'

// POST /api/qr/generar
// Body: { carnet }
// Returns: { qrDataUrl: string } (PNG data URL, 300x300, blue dark + white light, ECC 'H')
export async function POST(req: NextRequest) {
  const auth = requireAuth(req)
  if ('error' in auth) return auth.error
  try {
    const body = await req.json()
    const { carnet } = body
    if (!carnet) {
      return NextResponse.json({ error: 'carnet es requerido' }, { status: 400 })
    }
    const qrData = JSON.stringify({ carnet })
    const qrDataUrl = await QRCode.toDataURL(qrData, {
      width: 300,
      margin: 2,
      color: { dark: '#0a58ca', light: '#ffffff' },
      errorCorrectionLevel: 'H',
    })
    return NextResponse.json({ qrDataUrl, carnet })
  } catch (err: any) {
    console.error('[POST /api/qr/generar]', err)
    return NextResponse.json({ error: 'Error generando QR' }, { status: 500 })
  }
}
