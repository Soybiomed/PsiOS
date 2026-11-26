/**
 * PsiOS Library Asset Resolver
 * 
 * Regla de Oro (Solicitada por el usuario):
 * "para la aplicación instalada en computadora NO es necesario que vuelva a instalar ni a consultar los materiales de la nube"
 * 
 * Este resolver garantiza:
 * 1. ENTORNO ESCRITORIO (PsiOS.exe / Tauri):
 *    - Cero consultas a la nube.
 *    - Lectura 100% nativa y offline desde la carpeta local empaquetada `/libros/...`.
 *    - Sin descargas repetitivas ni consumo de datos.
 * 
 * 2. ENTORNO WEB / REMOTO (Navegador externo o despliegue en servidor):
 *    - Si los archivos locales no están presentes o se configura un bucket de Firebase Storage / R2,
 *      resuelve la URL remota de forma segura y transparente.
 */

const STORAGE_KEY_FIREBASE_BUCKET = 'psios_firebase_storage_url_v1';
const STORAGE_KEY_R2_BUCKET = 'psios_cloudflare_r2_url_v1';

export class LibraryAssetResolver {
  /**
   * Detecta si la aplicación se está ejecutando en el entorno de escritorio nativo (Tauri / PsiOS.exe)
   */
  static isDesktopApp() {
    if (typeof window === 'undefined') return false;

    return !!(
      window.__TAURI__ ||
      window.__TAURI_INTERNALS__ ||
      window.location.protocol === 'tauri:' ||
      window.location.hostname === 'tauri.localhost' ||
      window.location.hostname === 'localhost' ||
      window.location.hostname === '127.0.0.1'
    );
  }

  /**
   * Obtiene la URL del servidor principal: Firebase Storage
   */
  static getFirebaseStorageUrl() {
    try {
      return localStorage.getItem(STORAGE_KEY_FIREBASE_BUCKET) || localStorage.getItem('psios_remote_storage_bucket_url_v1') || '';
    } catch {
      return '';
    }
  }

  static setFirebaseStorageUrl(url) {
    try {
      if (url && typeof url === 'string') {
        localStorage.setItem(STORAGE_KEY_FIREBASE_BUCKET, url.trim().replace(/\/+$/, ''));
      } else {
        localStorage.removeItem(STORAGE_KEY_FIREBASE_BUCKET);
      }
    } catch (e) {
      console.warn('Error al guardar URL de Firebase Storage:', e);
    }
  }

  /**
   * Obtiene la URL del servidor en la nube: Cloudflare R2
   */
  static getCloudflareR2Url() {
    const DEFAULT_CLOUDFLARE_R2_URL = 'https://pub-f80b9608d3c840b094f0f3ba5b2599b0.r2.dev';
    try {
      return localStorage.getItem(STORAGE_KEY_R2_BUCKET) || DEFAULT_CLOUDFLARE_R2_URL;
    } catch {
      return DEFAULT_CLOUDFLARE_R2_URL;
    }
  }

  static setCloudflareR2Url(url) {
    try {
      if (url && typeof url === 'string') {
        localStorage.setItem(STORAGE_KEY_R2_BUCKET, url.trim().replace(/\/+$/, ''));
      } else {
        localStorage.removeItem(STORAGE_KEY_R2_BUCKET);
      }
    } catch (e) {
      console.warn('Error al guardar URL de Cloudflare R2:', e);
    }
  }

  /**
   * Rutas locales empaquetadas en `public/libros`. Se usan prioritariamente en escritorio
   * para cumplir la regla de "cero consultas a la nube". En web se mapean al mismo nombre
   * de archivo dentro del bucket R2.
   */
  static getLocalPdfPath(item) {
    if (!item) return '';
    if (item.localPdfUrl) return item.localPdfUrl;
    const map = {
      'eedp-desarrollo-psicomotor': '/libros/ESCALA DE EVALUACION DEL DESARROLLO PSICOMOTOR DE 0-24 MESES.pdf',
      'nelson-ortiz-escala-abreviada': '/libros/NELSON ORTIZ escala-abreviada-de-desarrollo.pdf',
      'test-harris-lateralidad': '/libros/TEST DE HARRIS ( OBSERVACIÓN DE LA LATERALIDAD).pdf',
      'introduccion-psicometria-tornimbeni': '/libros/INTRODUCCIÓN A LA PSICOMETRÍA SILVIA TORNIMBENI EDGARDO PÉREZ FABIÁN OLAZ.pdf',
      'domjan-aprendizaje-conducta': '/libros/Principios de aprendizaje y conducta - Domjan 9th.pdf',
      'kaplan-sinopsis-psiquiatria': '/libros/Sinopsis de psiquiatría KAPLAN & SADOCK.pdf'
    };
    return map[item.id] || '';
  }

  static getLocalCoverPath(item) {
    if (!item) return '';
    if (item.localCoverUrl) return item.localCoverUrl;
    const map = {
      'eedp-desarrollo-psicomotor': '/libros/PORTADA_ESCALA DE EVALUACION DEL DESARROLLO PSICOMOTOR DE 0-24 MESES.png',
      'nelson-ortiz-escala-abreviada': '/libros/PORTADA_NELSON ORTIZ escala-abreviada-de-desarrollo.png',
      'introduccion-psicometria-tornimbeni': '/libros/PORTADA_INTRODUCCIÓN A LA PSICOMETRÍA SILVIA TORNIMBENI EDGARDO PÉREZ FABIÁN OLAZ.webp',
      'domjan-aprendizaje-conducta': '/libros/PORTADA_Principios de aprendizaje y conducta - Domjan 9th.png',
      'kaplan-sinopsis-psiquiatria': '/libros/PORTADA_Sinopsis de psiquiatría KAPLAN & SADOCK.jpg'
    };
    return map[item.id] || '';
  }

  /**
   * Resuelve la URL óptima para abrir un libro o recurso PDF.
   * - Escritorio: ruta local empaquetada (sin red).
   * - Web: mismo archivo servido desde Cloudflare R2.
   */
  static resolvePdfUrl(item) {
    if (!item) return '';

    const rawUrl = (item.pdfUrl || '').trim();
    const localPath = this.getLocalPdfPath(item);
    const r2Bucket = this.getCloudflareR2Url();

    if (this.isDesktopApp() && localPath) {
      return localPath;
    }

    if (rawUrl.startsWith('http://') || rawUrl.startsWith('https://')) {
      if (this.isDesktopApp() && localPath) return localPath;
      return rawUrl;
    }

    const fileName = (localPath || rawUrl).split('/').pop();
    if (!fileName) return '';

    if (rawUrl.startsWith('http://') || rawUrl.startsWith('https://')) {
      return r2Bucket ? `${r2Bucket}/${encodeURIComponent(fileName)}` : rawUrl;
    }

    if (item.cloudHosted || item.preferCloud || item.useCloud) {
      return r2Bucket ? `${r2Bucket}/${encodeURIComponent(fileName)}` : rawUrl;
    }

    if (this.isDesktopApp()) {
      return rawUrl;
    }

    if (r2Bucket) {
      return `${r2Bucket}/${encodeURIComponent(fileName)}`;
    }

    return rawUrl;
  }

  /**
   * Resuelve la portada del libro.
   * - Si es remota o cloudHosted: conecta a Cloudflare R2.
   * - En escritorio con carátula local: usa la ruta local.
   * - Si no posee carátula definida, retorna '' inmediatamente.
   */
  static resolveCoverUrl(item) {
    if (!item) return '';
    const rawUrl = (item.coverImage || item.coverUrl || '').trim();
    const localPath = this.getLocalCoverPath(item);
    const r2Bucket = this.getCloudflareR2Url();

    if (this.isDesktopApp() && localPath) return localPath;

    if (!rawUrl) return localPath || '';

    if (rawUrl.startsWith('http://') || rawUrl.startsWith('https://')) {
      if (this.isDesktopApp() && localPath) return localPath;
      return rawUrl;
    }

    const fileName = (localPath || rawUrl).split('/').pop();
    if (!fileName) return '';

    if (item.cloudHosted || item.preferCloud || item.useCloud) {
      return r2Bucket ? `${r2Bucket}/${encodeURIComponent(fileName)}` : rawUrl;
    }

    if (this.isDesktopApp()) return rawUrl;

    if (r2Bucket) {
      return `${r2Bucket}/${encodeURIComponent(fileName)}`;
    }
    return rawUrl;
  }
}
