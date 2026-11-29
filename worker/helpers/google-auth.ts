import path from 'path'
import { google } from 'googleapis'

/**
 * Google service account kimliğini env'den okur.
 * İki yol: GOOGLE_CREDENTIALS_JSON (içerik) veya GOOGLE_CREDENTIALS_PATH (dosya yolu).
 * Dokploy/container ortamında env'de JSON içeriği tercih edilir — dosya mount gerektirmez.
 */
export function getGoogleAuth(scopes: string[]) {
  const jsonContent = process.env.GOOGLE_CREDENTIALS_JSON
  const credPath = process.env.GOOGLE_CREDENTIALS_PATH

  if (jsonContent) {
    return new google.auth.GoogleAuth({
      credentials: JSON.parse(jsonContent),
      scopes,
    })
  }
  if (credPath) {
    return new google.auth.GoogleAuth({
      keyFile: path.resolve(credPath),
      scopes,
    })
  }
  throw new Error(
    'Google kimlik bilgisi eksik: GOOGLE_CREDENTIALS_JSON (içerik) veya GOOGLE_CREDENTIALS_PATH (dosya yolu) env değişkeni gerekli',
  )
}
