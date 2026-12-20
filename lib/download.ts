import JSZip from 'jszip';
import type { BotSpec } from './types';
import { slugify } from './generator';

function triggerDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

export async function downloadZip(spec: BotSpec): Promise<void> {
  const zip = new JSZip();
  const folderName = slugify(spec.name);
  const root = zip.folder(folderName);
  if (!root) throw new Error('No se pudo crear el zip');
  for (const [path, content] of Object.entries(spec.files)) {
    root.file(path, content);
  }
  const blob = await zip.generateAsync({ type: 'blob' });
  triggerDownload(blob, `${folderName}.zip`);
}

export function downloadText(filename: string, content: string, mime = 'text/plain;charset=utf-8'): void {
  triggerDownload(new Blob([content], { type: mime }), filename);
}

export async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand('copy');
      ta.remove();
      return ok;
    } catch {
      return false;
    }
  }
}

/** Contraseña/secret aleatoria criptográficamente segura (uso local del usuario) */
export function generateSecret(length = 32): string {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$%^&*-_=+';
  const bytes = new Uint8Array(length * 2);
  crypto.getRandomValues(bytes);
  const limit = Math.floor(256 / alphabet.length) * alphabet.length;
  let out = '';
  let i = 0;
  while (out.length < length && i < bytes.length) {
    const b = bytes[i];
    i += 1;
    if (b < limit) out += alphabet[b % alphabet.length];
  }
  return out;
}
