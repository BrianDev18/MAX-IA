'use client';

import type { BotEmbed } from '@/lib/types';

/** Vista previa del embed de presentación con estilo Discord */
export default function EmbedPreview({
  embed,
  botName,
  emoji,
}: {
  embed: BotEmbed;
  botName: string;
  emoji: string;
}) {
  return (
    <div className="dmock">
      <div className="dmock-bar" style={{ background: embed.color }} />
      <div className="dmock-body">
        <div className="dmock-app">
          <span className="dmock-avatar">{emoji}</span>
          <span className="dmock-appname">{botName}</span>
          <span className="dmock-bot-tag">BOT</span>
          <span className="dmock-time">hoy a las 12:00</span>
        </div>
        <div className="dmock-title">{embed.title}</div>
        <div className="dmock-desc">{embed.description}</div>
        <div className="dmock-fields">
          {embed.fields.map((f) => (
            <div key={f.name} className={`dmock-field${f.inline ? ' inline' : ''}`}>
              <div className="dmock-field-name">{f.name}</div>
              <div className="dmock-field-value">{f.value}</div>
            </div>
          ))}
        </div>
        <div className="dmock-footer">{embed.footer}</div>
      </div>
    </div>
  );
}
