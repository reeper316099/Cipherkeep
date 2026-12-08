import { api, apiBlob } from './api';

const cache = new Map<string, string>();

export const cachedAttachmentUrl = (src: string) => cache.get(src);

/** A `ck://attachments/…` source as an object URL, fetched through the authenticated API. */
export async function attachmentUrl(src: string): Promise<string> {
  const hit = cache.get(src);
  if (hit) return hit;
  const m = /^ck:\/\/attachments\/([0-9a-f]{8})\/(.+)$/.exec(src);
  if (!m) throw new Error('not an attachment');
  const url = URL.createObjectURL(await apiBlob(`/attachments/${m[1]}/${m[2]}`));
  cache.set(src, url);
  return url;
}

export async function uploadAttachment(file: File): Promise<string> {
  const form = new FormData();
  form.append('file', file, file.name || 'pasted.png');
  return (await api<{ url: string }>('/attachments', { method: 'POST', body: form })).url;
}
