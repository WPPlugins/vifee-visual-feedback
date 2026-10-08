import { describe, expect, it } from 'vitest';
import { imageAttachments } from './image-attachments';

describe('imageAttachments', () => {
  it('leaves out attachments an add-on renders itself', () => {
    const items = [{ uuid: 'a', mimeType: 'image/webp' }, { uuid: 'b', mimeType: 'application/vnd.vifee.replay+gzip' }];
    expect(imageAttachments(items).map((item) => item.uuid)).toEqual(['a']);
  });
});
