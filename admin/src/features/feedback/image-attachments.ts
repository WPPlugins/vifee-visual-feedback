/** "Images" shows only images; anything else (an add-on's recording) gets its own drawer section. */
export function imageAttachments<T extends { mimeType: string }>(items: T[]): T[] {
  return items.filter((item) => item.mimeType.startsWith('image/'));
}
