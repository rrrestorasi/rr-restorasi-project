/**
 * Converts a Google Drive share URL to an embeddable preview URL (for iframe).
 *
 * Input:  https://drive.google.com/file/d/FILE_ID/view?usp=sharing
 * Output: https://drive.google.com/file/d/FILE_ID/preview
 *
 * Non-Drive URLs are returned as-is.
 * null/empty returns null.
 */
export function toEmbeddableUrl(url: string | null | undefined): string | null {
  if (!url) return null

  // Match Google Drive file share URL
  const match = url.match(/drive\.google\.com\/file\/d\/([a-zA-Z0-9_-]+)/)
  if (match) {
    return `https://drive.google.com/file/d/${match[1]}/preview`
  }

  // Also handle /open?id= format
  const openMatch = url.match(/drive\.google\.com\/open\?id=([a-zA-Z0-9_-]+)/)
  if (openMatch) {
    return `https://drive.google.com/file/d/${openMatch[1]}/preview`
  }

  return url
}
