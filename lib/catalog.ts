import type { CategoryKey, Lang, Palette, StyleKey } from './types';

/* ===== Opciones de comando ===== */
export interface CommandOptionDef {
  name: string;
  description: Record<Lang, string>;
  type: 'string' | 'user' | 'integer';
  required?: boolean;
  min?: number;
  max?: number;
}

export interface CommandDef {
  name: string;
  description: Record<Lang, string>;
  options?: CommandOptionDef[];
  /** Permiso por defecto que se aplica en el código (PermissionFlagsBits) */
  permissions?: string;
}

export interface CategoryDef {
  key: CategoryKey;
  label: Record<Lang, string>;
  feature: { title: Record<Lang, string>; description: Record<Lang, string> };
  commands: CommandDef[];
}

export const CATEGORY_ORDER: CategoryKey[] = [
  'utilidad',
  'moderacion',
  'economia',
  'nivel',
  'sorteos',
  'social',
  'ia',
  'bienvenida',
];

export const CATEGORIES: Record<CategoryKey, CategoryDef> = {
  utilidad: {
    key: 'utilidad',
    label: { es: 'Utilidad', en: 'Utility' },
    feature: {
      title: { es: 'Comandos esenciales', en: 'Essential commands' },
      description: {
        es: 'Ping, información del servidor, avatares y ayuda interactiva.',
        en: 'Ping, server info, avatars and interactive help.',
      },
    },
    commands: [
      { name: 'ping', description: { es: 'Comprueba la latencia del bot', en: 'Check the bot latency' } },
      {
        name: 'info',
        description: { es: 'Información del bot: uptime y servidores', en: 'Bot info: uptime and servers' },
      },
      {
        name: 'avatar',
        description: { es: 'Muestra el avatar de un usuario', en: "Show a user's avatar" },
        options: [
          { name: 'usuario', description: { es: 'Usuario (opcional)', en: 'User (optional)' }, type: 'user' },
        ],
      },
      {
        name: 'serverinfo',
        description: { es: 'Información del servidor', en: 'Server information' },
      },
      {
        name: 'userinfo',
        description: { es: 'Información de un miembro', en: 'Member information' },
        options: [
          { name: 'usuario', description: { es: 'Usuario (opcional)', en: 'User (optional)' }, type: 'user' },
        ],
      },
      {
        name: 'ayuda',
        description: { es: 'Lista todos los comandos disponibles', en: 'List all available commands' },
      },
    ],
  },
  moderacion: {
    key: 'moderacion',
    label: { es: 'Moderación', en: 'Moderation' },
    feature: {
      title: { es: 'Moderación completa', en: 'Full moderation' },
      description: {
        es: 'Ban, kick, timeout, purga y advertencias con registro persistente.',
        en: 'Ban, kick, timeout, purge and warnings with a persistent record.',
      },
    },
    commands: [
      {
        name: 'ban',
        description: { es: 'Banea a un usuario del servidor', en: 'Ban a user from the server' },
        options: [
          { name: 'usuario', description: { es: 'Usuario a banear', en: 'User to ban' }, type: 'user', required: true },
          { name: 'razon', description: { es: 'Motivo del baneo', en: 'Ban reason' }, type: 'string' },
        ],
        permissions: 'BanMembers',
      },
      {
        name: 'kick',
        description: { es: 'Expulsa a un usuario del servidor', en: 'Kick a user from the server' },
        options: [
          { name: 'usuario', description: { es: 'Usuario a expulsar', en: 'User to kick' }, type: 'user', required: true },
          { name: 'razon', description: { es: 'Motivo de la expulsión', en: 'Kick reason' }, type: 'string' },
        ],
        permissions: 'KickMembers',
      },
      {
        name: 'timeout',
        description: { es: 'Silencia a un usuario temporalmente', en: 'Temporarily silence a user' },
        options: [
          { name: 'usuario', description: { es: 'Usuario a silenciar', en: 'User to mute' }, type: 'user', required: true },
          {
            name: 'minutos',
            description: { es: 'Duración en minutos (1-40320)', en: 'Duration in minutes (1-40320)' },
            type: 'integer',
            required: true,
            min: 1,
            max: 40320,
          },
          { name: 'razon', description: { es: 'Motivo', en: 'Reason' }, type: 'string' },
        ],
        permissions: 'ModerateMembers',
      },
      {
        name: 'purge',
        description: { es: 'Borra hasta 100 mensajes del canal', en: 'Delete up to 100 messages in the channel' },
        options: [
          {
            name: 'cantidad',
            description: { es: 'Cantidad de mensajes (1-100)', en: 'Number of messages (1-100)' },
            type: 'integer',
            required: true,
            min: 1,
            max: 100,
          },
        ],
        permissions: 'ManageMessages',
      },
      {
        name: 'warn',
        description: { es: 'Advierte a un usuario (registro persistente)', en: 'Warn a user (persistent record)' },
        options: [
          { name: 'usuario', description: { es: 'Usuario advertido', en: 'User to warn' }, type: 'user', required: true },
          { name: 'razon', description: { es: 'Motivo de la advertencia', en: 'Warning reason' }, type: 'string' },
        ],
        permissions: 'ManageMessages',
      },
      {
        name: 'warns',
        description: { es: 'Consulta las advertencias de un usuario', en: "Check a user's warnings" },
        options: [
          { name: 'usuario', description: { es: 'Usuario (opcional)', en: 'User (optional)' }, type: 'user' },
        ],
        permissions: 'ManageMessages',
      },
    ],
  },
  economia: {
    key: 'economia',
    label: { es: 'Economía', en: 'Economy' },
    feature: {
      title: { es: 'Economía del servidor', en: 'Server economy' },
      description: {
        es: 'Saldo, trabajo diario, recompensas y transferencias entre usuarios.',
        en: 'Balance, daily jobs, rewards and user-to-user transfers.',
      },
    },
    commands: [
      {
        name: 'balance',
        description: { es: 'Consulta el saldo de monedas', en: 'Check the coin balance' },
        options: [
          { name: 'usuario', description: { es: 'Usuario (opcional)', en: 'User (optional)' }, type: 'user' },
        ],
      },
      {
        name: 'daily',
        description: { es: 'Reclama tu recompensa diaria', en: 'Claim your daily reward' },
      },
      {
        name: 'work',
        description: { es: 'Trabaja para ganar monedas', en: 'Work to earn coins' },
      },
      {
        name: 'pay',
        description: { es: 'Transfiere monedas a otro usuario', en: 'Transfer coins to another user' },
        options: [
          { name: 'usuario', description: { es: 'Usuario que recibe', en: 'Receiving user' }, type: 'user', required: true },
          {
            name: 'cantidad',
            description: { es: 'Cantidad de monedas', en: 'Coin amount' },
            type: 'integer',
            required: true,
            min: 1,
            max: 1000000,
          },
        ],
      },
    ],
  },
  nivel: {
    key: 'nivel',
    label: { es: 'Nivel', en: 'Leveling' },
    feature: {
      title: { es: 'Sistema de niveles', en: 'Leveling system' },
      description: {
        es: 'Gana XP por hablar, sube de nivel y muestra tu progreso.',
        en: 'Earn XP by chatting, level up and show your progress.',
      },
    },
    commands: [
      {
        name: 'rank',
        description: { es: 'Muestra tu nivel y experiencia', en: 'Show your level and XP' },
        options: [
          { name: 'usuario', description: { es: 'Usuario (opcional)', en: 'User (optional)' }, type: 'user' },
        ],
      },
      {
        name: 'level',
        description: { es: 'Muestra tu nivel actual', en: 'Show your current level' },
        options: [
          { name: 'usuario', description: { es: 'Usuario (opcional)', en: 'User (optional)' }, type: 'user' },
        ],
      },
    ],
  },
  sorteos: {
    key: 'sorteos',
    label: { es: 'Sorteos', en: 'Giveaways' },
    feature: {
      title: { es: 'Sorteos con botón', en: 'Giveaways with a button' },
      description: {
        es: 'Sorteos con duración configurable y participación por botón.',
        en: 'Giveaways with configurable duration and button entry.',
      },
    },
    commands: [
      {
        name: 'sorteo',
        description: { es: 'Crea un sorteo con botón de participación', en: 'Create a giveaway with a join button' },
        options: [
          { name: 'premio', description: { es: 'Qué se gana', en: 'What is won' }, type: 'string', required: true },
          {
            name: 'duracion',
            description: { es: 'Duración: 30s, 10m, 2h, 1d', en: 'Duration: 30s, 10m, 2h, 1d' },
            type: 'string',
            required: true,
          },
          {
            name: 'ganadores',
            description: { es: 'Cantidad de ganadores (1-20)', en: 'Number of winners (1-20)' },
            type: 'integer',
            min: 1,
            max: 20,
          },
        ],
      },
    ],
  },
  social: {
    key: 'social',
    label: { es: 'Social', en: 'Social' },
    feature: {
      title: { es: 'Interacción social', en: 'Social fun' },
      description: {
        es: 'Bola mágica, abrazos y mimos para animar la comunidad.',
        en: 'Magic ball, hugs and treats to liven up the community.',
      },
    },
    commands: [
      {
        name: '8ball',
        description: { es: 'La bola mágica responde a tu pregunta', en: 'The magic 8 ball answers your question' },
        options: [
          { name: 'pregunta', description: { es: 'Tu pregunta', en: 'Your question' }, type: 'string', required: true },
        ],
      },
      {
        name: 'abrazo',
        description: { es: 'Abraza a otro miembro del servidor', en: 'Hug another server member' },
        options: [
          { name: 'usuario', description: { es: 'Usuario a abrazar', en: 'User to hug' }, type: 'user', required: true },
        ],
      },
      {
        name: 'mimo',
        description: { es: 'Mima a otro miembro del servidor', en: 'Pamper another server member' },
        options: [
          { name: 'usuario', description: { es: 'Usuario a mimar', en: 'User to pamper' }, type: 'user', required: true },
        ],
      },
    ],
  },
  ia: {
    key: 'ia',
    label: { es: 'IA', en: 'AI' },
    feature: {
      title: { es: 'Comando con IA', en: 'AI-powered command' },
      description: {
        es: 'Preguntas en lenguaje natural respondidas por inteligencia artificial.',
        en: 'Natural-language questions answered by artificial intelligence.',
      },
    },
    commands: [
      {
        name: 'preguntar',
        description: { es: 'Pregúntale algo a la IA del bot', en: "Ask the bot's AI a question" },
        options: [
          { name: 'pregunta', description: { es: 'Tu pregunta', en: 'Your question' }, type: 'string', required: true },
        ],
      },
    ],
  },
  bienvenida: {
    key: 'bienvenida',
    label: { es: 'Bienvenida', en: 'Welcome' },
    feature: {
      title: { es: 'Bienvenida automática', en: 'Automatic welcome' },
      description: {
        es: 'Mensaje de bienvenida con embed y estadísticas del servidor.',
        en: 'Welcome message with embed and server stats.',
      },
    },
    commands: [],
  },
};

/* ===== Estilos de bot ===== */
export interface StyleDef {
  key: StyleKey;
  label: Record<Lang, string>;
  emoji: string;
  palette: Palette;
  categories: CategoryKey[];
  nameWords: string[];
  nameSuffix: string;
  purpose: Record<Lang, string>;
  taglines: Record<Lang, string[]>;
}

export const STYLE_ORDER: StyleKey[] = ['gaming', 'moderacion', 'economia', 'ia', 'social', 'utilidad'];

export const STYLES: Record<StyleKey, StyleDef> = {
  gaming: {
    key: 'gaming',
    label: { es: 'Gaming', en: 'Gaming' },
    emoji: '🎮',
    palette: { primary: '#8B5CF6', secondary: '#6D28D9', accent: '#22D3EE' },
    categories: ['utilidad', 'nivel', 'sorteos', 'social'],
    nameWords: ['Nova', 'Pixel', 'Raid', 'Shadow', 'Storm', 'Cyber', 'Luna', 'Blaze', 'Turbo', 'Zenit'],
    nameSuffix: 'X',
    purpose: {
      es: 'que tu servidor de juegos viva 24/7 con eventos, niveles y diversión',
      en: 'keep your gaming server alive 24/7 with events, levels and fun',
    },
    taglines: {
      es: ['Tu escuadra, potenciada', 'Juego serio, bot serio', 'El companion de tu clan'],
      en: ['Your squad, amplified', 'Serious game, serious bot', 'Your clan companion'],
    },
  },
  moderacion: {
    key: 'moderacion',
    label: { es: 'Moderación', en: 'Moderation' },
    emoji: '🛡️',
    palette: { primary: '#3B82F6', secondary: '#1D4ED8', accent: '#F59E0B' },
    categories: ['utilidad', 'moderacion', 'bienvenida', 'sorteos'],
    nameWords: ['Guardian', 'Sentinel', 'Aegis', 'Shield', 'Vigil', 'Warden'],
    nameSuffix: 'Bot',
    purpose: {
      es: 'mantener tu comunidad segura y ordenada sin esfuerzo',
      en: 'keep your community safe and tidy with zero effort',
    },
    taglines: {
      es: ['Ordénalo todo, sin ruido', 'Tu escudo contra el caos', 'Moderación que no duerme'],
      en: ['Order without the noise', 'Your shield against chaos', 'Moderation that never sleeps'],
    },
  },
  economia: {
    key: 'economia',
    label: { es: 'Economía', en: 'Economy' },
    emoji: '💰',
    palette: { primary: '#10B981', secondary: '#047857', accent: '#FBBF24' },
    categories: ['utilidad', 'economia', 'nivel', 'sorteos'],
    nameWords: ['Coin', 'Cash', 'Fortuna', 'Mint', 'Banco', 'Oro', 'Wallet'],
    nameSuffix: 'Hub',
    purpose: {
      es: 'que tus miembros ganen, ahorren y compitan con monedas',
      en: 'let your members earn, save and compete with coins',
    },
    taglines: {
      es: ['Haz crecer tu economía', 'Monedas, trabajo y premios', 'Que nadie se quede sin monedas'],
      en: ['Grow your economy', 'Coins, jobs and rewards', 'Nobody left coinless'],
    },
  },
  ia: {
    key: 'ia',
    label: { es: 'IA', en: 'AI' },
    emoji: '🤖',
    palette: { primary: '#6366F1', secondary: '#4338CA', accent: '#22D3EE' },
    categories: ['utilidad', 'ia', 'nivel', 'social'],
    nameWords: ['Mind', 'Cortex', 'Neuro', 'Synth', 'Atlas', 'Lumen', 'Cogni'],
    nameSuffix: 'AI',
    purpose: {
      es: 'responder dudas al instante con inteligencia artificial',
      en: 'answer questions instantly with artificial intelligence',
    },
    taglines: {
      es: ['Pregunta lo que quieras', 'Tu copiloto inteligente', 'Respuestas al instante'],
      en: ['Ask me anything', 'Your smart copilot', 'Instant answers'],
    },
  },
  social: {
    key: 'social',
    label: { es: 'Social', en: 'Social' },
    emoji: '🌟',
    palette: { primary: '#F97316', secondary: '#C2410C', accent: '#FBBF24' },
    categories: ['utilidad', 'social', 'bienvenida', 'sorteos'],
    nameWords: ['Amigo', 'Buddy', 'Club', 'Fiesta', 'Comunidad', 'Halo', 'Star'],
    nameSuffix: 'Hub',
    purpose: {
      es: 'animar la convivencia de tu comunidad',
      en: 'liven up your community',
    },
    taglines: {
      es: ['La buena vibra, en tu servidor', 'Conecta a tu gente', 'Comunidad primero'],
      en: ['Good vibes, your server', 'Connect your people', 'Community first'],
    },
  },
  utilidad: {
    key: 'utilidad',
    label: { es: 'Utilidad', en: 'Utility' },
    emoji: '⚙️',
    palette: { primary: '#0EA5E9', secondary: '#0369A1', accent: '#A78BFA' },
    categories: ['utilidad', 'nivel', 'bienvenida', 'sorteos'],
    nameWords: ['Helper', 'Utils', 'Core', 'Mate', 'Asist', 'Nexo'],
    nameSuffix: 'Bot',
    purpose: {
      es: 'dar a tu servidor las herramientas que siempre necesitas',
      en: 'give your server the tools you always need',
    },
    taglines: {
      es: ['Lo esencial, bien hecho', 'Tu caja de herramientas', 'Simple, rápido, fiable'],
      en: ['The essentials, done right', 'Your toolbox', 'Simple, fast, reliable'],
    },
  },
};

/** Permisos de Discord que requiere cada categoría (para la invitación) */
export const CATEGORY_PERMISSIONS: Record<CategoryKey, string[]> = {
  utilidad: ['ViewChannel', 'SendMessages', 'EmbedLinks', 'ReadMessageHistory'],
  moderacion: ['BanMembers', 'KickMembers', 'ModerateMembers', 'ManageMessages'],
  economia: ['ViewChannel', 'SendMessages', 'EmbedLinks'],
  nivel: ['ViewChannel', 'SendMessages', 'EmbedLinks'],
  sorteos: ['ViewChannel', 'SendMessages', 'EmbedLinks'],
  social: ['ViewChannel', 'SendMessages', 'EmbedLinks'],
  ia: ['ViewChannel', 'SendMessages', 'EmbedLinks'],
  bienvenida: ['ViewChannel', 'SendMessages', 'EmbedLinks'],
};

/** Valores numéricos de PermissionsBitField (discord-api-types v10) */
export const PERMISSION_VALUES: Record<string, bigint> = {
  CreateInstantInvite: 1n,
  KickMembers: 2n,
  BanMembers: 4n,
  Administrator: 8n,
  ManageGuild: 16n,
  ViewChannel: 1024n,
  SendMessages: 2048n,
  ManageMessages: 8192n,
  EmbedLinks: 16384n,
  AttachFiles: 32768n,
  ReadMessageHistory: 65536n,
  ModerateMembers: 1099511627776n,
};

export const ALL_CATEGORIES = CATEGORY_ORDER;

export function isCategoryKey(value: unknown): value is CategoryKey {
  return typeof value === 'string' && (CATEGORY_ORDER as string[]).includes(value);
}

export function isStyleKey(value: unknown): value is StyleKey {
  return typeof value === 'string' && (STYLE_ORDER as string[]).includes(value);
}
