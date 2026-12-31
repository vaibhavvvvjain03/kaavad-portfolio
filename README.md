# Kaavad — A Portfolio That Unfolds

An interactive 3D Rajasthani storytelling shrine portfolio for **Vaibhav Jain** (CSE, AI & Data Engineering; AI & Agentic Engineering).

> *Fire starts the story once. After that, the doors tell it.*

## Status: Phase 0 Complete
- Closed carved red Kaavad shrine (`4 × 3 × 1.5` units) with procedural Rajasthani folk-art textures (original art only)
- Outer-edge hinged wooden doors (`±110°` GSAP swing with heavy wood overshoot and Web Audio clack)
- 4-layer staggered (`80ms`) courtyard paper pop-up (rangoli floor, jharokha arch, peepal tree, brass diya lamp with custom GLSL flame & drifting warm dust)
- Procedural Web Audio synth (`SoundToggle`, muted until first tap)
- Discreet `"Skip the story"` tab and accessible `/skip` recruiter page driven by Zod-validated `content/projects.json` (`DeathClock`, `Legal AI`, `SETU-DISASTER`)
- Mobile portrait-first framing (`dpr` capped at `1.5`, `>=44px` touch targets, `prefers-reduced-motion`, WebGL fallback to `/skip`)
- Optional Sculta-generated watertight shrine model (`assets-src/kaavad.sculta` → `public/models/kaavad.glb`, 276 KB) + local Draco decoders (`public/draco/`)

## Local Development
```bash
npm install
npm run dev
```

## Verification
```bash
npm run typecheck
npm run lint
npm run build
```

## Next Phases
See [`PHASES.md`](./PHASES.md), [`PRD.md`](./PRD.md), and [`MEMORY.md`](./MEMORY.md) for the roadmap:
- **Phase 1**: Match strike intro, flame reveal, thread burn latch, World 1 Courtyard
- **Phase 2**: World 2 Workshop with mini-Kaavads & DeathClock hourglass diorama
- **Phase 3**: World 3 Rooftop kite message, sequential close, secret 5th panel, launch polish
