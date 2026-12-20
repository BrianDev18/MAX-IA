# Max-IA ⚡

**Generador de bots de Discord con IA, listo para Vercel.**

Max-IA es una web que convierte tu idea en un bot de Discord **completo y funcional**: identidad
(nombre, logo, descripción), funciones, **código real de discord.js v14** y guía de despliegue.
Exportas el proyecto en `.zip` y lo ejecutas.

> 🔒 **Nota**: Max-IA *no* crea cuentas ni correos automáticamente (viola los Términos de Servicio de
> Discord). La aplicación del bot se crea en tu propia cuenta mediante el
> [Discord Developer Portal oficial](https://discord.com/developers/applications) — un flujo guiado
> dentro de la web, en la pestaña **Credenciales**.

---

## ✨ Qué genera

| Sección | Contenido |
| --- | --- |
| **Identidad** | Nombre, tagline, descripción, logo SVG descargable, paleta de colores y embed de presentación estilo Discord |
| **Funciones** | Hasta 6 categorías: utilidad, moderación, economía, nivel, sorteos, social, IA, bienvenida |
| **Código** | Proyecto completo listo para ejecutar: `index.js`, `commands/*.js`, `deploy-commands.js`, `utils.js`, `package.json`, `.env.example`, `README.md` |
| **Credenciales** | Flujo oficial para obtener tu `BOT_TOKEN` + generador de contraseñas seguras |
| **Deploy** | Checklist del bot (Developer Portal → `.env` → `npm install` → `npm run deploy` → `npm start`) y pasos para Vercel |

### Comandos que puede generar

- **Utilidad**: `/ping` `/info` `/avatar` `/serverinfo` `/userinfo` `/ayuda`
- **Moderación**: `/ban` `/kick` `/timeout` `/purge` `/warn` `/warns`
- **Economía**: `/balance` `/daily` `/work` `/pay`
- **Nivel**: `/rank` `/level` (XP por mensaje)
- **Sorteos**: `/sorteo` con botón de participación
- **Social**: `/8ball` `/abrazo` `/mimo`
- **IA**: `/preguntar` (opcional, requiere `AI_API_KEY`)
- **Bienvenida**: mensaje automático con embed

---

## 🚀 Despliegue en Vercel (la web)

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2FBrianDev18%2FMAX-IA)

O manualmente:

```bash
#1. Sube este repo a GitHub y vercel.com/new → Importa el repo → Deploy
# 2. (Opcional) Variable de entorno para IA avanzada:
#    OPENAI_API_KEY=sk-...
```

En local:

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # build de producción
```

---

## 🤖 Cómo funciona la generación

1. Escribes tu idea y eliges estilo e idioma.
2. La web llama a `POST /api/generate`:
   - Si hay `OPENAI_API_KEY` (variable de entorno en Vercel o tu clave en el formulario), la **IA**
     personaliza nombre, textos, funciones y categorías.
   - Si no hay clave — o si la IA falla — se usa el **motor local**, que siempre funciona.
   - Como red de seguridad, la web ejecuta el mismo motor **en el navegador** si la API no responde.
3. El **código** se genera siempre con plantillas locales verificadas contra la fuente de
   `discord.js@14.28.1` — la IA nunca escribe el código, por eso sale sin errores.
4. Descargas el `.zip` y sigues la checklist de la pestaña **Deploy**.

### Variables de entorno (web)

| Variable | Obligatoria | Descripción |
| --- | --- | --- |
| `OPENAI_API_KEY` | No | API key de OpenAI para IA avanzada en todas las generaciones |

---

## 📁 Estructura

```
app/
  api/generate/route.ts   # Endpoint de generación (IA + fallback local)
  page.tsx                # Interfaz principal
  globals.css             # Diseño
components/               # Formulario, resultados, secciones, código
lib/
  catalog.ts              # Estilos, categorías y definición de comandos
  generator.ts            # Motor local (nombre, textos, logo, embed)
  codegen.ts              # Emisor del proyecto discord.js
  ai.ts                   # Integración OpenAI-compatible
  download.ts             # Zip (JSZip), copiado y secretos
```

## 🧪 Calidad

- `npm run typecheck` y `npm run build` sin errores.
- El código generado se verifica con `node --check` y cargando cada comando con `discord.js` real.
- Sin dependencias externas en tiempo de ejecución de la web (fuentes del sistema, SVG inline).

## 📄 Licencia

MIT — usa Max-IA para lo que quieras, cumpliendo siempre los Términos de Servicio de Discord.
