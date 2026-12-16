# Solar System Observatory — Web Preview
Standalone Three.js visual and interaction prototype for the V2 no-cockpit concept, not a Godot or Quest build.
Open via an HTTP server. Static deployment target: /public_html/solar-system-vr/.
Orbit and body sizes, time, and section layers are schematic and not to scale.
WASD/QE: bounded translation; drag: orbit; scroll: zoom; H: toggle panel; R: reset; Space: pause orbits.
Thai browser speech requires an installed Thai voice.
Textures: Solar System Scope, CC BY 4.0, https://www.solarsystemscope.com/textures/ .
Star panorama: NASA GSFC Scientific Visualization Studio, Deep Star Maps.
Three.js MIT license in vendor/THREE-LICENSE.txt.
Data: NASA planetary fact sheets https://nssdc.gsfc.nasa.gov/planetary/factsheet/ and NASA Science https://science.nasa.gov/solar-system/ .
## V2.1
Animated approach from overview; short fade between focused destinations. Reduced-motion preference bypasses the flight. Earth clouds use existing Solar System Scope texture. Interior half-shell sections and colored rings can be separated or isolated; geometry is schematic, not measured layer thickness. Ten Thai prerecorded clips synthesized locally with Windows Pattara. Optional MediaPipe Hand Landmarker (Tasks Vision 0.10.32, Apache-2.0 source project) loads only when requested; model source https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task . Model and runtime are hosted with preview. Webcam frames processed locally, no video transmission. One pinch moves within 1.5 units, two pinches rotate and zoom. Real hand gesture accuracy requires manual webcam testing. The browser fake camera smoke test checks permission, model initialization and stopping camera, not gesture accuracy. This remains separate from Quest APK.