# Production Brief: The Tin Cans That Saved 80,000 Men (v4 Method)

## 0. Standing instructions
| # | Instruction | Done? | Where it shows |
|---|---|---|---|
| 1 | Objects as close as possible to the originals | [x] | `src/driprifle.tsx`, `src/world.tsx` |
| 2 | Inspiration taken from the web (real references) | [x] | Section 2 below (AWM & archival photos) |
| 3 | Built with Python + three.js, time taken (still-review rounds) | [x] | `tools/mix.py`, `colab_render.sh` preview sheet |
| 4 | Detailed object renders | [x] | Multi-part SMLE rifle, 2 tins, twine, trigger, sandbags |
| 5 | Sky, trees and relevant objects properly rendered | [x] | SkyDome shader, stars, Aegean sea, ships, trenches |
| 6 | Additional details in the background | [x] | Barbed wire, craters, Ottoman ridge, transport ships |
| 7 | Depth of field, always | [x] | `LightPost` with `fd` + `ap` on every camera key |
| 8 | Proper textures on every object | [x] | Roughness/metalness PBR + `draw.ts` 2x character ink |

## 1. Basics
- **Topic:** Lance Corporal William Scurry's Gallipoli Drip Rifle (December 1915 evacuation)
- **Story type / length:** Type A (Ridiculed Genius) · 78.8 s (2,364 frames @ 30 fps)
- **Era, place, season:** December 1915, Anzac Cove / Gallipoli Peninsula, winter
- **Voice:** ElevenLabs (`Mahendran J - News Bulletin Anchor`, Malayalam)
- **Output file:** `Gallipoli_DripRifle_Mahendran_v1.mp4`

## 2. Hero objects: reference research
| Object | References looked at | Real size | Parts to model | Materials & textures | Period details | Changed for story |
|---|---|---|---|---|---|---|
| Lee-Enfield SMLE Mk III Drip Rifle | Australian War Memorial (AWM) drip rifle exhibit & 1930s Scurry replica photos | ~1.13 m rifle; 10 cm × 12.5 cm bully-beef tins | Wooden stock & fore-end, brass buttplate, steel barrel, bolt, 10-rd magazine, trigger guard, pivoting trigger, 2 corrugated ration tins, twine, water droplet | Oiled walnut (`rough 0.55`), blued steel (`metal 0.82`), brass (`metal 0.88`), rusted tin (`rough 0.68, metal 0.55`), twine | Pinhole in top tin, lower tin tied directly to trigger | None |
| ANZAC Trench & Dugout | AWM & Alexander Turnbull Library Dec 1915 Gallipoli photos | ~1.65 m deep trench, 1.5 m wide | Chalky clay walls, timber duckboards, 3-row sandbag parapets, corrugated iron dugout, map table, lantern, ration crates | Chalky earth (`rough 0.92`), burlap sandbags (`rough 0.88`), weathered timber (`rough 0.82`), corrugated iron | Narrow steep ridges, winter mud duckboards | Simplified scatter count for fast WebGL |
| Evacuation Ships | AWM Anzac Cove Dec 1915 beachhead photos | ~9.5 m scaled distant hulls | Hull, superstructure, funnel, warm cabin lights | Dark hull steel, warm emissive lights | Night blackout with minimal dim portholes | Placed closer for 9:16 readability |

## 3. Shot list & Light plan
| Shot | Time | Camera start → end | `fd` | `ap` | Visible light source | Set-up | Rim |
|---|---|---|---|---|---|---|---|
| 1 | 0.0–7.1s | Orbit close-up on drip rifle & tins | 1.35 → 0.85 | 12–14 | Gallipoli sun | Day | 0 |
| 2 | 7.1–13.0s | Crane up over ANZAC trench to Ottoman ridge | 12 → 38 | 8–9 | Gallipoli sun | Day | 0 |
| 3 | 13.0–20.8s | Dugout interior push-in on General & map | 1.75 → 1.0 | 13–16 | Hanging warm lantern | Lamp-lit | 2.6 |
| 4 | 20.8–28.8s | Trench medium on Scurry collecting tins | 1.35 → 1.45 | 12–14 | Low dusk sun | Dusk | 0.6 |
| 5 | 28.8–34.3s | Trench two-shot on laughing mates | 1.9 → 1.4 | 14–16 | Low dusk sun | Dusk | 0.6 |
| 6 | 34.3–39.1s | Midnight dispatch order push-in (Turn) | 1.5 → 0.9 | 14–16 | Trench lantern + moon | Night | 1.4 |
| 7 | 39.1–45.2s | Moonlit evacuation down to ships | 11 → 32 | 8–9 | Moon + ship lights | Night | 1.4 |
| 8 | 45.2–51.9s | Empty trench, rule-of-three muzzle flashes | 2.3 → 5.0 | 8–10 | Moon + muzzle flashes | Night | 2.6 |
| 9 | 51.9–57.2s | Ottoman trench counter-fire | 2.1 → 1.5 | 13–14 | Moon + muzzle flashes | Night | 2.6 |
| 10 | 57.2–73.2s | Macro drip mechanism + slow-mo drop + shot | 0.86 → 0.52 → 0.98 | 13–16 | Moon + final muzzle flash | Night | 2.6 |
| 11 | 73.2–78.9s | Dawn pull-back from lone rifle to ships | 2.0 → 24.0 | 8–10 | Rising dawn sun | Dawn | 0.6 |
