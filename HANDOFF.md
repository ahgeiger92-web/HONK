# HONK: A Goose's Life — handoff for Claude Code

**What this is:** a browser game: *Untitled Goose Game* × *Grand Theft Auto* × *The Sims*. You play a goose who causes chaos in Westhaven, steals cars, robs banks and gets sent to animal prison. It also has to sleep, eat, do laundry and pay HOA fines.
**Tone (protect this):** absurd, deadpan, a little ridiculous. The goose can pull off extraordinary human feats, like crack a bank or drift a cop car, but it fails at simple mundane things because it has no thumbs. Copy is written dry and matter-of-fact: "You are tired. You are a goose. You are also very tired."

This document hands off two engineering tasks, plus a backlog:
- **Task A: physics.** Ragdolls on collisions, cars that break apart and leave pieces behind, and more physical weight in general.
- **Task B: visual fidelity and resolution.**
- **Backlog:** Sims-style life features.

Sections 1–3 explain the codebase, and they are not optional. The game is one ~6,100-line strict-mode script (split into 31 source files that share one scope) with conventions you need to know before touching it. **§12 onwards covers everything added since the original handoff**; the task sections (4, 5) are history now.

---

## 1. Project layout & how to run

```
game/                 ← the shipped game (this is what gets published)
  index.html          ← HUD, menus, CSS, loading screen, dialog panel (~280 lines)
  src/                ← THE GAME'S SOURCE: 31 files, 00-core.js … 30-health.js (see §2 for the map). Edit these.
  game.js             ← BUILD OUTPUT, but committed (the page loads it): src/*.js joined in name order. ~6,100 lines, ~1 MB
  humans-model.js     ← window.HUMANS_GLB: the Blender-built cast (see §9)
  goose-model.js      ← window.GOOSE_GLB = base64 of the rigged low-poly goose (.glb), parsed with GLTFLoader.parse
  sounds/             ← 40 mp3s + manifest.json (keys → files). WebAudio synth is the fallback
tools/
  build-game.py       ← joins game/src/*.js into game/game.js (--check: fail if game.js is stale)
dev/
  build-dev.py        ← runs tools/build-game.py, then makes dev/game.dev.js = game.js + a test hook (window.__honk) and dev/index.html with local vendor scripts
  hook.js             ← the one-line hook that exposes internals to tests
  vendor/             ← three.min.js (r128) + GLTFLoader.js (r128) for offline testing
tests/                ← Playwright simulations (headless Chrome). Each one drives the game via __honk.step(n, dt)
reference/feature-modules/ ← READ-ONLY. The later features were written as these modules and spliced into game.js.
                        They are already inside game.js. Useful for reading one system in isolation. Do not ship them.
```

**Run:** serve `game/` from any static server (`npx serve game`) and open it. The game loads Three.js r128 and GLTFLoader from CDNs (cdnjs and jsdelivr).

**Build:** `python3 tools/build-game.py` after editing anything in `game/src/` (or just `python3 dev/build-dev.py`, which does it first). Commit `game/game.js` along with the sources.

**Test:** `npm i -D playwright && npx playwright install chromium`, then `python3 dev/build-dev.py`, then `node tests/sim13.mjs` (and the other `tests/*.mjs` files). Run them from the repo root.
- Tests call `__honk.step(frames, 1/30)` to advance the simulation synchronously and print state.
- `setTimeout`-based transitions (loading screens, fades, enter/exit interior) **don't run during a synchronous step**. Tests call the `*Now` variants instead (`enterPrisonNow`, `enterInteriorNow`).
- Headless SwiftShader renders at about 2 fps. That's fine for logic checks; use a real GPU for feel and performance work.
- `tests/top.mjs` renders a top-down orthographic map, and `tests/street.mjs` takes street-level screenshots. Both are very useful for checking layout changes.

**Saves:** `localStorage['honk-save']` (the `SAVE` object) and `localStorage['honk-settings']` (the `S` object). If you rename fields, migrate them.

**Publishing:** the user publishes `game/` as a hosted page on Claude.ai, so keep it static. CDN scripts are fine, and so are ES modules with an import map. `.glb` is not a servable file type there, which is why the goose is base64-encoded in a `.js` file. Keep binary assets as base64 `.js` or move to formats the host serves.

---

## 2. Architecture map (game/src → game.js)

Everything lives in one IIFE with `'use strict'`: `00-core.js` opens it and `30-health.js` closes it. The source files are **not** ES modules; they are slices of one script, concatenated in name order, and every top-level name is visible everywhere. Order matters: the script runs top to bottom, so world building happens at load and later files can use earlier ones (but see the TDZ note in §3).

| File | What's in it |
|---|---|
| `00-core` | IIFE opener, helpers, settings & save, renderer, textures, materials & mesh helpers, instancing, lighting & sky |
| `01-world` | world layout (`POND`, `LAKE`, `GPOND`, `WATERS`, `TRAIL`, `PLX`, `inPond`), road network (`RSEG`, `EDGE_*`, `hillH`), houses, fences/hedges/trees |
| `02-buildings` | office, market, tavern/church/HOA, construction site, the greater-Westhaven districts, forests & world edge walls |
| `03-pools-vehicles` | backyard pools & garages, `makeCar`, bikes, parked vehicles |
| `04-objects` | `addObj`, `objMesh`, the ~70 object kinds |
| `05-people` | `makeHuman`, `addNPC`/`addCast`, `LINES`, the townies, friends |
| `06-goose` | the goose, GLB model, Blender cast loader, goose clothes |
| `07-fx-audio-ui` | ambient birds, particles, audio, UI helpers (`toast`, `showDlg`) |
| `08-state-input` | `G`, missions, input, rebindable keys |
| `09-actions-npc-brain` | goose actions, `npcUpdate`, dog, object physics |
| `10-town-systems` | schedules, meetings, trees falling, hydrants, fire, burning cars |
| `11-responders-driving` | `RESP` (police/feds/ambulance/fire), `navAI`/`moveAI`, helicopter, stealing & driving |
| `12-physics-damage` | Rapier, debris, glass shards, car damage, ragdolls |
| `13-goose-update` | `collide`, knocking things over, `gooseUpdate`, traffic cop, ducks |
| `14-camera-hud-map` | camera, aiming, time of day & speed, HUD, minimap/big map, waypoints, tab panel, settings |
| `15-loop-nav-traffic` | main loop, `NAV`, graph traffic, cows, `farCull`, critters |
| `16-prison` | the prison map, its cast and schedules, jail fighting, town brawling |
| `17-update` | the big `update()`, bread pickups, nest, clothing shop |
| `18-interiors-realestate` | `interior()`, `buildRoom`, `furn`, real estate |
| `19-wildlife-quests` | crew & quest-giver animals (`WILD`), `QUESTS`, `qev`, lawyer, glue ticks |
| `20-life` | outfits/`VIBE`, needs, NESTIA magazine, mail, pigeons, laundry, jobs, gym/spa, gas, license, Life tab |
| `21-crime-bank` | pickpocketing, phone, robbery, the bank |
| `22-lots-minigames-biz` | car lots & garage, minigames, chop shop/deliveries/fight club |
| `23-main-street` | strip mall shops, tavern, casino, mod shop, food carts and their owners' quests |
| `24-dialogue` | dialogue bible pass 1: `CHAT`, `MEET`, `npcChat`, crew reactions, Biscuit on the crew |
| `25-north` | pass 4: lake, trail, garden center, community center (`COMM`), mall (`MALLI`, `WENDELL`), classroom (`CLASS`) |
| `26-side-quests` | pass 2: `SQ` (45 bible side quests), `qSpawn`, `qTarget`, `sqTick`, `sqHonk` |
| `27-story` | pass 3: `STO`/`STEPS`, Celestine, the Port Regal gala (`GALA`), credits |
| `28-alarms-registers` | fire alarm pull stations (`PULLS`, Sal's lines), Burger Barn & Gas-N-Go registers |
| `29-prompts-tick` | `townPrompt`, interaction glue, the per-frame ticks |
| `30-health` | `HP`, GOOSED screen, IIFE close |

To add a system, put it in its own new file between two existing ones (e.g. `26b-something.js`; name order is build order), or append to the file it belongs with. Hooks into existing systems are one-line calls placed in the existing tick/prompt/honk functions (grep for `placesTick(` or `sqHonk(` to see the pattern).

A rough outline by area:

| Area | Key names |
|---|---|
| Utilities | `V()` (Vector3), `M(hex,opts)` (cached MeshStandardMaterial), `col()` (sRGB→linear), `box/cyl/sph/cone/mesh(...)` primitive helpers (signature is roughly `box(w,h,d,mat,x,y,z,parent,castShadow)`), `ctex()` canvas textures, `signTex()` |
| Settings and save | `S` (settings: `hi`, `shadow`, `sens`, `dist`, `vol`), `SAVE`, `persist()` |
| Renderer | three r128 `WebGLRenderer` (antialias, PCFSoft shadows, ACES tone mapping, sRGB output). Pixel ratio is capped at 2 when `S.hi`. The sun is a `DirectionalLight` with a 4096 shadow map (hi) that **follows the goose** (shadow camera about ±42 m). Fog runs 80–300 m, and the sky sphere follows the camera |
| Textures | `TX.{grass,asphalt,concrete,brick,siding,roof,office,feather,…}`: procedural canvas textures, mostly 512². This is the first easy fidelity win |
| Static world | `house()`, `bldg()`, `strip()` ground planes, `tree()`/`ctree()` (instanced through `inst()` → `buildInst()`), `bench()`, and `mergeStatic(group)`, which bakes static districts into one mesh per material. Invisible `proxy()` boxes are camera-occlusion blockers |
| Collision | `CL`: an array of axis-aligned boxes `{x0,x1,z0,z1,h,noStand?}` made by `addCol()`. `collide(p,r,y)` pushes a circle out of boxes; `colTop()`; `surfaceY(x,z,y)` returns the highest standable surface; `PLAT` holds extra standable rectangles; `inPond()`. **No physics engine. Everything is kinematic.** |
| Roads and traffic | The ring road around the pond, plus the greater-Westhaven grid in `RSEG`/`RRECT`. `LANES` are rounded-rectangle paths, sampled with `pathAt()`. `cars[]` is traffic, `PARKED[]` is parked vehicles, and `ALLCARS()` returns everything. `NAV` is a road graph with Dijkstra, used by `navAI()` and `moveAI()` for emergency vehicles |
| Vehicles | `makeCar(type,hex)` builds a `THREE.Group` out of boxes (body, cabin, glass, bumpers, lights, wheels in `c.wheels[{m,lx,lz}]`). Two-wheelers come from `makeBike()`. Fields: `L, W, roofY, sp, hd, vel, yawV, dmg, fuel, flat[], two` |
| Driving | `driveUpdate(dt)`: arcade model with a world-space `c.vel`, forward/lateral decomposition, grip and handbrake drift (`driftFx` adds skid marks, smoke and screech), collision via `collide()` and circle-vs-circle against other cars, crash damage feeding `ignite()`, and NPC knockdowns (`knockNPC`) |
| People | `makeHuman(look)` builds the rig (root → hips → knees → ankles `legs[i].foot`; root → `chest` → arms, and `chest` → `neck` → head; `legs[0]`/`arms[0]` are the person's RIGHT); `animHuman(h,dt,mode,speed,t)` is procedural animation (walk/idle/slip/reach/point…). NPCs come from `addNPC(id,name,role,look,route,opts)` with `n.state` (route/react/flee/chase/hurt/…), schedules (`scheduleCheck`), and `npcUpdate()`. `walk(n,tx,tz,speed,dt)` is the shared steering-plus-collision helper |
| Animals | `critter(spec)` builds a procedural quadruped or bird, merged into about 10 meshes with `mergeKids()`; species live in `SPEC`. Town wildlife is `WILD[]` (`wildActor`, `wildUpdate`). The original friends `FRIENDS=[SHELDON,ROCCO,DUNCAN]` have their own meshes |
| The goose | The `goose` object (pos, h, speed, vy, air, sit, swim, holding, …). `gooseUpdate(dt)` is a kinematic character controller with flap, glide, mantle-up-ledges and swim. Visuals: `GZ` (procedural fallback with accessory anchors) and `GLB` (rigged model, AnimationMixer, accessories reparented to bone anchors) |
| Objects | `OBJS[]` via `addObj(kind,name,x,y,z,owner,flags)` and `objMesh(kind)`. About 70 kinds. `objUpdate()` handles toy physics (vel, bounce, tip-over). Throwing is `throwHeld()` |
| Systems | Menace (`chaos(pts,text,pos)`, 9 `LEVELS`); emergency response (`RESP`, police/feds/ambulance/fire, `HELI`); fire (`FIRES`, `ignite`, particles); missions (`MISSIONS`, `complete()`); wardrobe (`WARD`, `EQ(id)`, `applyLook()`); side quests (`QUESTS`, `qev(type,data)`, `qProgress`); economy (`SAVE.bread` for animals, `SAVE.cash` for humans: `addCash`/`spendCash` with "we don't accept bread"); life sim (`LF` needs, `BUFF`, outfit read `VIBE`, laundry, mail, jobs, `lifeUpdate`); interiors (`INT`, `enterInterior`); prison (`PR`, `prisonUpdate`); the dialog system `showDlg(title,text,[[label,fn],…])` (pauses the sim; number keys pick options) |
| Separate spaces | **The town** lives within ±176 m around the origin. **The prison map** is at x≈+1000. **Building interiors** are at x≈−1000 (one room every 70 m along z). They're real geometry far away, reached by teleport behind a fade or loading screen. `collide()` only clamps to town bounds when `|x|<500` |
| Main loop | `frame()` runs `update(dt)` (dt is clamped to 0.05), then `timeUpdate`, then `camUpdate` (spring arm with raycast against `blockers`), then render. `update()` branches on `G.prison`. `farCull()` puts distant cars, NPCs and props on render layer 1 so they're skipped |

**Performance today** (busy town spot): about 1,100–1,500 draw calls and about 370k triangles; the simulation step costs about 4–12 ms in SwiftShader. Draw calls are the bottleneck. Lots of small unmerged meshes: every car, human and accessory is 10–40 meshes.

**How the code grew:** features were added through Python patch scripts that string-replace unique anchors in `game.js`. That's why some lines run past 2,000 characters. The split into `game/src/` is purely mechanical (byte-identical output), so you can now edit a file directly; reformatting the long lines is safe but makes diffs noisy, so do it one file at a time if at all.

---

## 3. Conventions & gotchas

- **Strict mode, one scope.** Names are global within the IIFE, and collisions are easy, so grep before adding a name. Several systems reference each other by name at runtime, not at load: `EQ`, `chaos`, `qev`, `INSIDE`, `LF`, `VIBE`.
- `const` temporal dead zone: anything called during world building can't touch a `const` defined later in the file. Examples are `applyLook()` and `EQ()`, which run at init. That's why `lifeLook()` only uses `SAVE`/`GZ`.
- **Units:** meters and seconds. +y is up, and the goose's heading `h` is measured so forward = `(sin h, cos h)`. In-game time `G.time` is in hours (1 game hour ≈ 2 real minutes; ≈ 20 s in prison; much faster while sleeping).
- Visual copy and jokes live in strings throughout. **Keep the tone** in any new UI text.
- `G.cut` gates input during fades. `G.dlg` and `G.loading` pause `update()`.
- Colliders are **axis-aligned only**. Rotated objects get a bounding box. The goose and people are circles against boxes.
- Toy physics for objects (`objUpdate`) and the kinematic goose are deliberately cheap. Don't replace them wholesale (see Task A scope).

---

## 4. Task A: physics (ragdolls, breakable cars, weight)

### Goals the user stated
1. **Ragdoll physics on collisions.** People hit by cars, explosions, the goose wiping out on a motorcycle.
2. **Cars break apart and leave pieces behind**: bumpers, doors, hoods, wheels, glass. A wreck should look wrecked.
3. Generally "a little realism": weight, momentum, things that tumble.

### Recommended approach
Add a real physics engine **only for dynamic, short-lived things**. Keep the existing kinematic controllers for the goose, NPC locomotion and traffic. Those are tuned, cheap and tied into a dozen systems.

- **Engine: Rapier** (`@dimforge/rapier3d-compat`, WASM, loads from a CDN as an ES module). It has good joints for ragdolls, CCD for fast cars and stays fast with hundreds of bodies. A lighter option is `cannon-es`. Avoid Ammo (heavy).
- **World static geometry:** generate fixed cuboid colliders from `CL` (they're already AABBs with height `h`). Add the ground plane, then curbs and pond walls as needed. Remember that `CL` changes at runtime: trees fall (`c.h=-1`), fences get cut, doors and vault doors open. Either rebuild the affected colliders or keep a handle on each `CL` entry (`c.rb`).
- **Fixed timestep** of 60 Hz with an accumulator inside `update()`. Render interpolation is optional.
- **Only simulate near the camera.** The prison and interiors are 1,000 m away, so use separate sleeping islands or simply disable bodies when `G.prison` or `INSIDE` is set.

### A1. Breakable cars
- Refactor `makeCar()` to return **named parts**: `c.parts = {hood, trunk, bumperF, bumperR, doorL, doorR, wheels[4], glass[], mirrors[]}`, each a mesh (or small group) with a local transform and its own `hp`.
- On impact, `driveUpdate` already computes `hit`, impact speed and `c.dmg`. Change that so:
  - impact direction plus speed damages the nearest parts;
  - a part that hits `hp ≤ 0` is **detached**: reparent it to the scene at its world transform, give it a dynamic rigid body (cuboid from its bounding box) and apply an impulse along the impact normal plus random spin.
  - Glass spawns shard particles, or small cubes with no collision against each other.
  - Wheels become cylinders that roll away. Losing one sets `c.flat[i]` (the handling penalty already exists).
- **Deformation (cheap version):** scale or rotate the body box slightly toward the impact point, or swap in a pre-dented variant. Vertex dents work too if you move to real car meshes later.
- **Wrecks:** `c.dmg` past a threshold already ignites the car (`ignite(…,'car')`), and burnt cars already get a charred material. Leave burnt shells as obstacles.
- **Debris budget:** cap active pieces (for example 150). Put bodies to sleep, then after about 45 s convert them to static meshes with no body. Fade them out after a few minutes, or when the player is more than 120 m away. Debris should persist in-session; that's the "leave pieces behind" part. Merge settled debris into a static batch occasionally so draw calls don't climb.
- **Car-vs-car:** today it's circle overlap pushing positions. With Rapier you can give the *player car* a dynamic body (raycast vehicle controller, or a box body with custom tire forces that reuse the existing grip and drift numbers) and leave traffic kinematic. The tuned feel is in `driveUpdate`: `max`, `acc`, `grip`, `steerR`, and the drift logic in `driftFx`. Preserve the feel; it was tuned for drifting.

### A2. Ragdolls
- `makeHuman()` is a hierarchy of groups: root → hips → legs (thigh/shin) / torso → arms (upper/lower) / head. Build a ragdoll template matching it: about 10 capsules or boxes joined with spherical joints (shoulders, hips) and revolute joints (knees, elbows), plus joint limits.
- **When to ragdoll** (all of these exist as events today):
  - `knockNPC(n,dx,dz,speed,car)` when a car hits a person; today it switches to a fake `'hurt'` state that lies flat with dizzy stars.
  - Fire and explosion pushes in `fireUpdate`.
  - `wipeout()` when the goose is thrown from a two-wheeler.
  - Thrown heavy objects hitting people (`throwHeld` / `objUpdate`).
  - Optionally a mega-honk shockwave (`doHonk` power 4).
- **Flow:** freeze the animated pose → create bodies matching each bone's world transform → apply the impulse at the hit point → let it settle → when velocities are near zero for 1 s, **blend back to the existing hurt or get-up pose**. Keep the current hurt and ambulance logic (`HURT` set, paramedics treat them, `n.treated`). Only the visual body changes. Cartoon rule: no gore, add the dizzy stars after settling.
- **Critters and the goose:** critters are merged meshes (`mergeKids`), so give them 1–3 bodies (body plus head). The goose GLB has bones (`GLB.bones`), so a simple 5-body ragdoll (body, neck, head, two wings) for wipeouts would be very funny.

### A3. "Weight" everywhere else (optional, high fun per line of code)
- Hand `OBJS` thrown or knocked items to Rapier while they're airborne, then back to the toy system once they're at rest. Trash cans, the TV you steal, gold bars.
- Traffic cars you ram (`o.pos -=` push in `driveUpdate`) could become dynamic for 2–3 s, then snap back to their lane.
- Camera: a bit of spring follow plus a shake impulse scaled by impact (`G.shake` exists).

### Acceptance checks
- Ramming a parked car at 20 m/s detaches at least a bumper, the pieces tumble and rest on the road, and they're still there 30 s later.
- Hitting an NPC at 10+ m/s ragdolls them, they settle, an ambulance arrives (existing), and they get up afterwards.
- Motorcycle wipeout ragdolls the goose, which then recovers into the normal controller.
- Frame time stays steady with 150 debris bodies on a mid-range GPU. Physics should take no more than about 3 ms per frame.
- Existing tests in `tests/` still pass (sim8 driving, sim9 police/fire, sim11 bikes, sim13 life, sim14 money).

---

## 5. Task B: resolution & visual fidelity

### What's in place
- Pixel ratio is capped at 2 when `S.hi`.
- Shadow map is 4096 (hi), anisotropic filtering is on, and there's ACES tone mapping and sRGB output.
- Procedural 512² textures.
- Static districts are merged; trees are instanced.
- Distance culling via render layers (`farCull`).

### Recommended plan, in order
1. **Split the monolith first.** Move to ES modules with Vite, keeping the static build output. Suggested split: `core/` (renderer, input, save), `world/` (town, roads, districts, interiors, prison), `actors/` (goose, humans, critters, NPC AI), `vehicles/`, `systems/` (menace, response, fire, quests, economy, life, prison logic), `ui/`. Keep `game.js` working until parity. The `reference/feature-modules/*.js` files show natural seams.
2. **Upgrade Three.js r128 → current (r16x/r17x).** Breaking changes you'll hit:
   - `renderer.outputEncoding = sRGBEncoding` → `renderer.outputColorSpace = SRGBColorSpace`.
   - `texture.encoding = sRGBEncoding` → `texture.colorSpace = SRGBColorSpace` (used in `ctex`).
   - Lighting units changed: `physicallyCorrectLights` / `useLegacyLights` were removed. Expect to rescale every light intensity (sun 2.2, hemisphere, point lights) and the exposure.
   - `GLTFLoader` now comes from `three/addons/loaders/GLTFLoader.js`.
   - The global `THREE` UMD build is gone, so use imports (that's step 1).
   - `InstancedMesh`, `BufferGeometry` and `toNonIndexed` are fine.
3. **Post-processing** (pmndrs `postprocessing`): SMAA or TAA, ambient occlusion (N8AO; it matters a lot for the box-built houses), mild bloom for emissive windows, sirens and fire, and optionally AgX tone mapping. Gate it behind a Quality setting.
4. **Shadows:** cascaded shadow maps (`three/addons/csm`) instead of the single goose-following frustum. Sharper near, visible far.
5. **Environment lighting:** `PMREMGenerator` + `RoomEnvironment` or a sky HDR for reflections on cars, glass and the pond.
6. **Textures:** regenerate the `TX` set at 1024–2048 with mipmaps, or replace them with tiling PBR sets (albedo, normal, roughness) for asphalt, brick, siding, grass and concrete. Add normal maps to roads and buildings.
7. **Draw calls:** instance identical meshes (cars by type, humans by body part, lamp posts, fence posts), or merge per actor with skinned meshes. Target under 600 draw calls in town.
8. **Dynamic resolution:** measure frame time and scale the pixel ratio between 1.0 and 2.0 to hold 60 fps.
9. **Settings menu:** Low / High / Ultra, covering pixel ratio, shadow cascades, AO, bloom, texture size and debris cap. `S.hi` exists; extend it.
10. **Longer term:** swap the box-built humans and cars for low-poly GLB models with skeletons, which also makes ragdolls cleaner. The goose already proves the GLB pipeline works (base64 in a `.js` file, `GLTFLoader.parse`, accessories reparented to bone anchors).

---

## 6. Backlog: more "Sims" life

The user wants the game to feel like a mashup with The Sims. Many small, everyday things done by a goose who can't quite manage them. What's already built:
- Needs: hunger, sleep, hygiene, mood.
- Outfits change how people treat you.
- Laundry (badly), mail and bills, jury duty and taxes.
- A job at Burger Barn, plus the gym, spa and therapy.
- Gas, the car wash, dinner parties, and the NESTIA catalog.
- Pigeon bench, morning routine, phone, pickpocketing, robberies and the bank.

Next ideas, in priority order:
1. **Nest interior / build mode:** place catalog furniture on a grid around the nest, with Sims-style rotate and move.
2. **Social meters with the crew** (friendship levels unlock crew abilities). Rocco opens things, Gloria spreads rumors that change NPC attention, Bev builds.
3. **Hobbies with skill levels:** painting (abstract, bad), cooking (everything becomes bread), gardening (eats the plants), guitar (honks).
4. **Bathroom humor done tastefully:** tiny bathtub, rubber duck you feel weird about.
5. **Grocery shopping** with a cart you can't push (no thumbs; you ride in it instead).
6. **Weather and seasons:** rain makes everyone slip; snow lets you build a snow-goose.
7. **Relationships with townspeople** (rivalry/friendship meters per NPC: `n.annoy` and `n.met` exist).
8. **Aging and a calendar of events:** HOA meetings, the farmers market, the Westhaven Regatta (story tie-in).
9. ~~**The main story**~~: done in dialogue pass 3 (§12). Port Regal is a sign east of town plus the gala interior, not a second map.

---

## 7. Known issues

- Animal Control (Chad, `DALE`) sometimes switches to a "catching" state while the goose is still in his stolen truck, instead of leaving (sim8 shows it).
- Interiors have no per-lamp light sources; they're lit by a raised hemisphere light while inside.
- Some HUD panels get crowded at small window sizes.
- `farCull` uses render layers, which also exclude far objects from shadows (intended).
- Responder vehicles can wedge on houses. They reverse when stuck and bail out on foot after repeated stuck events, which is by design but looks odd. (Before 5fc00fb the stuck check never fired at all: `stuckT` started undefined and `undefined<=0` is false.)
- Prison inmates walk through each other (there's no actor-vs-actor separation).
- The headless tests are timing-sensitive under load. Run them one at a time if you see `page.click` timeouts.

---

## 8. Done in the second pass (physics, aiming, models)

All of this lives in `game/game.js`. Tests: `tests/sim15.mjs` (cars/debris), `sim16.mjs` (ragdolls), `sim17.mjs` (aiming).

**Rapier** (`PHYS`). Loads in the background with `import()` from jsdelivr (`@dimforge/rapier3d-compat@0.21.0/dist/rapier.mjs`, ~4.3 MB with the WASM inlined). The dev build points `window.RAPIER_URL` at `dev/vendor/rapier.mjs`. If it fails (offline, or a CSP that blocks WASM), debris uses a small built-in integrator and people fall back to the old fake "hurt" knockdown. Nothing waits on it.
- `physUpdate(dt)` runs a 60 Hz fixed step from `update()`, and does nothing in prison or interiors.
- Static colliders are synced from `CL` every 0.3 s. Each entry keeps its handle in `c._pc`, so trees falling and doors opening just work.
- Moving cars near the goose, and the goose itself, are kinematic pushers. Car boxes start 0.3 m up so cars roll over flat debris.

**Breakable cars.** `makeCar()` returns `c.parts` and `c.body`.
- Parts have a kind: `panel` (real mesh: bumpers, mirrors, grille, tailgate), `virt` (hood, trunk and doors are painted onto the body and only become meshes when they come off, leaving a dark hole), `wheel`, `glass` or `light`.
- `carDamage(c, worldX, worldZ, amount≈impactSpeed, vx, vz)` damages parts near the impact, crumples body vertices (`dentBody`), and calls `partOff` at 0 hp.
- `carBlow` is used for fires; `carRepair` is used by the car wash and for traffic that has been out of sight for 150 s.
- Lost wheels set `c.lostW[i]` and stay flat.
- Debris: `DEBRIS` (cap 150 on High, 90 on Low; bodies capped at 90/50). Settled pieces get merged into `DBATCH` batches. Glass and light shards come from one 320-instance ring buffer (`SHARD`).
- Driving into a parked car now damages that car too (`carAt`).

**Ragdolls** (`RAGS`, `ragdollNPC`, `blastNPC`).
- Each person is 10 bodies driving the existing `makeHuman` joint groups (bone order in `ragBones`). Hips, shoulders and neck are ball joints; knees and elbows are hinges with limits set via `joint.setLimits` (setting them on the `JointData` does nothing).
- They're visual only. `n.state==='hurt'`, `HURT`, the paramedics and `n.treated` are unchanged. When the bodies settle, the person blends into the old lying pose (`ragBlendStep`).
- Triggers: `knockNPC` (cars), car fires within 4 m, thrown objects with mass ≥ 1.2 at more than 5 m/s, and mega-honks within 3 m. Kids and animals never ragdoll.
- The goose is one tumbling body during `wipeout()` (`goose.rag`). `gooseUpdate` and `gooseAnim` hand over to `gooseRagUpdate` and `gooseRagAnim`, and the goose stands back up after 1.6–4.5 s.

**Aiming** (`AIM`, `aimActive`, `aimUpdate`).
- Hold right mouse for an over-the-shoulder camera (FOV 55→41). The goose turns with the mouse. The crosshair point comes from marching the camera's centre ray through `CL`, people and the ground.
- Holding something, the launch angle is solved numerically with the same integration as `objUpdate` (frisbee rules included), and the arc and landing ring are previewed. Aimed throws are 1.6× stronger.
- The crosshair goes red when the arc or ray hits a person, and dims when out of range. Click or X throws.

**Models.**
- `makeHuman`: lathe torso, rounded shoes, mitten hands with thumbs, faces with eyes, brows, ears and a mouth. Plain-coloured meshes on each joint group are merged into one vertex-coloured mesh (`humanMerge`, `HUMAN_VC`), so a person is about 13 draw calls. Pivots are unchanged.
- Cars: `roundBox` bodies and cabins, wheel arches and underside merged into one `deco` mesh.
- Houses: trim and detail go into a `dg` subgroup that is merged per material (`mergeKids`) for the unmerged houses.
- Ornament kit (`00b-ornament.js`, before 01-world so `house()` can use it): cached `lathe`, `turnedPost`, `railing`, `moulding` with `PROF` profiles, `dentils`, `bracket`, `roundedBox`, `framedWindow` (flat/cornice/pediment/arch/keystone heads, shutters, window boxes), `panelDoor`, striped `awning`, `lantern`, lamp-post geometry, and `mergeDeep(grp)` which merges nested meshes by material. Houses pick a style (colonial / victorian / craftsman / cottage) by hash; shops get storefronts, cornices and awnings.
- Interiors (`18-interiors-realestate.js`): `wallpaperTex` (stripe/damask/floral), `plankTex` floors, `dressRoom` adds baseboard, crown, chair rail and raised-panel wainscot (homes), door casing, pendant shades and framed art (`roomArtTex`). `furn()` pieces are lathe/extrude shapes with turned `leg()`s. While `INSIDE`, the hemisphere light is set to a warm, even 1.25 in `14-camera-hud-map.js`.
- Set dressing (`29j-set-dressing.js`) runs once after every interior exists. `sdScan(I)` rasterises the room's own geometry into a 0.25 m grid of 0.25 m height bands (people, loose objects and the doorway are blocked out), so dressing only goes where nothing is. A theme per room (`SDMAP` → `SDT`) picks: a floor finish (concrete, checker, carpet), a feature wall (brick, wood slats, stone, bamboo, paneling, paint), the ceiling (beams, ducts, and edison / lantern / drum / linear / chandelier / string lights, all kept above the camera's 2.85 m cap), hung pieces (`SDWALL`: gallery walls, posters, tattoo flash, neon, menus, whiteboards, masks…), standing pieces (`SDFLOOR`: plants, sideboards, bookcases, booths, barrels, arcade cabinets…), floor groups (`SDGRP`: lounge, reading corner, cafe table, desk rows, gondolas, pool table…) and clutter (`SDCL`) for every flat surface. It also sets `I.amb`, the room's hemisphere tint. The result is merged by material into `I.sdg`, which goes straight into the scene: `mergeStatic` detaches `I.bg` once it has merged it, so anything added to `I.bg` afterwards never renders. It also records `I.seats` (chairs, booths, sofas, kid desks; world coords + yaw) and `I.spots` (places to stand and look: shelves, display cases, pictures, pool table).
- Seeding: `00-core.js` swaps `Math.random` for a seeded generator (`seededRand`) for the whole build, and `30-health.js` hands the real one (`TRUE_RANDOM`) back once the town exists, so the town and every room come out the same on every load. `furn()` and `sdDress()` also seed per room (`withSeed(key,fn)`), so adding something to one room doesn't reshuffle the others. Anything built later during play (patrons) uses `withSeed` too.
- Patrons (`29k-patrons.js`): business rooms get a crowd (`PATN` per theme; homes get none), built the first time you walk in and shown only while you're inside. They sit on `I.seats`, browse `I.spots`, queue in front of the owner/clerk, wander between spots and mutter theme lines (`PATLINE`). Strays (raccoon, squirrel, possum, pigeon) wander in every 35–80 s; the nearest patron gets up and shoos them out. Honk in a store and someone shoos the goose toward the door (`DET.honk`, 9 s cooldown). State is `PTRN` (`PAT` is Pat the pickleball coach). Who's in a room is set on entry by `patArrange`: the residents whose day put them there (`TWN`, below), topped up with anonymous out-of-towners from the room's pool to how busy that kind of place is at this hour (`PATBUSY`, `patBusy`). Resident patrons share the resident's `n.pos` (so `farCull` sees them in the room), walk out the door when their next block starts (`patResLeave` → state `leave`), and walk in when they arrive while you're there (`patResArrive`).
- The living town, stage 1 (`29l-town-life.js`): 40 residents (the `CROWD` from 29i plus 20 more, `n.res=true`, `n.sched=null`). Each `TWN` record has a full name (households share a surname), a house (`home.door/front`, a street name from `TWN_STREET` and a number), an archetype (worker, retiree, kid, night owl) and a job place. `twnPlan(r)` builds the day from a seed of resident + day (weekends differ): home, work, lunch, back to work, an errand or a stroll, maybe an evening out, home. Places are `TWNP`: every business interior plus three doors with no room (the office, the market, the hardware store); `twnOpenAt` respects opening hours, and a place closing on someone sends them home. `twnGo` starts a block: out of the door they were behind, then a sidewalk route (`twnPath`: Dijkstra over `NAV`, corners only, offset 4.6 m onto the sidewalk) ending in an `'in'` waypoint, or a stroll loop (`TWN_STROLL`). Anyone the goose can't see (inside, in prison, or 80 m away from both ends) just arrives. Standing next to a resident shows who they are on the prompt line (`twnPrompt`, lowest priority in the chain in 14).
- The living town, stage 2 (`29m-town-memory.js`): builds on the existing relationship score (`SAVE.rel`, `relAdd`, `TIERS`, chat/gift/favor in 29). `SAVE.mem[id]={bad,good}` holds the worst and best thing you've done to someone, in their words ("took my sunglasses", "gave me a cake"), set by wrappers around `knockNPC`, `soakNPC`, `startChase` (retrieve = you stole from them), `giftNPC`, `chatNPC`, `robHeat` (everyone who works there) and `DET.peckNPC`. The wrappers reassign the function bindings, so every caller goes through them. On the street, residents act on their tier when the goose comes within 7 m: enemies confront you with what you did and sometimes chase, the wary cross away, friends greet you, close friends give bread once a day (`SAVE.twnGift`). Indoors, `twnRoomEnter` (called from `patEnter`) has the worst-disposed resident throw you out if they're an enemy (or wary and working there); T talks to resident patrons (`talkNPC` wrapper). Robbing a biz on camera bars its door for two days (`SAVE.barred`, `bizDoor` wrapper) unless you slide $40 under it. `twnOpinion` adds the tier and the reason to the prompt line.
- The living town, stage 3 (`29n-town-gossip.js`): a new bad or good memory on a resident becomes a rumor (`SAVE.rum`: text in third person via `twnThird`, sign, weight from `RUMW`, who knows it). Residents in the same place (`r.at`, or the same house at night) pass rumors on every few seconds (the tavern almost always); at 8:30 pm the big ones (weight 8+) go by phone to `r.pals` (household, coworkers, two seeded friends), but only from people who heard in person. Hearing moves the score by a third of the weight (never below -45 on hearsay alone) and sets `mem.heard`, which strangers bring up on the street and patrons whisper in rooms. Consequences, all through a `twnPlan` wrapper: the place a bad thing happened (`mem.badAt`) is avoided for two days; run someone over or knock them flat and they stay home sick the next day; rob a store while a resident is on shift and they may be fired the next morning (`SAVE.twnFire` → `SAVE.twnJob[i]='none'`, retiree routine plus City Hall), and the place hires someone between jobs (or a retiree) the day after (`SAVE.twnHire`). Every one of those goes in `SAVE.twnNews`, posted to the feed and printed in the next day's Gazette under TOWN NOTES (`gazette` wrapper). Honking at people indoors gives them a small memory too.
- Trees: a lumpy `GEO.canopy`, 3 blobs per tree.
- Textures: `ctex` draws at 2× on High (same pattern scale). `applyNormalMaps()` derives normal maps from texture brightness for brick, siding, roof, asphalt, concrete, tile and grass.
- Net: about 1,430 draw calls (same as before), about 600k triangles in view (was 370k).

**Known gaps.**
- Traffic is still kinematic when rammed.
- Ragdolls don't push debris (separate collision group).
- Frisbees landing on wall tops then slide off (old `objUpdate` behaviour), so wall-top aims are approximate.
- Some textures are cloned from `TX.*`; normal maps are matched by image, so they still apply.

## 9. Character models from Blender

`blender/honk_characters.py` builds and rigs the main cast. `tools/pack_humans.py` packs the `.glb` files into `game/humans-model.js`, and `applyHumanModel()` in `game.js` swaps the procedural body for the model, binding it to the existing rig groups. Animation, ragdolls and props are unchanged. See `blender/README.md`. To test the script headless, `pip install bpy` (5.x needs Python 3.13); `bpy.app.background` runs the export-only path.

## 10. Third pass (player's list)

| Feature | Where in game.js | Notes |
|---|---|---|
| Rebindable keys | `KEYACT`, `KEYB`, `kTrans`, `keyAssign`, `keysUI` | `kTrans` is a capture listener that re-dispatches keys under their default code, so the rest of the game still checks `KeyQ` etc. Stored in `localStorage['honk-keys']`. `relabel()` rewrites `<span class="kbd">` hints in toasts and prompts. Digits, Esc and arrows are fixed. |
| Magazine | `MAG`, `MAGART`, `MAGPAGES`, `magazineOpen`, `magBuy` | Replaces the catalog dialog (`catalogDlgOld` kept). Buying goes through `buyFurn`. |
| Bag weight, bread | `bagMass`, `bagMul`, `bagRattle`, `breadEat`, `BREADMEAL` | 40 slots (60 with backpack), 5 kg per-item limit. Weight scales goose speed and sprint drain; metal items clank on each step. |
| Witnesses | `witnesses(pos)`, `WITNESSK` in `chaos` | Unseen crimes count ×0.07; robbery floors lowered. |
| Calm town | `post()` gate, `watchR`, notice/hail/Gary/camera cooldowns | Goose talk only at level ≥ 3. |
| Waypoints, sharper map | `WP`, `wpSet`, `wpRoute`, `wpUpdate`, `MAPK=4` | Click the big map (M) to set, right-click or K to clear; mission and quest tabs have waypoint buttons. |
| Footsteps | `STEP`, `stepUpdate`, `stepSound` | Fires on GLB foot-bone landings (lift/land hysteresis); `STEP.n` counts steps. |
| Exploding cars | `carFuse`, `carExplode`, `explUpdate`, `EXPL` | 7–12 s fuse; speed burns it up to ~3× faster; `carDamage` on a burning car cuts it (≥20 damage = now). Chain ignition of cars within 4.5 m. |

`tests/sim18.mjs` covers all of these.

## 11. Fourth pass (player's list)

| Feature | Where in game.js | Notes |
|---|---|---|
| One wallet in jail | `enterPrisonNow` | `G.prison.bread` is a getter/setter on `SAVE.bread`. Tank takes up to 12, not everything. |
| Jail bag | `jailBagRender`, `JAILITEM` | I opens the jail bag in prison: only things bought inside (`P.inv`). Town bag and clothes stay at intake; `P.inv` is dropped on release. |
| Health, GOOSED | `HP`, `hurtGoose`, `goosed`, `hpRespawn`, `hpUpdate` | Fire 8 per touch, traffic 10+2.2×speed, crashes above 11 m/s, explosions, prison fights. Regenerates after 6 s; food heals. At 0: GOOSED screen, respawn at the nest, 10% vet bill (3–60 bread), police called off. In prison: back to your cell. |
| Traffic | `TR`, `trafPlace`, `trafMove`, `trafControl`, `trafLights` | Town cars drive the `NAV` graph with a random turn at each junction (`c.tr.path`). Old lane cars (`c.lane`) are only the armored truck now. 18 junctions: lights at 4-ways and near the centre, stop signs elsewhere. 25 s light cycle. Deadlocked cars ghost through each other after 5 s. |
| Inmate variety | `specVary`, `inmateAcc`, `pMark` | Per-inmate coat, size, build and an accessory; key NPCs have fixed accessories and floating icons. Staggered departures, personal pace and favourite spots. |
| Clothes that fit | `glbGarment`, `glbWear` | Body clothes and shoes are copies of the goose's own triangles (chosen by bone), pushed out along smoothed normals and skinned to the same skeleton. Neck items hang on `GLB.neckA` (Neck bone); back/chest items on `GLB.bodyA` with measured offsets. `tests/wear.mjs '[["vest","boots"]]' out` renders four angles. |
| Mail | `mailboxDlg`, `mailRead`, `mailOldDlg`, `mailDone` | Mailbox menu: new mail, the pile, old mail (last 40), catalog (always). Jury duty / taxes become side quests (quest tab, waypoint to City Hall). Missing jury duty mails a fine. |

`tests/sim19.mjs` (traffic, health, jail) and `tests/sim20.mjs` (mail, inmates) cover these.

## 12. Since the fourth pass

Roughly in order. Each line names the source file and the test that covers it.

| Feature | Where | Test |
|---|---|---|
| Time speed (1 game min = 2 s; 2×/3×/fast-forward), human-paced needs, real estate (Candice, showings, offers, closing, owned homes) | `14-camera-hud-map`, `20-life`, `18-interiors-realestate` | sim21 |
| Collisions on every tree, collision grid (`CLG`), knockable lamps/signs/benches/fences | `13-goose-update` | sim22 |
| Jailbreak (tunnel, perimeter guards, searchlights, on the run), jail fighting, skills | `16-prison` | sim23–24 |
| Pools & garages; chop shop, Burger Barn deliveries, the Feather Club | `03`, `22` | sim25 |
| Car lots and the parking garage | `22-lots-minigames-biz` | sim26 |
| Minigames (shootaround, pickleball, mini golf) | `22-lots-minigames-biz` | sim27 |
| Car HUD, rectangle car collisions, traffic cop | `13`, `14` | sim28 |
| Brawling in town | `16-prison` | sim29 |
| Main street (strip mall, tavern darts & bar fights, casino, mod shop, food carts, comedy club) with owner quest chains | `23-main-street` | sim30 |
| Dialogue bible pass 1: first meetings, repeat and ambient lines, reactions, Biscuit joins the crew | `24-dialogue` | sim31 |
| Pass 2: 45 bible side quests (bring, clue, spots, honkspot, honkat, deliver, grab, van) | `26-side-quests` | sim32 |
| Pass 3: the Celestine story → Port Regal gala → credits → Duncan's post-credits arrest | `27-story` | sim33 |
| Fire alarm pull stations and Sal's false-alarm lines | `28-alarms-registers` | sim34 |
| Responder stuck fix (`moveAI`: `!(c.stuckT>0)`, intended-speed check, 1.5 s no-progress watchdog) | `11-responders-driving` | sim9 |
| Pass 4: north Westhaven (`EDGE_N`=196 pushes the north wall out): Lake Westhaven and the garden-center pond (both in `WATERS`, swimmable), nature trail, community center, mall + Wendell (naps 13–17), school classroom; six side quests moved there | `01-world`, `25-north` | sim35 |

**The dialogue bible** (the user's document of character voices, lines and quests) isn't in the repo; it was pasted into the conversation. Every quest in the installment that ends at Count Flapula is in the game. The user may send further installments.

**Map bounds:** the town spans x ±176 (`EDGE_X`), z from −196 (`EDGE_N`, north) to +146 (`EDGE_Z`, south). The edge walls, `hillH`, tree scatter, ground cover, the minimap background and `collide()`'s clamp all use these; change them together.


## Cel shading and figurine people (04b-figurine.js, 29i-figurine-life.js)
- `S.cel` (Settings → Cel shading, on by default) patches three's light chunks so light falls in two bands, with sharper shadows and less ambient light. `customProgramCacheKey` adds '|cel' so toggling recompiles shaders.
- Ink outlines: `inkRender()` in `frame()` renders the scene into a target with a DepthTexture. A full-screen pass then inks where the Laplacian of 1/z spikes (creases) or 1/z jumps (silhouettes), fading out past ~90–230 m. With cel off, the scene renders straight to screen.
- People: `makeHuman` builds one skinned figurine mesh (`figAttach`) from the old limb groups, with knees and elbows. It has a painted atlas (faces, fabric) and an inverted-hull outline. `?oldpeople` turns it off. Faces swap to alarm when people flee, get hurt or chase.
- The sidewalk crowd: 20 random pedestrians (`px0..px19`, `n.extra=true`) on sidewalk routes.
- The goose's body (06b-goose-figure.js): the figurine-demo goose (wedge head, salmon bill, blue eye in an orange ring, S-neck, webbed feet with toes) is built in demo units, scaled by .78, and each part is moved so its joint lands on the Blender goose's matching bone. It is skinned to that skeleton, so the GLB clips, hats and garments still work; the Blender body meshes are removed. `?oldgoose` brings the old body back.

## River, dam and bridges (01-world.js river core, 29o-river.js)
- A river runs east–west through town along `rivZ(x)=6*sin(.017x)`, about 31 m wide. The dam is at `DAMX=-105`: water sits at `RV_UP=-.25` upstream (west) and `RV_DN=-1` downstream. `WL(x)` gives the level; `wY(x,z)` gives the water surface anywhere (use it for anything that floats: ducks, boats, thrown items, swimmers).
- `rvChan` carves the channel into a 0.5 m grid (`RVG`), read with `rvH(x,z)`. `groundY` and the ground mesh both use it. `inPond(x,z,m)` falls through to `rvIn`, so all old pond logic (swimming, NPC shore stops, boats) works on the river. `POND` is now just the calm "mill pond" stretch near the nest; ducks and quests still use it.
- `BRIDGES` (one per north–south road, ring roads wider) are dry: `inBridge` wins over water. `PAVEC` is the paving list with bridge spans cut out.
- Anything built before 05-people that lands in the water is cleared by 29o: meshes and point lights removed, colliders zeroed (`drowned=1`), PLAT/HEDGES/TREES spliced, OBJS and NPC route points moved to the nearest bank (`rvBank`). `RVKEEP.stats` counts it. Never remove non-point lights there (that once blacked out the whole scene).
- `RESV` lists lots reserved for buildings that moved out of the river; `rvClear` also zero-scales instanced props in those lots. `rvMove(dx,dz,fn)` shifts everything `fn` builds (meshes, CL, PLAT, OCC, inst) — used to move the office, church and hardware yard.
- NPCs cross only on bridges: the `walk` wrapper in 29o sends someone on the wrong side to the nearest bridge first.
- Things added after 05 (late set-dressing) are not auto-cleared; check new props with `rvWet(x,z)`.

## River walk and riverfront kiosks (01 RWK layout, 29p-riverwalk.js)
- The path runs along both banks at `RWK.D=17.6` m from `rivZ`, 2.6 m wide, in 1 m cells. `rwLay()` lays it out the first time `buildInst` runs (03), so instanced trees and tufts on it are cleared by `rvClear`; `RWK.c[side][i]` is 1 for path, 2 where a road or bridge already paves it, 0 where something big is in the way. It stays 5.5 m clear of the nest.
- 29p re-checks the cells against everything built later, hides small static scenery on the path (not cars, items or the HOA chairs), builds the paver ribbons, then furnishes it: benches (added to `BENCHSPOTS`, so the goose can sit and feed pigeons), lanterns (pushed into `LAMPS.b`, since 28d collects bulbs before 29p runs) and up to four kiosks on free lots on the landward side.
- Kiosks (`RIVERWALK.kiosks`): Marjorie's duck feed (+3 bread), Theo's Dam Good Coffee (+energy), Bev's Riverside Creamery (+food, relaxed), Walt's Bait & Tackle (worms, +food). Open 8–19, wired through wrappers on `lifeTalk`/`lifePrompt`.
- Three walkers (Brenda, Raymond, Priti; `n.walker`) loop the walk all day, crossing on the bridges.
- The minimap gets the walk and kiosk dots painted onto its base canvas from 29p.

## East annex (01 `ANX`, 29q-annex.js)
- `ANX={x0:176,x1:264,z0:-110,z1:146}` opens the old east wall. `inAnx()` tests it; `anxOut(x,z,m)` is the distance outside town-or-annex and drives `hillH` (flat out here) and the mountain foot cap. The walls in 02 are split around it, the outskirts tree band wraps it, the goose clamp in 13 lets you in, and the minimap's `MAPO` is 300 so it fits.
- Two gravel lanes come in from the east road (`ANXL`): z≈62 (south of the river) and z≈−77 (north). They're strips, not `RSEG` roads, so no traffic or NAV out here.
- South bank: Holloway Dairy (pasture x186–226 z70–140 with the town herd of 7 moved out from the old pasture plus 5 clones; each cow has its own `pen` now, used by `cowsUpdate`), Pike's Landing (gravel lot, ramp, dock as a `PLAT`, the green rowboat `VEH2.row2` and the dentist's red speedboat `VEH2.speed2`; bridges keep boats between x≈156 and the east wall), a tot lot, and the Eastlawn skate park (quarter pipes are `CL`s with a `top()` curve, so you can run up them).
- North bank: Shady Acres (12 trailers, an office) and Eastlawn Cemetery (instanced stones `anxStone*`, a Finch mausoleum, iron fence with a gate onto the lane). The first-row stones in `ANXSTONES` have epitaphs: T to read; the goose's grave gives zen.
- Counter people in `ANXT` (Dolores, Ned, Darlene, Mort) open 7–20 through `lifeTalk`/`lifePrompt` wrappers. Background walkers ax1–ax4 (two skaters, two residents).
- Trees added after the first `buildInst` must be `ctree()` (groups); `tree()` writes into instanced batches that are already built.
- Miller's Meadow (02, farm block): the old pasture at x−134..−62, z79..115 is a cul-de-sac now: an asphalt strip and a turnaround (not `RSEG`), 10 houses built with `house()` before the town's systems run, so they get residents, mail and yards like any other.

## Open world, part 1: break-ins and residents' cars (29r-living.js)
- `RHOMES`: every residents' house (one per `TWN` household) except the story houses and the homes for sale, with its front-window spot and family. `RH` is one shared house interior, taken out of `INTL` so the door/window/plywood systems don't see it; `rhEnter(H)` points it at a house (name, exit, owner) and re-rolls the loot (`RHLOOT`, by house and week; thin for 3 days after you take something).
- Wrappers on `peckWindow` (3 pecks breaks glass or plywood) and `townPrompt`. Walking into a broken window enters. Whoever in the household is home (`r.at==='home'`) is there, asleep at night; the adults `remember` it (so it becomes a rumor) and the Gazette runs it. The next morning it's boarded. State: `SAVE.rh`.
- `RCARS`: up to 18 households get a car in the driveway (`c.rcar`). Driving off with one sets `SAVE.rc[house]` and the family remembers; parking it back in the driveway clears it with a thank-you; otherwise it's towed home (or replaced, if chopped or burnt) once the goose is 40 m away the next day, with a Gazette line.

## Open world, part 2: relationships and life events (29s-relationships.js)
- `SAVE.lv.c` holds couples between residents, keyed `'a-b'` by resident index: married (seeded from households with two adults), dating, engaged. `lvCouple(r)` finds someone's partner; `twnWhat` shows it on the prompt line.
- `lvDay()` (DET.slow, once a day, seeded by day) moves the town on. People start dating, go on dates (both to the same bar or club at 7 PM the next day), get engaged, and marry two days later at 3 PM on the lawn by Pike's Landing (`LVWED`). Couples also break up, and the one who moves in with the other is saved in `SAVE.lv.mv`. Off-screen relatives die, and the funeral is the next morning at 10 at Eastlawn: a new headstone in `ANXPLOTS` (reserved in 29q, readable like the old ones, stored in `SAVE.lv.st`). Promotions and babies also happen. Everything is posted to the Gazette or the neighbours' group.
- Events rewrite the attendees' `twnPlan` for the day (a wrapper), so the people really go: couple plus friends to weddings, family plus friends to funerals.
- Goose: 45 s nearby without trouble means `remember(+6,'came to our wedding')`. Chaos within 18 m (10 m for a date) means they remember it badly, and two ruined dates end the couple.

## Open world, part 3: random events (29t-random-events.js)
- `REV={cur,next}`: at most one event at a time. A `DET.tick` scheduler rolls every 1.5–3 game hours (65% chance), picking from the `REVKINDS` allowed at that hour. Each kind has `h` (hours), `go()` (set up, return null to skip) and `end()`. `revStart(k)`/`revEnd()` force one (test hook `REV_`).
- Props are pooled groups in `revG` (stand, gey, truck, bal), shown and hidden, never rebuilt.
- cow: one of Holloway's cows gets out into town. Honk to herd it home; Dolores pays $10.
- lemonade: a kid's stand in front of a resident's house. T buys one. Chaos within 5 m ruins it, and the family remembers.
- geyser: a water main breaks on a NAV node. Standing in it cleans the goose.
- tacos: a van at one of three fixed curbs (`go()` list), 11 AM–7 PM. T buys for $5 (+25 food).
- balloon: drifts across town. Decorative.
- The map shows the current event as an orange `!` (mapQuests wrapper). Lifetalk/lifePrompt wrappers add the T prompts.

## Dev Mode (29u-devmode.js)
- Settings checkbox (`S.dev`). F2 turbo (wraps `lifeSpeedMul`, x4), mouse forward button = F8, F4 +1 hour, F9 refills needs and clears menace, clicking the big map teleports (wraps `wpSet`). A yellow DEV badge sits bottom-left.
- F8 (or click the badge) renders a frame, grabs the WebGL canvas as JPEG (the HTML HUD isn't in the picture; the prompt and feed text go in the report instead), pauses, and asks for a note. Save sends the picture to the artifact's `assets` and a row to db collection `devreports` (note, pos, cam, day/time, interior, car, event, gfx). Off the hosted page it downloads a .jpg and .json instead.
- In Dev Mode the forward mouse button and F8 always file a report, whatever they are bound to in Controls: `mTrans` calls `devShot()` before the binding gets the click, and `kTrans` lets F8 through. (A binding on the forward button used to swallow it.) `devBusy()` clears `DEV.open` if its window (`DEV.ov`: the report, or the F7 script editor) is gone or hidden.
- The hosted page must be published with `capabilities: {assets:{}, db:{}, downloads:true}`. To read reports: ArtifactData list `devreports`, then Artifact read with `path` = the row's `image` id.

## Walkthrough 1 fixes (dev reports, V78)
- **Sidewalks** (`SIDEW`, `sideCellOk`, `onSide` in 01; meshes in 29v-sidewalks.js): a 2 m walk along both sides of every `RSEG` road, built in 1 m cells and skipped where a road, bridge, river, ring zone, annex or a solid collider (`swBlocked`) is.
- **Paving vs plants:** 01 records every asphalt/concrete `strip()` in `PAVEX`; the `buildInst` wrapper drops vegetation (`VEGK` keys) on sidewalks and paving.
- **River clearing traps:** 29o's pass and the `mergeStatic` wrapper in 01 delete anything standing in the river. Mark river furniture with `rvKeep()` (the boat-launch dock does). 29o now skips cars, people and loose items: traffic cars start at the origin (mid-river) and 24 of them were being deleted while still driving (the "invisible cars").
- **Signs:** `signTex` marks its texture (`t.signBg`); `mesh()` gives any double-sided lettered sign a plain back (`signBack`), so text no longer shows mirrored from behind. In `bldg`, a fascia sign (`fasc`) fits between the awning (now at y 3.05) and the cornice, and drops the dentils/brackets that used to sit over the lettering.
- **Moved/rebuilt:** City Hall faces the z−70 road with a portico beam carrying its name; the bank's name sits above a low portico; the chop shop is mirrored to face the road; new road `['v',0,75,OZ]`; the parking garage stairs are on the south face, cars enter from the east or north (ENTER signs, arrows).
- **Willow Bend trailer park** (02, `TPARK` carports): single-wides with skirting, hitch, porch, carport, propane, dish, clothesline, lot numbers, along a gravel lane.
- Stop signs: the octagon geometry starts at π/8 so STOP reads level; faces sit in front of the pole. Speedboat hull rides higher; shopping carts are wire baskets; house garages lost their GARAGE labels.

## The goose rig and animation (06b-goose-figure.js, 29w-goose-anim.js)
- `gooseFigGeo(J)` builds the goose mesh from the GLB's bind joints (body ellipsoids, a Catmull-Rom neck tube weighted Body→Neck→NeckUpper→Head, head, bill, legs, webbed feet). `GFIG.neck` holds the neck curve; neckwear sits on an anchor on the Neck bone (`GLB.neckA`).
- Wings are separate feather planes on pivots (`gooseWings`), posed by `gooseWingPose(W,k,raise,fan,bend,sweep,twist)` from folded to open. Garments tint the wing feathers (`GARMWING`).
- 29w drives the procedural layer over the GLB clips: wing states (flap, glide, show on G, hiss, stretch, shake, honk, run, swim), waddle, neck bob, proud strut after big chaos, hiss puff, idle fidgets. `ganBegin/ganTouch/ganEnd` restore bones no clip animates so offsets don't accumulate.

## Locked cars and theft reactions (29x-theft-locks.js)
- Parked sedans, SUVs etc. are locked unless a roll against the `unlocked` mod (default 10%) says otherwise (`carLocked`, cached on `c.lockState`). Pressing V on a locked car: pick the lock (a lock-pick minigame), smash the window (glass part off, alarm, chaos, a witness line) or leave.
- `theftStyle(n)` decides how an owner takes a theft: chase, fight, police, cry, or come back for it later. Bystanders shout and some join the chase. The sims set `lockState='open'` on parked cars before stealing.

## Full-screen map (29y-bigmap.js)
- M opens a full-screen overlay (`#fmap`, blurred game behind). The minimap canvas is moved into the overlay while it's open so all the `mg` helpers (badges, quests, route, crime marks) still draw; `mapK`, `mapCenter`, `drawMap` and `mapBadge` are wrapped while `FM.on`. Legend rows toggle layers (`FM.off`, kept in localStorage `honk.mapf`). The prison keeps the old round map.

## The script: dialogue editing, ambient lines, relationship web (29z-script.js, 29z2-script-ui.js)
- `tools/extract-script.py` (run by dev/build-dev.py) scans game/src for string literals passed to sayText/showDlg/toast/post (and pick([...]) pools inside them) and writes `game/script-lines.js` (`window.HONK_LINES`), grouped into scenes by enclosing function, ids hashed from file/function/text. Template holes become {1},{2}. Templates that are mostly holes are left out so they can't match everything. Rerun after changing dialogue (the build does it).
- 29z wraps sayText/showDlg/toast/post: text is looked up (exact, then template regex) and, if its scene has edits, reworded, cut, recast, followed by added lines, or swapped for an added pool alternative. Ambient exchanges (`SCR.amb`) and relationship edges (`SCR.web`, `RELKIND`) play when the two characters are close, calm, and on screen near the player (`scrSeen`), holding them in place facing each other (`scrHold`).
- Storage: on the hosted page the artifact db (collections `script`, `ambient`, doc `relweb/web`; owner writes, everyone reads); elsewhere localStorage `honk.script`.
- 29z2 is the editor (Dev Mode, F7 or the SCRIPT tag): screenplay view of scenes, ambient exchange cards, and a drag-and-click relationship graph. This replaced the earlier standalone editor (devtools.js/script.js/script-base.js and the HSX hooks), which are no longer shipped.

## Curbs and house styling (29v-sidewalks.js, 29z3-home-style.js)
- Every sidewalk run gets a raised concrete curb on its road side and a dark gutter line (`SIDEW` entries carry `e`, the road-edge coordinate, and `sd`, the side).
- In a home you own, build mode (B) shows a walls/floor panel: 12 paint colours × 4 wallpaper patterns, and 6 floors. Paid once per build session, undone by Esc, kept per house in `SAVE.hstyle`. buildRoom keeps `I.wallMat`, `I.floorMesh`, `I.roomW/D`. Build mode inside a house used to be blocked by `onFoot()` (which rejects interiors); 29b's fbCan no longer uses it.

## Music (29z5-music.js, game/music/)
Five mp3s in `game/music/`, streamed through `<audio>` elements (not decoded into AudioBuffers). Moods: `wander` (Bent-Note Blues, Lopsided Bounce, Lopsided Bounce 2, shuffled, never the same track twice in a row), `chase` (Nimble Chase, looped, while a police/fed responder car is active or the traffic cop is pursuing, plus 6 s of hang time) and `jail` (Uneasy Toy Groove, whenever `G.prison`). `musMood()` picks the mood; `musTick()` runs on a 100 ms timer (so it works on the title screen and in menus) and crossfades. The wander track pauses in place and resumes after a chase; the chase track restarts if the last chase was over 40 s ago. The car radio and mall muzak replace the wander music. Volume = Settings Volume × Settings Music (`S.mus`, default .55), × .35 while paused, 0 while the tab is hidden. Playback starts on the first pointer or key press (autoplay rules). `dev/build-dev.py` copies `game/music` to `dev/music`. When publishing, include the five mp3s as files under `music/` once; later publishes keep them.

## Hills: knolls and Terrace Row (01-world.js, 29z4-terraces.js)
- **Knolls** (`KNOLLS` in 01: [x, z, radius, height]): five gentle cos² bumps in unbuilt grass (none on roads, trails, water, the pasture or the cemetery). `knollH` shapes the ground mesh (through `hillH`) and `groundY`. 29z4 lifts flat clutter (grass, flowers, dirt instances, small props) onto them and gives each a collider whose `top` is `knollH`, so NPCs and traffic go around while the goose walks over.
- **Terrace Row** (`TERR` in 01): three terraces cut into the hills past the north edge at x 72–98, fronts at z −197/−210/−223 (levels 1/2/3 m), back at −236. `hillH` flattens the hills under them and ramps back up over 2–12 m (`terrOut`). The north edge barrier is split to open that width; invisible walls fence the cut's sides and back, and the goose clamp in 13-goose-update allows z down to `TERR.back`. Each row: fieldstone retaining wall with coping and a railing, 4 steps (.25 m risers) at `stairX`, a gravel path, and a `house()` built into a raised group (scenery: spliced out of `HOUSES`, so no residents or bins). `terrY` + a `groundY` wrapper give the levels. Instances and small props in the footprint are lifted onto their level or hidden if they'd straddle a wall, step or house. The full-screen map bounds (`FMB`) reach down to `TERR.back`.
- Finding open ground: the town is dense. Water (`LAKE`, `GPOND`), the trail (`onTrail`) and painted strips (pasture, cemetery, lots at y≈.006) are flat, so a raycast probe has to count them explicitly.

## Script editor: Story chapters
`tools/extract-script.py` also reads `chainDlg([[speaker, line, options?], …])`: each call is its own scene (id from file, function and first line), titled by its speakers, plus "if you pick “…”" when it sits inside a dialog choice. Speakers given as local constants (`const C='Celestine'`) are resolved. Lines in `27-story.js` get `ch` (chapter = story step): from `STORY_FN_CH` for whole functions, otherwise from the last `s===N` test earlier in the same function; chapter 11 is the epilogue. Scenes carry `ord` (source offset) for play order. In the editor, picking the Story area shows collapsible chapters (`scrStoryList`, `scrChName` from `STEPS`) with numbered scenes, and each story scene has Previous/Next buttons that cross chapters.


## Story Tree (separate tool)
`tools/story-tree/index.html` is published as its own artifact (https://claude.ai/artifact/3NNmsXS1iQLVxMKSykkWaW). It's where the story gets written. Everything lays out in one top-to-bottom column in reading order (Tidy redoes it; each goose-choice branch is read in full, indented, before the next; the wheel scrolls, Ctrl+wheel zooms): a Story map of scene cards (ending nodes become exits you drag to other scenes) and, inside each scene, a top-to-bottom conversation tree. Node types: start, line (who + text; speaker colour from the cast), goose (a player choice), prop / action / quest (hang off a line's left = just before it, right = just after; chained items can be "at the same time"), end (an exit). Data lives in the artifact's db: `proj/meta` (cast, links, map positions, order) and `proj/<sceneId>` (nodes, edges with k = f flow / L / R side / c chain). Export downloads the same thing as `honk-story-YYYY-MM-DD.json` (format "honk-story-tree"). `seed.py` built the first version from the game's current story; `seed.json` is that seed. The in-game script editor stays for quick fixes and ambient lines. The story map is an outline: acts > chapters > scenes (meta.acts, meta.chs [{id,label,act}], meta.sc {scene: chapter}, also mirrored in the `proj/outline` doc in case an old tab saves meta without them); the map lays itself out from that, with tabs per act. A quest node has a name (text), assign/complete, and steps [{id,text,scene}]: each step gets its own scene in the same chapter (scene.quest = {scene,node,step}). Locations: a scene can have `loc` and each quest step can have `loc`, both `{x,z,name}` in game-world metres (the same coordinates as the town). They're set by tapping `townmap.webp`, a capture of the in-game full map covering FMB (x −190…278, z −241.9…159.9); the name defaults to the nearest building or landmark (PLACES in the tool, from INTL plus landmarks). These are meant to become map destinations and waypoints. Goose studio (🪿 in the Story Tree's top bar; `studio.js`, loaded the first time it opens): the game's own goose (`goose-model.js`, a base64 GLB made by `export-goose.mjs` from the dev build: re-run it if the goose's model or wing rig changes) posed joint by joint (Head, Jaw = beak, NeckUpper, Neck, Root = whole goose + lift/forward, Body, Tail, legs) and both wings with the gooseWingPose values, on a keyframed timeline. Animations are `proj/<id>` docs with `anim:true`: {name, len, loop, keys:[{t, ease smooth|linear|snap, p:{b:{Bone:[x,y,z] degrees about the goose's own axes, applied in the bone's parent frame on top of the Idle-clip rest pose}, w:{L,R: {k,raise,fan,bend,sweep,twist}}, lift, fwd}}]} (full format at the top of studio.js). Line and goose-choice nodes have `anim` (an animation id): the goose's reaction while that line plays. Export includes `anims`. Whole-body follow: an animation's `follow` (0–2, default 1; the studio's "Whole body" slider) adds secondary motion at playback in studio.js `full(A,t)`: body, root and tail react to the head/neck nod, turn and tilt and to wing raises, with lags of 0.08 s (body) and 0.18 s (tail), clamped by CAP, plus a lifted/sunk stance and a slow breath. Balance (`mkBal()` in studio.js, built once the model loads; `full()` calls it): per animation it runs a 30 fps simulation (cached, ~5–35 ms) over the follow-layer pose. It finds the centre of mass (Body .58, Tail .08, neck/head .15, wing hands .05 each), springs the hips (`side`/`fwd` on Root) against it, keeps the knees soft and drops the hips as needed to reach the ground (the rest legs are dead straight: hip 0.55 above the ankle, thigh+shin 0.55), plants each foot in world space, and steps when the weight leaves the feet, a foot drifts from under its hip, the body turns away, or (now and then) just to resettle: weight onto the other foot first, an arced swing, then a landing dip, neck bob, tail flick, and wings that part slightly when he's off balance. After a bracing step a held lean is tolerated (no endless re-stepping). Planted feet swivel past 30° of body turn and get dragged only if truly out of reach. Legs are solved, not keyed: knee from a hip-to-ankle distance table on the backward-folding branch (a bird's joint), thigh x/z aimed by a 2×2 least-squares, thigh y from the foot's heading, foot pitch/roll to keep the sole flat. Authored leg keys still count: a foot keyed off the ground is a gesture (played as keyed; the other leg takes the weight), a keyed toe tilt is kept, and above lift .035 he's airborne with legs tucking one after the other. The game needs the same: same rig, same bake, same `full()`. Walks: an animation with `walk:{cycle, speed, duty, lift, width, toeOut, sway, bob, roll, twist, tail, head, crouch, stomp, jitter, mood}` (side panel → Make this a walk) gets its legs from `gait()` in the bake instead of the balance stepping: each foot spends `duty` of the step pair planted and sliding back at `speed` (on the spot in the studio; in the game move the root forward at `speed` and the feet stay planted), then swings in an arc, heel peeling up before toe-off; hips sway over the standing foot, body rolls/twists, bounces at mid-stance, dips on landing (`stomp`), tail and neck counter-swing, `jitter` makes steps uneven. `len` is a whole number of cycles (the cycle slider rescales length and keys); keys pose the upper body and loop. `anims/walks.py` makes the 10 mood walks (`walks.json`; moods content, happy, proud, sad, angry, sneaky, nervous, confident, tired, excited). Not yet done: the game picking a walk from the goose's mood and playing it (needs the bake ported or the cycle exported as baked frames). Not yet done: a branching-conversation player in the game that reads the export and plays `anim` on the goose (same maths as the studio's apply()), and turning `loc` into waypoints.

## People in motion (05c-people-motion.js)
- `animHuman` = `humanUndo` (takes last frame's additions off) → `animHumanBase` (the old procedural legs/arms) → `humanLife` (adds on top and records each addition in `h._d`). Poses set elsewhere aren't disturbed; ragdolls clear `h._d`.
- `humanLife`: weight shifting from foot to foot when standing, breathing, chest counter-twist and pelvis roll when walking, heel-to-toe feet, crouch, lean, tremble.
- Walk styles `HWALKS` (numbers over `HWALK0`): personal style `h.style` (`HWALK_ID` by NPC id, else stable random from `HWALK_ANY`), mood `h.mood` (+ `h.moodT`) over it. `humanNpcMood(n)` sets the mood from state: flee → scared, chase → angry, escort or annoyed → annoyed.
- Reactions `HCLIPS` (keys `[t,{Joint:[x,y,z]},lift]`, degrees, L/R are the person's own, limbs' y/z mirrored for R). `humanReact(h,name,mood,moodT)`; `say()` calls `humanSay`, which picks one by line kind (`HSAY`).
- Figurine skin: bones 12 chest, 13 neck, 14/15 ankles; the torso blends root→chest round the lower back. GLB NPCs (`applyHumanModel`) keep their 12-bone skin, so `h.stiffSpine` sends chest turns to the root instead.
- Story Tree studio: "People" in the studio's cast menu poses the townsfolk exported by `tools/story-tree/export-people.mjs` (`people-model.js`). Person animations are `rig:'person'` docs; `tools/story-tree/anims/people.mjs` turns `HCLIPS`/`HWALKS` into them. Line nodes take a speaker reaction in `n.sanim`.
- Not yet done: studio edits to people animations flow back into `HCLIPS`/`HWALKS` (today the game's file is the source; regenerate the docs after changing it), and the game doesn't play `n.sanim` yet.

## Animals in motion (15b-animal-motion.js)
- `critter()` (15) now builds a jointed rig: `g` → `body` (tail, wings), `g` → `neck` → `head` (ears), and per leg a hip group with `userData.lo` (the knee). It returns `{g,legs,head,band,body,neck,tail,ears,wings,kind,spn,...}` and registers itself in `CRITS`.
- `critterAnim(m,dt,speed,{mood,fly})` poses it every frame: four-beat walk, diagonal trot, bound for fast small animals; knees fold on the swing; body bob/roll; level head; birds waddle and pigeons/chickens/crows head-bob; wings flap when `fly`. Standing still they breathe and have habits (sniff, look, scratch, flick an ear; birds peck and preen). Moods (`AMOOD`): calm, happy, curious, scared, angry, sad. `critterReact(m,'startle'|'happy'|'angry')`.
- Callers: prison inmates (17), wildlife and quest animals (19, `wildScare` startles), bread pigeons (20), Waffles (28e), store strays (29k). `critterTick` (from 30) animates any critter near the camera that nobody animated this frame.
- Studio: cast "Animals" (`rig:'animal'`, ids `gn…`). It runs the game's own motion (`tools/story-tree/animal-motion.js`, wrapped from 15b) deterministically from 0 to t, with `walk.speed`/`walk.mood`, then adds keys. `a.species` picks the animal. Models: `tools/story-tree/export-animals.mjs` writes `animals-model.js` and `animal-motion.js`; docs: `node tools/story-tree/anims/animals.mjs`. Re-export after changing 15b.
- Not yet done: the game doesn't play the keyed animal clips (Beg, Sit, Hiss…); only walks and moods come from the game's code.

## Cutscenes (29z6-cutscene.js, 29z7-cut-post.js, game/cutscenes.js, tools/story-tree/cutscene.js)
Hidden-camera set pieces, written and filmed in the Story Tree, played in the game from `window.HONK_CUTS` (`game/cutscenes.js`, loaded before game.js). The format is documented at the top of `29z6-cutscene.js`. A cutscene is a cast on marks, beats and camera spots. Each beat has its own start time `t`, so each actor is a lane (beats without `t` still play in order, with `with` for "same time"). Each spot can have recorded takes (30 fps frames: x,y,z,yaw,pitch,roll,fov,focus), plus `keep`, `edit` (cuts), `post`, `op` and a `trigger`. Without a take, an automatic operator follows whoever talks. With `op.seen` the operator is in the scene: the cast can stare at him, put a hand over the lens, shove him, chase him off or knock the camera over, and he shows up in the other cameras' shots. While a cutscene plays, the HUD hides, bystanders within `r` (38 m) step out, the game pauses, and Esc/Enter/Space fade out and skip. Triggers: `manual`, `enter` (the goose comes within `r` of `trigger.x,z` or the location), or `line` (plays after a conversation that included `trigger.text`). `once` is recorded in `SAVE.cutsSeen`. Dev Mode: Ctrl+Shift+C plays any of them.
Post (`29z7`): `csRender` replaces `inkRender` while a cutscene runs. It renders the ink pass into a target, then a shader adds thin-lens depth of field (focal length from the FOV on a 24 mm sensor, `fstop`, focus from the operator), the grade (`CSPG`), vignette, grain, the hand-over-the-lens darkening, and 2.39:1 letterbox.
Filming: `game/index.html?film` hides the menu and HUD, stops saving, and exposes `window.HONK_CUT`: load/begin/end, play/pause/seek, timeline, live/rec/stop (the operator is the mouse: it looks, the wheel snaps the zoom with overshoot, a click follows someone, WASD walks, Space records), place(cb) (one click on the world returns a point), scout(on) (an overhead crane: right-drag turns it, middle- or Shift-drag slides it, the wheel brings it in, WASD moves it; actors' paths and the cameras are drawn on the ground), act(key, cb) (you walk that actor with WASD, Shift runs, Space stops; the points come back), and at(key,t).
The Story Tree's 🎥 Cutscenes room (`cutscene.js`, lazy-loaded; also the "+ Cutscene" node under a line, stored as `proj/<id>` with `cut:true`, `scene`, `node`) loads the game in a same-origin frame from `game/` inside the Story Tree artifact. Those files are copies of `game/index.html, game.js, goose-model.js, humans-model.js, script-lines.js, cutscenes.js, sounds/` (no music), published with the Story Tree. Re-publish them when the game changes. Steps: Set (place, time, cast, trigger), 1 goose moves (act it out or drop marks), 2 goose acts (honk, look, studio animations), 3 cast moves, 4 cast acts (lines, gestures, looks, bothering the camera), 5 cameras (place, look through, keep the framing, record takes; it keeps the last 4 per camera and uses the starred one), 6 cut (live with the number keys, or at the playhead), 7 look (post), 8 export (downloads `cutscenes.js` with every cutscene; only the kept takes go, and studio animations are embedded in `anims`).
Also fixed alongside this: `applyHumanModel` now updates the body's world matrices before placing joints. GLB NPCs away from the origin had heads and arms offset by their own position.

## Dev reports 2026-12-07
- **Sign "lights"** (Feather & Torque): cornice dentils/corbels poked through a high (`signY`) sign. `bldg()` skips them when the sign reaches the cornice (`crowd`).
- **Setbacks on the z=75 road**: strip mall (z 57–68), Lucky Duck (56–67) and Feather & Torque (54–60.5, bay and `MODB`, Rhonda, `occupy`) moved back so the south sidewalk (z 69.5–71.5) builds in front. Doors/outs in `23-main-street.js` moved with them.
- **Street furniture at the curb**: traffic lights ±3.95, stop signs 3.85, speed-limit signs snapped by `curbSnap()` (15).
- **Feet sinking**: `groundY` returns .1 on any paved walk (`onPave`), bridges included.
- **"Dam wall"** was the bridge parapet: bridges are now `RW/2+2.4` wide, and `sideCellOk` no longer excludes them, so the sidewalk crosses.
- **Pool fences**: back fence lines at z ±55.6, past the pools.
- **Stor-Mor Self Storage** (`29z8-storage.js`): the east knoll (178,−94) is gone; the lot (x 156.5–178, z −108.6…−82.4) is claimed with `occupy` in 02 so trees skip it. 18 units (A1–C6). Peck a padlock 4× (`ssuPeck`, hooked into `peck()`; prompt `ssuPrompt` in `townPrompt`): door rolls up, `chaos(14)`, a weighted roll from `SSUBOX` (cash, objects, or just a sentence). `SAVE.ssu={day,open[]}`; units relock the next day.

### Cutscene room, v2 (12-07 feedback)
- Steps: 1 Place (map pick; the goose is put there, and moving the place moves the whole set) · 2 Moves · 3 Lines · 4 Cameras · 5 Cut · 6 Look · 7 Export.
- Moves is a gameplay view: `HONK_CUT.chase(key)` rides behind that actor (`csChaseFr`, drag to look, wheel to zoom). With `walk(true)`, WASD walks them to a start before a take (`CSN.pre`, which stands in for the path while paused). ● Record replays everyone from 0:00 and replaces that actor's walks and spots. Numpad + (or =) drops a spot (`csActMark`). Riding behind someone uses the game's controls (`csSteer` with `CSN.chase`: A/D turn, W walks, S backs up) and the chase camera swings round behind on turns too. Camera-relative WASD made A/D loop the goose in circles forever.
- Spots are beats `{k:'mark',who,t,style,emo}`. The game plays them back: people walk `style` or the feeling's walk (`CSEMOW`) and show the feeling once (`CSEMOC` clip); animals take it as mood (`CSAMO`); the goose sneaks/struts and hisses/honks/flaps/pecks.
- Cameras go down on a top-down picture of the set (`HONK_CUT.top(x,z,half)`, an ortho render with everyone's paths). Click to add, drag to move, drag the white dot to aim.
- The location picker's `.modal` sat under the room (z 50 vs 55). Fixed: `body.cr-on .modal{z-index:70}`.
- Named animals (`w:` cast) keep their own `WILD` position in step with the cutscene (`a.w.pos`): `wildUpdate` hides a critter more than 85 m from the camera by moving it to layer 1, which made them invisible on set.
- `glbBase` (13): the goose's bones go back to the mixer's pose before each `mixer.update` and are noted after it. The mixer skips writing a bone whose value didn't change (dt 0), so the head turn added after it could pile up.
- Triggers and quests. `tools/extract-script.py` also writes the game's quests into `game/script-lines.js` (`HONK_LINES.quests`: id, giver, title, read from every `{id:'…',g:'…',t:'…'}` in `game/src`). The Story Tree loads that file: a quest card picks its game quest (`n.gq`), and `cutGate(sid,nid)` (index.html) walks back up the story from a cutscene card (flow edges, plus the side cards hanging off each line) and takes the nearest linked quest card per quest: Assign → `{q,s:'active'}`, Complete → `{q,s:'done'}`; a cutscene in a quest step's scene also needs that quest under way. Export writes it to `trigger.need`. The cut room's Place step sets how it starts: Dev Mode only, walking into a circle (`trigMap`, drawn on `HONK_CUT.top`), after a line, or when a quest starts or is finished (`trigger.q`). The cutscene card shows the summary (`trigText`). In the game, `csFresh` (once + `csNeedOk`) gates every trigger, and `csQuestWatch` (in `csTick`) queues qstart/qdone cutscenes when the quest's state changes; they play once the conversation closes. 'active' counts 'active' and 'ready'.
- Cut step is a vision mixer: the big view is the audience view, every camera is a live tile on the right (`HONK_CUT.tiles([{spot,cv}])`; `csTilesDraw` renders two tiles a frame into a 320×180 corner of the main canvas, then copies them out before the real frame). Clicking a tile, or keys 1–9, cuts to it at the playhead, also while playing (neighbouring cuts within 0.25 s are replaced). The Cut lane on the timeline shows the switches. A camera with no take shows its still frame.

### 12-07: cows, quest wording, connections
- Riding a cow (`29z9-cowride.js`): V next to a cow climbs on (`cowNear` 3 m; crouching no longer spooks cows in `cowsUpdate`). `RIDE.c` takes over `gooseUpdate` (wrapped): W 2.4, Shift gallop 7.5, A/D turn, Space jumps (6.4 at a gallop, peak ≈1.3 m, clears the 1.2 m pasture fence; `collide(c.pos,.7,RIDE.y)` skips fences the cow is above). The ridden cow is spliced out of `COWS` while `cowsUpdate` runs so its pen clamp can't pull it back. Getting off outside the pasture (`COWHOME`) gives it a 12 m pen where it stands, `c.freed`; once the goose is 70 m away it's back in the pasture. Cows won't step into water. Leaving the pasture: chaos 8 and a feed post; galloping past people: a line and chaos 2.
- Side-quest wording: `extract-script.py` now writes each quest's ask (`a`) and done (`d`) text too (plain strings or `QL(...)` lines joined by `\n`). The Story Tree's 📋 Quests page edits title/ask/done; only changes are kept, in `P.qtext`, saved as `proj/qtext`. Export writes `game/quest-text.js` (`window.HONK_QTEXT`), loaded after `cutscenes.js`; `29za-quest-text.js` lays it over `QUESTS` at load. Claude can also read `proj/qtext` from the Story Tree's db and write the file.
- Relationship web (F7 → Relationships): when it's short of the town's couples, a button adds every married/dating pair from `SAVE.lv.c` as ordinary connections (`scrTownPairs`).
- Chainsaw on any tree: `tree()` (01) records every instanced tree in `ITREES` ({x,z,s,y0,h:[inst handles],c}). `nearestTree` also looks there (`itreeThere` skips trees whose trunk instance a `buildInst` wrapper moved away). When the chainsaw starts on one, `itreeLive` copies its instances into a group (meshes with the instance matrices), zero-scales the instances, swaps the collider and pushes a normal `TREES` entry, so felling, stumps and saplings work as for `ctree`.
- Who's who: `node tools/dump-people.mjs` (after `python3 dev/build-dev.py`) runs the dev build and writes `tools/people.json`: quest givers' real names and titles, and the cast (named people, FRIENDS, residents with their jobs). `extract-script.py` puts them in script-lines (`quests[].g/gt`, `people`). Re-run it when characters change.
- Relationships moved to the Story Tree (👥 Connections): `P.relweb` saved as `proj/relweb`, exported as `game/relationships.js` (`window.HONK_RELWEB`). When that file has connections, `SCR.web` is it (`SCRWEBF`) and the db/browser copy is ignored. The game's F7 Relationships tab is now a list with ▶ Test. (`scrTownPairs` is gone: the town's couples are random per save.)

### 12-07: getting hit, cow gait, street furniture
- **Getting hit by something thrown** (`29zb-hits.js`): wraps `bonk`. The top fifth of a person is the head. Hardness = mass × speed. Head hits play `HCLIPS.headhit` (snap back, hand to head), body hits `HCLIPS.bodyhit` (double over). Everyone not sitting staggers along the throw (`n.knock`, applied in a `npcUpdate` wrapper over .45 s). Hardness ≥ 7, or ≥ 4.5 to the head, ragdolls them through `blastNPC` (not kids). A coffee to the head: a stagger. A gnome to the head: on the ground.
- **Cow legs**: `cowStride(c,dt,sp)` in 15 keeps a per-cow phase and smooths speed (`c.sv`), so the legs don't jump when speed changes; the ridden cow uses it too.
- **Traffic lights hang over the junction** (15): a pole on two opposite corners, a sagging span wire (`spanSeg`) across, four heads hanging in the middle, one per way in. If a corner is in the road, one pole with a mast arm. Poles are solid, no longer knockable.
- **Power lines** (02, after the street lamps): wooden poles every 30 m on the far curb from the lamps along RSEG (not downtown), crossarm, three insulators, three sagging wires per span (instanced `pwire`, three straight pieces each). One transformer per street.
- **Sunfield Commune** (`29zc-commune.js`), west of Lake Westhaven (centre −160,−164; plot `[-175,-145,-194,-136]` added to PLX so the scenery and lamps keep out). Geodesic dome, two teepees, a yurt, the bus (NOT A VEHICLE, one flat tire), the fire (flickers in a DET.tick, only when the goose is within 60 m), garden with sunflowers and a tie-dye scarecrow, tie-dye clothesline (`tieTex()`), prayer flags, outhouse. Residents: Moonbeam and Rainer sit at the fire, Saffron works the garden, Doug walks the yard (ids `cm_*`, CHAT entries in the slice). T at the fire: sit (zen 300 s) or join the drum circle. Drawn on the minimap.
- **More music**: `tools/music-gen.py` writes four new wander tracks (Waddle Shuffle, Breadcrumb Rag, Pond Scum Swing, Honk-Tonk Stroll) and a second chase track (Wing It) into `game/music/`, from fixed seeds, in code: walking/two-beat upright bass, piano comping, brushes and ride, and a lead (clarinet, cup-muted trumpet, vibes, bassoon) playing a written head, a chorus of solo, then the head again. Mixed to the originals' loudness and tone (measured: ~100–146 bpm, nothing much above 2 kHz). `MUSX.wander` shuffles all seven; chases alternate Nimble Chase and Wing It. To add one: a line in `TRACKS`, run the script, add the name to `MUSX`.
- **Animals look like their animal** (15, `critterDetail(nm,sp,R)` called from `critter()` before the merge): every quad and bird used to wear an orange band round the body (the prison jumpsuit, `jb`), and the tortoise an orange shell rim. The band now comes only with `sp.jail` (16's `pActor` sets it for inmates). Per species: cow (horns, pink muzzle, black patches, udder; its eye-mask strip is gone), deer (antlers, white tail), goat (horns, beard), pig (disc snout), bulldog (jowls, teeth, red collar and tag), cat (whiskers, pink nose), fox (white tail tip and chin, dark ear tips), rabbit (nose, cotton tail, teeth), skunk (white back stripe instead of a face mask), beaver (paddle tail, teeth), frog (eyes on top, no ears or tail), raccoon (white brows), duck (flat bill, white collar, brown chest), chicken (comb, wattle, tail plume), owl (face disc, yellow eyes, ear tufts), penguin (white front), pigeon (green neck ring), bat (ears, fangs), parrot (long tail). Lookup is by `sp.name` or the SPEC key.
- **Moving the furniture that came with the house** (`29zd-home-furn.js`): `homeFurn`'s `furn()` pieces are tagged while it runs (`I.mvOn`, stored in `I.mv` with their collider), `mergeStatic` leaves tagged groups out of the merge and attaches them to the scene, and `sdScan` reads them too so the clutter avoids them. In the home you own they're build-mode items `hf0…` (same keys, same `SAVE.flay`), named "Bed (came with the place)". Inside a home a piece just has to stay in the room and off the other pieces; clicking the floor moves it anywhere in the room. Moving the bed moves where you sleep (`I.bed`). Toilets, tubs, rugs, lamps, plants and the set-dressing clutter don't move.

### 12-07: the highways, East Haven and Calder City (`29ze-regions.js`)
- **The highways.** The north road (z −120, `HWY` in 01) runs out of town both ways to |x| 398. `hillH` flattens the hills within ~34 m of it past the town edge, the `buildInst` filter hides scenery on it (`onHwy`), and 29ze cuts a gap in the town's edge walls (02's h-80 colliders) and switches off tree trunks in the way. `collide` (13) lets you along the strip (|z−HWY.z| < 6.5) out to |x| HWY.x1+60. Guard rails, green signs, town-line posts, and a billboard each place paid for.
- **Going there.** Past |x| > `HWY.x1` (330), `rgGo(id)` shows the loader and `rgMove` moves the goose (and the car you're in, keeping speed and heading) to the place's own space: **East Haven** at x +2600, **Calder City** at x −2600, both at z −120. Out the way you came in (local x < −168 east, > 168 west) brings you back to x ±322. `G.region` is a getter (`rgOf(goose.pos.x)`: 'east', 'west' or null). Each place is built the first time you go (`rgBuild`, which shifts `addNPC` routes from local to world). Its people are switched off (`active=false`, hidden) while you're elsewhere.
- **Out there:** `collide` is wrapped to keep you inside each place's bounds (`RGDEF[id].b`) except down the entry road. `spawnResp` won't send police or feds and the helicopter stays home; on arrival chases end, Dale leaves, friends stop following. `svSafe` is false out there (a save puts you at the nest) and `svWhere` names the place. `drawMap` draws `rgMap()` from shapes the builders record (`RGN.maps[id]`: rects, ellipses, labels); the full-screen map falls back to the round one, as in prison.
- **East Haven** (rich, the rival): hedge wall, gatehouse with Reginald, boulevard with a median, roundabout fountain with a gilded swan (The Founder), "EAST HAVEN 41 · WESTHAVEN 0" banner, five boutiques (Brioche & Fils: bread from $14), Town Hall, Le Petit Café, Haven Trust, Lake East Haven (4 ft bigger; added to `WATERS` so you swim; swans: `SPEC.swan`), country club with terrace, green and tennis court, eight mansions on Vanderhaven Row with pools and a luxury car each (`addParked` with `lux` chop values 1100–1400). Eight residents in `CHAT` (`eh_*`). Loot with `val` (Vic now reads `o.val` before `VALUE[kind]`).
- **The Haven Cup**: a trophy on the club terrace (`val` 400). Carry it (or drive it: `enterCar`/`exitCar` are wrapped so it rides along, `RGN.cupCar`) back into Westhaven: `rgCupHome` pays 60 bread + $250, posts, sets `SAVE.havenCup`.
- **Calder City** (the big city): 5×5 street grid, towers with a lit-window night map (`RGN.mats`, emissive by time of day), shopfront signs, Calder Plaza (fountain, benches, Sal's hot dog cart, pigeons, a video screen), Mercer Park, Calder Tower (130 m, blinking light), a closed subway, a theatre marquee. Traffic (`RGN.traf`) is 14 plain car meshes on lanes (not `cars`, no physics): they keep their distance, stop and honk if you're in the lane ahead. Nine residents (`cc_*`).
- **Calder's architecture** (`rgBuildWest`). Every inner block is its own building, by city. New York: brownstones with stoops (1,1), brick lofts with fire escapes and water towers (2,1), two deco setback towers, one with a ring crown (3,1) and one with a mast (1,2). Chicago: a gothic crown tower, "The Tribunal" (4,1), corn-cob twin round towers (4,2), Calder Tower as a 3×3 bundled tube of black steel (3,2), an X-braced tapered tower (4,3), glass slabs with a red sculpture (3,3), and the L, an elevated train over avenue x=45 that shuttles between z −78 and 78 and stops at Broad St station (`RGN.L`, its own `DET.tick`). San Francisco: a white pyramid (2,3) and painted Victorians with bay windows and gables (4,4). LA: a Mission revival block with an arcade and bell tower (1,4), the round "records" tower (2,4), a glass cylinder with a crown that lights at night (3,4), and palms down the south sidewalks. The edge ring cycles 8 facade styles and 4 roof types (setback, hip, spire, plant room).
- **Facades**: `fac(id,o)` draws a map and a matching lit-window emissive map on one grid (9 styles: deco, glass, steel, brick, brown, goth, mod, stucco, clap; `o.tints` gives one material per tint, all in `RGN.mats`). `fb(w,h,d,F,ti,x,y0,z)` is a box whose UVs come from metres (v from the ground, so stacked tiers line up floor to floor). `fc(...)` is the same for cylinders (seg 4 gives a square frustum rotated to the axes). `hip()` is a stretched 4-sided roof.
- **Region maps**: M in a region opens the same full-screen overlay as Westhaven (`FM`), drawn by `rgMap(true)` from the region's `mr`/`me`/`ml` rects (`rgBox` gives its extent including the entry road). The legend filters for places, people and traffic apply. Waypoints are off in regions (`wpSet` is wrapped). The minimap is `rgMap(false)`.
- **Calder International Airport** (12-08, in `rgBuildWest`; Calder's bounds now reach z 340). It's at the bottom of the avenue through the Plaza (x=0), at local z 110–340: drop-off loop, car park, a glass terminal with a vaulted roof (z 176–200), three gates with parked airliners, a control tower, a Quonset hangar, a windsock, taxiway and runway 9/27 (z 300, x ±112).
  - `airliner(li)` builds a plane, nose to +z, wheels at y 0. The liveries are in `AIRLIV`.
  - One plane flies (`RGN.air`, a state machine in its own `DET.tick`): hold → roll → climb → away → final → rollout → turn → back → turn → hold. It holds or aborts the takeoff if the goose (or the car) is on the runway, and goes around on final.
  - The ticket counter is outside the terminal (`airNear`/`airTalk`, T). Flight 7 to East Haven costs $180 and uses `rgBuild('east')` + `rgMove('east')` behind a loader. The shuttle to the Westhaven exit costs $15 and uses `rgGo('west',true)`. Flight 12 to Westhaven is always cancelled.
  - People: Brenda (counter), Officer Pruitt (security), Doug (delayed).
- Dev hook: `RGN`, `RGDEF`, `rgGo(id,back)`.

## The flock (`29zf-flock.js`)
Stage 1 of the flock work (the thing that makes this not just a crime sandbox).
- Wild geese (`SPEC.goose`, a white domestic goose) live in `GAGGLES`: the lake, the duck pond, the river bank below the nest, the mini golf. T near one: give it food you're holding, or 5 bread, and it joins (`flockJoin`). Max 12. `SAVE.flock.names` persists; members come back at the nest on load.
- `FLOCK.mem` follow in a V behind the goose (wider when flying), swim, fly up to roofs, fly behind the car when you drive, honk when you honk (`doHonk` wrapper). U opens orders: follow, wait here, go home, let one go (`KeyU` is added to the rebindable keys).
- Hiding: `flockCover()` (members within 4.4 m) ≥ `flockNeed()` (3, plus one per worn item, +3 for the jumpsuit, +1 for holding non-food, +2 for non-white feathers), not sprinting, not in a car, no fed helicopter → `goose.hidden=true` after `gooseUpdate`, so police lose you the same way a hedge does. `witnesses()` returns at most 1 for chaos done inside the flock. HUD line `#flockn` under the wallet.
- Next stages: heist roles and carrying together (2), nest/goslings/seasons/migration (3), swans in East Haven and pigeons in Calder (4).
- **Stage 2 (heists), same file.** Lift together: `grabDrop` wrapper lets the goose carry anything over its limit when `flockLiftNeed(o)` (one goose per 1.5 kg over) of the flock is close; the nearest geese get `a.lift` and walk round it; if cover drops for 1.6 s it falls. Make a scene (U menu, `flockDistract`): the flock rings the nearest person for 20 s and sets `n.distractT`, which `witnesses()` and the stolen-item owner check (`09`, `near`) both skip. Bank vault: `sbVaultOpts` gets "Put the flock on the wheel" (4 geese, 16 s). `FLOCK.job={x,z,R,k,t,spin,loud,n?}` is the generic "stand here in a ring" order. The flock follows you indoors now.

## The crew (`29zg-crew.js`)
The heist storyline: eight specialist geese, each a different breed with its own body (`BREEDS` specs in `SPEC.goose_*`, shaped by `breedRig`: Toulouse, Sebastopol, Ross's, bar-headed, Canada, Chinese, Egyptian, snow goose). `CREWG` lists them: Brick (muscle, hardware store), Curly (safecracker, outside the bank), Thimble (the small one, market), Captain Annie (eye in the sky, radio tower), Gordon (wheels, Honest Hank's), Vivienne (the face, Feathers & Threads), Neville (the wire, City Hall), Lorraine (the big noise, junkyard).
- Each is a normal quest giver (`wildActor` + `WILDID`, `MEET` intro, one audition pushed into `QUESTS`/`QBY`). The quest's `done` calls `crewJoin(id)`: `SAVE.crew[id]=1`, they move to a ring round the nest.
- New audition types checked in a `DET.slow`: `perch` (goose y ≥ p.y), `vault` (`VAULT.open`), `disguise` (2+ worn items within 4.5 m of Officer Dan, standing still, p.t seconds), `cams` (CAMS broken since accepting).
- `crewRoster()` (also in the U menu). Next: the Swan, his place in East Haven, casing it, the plan at the nest, and the heist itself, with a job for each specialist.

## Build mode (isometric) — `29zh-build-iso.js`
B at the nest or in an owned home. Wraps the old build mode (`29-prompts-tick.js` FB*, `29b-decor.js`, `29z3-home-style.js`, `29zd-home-furn.js`).
- Camera: `camUpdate` wrapper, fov 20 at a fixed iso elevation, yaw `BMI.yaw` (R or ⟲⟳ turn 90°), wheel zooms. `bmFrame()` centres on the room or the yard. Fog is pushed out each frame (never null it).
- The goose (`GZ.g`) is hidden; HUD panels (`menace`, `obj`, `feed`, `prompt`) are hidden. In a home, walls are clipped above 1.15 m (`renderer.localClippingEnabled`).
- Mouse: `fbClick` is replaced. Left-click selects and drags (0.25 m snap); right-click turns; click a wall (`bmWallHit`) to open the walls/floor panel (`hsUI`).
- Colour: `furnTint(id,hex)`; stored as `SAVE.flay[id].c`, reapplied in `furnApply`. `BMCOL` palette, null = original.
- Shop: `#bmshop` cards with thumbnails rendered once by an offscreen renderer (`bmThumbs`). Click a card, then the ground (`bmPlaceAt`); bread is refunded if the spot is invalid. `decorShop()` now opens this.

## Floorplan (homes) — `29zi-floorplan.js`
- buildRoom (18) builds no walls for homes; 29zi builds them from a plan on a 0.5 m grid: interior edges `'v,i,j'`/`'h,i,j'` → paint (0 = house paint `I.wallMat`, or `[hex,pattern]`), plus `ext.N/S/W/E` paint for the outside walls (not removable). Saved in `SAVE.hplan[homeId]`; no entry = the house's own walls (`I.parts0` snapped, back wall gets the set-dressing feature texture). `fpBuild(I)` rebuilds meshes + colliders (`I.fpCols`, spliced out of CL).
- Build mode: outside walls facing the camera drop to 1.15 m (rebuilt when `fpSig` changes: view yaw, walls switch Cutaway/Walls up/Walls down, edits). Things hung on a lowered wall hide with it: 18's `wallDecorSplit` (`I.sideG`, ceiling `C`) and 29j's `I.sdSide`/`I.sdTop`.
- Tools: Move (click a wall → paint just that straight run, `fpPaint`), Walls (drag, 1 bread per 0.5 m, `fpCommit`), Knock down. Esc restores the plan and refunds drywall. 29z3's panel is now "every wall" (`fpPaintAll`). Patterns `FPPAT` include the set-dressing textures.
- Everything in a home is movable now: 18 tags plants/lamps/rugs/toilets/tubs (`I.mv2`), 29j keeps a home's standing pieces, floor groups and drum/edison lights whole (clutter re-parented to what it sits on), 29zi adds two pendants per home and four ceiling lights to the shop (`FPL`, `DECOR[k].ceil`, dragged on the ceiling plane via `bmY`). hf ids stay in creation order (furniture, loose bits, set dressing, pendants), so old saves still match. Unmoved house pieces never block Done. "Throw it out" hides a house piece (`flay.gone`); "Bring back" restores.

## Build tools — `29zj-build-tools.js`
- **Money:** shop pieces cost dollars: `bmCost(k)` = `DECOR[k].usd` → `BMUSD[k]` → bread price ×4. `decorSell` refunds half in cash; `decorRemove(id)` takes a piece out quietly (no refund). Drywall is $10/m (29zi).
- **Shop tabs:** `bmCat(k)` (`DECOR[k].cat` or `BMCAT`) → Furniture / Decor / Lights / Hobbies / Outdoor. Homes open on Furniture, the nest on Outdoor (and has no Furniture tab or ceiling lights). `BMX` adds indoor pieces built from 18's `furnRaw` (fake room at the origin, stray colliders spliced out of `CL`), 29j's `SDFLOOR` set pieces (centred by `-dep/2`) and `sdTufted`; footprints come from a sample bounding box.
- **Multi-select:** `BMS.multi`. "Select all n" on a piece's panel (`bmSameType`: same decor kind / same house-piece kind / same name), shift-click to add or drop. Group panel `bmMultiHTML`: colour all, sell, throw out; Delete does it too. BoxHelpers in `BMS.helpers`.
- **Undo:** `BMU`. Capture-phase mousedown/keydown snapshot `bmState()` (flay, decor, hplan, hstyle, hfloor, cash, bread), mouseup/keyup compares 40 ms later and pushes a step. Ctrl+Z, Ctrl+Shift+Z / Ctrl+Y, ↶ ↷ in the top bar. `bmApplyState` rebuilds everything. Cancel applies `BMU.start` (purchases are refunded) and sets the older backups so their restores are no-ops.
- **Floor zones:** `SAVE.hfloor[homeId]=[{x0,z0,x1,z1,f}]` in 0.5 m grid units, room-local. `flBuild(I)` paints base floor + zones into one canvas on a plane at y=.05 and hides the original floor meshes. Created lazily. Floor tool = `FP.tool==='floor'`, marquee in `FLZ`. Nothing boxed = every floor (HSFLOOR kinds go through hstyle; the extra kinds become one full-room zone).
- **Zoom** goes toward the mouse (`bmCamPlace`, `bmClampC`: the centre may drift from the room's middle only as far as the zoom allows, so zooming out recentres).
- **Wall pieces:** 29j's hung set-dressing in homes is no longer merged per side; each is a group in `I.mvW`, registered as `hw0…` (kept out of `I.mv` so old `hf` ids keep their numbers). Dragging one ray-casts the four full-height wall planes and snaps it there; `hwSide` turns it to face the room, and a cut-down side hides it.
- **Vacant lot** (`LISTINGS` id `lot`, `bare:1`): Edge Road, lot 7, x −125, $120. Outside: slab, studs, plywood door, porta-potty (18, after `REI`). Inside: a 20×16 shell, bare concrete, a mattress and the two pendants. No set dressing, wainscot or art (`listing.bare` checks in 18 and 29j).

## Dev reports 12-08 (second batch)
- **Shedding at 0%:** the green flecks were the low-hygiene stink, which reused the feather particles (`puff` with a colour skips the feathers mod). Stink is now its own `STINK` pool in 20-life: faint green spheres that rise and fade (`stinkPuff`, `stinkTick`, ticked from 30-health's particle loop).
- **Goose heads off their necks:** `critter()` merges each group's meshes, so `breedRig` (crew) and `flockMake` (flock) were stretching an already-placed neck about the head's origin, which tore it away from the head. `kidCen`/`kidScale`/`neckStretch` (top of 29zf) scale a merged part about its own centre; the bill is found by position (centre z > .08), and `breedRig`'s body is `m.body.children.find(isMesh)` (children[0] was a wing group).
- **School:** `bldg(-140,-120,-96,-56,front:'w')` faces the west road (x −150), with a path to it; the class door is at (−140.6, −76). `schoolPlayground(bg)` (02) fills the old site east of it: blue rubber surface, rail fence (no colliders, so the kids and Ms. Kowalski can't get stuck), swings, a slide tower with a tube, monkey bars, a seesaw, a merry-go-round, a climbing dome, a sandbox and benches.
- **Putt-Putt Paradise** moved to the free lot at (−30, −100): the course is built as before, then its group and every `GOLF` number shift by (+47, −18). The mini-golf gaggle and the golf cart moved with it.
- **Cone hats:** the Halloween costumes. A bare black cone floated at 2.05 m on every third person. Now `witchHat()` (brim, purple band, buckle, a tip that flops) sits on `n.h.head` at `hatY`, and `ghostSheet()` has a head and eye holes. `holClear` removes the costume from whichever parent holds it.

## More in the shop, walls and floors (29zl-shop-more.js)
- `SHOPX`: 41 new build-mode pieces across all five tabs. `src` is 'sd' (29j SDFLOOR stand piece), 'sdg' (29j SDGRP floor group, already centred), 'furn' (18 furnRaw; `k` names the furnRaw kind if it differs) or 'own' (drawn in `shopOwnMesh`). Added to DECOR/DECORK/DFOOT the same way 29zj adds BMX; `decorMesh` is wrapped for them. Lights set `ex.glow` (29b's night tick lights them); `shopXTick` (on DET.tick) swings the clock pendulum, spins the globe and record, moves lava blobs and flickers tiki/fire-pit flames (the fire pit only burns at night).
- Walls: 12 more colours pushed onto HSWALL; 8 patterns (`HSPAT2`: subway, polka, gingham, chevron, geometric, wainscoting, pinstripe, goose print) pushed onto HSPAT and FPPAT; `wallpaperTex` is wrapped to draw them.
- Floors: 12 more for the Floor tool (`FLX2`, pushed onto FLEXTRA); `flSrc` is wrapped. They are zone floors (a box covering the whole room if nothing is boxed), like FLEXTRA's.
- dev hook: `shopT()` gives the keys, a mesh builder, the textures and `thumbs()` for a contact sheet.

## Relationship web: two-way statuses, notes, Claude lines (Story Tree)
- Edges can now differ by direction: `kind`/`label` is how `a` feels about `b`; `bk`/`bl` is how `b` feels about `a` (absent = same both ways). `note` is the writer's, the game ignores it.
- relTick (29z-script.js): when an edge is two-way-different and has no written lines, half the time `b` opens the exchange with stock lines for `b`'s status.
- The Story Tree's Connections panel: drag one person onto another to link them, click a label pill (one per direction) for a quick status picker, a Notes box, and "✨ Write lines with Claude" (the page's `sample` capability) which appends six exchanges to the lines box. The in-game Dev Mode web still edits only `kind`/`label`.

## Store shop panel (29zm-store-ui.js)
- `showDlg` is wrapped: when a dialog has two or more priced options (`shuParse` reads "($8)", "(3 cash)", "— 6 bread", ": $10"; labels starting Pay/Collect/Sell are ignored), `DLG.shop.items` is set and `#pdopts` is redrawn as cards (emoji picture from `SHUEMO` keywords, name, the label's parenthetical as a subline, price; greyed out when unaffordable) plus the other options as buttons. Same `data-i` buttons, so clicks, number keys and Esc are unchanged. `#shuw` shows cash (or prison bread).
- `dlgPick` is wrapped: a priced pick runs the option without closing the dialog and redraws the cards, unless the label matches `SHUGO` (activities, travel, services, big one-offs) or the option opened another dialog. If the goose has moved >3 m, changed interior or prison state 0.7 s later, the shop closes.
- Prices on cards are whatever the label says; spendCash still applies its multipliers.

## Apartment doors
- `aptDoor(bg,x,z,zTo,o)` (02-buildings.js) draws a residential entrance: steps, a panelled double door (or `glass:true` lobby doors), a canopy on brass posts (or `cant:true`: hung from the wall with tie rods, for a door right on a sidewalk), sconces, a doormat and, on a south face, a concrete path out to `zTo`. `face:'e'` turns it to an east wall. It adds a PLX box so nothing is scattered on the steps. Used for Harbor Apartments (loft, east wall at 84.4/−102, onto the x90 street) and Maple Tower (penthouse, 58.4/−90, onto the plaza that opens to the z−70 street).

## Building audit (12-09): street access, doors, sidewalks
- `BLDR` rows now carry `[x0,x1,z0,z1,colour,front,label]` from `bldg()`. The dev hook has `ev(s)` (eval in game scope) for audits.
- Fixed: Harbor Apartments, the bank, Gas-n-Go and the motel stood on the west sidewalk of their streets (x90 and x150); each now stops at x 84.4 / 144.4 so the sidewalk runs past. Harbor faces the street (`front:'e'`, `shop:false`, `winFrom:1` drops the window row behind the sign, `signMax` caps a sign's width). The bank's door is now x 81.9 (columns, ATM and the interior door moved with it).
- Gas-n-Go faced the motel's wall across a 4 m gap: it now faces its pumps (`front:'w'`, a walk from the forecourt); the motel faces the x150 street.
- Murphy's Tavern: the way in is the front door (−4.6, 37.1, north wall, path to the ring-road sidewalk); the old east side door looked at the market's flank.
- The Feather Club's street door was still in the river where the warehouse used to be; it is now on the warehouse's street wall (155.9, −35).
- Miller Farm's barn faced the neighbours' gardens and had no door: it faces the z26 road (`front:'n'`) with braced doors and a gravel drive; the farm pickup parks on the drive.
- Buildings that had no way in got one: Cold Storage (two roll-up dock doors on a raised dock and a steel door, street wall), the used-car lot's sales office (door, blinded window, roof edge, facing the lot) and the Holloway farmhouse (stoop, door, hood).
- `signTex` shrinks a long name to fit its board (FEATHER & TORQUE CUSTOMS, WESTHAVEN SAVINGS & LOAN ran off both ends).
- Checked and left as they are: the mall, garden centre, community centre, animal control, the car lots and the mod shop face their own lots or forecourts, which meet the street; the storage units face their aisles; the annex farm buildings use the gravel lanes.

## Store signs (12-09)
`game/src/00c-brands.js`: every business sign has its own typeface (Google Fonts, linked in `game/index.html` and `dev/index.html`), board style and canvas-drawn logo. `signTex` (00-core) hands any text that is a key of `BRANDS` to `brandTex`. Notices (CLOSED, SOLD, hours) keep the plain style.
- `BRANDS[text]` fields: `f` is the face (an optional weight prefix, e.g. `'300 Josefin Sans'`); `b` is the board; `logo` is a key of `LOGOS` (`logo2` repeats it on the right); `bg`/`fg`/`ac` are colours; `up` forces upper case; `ls` is letter spacing; `sz` scales the text.
- Boards: flat, round, double, neon, marquee, plank, chalk, deco, stripe, hazard, stencil, ribbon, retro, speed, wave.
- Script faces (Pacifico, Great Vibes, Satisfy, Courgette, Kaushan Script, Lobster) are drawn in title case. Monoton gets triple spaces.
- A sign painted before its face has loaded is repainted when the face arrives (`BRTX` and `brandFontsLoad`). A new face must also be added to the Google Fonts link in both index.html files and in the Story Tree's `tree/game/index.html`.
- A new business sign gets a brand by adding its exact sign text as a `BRANDS` key.
- Blade signs: a brand with `blade:{s:'circle'|'oval'|'shield'|'arch'|'rect',n:'Short name'}` also gets a two-sided hanging sign on an iron bracket, square to the street. `bldg` hangs it automatically off the corner pilaster at the end away from the door (`bladeSide:1` flips it, `blade:false` skips it) and narrows the fascia sign to keep that corner clear. Elsewhere, call `bladeSign(parent,text,x,y,z,rot)` (the tavern does). Only some businesses get one, on purpose (six: Pawn & Loan, Westhaven Cycles, Holy Donut, Quack's Rx, Plume & Ink, Murphy's Tavern). A blade suits an old-fashioned trade sign; don't put one on everything.

## Facades (12-09)
`game/src/01z-facades.js`: no two businesses on a street look alike. `bldg(...,{fac:{...}})` skips the stock pilasters, storefront, windows, cornice and fascia sign and hands the front to `fcdBuild`. The door stays at `along*.3`, because interior doors are placed from it.
- `st` (style): victorian, deco, mid (1960s), modern, western (false front and porch), colonial, dive, cottage, shopfront, box, civic (stone portico, steps, pediment; `flag` adds a flagpole), brutal (1970s concrete fins, canopy; `lamp` is a globe colour), firehouse (`bays:[[x,w,h]]` get stone arches; `noFront` skips the storefront, `door:'none'` the door). Each has its own frame, door, upper windows, parapet and ornament.
- `disp`: what's painted in the windows (diner, pawn, bikes, clothes, bakery, donut, rx, laundry, books, bar, realty, plywood, default). These are lit at night.
- `win`: plate, grid, arched, bay or blocks. `door`: double, glass, steel, arched or wood (`doorCol`). `upper`: sash, arched, ribbon, tall or none.
- `sign`: board, letters (`lh`, `stroke`), neon (`backer:false` drops the dark board), roof (letters on a steel frame), or painted (`sub` adds a second line).
- Extras:
  - `neon:[[text,colour,face]]`: window neon.
  - `pylon:'DINER'`: a 1960s vertical sign with bulbs and a star.
  - `ghost:{side,lines,...}`: a faded ad painted on the side wall.
  - `bars`, `awning`, `date` (Victorian pediment).
- Heights vary on purpose: Sunny's is 4.8 m and Feathers & Threads is 10.8 m. Holy Donut must stay at 5 m, because the roof donut sits on it.
- `fcdSite(bg,x0,x1,z0,z1,o)` builds a construction lot: slab, steel frame, block walls, scaffold, fence, signs, dumpster, toilet and a tower crane. The strip mall's west lot (x 1–10) uses it.
- Has a facade: Main row (Sunny's, Pawn, Cycles, Feathers), the six strip-mall shops, Sterling Realty, Gas-N-Go, Westhaven Inn, The Lucky Duck, Burger Barn, the police, fire station, school, animal control, Greenleaf Gardens, the community center and the mall. City Hall, the tower, warehouses, farms and the mod shop keep their own fronts.
- Front walks (29v): every BLDR building with a front gets concrete from its face to the nearest paving. A gap of 6 m or less is paved edge to edge, a longer one gets a 2.6 m strip along the face and a walk from the door. They're in `FRONTW` (01), so `onPave`/`groundY` see them, and scenery standing on them is hidden.

## Model studio (12-09): `29z7-models.js`, `game/models.js`, `tools/story-tree/models.js`
In the Story Tree, the 🧱 Models button opens a small 3D editor. It loads `game/index.html?film` in a hidden frame, so every model except props comes straight out of the game.
- Library:
  - Props, made from scratch out of primitives: box, sphere, cylinder, cone, ring, capsule, wedge, panel.
  - Anything already edited.
  - The goose, every named townsperson and every named animal (`HONK_MODEL.list()`).
- Tools:
  - Click or list selection and a move/turn/size gizmo (W/E/R, local/world, snap).
  - A number inspector, colour with swatches, shine and metal (added parts only).
  - Add a shape onto the selected part, copy, and mirror. Mirror moves to the L/R twin joint when the parent is named …L/…R.
  - Delete: removes an added part, or hides a game part.
  - Undo/redo, a .glb download, and Export models.js.
- How a game model gets in:
  - `HONK_MODEL.glb(kind,id)` exports the live object with GLTFExporter (loaded from jsdelivr on first use).
  - Outlines go out named `__outline` and earlier studio adds as `__studio`; the studio hides both.
  - The figurine rig's joints lend names for the trip (Hips, Chest, Neck, Head, HipL/R, KneeL/R, FootL/R, ShoulderL/R, ElbowL/R, HandL/R, Body).
  - Each node's userData is swapped for `{k: its child-index path in the game, hid:1 if invisible}`. The studio keys everything by `k`, not by counting children, because GLTFLoader wraps a mesh of several materials in an extra group. `HONK_MODEL.check(kind,id,[[k,'m'|'']])` lists paths that don't resolve; the goose, Ed and Gloria came back 0 missing.
- Data: one db doc per model, `proj/model_<kind>_<id>`:
  ```
  {model:1, name, base:{kind,id}, edits:{k:{p,r(rad),s,c,h}}, adds:[{id,prim,parent:k,p,r,s,c,rough,metal,name,h}], price, desc}
  ```
- Export writes `window.HONK_MODELS={goose,people:{id:E},animals:{id:E},props:{id:{name,price,desc,adds}}}` into `game/models.js`. Replace the whole file.
- In the game, `mdTick` runs every 2 s from 30-health.js:
  - It applies edits and adds with `mdApply` (once per root, re-applied when a figure is rebuilt).
  - Props become NESTIA catalog items `md_<id>`, with a magazine spread ("Studio Exclusives") and an SVG drawn from the parts.
  - `buildFurn0` hands `md_` ids to `mdFurn`.
- Limits:
  - A person's body is one skinned mesh with one atlas texture, so the studio won't recolour it. Dress people by adding shapes to joints.
  - Joint turns get overwritten by the game's walk and sit animation. Scale and added shapes stick.
  - Items that aren't worn (hats, sunglasses) show as "(not worn)" and stay hidden.

## Dev reports 12-10/11 and The Royale (12-11)
- Sidewalks:
  - `swBlocked` (29v) now ignores a wall that only reaches the back 0.6 m of a sidewalk cell. Shop faces sit 0.5 m into the strip, so the Main row, Sunny's west side and Sterling Realty had lost their sidewalks.
  - Small things (area < 1.1 m², such as bike racks and benches) stand on the walk instead of cutting it.
- Maple Tower now faces west onto the x=36 street (`front:'w'`). `aptDoor` takes `face:'w'`. The penthouse door/out moved to x 43.4/41.8, z −101, and Candice waits at `out` for a penthouse showing.
- City Hall stands on a plinth `CH_UP` (1.12 m, 01-world):
  - The building and portico are in a group raised by `CH_UP`.
  - A stone base is a collider of that height, with three steps (colliders .28/.56/.84 high, x 103–137) and cheek blocks with stone balls.
  - The City Hall fire pull is on the portico wall (`PULLS` entries take `y` and `f`, the facing).
  - Interiors' `out` can carry `y`, so leaving CHI puts you on the plinth.
- `interior()` numbers its slots with its own counter, not `INTL.length`. The shared house (29r) leaves INTL after it is built, and the next interior used to land in its room (with its sofa and bed).
- **The Royale** (`29u5-theater.js`, must sort before 29v so its front gets a front walk):
  - Location: x 66–86, z −62.5…−48.5, on the east end of the old lot behind Main Street. The lot is now x 40–64 with 3 parked cars.
  - Front:
    - A fan crest with ROYALE in red neon.
    - A white soffit canopy with bulbs, and marquee boards (front plus two angled ends) with THEATRE neon on the corners.
    - Chevron pilaster panels, four lit poster cases, a ticket booth, and a red carpet with stanchions.
  - Interior `theater`: a 14×20 lobby and auditorium. The screen is a CanvasTexture (`TH.cv`, drawn by `thFrame`). There are 40 seats with critters in about half.
  - Opal (`OPAL`, bizOwner) sells a ticket ($8) for the film of the day (`TH_FILMS[(day-1)%5]`) and popcorn ($4).
  - `thStart` seats the goose in the aisle. A film runs `TH_LEN` (40 s) and moves the clock 2 h. Walking more than 2.2 m away ends it.
  - Finishing a film gives the `cinema` and `relaxed` buffs and +10 health. `SAVE.films` logs the films seen.
  - Hours: noon–1 AM. It can be robbed (`ROBPAY.theater`).
  - `thUpdate` hooks in by wrapping `bizUpdate`.

## The map is a photograph (12-11): `29zn-mapbase.js`
- The first time any map is drawn, `mapBasePhoto()` renders the town straight down onto the map's base canvas. It runs from a wrapper around `mapMarkInteriors`.
  - It covers x/z −300…300 at MAPK px per metre, in 4×4 ortho tiles through the main canvas (resized for the moment, then restored).
  - It renders at noon, with no fog or sky, and with people (anything skinned), animals, cars and parked cars hidden.
  - Far-culled things (layer 1) come back for the shot.
- After the photo:
  - Outside the town and annex is dimmed.
  - BIG names are fitted to their building's width. Enterable buildings get no BIG name: they are painted orange by `mapMarkInteriors` and named by the big map's places layer.
- The hand-drawn base in 14-camera-hud-map.js still runs at load, but the photo replaces it. Nothing needs updating when the town changes.

## North-west rework (12-11, from the user's annotated map)
- **Lake Westhaven, the trail and Sunfield Commune moved 40 m north** (LAKE z −206, TRAIL rebuilt in 01, commune z literals in 29zc). The town edge now reaches further north only on the west half: `NWX={x0:-EDGE_X,x1:0,z0:-240,z1:-EDGE_N}` and `edgeN(x)` (01). `anxOut`, the edge colliders, tree/ground-cover scatter, the goose clamp, the terraces' barrier split (29z4) and the map dimming all use it. The east half's edge (EDGE_N 196, Terrace Row) is unchanged.
- **Lakeview Drive**: RSEG `['h',-150,-145,-14]` plus connectors `['v',-145,-150,-OZ]`, `['v',-14,-150,-OZ]` (v segments go low→high z, or RRECT inverts). 14 houses (02, dist2 'lakeview'). The knoll that sat on the new street moved to (−30,−197). Trailhead is now at x −4.
- **Mini golf** moved into the middle of the north-west block (shift dx 25, dz 6 in 22 → x −65…−39, z −86…−66), reached by a walk from the hospital car park. Two houses (x −47, −31, z −106.5) took its old spot.
- **Westhaven General** (`HOSP` in 02, interior/owner in new `29zo-hospital-block.js`): faces the x36 street, ER canopy + ambulance on the north end, car park out back (HOSP.lot). Nurse Ines: $30 heal to full + rested.
- **Pools**: only houses in `POOLAT` (02) get one, 1.6 m behind the back wall, inside a free-standing barrier (1.3 m, pickets 9.5 cm apart, rails on the pool side, self-closing gate that swings out; POOLGATES animated in 29zo). Back yards in POOLAT are kept clear of trees before the scenery pass.
- **Miller Farm removed**: five houses on the z26 road; Farmer Joe keeps a coop and wire run out back (−128…−104, 50…62), so his and Henrietta's quests still point at real things.
- **Animal Control block quartered**: AC (−54…−38, 98…110) + truck yard; Pawsitive Pet Supply (Gloria), Westhaven Tax & Notary (Marge, refund once a day), Twice Owned Thrift (Barb, mystery bag). ACHQ is now (−46,103); Chad idles on the z120 sidewalk.

## Map icons (12-11)
- Place names on the minimap and big map are now emoji badges (29zp-map-icons.js). `MAPICON_RULES` maps name regexes to icons; `MAPICONS` is built once from interiors, BIG signs and a hand list of extras (lake, trail, golf, lots).
- Ring colour: orange = enterable, amber = home, dark = other. Big map hover shows the name (near()). Homes appear as icons at zoom ≥2.6.
- Baked text labels were removed from 29zn (mapbase) and 14 (drawMap); add new places to the extras list in 29zp instead of drawing text.

## Town personality pass (12-12): `29zq-landmarks.js`, `29zr-town-art.js`, `29zs-town-calendar.js`
Shared plumbing lives at the top of 29zq:
- `LMSPOT`: T-key spots `{x,z,r,p,act,ok?,y?}`. One wrap of `lifeTalk`/`lifePrompt` serves them all (NPCs facing you win).
- `LMICONS`: extra map badges, appended to `MAPICONS` by a wrap of `mapIconsBuild`.
- `lmTex(W,H,draw,fams)`: a canvas texture that redraws when its web fonts load (`lmFontsLoad`, run once at the end of 29zq).
- `lmClear(x0,x1,z0,z1)` removes scenery trees in a rectangle. `lmClearVeg` (29zs) removes instanced grass tufts and wildflowers.
- `lmPlaque(p,x,z,ry,title,text)`: a brass plaque on a post, readable with T. `lmNight()` is 0…1.

29zq, landmarks:
- **Water tower** `WTOWER` (100,−141): catwalk PLATs, plus T to climb or come down. It says WESTHAVEN on the tank, not honk.
- **Dam**: gatehouse with the lit WESTHAVEN DAM · 1938 sign, painted spillway, an overlook with coin binoculars (`LMSCOPE`, $1, which wraps `camUpdate`).
- **St. Brendan's bells** (`LMBELL`): hourly 7–22, in tune (G4 E4 D4 C4, then G3 strikes). They skip Sunday 8–11, when the old bells already ring.
- **Motel neon** (`LMNEON`): WESTHAVEN INN with a dead N, a flickering letter, NO VACANCY that can't decide, and a buzz at night.
- **Mayor's Oak** (`LMOAK`), on the cul-de-sac island, has a tire swing. **The RV** is half-sunk in Lake Westhaven.

29zr, art and street detail:
- `SAVE.lmInf` (infamy) rises with every `DET.chaos` point and decays ×.85 a day.
- **Graffiti** (`LMGRAF`, 16 wall spots): tags go up at night as infamy grows, get painted over by day, and the painted patches stay (`SAVE.lmGraf`).
- Greetings mural on Feathers & Threads, ghost signs, commune rocks, a bottle peace sign and a bottle tree, plaques, the bulletin board (`LMBOARD`, five flyers a day), sneakers on a wire, the locked bike frame, the fish mailbox, and memorial plaques on the river walk benches.
- Main Street dressing (acorn lampposts with banners and baskets, string lights, painted crosswalks at the 90), painted utility boxes and hydrants, and manholes with the town seal.

29zs, things that come and go:
- **Farmers' market** (`LMKT`): Saturday 8–1 on Holloway Dairy's gravel yard by the road (east annex, x 232–253, z ≈71.6), facing north.
  - Five stalls with vendors. T buys food through `spendCash` + `spawnFood`.
  - Merged meshes, vendors and colliders are toggled by `lmMktSet`.
- **Mallards field** (`LMAL`): behind the community center, home plate (72,−159), outfield to the north.
  - Bleachers and dugouts collide through small grid boxes, because one rotated box would shove the goose to its edge.
  - Friday 18–21:30 is a home game: lights, emissive grass and dirt, a crowd and players (merged dummies, `lmDummy`), organ and crowd sound, and a toast.
  - The scoreboard redraws from `lmMalState()`. The record is always 1–N (the one win was a forfeit).
  - GO MALLARDS pennants hang in downtown windows. The mascot is a mallard, not a goose.
- **Seasons** (`LMSEA`, `lmSeaKey()`):
  - Pumpkins on porches for yday 1–7. They are instanced, and the carved ones glow at night.
  - Wreaths and a plaza tree for yday 13–24. Flags for yday 38–41.
  - One lawn inflatable near the oak changes with the season, sags from 5 pm to noon, and is a heap until 5.
- **Goose-proofing** (`LMPST`, `SAVE.lmProof`): stages at infamy 40/120/260/480, built once and never removed.
  1. NO GEESE signs.
  2. Owls on the diner-row roofs and a scarecrow.
  3. Bird spikes on the roofs and plaza benches.
  4. Netting over the storefronts and GOOSE WATCH signs.
  - `lmRow()` finds the diner-row buildings from CL.
- Test note: setting `G.time` backwards in a harness rolls the day over, and `H.step` barely advances `DET.slowT`. Call `DET.slow.forEach(f=>f())` directly when you render these.

## Maple Tower, modern (12-12): `29zt-maple-tower.js`
The user disliked the old office-texture tower ("doesn't read as glass") and sent a modern apartment reference. In 02 the tower is now a plain dark core (`0x555c64`, 25.4 m, `windows:false`, `map:null`) with the new `bldg` option `noTank:true` (skips the random rooftop water tank). 29zt dresses all four faces: white full-height corner fins (colliders), a glass lobby with a fascia band for the sign (door gap on the west face at the existing aptDoor), then per face light grey panel strips at the ends, 3–4 floor-to-ceiling glass bays with light projecting slabs, side returns and glass railings (each balcony is a PLAT), and warm wood slat strips between bays. Glass is metallic/low-roughness so it reflects the PMREM sky; one material (`glassL`) is in `windowMats` so a share of apartments light up at night; `glassC` is "curtains drawn". Everything is merged with `mergeStatic`.

## Town expansion (12-12): Southgate, the east side, Heron Court, road paint
- **Bounds.** `EDGE_Z=OZ+156` (276): the south edge moved out 130 m. `NWX.z0=-300`: the north-west reaches 60 m further. Everything that clamps to the edge (walls, scatter, goose, maps, mountains) reads these. The far mountains also keep their feet out of NWX now.
- **Road constants** (01, before RSEG): `SZ1=180`, `SZ2=240` (two new east–west streets), `EX1=252`, `EXM=204` (east-side north–south streets), `EXZ=128`. The x ±150, x −60, x 0 and x 90 streets run south to SZ2; the z75 street runs east to EX1.
- **Holloway Dairy moved south-east** by `DAIRY_DZ=120` (01). Every dairy z coordinate adds it: 29q (buildings, map rects, ANXL lanes), cows and pen (02), loose cow (29t), `COWHOME` (29z9), tractor (29d), Saturday market (29zs). The dairy apron meets the z180 street.
- **Southgate** (02, `dist2('southgate')`, after Lakeview): rows of houses on Larkspur Ave (z168.5/191.5), Thistle Ln (z228.5/251.5) and the x 105–135 blocks. Larkspur Park (x −54..−6, z 126..174) has a gazebo, a playground and benches. Shop rows sit at x 7–83, z 127–198, plus Lucille's diner at x 100–122. `SG.shops[id]` records each storefront's rect and front.
- **East side** (old dairy land): Pasture Ln houses (z116.5/139.5/168.5, x 163–236), Tri-County Feed & Seed, Video Vault, Sleepy Pines Motel.
- **29zu-southgate.js**: 10 enterable businesses, `SG_IN[id]` → interior `'sg_'+id` (bowl, pizza, clip, books, records, wok, diner, feed, video, motel). Each has an owner behind the counter (`SG_EARL`, `SG_GINA`, …), a deadpan menu and "Rob the register". New buffs: `groomed`, `wellread`, `grooving`. The file registers the shops with the residents (TWNP, TWN_EAT/SHOP/OUT/JOB), moves up to 6 workers to them, and adds map icons. Dental, print, insurance, keys and fabric are facades with icons.
- **Heron Court** (02, `dist2('heron')`): the lake moved another 60 m north (`LAKE.z=-266`, TRAIL re-routed, lake gaggle at z −244, weather-station PLX moved, knoll moved to (−60,−232)). New streets: `['v',-14,-200,-OZ]`, `['h',-200,-129,-14]`, `['v',-129,-200,-150]`. Houses at z −188.5/−211.5. The Lakeview house at (−129,−164) moved to (−113,−211.5) and kept its HOUSES index.
- **Residents** (29l): 32 extras (was 20). Homes are spread across the whole HOUSES list (`floor(i*homes/people)`), so the new streets are lived in. TWN_STREET names the new rows.
- **Road paint: `29zv-road-lines.js`** replaces the old centre dashes in 01 and 02. It merges RSEG plus the inner ring into whole streets and finds junctions and their legs. Then it paints:
  - double solid yellow on z ±120, z 75, z 180, x ±150 and x 90; dashed yellow elsewhere;
  - white edge lines 3.2 m from centre;
  - at every junction with 3 or more legs: a zebra crosswalk (4.9 m out) and a stop bar across the approaching lane. Traffic keeps right: +x traffic is on the +z half, +z traffic on the −x half.

  It skips Main Street's own painted crosswalks at (90,−26) and the ring's three mid-block crosswalks. All paint is two InstancedMeshes at y .022. Add a street to RSEG and it gets painted.
- **Load time.** `frame()` (30) skips title-screen renders until `document.readyState` is complete. In software GL that halved page load (about 31 s to 16 s), which had pushed the sims past their 30 s reload limit.

## House eras (12-12): `00e-house-eras.js`
Westhaven's backstory: it was farmland, and in 1962 the Holloways sold to a developer (Pinecrest Homes), who built the old core streets with ranches. Every house now has an era (`HOUSES[i].era`), chosen by `houseEra(x,z)` from its neighbourhood plus a hash of the lot:
- `farm`: an original farmhouse with a full porch and a weather vane (mostly on Pasture Lane by the dairy).
- `ranch`: a 1960s Pinecrest ranch with a low roof, an in-line garage, a picture window, iron posts, and sometimes a breeze-block screen. It's most of the old core.
- `split`: a 1970s split-level (Lakeview Drive).
- `trad`: the 80s–90s rebuilds, which are the styles house() always made. `trad90` is the Southgate two-storey bias.
- `modern`: a 2010s–20s teardown with a flat or shed roof, a cantilevered upper box, glass and wood.
- `modfarm`: a 2024 "modern farmhouse" (Heron Court).

`house()` (01) runs `HB[era]` builders for ranch, split and modern. Every other era runs the classic code with `HO[era]` overrides. Every era keeps the front wall at local z=4, the door at local x=1.5 (wreaths, residents' doors and porch decor rely on it), and the driveway or garage at x=−3.6. Builders return `{W,H,body,roof,cols,pl,beds}`:
- `cols` are local collider rects, each with a `top(lx,lz)` function; house() turns them into world `addCol`s.
- `pl` is the stoop PLAT.
- `beds` are the flower beds.

## The sitcom row (12-12): `01zz-sitcom-lots.js`, `29u9-sitcom.js`, `29zw-sitcom-spots.js`
Nine Easter eggs the user picked from a list of famous sitcom buildings. They are lookalike nods with changed names: never a real
show name, character name or logo.
- **Lots** (`SITLOT`, 01zz) are `occupy()`d before 02's scenery pass so no trees grow in them. 01zz also adds the BRANDS sign faces
  and two LOGOS (`cloud`, `banana`).
- **Buildings** (29u9, `dist2('sitcom')`) go up after 02 and before 29v, so the front-walk pass paves to them and the map photo
  shows them.
  - West Road (the west side of the x−150 street, front 'e'): Duke's in the old WILLETT'S HARDWARE store (z32–46); Bert's Burgers
    (z49–57), with a sandwich board whose canvas `tveBodPaint()` repaints daily from `TVE_BOD`; So It Goes Funeral Home (z58–68);
    Monty's (z72–86), with two big neon RESTAURANT signs.
  - On the z75 street east of the boat launch: Dunmore Paper Company (182–204, z50–61) and Cloud 8½ with its car park (220–256, z48–60).
  - Shrewd Farms (beets, B&B, scarecrow, barn) at x162–184, z196–256, beside the dairy.
  - Greendell Community College (portico, paintball splatter, the founder statue, Study Room G) east of the lake at z−292…−279.
  - Bluff's Original Frozen Banana on a boardwalk on the lake's south shore (−88, −241.5).
  - The Dunfee house is the existing Southgate trad90 at (−30, 191.5): a name plaque by the door and a crooked loose front step.
  - The Sampsons' house (42, 228.5, face +z): a hand-built peach two-storey with a hip roof, arched bay windows, a gabled garage,
    a TV aerial and two parked cars (lilac sedan, orange SUV). `HSKIP` in 01-world makes `house()` leave that lot empty; the block
    pushes its own HOUSES entry. Anything added to the sitcom group must go in **before** `mergeStatic(bg)`, or it never reaches the scene.
- **Rebuilt from the user's reference pictures:** Bert's Burgers (custom lime/yellow Italianate front), Dunmore Paper (grey panel
  box, beige base, blue window ribbon, WESTHAVEN BUSINESS PARK plaque, no company sign), the banana stand (tall faceted banana,
  booth with shutter menus, shaped sign repainted once its web fonts load), Cloud 8½ (peach stucco superstore with white siding,
  cloud-logo entrance tower, glass front, canopies on tie rods, a Garden Center wing with its own tower and a gazebo yard, a car park
  strip with a cart corral and a scissor lift; its interior door moved to the tower at x 244). The game's lighting washes colours out, so the base
  colours are set darker and more saturated than the reference on purpose.
- **Interiors** (`TVE_IN`, ids `tv_*`) for Duke's, Bert's, Monty's, Dunmore and Cloud 8½. Each has an owner (Duke, Bert, Nikos,
  Mitch, Doug) with a menu and is robbable (ROBPAY), and each is registered with TWNP so residents eat, shop and work there.
  Dale (Shrewd Farms) and Dean Fennimore (Greendell) stand outdoors.
- **29zw** holds the LMSPOTs (peck the banana stand's walls once a day for cash, the sign in its window, knock at the funeral home,
  Study Room G, try to fix the Dunfees' step), the map icons, and a DET.tick that repaints the burger board, makes the Cloud 8½ PA
  speak while you're inside, and clunks the Dunfees' step (with a toast once a day).

## Westhaven Sand & Gravel (12-12): `29zx-gravel-pit.js`
- A quarry cut into the hills east of the annex, south of the highway: `PIT` in 01-world (x 271–322, z −114…−44, gate x 292–304).
  `inPit()` opens it everywhere the town's edge is enforced: `anxOut` (terrain stays flat), the goose clamp in 13, the annex tree
  belt in 02 (the tree's `rand` is still drawn before the skip so the seeded town doesn't shift), the map un-dim path (29zn),
  the big map's east edge (29y) and a gap in the highway guard rail at the gate (29ze).
- **The site is built inside `withSeed('gravel-pit',…)`** and the machines inside `withSeed('gravel-pit-machines',…)`. The world
  is built from one seeded random stream; any new `rand()` at build time shifts everything after it (sim9 lost "fivealarm" until
  this was done). Do the same for any new district.
- Stepped rock benches on the south and east (invisible walls behind them), a fenced berm on the west, a scale plate and scale house,
  the crusher plant (hopper on legs at `GP.hopper`, jaw crusher, a conveyor whose belt texture runs while `GP.crushT>0`, the finished
  cone `GP.coneP`), fuel tank, light tower, toilet, cones, parking lines. Gord the foreman (`GP_GORD`, bizOwner outdoors) by the door.
- Seven machines in VEH2 (`excavator loader skid dozer dumptruck haul roller`), all `vehOpen`, `nofuel`, and `pit:true` — taking one
  is not theft (11-responders-driving skips the GTA chaos for `c.pit`). `GPM` lists their types. A driveUpdate wrapper puts the
  goose at each machine's `seat` marker (the excavator's turns with the cab). `spKey`/`spHint2` are wrapped for their keys:
  excavator R/F boom, Z/C swing, E dig/dump; loader and skid steer R/F arms, E scoop/dump (driving into a pile with the bucket down
  also fills it); dozer R blade (pushes piles, OBJS and parked cars; scrapes new piles off the pit floor); dump and haul truck R bed
  (dumps at the top of the tilt via `gpTruckDump`); roller R vibration (flattens small OBJS). Tracked machines turn on the spot.
- Gravel is counted in scoops. Piles are cones in `GP.piles` (`gpPile`, `gpTake`, `gpPileAt`, `gpGroundY`); the fixed stockpiles
  never vanish. `gpDig` takes from a pile, the pit floor (endless), or a town lawn (dirt, chaos); asphalt refuses. `gpDump` checks, in
  order: the hopper (`gpCrush`, $2 a scoop, grows the cone, counts `SAVE.gp.n`, a post at 50), a truck bed (bed-local box test),
  a person, a parked car, then the ground. The scale toasts a weight for trucks that stop on it.

## Westhaven Beach (12-13): `29zy-beach.js`
- The beach opens the river valley west of town on the north bank: `BCH` (x −264…−EDGE_X, z −56…24) and `inBch(x,z,m)` in 01-world. `anxOut` flattens it, the far-mountain clamp skips it, 13-goose-update clamps the goose to it, and 02's edge wall is split around it, with new walls on its west, north and south sides. The 03 `INST` filter (before `buildInst()`) removes instanced trees and grass from the sand. 29zn and 29y draw it on the maps.
- Everything is built inside `withSeed('beach',…)` (and `'beach-boat'`), so the town's random stream is unchanged.
- Gotchas:
  - The sand uses vertex colours (wet sand is darker), so it goes straight into `scene`; `mergeStatic` drops vertex colours.
  - 01's `mergeStatic` wrapper also throws away any mesh standing in the riverbed (`rvWet`), unless it's tagged `userData.rv`. The dock pieces are tagged.
  - Things that move (people, buoys, gulls, sandcastles, items) go in `BEACH.grp`, which isn't merged and is only shown near the beach.
- What's there:
  - Boardwalk (PLAT), entrance sign ("IT IS A RIVER. WE ARE AWARE."), and the rules board (LMSPOT).
  - The Sandbar snack shack, run by Dot (`bch_dot`): hot dogs, snow cones, fries, lemonade, sunscreen, beach ball, towel.
  - Restrooms, and an outdoor shower ("Rinse off": `LF.hyg` +35).
  - Trent the lifeguard (`bch_trent`) and his tower.
  - Dock with the swan pedal boat (`VEH2.swan`, `boat`, `pit`), volleyball net and ball, fire pit, a buoy line, and 5 sandcastles.
  - 8 sunbather spots, each with an `owner 'beach'` item, plus 4 gulls.
- Behaviour (all in `DET.tick`/`DET.honk`):
  - Sunbathers flip over now and then, and jolt up if you honk at them.
  - Sandcastles flatten when walked or driven through, and come back each day.
  - Taking someone's beach item is chaos 2, and Trent whistles if he's close.
  - Swimming past the buoys gets you whistled at.
  - Gulls swoop on food you're holding on the beach and take it (`dropHeld`).
  - The beach empties at night and in the rain.
- 04 `objMesh` added the `beachball`, `towel` (`f.tint`), `sunscreen` and `sandpail` items.

## Westhaven Hills Country Club (12-13): `29zz-country-club.js`
- The club is south of town (`CC` in 01-world: x −230…190, z 496…860, gate at x −30). Club Road (`CCRD`) leaves the south edge at x −60 and winds about 300 m down a wooded valley.
  - `ccRoadQ`/`ccRoadD` find the nearest road point. `ccZone`/`ccClamp` keep the goose on the road or in the club (13-goose-update).
  - `anxOut` flattens the club and the road. The 02 south edge wall has a gap for the road. The 03 `INST` filter keeps trees off it.
  - The maps extend south to `MAPZ` 900 (14, 29zn, 29y). The base canvas is taller and keeps the same x/z mapping.
- Everything is built inside `withSeed('country-club'…)` and the other `cc-*` seeds. The static parts are in one `mergeStatic(bg)`. The parts that move are in `CCX.grp`, which is only shown near the club.
- What's there:
  - The gate, with Desmond (`cc_desmond`: a $400 membership or a guest pass for the day) and a boom arm. The arm stops cars coming in unless you're a member or a guest. Hitting it at speed snaps it (chaos 2, back the next day).
  - The roundabout fountain, the parking lot of luxury cars (`lux` set for the chop shop), and Topher the valet.
  - The clubhouse: portico and terrace with members. Its Grill Room (`CCGRILL`) has Lloyd the bartender. Prices double unless you're a member or a guest. There is "Put it on my tab" and a register you can rob.
  - The pro shop, with Chip (`cc_chip`): a round, a range bucket, lessons (each makes the swing meter slower), balls, a 7-iron and a register.
  - The cart barn (golf carts are `pit`, so taking one isn't theft), the pool (`POOLS`), the tennis courts (a rally that a goose can get in the way of), and the range with its ball picker.
  - Nine holes (`CCH`, par 33), three ponds (`WATERS`, so they're swimmable), and Reginald the swan on the big pond.
- Golf (`MG.on='cc'`, `ccg*`). The aim is the goose's heading. Click starts the power meter and a second click stops it. The white line at 87% is full power; past 90% adds a random hook.
  - The club is picked from the distance. On or near the green it's a putter.
  - The flight has drag and wind (shown in the HUD). The bounce and roll depend on the lie (`ccLie`, `CC_FRIC`).
  - Water or out of bounds costs a stroke and you play again from where you hit. A ball that stops within 1 m of the cup on the green is a gimme. Nobody takes more than par+5 on a hole.
  - The ball cam wraps `camUpdate`. After each shot you walk to the ball or drive a cart to it; if you don't, the screen fades and moves you there.
  - The scorecard pays side bets (`addCash`). The best round and best range distance are kept in `SAVE.cc`.
- Members say things when you're close. Honking in a golfer's backswing shanks their shot (chaos 1). Honking also stops the tennis and sets off the terrace. Reginald hisses and pushes you off his pond.

## Front yards (12-14)
- `house()` (01) builds each house `HYARD` (6) m further back than its lot's z, so most front lawns now run 10–13 m to the sidewalk.
  - A house moves back less (`roomy`) when the space behind it has a road, a sidewalk, the town edge or a collider.
  - The driveway, front walk, mailbox, wheelie bin and `occupy` strip all stretch to meet the street.
  - `HOUSES` entries keep the built centre in `z`, the lot in `lz`, and the setback used in `yd`. Anything that looks a house up by its lot z must use `lz` (moveSpot, rowHouses, POOLAT, TWN_STREET, the sitcom lookup).
- `interior()` (18) moves a door made at a house's old front back with the house, along with its `out`/`win` spots (`noYard:true` turns this off). That covers the listings and the story houses.
- The terrace houses (29z4) set `HYARD=0`, because the terraces are only 13 m deep.
- Miller's Meadow's strip and the Mayor's Oak moved 4 m north (Z 93). The south row backs onto a road and can't move back, so the street came to it.
- Lot 7 on Edge Road had a house standing on it. That house is gone, and the lot is centred at x −121.5. The fixer-upper listing now points at its house at x −135, which moved there earlier.

## Bowl-O-Rama & Skate (12-14): `29zzb-bowl-skate.js`
Southgate's bowling alley (`SG_IN.bowl`, interior `sg_bowl`) rebuilt as one 44 x 30 m hall. 29zu no longer builds the
old 18 x 14 room or Earl; it draws the same 2861 `Math.random()` numbers instead, so every later file's seeded build is
unchanged. If you ever change that block, re-measure the count or wrap things in `withSeed`.
- **Lanes (left).** 8 lanes at local x `BS_LX(i)`, foul line `BS_ZF=3`, pins 14.5–15.3 m down. Each lane object in
  `BS.lanes` runs its own 2D physics in lane space (u across, v down): `bsPhys` (ball 7 kg, pins 1.6 kg, impulses,
  wobble → maybe fall, gutters, kickbacks at ±.9, the pit at v>16.2), states `ready → roll → settle → sweep → ready`
  (`ghost` = disturbed rack, swept without scoring). Scoring: `bsAdvance` (frame/ball/tenth frame), `bsScore`, `bsMarks`.
  Monitors are canvas textures redrawn by `bsMon`. Lane 4 (index 3) is `broken`. Lane 6 (index 5) is haunted: idle pins
  fall on their own; if you bowl there it sometimes knocks one more over after the roll.
- **Regulars** (`BS.bow`, lanes 1, 2, 5, 7, 8) bowl their own games forever. Honk during their approach → gutter + chaos.
- **You bowl** via Earl (MG.on `'bowl'`, `BS.game`): walk to aim, turn to angle, click, click at the line (past 90% it
  hooks). Ball cam wraps `camUpdate`. Foul line pushes you back. Game over → scorecard, `SAVE.bowl.best`, league pot
  (100+ $5, 150+ $15, 200+ $40, 300 $300). Walking down a lane into the pins knocks them over (chaos 2).
- **Rink (right).** Rounded rectangle `BS_RK` (`bsSd` signed distance, `bsPath`/`bsAt` for skater paths) with a gate
  gap on the front edge. On the rink floor with skates on, `goose.glide` is set; 13-goose-update then moves the goose by
  momentum (`goose.skv`), coasts, walks 30% faster and sprints on half the stamina. The rail is enforced in `bsRink`
  (bounce + bonk). Bree rents skates (`SAVE.bsRent` remembers your previous feet item; they go back when you leave).
  DJ Rollo's modes (`BS_MODES`: all / couples / reverse / speed) change every ~80 s or for $1. Seven skaters fall over
  when hit or honked at. Dakota races three laps for $5 (win $15, `SAVE.bowl.races`), laps counted by angle.
- **Lobby.** Earl (shoes, lanes, robbable), Wanda (snack bar), Bree, three arcade cabinets and a claw machine (DET.peck
  / DET.prompt, `plush` object in 04). Exterior neon now says ROLLER SKATING.

## Highland Hill (12-18): `29zzc-highland-hill.js`
The player's real neighbourhood (Lowell, MI), laid out from their aerial photo and Street View shots. South of town, east
of Club Road; High St (`HHRD`, a spur off `CCRD`) comes into the loop's south-west corner, as High St SE does.
- **Hooks in 01-world.** `HH` rect, `inHH`, `HHRD`/`hhRoadD`/`hhRoadQ`; `ccZone`/`ccClamp` keep the goose and cars in the
  rect or on the spur; `anxOut` flattens it; the mountain radius check skips it. Trees cleared in 03:57 and in 29zz's
  valley list; 29zn's map photo cuts it out and strokes the spur.
- **Layout.** `hhP(px,py)` maps photo pixels to the world (HH.s m/px, about 0.85 real size). `HH_LOOP` is the street
  centreline in photo pixels (closed centripetal Catmull, `HHX.loop` sampled). No sidewalks, like the real one.
- **Houses (`HHX.houses`, 52), placed lot by lot.** `HH_LOTS` lists every house where the aerial has it (photo pixels),
  clockwise from High St: `out` is the odd side (1401 first, then 1395, the user's pinned house), `inn` the even side.
  Each faces the nearest point of `HH_LOOP` (re-traced through the midpoints between facing rows); setback at least 14.5 m.
  `HH_SPEC` holds the houses from the user's Street View shots, in the order the user gave them (going round to the left):
  colour, gable colour, door, shutters, stone (`lime` for 1395), flag, house number, and extras (`maple`, `rocks`,
  `pumpkins`, `welcome`, `rv`, `pavers`, `redcars`, trees, bin colour). Lots past the list are drawn from the same palette.
  Numbers: odd side 1401−6i, even side 1394 down to 1326 at inner lot 7. The striped parking lot at the top-left is `HHX.lot`.
  Two plans from the photos: `two` (front-gabled two-storey, a one-storey two-car garage stuck out in front with a vent in
  its gable, a porch with one column) and `ranch` (big front-gabled garage, carriage door with a window row, stone pillars,
  side-gabled house behind). Board-and-batten gables, lap siding, white trim, dark shingles. Roofs are hollow chevrons so
  the gable ends show. Some driveways have a borrowable car (`addParked`).
- **The common.** Paths, basketball court (`HHX.hoops`), playground, gazebo, HOA board, benches, trees; woods round the
  outside (`ccForest` in its own group: `mergeStatic` would swallow the instanced trees).
- **Neighbours (`HHX.dyn`, only near).** Two at the hoop, two kids, a dog walker with a bulldog, a mower who quotes the
  bylaws. Honking near a house turns on porch lights.
