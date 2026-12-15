# Space Mission VR

Standalone Meta Quest 3 / 3S project based on [Godot XR Template](https://github.com/GodotVR/godot-xr-template) (MIT; original notices retained). Initial milestone: verify XR runtime and Quest APK export using the original demo scenes. Space Pilot gameplay and production art are not implemented yet.

## Build
- Godot 4.7.2, matching Android export templates, JDK 17, Android SDK and OpenXR Vendors 5.1.0-stable.
- Import project.godot. Install the Android build template. Export using the Android Quest preset.
- GitHub Actions > Build Quest APK > Run workflow; download the APK artifact if the workflow passes.
- On a developer-enabled Quest connected over USB: `adb install -r Space-Mission-VR.apk`.

The upstream template and its asset licenses are retained. No commercial third-party art is included by this customization.
