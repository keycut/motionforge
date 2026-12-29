<p align="center">
  <img src="assets/banner.svg" alt="AE Project Organizer" width="100%">
</p>

<p align="center">
  <strong>A safe, open-source After Effects panel that organizes messy projects without deleting anything.</strong>
</p>

<p align="center">
  <a href="https://github.com/keycut/ae-project-organizer/releases/latest"><img alt="Latest release" src="https://img.shields.io/github/v/release/keycut/ae-project-organizer"></a>
  <img alt="License" src="https://img.shields.io/badge/license-MIT-blue.svg">
  <img alt="After Effects" src="https://img.shields.io/badge/After%20Effects-ScriptUI-9999FF.svg">
</p>

## Why AE Project Organizer?

Motion projects grow fast. Comps, footage, audio, images, and solids end up mixed together at the project root, while missing and unused items quietly pile up.

AE Project Organizer gives you a clean structure in one click — safely:

- **Nothing is deleted.**
- Existing folders and their contents are left untouched.
- Only root-level items are moved.
- Organizing runs as **one undo step**.

## Features

| Feature | What it does |
| --- | --- |
| **Scan Project** | Counts root-level comps, video, audio, images, solids, and other items |
| **Organize Root Items** | Moves root items into numbered folders |
| **Cleanup Report** | Lists missing footage and unused project items |
| **Safe by default** | Report-only cleanup; no automatic deletion |
| **Expression presets** | Apply Wiggle, Bounce, Squash and Stretch, Flicker, Stop Motion, Orbit, Pendulum, Float, Spin, and Loop presets to selected properties |
| **Remove expressions** | Clear expressions from selected properties in one click |

### Folder structure

```text
01_Comps
02_Video
03_Audio
04_Images
05_Solids
06_Other
```

## Install

1. Download the latest release from the [Releases page](https://github.com/keycut/ae-project-organizer/releases/latest).
2. Close After Effects.
3. Copy `AE_Project_Organizer.jsx` into the ScriptUI Panels folder:

   **Windows**

   ```text
   C:\Program Files\Adobe\Adobe After Effects <version>\Support Files\Scripts\ScriptUI Panels\
   ```

   **macOS**

   ```text
   /Applications/Adobe After Effects <version>/Scripts/ScriptUI Panels/
   ```

4. Open After Effects.
5. Open **Window > AE_Project_Organizer.jsx**.

You can also run it once through **File > Scripts > Run Script File...**.

## Usage

1. Open your After Effects project.
2. Click **Scan Project** to preview what was found.
3. Click **Organize Root Items** to create the folders and move root-level items.
4. Click **Show Cleanup Report** to review missing and unused items.
5. Open the **Expressions** tab, select a layer property, choose a preset, adjust Amount/Frequency, and click **Apply Expression**.

> Test on a duplicate project first. The script never deletes items, but a backup is always a good idea.

## Roadmap

- [ ] Preview every move before organizing
- [ ] Custom folder names and organization rules
- [ ] Duplicate footage detection
- [ ] Empty folder report
- [ ] Exportable cleanup report
- [ ] Optional organization of nested folders
- [ ] Batch rename tools
- [ ] Missing footage relinking helper

## Contributing

Issues, feature requests, screenshots, and pull requests are welcome.

If you test the panel, please include:

- After Effects version
- Operating system
- What you clicked
- What happened
- A screenshot, if possible

## License

MIT © Amir Mohammad Solgi


## CEP Panel

The repository now includes a responsive dark neon CEP panel in `plugin/`, with:

- Project organizer
- X-style expression tools with per-tool controls and live preview
- Flow-style easing curve editor with draggable handles and curve presets
- Anchor point grid, layer creation, transform helpers, and common effects
- Automatic parenting of selected layers to a newly created Null

### Panel installation

Copy the `plugin` folder to the Adobe CEP extensions directory and rename it to `com.keycut.aeprojectorganizer`, then restart After Effects and open **Window > Extensions > AE Project Organizer**.

- Windows: `%APPDATA%\Adobe\CEP\extensions\`
- macOS: `~/Library/Application Support/Adobe/CEP/extensions/`

Unsigned development panels may require Adobe CEP PlayerDebugMode to be enabled.
