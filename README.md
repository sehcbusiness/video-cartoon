# Video Cartoon (Remotion + Edge TTS)

Proyecto de **Remotion (1080×1920, 30 fps)** para generar videos verticales estilo historias ilustradas en **2D cartoon/vectorial (SVG)** con narración en español mediante **Edge TTS**, subtítulos tipo karaoke y renderizado automático en GitHub Actions (`out/video.mp4`).

## Historia incluida

**La niña que cayó 3.000 metros desde un avión (Juliane Koepcke, 1971)**
- **14 escenas rápidas** (~3–4 s cada una, ~51 s en total).
- Gancho directo en el segundo 0 sin saludos ni introducciones.
- Personajes articulados reutilizables (`CartoonCharacter.tsx`) con contornos negros limpios (`strokeWidth: 4–6`), expresiones, parpadeo natural y animaciones con `interpolate` / `spring`.
- Fondos vectoriales variados con capas de color, profundidad, lluvia, rayos, selva, río, atardecer y montañas.
- Subtítulos tipo karaoke en zona segura superior/media con palabra activa resaltada en recuadro **azul o amarillo**.

## Estructura

```text
├── .github/workflows/render.yml   # Workflow que genera audio, verifica TS y renderiza out/video.mp4
├── scripts/
│   ├── script.json                # Guion, escenas, voz, cámara y etiquetas tipo píldora
│   └── generate_audio.py          # Genera public/audio/narration.mp3 y src/data/timing.json con Edge TTS
├── src/
│   ├── components/
│   │   ├── CartoonBackgrounds.tsx # Cielos, nubes, selva, rayos, lluvia, ondas de río
│   │   ├── CartoonCharacter.tsx   # Personajes 2D SVG articulados y reutilizables
│   │   ├── Scenes.tsx             # 14 escenas ilustradas conectadas por sceneType
│   │   ├── CameraFrame.tsx        # Zoom/paneo suave y transición rápida por escena
│   │   ├── InfoPill.tsx           # Etiquetas tipo píldora con datos/fechas
│   │   └── KaraokeCaptions.tsx    # Subtítulos karaoke con resaltado azul/amarillo
│   ├── data/timing.json           # Tiempos por escena y por palabra (generado automáticamente)
│   ├── StoryVideo.tsx             # Composición principal
│   ├── Root.tsx                   # Registro de CartoonStory (1080x1920 @ 30fps)
│   ├── index.ts                   # Entry point de Remotion
│   └── types.ts                   # Tipos TypeScript
├── remotion.config.ts
├── requirements.txt
└── package.json
```

## Cómo cambiar de historia

1. Edita [`scripts/script.json`](scripts/script.json): cambia `title`, `voice`, `rate` y la lista `scenes` (texto, `badge`, `badgeColor`, `highlightColor`, `camera` y `sceneType`).
2. Si agregas nuevos `sceneType`, añádelos en `src/types.ts` y `src/components/Scenes.tsx`.
3. Haz push a `main` o ejecuta manualmente **Actions → Render Cartoon Video → Run workflow**.
4. Descarga el artifact `cartoon-video-mp4` con `out/video.mp4`.

## Uso local (opcional)

```bash
npm ci
pip install -r requirements.txt
python3 scripts/generate_audio.py
npm run typecheck
npm run render
```

Para recalcular tiempos estimados sin llamar a Edge TTS:

```bash
npm run timing:estimate
```
