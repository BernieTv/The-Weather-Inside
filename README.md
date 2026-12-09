# The Weather Inside

**An endless top-down shooter about feeling it anyway.**

It is 03:47. The square is empty, except for everything you have ever thought. You have a revolver, a red scarf, and several opinions living in your skull.

▶ **Play in the browser: https://the-weather-inside.vercel.app**

The Weather Inside is a horde shooter rendered as a moving oil painting. The enemies are your own intrusive thoughts — Regret, Small Talk, Panic, Deadlines, Doubt, Insomnia, Shame, Burnout — and they dissolve into bright paint that stays on the grey stones. Inner voices comment on everything you do. Sad songs play on the radio on purpose. Every run ends with a calm session report and a breathing exercise.

## Features

- **Real-time oil-paint rendering** — every frame goes through a Kuwahara filter in WebGL, with a dynamic light map for lamps, fire, muzzle flashes and lightning
- **Endless hordes** with surges, elites and two alternating bosses (*The Thing You Never Said* and *Monday*)
- **Four weapons** — The Plain Truth (revolver), Blunt Honesty (shotgun), The Run-On Sentence (minigun), The Big Decision (cannon)
- **17 upgrades called "thoughts"** — *Call Your Mother Back*, *Drink a Glass of Water*, *Say It Out Loud*…
- **Six inner voices** (Viscera, Arithmetic, Tenderness, Dread, Stubbornness, Old Radio) narrating the fight
- **Ringing payphones** with dialogue choices and skill checks
- **A tram** that runs through the square and flattens everything on the rails, including you
- **Catharsis** — a meter that fills from kills and releases in slow motion
- **A night that turns to dawn** the longer you survive
- A hand-built city square: fountain, lampposts, autumn trees, kiosks, parked cars, burning barrels, puddles

## Moments

- **The song's moment.** Once per song, when the radio reaches a particular line, the hero catches it.
  - *Maybe The Fleas*, at "you really hurt me": 13 seconds invincible, faster, and anything he runs into is destroyed.
  - *Carrion*, at the "pa pa pa pa" near the end: the same.
  - *About Today*, at the second verse: he sits down and grieves for 10 seconds. He cannot move or fire, and enemies can hurt him, but grief cannot take the last point of morale. Afterwards catharsis is fully charged.
  - The timestamps are estimates (150 s, 205 s, 103 s). Tune them by ear with `?vibe1=150&vibe2=205&vibe3=103` in the address.
- **Five minutes.** The rain stops and someone comes down from above. Every thought in sight dissolves into light, he speaks, and he leaves the hero the holy plasma gun for 30 seconds. Then the hero sits on the wet stones and cries for 10 seconds, untouchable, while the enemies wait at the edge of the light.
- **Ten minutes.** Every lamp goes out and something rises from under the square with an offer: three machines that cannot be hurt, for the part of you that minds. Accept, and the hero changes: double damage, morale becomes a thirst that drains and is fed only by kills, and the dawn goes back down. Or say no.

While the hero is in devil form the radio plays its own four songs in order, uncut (`gCnqEi-ruNU`, `8iGiEM_xkgY`, `TIGTMODkq_w`, `VP-uqk5I8RI`), and goes back to the usual three when the run ends.

## Controls

| Input | Action |
| --- | --- |
| `W` `A` `S` `D` | Move |
| Mouse | Aim, hold to fire |
| `Space` / right click | Dash |
| `Shift` | Dive: a slow-motion leap in your movement direction, firing faster in the air (optional) |
| `1`–`4` / mouse wheel / `Q` | Switch weapon |
| `F` | Catharsis (when the meter is full) |
| `P` / `Esc` | Pause |
| `M` | Mute |
| `O` | Oil-paint filter on/off |

Touch: left half of the screen moves, right half aims and fires, tap to dash.

## Music

The radio streams songs from YouTube through the official embedded player; no audio is stored in this repository. If YouTube cannot be reached, the game hums a quiet generated score instead.

The track list lives at the top of the radio section in [`js/audio.js`](js/audio.js). Each entry has a video id, a `start` offset and a `cut` (seconds dropped from the end). For quick tuning without editing, add `?cut1=6&cut2=9` to the address.

## Run locally

No build step and no dependencies — it is plain HTML, CSS and JavaScript. YouTube needs a real `http://` address, so serve the folder instead of opening the file directly:

```bash
python3 -m http.server 8000
```

Then open `http://localhost:8000`.

## Project layout

| File | What it holds |
| --- | --- |
| `index.html` | Page shell, HUD and styles |
| `js/text.js` | All writing and numbers: voices, enemies, weapons, upgrades, phone calls |
| `js/audio.js` | Sound effects, rain, and the YouTube radio |
| `js/art.js` | The painted world: ground, props, character figures |
| `js/game.js` | Game logic, lighting and the oil-paint renderer |

## Deploying

Any static host works. The live version runs on Vercel with no framework and no build command.

## A note

This is a game, not treatment. If the weather inside gets heavy, please talk to someone you trust or a professional.
