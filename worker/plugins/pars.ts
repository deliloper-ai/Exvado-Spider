import axios from 'axios'
import fs from 'fs/promises'
import path from 'path'
import xml2js from 'xml2js'
import { PluginBase } from '../plugin-base'
import type { ProductKeyMap, RawProduct } from './_types'
import { logger } from '../helpers/logger'

const PARS_XML_URL_DEFAULT = 'https://b2b.parsendustri.com.tr/export/1/45S4586M43'

export default class ParsPlugin extends PluginBase {
  readonly name = 'Pars'

  protected readonly keyMap: ProductKeyMap = {
    productTitle: 'productTitle',
    productCode: 'productCode',
    netPriceWithVAT: (raw) => parseFloat(raw.netPriceWithVAT),
    productPictures: 'productPictures',
    productStockStatus: 'productStockStatus',
    stock: 'productStockStatus',
    brand: 'brand',
  }

  protected async fetchProducts(): Promise<RawProduct[]> {
    try {
      // Öncelik: PARS_XML_PATH (local dosya, panel'den upload) > PARS_XML_URL (HTTP) > default upstream
      // b2b.parsendustri.com.tr Cloudflare bot koruması nedeniyle 403 veriyor;
      // panel'den manuel XML upload için PARS_XML_PATH/URL kullanılır.
      const localPath = process.env.PARS_XML_PATH
      const url = process.env.PARS_XML_URL || PARS_XML_URL_DEFAULT

      let xmlData: string
      if (localPath) {
        const resolved = path.resolve(localPath)
        logger.info(`[${this.name}] XML dosyadan okunuyor: ${resolved}`)
        xmlData = await fs.readFile(resolved, 'utf-8')
      } else {
        logger.info(`[${this.name}] XML çekiliyor: ${url}`)
        const response = await axios.get(url, { timeout: 60000 })
        xmlData = response.data
      }

      const parser = new xml2js.Parser()
      const result = await parser.parseStringPromise(xmlData)

      if (!result?.products?.product) {
        logger.warn(`[${this.name}] XML içinde ürün bulunamadı`)
        return []
      }

      const products: RawProduct[] = result.products.product.map((element: any) => {
        const quantity = parseFloat(element.quantity?.[0] ?? '0') || 0
        return {
          productTitle: element.name?.[0] ?? '',
          productCode: element.productCode?.[0] ?? '',
          netPriceWithVAT: element.price?.[0] ?? '0',
          productPictures: element.image1?.[0] ?? '',
          productStockStatus: quantity > 0 ? 'Var' : 'Yok',
          brand: element.brand?.[0] ?? '',
        }
      })

      return products
    } catch (err: any) {
      throw new Error(`Pars XML çekme/parse hatası: ${err.message}`)
    }
  }
}
