import fs from 'node:fs';
import path from 'node:path';

export const PHOTOS_DIR = path.resolve(process.env.PHOTOS_DIR ?? path.join(process.cwd(), 'data', 'photos'));
export const EXTS = ['jpg', 'jpeg', 'png', 'webp'] as const;
export const MIME: Record<string, string> = { jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp' };

/** id сущности → { файл, версия } для всех найденных фото. */
export function listPhotos(): Map<string, { file: string; v: number }> {
  const m = new Map<string, { file: string; v: number }>();
  let files: string[] = [];
  try { files = fs.readdirSync(PHOTOS_DIR); } catch { return m; }
  for (const f of files) {
    const mt = /^([a-z0-9-]+)\.(jpg|jpeg|png|webp)$/i.exec(f);
    if (!mt) continue;
    m.set(mt[1].toLowerCase(), { file: f, v: Math.floor(fs.statSync(path.join(PHOTOS_DIR, f)).mtimeMs) });
  }
  return m;
}

export function sniffImage(buf: Buffer): 'jpg' | 'png' | 'webp' | null {
  if (buf.length > 12 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return 'jpg';
  if (buf.length > 8 && buf.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return 'png';
  if (buf.length > 12 && buf.toString('ascii', 0, 4) === 'RIFF' && buf.toString('ascii', 8, 12) === 'WEBP') return 'webp';
  return null;
}

export function removePhotos(id: string) {
  for (const ext of EXTS) fs.rmSync(path.join(PHOTOS_DIR, `${id}.${ext}`), { force: true });
}
