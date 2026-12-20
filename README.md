<img src="applications/electron/resources/icon.png" alt="ZoeStack icon" width="96">

# ZoeStack

An open-source, local-first desktop IDE for healthcare interoperability engineers working with HL7 v2, FHIR and DICOM. Built on [Eclipse Theia](https://theia-ide.org/).

## Status

Early development. You can open and inspect HL7 v2 files. Validation and sending don't exist yet.

| Module | Status |
|---|---|
| App shell: themes, welcome screen, editor, terminal | Working |
| HL7 Workbench: editor colors, message tree, field names, code meanings | Working |
| HL7 Workbench: validation, MLLP | Planned, next |
| FHIR Explorer | Planned |
| Simulation Lab | Planned |
| Gateway Manager | Planned |

The full plan is in [docs/vision.md](docs/vision.md).

## Run from source

There are no installers yet. You need [Node.js](https://nodejs.org/) 24 and the [Theia build prerequisites](https://github.com/eclipse-theia/theia/blob/master/doc/Developing.md#prerequisites). So far it has only been tested on macOS with Apple Silicon.

```bash
git clone https://github.com/ZoeyLabs/zoestack.git
cd zoestack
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
| `packages/zoestack-core` | Branding, themes and welcome screen |
| `packages/hl7-parser` | HL7 v2 parser |
| `packages/hl7-definitions` | HL7 field names, data types and code tables |
| `packages/hl7` | HL7 Workbench |
| `docs` | Vision and architecture notes |

## Data

Use synthetic healthcare data only. Never put real patient data, credentials or employer configurations in issues, pull requests or commits.

## License

ZoeStack's own code is licensed under [Apache 2.0](LICENSE). Eclipse Theia and other dependencies keep their own licenses. HL7 field names come partly from HL7's openly licensed [v2-to-fhir](https://github.com/HL7/v2-to-fhir) project, and code meanings from [HL7 Terminology](https://terminology.hl7.org); see [NOTICE](NOTICE).

HL7 and FHIR are the registered trademarks of Health Level Seven International and their use does not constitute endorsement by HL7. ZoeStack is not affiliated with HL7.
