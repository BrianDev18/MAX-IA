'use client';

import { useState } from 'react';
import EmbedPreview from './EmbedPreview';
import { CodeBlock, CopyButton, Icon, Pill } from './ui';
import { downloadText, generateSecret } from '@/lib/download';
import { logoDataUri } from '@/lib/generator';
import type { BotSpec, CategoryKey, CommandMeta } from '@/lib/types';

/* ============ enlaces dentro de texto ============ */

function Linkified({ text }: { text: string }) {
  const parts = text.split(/(https?:\/\/[^\s]+)/g);
  return (
    <>
      {parts.map((part, i) =>
        /^https?:\/\//.test(part) ? (
          <a key={i} className="link" href={part} target="_blank" rel="noreferrer">
            {part}
          </a>
        ) : (
          <span key={i}>{part}</span>
        ),
      )}
    </>
  );
}

/* ============1 · Identidad ============ */

export function IdentitySection({ spec }: { spec: BotSpec }) {
  const T = (es: string, en: string) => (spec.language === 'es' ? es : en);

  return (
    <div className="identity-grid">
      <div className="card logo-card">
        <img
          className="logo-img"
          src={logoDataUri(spec.logoSvg)}
          alt={`Logo de ${spec.name}`}
          width={170}
          height={170}
        />
        <h3>{spec.name}</h3>
        <p className="tagline">{spec.tagline}</p>
        <span className="style-badge">
          <span aria-hidden>{spec.emoji}</span> {spec.styleLabel}
        </span>

        <div className="palette" aria-label="Paleta de colores">
          {(['primary', 'secondary', 'accent'] as const).map((key) => (
            <Swatch key={key} hex={spec.palette[key]} />
          ))}
        </div>

        <div style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap' }}>
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={() => downloadText('LOGO.svg', spec.logoSvg, 'image/svg+xml;charset=utf-8')}
          >
            <Icon name="download" size={14} />
            Logo .svg
          </button>
          <CopyButton text={spec.name} label={T('Copiar nombre', 'Copy name')} small />
        </div>
      </div>

      <div className="card desc-card">
        <h4>{T('Descripción para tu bot', 'Description for your bot')}</h4>
        <div className="desc-text">{spec.description}</div>
        <div style={{ display: 'flex', gap: 10, marginBottom: 16 }}>
          <CopyButton text={spec.description} label={T('Copiar descripción', 'Copy description')} small />
        </div>

        <h4>{T('Vista previa del embed de presentación', 'Welcome embed preview')}</h4>
        <EmbedPreview embed={spec.embed} botName={spec.name} emoji={spec.emoji} />
      </div>
    </div>
  );
}

function Swatch({ hex }: { hex: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      className="swatch"
      style={{ background: hex, padding: 0 }}
      title={`Copiar ${hex}`}
      onClick={async () => {
        const { copyText } = await import('@/lib/download');
        const ok = await copyText(hex);
        if (ok) {
          setCopied(true);
          setTimeout(() => setCopied(false), 1200);
        }
      }}
    >
      <span>{copied ? '✓' : hex}</span>
    </button>
  );
}

/* ============2 · Funciones ============ */

function groupCommands(commands: CommandMeta[]): { cat: CategoryKey; label: string; items: CommandMeta[] }[] {
  const groups: { cat: CategoryKey; label: string; items: CommandMeta[] }[] = [];
  for (const cmd of commands) {
    const last = groups[groups.length - 1];
    if (last && last.cat === cmd.category) {
      last.items.push(cmd);
    } else {
      groups.push({ cat: cmd.category, label: cmd.categoryLabel, items: [cmd] });
    }
  }
  return groups;
}

export function FunctionsSection({ spec }: { spec: BotSpec }) {
  const T = (es: string, en: string) => (spec.language === 'es' ? es : en);
  const groups = groupCommands(spec.commands);

  return (
    <div>
      <div className="stats-grid">
        <div className="stat-card">
          <div className="num">{spec.stats.commands}</div>
          <div className="lbl">{T('Comandos slash', 'Slash commands')}</div>
        </div>
        <div className="stat-card">
          <div className="num">{spec.stats.categories}</div>
          <div className="lbl">{T('Categorías', 'Categories')}</div>
        </div>
        <div className="stat-card">
          <div className="num">{spec.stats.files}</div>
          <div className="lbl">{T('Archivos generados', 'Generated files')}</div>
        </div>
        <div className="stat-card">
          <div className="num">{spec.stats.lines.toLocaleString()}</div>
          <div className="lbl">{T('Líneas de código', 'Lines of code')}</div>
        </div>
      </div>

      <div className="subhead">
        <Icon name="sparkles" size={16} />
        {T('Qué incluye', "What's included")}
      </div>
      <div className="features-grid">
        {spec.features.map((f) => (
          <div key={f.title} className="feature-card">
            <h4>
              <span aria-hidden>✨</span>
              {f.title}
            </h4>
            <p>{f.description}</p>
          </div>
        ))}
      </div>

      <div className="subhead">
        <Icon name="code" size={16} />
        {T('Comandos generados', 'Generated commands')}
      </div>
      {groups.map((g) => (
        <div key={g.cat} style={{ marginBottom: 16 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
            <span className="cat-chip">{g.label}</span>
            <span className="small muted">
              {g.items.length} {T('comandos', 'commands')}
            </span>
          </div>
          <div className="cmd-list">
            {g.items.map((cmd) => (
              <div key={cmd.name} className="cmd-row">
                <div className="cmd-name">/{cmd.name}</div>
                <div className="cmd-desc">{cmd.description}</div>
                {(cmd.options.length > 0 || cmd.permissions) && (
                  <div className="cmd-meta">
                    {cmd.options.map((o) => (
                      <span key={o.name} className="cmd-opt" title={o.description}>
                        {o.name}
                        {o.required ? '*' : '?'}
                      </span>
                    ))}
                    {cmd.permissions && <span className="cmd-perm">{cmd.permissions}</span>}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      ))}

      <div className="subhead">
        <Icon name="zap" size={16} />
        {T('Eventos del bot', 'Bot events')}
      </div>
      <div className="events-list">
        {spec.events.map((ev) => (
          <div key={ev.name} className="event-pill">
            <b>{ev.name}</b> · {ev.description}
          </div>
        ))}
      </div>
    </div>
  );
}

/* ============4 · Credenciales ============ */

export function CredentialsSection({ spec }: { spec: BotSpec }) {
  const T = (es: string, en: string) => (spec.language === 'es' ? es : en);
  const [secret, setSecret] = useState('');

  const steps = [
    T(
      'Abre el Discord Developer Portal oficial y crea una aplicación: https://discord.com/developers/applications',
      'Open the official Discord Developer Portal and create an application: https://discord.com/developers/applications',
    ),
    T(
      'Pestaña Bot → Copy Token. Es el BOT_TOKEN de tu .env: guárdalo en secreto y nunca lo subas a Git.',
      'Bot tab → Copy Token. That is the BOT_TOKEN for your .env: keep it secret and never commit it.',
    ),
    T(
      'Opcional: en OAuth2 → URL Generator marca los scopes "bot" y "applications.commands" para generar tu enlace de invitación.',
      'Optional: in OAuth2 → URL Generator check the "bot" and "applications.commands" scopes to build your invite link.',
    ),
  ];

  return (
    <div className="stack">
      <div className="card">
        <h3 className="card-title">
          <Icon name="shield" size={17} />
          {T('1 · Obtener tu token (paso oficial)', '1 · Get your token (official flow)')}
        </h3>
        <ol className="step-list">
          {steps.map((s, i) => (
            <li key={i}>
              <Linkified text={s} />
            </li>
          ))}
        </ol>
        <div className="alert alert-warn" style={{ marginBottom: 0 }}>
          <Icon name="alert" size={16} />
          <span>
            {T(
              'Max-IA no crea cuentas ni correos automáticamente: el bot se registra en tu propia aplicación oficial de Discord, respetando sus Términos de Servicio.',
              'Max-IA does not create accounts or emails automatically: the bot is registered under your own official Discord application, complying with their Terms of Service.',
            )}
          </span>
        </div>
      </div>

      <div className="card">
        <h3 className="card-title">
          <Icon name="key" size={17} />
          {T('2 · Archivo .env de tu bot', '2 · Your bot .env file')}
        </h3>
        <CodeBlock code={spec.files['.env.example'] ?? ''} label=".env.example" />
      </div>

      <div className="card">
        <h3 className="card-title">
          <Icon name="key" size={17} />
          {T('3 · Generador de contraseña segura', '3 · Secure password generator')}
        </h3>
        <p className="card-hint">
          {T(
            'Genera un secret fuerte (32 caracteres, criptografía del navegador) para proteger paneles, APIs o claves auxiliares de tu bot. No es un token de Discord.',
            'Generates a strong 32-character secret (browser cryptography) to protect your bot panels, APIs or auxiliary keys. It is not a Discord token.',
          )}
        </p>
        <div style={{ display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => setSecret(generateSecret(32))}>
            <Icon name="zap" size={14} />
            {T('Generar contraseña', 'Generate password')}
          </button>
          {secret && (
            <>
              <div className="secret-box" style={{ flex: 1, minWidth: 240 }}>
                {secret}
              </div>
              <CopyButton text={secret} small />
            </>
          )}
        </div>
      </div>
    </div>
  );
}

/* ============5 · Deploy ============ */

export function DeploySection({ spec }: { spec: BotSpec }) {
  const T = (es: string, en: string) => (spec.language === 'es' ? es : en);

  const vercelSteps = [
    T('Sube este repositorio a GitHub.', 'Push this repository to GitHub.'),
    T(
      'En vercel.com/new → Importa el repositorio → Deploy. Vercel detecta Next.js automáticamente.',
      'On vercel.com/new → Import the repository → Deploy. Vercel detects Next.js automatically.',
    ),
    T(
      'Opcional: añade la variable de entorno OPENAI_API_KEY para IA avanzada en todas las generaciones.',
      'Optional: add the OPENAI_API_KEY environment variable for advanced AI on every generation.',
    ),
    T('En local: npm install y npm run dev.', 'Locally: npm install and npm run dev.'),
  ];

  return (
    <div className="two-col">
      <div className="card">
        <h3 className="card-title">
          <Icon name="rocket" size={17} />
          {T('Tu bot de Discord', 'Your Discord bot')}
        </h3>
        {spec.checklist.map((section) => (
          <div key={section.title} style={{ marginBottom: 16 }}>
            <h4 style={{ margin: '0 0 8px', fontSize: 14.5 }}>{section.title}</h4>
            <ol className="step-list">
              {section.items.map((item, i) => (
                <li key={i}>
                  {item.startsWith('http') ? (
                    <Linkified text={item} />
                  ) : /^(npm|node)/.test(item) ? (
                    <code className="inline-code">{item}</code>
                  ) : (
                    item
                  )}
                </li>
              ))}
            </ol>
          </div>
        ))}

        <h4 style={{ margin: '4px 0 8px', fontSize: 14.5 }}>{T('URL de invitación', 'Invite URL')}</h4>
        <CodeBlock code={spec.inviteUrl} label="OAuth2" />
      </div>

      <div className="card">
        <h3 className="card-title">
          <Icon name="external" size={17} />
          {T('Esta web en Vercel', 'This website on Vercel')}
        </h3>
        <ol className="step-list">
          {vercelSteps.map((s, i) => (
            <li key={i}>
              <Linkified text={s} />
            </li>
          ))}
        </ol>

        <div className="alert alert-info">
          <Icon name="sparkles" size={16} />
          <span>
            {T(
              'La generación funciona sin configurar nada: el motor local siempre está disponible y, si añades OPENAI_API_KEY, se usa la IA automáticamente.',
              'Generation works out of the box: the local engine is always available and, if you add OPENAI_API_KEY, AI is used automatically.',
            )}
          </span>
        </div>

        <div style={{ marginTop: 16 }}>
          <Pill tone="ok">
            <Icon name="check" size={13} />
            {T('Listo para producción', 'Production ready')}
          </Pill>{' '}
          <Pill>
            <Icon name="code" size={13} />
            discord.js v14
          </Pill>{' '}
          <Pill>
            <Icon name="zap" size={13} />
            Node 18+
          </Pill>
        </div>
      </div>
    </div>
  );
}
