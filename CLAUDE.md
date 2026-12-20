# ZoeStudio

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

Milestone 1 (Foundation) is complete. The code is at https://github.com/ZoeyLabs/zoestudio.

- Done: stock Theia app runs in the browser and in Electron; repo restructured into `applications/` and `packages/`; ZoeStudio name, window title, About dialog, ZoeStudio Dark and Light themes, welcome screen and app icon; empty `packages/hl7` extension loaded by both apps.
- Next: Milestone 2, the HL7 Workbench (see Phase 2 in `docs/vision.md`).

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
packages/zoestudio-core  branding, welcome screen, layout, theme
packages/hl7             HL7 Workbench (empty skeleton, nothing in the UI yet)
docs/                    vision and architecture notes
```

## Commands

```bash
npm install
npm run build:browser && npm run start:browser    # http://localhost:3000
npm run build:electron && npm run start:electron
npm run watch:browser                             # rebuild on change
```

After a change, build and run the app to confirm it works before calling it done.

## Architecture rules

- Our code is TypeScript only. Java/C++ tools (HAPI FHIR, Open Integration Engine, DCMTK, Orthanc) run out of process, via Docker or native binaries, as optional modules. The base app never requires Docker or Java.
- Don't fork or patch Theia. Extend it: Theia extensions for app UI, VS Code extensions for HL7 language features (highlighting, hovers, validation).
- Network I/O (MLLP, DICOM, HTTP) lives in the Node backend, never in the frontend.
- The HL7 parser will be a standalone package with no Theia or Node dependencies, so it can also power a web playground.
- Credentials go in the OS keychain, never in workspace files, logs or git.
- Theia AI stays disabled in v1. Any later AI is opt-in and local-model first because of PHI.
- Never show unbuilt features as working; label their status.
- Don't overengineer the extension SDK or service manager before real features need them.

## Dependencies and security

- npm blocks install scripts by default. Approve a package's scripts by name (`npm install-scripts approve <pkg>`) only after explaining why it needs them. Never enable scripts globally.
- Prefer mature, maintained libraries. Check the license is compatible with Apache 2.0 before adding one.
- Never copy source files or snippets from Eclipse Theia (EPL-2.0) into our code; extend through its APIs. Check the license of any code copied from elsewhere.
- Optional services with copyleft licenses (e.g. Orthanc, GPLv3) run only as separate processes or containers; never bundle or link them.

## Data

- Synthetic healthcare data only. Never commit real PHI, employer code or configurations, or credentials.

## Working style

- One milestone at a time, small commits with clear messages.
- Don't commit or push unless asked.
