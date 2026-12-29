<div align="center">

<img src="assets/readme-hero.webp" alt="AE Project Organizer" width="100%">

# AE Project Organizer

### Organize projects. Build motion. Shape every curve.

A responsive dark-neon After Effects panel with project organization, X-style expression tools, live motion preview, a Flow-style easing editor, anchor-point controls, layer creation, transform helpers, and common effects.

[![Release](https://img.shields.io/github/v/release/keycut/ae-project-organizer?style=for-the-badge&color=8b5cff)](https://github.com/keycut/ae-project-organizer/releases/latest)
[![After Effects](https://img.shields.io/badge/After%20Effects-2023%2B-22e6ff?style=for-the-badge)](https://www.adobe.com/products/aftereffects.html)
[![License](https://img.shields.io/github/license/keycut/ae-project-organizer?style=for-the-badge&color=ff4fd8)](LICENSE)
[![Downloads](https://img.shields.io/github/downloads/keycut/ae-project-organizer/total?style=for-the-badge&color=7c6cff)](https://github.com/keycut/ae-project-organizer/releases)

**[Download the latest release](https://github.com/keycut/ae-project-organizer/releases/latest)** · **[Report a bug](https://github.com/keycut/ae-project-organizer/issues)** · **[Request a feature](https://github.com/keycut/ae-project-organizer/issues)**

</div>

---

## Why AE Project Organizer?

Motion work gets messy fast. AE Project Organizer brings the small actions you repeat all day into one clean, responsive panel:

- Clean up the Project panel without deleting anything
- Apply production-ready expressions from an icon grid
- Tune every tool with its own real controls
- Preview motion before applying it
- Shape easing curves visually and apply them to selected keyframes
- Move anchor points without shifting the artwork
- Create layers and parent selected layers to a new Null automatically
- Add common effects in one click

## Flow-style Curve Editor

<img src="assets/readme-curve-editor.webp" alt="Flow-style curve editor" width="100%">

Drag the Bézier handles, watch the rhythm of the curve, choose from visual presets, and apply the result directly to selected keyframes.

Included presets:

`Linear` · `Ease` · `Ease In` · `Ease Out` · `Ease In Out` · `Back` · `Snap` · `Smooth` · `Fast Start` · `Slow End`

## Expression Tools

The expression library follows the workflow and controls of the X panel, rebuilt for a modern responsive CEP interface.

| Tool | Controls |
|---|---|
| Bounce | Amplitude, Frequency, Decay, Time Max |
| Squash & Stretch | Max Deviation, Speed, Decay |
| Loop X,Y | Amplitude, Cycle Duration, Phase, Ease, Noise, Offset, Axis |
| Light Flicker | Cycle, Blinks, Pause, Min/Max Opacity, Rest |
| Bounce Physics | Height, Gravity, Bounce Factor |
| Stop Motion | FPS |
| Wave Position | Amplitude, Direction, Axis X/Y, Curve Power |
| Follow Delay | Delay |
| Pendulum Swing | Amplitude, Frequency, Stop Time, Length |
| Orbit | Radius, Speed |
| Audio Position | Divisor |
| Smart Motion | AMP, FREQ, DECAY, Type, Amount, Delay |
| Map Range | Input Min/Max, Output Min/Max |
| Gravity Drop | Gravity, Start Delay, Direction X/Y/Z |
| Face Target | Delay |
| Speed Rotation | Multiplier, Direction |
| Range Glow | Full ON/OFF Distance, Output Min/Max |
| Path Wave | Base Amp, Frequency, Shape, Rot→PX, Max Speed, Smooth Frames |
| Anchor Lock | Lock From Left |
| Center Lock | X/Y Offset |
| Time | Multiplier |
| Wiggle | Frequency, Amplitude |
| Loop | Type, NumKeys |
| Lock Position | Axis |

Every slider also has a numeric field, so values can be typed precisely.

## Quick Tools

<img src="assets/readme-quick-tools.webp" alt="Quick Tools" width="100%">

### Anchor Point

A visual 3×3 anchor-point grid. The layer position is compensated automatically, including scaled, rotated, and keyframed layers, so the artwork stays in place.

### Create Layer

One-click creation for:

`Null` · `Shape` · `Text` · `Adjustment` · `Solid` · `Camera` · `Light`

When layers are selected and you create a Null, those layers are automatically parented to the new Null without moving.

### Transform

`Center in Comp` · `Fit Comp` · `Fit Width` · `Fit Height`

### Common Effects

`Gaussian Blur` · `Glow` · `Drop Shadow` · `Fill` · `Levels` · `Curves` · `Hue/Saturation` · `Transform` · `Tint`

## Project Organizer

Scan a project to report comps, footage, audio, images, solids, missing items, and unused items.

Organize root-level items into:

```text
01_Comps
02_Video
03_Audio
04_Images
05_Solids
06_Other
```

Existing folders are left untouched, nothing is deleted, and organizing is wrapped in a single undo step.

## Responsive by Design

The panel adapts when docked narrow, floating wide, or resized:

- Tool grids reflow instead of overlapping
- Cards stack on narrow panels and sit side-by-side on wide panels
- Preview and curve canvases scale with the panel
- Navigation stays visible while scrolling
- Controls remain usable at compact sizes

## Compatibility

- Adobe After Effects **2023 or newer**
- Windows and macOS
- CEP panel plus a standalone ScriptUI version

## Installation

### CEP Panel

1. Download the latest release ZIP.
2. Extract it.
3. Copy the `plugin` folder into Adobe's CEP extensions directory.
4. Rename the copied folder to `com.keycut.aeprojectorganizer`.
5. Restart After Effects.
6. Open **Window > Extensions > AE Project Organizer**.

Extension directories:

```text
Windows: %APPDATA%\Adobe\CEP\extensions\
macOS:   ~/Library/Application Support/Adobe/CEP/extensions/
```

> Unsigned development panels may require Adobe CEP PlayerDebugMode to be enabled.

### ScriptUI Version

Copy `AE_Project_Organizer.jsx` into your After Effects `Scripts/ScriptUI Panels` folder, restart After Effects, and open it from the **Window** menu.

## Roadmap

- [ ] Signed ZXP installer
- [ ] Custom curve saving and sharing
- [ ] Bounce and Elastic curve presets
- [ ] Target-layer pickers for Follow, Audio, Face Target, and Range Glow
- [ ] More expression presets
- [ ] Localization

## Contributing

Issues, ideas, and pull requests are welcome. If you find a bug, include your After Effects version, operating system, the selected layer/property, and the exact message shown by the panel.

## License

MIT — free to use, modify, and share.

<div align="center">

Built for motion designers who like their panels fast, visual, and a little bit neon.

</div>
