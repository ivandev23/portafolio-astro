# Portafolio en Astro + TypeScript

Requiere Node 22.12 o superior.

```bash
npm install
npm run dev      # http://localhost:4321
npm run build    # genera dist/
npm run check    # revisa los tipos
```

Para GitHub Pages en `/Portafolio`: `BASE_PATH=/Portafolio npm run build`.

## Dónde editar

- Proyectos del Slider3D: `src/data/projects.ts` (la imagen es `public/img/<id>.webp`)
- Textos ES/EN: `src/data/i18n.ts`
- Tecnologías: `src/data/tech.ts`
- Colores y estilos: `src/styles/global.css`
