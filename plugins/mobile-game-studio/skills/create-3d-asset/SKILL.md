---
name: create-3d-asset
description: Turn a photo, several photos, or a text description into a faithful, game-ready 3D asset (.glb) for the Mobile Game Studio, and integrate it into a game. Use for "faz esse objeto em 3D", "turn this object into 3D", recreating a prop from references, fixing one side of a model from a new photo, or putting a custom object in a game as a pickup/interactable.
---

# Create a 3D asset

Deliver a real, reusable 3D mesh that works inside a mobile game — never
a flat photo on a plane. Default delivery: `.glb` (embedded textures when
practical) + a compact asset manifest + multi-angle preview renders.

Examples the user may type (Portuguese or English):

- "Faz esse objeto em 3D e me entrega o GLB."
- "Coloca esse objeto no meu jogo como item coletável."
- "Aqui está outra foto. Corrige a traseira sem mudar o que já está certo."
- "Create a realistic oak treasure chest." (text only)

## 1. Read the reference before modeling

Identify: main masses, silhouette, proportions, thickness, curves,
bevels, openings, seams, handles, surface details, colors, likely
materials. Perspective, highlights and shadows in a photo are **not**
geometry or albedo color — separate them.

Write the asset manifest first, with three lists:

- **Observed** — directly visible in the references.
- **Inferred** — from symmetry, construction, or similar objects.
- **Uncertain** — what another photo or a measurement could resolve.

Infer routine details and start. Ask for another view or a measurement
only when the missing information materially changes fidelity or
gameplay (exact hand fit, unseen mechanical part, logo placement).
Never invent legible logos, labels or engravings; preserve authorized
markings only when readable. Text-only: design a coherent original
object and report assumed dimensions and materials.

## 2. Choose the modeling method from tools you can actually run

- **Parametric / manual hard-surface** (code-generated primitives,
  extrusions, lathe, bevels): furniture, crates, chests, props,
  manufactured parts. This is the default in this studio — see
  `tools/generate-benchmark-chest.mjs` for the pattern: build merged
  geometry with vertex colors / PBR materials and write a valid GLB.
- **Sculpt + retopology / image-to-3D tool**: organic or irregular
  shapes, when such a tool is genuinely available.
- **Photogrammetry**: only with enough overlapping photos **and** a
  compatible tool installed.
- **Hybrid**: generated base shape + manual correction of silhouette,
  openings and scale.

Priority: silhouette and proportions first, material response second,
tiny details last. Model handles/openings/raised edges when they affect
silhouette, parallax or interaction; bake the rest into textures at
gameplay distance. If no mesh tool can run, say exactly that — a plan
or script is not a delivered asset.

Revision requests ("fix the back"): change only the named region,
re-render, and diff against the previous version to prove the rest is
unchanged.

## 3. Export game-ready

- Format `.glb`; keep the editable source (generator script / .blend).
- Scale in meters, **Y up, -Z forward** (glTF convention), pivot at the
  ground-contact center unless gameplay needs another pivot; moving
  parts (lid, door, wheel) get their own node/pivot.
- Applied transforms, clean normals, sits on y=0, expected dimensions
  verified from the GLB bounding box.
- PBR materials (`metallicRoughness`); color textures sRGB, data
  textures linear. Collision is a separate simple box/capsule defined
  in the manifest, never the render mesh.
- Budgets by prominence and copy count, not one magic number:
  hero/interactable prop ≈ 2k–8k triangles, repeated prop ≈ 300–1.5k,
  background ≈ <300. Textures 512² default, 1024² only for hero assets.
  Baseline device: Galaxy S20 FE; optional high profile: RedMagic-class.
- No runtime compression dependency unless the loader in the game is
  configured for it; plain GLB must load offline from packaged paths
  (`public/assets/` in this repo → Capacitor bundle).

Manifest fields: asset id, provenance (photo/text/original), dimensions
+ scale confidence, pivot/orientation/collision, triangle + material
count, texture sizes, GLB size, observed/inferred/uncertain lists,
runtime dependencies. Template: `assets/benchmark/chest.manifest.json`.

## 4. Verify fidelity and playability

1. Render front, side, rear and three-quarter views in neutral light;
   compare with the reference angle when one exists. Fix the largest
   silhouette/proportion mismatches first, then re-render.
2. Validate the GLB (parse it back, check bounding box, counts, size)
   and load it in Three.js through the game's GLB path, offline.
3. In-game: correct ground contact, scale vs. character, collision or
   pickup/interaction works, no z-fighting, readable at gameplay
   distance.
4. Report real numbers: triangles, GLB KB, build result, and frame
   time only if measured — never claim phone FPS from a desktop run.

## 5. Integrate into a game

Place the GLB in `public/assets/`, load with `GLTFLoader` behind a
visible loading/error state, add the manifest's collision proxy, and
wire interaction (pickup, open, push) through the game's existing
input. Dispose geometries/materials on exit.

## Main-character quality gate (non-negotiable)

The hero character is the face of the game. A blocky box-person is a
failed delivery, no matter which AI or model produced it. Before
shipping any main character, run this multi-role review — each role
checks one thing and can send the model back:

1. **Silhouette artist** — readable outline at gameplay distance;
   proportions intentional (stylized hero ≈ head 1/4 of height).
2. **Anatomy/face reviewer** — eyes with glints, brows, nose, mouth,
   cheeks, hair mass; no floating or sunken features; face reads
   friendly/heroic, never uncanny.
3. **Costume designer** — layered outfit (jacket, belt, backpack,
   shoes), 3+ materials/colors, one signature item (cap, scarf, emblem).
4. **Rigger/animator** — pivots at shoulders/hips, arms and legs swing
   opposite, idle breathing, no limb clipping through the torso.
5. **Materials/lighting** — skin, cloth, leather and metal respond
   differently; checked in neutral light and in the game scene.
6. **QA lead** — front/side/rear/three-quarter renders compared;
   character tested walking, turning and interacting in-game.

Procedural characters must use capsules/spheres/lathe shapes for limbs
and head — raw boxes only for hard accessories. Reference
implementation: the hero in `src/games/starter-3d.ts`.

## External image-to-3D services (optional, user-approved)

Services such as **Tripo**, **Meshy** or **Hitem3D** can generate a
base mesh from a photo/text when the user has an account/subscription
and explicitly approves using it. Rules:

- Never sign up, pay, or upload the user's photos without explicit
  approval for that service and those files.
- Generated meshes are a starting point, not a delivery: retopologize
  or decimate to the prominence budget, fix silhouette/face by hand,
  re-export `.glb`, and run the full verification above.
- Record the service and plan in the manifest provenance; check the
  service's license terms for commercial game use before shipping.
- The studio must keep working without any subscription: procedural
  modeling is the default path.
