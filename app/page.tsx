'use client';

import { useState } from 'react';
import GeneratorForm, { type FormState } from '@/components/GeneratorForm';
import Results from '@/components/Results';
import { Icon } from '@/components/ui';
import { generateLocal } from '@/lib/generator';
import { buildProject } from '@/lib/codegen';
import type { BotSpec } from '@/lib/types';

export default function Home() {
  const [form, setForm] = useState<FormState>({
    prompt: '',
    style: 'gaming',
    language: 'es',
    email: '',
    apiKey: '',
  });
  const [spec, setSpec] = useState<BotSpec | null>(null);
  const [genId, setGenId] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  function patchForm(patch: Partial<FormState>) {
    setForm((prev) => ({ ...prev, ...patch }));
  }

  async function handleGenerate() {
    if (loading) return;
    setLoading(true);
    setError(null);
    setNotice(null);

    let generated: BotSpec | null = null;
    let usedAi = false;
    let localNotice: string | null = null;

    try {
      const res = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: form.prompt,
          style: form.style,
          language: form.language,
          email: form.email,
          apiKey: form.apiKey,
        }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = (await res.json()) as { spec?: BotSpec; aiUsed?: boolean };
      if (!data.spec || !data.spec.files || Object.keys(data.spec.files).length === 0) {
        throw new Error('Respuesta inválida');
      }
      generated = data.spec;
      usedAi = Boolean(data.aiUsed);
    } catch {
      // Fallback local: el mismo motor, ejecutado en el navegador. La web nunca falla.
      try {
        const identity = generateLocal(form.prompt, form.style, form.language);
        generated = buildProject({
          ...identity,
          style: form.style,
          language: form.language,
          email: form.email,
          aiUsed: false,
        });
        usedAi = false;
        localNotice =
          'La API no respondió a tiempo; se usó el motor local. El resultado sigue siendo completo y funcional.';
      } catch {
        generated = null;
      }
    }

    if (generated) {
      setSpec(generated);
      setGenId((n) => n + 1);
      setNotice(usedAi ? null : localNotice);
      window.setTimeout(() => {
        document.getElementById('resultados')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 60);
    } else {
      setError('No se pudo generar el bot. Revisa tu conexión e inténtalo de nuevo.');
    }

    setLoading(false);
  }

  return (
    <>
      <header className="site-header">
        <div className="wrap header-inner">
          <a className="brand" href="#top">
            <span className="brand-mark">M</span>
            <span className="brand-name">Max-IA</span>
            <span className="badge">v1.0</span>
          </a>
          <nav className="header-nav">
            <a href="#generador">Generar</a>
            <a href="https://github.com/BrianDev18/MAX-IA" target="_blank" rel="noreferrer">
              GitHub ↗
            </a>
          </nav>
        </div>
      </header>

      <main id="top">
        <section className="hero">
          <div className="hero-badge">
            <Icon name="zap" size={14} />
            Generador de bots para Discord
          </div>
          <h1>
            Crea tu bot de Discord <span className="grad">con IA</span>,
            <br />
            listo para usar
          </h1>
          <p className="hero-sub">
            Max-IA genera la <strong>identidad</strong> (nombre, logo, descripción), las{' '}
            <strong>funciones</strong> y el <strong>código completo</strong> de tu bot en segundos.
            Exporta el proyecto en .zip y despliégalo donde quieras.
          </p>

          <div className="hero-grid">
            <div className="hero-card">
              <span className="hc-icon">🎨</span>
              <h3>Identidad completa</h3>
              <p>Nombre, logo en SVG, paleta de colores, descripción y embed de presentación.</p>
            </div>
            <div className="hero-card">
              <span className="hc-icon">💻</span>
              <h3>Código real y probado</h3>
              <p>Proyecto discord.js v14 con comandos, eventos, .env y README. Sin errores.</p>
            </div>
            <div className="hero-card">
              <span className="hc-icon">🚀</span>
              <h3>Listo para Vercel</h3>
              <p>Esta web es100% compatible con Vercel: importa el repo y pulsa Deploy.</p>
            </div>
          </div>
        </section>

        <section className="section wrap">
          <GeneratorForm
            value={form}
            onChange={patchForm}
            onGenerate={handleGenerate}
            loading={loading}
          />

          {error && (
            <div className="alert alert-error" role="alert">
              <Icon name="alert" size={16} />
              <span>{error}</span>
            </div>
          )}
          {notice && (
            <div className="alert alert-info" role="status">
              <Icon name="sparkles" size={16} />
              <span>{notice}</span>
            </div>
          )}

          {spec && <Results key={genId} spec={spec} />}
        </section>
      </main>

      <footer className="site-footer">
        <div className="wrap footer-inner">
          <p>
            <strong>Max-IA</strong> — generador de bots de Discord · Hecho para Vercel ·{' '}
            <a className="link" href="https://github.com/BrianDev18/MAX-IA" target="_blank" rel="noreferrer">
              Código en GitHub
            </a>
          </p>
          <p className="muted small">
            Max-IA no crea cuentas ni correos automáticamente: la aplicación del bot se crea en el Discord
            Developer Portal oficial (cuenta propia), cumpliendo los Términos de Servicio de Discord.
          </p>
        </div>
      </footer>
    </>
  );
}
