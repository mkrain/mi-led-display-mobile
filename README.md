# MI LED Display - mobile app

A bare React Native (TypeScript) phone app for the Merkury Innovations
Matrix LED Display (MI-LNL62-999W). It replaces the stock "Matrix Panel
Plus" app.

There is no app store listing. Build it from source and install it on
your own phone. See Building below.

## Stack

Bare React Native, no Expo. BLE needs a native module
(`react-native-ble-manager`). Expo Go cannot run native BLE modules.
A dev build would still need the native build work, plus the Expo
layer on top.

See `package.json` for the exact list.

- React Native 0.81.4, React 19.1.0, Node >= 20
- `react-native-ble-manager` 12.6.0
- `@react-navigation/native` 7.x, `@react-navigation/native-stack` 7.x
- `react-native-screens` 4.24.0
- `react-native-safe-area-context` 5.5.2
- `react-native-image-crop-picker` 0.52.0
- `@react-native-async-storage/async-storage` 2.2.0
- `@react-native-community/slider` 5.2.2
- `react-native-share` 12.3.1
- `@dr.pogodin/react-native-fs` 2.40.4, pinned exact. Version 2.41.0
  breaks the iOS build on React Native 0.81.4: its TurboModule spec
  uses `ArrayBuffer`, which the 0.81.4 codegen does not recognise.
- `pako` 3.0.3, `jpeg-js` 0.4.4, `base64-js` 1.5.1

## Screens

Five tabs, reached from the bottom menu on every screen: Connect,
Draw, Photo, Slideshow, Mode.

- Connect: scan for the display, connect, disconnect, and power
  on or off. It remembers the last connected device and can
  reconnect to it directly on load, with a scan fallback. An
  auto-connect toggle is available. A brightness slider sets
  panel-wide brightness. It applies to slideshows, the lamp,
  and effects alike.
- Draw: a 16x16 grid. Tap or drag to paint. Colour comes from a
  2D pad (horizontal: hue, vertical: saturation), RGB sliders,
  or a palette strip. An eraser paints black, which is the
  panel off state. The toolbar holds Send, Share, Add, Draw,
  Erase, and Clear. Send shows the grid on the panel for about
  5 minutes. Add stores the grid in a slideshow. A slideshow
  item can be opened back in Draw and saved in place.
- Photo: pick a photo. Pinch to zoom and drag to crop. Pick a
  trim mode, adjust saturation and brightness, and preview the
  16x16 result. Saturation starts at 2.5. The toolbar holds
  Send, Share, Add, and Crop. Send shows the photo on the panel
  for about 5 minutes. Add to slideshow stores the preview in
  a slideshow. A built-in demo image is the preview until a
  photo is picked. Once a photo is picked, there is no button
  to go back to the demo image.
- Slideshow: a library of named slideshows. One slideshow is
  active at a time. Add, remove, and reorder items in the
  active slideshow. Save sends the active slideshow to the
  panel. The panel holds one set at a time, with a limit of
  10 items per slideshow.
- Mode: two subtabs, Lamplight and Light effect.
  - Lamplight: one solid colour across the whole panel. Pick
    the colour on the 2D pad or tap a preset: red, orange,
    yellow, green, blue, magenta. The colour sends on its own
    shortly after you stop changing it.
  - Light effect: 7 built-in effects: Rainbow, Confetti,
    Speckles, Bands, Diagonal, Rainbow diagonal, and Full
    confetti. Swipe the preview to change effect. Edit a
    palette of up to 7 colours with the hue strip, and set
    the speed with a slider. The panel generates the pattern
    itself. The preview shows the same kind of pattern, not
    the exact pixels the panel is showing.

| | | | |
| --- | --- | --- | --- |
| <img src="docs/images/connect.jpg" width="210" alt="Connect tab"> | <img src="docs/images/draw.jpg" width="210" alt="Draw tab"> | <img src="docs/images/photo.jpg" width="210" alt="Photo tab"> | <img src="docs/images/slideshow.jpg" width="210" alt="Slideshow tab"> |
| Connect | Draw | Photo | Slideshow |
| <img src="docs/images/photo-controls.jpg" width="210" alt="Photo trim modes and sliders"> | <img src="docs/images/slideshow-save.jpg" width="210" alt="Slideshow items and Save to display"> | <img src="docs/images/mode-lamplight.jpg" width="210" alt="Mode tab, Lamplight"> | <img src="docs/images/mode-light-effect.jpg" width="210" alt="Mode tab, Light effect"> |
| Photo controls | Save to display | Mode: Lamplight | Mode: Light effect |

## Export and import

Slideshow items live only in the app. Deleting the app deletes
them. The panel is no backup: it holds only the last saved set.

- Share one image: Draw, Photo, and Slideshow each have a Share
  button. It writes the 16x16 picture as a 256x256 PNG to the
  cache and opens the system share sheet. Pick Photos, Files,
  Drive, or OneDrive from there. Google Photos is not a
  share-sheet target on iOS. The system Save Image action in
  the share sheet saves to Apple Photos, and Google Photos
  backup picks it up from there.
- Share a whole slideshow: every slideshow row has a save
  button. It writes one sprite sheet PNG: tiles left to right,
  top to bottom, in slideshow order, 5 across, each tile
  256x256. A 64px header strip across the top carries the
  slideshow name in white 5x7 pixel text. The file also
  carries the name in a PNG tEXt Title chunk. Photos renames
  a saved image to IMG_XXXX, so the name lives in the image
  itself. The name is a label only. Anyone can edit a PNG
  outside the app, and the app does no validation or signing.
- Import a sprite sheet: the Slideshow screen has an Import
  button. Pick a sheet made by this app from Photos. It splits
  the sheet back into 16x16 items, in order, and creates a new
  slideshow. It never overwrites an existing slideshow. The
  name comes from the header text, or the tEXt Title, or falls
  back to "Imported slideshow". PNG imports exactly. JPEG is
  also accepted, with colours close to the originals instead
  of exact. Files import is not built yet.

## Sample slideshow

A first install starts with a sample slideshow: Heart, Smiley,
Rainbow, Star, and Music note. Connect to the panel, open
Slideshow, and Save to see it cycle. Deleting the sample is
permanent in the app. It does not come back on the next launch.

The same five frames ship in this repo as a sprite sheet,
`docs/sample-slideshow.png`, in the app's own export format.
Save it to Photos and bring it back any time with Import on
the Slideshow screen.

![Sample slideshow sprite sheet](docs/sample-slideshow.png)

## Panel behaviour

Send is temporary. A sent picture shows for about 5 minutes,
then the panel returns to its saved cycle. Disconnecting
returns to the saved cycle sooner.

Save is permanent, within the panel limit. Saving wipes the
current panel set, then saves the active slideshow in order
and sets slideshow mode. The sequence is Reset, reconnect,
save each item in order, then slideshow mode. A Reset plus
save in one burst creates a blank slot, so the app never
does that.

The panel has no query command. The app cannot read back
what is currently saved on the panel. "Last saved" in the
app means the last save this app performed.

Brightness is panel-wide. The Connect slider dims or
brightens whatever the panel is showing, including a saved
slideshow. Speed belongs to Mode effects only. It does not
change how fast a saved slideshow cycles.

## Protocol

Device name: "MI Matrix Display". Service
`0000ffd0-0000-1000-8000-00805f9b34fb`. Characteristic
`0000ffd1-0000-1000-8000-00805f9b34fb`. Every command
starts with `BC` and ends with `55`.

A full picture is 16x16, 256 RGB pixels, row-major, in 8
blocks of 32 pixels. The send sequence is init, 8 blocks,
end. Saved images use the same blocks plus a checksum byte,
which is the truncated sum of the bytes after `BC`.

A single pixel command takes a position PP and a check
byte QQ, where QQ equals PP minus 1. The panel protocol is
RGB only. There is no alpha channel. Black means off.

Mode commands use the same framing and the same checksum.
CK below is the truncated sum of the bytes after `BC`.

- Lamp mode: `BC 00 0B 0B 55`. Effect mode: `BC 00 0A 0A 55`.
- Solid colour: `BC 0B RR GG BB CK 55`. One write sets the
  whole panel to one colour.
- Effect select: `BC 0A 01 NN CK 55`, NN from 1 to 7.
- Palette: `BC 0A 02 CC`, then CC RGB triples, then `CK 55`.
  CC runs from 1 to 7.
- Speed: `BC 0A 07 PP CK 55`, PP as a percent.
- Brightness: `BC 00 10 PP CK 55`, PP as a percent.

See `src/ble/protocol.ts` for the full command list.

## Protocol sources and thanks

This app is an independent implementation. It was developed
with two public sources as reference. Neither project's code
is copied into this repo. The protocol bytes in
`src/ble/protocol.ts` were verified against this panel on
device.

- offe/mi-led-display, by Oscar Lindberg (MIT): protocol
  research, Bluetooth snoop captures, and Python reference
  implementations. https://github.com/offe/mi-led-display
- LostBeard/SpawnDev.MatrixLEDDisplay (MIT): command labels
  used as investigative leads. Some labels did not survive
  device testing. The 0x13 and 0x15 commands do not hold a
  picture on the panel, so the app does not use them that
  way. https://github.com/LostBeard/SpawnDev.MatrixLEDDisplay

## Building

Prerequisites: Xcode and CocoaPods for iOS, Android Studio
and the Android SDK for Android, Node >= 20.

The iOS deployment target is 15.1. Current Xcode requires the
scene-based life cycle, and the app uses it. Older Xcode
versions are untested.

```sh
npm install

# iOS (first time, and after any native dependency change)
cd ios && pod install && cd ..
npm run ios

# iOS on a physical device
npx react-native run-ios --device

# Android (emulator running, or a device connected)
npm run android
```

To run the dev server separately:

```sh
npm start
```

Checks that run on any machine:

```sh
npm test          # Jest: protocol bytes, conversion, slideshow library
npx tsc --noEmit  # TypeScript
npm run lint      # ESLint
```

iOS has been tested on a physical iPhone. Installing on an
iPhone with a free Apple ID works, but the install expires
after 7 days and the app stops launching until it is
installed again. A paid Apple Developer account removes the
expiry. There is no TestFlight or App Store build.

Android has been tested on a physical Samsung device for
Draw, the colour pad, Photo Send, and the app icon. Share,
sprite-sheet export and import, the Mode tab, and the
brightness slider are verified on iOS and not yet verified
on Android. Reports from Android devices are welcome.
The Android MTU fix is `requestMTU(peripheralId, 512)`
after connect. Without it, complex photos send garbled.

## BLE permissions

- iOS: `NSBluetoothAlwaysUsageDescription` and
  `NSBluetoothPeripheralUsageDescription` are set in
  `ios/MiLedDisplay/Info.plist`. The app must be in the
  foreground for BLE. No background BLE mode is enabled.
- Android: `BLUETOOTH_SCAN` and `BLUETOOTH_CONNECT`
  (Android 12+) plus the legacy Bluetooth and location
  permissions are in
  `android/app/src/main/AndroidManifest.xml`. The Connect
  screen requests them at runtime before scanning.

## Conversion modes (Photo screen)

Goal: a recognizable result at 16x16. Downscaling runs in
linear light: sRGB to linear, resize, back to sRGB.
Sharpening and saturation are separate steps after the
resize. The conversion function defaults to sharpen 0.8
and saturation 1.15. The Photo screen starts at saturation
2.5.

- Smart (default): colorful trim if found, otherwise
  center crop, then fill.
- Full: squish the whole image to 16x16.
- CenterCrop: center square crop, then fill.
- Fit: preserve aspect, letterbox on black.
- ManualCrop: crop to a caller-supplied box, then fill.
- TrimColorful: crop to the bounding box of pixels with
  channel spread above 30, then fill. This isolates a
  purple pendant from a white background and a grey
  watermark with spread below 10, where a near-white trim
  fails because the watermark spans the full width.

Known limit: 3 stacked letters in 16 rows give about 5
rows per letter. A full-frame pendant will never be
legible at 16x16. Legibility at that size needs a
different mode, such as letter-by-letter cycling,
scrolling, or simplified block letters.

## License

MIT. See LICENSE. Reuse is allowed for personal and
commercial use, as long as the copyright and license notice
stay with the code.
