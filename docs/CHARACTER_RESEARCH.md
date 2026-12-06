# FORMIQ assistant character: research and Round 2 approach

Status (2026-12-05): **Block chosen and shipped as "Blocky"**, which replaces the particle orb in the app, the mobile button and the film. The study is still in `/character-lab/` (dev-only).

## 1. Where Round 1 left us

The founder kept two ideas from Round 1:

- **A · Pin-head: expressiveness.** The eyes and smile are gaps cut into the rods, the same way the wordmark is built. Gaps stay sharp, so the face reads even at 40px.
- **C · Relief: 3D shape and loading motion.** Brightness shows depth, so the face reads as light and shadow on an object. While it thinks, a ripple runs across the pin heights.
- **C's weakness:** its eyes are soft dents, not shapes, so the face looks grainy and takes effort to read.
- B · Totem was dropped.

## 2. The founder's motion references (`references/orb-vide-*.mov`)

| Clip | What happens | What we take from it |
|---|---|---|
| `orb-vide-1` (2.8s) | About a dozen glass bubbles tumble as one cluster. They flatten where they touch. | One body made of many parts that press together and **settle**. We use this for *done*. |
| `orb-vide-2` (3.0s) | A floating cube of hundreds of dark blocks. Each block slides in and out, but the cube keeps its shape. A few loose blocks hover at the edges. One overhead light makes the top glow, and a soft contact shadow sits below. | This is C's pin-screen in real 3D. The surface **breathes**, and the top is lit while the sides stay dark. We use this for *thinking*, for the lighting and for the floating shadow. |
| `orb-vide-3` (4.1s) | A wobbling clear skin with orange specks drifting inside. | **Inner life**: calm outside, busy and glowing inside. We use this for signal-blue light leaking through the gaps while it thinks. |

**What the clips share:** one creature built from many small units that move individually but read as one solid volume. It has real light and shadow, and it never fully stops moving.

**What we don't take:** the iridescent pink, blue and orange colours. As with the earlier choreography clip, these clips set motion only. The palette stays FORMIQ's: graphite, chalk and signal blue.

## 3. Outside research (short)

- **Pinscreens and shape displays** (the Alexeieff–Parker pinscreen, MIT inFORM, ART+COM's Kinetic Rain): pins form an image only in groups, through shadow. A pin field can also become other shapes, not just a face.
- **Anki's Cozmo and Vector robots:** nearly all of their emotion comes from the eyes (lids, squash, gaze and quick eye darts). Source: fan documentation of Anki's tools, not Anki itself.
- **Luxo Jr.:** a character with no face can still be expressive. Posture, hop height and timing carry the emotion. That's why the rod block leans, hops and sinks.
- **Face perception:** two dots over a line usually reads as a face. Small sizes can lose detail as long as the eyes stay clear.
- **Clippy, and Microsoft's newer Mico:** characters fail when they act without being asked. Ours reacts only to what the user does.

## 4. The Round 2 approach: A's face on the front, C's ripple on top

The character is a volume of vertical rods (the brand rod), seen slightly from above:

- **Front:** each column of rods has one front rod, and the eyes and smile are cut out of those front rods. Rods behind the front go dark quickly, so the holes read as shadow. From the front this is A.
- **Top:** every uncut rod has a lit cap. The caps form C's pin field, and the overhead light makes them glow like `orb-vide-2`.
- **Inside:** while it thinks, a signal-blue light inside the body shows through the eye and mouth holes.

| State | Behaviour |
|---|---|
| Idle | Slow wobble on the top, blinks, eyes and body follow the pointer (Hairline spring k100/c18) |
| Listening | Leans toward you, eyes widen |
| Thinking | A ripple and a scan band run through the rod tops, blue light glows in the holes, and loose blocks hover at the edges (`orb-vide-2`) |
| Responding | The mouth opens in rhythm and the rod tops bounce lightly |
| Done | Happy squint and smile, the rods settle into a tight block (`orb-vide-1`), plus a hop that squashes on landing and tightens the shadow |
| Error | Sinks, sags and dims, a little sheepish. Never alarming |

**Three body shapes to compare (a toggle in the lab):**
- **Round head:** A's circle as a thick disc.
- **Block:** the cube from `orb-vide-2`. Reads most like racking.
- **Soft:** a wobbling disc that goes still when it's done.

**Small sizes:** below 60px the grid coarsens from 17 to 11 rods across. The camera turns face-on, the turn toward the pointer is damped, and the features are cut larger, so it reads like A.

## 5. Build notes

- **File:** `src/components/character/RodBeing.tsx` (2D fallback: `src/components/character/Being2D.tsx`).
- **Rendering:** three.js (already a dependency; nothing new installed). Each character is two instanced meshes, rods and caps, at up to about 1,200 instances.
- **Lighting:** one key light from above, a front fill, and an inner point light for the blue glow.
- **Shadow:** a radial-gradient plane.
- **Running cost:** it sleeps when offscreen. Under reduced motion it draws one still three-quarter pose per state. If WebGL can't start, the element is marked `data-fallback="no-webgl"` (an app version should fall back to Round 1's 2D A).

**Checks (2026-12-05):**
- **Performance:** 8 live characters at 2× pixel density hold headless Chrome's 30 fps cap (a blank page is also capped at 30), on M1 Max GPU rendering. No console errors.
- **Mobile:** at 390px nothing overflows; the hero scales to 304px.
- **Keyboard:** the shape toggles work.
- **Not measured yet:** real 60 fps devices, low-end GPUs, Safari, Firefox.

## 6. Open decisions

1. ~~Which body~~ Block ("Blocky").
2. ~~WebGL context count~~ Measured 2026-12-05: the app with the 3D warehouse and Blocky has 3 canvases and holds the 30 fps headless cap with no errors. Real devices not yet tested.
3. ~~No-WebGL fallback~~ Round 1's 2D A, used when WebGL fails or its context is lost.
4. Should the name "Blocky" appear in the interface? Not yet; labels still say "Simulated assistant".
