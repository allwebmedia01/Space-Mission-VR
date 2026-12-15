# SPACE MISSION VR — Ultimate Astronomy Experience
## Product goals
A beautiful, playful, educational, offline-first astronomy experience for Quest 3S and exhibition use. Prioritize clear Thai guidance, no forced camera rotation, accessibility and reliable visitor reset. Aim for 72 FPS on physical hardware, not merely a 72 Hz display setting.

## Implemented as of 0.17
- Story: six guided missions, black hole bonus, planet comparison and astronomy gallery.
- Optional free exploration: Sun, eight planets and Moon; textured models, concise facts, previous/next navigation.
- Gravity lab: Earth, Moon, Mars; idealized 2 m drop with animated height and elapsed time, no air drag.
- Solar lesson: observe Sun, identify fusion, choose simulated protective mode during a solar storm.
- Offline Thai narration (19 clips), generated original audio, controller haptic requests, staff controls, local read-only scoreboard.

## Planned roadmap / acceptance gates
- V0.20 visual pass: stronger art direction, readable world-space controls and optimized geometry; compare on headset, retain performance.
- V0.30 solar system: expand distinct mission mechanics for Mercury, Venus, Uranus, asteroid belt, Europa, Titan, Pluto and comet.
- V0.40 deep space: nebula, stellar evolution and supernova, Milky Way, cosmic scale; distinguish real observations from illustrations.
- V0.50 ten labs: gravity, orbital speed, scale, distance, eclipses, lunar phases, temperature, light travel, lensing, stellar evolution. Gravity lab implemented, comparison and lensing have existing activities; others pending.
- V0.60 challenge and cinematic tour modes, selectable difficulty and event variation; not yet implemented.
- V0.70 exhibition: reliable casting, staff configuration and local anonymous session statistics; LAN scoreboard already implemented, video casting pending.
- V0.90 device acceptance: 72 FPS goal, thermal stability, controller tracking, comfort, audio mix, offline behavior and TV browser tests. Review science and licensing.
- V1.0 only after hardware acceptance. 20 missions, 10 labs and 5 modes are scope targets, not current completed features.

## Science and asset sources
See game/space_bridge/guide/SCIENCE-REFERENCES.md and existing asset credits. The Sun texture is from the locally stored Solar System Scope CC BY 4.0 set. The corona and protective mode are illustrative, not operational spacecraft engineering. The gravity lab uses y = h - 0.5*g*t^2 and t = sqrt(2*h/g). Sun, planets and Moon are shown at illustrative sizes in free mode.
