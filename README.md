# Motor de Videos Verticales 2D — Casos Reales (Remotion + Edge TTS + SFX)

Motor 100% automático para producir videos verticales **1080×1920 @ 30 fps** estilo documental noir-comic en **2D SVG** con narración continua en español (**Edge TTS**), efectos de sonido procedurales (**sin música de fondo**) y renderizado en **GitHub Actions**, listo para operarse desde un **Samsung A17**.

## Historia base incluida

**El robo de Lufthansa (JFK, 1978)**
- **20 escenas dinámicas** (~105–120 s de duración estimada con `es-MX-JorgeNeural` a `+12%`).
- **Gancho brutal** en los primeros 3 segundos (`04:00 AM · $6,000,000 robados`).
- **Narración continua en un solo párrafo**: sin pausas robóticas entre escenas, con recorte exacto de silencios extremos (`0.03s` al inicio y `0.25s` al final) y `WordBoundary` ajustado al milisegundo.
- **Solo voz + SFX automáticos (sin `bg.mp3`)**: 18 efectos limpios generados con `ffmpeg` (`whoosh`, `impact`, `alarm`, `tick`, `riser`, `glass`, `footsteps`, `success`, `phone_ring`, `cash`, `lock`, `car`, `siren`, `heartbeat`, `paper`, `door`, `pop`, `clock_chime`) con volumen balanceado para que la voz siempre destaque.
- **Subtítulos centrados** con palabra activa resaltada en recuadro de alto contraste.
- **Cierre en bucle perfecto**: el final (`loop_bridge`) vuelve visual y narrativamente a la escena inicial (`airport_clock`) a las `03:00 → 04:00 AM`.

## Flujo automático desde celular (Samsung A17)

1. Abre la app de **GitHub** → repositorio `sehcbusiness/video-cartoon`.
2. Para **probar otra velocidad o voz** sin editar código:
   - Ve a **Actions → Render Cartoon Video → Run workflow**.
   - `voice`: por defecto `es-MX-JorgeNeural`.
   - `rate`: por defecto `+12%` (puedes probar `+13%` o `+14%`).
3. Para **cambiar de historia**:
   - Edita `scripts/script.json` y haz commit a `main`.
   - El workflow corre solo: `generate_audio.py` → `generate_sfx.py` → `typecheck` → render de Remotion → artifact `cartoon-video-mp4`.
4. Descarga **`cartoon-video-mp4`** desde la ejecución en Actions para obtener `out/video.mp4`.

## Estructura del motor

```text
├── .github/workflows/render.yml   # Pipeline automático (workflow_dispatch + push a main)
├── scripts/
│   ├── script.json                # Guion largo (Lufthansa 1978), escenas, cámara y SFX
│   ├── generate_audio.py          # Voz continua Edge TTS + trim ffmpeg + WordBoundary
│   └── generate_sfx.py            # Librería procedural de 18 SFX con ffmpeg (sin música)
├── src/
│   ├── components/
│   │   ├── CartoonBackgrounds.tsx # Aeropuerto, ciudad, blueprint, reloj, teléfono, billetes
│   │   ├── CartoonCharacter.tsx   # Personajes articulados noir (Burke, DeSimone, topo, guardia, enmascarado, agente FBI)
│   │   ├── Scenes.tsx             # 20 escenas ilustradas reutilizables + puente en bucle
│   │   ├── CameraFrame.tsx        # Zoom/paneo continuo, sacudidas y cortes fluidos
│   │   ├── InfoPill.tsx           # Capítulo + píldora de fecha/dato clave
│   │   └── KaraokeCaptions.tsx    # Subtítulos centrados con palabra resaltada
│   ├── data/timing.json           # Tiempos estimados / sincronizados por palabra y SFX
│   ├── StoryVideo.tsx             # Composición principal (solo voz + SFX, sin bg music)
│   ├── Root.tsx                   # Registro CartoonStory (1080x1920 @ 30fps)
│   ├── index.ts                   # Entry point
│   └── types.ts                   # Tipos TypeScript
├── remotion.config.ts
├── requirements.txt
└── package.json
```

## Verificación rápida sin renderizar video

```bash
python3 -m py_compile scripts/generate_audio.py scripts/generate_sfx.py
python3 scripts/generate_audio.py --estimate-only
npm run typecheck
```
