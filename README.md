# ClickHell

> **"The website that doesn't want you to win."**

ClickHell is a high-octane, dark-mode/glitch aesthetic browser game where the **interface itself becomes the enemy**. The player receives simple tasks — click a button, fill out a form, follow instructions, react quickly — while the interface actively sabotages, deceives, and adapts in real time.

---

## ⚡ 100% Frontend-Only Architecture

ClickHell requires **no database, no backend server, no authentication, and zero external APIs**.
- **Persistence**: All player profiles, best scores, local leaderboards, progression XP, gauntlet floors, unlocked cursor cosmetics, boss rush clear times, and achievements reside entirely in the browser's `localStorage` under `clickhell_*` keys.
- **Procedural Audio Synthesizer**: Sound effects, heartbeat tension loops, chiptune step sequencers, and dynamic synthwave background music are generated in real-time via the native browser **Web Audio API synthesizer** (zero external MP3 files).
- **Adversarial AI Voice Synthesis**: Real-time taunting speech commentary powered by the browser's native `speechSynthesis` API (100% offline).
- **Challenge Sharing**: Custom levels are encoded into URL-safe Base64 JSON payloads and decoded locally with strict TypeScript schema validation (zero `eval()`, zero executable code).

---

## 🧭 Neural Matrix Memory Maze (`/maze`)

A high-stakes procedural grid dungeon:
- **Dissolving Floor Tiles (8x8 Grid)**: Tiles crumble into a bottomless cyber void 0.8 seconds after being stepped on (no backtracking).
- **Moving Firewall Laser Sentinels**: Sweeping lethal laser barriers traversing grid rows and columns.
- **Memory Cipher Gates (Floors 3-5)**: Collect colored data crystals (Red, Cyan, Green) in the exact sequence shown at floor entry to unlock the Exit Core.
- **5 Escalating Dungeon Floors**: Ascend from crumbling walkways to chaotic multi-key firewall chambers.

---

## 🌀 Quantum Time Loop Paradox (`/timeloop`)

A mind-bending temporal survival mode:
- **Periodic Temporal Collapse (Every 10s)**: The room collapses into an anomaly, rewinding progress and time 4 seconds backwards with reverse warp audio.
- **Hazardous Antimatter Echoes**: Your past cursor movements and mistake clicks remain alive as deadly glowing red **Antimatter Echo Clones**. Colliding with your past self triggers temporal damage!
- **Phase Shift Ability (`Spacebar`)**: 3 charges per run to freeze time and paralyze paradox hazards for 2.5 seconds.
- **5 Paradox Loops to Victory**: Complete 5 escalating loop stages to destroy the Singularity Core.

---

## 📺 Retro 80s CRT Arcade Cabinet & Soundboard (`/arcade`)

Step into the vintage cyber arcade:
- **Interactive CRT Hardware Cabinet**: Adjust real-time CSS shaders for **Barrel Curvature (0-20px)**, **Scanline Density (0-100%)**, **Phosphor Glow**, and **RGB Chromatic Aberration**.
- **8-Step Chiptune Step Sequencer**: Program, loop, and compose 8-bit cyber beats across 4 Web Audio synthesis channels (Sub Kick, Laser Snare, Cyber Hi-hat, 8-Bit Lead Synth) with tempo controls (90-180 BPM) and presets (*"Hellfire Beat"*, *"Outrun 84"*, *"Acid Meltdown"*).
- **ClickHell FX Soundboard**: Instant trigger pads for Laser Sweeps, Siren Alarms, Heartbeats, Boss Hits, Combos, and Bomb Wire Cuts.

---

## ⚔️ 2-Player Local Versus Duel (`/duel`)

Challenge a friend in real-time on the same keyboard & mouse:
- **Mode 1: Hunter vs Pilot (Asymmetrical Battle)**:
  - **Player 1 (The Hunter - Mouse)**: Hunt down the moving button before time expires.
  - **Player 2 (The Pilot - Keyboard `WASD` / `Arrows`)**: Steer the evasive button with fluid velocity physics and press `Spacebar` / `Enter` to drop up to 3 deceptive decoy traps!
  - Best of 5 rounds (First to 3 points).
- **Mode 2: Reflex Clash (Simultaneous Speed Race)**:
  - Both players race simultaneously (`WASD` vs `↑/←/↓/→`) to strike the flashing target color before the opponent. First to 5 points claims the crown!
- **Round Commentary & Confetti**: AI Voice announcer declares round points, match points, and champions with celebratory confetti.

---

## 👹 Supreme Boss Rush Gauntlet (`/boss-rush`)

The ultimate adversarial marathon:
- **3 Supreme Bosses Back-to-Back (500 HP Combined)**:
  1. **Boss 1: The Firewall Sentinel (100 HP)**: 4 rotating defense generators guarded by sweeping laser lines.
  2. **Boss 2: Interface Singularity (150 HP)**: High-velocity gravitational vortex + magnetic core evasion.
  3. **Boss 3: The True Devil (250 HP)**: 4-phase catastrophic meltdown with Blackout Flashlight, Reverse Simon, Wire Defusal, and Core Meltdown Blitz.
- **3 Player Shield Lives**: Taking 3 mistakes across the marathon results in immediate failure.
- **Shared 180s Countdown**: Defeat all 3 bosses before the master timer hits 0.
- **Exclusive Rewards**: Unlocks the legendary title `"Slayer of the Devil"` and Boss Rush best time tracking.

---

## 🗡️ The Cyber Armory & Cursor Skins (`/armory`)

Unlock and equip animated high-precision sci-fi cursors with particle trailing effects earned through Level progression and XP:
1. **Standard Cyber Point** (*Default | Level 1*)
2. **Tactical Laser Reticle** (*Level 2 | 100 XP*): Precision red crosshair with rotating lock-on ring.
3. **Neon Katana Blade** (*Level 3 | 250 XP*): Cyan energy blade with slicing slash trails.
4. **Blood Dagger** (*Level 4 | 450 XP*): Pulsing crimson dagger dripping scarlet plasma droplets.
5. **Quantum Singularity Orb** (*Level 5 | 700 XP*): Swirling cosmic core radiating purple gravity dust.
6. **Matrix Cipher Glyph** (*Level 6 | 1000 XP*): Digital green data pointer streaming falling binary code.
7. **Demonic Glitch Skull** (*Level 8 | 1500 XP*): Chromatic aberration demon skull leaving a trail of hellfire.

---

## 🗣️ Adversarial AI Voice Announcer

A rogue cyber entity speaks to you in real-time with pitch-shifted, sarcastic commentary:
- **Game Start**: *"Welcome to your demise."* / *"The interface is watching you."*
- **Hesitation / Stalling**: *"Did your mouse break, or are you just slow?"* / *"Your decision latency is pathetic."*
- **Bait & Trap Clicks**: *"You actually clicked that? How predictable."* / *"Another fatal error."*
- **Combo x5+**: *"A streak? Let me fix that for you."*
- **Countdown < 10s**: *"Ten seconds remaining. Panic now."*
- **Boss Phase Transitions**: *"Shield breached! Phase 3 unleashed!"*
- **Victory / Defeat**: *"Enjoy your hollow survival."* / *"The interface remains undefeated."*

---

## 🎶 Procedural Cyberpunk Synthwave Music Engine

- Real-time synthesized 16th-note analog basslines (`E1 -> G1 -> A1 -> C2`), arpeggio plucks, and filter sweeps.
- **Dynamic Tempo Acceleration**: Accelerates from 124 BPM to 155+ BPM when entering Boss Rush or when the timer is under 10 seconds.
- Dedicated independent controls in the Navbar and `/settings` for SFX, BGM Music, and Voice Announcer.

---

## 🔬 Interactive Post-Mortem Autopsy & Death Cam

After every victory or defeat, players can open the **Post-Mortem Autopsy**:
- **Neon Cursor Trail Replay**: Smooth animated playback of your exact mouse motion across the arena.
- **Camping Heatmap**: Density visualizer showing where your cursor lingered or hesitated.
- **Click Event Markers**: 🟢 Hits, 🔴 Traps / Decoys, 🟡 Missed phases.
- **Timeline Controls**: Play, Pause, Scrubbing, and variable playback speeds (0.5x, 1x, 2x, 4x).
- **AI Tactical Diagnosis**: Automatically diagnoses fatal mistakes, reaction latency, and travel distance (px).

---

## 💀 Curse Modifiers System (Up to +300% Multiplier)

Before launching any challenge or gauntlet run, players can toggle brutal optional **Curses**:
- 💥 **Sudden Death** (+100% XP/Score): A single mistake or fake click instantly triggers game over.
- ⏱️ **Temporal Collapse** (+50% XP/Score): Clock burns down 1.5x faster.
- 🌑 **Blackout Protocol** (+60% XP/Score): The entire arena goes pitch black; only a narrow flashlight beam follows your cursor.
- 🩸 **Inverted Drift** (+40% XP/Score): Cursor controls drift and pull unpredictably.
- 🧲 **Gravity Storm** (+50% XP/Score): High-energy vortices continuously spin targets in gravitational orbits.

---

## 🏰 Hell Endless Gauntlet Mode (`/gauntlet`)

An infinite floor-climber survival mode:
- Descend through continuous randomized challenge rooms.
- Tightening time limits and accelerating mechanic speed.
- Every 3 floors, a new permanent Curse modifier attaches to your run.
- Local Gauntlet Floor High-Score tracking.

---

## 🏆 20 Built-in Challenges

1. **Catch Me If You Can** (*Easy | Click*)
2. **Trust Issues** (*Easy | Click*)
3. **Definitely Continue** (*Normal | Logic*)
4. **The Form From Hell** (*Normal | Form*)
5. **Don't Blink** (*Normal | Reaction*)
6. **Follow Instructions** (*Hard | Logic*)
7. **Button Betrayal** (*Hard | Click*)
8. **Magnetic Repulsion** (*Hard | Click*)
9. **The Shell Game Swarm** (*Hard | Memory*)
10. **Captcha Nightmare** (*Hard | Logic*)
11. **Time Is Fake** (*Hard | Survival*)
12. **30 Seconds of Pure Suffering** (*Hell | Survival*)
13. **The Website Learned** (*Hell | Reaction*)
14. **Welcome to Hell** (*Hell | Survival*)
15. **Final Boss: Interface Singularity** (*Hell | Boss*)
16. **Blackout Protocol** (*Hell | Reaction*)
17. **Reverse Simon** (*Hell | Memory*)
18. **Wire Defusal Under Pressure** (*Hell | Logic*)
19. **Gravity Well Chaos** (*Hell | Click*)
20. **The True Devil: Ultimate Singularity** (*Hell | Boss*)

---

## 🛠 Tech Stack

- **Framework**: [Next.js](https://nextjs.org/) (App Router)
- **Language**: [TypeScript](https://www.typescriptlang.org/)
- **UI & Styling**: [React](https://react.dev/), [Tailwind CSS](https://tailwindcss.com/)
- **Icons**: [Lucide React](https://lucide.dev/)
- **FX**: `canvas-confetti`, Web Audio API Synthesizer (Chiptune Step Sequencer, Dynamic Synthwave BGM, Sirens, Lasers), `speechSynthesis` AI Announcer
- **Storage**: Browser `localStorage`

---

## 🚀 Running Locally

```bash
# 1. Install dependencies
npm install

# 2. Run the development server
npm run dev

# 3. Open in browser
# http://localhost:3000
```
