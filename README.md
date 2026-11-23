# Nuestro Atlas 🖤
Lista de lugares por visitar para Arnulfo y Dania.

## 1. Supabase
1. Crea un proyecto en supabase.com.
2. En SQL Editor pega y ejecuta `supabase.sql` (crea tablas y 3 lugares de ejemplo).
3. En Project Settings → API copia la **Project URL** y la clave **service_role**.

## 2. Netlify
1. Sube este proyecto a GitHub (repositorio privado `nuestro-atlas`).
2. Netlify → Add new site → Import an existing project → GitHub → elige el repositorio.
3. Build command: vacío (o `echo ok`). Publish directory: `public`. Functions: `netlify/functions` (ya está en `netlify.toml`).

## 3. Variables de entorno (Site configuration → Environment variables)
| Variable | Valor |
|---|---|
| ACCESS_CODE | El código compartido que elijan (ej. una frase que solo ustedes sepan) |
| SUPABASE_URL | Project URL de Supabase |
| SUPABASE_SERVICE_KEY | Clave service_role (solo en Netlify, nunca en el código) |

## 4. Cambiar el código de acceso
Cambia `ACCESS_CODE` en Netlify y haz Deploys → Trigger deploy. Después, cada quien borra el código guardado entrando de nuevo.

## Notas
- Búsqueda de lugares: Nominatim (OpenStreetMap). Recomendaciones: Overpass (OSM), gratis y sin clave.
- Toca "Juntos desde…" en el encabezado para configurar la fecha.
- Instalable como PWA desde el menú del navegador.
