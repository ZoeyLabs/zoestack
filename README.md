<img src="applications/electron/resources/icon.png" alt="ZoeStudio icon" width="96">

# ZoeStudio

An open-source, local-first desktop IDE for healthcare interoperability engineers working with HL7 v2, FHIR and DICOM. Built on [Eclipse Theia](https://theia-ide.org/).

## Status

Early development. The app runs, but **no healthcare features exist yet**.

| Module | Status |
|---|---|
| App shell: themes, welcome screen, editor, terminal | Working |
| HL7 Workbench | Planned, next |
| FHIR Explorer | Planned |
| Simulation Lab | Planned |
| Gateway Manager | Planned |

The full plan is in [docs/vision.md](docs/vision.md).

## Run from source

There are no installers yet. You need [Node.js](https://nodejs.org/) 24 and the [Theia build prerequisites](https://github.com/eclipse-theia/theia/blob/master/doc/Developing.md#prerequisites). So far it has only been tested on macOS with Apple Silicon.

```bash
git clone https://github.com/ZoeyLabs/zoestudio.git
cd zoestudio
npm install
npm run build:electron
npm run start:electron
```

To run it in a browser at http://localhost:3000 instead:

```bash
npm run build:browser
npm run start:browser
```

Both apps share native modules, so rebuild when you switch between them.

## Layout

| Folder | Contents |
|---|---|
| `applications/electron` | The desktop app |
| `applications/browser` | Browser version for development |
| `packages/zoestudio-core` | Branding, themes and welcome screen |
| `packages/hl7` | HL7 Workbench (empty for now) |
| `docs` | Vision and architecture notes |

## Data

Use synthetic healthcare data only. Never put real patient data, credentials or employer configurations in issues, pull requests or commits.

## License

ZoeStudio's own code is licensed under [Apache 2.0](LICENSE). Eclipse Theia and other dependencies keep their own licenses.
