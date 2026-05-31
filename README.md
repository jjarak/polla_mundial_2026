# Quiniela Mundial 2026 ⚽

App de pronósticos del Mundial 2026: ordena los 12 grupos, elige los 8 mejores
terceros y completa todo el cuadro de eliminación hasta coronar al campeón.
El progreso se guarda solo en el navegador (`localStorage`).

Hecho con **Vite + React**. Se despliega en Vercel sin configuración extra.

---

## Requisitos
- Node.js 18 o superior (`node -v` para comprobar)

## Probar en local
```bash
npm install
npm run dev
```
Abre la URL que muestra la terminal (normalmente http://localhost:5173).

---

## Desplegar en Vercel

Tienes dos caminos. El **Camino A (CLI)** es el más rápido para esta app.

### Camino A — CLI de Vercel
```bash
npm install                 # instala dependencias (solo la 1ª vez)
npm install -g vercel       # instala la CLI de Vercel
vercel login                # inicia sesión con ignaciojk@gmail.com
vercel                      # primer deploy (preview) — acepta las opciones por defecto
vercel --prod               # publica en producción
```
Cuando `vercel` pregunte la configuración, los valores por defecto sirven:
- Framework preset: **Vite** (lo detecta solo)
- Build command: `npm run build`
- Output directory: `dist`

Al terminar te da la URL pública (algo como `https://quiniela-mundial-2026.vercel.app`).

### Camino B — GitHub + panel de Vercel
1. Sube esta carpeta a un repositorio de GitHub.
2. Entra en https://vercel.com con tu cuenta (ignaciojk@gmail.com).
3. **Add New → Project → Import** el repositorio.
4. Deja la detección automática (Vite) y pulsa **Deploy**.

Ventaja del Camino B: cada `git push` vuelve a desplegar automáticamente.

---

## Estructura
```
index.html            punto de entrada
vite.config.js        configuración de Vite
package.json          dependencias y scripts
src/
  main.jsx            monta la app de React
  App.jsx             toda la lógica del juego (grupos, terceros, cuadro)
```

## Notas
- Los datos viven en `localStorage` del navegador de cada usuario; no hay backend.
- El reparto de los 8 mejores terceros respeta las franjas oficiales de la FIFA;
  cuando una combinación admite varias soluciones válidas, se elige una de ellas.
