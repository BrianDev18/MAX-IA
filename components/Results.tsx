'use client';

import { useState } from 'react';
import CodeSection from './CodeSection';
import {
  CredentialsSection,
  DeploySection,
  FunctionsSection,
  IdentitySection,
} from './sections';
import { Icon, Pill } from './ui';
import { downloadZip } from '@/lib/download';
import { logoDataUri } from '@/lib/generator';
import type { BotSpec } from '@/lib/types';

type TabId = 'identidad' | 'funciones' | 'codigo' | 'credenciales' | 'deploy';

const TABS: { id: TabId; label: string; icon: 'palette' | 'zap' | 'code' | 'shield' | 'rocket' }[] = [
  { id: 'identidad', label: 'Identidad', icon: 'palette' },
  { id: 'funciones', label: 'Funciones', icon: 'zap' },
  { id: 'codigo', label: 'Código', icon: 'code' },
  { id: 'credenciales', label: 'Credenciales', icon: 'shield' },
  { id: 'deploy', label: 'Deploy', icon: 'rocket' },
];

export default function Results({ spec }: { spec: BotSpec }) {
  const [tab, setTab] = useState<TabId>('identidad');
  const [zipping, setZipping] = useState(false);

  async function handleZip() {
    setZipping(true);
    try {
      await downloadZip(spec);
    } finally {
      setZipping(false);
    }
  }

  return (
    <section className="results" id="resultados" aria-live="polite">
      <div className="results-head">
        <img className="results-logo" src={logoDataUri(spec.logoSvg)} alt={`Logo de ${spec.name}`} />
        <div className="results-id">
          <h2>
            {spec.emoji} {spec.name}
          </h2>
          <p>{spec.tagline}</p>
        </div>
        <div className="results-stats">
          <span className="stat-pill">
            <b>{spec.stats.commands}</b> comandos
          </span>
          <span className="stat-pill">
            <b>{spec.stats.files}</b> archivos
          </span>
          <span className={`stat-pill${spec.aiUsed ? ' ai' : ''}`}>
            {spec.aiUsed ? '✨ IA generada' : '⚙️ Motor local'}
          </span>
        </div>
        <button type="button" className="btn btn-primary btn-sm" onClick={handleZip} disabled={zipping}>
          {zipping ? (
            <>
              <span className="spinner" aria-hidden />
              …
            </>
          ) : (
            <>
              <Icon name="download" size={14} />
              .zip
            </>
          )}
        </button>
      </div>

      <div className="tabs" role="tablist" aria-label="Secciones del resultado">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={tab === t.id}
            className={`tab${tab === t.id ? ' active' : ''}`}
            onClick={() => setTab(t.id)}
          >
            <Icon name={t.icon} size={15} />
            {t.label}
          </button>
        ))}
      </div>

      <div className="panel" role="tabpanel">
        {tab === 'identidad' && <IdentitySection spec={spec} />}
        {tab === 'funciones' && <FunctionsSection spec={spec} />}
        {tab === 'codigo' && <CodeSection spec={spec} />}
        {tab === 'credenciales' && <CredentialsSection spec={spec} />}
        {tab === 'deploy' && <DeploySection spec={spec} />}
      </div>

      <div style={{ display: 'flex', gap: 8, marginTop: 18, flexWrap: 'wrap' }}>
        <Pill>
          <Icon name="check" size={13} />
          discord.js {spec.files['package.json']?.includes('14.28') ? '14.28' : 'v14'}
        </Pill>
        <Pill>
          <Icon name="zap" size={13} />
          {spec.stats.categories} categorías
        </Pill>
        <Pill tone={spec.aiUsed ? 'ok' : 'default'}>{spec.aiUsed ? 'Texto con IA' : 'Motor local sin API'}</Pill>
      </div>
    </section>
  );
}
