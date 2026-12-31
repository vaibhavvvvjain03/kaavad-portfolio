# Phase 0: one box that feels good to open

## Scene
Portrait phone. Dark room, closed red box, hint "Tap the latch".
Tap latch -> doors swing outward 110 degrees -> camera moves in -> a small courtyard
(floor, arch, tree, lamp as flat layered cut-outs) rises from inside.
Drag to look around (limited). Tap the back arrow to close.

## Tasks
1. Scaffold Next.js + TypeScript + Tailwind + R3F in this repo. Deploy an empty page to Vercel.
2. store.ts state machine: closed, opening, open, popup.
3. Kaavad.tsx and Door.tsx using code geometry. Box 4 x 3 x 1.5 units, hinges on outer edges.
4. GSAP door timeline and CameraRig.
5. PopUp.tsx: 4 flat layers rotating up, staggered.
6. sound.ts: synth latch click and wooden clack; SoundToggle.
7. SkipTab and /skip page from content/projects.json.
8. Optional model: try Sculta (below). Keep the code box if it fails.
9. Test on the phone, fix, record result in MEMORY.md.

## Sculta (optional)
Run in the terminal, no MCP needed:
    npx -y sculta-3d spec
Read the spec, write assets-src/kaavad.sculta with named parts body, door_left,
door_right, latch, small bevels, then:
    npx -y sculta-3d eval --strict --out public/models/kaavad.glb --render preview.png assets-src/kaavad.sculta
Show me preview.png. Timebox: 2 attempts.

## Done when
- [ ] Live Vercel URL opens on my phone
- [ ] Latch, doors, pop-up and close all work by touch
- [ ] Smooth on the phone, no console errors
- [ ] Sound only after a tap
- [ ] Skip page works
