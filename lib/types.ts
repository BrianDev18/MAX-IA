export type Lang = 'es' | 'en';

export type StyleKey = 'gaming' | 'moderacion' | 'economia' | 'ia' | 'social' | 'utilidad';

export type CategoryKey =
  | 'utilidad'
  | 'moderacion'
  | 'economia'
  | 'nivel'
  | 'sorteos'
  | 'social'
  | 'ia'
  | 'bienvenida';

export interface Palette {
  primary: string;
  secondary: string;
  accent: string;
}

export interface OptionMeta {
  name: string;
  description: string;
  type: string;
  required: boolean;
}

export interface CommandMeta {
  name: string;
  description: string;
  category: CategoryKey;
  categoryLabel: string;
  options: OptionMeta[];
  permissions?: string;
}

export interface Feature {
  title: string;
  description: string;
}

export interface EventMeta {
  name: string;
  description: string;
}

export interface EmbedField {
  name: string;
  value: string;
  inline?: boolean;
}

export interface BotEmbed {
  title: string;
  description: string;
  fields: EmbedField[];
  footer: string;
  color: string;
}

export interface ChecklistSection {
  title: string;
  items: string[];
}

export interface BotSpec {
  name: string;
  tagline: string;
  description: string;
  emoji: string;
  style: StyleKey;
  styleLabel: string;
  language: Lang;
  palette: Palette;
  email: string;
  features: Feature[];
  commands: CommandMeta[];
  events: EventMeta[];
  logoSvg: string;
  embed: BotEmbed;
  files: Record<string, string>;
  inviteUrl: string;
  checklist: ChecklistSection[];
  stats: {
    commands: number;
    files: number;
    categories: number;
    lines: number;
  };
  aiUsed: boolean;
}

export interface Identity {
  name: string;
  tagline: string;
  description: string;
  features: Feature[];
  categories: CategoryKey[];
}

export interface BuildInput extends Identity {
  style: StyleKey;
  language: Lang;
  email?: string;
  aiUsed?: boolean;
}
