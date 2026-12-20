# ZoeStack

Open-source, local-first desktop IDE for healthcare interoperability engineers (HL7 v2, FHIR, DICOM), built on Eclipse Theia. Think VS Code + Postman + Mirth + Wireshark + a simulated hospital.

Full vision, modules and roadmap: `docs/vision.md`. Read it before planning new features.
Roadmap board: https://claude.ai/artifact/G5Rave1Rj86DSCqNBmtQLc

## About the maintainer

Jesus is an implementation engineer (HL7, DICOM, Mirth Connect, PACS, networking), not a professional software developer. Act as a senior engineer and architect:

- Explain architectural decisions briefly and in plain language.
- Propose the approach before substantial changes, new dependencies or architecture changes.
- Keep code clean and readable; avoid unnecessary intermediate variables.
- Keep docs concise.

## Current status

Milestone 1 (Foundation) is complete. The code is at https://github.com/ZoeyLabs/zoestack.

- Done: stock Theia app runs in the browser and in Electron; repo restructured into `applications/` and `packages/`; ZoeStack name, window title, About dialog, ZoeStack Dark and Light themes, welcome screen and app icon; empty `packages/hl7` extension loaded by both apps.
- Next: Milestone 2, the HL7 Workbench (see Phase 2 in `docs/vision.md`).
  - Done: `packages/hl7-parser`, our parser package around `@glion/parser` (the new name of `@rethinkhealth/hl7v2-parser`), with sample messages and tests.
  - Done: `.hl7` files open with colors and a linked Message Tree, and keep their line endings on save (Theia's editor would turn CR into CRLF). See `packages/hl7/README.md`.
  - Done: field names in the tree, on hover and in search, from `packages/hl7-definitions`. They come from HL7's openly licensed data plus our own wording.
  - Done: code meanings (PID-8 `F` shows Female) from 93 HL7 Terminology tables.
  - Done: HL7 Workbench layout: side bar, Message Editor (toolbar, text, Message Tree, Field Inspector), bottom panel and placeholders. See `packages/hl7/README.md`.
  - Next: validation, then MLLP send, receive and ACK viewing. Also: let users load their own definitions for Z-segments.
- Known gaps:
  - `.vscode/launch.json` still points to the old `browser-app` and `electron-app` folders.
  - HL7 is the only language with support, so even JSON opens as plain text.
  - Line endings are only kept for `.hl7` files. HL7 saved as `.txt` can still lose its CR endings. New and sample messages are first saved with LF.
  - `npm audit` reported 6 moderate issues, not reviewed yet. Never run `npm audit fix --force`; it can change the pinned Theia versions.

Update this section when a milestone step is finished.

## Stack and pinned versions

- Eclipse Theia **1.77.1** (2026-11 community release). All `@theia/*` packages must have the same exact version. Move to the next community release only deliberately, never to a monthly release by accident.
- Node.js **24 LTS** (`.node-version`, managed with fnm). Electron comes from `@theia/electron`.
- npm workspaces + lerna. TypeScript only.
- Developed on macOS (Apple Silicon).

## Layout

```
applications/browser     dev convenience, faster reload
applications/electron    the desktop app (the product)
packages/zoestack-core   branding, welcome screen, layout, theme, UI parts shared by modules
packages/hl7-parser      HL7 v2 parser, no Theia or Node dependencies
packages/hl7-definitions HL7 field names, data types and code tables, with strict license rules
packages/hl7             HL7 Workbench: editor colors, Message Tree, hover, line endings
docs/                    vision and architecture notes
```

## Commands

```bash
npm install
npm run build:browser && npm run start:browser    # http://localhost:3000
npm run build:electron && npm run start:electron
npm run watch:browser                             # rebuild on change
npm test                                          # tests of all packages
```

After a change, build and run the app to confirm it works before calling it done.

- Both apps share native modules in `node_modules`: rebuild when switching between them, and never build one while the other is building or running.
- To test without touching real user settings (`~/.zoestack`), set `THEIA_CONFIG_DIR` to a temporary folder.

## Code conventions

- Our packages are ES modules, like Theia 1.77: relative imports end in `.js`. Compiler settings are shared in `tsconfig.base.json`.
- Import React with `import React from '@theia/core/shared/react'`.
- App name, window title and default theme are set in the `theia` section of both `applications/*/package.json` files. Keep them in sync.
- Theme colors live only in `packages/zoestack-core/src/browser/zoestack-themes.ts`. UI code uses Theia's CSS variables so it works in dark and light.
- `style/shell.css` depends on Theia's markup. Re-check it after every Theia upgrade.
- `src-gen/` and `lib/` are generated. Don't edit or commit them.

## Architecture rules

- Our code is TypeScript only. Java/C++ tools (HAPI FHIR, Open Integration Engine, DCMTK, Orthanc) run out of process, via Docker or native binaries, as optional modules. The base app never requires Docker or Java.
- Don't fork or patch Theia. Extend it: Theia extensions for app UI, VS Code extensions for HL7 language features (highlighting, hovers, validation).
- Network I/O (MLLP, DICOM, HTTP) lives in the Node backend, never in the frontend.
- The HL7 parser (`packages/hl7-parser`) has no Theia or Node dependencies, so it can also power a web playground. Only its `src/parser.ts` may use Glion; everything else uses our own model.
- Credentials go in the OS keychain, never in workspace files, logs or git.
- Theia AI stays disabled in v1. Any later AI is opt-in and local-model first because of PHI.
- Never show unbuilt features as working; label their status.
- Don't overengineer the extension SDK or service manager before real features need them.

## Dependencies and security

- npm blocks install scripts by default. Approve a package's scripts by name (`npm install-scripts approve <pkg>`) only after explaining why it needs them. Never enable scripts globally.
- Prefer mature, maintained libraries. Check the license is compatible with Apache 2.0 before adding one.
- HL7's standard is not open content. Only use HL7 definitions that carry their own open license, or our own words. Read `packages/hl7-definitions/README.md` before adding any. `@glion/profiles` and `hl7-dictionary` are off limits for this.
- Anything we distribute, including future installers, must include `LICENSE` and `NOTICE`.
- Never copy source files or snippets from Eclipse Theia (EPL-2.0) into our code; extend through its APIs. Check the license of any code copied from elsewhere.
- Optional services with copyleft licenses (e.g. Orthanc, GPLv3) run only as separate processes or containers; never bundle or link them.

## Data

- Synthetic healthcare data only. Never commit real PHI, employer code or configurations, or credentials.

## Working style

- One milestone at a time, small commits with clear messages.
- Don't commit or push unless asked.
