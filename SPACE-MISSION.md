# Space Mission VR — guided prototype 0.18
Standalone Meta Quest 3 / 3S orbital science game using Godot XR Template.
## Start and play
- Put on the headset facing the cockpit. Press the glowing start button, or press a controller trigger.
- Listen to the prerecorded Thai ship assistant. The shutters open and instruments light up.
- Point the controller at a glowing button and press trigger. The beam shows pointing direction. A/X selects left choice; B/Y selects right choice. When only one option is shown, trigger confirms without pointing.
- Left thumbstick moves slowly within 0.45 m of the starting position (0.25 m/s); no teleport, forced recenter or walking during warp. Right thumbstick and right grip retain limited orbital steering. Hand pinch close to visible buttons is experimental.
- PC regression controls: 1/2 choices, 3 continue, 4 reset, Space single action, R restart, arrow keys limited walk, WASD steering.
## Six activities
Saturn: identify ring composition and confirm. Earth: dodge simulated debris in two directions. Moon: reduce simulated speed before landing. Mars: scan both regions, then select the stronger ice signal. Jupiter: correct alternating stability alerts. Neptune: allocate power to both systems, then transmit.
Every completed activity awards 100 points once; retry counts are shown in final report. Educational activities and travel scales are simplified, not physical simulations. Wormholes are hypothetical. 90 seconds idle resets the session.
## Voice and fonts
Thai assistant uses prerecorded Windows Microsoft Pattara synthesized speech; no cloud calls in APK. Engine is not bundled. Noto Sans Thai under SIL OFL 1.1; license in guide/OFL.txt. Original dialogue written for the game.
## Assets
Kenney and KayKit CC0, NASA spacecraft, Webb imagery, Solar System Scope textures. Credits within game/space_bridge/art, astronomy and texture credit files. NASA models use illustrative scaling; no endorsement implied.
## Build / test
GitHub Actions > Build Quest APK. After success download artifact and sideload with adb install -r Space-Mission-VR.apk. Run local test: godot --headless --xr-mode off --path . --script tests/mission_smoke.gd
Preview images are desktop renders. Device acceptance testing, stereo rendering, comfort, tracking, hand interactions and FPS on Quest are still required.

## Science instruments (0.12)
Mission-specific live instrument panels, illustrative data bars and spatial reticles. Earth: hold right stick left/right to avoid debris; Moon: pull right stick down to reduce simulated speed, release between steps; Jupiter: hold right stick in indicated direction and release before next correction. Button alternatives remain. Final rank reflects retry count. NASA 4K star panorama replaces random stars. Scientific sources and simulation boundaries: game/space_bridge/guide/SCIENCE-REFERENCES.md.

## Destination environments (0.13)
Saturn has 320 instanced illustrative ring particles. Lunar descent has procedural terrain, impact craters, landing target and Earth visible in the sky. Mars has two illustrative scan markers and beams. Jupiter uses animated schematic storm markers. Neptune uses communication wave visualization. Earth retains the ISS and debris activity. These vignettes are not geographic or physical reconstructions. Camera tracking stays unchanged; world motion is limited.

## Finale (0.14)
After six main missions, unlock a narrated black hole illustration and interactive lensing lesson, then compare the eight planets and Moon with Earth using NASA diameter, gravity and distance figures. Final score remains 600. Added three offline Thai voice clips (16 total). No simulated camera motion. Black hole shader is schematic rather than a physical ray-tracing calculation.

## Exhibition and immersion (0.15)
Refined cockpit materials and structural panels, instanced hardware, original synthesized ambient music and six additional audio assets (engine plus five event effects). Haptic requests on boot, warp, braking and mission events; physical feedback requires headset testing. Gallery includes two Webb images and NASA star panorama with credit. After comparing planets, choose the gallery, then final report. Left-controller menu action or F2 on desktop opens operator pause/resume/reset and soundtrack toggle, with engine FPS display. 72 Hz requested when supported; dynamic foveation retained, repeated box meshes cached, hidden star geometry removed, instrument displays updated at 10 Hz. This does not establish 72 FPS on Quest. Validate controller bindings, audio mix, thermal stability, frame timing and comfort on the headset.

## Flight UI and spectator scoreboard (0.16)
Six-segment mission progress, focus highlight, larger wrapped Thai labels and a cleaner console. To enable the optional LAN scoreboard, open the operator menu and select the fourth TV button (or F3 on desktop). Open the displayed http://IP:8080 URL in a browser on a TV connected to the same trusted Wi-Fi. It displays live mission, score, and progress, not headset video. GET only, no personal data, no remote commands, off by default. Toggle off when not needed. Android Quest INTERNET permission is required for LAN access; gameplay remains offline. Windows LAN and localhost HTTP tests passed; Quest networking and TV browser compatibility require device testing.

## Expanded modes (0.17)
Start menu: free exploration, gravity lab, story, solar lesson. Trigger without pointing starts story; choose the other modes with the controller ray. Free exploration covers Sun, eight planets and Moon. Gravity lab compares a 2 m idealized fall on Earth, Moon and Mars. Solar lesson illustrates fusion and a simulated response to solar storm conditions. New modes do not change the 600-point story score. Three new Thai clips. See MASTER-PLAN.md for pending scope.

## Quest startup compatibility (0.18)
Use a direct cockpit boot scene instead of legacy demo staging. Explicitly initialize OpenXR and enable the XR viewport, log startup milestones, use path-based autoloads, temporarily disable optional hand tracking and passthrough for launch troubleshooting (controllers retained). CI enables the vendor editor plugin if present and validates Quest 3S manifest, arm64 native library and APK signature. Windows/headless regression tests do not establish physical headset startup. For a crash, connect authorized USB debugging and collect adb logcat before further changes. Existing story, modes, audio and LAN scoreboard remain.
