import { generateLocal, resolveCategories } from './generator';
import { CATEGORY_ORDER, STYLES, isCategoryKey } from './catalog';
import type { CategoryKey, Identity, Lang, StyleKey } from './types';

/**
 * Generación asistida por IA (OpenAI-compatible).
 * La IA personaliza nombre, textos, funciones y categorías;
 * el SIEMPRE el código se genera localmente con plantillas verificadas,
 * así el proyecto exportado funciona sin errores.
 */
export async function generateWithAI(
  apiKey: string,
  prompt: string,
  style: StyleKey,
  lang: Lang,
): Promise<Identity | null> {
  const local = generateLocal(prompt, style, lang);
  if (!apiKey) return null;

  const st = STYLES[style];
  const systemPrompt =
    'Eres el motor creativo de Max-IA, un generador de bots de Discord. ' +
    'Responde SOLO con un objeto JSON válido, sin markdown, con estas claves: ' +
    '"name" (string, 3-32 caracteres, solo letras/números/espacios, sin emojis), ' +
    '"tagline" (string, máx 80 caracteres), ' +
    '"description" (string, 120-400 caracteres), ' +
    '"features" (array de 4-6 objetos {title, description} con máx 60 y 160 caracteres), ' +
    '"categories" (array de 2-4 valores permitidos: ' +
    CATEGORY_ORDER.join(', ') +
    '). ' +
    `Idioma de salida: ${lang === 'es' ? 'español' : 'inglés'}. Estilo: ${st.label[lang]}.`;

  const userPrompt = `Estilo: ${st.label[lang]}. Idea del usuario: "${prompt || st.purpose[lang]}"`;

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 8000);
    const res = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        temperature: 0.9,
        response_format: { type: 'json_object' },
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt },
        ],
      }),
      signal: controller.signal,
    });
    clearTimeout(timer);

    if (!res.ok) return null;
    const data = (await res.json()) as {
      choices?: { message?: { content?: string } }[];
    };
    const content = data.choices?.[0]?.message?.content ?? '';
    const parsed = extractJson(content);
    if (!parsed) return null;
    return mergeIdentity(local, parsed, style, lang);
  } catch {
    return null;
  }
}

function extractJson(content: string): Record<string, unknown> | null {
  let text = content.trim();
  text = text.replace(/^```(?:json)?/i, '').replace(/```$/, '').trim();
  const start = text.indexOf('{');
  const end = text.lastIndexOf('}');
  if (start === -1 || end <= start) return null;
  try {
    const parsed = JSON.parse(text.slice(start, end + 1)) as unknown;
    if (parsed && typeof parsed === 'object') return parsed as Record<string, unknown>;
    return null;
  } catch {
    return null;
  }
}

function asString(value: unknown, max: number): string {
  if (typeof value !== 'string') return '';
  return value.replace(/\s+/g, ' ').trim().slice(0, max);
}

function mergeIdentity(
  local: Identity,
  raw: Record<string, unknown>,
  style: StyleKey,
  lang: Lang,
): Identity {
  // name
  let name = asString(raw.name, 40).replace(/[^\p{L}\p{N} ._-]/gu, '').trim();
  if (name.length < 3) name = local.name;
  name = name.slice(0, 32);

  // tagline
  const tagline = asString(raw.tagline, 90) || local.tagline;

  // description
  const description = asString(raw.description, 600).length >= 80
    ? asString(raw.description, 600)
    : local.description;

  // features
  let features = local.features;
  if (Array.isArray(raw.features)) {
    const valid = raw.features
      .map((f) => {
        if (!f || typeof f !== 'object') return null;
        const obj = f as Record<string, unknown>;
        const title = asString(obj.title, 60);
        const desc = asString(obj.description, 160);
        if (!title || !desc) return null;
        return { title, description: desc };
      })
      .filter((f): f is { title: string; description: string } => f !== null)
      .slice(0, 6);
    if (valid.length >= 3) features = valid;
  }

  // categories
  let categories: CategoryKey[] = resolveCategories('', style);
  if (Array.isArray(raw.categories)) {
    const valid = raw.categories.filter(isCategoryKey);
    const dedup = Array.from(new Set(valid)).slice(0, 5);
    if (dedup.length >= 2) categories = dedup;
  }
  // siempre debe haber comandos disponibles
  if (!categories.includes('utilidad')) {
    categories = (['utilidad', ...categories] as CategoryKey[]).slice(0, 5);
  }

  return { name, tagline, description, features, categories };
}
