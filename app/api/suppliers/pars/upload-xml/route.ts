import { NextRequest } from 'next/server'
import fs from 'fs/promises'
import path from 'path'
import { authenticateRequest, isAuthError } from '@/lib/middleware/auth'
import { success, error } from '@/lib/utils/response'

const MANUAL_DIR = path.join(process.cwd(), 'public', 'manual')
const XML_PATH = path.join(MANUAL_DIR, 'pars.xml')
const META_PATH = path.join(MANUAL_DIR, 'pars.meta.json')

const MAX_SIZE = 50 * 1024 * 1024 // 50 MB

export async function POST(request: NextRequest) {
  const auth = await authenticateRequest(request)
  if (isAuthError(auth)) return error(auth.error, auth.status)

  try {
    const formData = await request.formData()
    const file = formData.get('xml') as File | null
    if (!file || typeof file === 'string') {
      return error('XML dosyası bulunamadı. "xml" alanı zorunludur.', 400)
    }
    if (file.size === 0) return error('Dosya boş', 400)
    if (file.size > MAX_SIZE) return error(`Dosya ${MAX_SIZE / 1024 / 1024}MB sınırını aşıyor`, 400)
    if (!/\.xml$/i.test(file.name)) return error('Sadece .xml dosyası kabul edilir', 400)

    const buffer = Buffer.from(await file.arrayBuffer())

    // İçeriği hızlıca doğrula: XML parse edilebiliyor mu?
    const head = buffer.slice(0, 200).toString('utf-8').trim()
    if (!head.startsWith('<?xml') && !head.startsWith('<')) {
      return error('Dosya geçerli bir XML değil', 400)
    }

    await fs.mkdir(MANUAL_DIR, { recursive: true })
    await fs.writeFile(XML_PATH, buffer)

    const meta = {
      filename: file.name,
      size: file.size,
      uploadedAt: new Date().toISOString(),
      uploadedBy: (auth as any).user?.email || null,
    }
    await fs.writeFile(META_PATH, JSON.stringify(meta, null, 2))

    return success({ message: 'Pars XML yüklendi', data: meta })
  } catch (err: any) {
    console.error('Pars XML upload hatası:', err)
    return error(err.message || 'Yükleme başarısız', 500)
  }
}

export async function GET(request: NextRequest) {
  const auth = await authenticateRequest(request)
  if (isAuthError(auth)) return error(auth.error, auth.status)

  try {
    const metaJson = await fs.readFile(META_PATH, 'utf-8').catch(() => null)
    if (!metaJson) return success({ data: null })
    return success({ data: JSON.parse(metaJson) })
  } catch (err: any) {
    return error(err.message || 'Metadata okunamadı', 500)
  }
}
