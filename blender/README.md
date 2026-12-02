# Character models from Blender

`honk_characters.py` builds the Westhaven cast in Blender (4.2 or newer, tested on 5.3), rigs them to match the game, and exports one `.glb` per character. `tools/pack_humans.py` packs those into `game/humans-model.js`, and the game uses a model for every NPC whose id has one. NPCs without a model keep the built-in procedural body.

## Quick start

1. Open Blender, go to the **Scripting** workspace, open `blender/honk_characters.py` and press **Run Script**.
   - The cast is built in the scene so you can look at it.
   - Each character is exported to `honk_characters/` next to your `.blend` (or `~/honk_characters/` if the file is unsaved).
2. Pack the exports into the game (from the repo root):
   ```
   python3 tools/pack_humans.py ~/honk_characters game/humans-model.js
   ```
3. Reload the game. That's it.

Headless, for scripts or CI:
```
blender -b -P blender/honk_characters.py -- --out ~/honk_characters --only gary,todd
```
`--smooth` exports smooth-shaded instead of faceted.

## Changing a character

Every character is one entry in `CAST` at the top of the script. The keys are documented in the file header. The useful ones:

| What | Keys |
|---|---|
| Body | `ht` height, `bT` torso width, `belly` 0–1, `sh` shoulders, `bA` / `bL` arm and leg thickness |
| Face | `mood` (`grump` / `neutral` / `smile`), `brows`, `mustache`, `beard` |
| Hair | `hair` colour, `hairStyle` (`short` `bald` `curly` `mullet` `long` `bob`), `bun`, `pony` |
| Top | `shirt` colour or `shirtPattern` (`('plaid', a, b, c)` / `('floral',)`), `sleeves` (`long` `short` `tank` `crop`), `print='tbone'`, `jacket`, `vest`, `collar`, `collarTab`, `tie`, `apron`, `lanyard`, `badge`, `pearls` |
| Legs and feet | `pants`, `shorts`, `cuffs`, `socks`, `belt`, `bigBuckle`, `suspenders`, `shoes`, `shoeType` (`sneaker` `boot` `dress`) |
| Head gear | `cap`, `capLogo`, `glasses`, `glassesStyle` (`round` / `cat`), `sunglasses`, `headShades` |

To add someone new, add an entry whose key is their NPC id in `game.js` (`addCast('id', …)` / `addNPC('id', …)`).

## Hand-editing a model

You can sculpt or edit the generated mesh by hand and export it yourself. Keep these rules:

- **Bone names and hierarchy must stay:** `root`, `head`, `hip_0`/`knee_0`, `hip_1`/`knee_1`, `sh_0`/`el_0`/`hand_0`, `sh_1`/`el_1`/`hand_1`. `_0` is the character's right side (negative X).
- **The game only reads where each bone starts.** It moves its own joints there and binds the mesh to them. Bone rotations and poses are ignored, so keep the rest pose: arms down, facing −Y, feet on the ground at the origin, 1 unit = 1 m.
- **Keep it to one or two materials.** The script packs all solid colours into a small palette texture so each character draws in one call. Hand-added materials work, but each one costs a draw call per character.
- **Export glTF Binary (`.glb`)** with *Skinning* on and *Animation* off. Turn on *Custom Properties* if you want the game to keep the faceted look (the mesh has `honk_style = faceted`).

## What the game does with a model

`applyHumanModel()` in `game.js`:
1. Removes the procedural body meshes. Props such as Gary's binoculars and Earl's hat are kept.
2. Moves the rig joints to the model's bone positions.
3. Binds the skinned mesh to the joints.

From then on the existing walk/sit/slip animations, ragdolls, paramedics and hand props drive the model.

## Size

The full cast is about 4.6 MB of `.glb`, or 6 MB once base64-packed. If load time matters:
- Lower `SUBSURF` detail: change `levels = 2` to `1` in the script.
- Set `DECIMATE` below 1. Clothing edges get rougher.
