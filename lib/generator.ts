import { CATEGORIES, CATEGORY_ORDER, STYLES } from './catalog';
import type { BotEmbed, CategoryKey, Feature, Identity, Lang, Palette, StyleKey } from './types';

/* ============ utilidades ============ */

export function hashString(input: string): number {
  let h = 0;
  for (let i = 0; i < input.length; i += 1) {
    h = (h * 31 + input.charCodeAt(i)) | 0;
  }
  return Math.abs(h);
}

const STOPWORDS = new Set(
  [
    // español
    'el', 'la', 'los', 'las', 'un', 'una', 'unos', 'unas', 'de', 'del', 'al', 'a', 'y', 'o', 'u',
    'para', 'por', 'con', 'sin', 'sobre', 'que', 'como', 'muy', 'mi', 'tu', 'su', 'nuestro', 'vuestro',
    'es', 'son', 'ser', 'estar', 'quiero', 'quieres', 'crear', 'hacer', 'haz', 'haced', 'este', 'esta',
    'esto', 'ese', 'esa', 'servidor', 'server', 'bot', 'discord', 'en', 'los', 'las', 'miembros',
    'gente', 'comunidad', 'mejor', 'buen', 'buena', 'genial', 'cool', 'fa', 'favor', 'porfa', 'please',
    'para', 'pero', 'porque', 'cuando', 'donde', 'cual', 'cuales', 'todo', 'todos', 'una', 'unos',
    // english
    'the', 'a', 'an', 'and', 'or', 'of', 'to', 'for', 'with', 'that', 'this', 'these', 'those',
    'is', 'are', 'be', 'my', 'your', 'our', 'want', 'wants', 'make', 'create', 'build', 'in', 'on',
    'people', 'good', 'nice', 'some', 'one', 'need', 'has', 'have', 'can', 'should', 'would',
  ],
);

/** Palabras clave del prompt → categoría que conviene incluir */
const KEYWORD_MAP: { cat: CategoryKey; words: string[] }[] = [
  { cat: 'moderacion', words: ['moder', 'ban ', 'kick', 'expuls', 'silenc', 'sancion', 'reglas', 'proteg', 'guard'] },
  { cat: 'economia', words: ['econom', 'moneda', 'coin', 'dinero', 'wallet', 'trabajo', 'daily', 'riqueza'] },
  { cat: 'nivel', words: ['nivel', 'level', ' xp', 'experiencia', 'ranking', 'rango'] },
  { cat: 'sorteos', words: ['sorteo', 'giveaway', 'premio', 'regalo'] },
  { cat: 'social', words: ['social', 'amigos', 'abraz', 'diversión', 'diversion', 'fiesta'] },
  { cat: 'ia', words: [' ia ', 'inteligencia', 'gpt', 'openai', 'chatbot', 'asistente'] },
  { cat: 'bienvenida', words: ['bienvenida', 'welcome', 'nuevos', 'entrada'] },
];

/** Categorías efectivas: base del estilo + coincidencias del prompt (máx. 5) */
export function resolveCategories(prompt: string, style: StyleKey): CategoryKey[] {
  const base = [...STYLES[style].categories];
  const padded = ` ${prompt.toLowerCase()} `;
  const extra: CategoryKey[] = [];
  for (const entry of KEYWORD_MAP) {
    if (base.includes(entry.cat)) continue;
    if (entry.words.some((w) => padded.includes(w))) extra.push(entry.cat);
  }
  return [...base, ...extra].slice(0, 5);
}

/* ============ nombre ============ */

export function deriveName(prompt: string, style: StyleKey, _lang: Lang): string {
  const st = STYLES[style];
  const cleaned = prompt.normalize('NFC').replace(/[^\p{L}\p{N}\s]/gu, ' ');
  const words = cleaned.split(/\s+/).filter(Boolean);
  const significant = words.filter((w) => w.length >= 3 && !STOPWORDS.has(w.toLowerCase()));

  let base = '';
  if (significant.length >= 1) {
    base = significant
      .slice(0, 2)
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
      .join('');
  }
  const letters = base.replace(/[^\p{L}\p{N}]/gu, '');
  if (letters.length < 3) {
    base = st.nameWords[hashString(`${prompt}|${style}`) % st.nameWords.length];
  } else {
    base = letters;
  }

  let name = base;
  const suffix = st.nameSuffix;
  if (base.length < 6 && suffix && !base.toLowerCase().endsWith(suffix.toLowerCase())) {
    name = base + suffix;
  }
  if (name.replace(/[^\p{L}\p{N}]/gu, '').length < 3) {
    name = st.nameWords[hashString(style) % st.nameWords.length];
  }
  return name.slice(0, 32);
}

/* ============ textos ============ */

function categoryList(categories: CategoryKey[], lang: Lang): string {
  const labels = categories.map((c) => CATEGORIES[c].label[lang]);
  if (labels.length <= 1) return labels[0] ?? '';
  return `${labels.slice(0, -1).join(', ')}${lang === 'es' ? ' y ' : ' and '} ${labels[labels.length - 1]}`;
}

const UNIVERSAL_FEATURES: Record<Lang, Feature[]> = {
  es: [
    {
      title: 'Listo para producción',
      description: 'Manejo de errores, logs en consola y respuestas eficientes en cada comando.',
    },
    {
      title: 'Fácil de personalizar',
      description: 'Archivos separados, comentarios claros y configuración en minutos.',
    },
  ],
  en: [
    {
      title: 'Production ready',
      description: 'Error handling, console logs and efficient replies for every command.',
    },
    {
      title: 'Easy to customize',
      description: 'Split files, clear comments and setup in minutes.',
    },
  ],
};

export function buildFeatures(categories: CategoryKey[], lang: Lang): Feature[] {
  const ordered = CATEGORY_ORDER.filter((c) => categories.includes(c));
  const fromCats = ordered.map((c) => ({
    title: CATEGORIES[c].feature.title[lang],
    description: CATEGORIES[c].feature.description[lang],
  }));
  const all = [...fromCats, ...UNIVERSAL_FEATURES[lang]];
  return all.slice(0, 6);
}

export function buildDescription(
  name: string,
  tagline: string,
  style: StyleKey,
  categories: CategoryKey[],
  lang: Lang,
  seed: number,
): string {
  const st = STYLES[style];
  const label = st.label[lang].toLowerCase();
  const purpose = st.purpose[lang];
  const catList = categoryList(categories, lang);
  const count = Math.max(1, categories.reduce((acc, c) => acc + CATEGORIES[c].commands.length, 0));

  const templatesEs = [
    `${name} es un bot de ${label} creado para ${purpose}. Integra ${count} comandos que cubren ${catList}, con embeds cuidados, permisos bien definidos y manejo de errores listo para producción.`,
    `Conoce a ${name} — ${tagline}. Diseñado para ${purpose}, reúne ${count} comandos de ${catList}, una identidad visual propia (logo, paleta y embed) y código limpio que puedes ampliar en minutos.`,
  ];
  const templatesEn = [
    `${name} is a ${label} bot built to ${purpose}. It ships ${count} commands covering ${catList}, with polished embeds, proper permissions and production-grade error handling.`,
    `Meet ${name} — ${tagline}. Built to ${purpose}, it bundles ${count} commands across ${catList}, a full visual identity (logo, palette and embed) and clean code you can extend in minutes.`,
  ];

  const pool = lang === 'es' ? templatesEs : templatesEn;
  return pool[seed % pool.length];
}

export function buildTagline(style: StyleKey, lang: Lang, seed: number): string {
  const pool = STYLES[style].taglines[lang];
  return pool[seed % pool.length];
}

/* ============ logo (SVG) ============ */

function escapeXml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function logoInitials(name: string): string {
  const words = name.split(/[^\p{L}\p{N}]+/u).filter(Boolean);
  if (words.length >= 2) {
    return (words[0].charAt(0) + words[1].charAt(0)).toUpperCase();
  }
  const single = words[0] ?? name;
  return single.slice(0, 2).toUpperCase();
}

export function buildLogo(name: string, palette: Palette): string {
  const initials = escapeXml(logoInitials(name));
  const label = escapeXml(name);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" role="img" aria-label="${label}">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${palette.primary}"/>
      <stop offset="1" stop-color="${palette.secondary}"/>
    </linearGradient>
    <linearGradient id="shine" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#ffffff" stop-opacity="0.22"/>
      <stop offset="1" stop-color="#ffffff" stop-opacity="0"/>
    </linearGradient>
  </defs>
  <rect width="512" height="512" rx="112" fill="url(#bg)"/>
  <rect width="512" height="512" rx="112" fill="url(#shine)"/>
  <circle cx="416" cy="92" r="128" fill="${palette.accent}" opacity="0.20"/>
  <circle cx="88" cy="436" r="148" fill="#ffffff" opacity="0.07"/>
  <circle cx="256" cy="256" r="196" fill="none" stroke="#ffffff" stroke-opacity="0.28" stroke-width="6"/>
  <text x="256" y="264" text-anchor="middle" dominant-baseline="middle" font-family="Arial, Helvetica, sans-serif" font-size="168" font-weight="700" fill="#ffffff" letter-spacing="6">${initials}</text>
</svg>
`;
}

export function logoDataUri(svg: string): string {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

/* ============ embed de presentación ============ */

export function buildEmbed(
  name: string,
  tagline: string,
  style: StyleKey,
  lang: Lang,
  commandCount: number,
  palette: Palette,
): BotEmbed {
  const st = STYLES[style];
  const labels = {
    es: { cat: 'Categoría', cmds: 'Comandos', ver: 'Versión', feats: 'Funciones', footer: 'Generado con Max-IA' },
    en: { cat: 'Category', cmds: 'Commands', ver: 'Version', feats: 'Features', footer: 'Generated with Max-IA' },
  }[lang];

  const features = buildFeatures(resolveCategories('', style), lang).slice(0, 3);

  return {
    title: lang === 'es' ? `¡Hola! Soy ${name} 👋` : `Hi! I'm ${name} 👋`,
    description: tagline,
    fields: [
      { name: labels.cat, value: st.label[lang], inline: true },
      { name: labels.cmds, value: String(commandCount), inline: true },
      { name: labels.ver, value: '1.0.0', inline: true },
      {
        name: labels.feats,
        value: features.map((f) => `• ${f.title}`).join('\n'),
      },
    ],
    footer: labels.footer,
    color: palette.primary,
  };
}

/* ============ generador local completo ============ */

export function generateLocal(prompt: string, style: StyleKey, lang: Lang): Identity {
  const st = STYLES[style];
  const seed = hashString(`${prompt}|${style}|${lang}`);
  const name = deriveName(prompt, style, lang);
  const tagline = buildTagline(style, lang, seed);
  const categories = resolveCategories(prompt, style);
  const features = buildFeatures(categories, lang);
  const description = buildDescription(name, tagline, style, categories, lang, seed);
  return { name, tagline, description, features, categories };
}

export function slugify(text: string): string {
  return (
    text
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 40) || 'mi-bot'
  );
}
