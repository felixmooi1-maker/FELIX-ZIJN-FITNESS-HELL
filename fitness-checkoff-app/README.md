# Fitness check-off app (PWA)

## Installeren (lokaal)
1) Installeer Node.js (LTS)
2) Open een terminal in deze map

```bash
npm install
npm run dev
```

## PWA testen
- In Chrome op je computer: open de app
- In DevTools > Application > Service Workers zie je de SW
- PWA installeren kan pas goed via **https** (of localhost)

## Live zetten (zodat je hem op je telefoon als PWA installeert)
Je moet de app hosten op een https-url.

Build:
```bash
npm run build
```

De output staat in `dist/`.
Die map kun je uploaden naar een host (bijv. Netlify/Vercel/Cloudflare Pages).


## Nieuw (v2)
- Cartoon-plaatje per oefening (machine/dumbbell)
- Historie: afgeronde trainingen opslaan (Start training + Opslaan)
