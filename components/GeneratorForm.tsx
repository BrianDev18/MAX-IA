'use client';

import { Icon } from './ui';
import { STYLES, STYLE_ORDER } from '@/lib/catalog';
import type { Lang, StyleKey } from '@/lib/types';

export interface FormState {
  prompt: string;
  style: StyleKey;
  language: Lang;
  email: string;
  apiKey: string;
}

export default function GeneratorForm({
  value,
  onChange,
  onGenerate,
  loading,
}: {
  value: FormState;
  onChange: (patch: Partial<FormState>) => void;
  onGenerate: () => void;
  loading: boolean;
}) {
  return (
    <div className="card" id="generador">
      <h2 className="card-title">
        <Icon name="sparkles" size={18} />
        Describe tu bot
      </h2>
      <p className="card-hint">
        Cuéntale a Max-IA qué quieres: tema, estilo, funciones… La IA lo convierte en un bot completo con
        código real de discord.js.
      </p>

      <label className="field-label" htmlFor="prompt">
        Tu idea
      </label>
      <textarea
        id="prompt"
        className="textarea"
        placeholder="Ej: un bot de economía para mi servidor de programación, con trabajos diarios, niveles y sorteos…"
        value={value.prompt}
        maxLength={1500}
        onChange={(e) => onChange({ prompt: e.target.value })}
      />

      <span className="field-label">Estilo</span>
      <div className="chips" role="radiogroup" aria-label="Estilo del bot">
        {STYLE_ORDER.map((key) => {
          const st = STYLES[key];
          return (
            <button
              key={key}
              type="button"
              role="radio"
              aria-checked={value.style === key}
              className={`chip${value.style === key ? ' active' : ''}`}
              onClick={() => onChange({ style: key })}
            >
              <span aria-hidden>{st.emoji}</span>
              {st.label[value.language]}
            </button>
          );
        })}
      </div>

      <div className="row" style={{ marginTop: 18 }}>
        <div className="seg-wrap">
          <span className="field-label" style={{ marginTop: 0 }}>
            Idioma
          </span>
          <div className="seg" role="radiogroup" aria-label="Idioma">
            <button
              type="button"
              className={value.language === 'es' ? 'active' : ''}
              onClick={() => onChange({ language: 'es' })}
            >
              Español
            </button>
            <button
              type="button"
              className={value.language === 'en' ? 'active' : ''}
              onClick={() => onChange({ language: 'en' })}
            >
              English
            </button>
          </div>
        </div>
        <div>
          <label className="field-label" htmlFor="email" style={{ marginTop: 0 }}>
            Tu email (opcional, va en el package.json)
          </label>
          <input
            id="email"
            className="input"
            type="email"
            placeholder="tu@email.com"
            maxLength={120}
            value={value.email}
            onChange={(e) => onChange({ email: e.target.value })}
          />
        </div>
      </div>

      <details className="ai-box">
        <summary>⚙️ IA avanzada con tu propia API key (opcional)</summary>
        <p className="small muted" style={{ margin: '0 0 10px' }}>
          Si tienes una API key de OpenAI, pégala aquí para que los textos sean100% personalizados con IA.
          Sin clave, Max-IA usa su motor local (también genera todo el proyecto). La clave viaja solo en esta
          petición y no se guarda.
        </p>
        <input
          className="input"
          type="password"
          autoComplete="off"
          placeholder="sk-... (opcional)"
          value={value.apiKey}
          onChange={(e) => onChange({ apiKey: e.target.value })}
        />
      </details>

      <div className="form-actions">
        <button type="button" className="btn btn-primary" onClick={onGenerate} disabled={loading}>
          {loading ? (
            <>
              <span className="spinner" aria-hidden />
              Generando…
            </>
          ) : (
            <>
              <Icon name="zap" size={17} />
              Generar mi bot
            </>
          )}
        </button>
        <span className="small muted">
          Se genera: nombre · logo · descripción · funciones · código completo · guía de deploy
        </span>
      </div>
    </div>
  );
}
