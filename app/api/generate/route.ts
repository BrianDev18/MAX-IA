import { NextResponse } from 'next/server';
import { generateLocal } from '@/lib/generator';
import { buildProject } from '@/lib/codegen';
import { generateWithAI } from '@/lib/ai';
import { STYLES, isStyleKey } from '@/lib/catalog';
import type { Lang, StyleKey } from '@/lib/types';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

interface GenerateBody {
  prompt?: unknown;
  style?: unknown;
  language?: unknown;
  email?: unknown;
  apiKey?: unknown;
}

export async function POST(request: Request): Promise<NextResponse> {
  let body: GenerateBody | null = null;
  try {
    body = (await request.json()) as GenerateBody;
  } catch {
    body = null;
  }

  try {
    const prompt = typeof body?.prompt === 'string' ? body.prompt.trim().slice(0, 1500) : '';
    const style: StyleKey = isStyleKey(body?.style) ? body.style : 'utilidad';
    const language: Lang = body?.language === 'en' ? 'en' : 'es';
    const email = typeof body?.email === 'string' ? body.email.trim().slice(0, 120) : '';
    const apiKey = typeof body?.apiKey === 'string' ? body.apiKey.trim().slice(0, 300) : '';

    const key = apiKey || process.env.OPENAI_API_KEY || '';
    let aiUsed = false;
    let identity = null;

    if (key) {
      try {
        identity = await generateWithAI(key, prompt, style, language);
        aiUsed = identity !== null;
      } catch {
        identity = null;
        aiUsed = false;
      }
    }

    if (!identity) {
      identity = generateLocal(prompt, style, language);
    }

    const spec = buildProject({ ...identity, style, language, email, aiUsed });
    return NextResponse.json({ spec, aiUsed });
  } catch (error) {
    // Último recurso: motor local (nunca devolvemos un error sin resultado)
    try {
      const prompt = typeof body?.prompt === 'string' ? body.prompt.trim().slice(0, 1500) : '';
      const style: StyleKey = isStyleKey(body?.style) ? body.style : 'utilidad';
      const language: Lang = body?.language === 'en' ? 'en' : 'es';
      const email = typeof body?.email === 'string' ? body.email.trim().slice(0, 120) : '';
      const identity = generateLocal(prompt, style, language);
      const spec = buildProject({ ...identity, style, language, email, aiUsed: false });
      return NextResponse.json({ spec, aiUsed: false, fallback: true });
    } catch {
      console.error('Error en /api/generate:', error);
      return NextResponse.json(
        { error: 'No se pudo generar el bot. Inténtalo de nuevo.' },
        { status: 500 },
      );
    }
  }
}

export function GET(): NextResponse {
  return NextResponse.json({
    ok: true,
    service: 'max-ia',
    styles: Object.keys(STYLES),
  });
}
