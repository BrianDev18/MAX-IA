'use client';

import { useMemo, useState } from 'react';
import { CopyButton, Icon } from './ui';
import { downloadZip } from '@/lib/download';
import type { BotSpec } from '@/lib/types';

const FILE_ORDER: Record<string, number> = {
  'index.js': 0,
  'deploy-commands.js': 1,
  'utils.js': 2,
  'package.json': 20,
  '.env.example': 21,
  '.gitignore': 22,
  'README.md': 23,
  'LOGO.svg': 24,
};

function rank(path: string): number {
  if (path.startsWith('commands/')) return 10;
  return FILE_ORDER[path] ?? 90;
}

function formatSize(content: string): string {
  const bytes = new TextEncoder().encode(content).length;
  if (bytes < 1024) return `${bytes} B`;
  return `${(bytes / 1024).toFixed(1)} kB`;
}

export default function CodeSection({ spec }: { spec: BotSpec }) {
  const files = useMemo(
    () => Object.keys(spec.files).sort((a, b) => rank(a) - rank(b) || a.localeCompare(b)),
    [spec.files],
  );

  const [active, setActive] = useState(() => (files.includes('index.js') ? 'index.js' : files[0] ?? ''));
  const [zipping, setZipping] = useState(false);

  const current = spec.files[active] ?? '';

  async function handleZip() {
    setZipping(true);
    try {
      await downloadZip(spec);
    } finally {
      setZipping(false);
    }
  }

  return (
    <div>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: 12,
          flexWrap: 'wrap',
          marginBottom: 14,
        }}
      >
        <span className="small muted">
          {files.length} archivos · {spec.stats.lines.toLocaleString()} líneas · {spec.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.zip
        </span>
        <div style={{ display: 'flex', gap: 10 }}>
          <CopyButton text={current} label="Copiar archivo" small />
          <button type="button" className="btn btn-primary btn-sm" onClick={handleZip} disabled={zipping}>
            {zipping ? (
              <>
                <span className="spinner" aria-hidden />
                Preparando…
              </>
            ) : (
              <>
                <Icon name="download" size={14} />
                Descargar proyecto .zip
              </>
            )}
          </button>
        </div>
      </div>

      <div className="code-shell">
        <div className="file-list" role="tablist" aria-label="Archivos del proyecto">
          {files.map((path) => (
            <button
              key={path}
              type="button"
              role="tab"
              aria-selected={path === active}
              className={`file-btn${path === active ? ' active' : ''}`}
              onClick={() => setActive(path)}
            >
              <span>{path}</span>
              <span className="file-size">{formatSize(spec.files[path])}</span>
            </button>
          ))}
        </div>

        <div className="code-pane">
          <div className="code-pane-head">
            <span className="path">{active}</span>
            <span className="small muted">{current.split('\n').length} líneas</span>
          </div>
          <pre className="code" tabIndex={0}>
            {current}
          </pre>
        </div>
      </div>
    </div>
  );
}
