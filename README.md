# AE Project Organizer

A safe, open-source After Effects panel that organizes messy projects without deleting anything.

## What it does

- Scans the current After Effects project.
- Counts root-level comps, video, audio, images, solids, and other items.
- Moves root-level items into numbered folders:
  - `01_Comps`
  - `02_Video`
  - `03_Audio`
  - `04_Images`
  - `05_Solids`
  - `06_Other`
- Reports missing footage.
- Reports unused project items without deleting them.
- Leaves existing folders and their contents untouched.
- Runs organizing as one undo step.

## Install

1. Close After Effects.
2. Copy `AE_Project_Organizer.jsx` into the ScriptUI Panels folder:
   - Windows: `C:\Program Files\Adobe\Adobe After Effects <version>\Support Files\Scripts\ScriptUI Panels\`
   - macOS: `/Applications/Adobe After Effects <version>/Scripts/ScriptUI Panels/`
3. Open After Effects.
4. Open **Window > AE_Project_Organizer.jsx**.

You can also run it once through **File > Scripts > Run Script File...**.

## Safety

AE Project Organizer never deletes project items. Version 0.1.0 only moves items that are currently at the project root. Test it on a duplicate project first.

## Roadmap

- Preview before organizing
- Custom folder names and rules
- Duplicate footage detection
- Empty folder report
- Exportable cleanup report
- Optional organization of nested folders

## License

MIT
