import { NextRequest, NextResponse } from 'next/server'
import { authenticateRequest, isAuthError } from '@/lib/middleware/auth'
import { prisma } from '@/lib/db/prisma'

const SETTING_NAME = 'openai_api_key'

function mask(key: string | null | undefined): string | null {
  if (!key) return null
  if (key.length <= 10) return '•'.repeat(key.length)
  return `${key.slice(0, 7)}...${key.slice(-4)}`
}

export async function GET(request: NextRequest) {
  const auth = await authenticateRequest(request)
  if (isAuthError(auth)) {
    return NextResponse.json({ success: false, error: auth.error }, { status: auth.status })
  }

  const row = await prisma.setting.findUnique({ where: { name: SETTING_NAME } })
  const dbKey = row?.status || null
  const envKey = process.env.OPENAI_API_KEY || null
  const effective = dbKey || (envKey && envKey !== 'sk-your-api-key-here' ? envKey : null)

  return NextResponse.json({
    success: true,
    data: {
      masked: mask(effective),
      source: dbKey ? 'db' : effective ? 'env' : 'none',
      updatedAt: row?.updated_at || null,
    },
  })
}

export async function PUT(request: NextRequest) {
  const auth = await authenticateRequest(request)
  if (isAuthError(auth)) {
    return NextResponse.json({ success: false, error: auth.error }, { status: auth.status })
  }

  const body = await request.json().catch(() => ({}))
  const key: string = (body?.key || '').trim()

  if (!key) {
    return NextResponse.json({ success: false, error: 'API key boş olamaz' }, { status: 400 })
  }
  if (!key.startsWith('sk-') || key.length < 20) {
    return NextResponse.json({ success: false, error: 'Geçersiz OpenAI API key formatı' }, { status: 400 })
  }
  if (key.length > 255) {
    return NextResponse.json({ success: false, error: 'API key 255 karakterden uzun olamaz' }, { status: 400 })
  }

  await prisma.setting.upsert({
    where: { name: SETTING_NAME },
    update: { status: key },
    create: { name: SETTING_NAME, status: key },
  })

  return NextResponse.json({ success: true, data: { masked: mask(key), source: 'db' } })
}
