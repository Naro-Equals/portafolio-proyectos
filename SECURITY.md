# Seguridad — Mundo Neralu

Sitio estático pensado para GitHub Pages: sin servidor, sin base de datos, sin cuentas y sin claves.

## Medidas en el código
- Content-Security-Policy restrictiva en cada página (`default-src 'self'`, sin conexiones salientes, sin objetos incrustados).
- Referrer-Policy `strict-origin-when-cross-origin`.
- Sin `eval` ni `Function`: la calculadora usa un parser propio que solo acepta números y operadores.
- El texto que escribe el visitante se muestra con `textContent`, nunca como HTML, y las entradas tienen longitud máxima.
- Sin librerías ni recursos externos: solo HTML, CSS y JavaScript propios.
- Las contraseñas se generan localmente con `crypto.getRandomValues` y no se envían a ningún servidor.
- Los datos de tareas/notas/tema se guardan solo en el navegador del visitante (`localStorage`).

## Al publicar en GitHub Pages
1. Activa **Enforce HTTPS** en Settings → Pages.
2. Activa en Settings → Code security: **Secret scanning** y **Dependabot alerts**.
3. Protege la rama `main` (Settings → Branches) y activa la verificación en dos pasos de tu cuenta.
4. Nunca subas tokens, contraseñas ni archivos `.env` (ya están en `.gitignore`).

Nota: GitHub Pages no permite configurar encabezados HTTP personalizados, por eso la CSP va en una etiqueta meta de cada página.

## Sello Neralu y canal oficial

Huella de autoría: `MN-PORTAFOLIO-2026-65aa10f9` (en comentarios/metadatos de `index.html`).
Canal oficial único: https://naro-equals.github.io/portafolio-proyectos/ y
https://github.com/Naro-Equals/portafolio-proyectos — cualquier copia en otro
dominio/cuenta es un clon no autorizado; no descargues nada de ahí.
