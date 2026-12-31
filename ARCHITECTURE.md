# Architecture

## Stack
- Next.js (App Router), TypeScript strict, Tailwind
- three, @react-three/fiber, @react-three/drei
- zustand (scene state), GSAP (3D timelines)
- Zod (validate content files)
- Web Audio API (synth sounds until real audio exists)
- Vercel
- Later: custom GLSL shaders, Draco-compressed GLB

## Flow
closed -> opening -> open -> popup   (world changes extend this state machine)

## Folders
app/            page.tsx, skip/page.tsx
components/scene/   Experience.tsx, Kaavad.tsx, Door.tsx, PopUp.tsx, CameraRig.tsx
components/ui/      SkipTab.tsx, SoundToggle.tsx, Hint.tsx
lib/            store.ts, sound.ts, content.ts (Zod schemas)
content/        projects.json
assets-src/     *.sculta scripts, later .blend files
public/models/  *.glb

## Rules of structure
- All text and links come from content/, never hardcoded in scene files. This makes it a template.
- Every model has a code-drawn fallback, so a missing GLB never blocks work.
- Door pivots are set in code (a group at the hinge edge), not trusted from the model file.
