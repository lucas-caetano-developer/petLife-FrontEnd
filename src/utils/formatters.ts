export function generateUniqueFileName(
  baseName: string,
  originalFile: File | null | undefined,
): string | null {
  if (!originalFile) return null

  const slug = String(baseName)
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')

  const extension = originalFile.name.split('.').pop()
  const timestamp = Date.now()

  return `${slug}-${timestamp}.${extension}`
}
