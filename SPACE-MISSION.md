# Space Mission VR — playable prototype 0.10
Standalone Quest 3 / 3S orbital survey experience, based on Godot XR Template.
Six destinations: Saturn, Earth, Moon, Mars, Jupiter, Neptune. Complete a five-second scan at each for up to 600 points. Repeat scans do not award points. Distances, scale and travel are illustrative, not a scientific simulation. Wormhole transit is fictional.
## Controls
- A/X: next destination; B/Y: wormhole transit to selected destination.
- Trigger: scan, or point at NEXT / SCAN / WARP / RESET on the console and press trigger.
- Left thumbstick: slow virtual walking, limited to a 0.45 m radius around the starting position at 0.25 m/s. No teleport, snap-turn or forced recenter; natural headset movement remains tracked. Walking is disabled during warp.
- Right thumbstick: limited orbital steering and approach. Grip near virtual stick with right controller, then tilt it; release to stop grabbing.
- Hand tracking (experimental): pinch index/thumb close to one of four console buttons.
- Desktop test: N / B / Space / R, WASD (ship), arrow keys (limited walk).
- Exhibition: 90 seconds of inactivity returns to Saturn with score reset. Reset button clears current session.
## Build / test
GitHub Actions > Build Quest APK. Download the artifact only after a successful build. Enable Developer Mode and USB debugging; install with adb install -r Space-Mission-VR.apk.
Run mission regression: godot --headless --xr-mode off --path . --script tests/mission_smoke.gd
Actual headset tracking, stereo visuals, comfort, frame rate, and sustained kiosk operation require device acceptance testing.

## Art assets
Kenney Space Station Kit (CC0), NASA Cassini model, Webb astronomy imagery, and Solar System Scope planetary textures. See game/space_bridge/art/CREDITS.md and astronomy/CREDITS.md.

Art update: muted flight-deck materials, animated instrument displays, Earth cloud and night-light maps. Instrument displays are illustrative. Preview images are desktop renders, not headset captures.
