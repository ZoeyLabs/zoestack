# Project: ZoeStudio

## Project Vision

We are building an open-source, cross-platform Integrated Development Environment (IDE) specifically designed for healthcare interoperability engineers, implementation engineers, healthcare software developers and medical device manufacturers.

The vision is to create a unified healthcare engineering workspace that combines the capabilities of Postman, VS Code, Wireshark, Mirth Connect and a simulated healthcare environment into one modern, extensible application.

Rather than reinventing existing healthcare protocols and infrastructure, we want to leverage established open-source projects and provide a consistent, intuitive interface for configuring, managing and using them.

Our application should eventually allow engineers to build, simulate, transform, validate, troubleshoot, test and deploy healthcare integrations from a single workspace.

## About Me

I am an Implementation Engineer working in healthcare interoperability. I have professional experience with HL7, DICOM, networking, Wireshark, Mirth Connect, PACS and medical device integrations.

I am currently expanding my knowledge of FHIR and software development.

I am not a professional software developer, so explain architectural decisions when necessary, maintain clean code and help me understand what we are building. Act as a senior software engineer and technical architect collaborating with me on this project.

## Core Product Principles

- Completely open-source core application.
- Local-first architecture with no mandatory cloud services or accounts.
- Modern, professional and intuitive user experience.
- Modular and extensible architecture.
- Cross-platform support for macOS, Windows and Linux.
- Leverage mature open-source technologies instead of reinventing them.
- Keep the base application lightweight.
- Allow users to install optional healthcare modules as needed.
- Follow established healthcare interoperability standards.
- Make common healthcare integration workflows accessible without requiring extensive programming knowledge.
- Protect patient data and credentials by default.
- Maintain clear documentation so other developers can contribute.

## Technology Stack

Our initial proposed technology stack is:

- **Eclipse Theia:** Foundation for the IDE and application framework.
- **TypeScript:** Primary programming language.
- **React:** Custom healthcare-specific interfaces.
- **Node.js:** Backend services and orchestration.
- **Electron:** Cross-platform desktop application.
- **Monaco Editor:** Message, JSON, XML and configuration editing.
- **SQLite:** Local application state and persistence where appropriate.
- **YAML/JSON:** Portable workspace and integration configurations.
- **Docker:** Optional external healthcare services.
- **GitHub:** Source control and open-source collaboration.
- **GitHub Actions:** Automated testing, builds and releases.
- **Homebrew:** Initial macOS distribution through a custom tap.

Apache 2.0 is our proposed license for original application code, subject to compatibility with the underlying framework and dependencies.

Use the official Eclipse Theia reference application as a starting point where appropriate. Avoid unnecessarily forking or modifying the underlying Theia framework.

This technology stack is a starting recommendation, not an inflexible requirement. Evaluate the official documentation and current supported versions before implementing anything. Recommend alternatives when there is a meaningful technical benefit.

## UI and Design Direction

The application should look like a modern, professional engineering IDE inspired by VS Code, Postman and Apple's clean design philosophy.

Use Eclipse Theia's existing layout, editor and workspace functionality wherever practical.

The interface should include:

- A narrow vertical activity bar on the far left with icons representing healthcare modules.
- A contextual sidebar for workspace files, connections, messages and resources.
- A central tabbed workspace for opening multiple tools simultaneously.
- An optional bottom panel for logs, terminal output, connection activity and errors.
- A bottom status bar displaying the active workspace, running services and connection status.
- A clean welcome dashboard with quick actions.
- Dark and light themes.
- Consistent typography, spacing, iconography and visual hierarchy.
- Minimal decorative elements and restrained accent colors.

The default dark theme uses navy backgrounds (`#090B24`), subtle borders, off-white text (`#F5F7FF`) and a restrained violet accent (`#635BFF`). The brand gradient (cyan `#00E5F5`, blue `#168BFF`, violet, purple `#9333EA`, magenta `#C33FF2`) is reserved for the icon and small highlights. Green, amber and red should primarily communicate meaningful operational states.

### Conceptual Layout

The following represents the intended visual structure, not a rigid implementation requirement.

```text
┌──────────────────────────────────────────────────────────────┐
│  ◈ ZoeStudio                           Search  Settings │
├─────┬────────────────┬───────────────────────────────────────┤
│     │ WORKSPACE      │                                       │
│  ⌂  │                │  Welcome to ZoeStudio            │
│  ▣  │ Connections    │                                       │
│  ⇄  │ HL7 Messages   │  Build, test and connect healthcare   │
│  ◇  │ FHIR Resources │  systems from one workspace.           │
│  ▤  │ DICOM Studies  │                                       │
│  ⚗  │ Transformations│  ┌─────────────┐ ┌─────────────┐      │
│  ◉  │ Test Suites    │  │ HL7         │ │ FHIR        │      │
│     │                │  │ Workbench   │ │ Explorer    │      │
│     │ LOCAL SERVICES │  └─────────────┘ └─────────────┘      │
│     │                │                                       │
│     │ ● MLLP Server  │  ┌─────────────┐ ┌─────────────┐      │
│     │ ○ HAPI FHIR    │  │ Simulation  │ │ Gateway     │      │
│     │ ○ Orthanc      │  │ Lab         │ │ Manager     │      │
│     │                │  └─────────────┘ └─────────────┘      │
│     │                │                                       │
├─────┴────────────────┴───────────────────────────────────────┤
│  Ready · Local workspace                 Services running: 1 │
└──────────────────────────────────────────────────────────────┘
```

The UI should feel like a cohesive application, not a collection of unrelated websites embedded into an IDE.

Avoid displaying nonfunctional features as though they are operational. Future modules may be represented in the design when useful, but clearly identify their development status.

## Long-Term Application Modules

### 1. HL7 Workbench — Initial Priority

A comprehensive environment for working with HL7 v2 messages.

Potential capabilities:

- HL7 message editor.
- Syntax highlighting.
- Structured segment and field inspection.
- Human-readable field descriptions.
- HL7 message parsing and validation.
- MLLP sender and receiver.
- Configurable TCP connections.
- ACK generation and analysis.
- Message history.
- Message comparison.
- Synthetic HL7 message generation.
- Reusable message templates.
- Message filtering and transformation.
- Support for common message types such as ADT, ORM and ORU.
- Support for vendor-specific fields and Z-segments.

This should be our first functional healthcare module.

### 2. FHIR Explorer

A healthcare-specific API workbench.

Potential capabilities:

- Connect to FHIR servers.
- Browse and query resources.
- Create and update resources.
- Authentication and OAuth configuration.
- FHIR worklist exploration.
- Resource validation.
- CapabilityStatement inspection.
- Saved requests and connections.
- Human-readable representations of clinical resources.

Initially prioritize FHIR R4.

### 3. Transformation Studio

A unified interface for healthcare data transformation.

Potential capabilities:

- HL7 v2 to FHIR conversion.
- FHIR to HL7 conversion where supported.
- ORU-to-FHIR transformations.
- Side-by-side input and output editors.
- Visual field mapping.
- Custom mapping rules.
- Validation reports.
- Unmapped field and data-loss detection.
- Standards-based transformation profiles.

Leverage existing converters and official HL7 mapping implementation guides rather than inventing our own clinical standards.

### 4. Simulation Lab

A configurable simulated healthcare environment.

Potential capabilities:

- Mock FHIR servers.
- Mock HL7 endpoints.
- Synthetic patients.
- Synthetic clinical orders.
- Worklist simulation.
- PACS simulation.
- Simulated medical devices.
- Configurable response behavior.
- Reusable clinical test scenarios.

The long-term goal is to simulate complete clinical workflows using consistent patient and order identifiers across multiple protocols.

### 5. Gateway Manager

An interface for configuring and managing healthcare integration services.

Potential capabilities:

- HL7 routing.
- FHIR routing.
- DICOM routing.
- Source and destination configuration.
- Message transformation.
- Persistent queues.
- Retry policies.
- Message replay.
- Delivery monitoring.
- TLS and mutual TLS configuration.
- Integration engine management.

Initially leverage existing open-source integration engines rather than building an entire production gateway ourselves.

Production gateway services should eventually be deployable independently of the desktop IDE.

### 6. DICOM Workbench

Potential capabilities:

- DICOM metadata inspection.
- C-ECHO.
- C-STORE.
- C-FIND.
- Modality Worklist queries.
- Association troubleshooting.
- PACS connectivity.
- Image viewing.
- DICOMweb tools.

### 7. Diagnostics and Security

Potential capabilities:

- DNS and TCP connectivity testing.
- HTTP request testing.
- TLS certificate inspection.
- Mutual TLS diagnostics.
- OAuth troubleshooting.
- Packet capture analysis.
- HL7 and DICOM protocol analysis.
- Authorized healthcare security testing.

### 8. Automated Testing

Potential capabilities:

- Integration test suites.
- Message validation.
- Transformation regression testing.
- End-to-end clinical workflow testing.
- Interoperability conformance testing.
- Exportable test reports.

## Existing Open-Source Projects to Evaluate

We want to leverage existing projects where appropriate, including:

| Project | Potential purpose |
|---|---|
| Eclipse Theia | IDE foundation |
| Eclipse Open Integration Engine | Healthcare integration engine |
| HAPI FHIR | FHIR server and tooling |
| HL7 Validator | FHIR validation |
| Microsoft FHIR Converter | Healthcare data transformation |
| Synthea | Synthetic patient generation |
| Orthanc | PACS server and simulation |
| DCMTK | DICOM networking |
| OHIF | Medical imaging viewer |
| Inferno | FHIR conformance testing |
| TShark | Network packet analysis |
| Perfuse | Lightweight healthcare integration engine |

These are candidates, not mandatory dependencies. Evaluate their maintenance status, APIs, licensing, deployment requirements and cross-platform compatibility before integrating them.

For the initial HL7 module, research suitable TypeScript or Node.js HL7 parsing libraries before choosing an implementation.

## Modular Architecture

The application should eventually consist of several architectural layers:

```text
ZoeStudio
    │
    ├── Eclipse Theia Application
    │     ├── Custom UI
    │     ├── Editors
    │     ├── Navigation
    │     └── Workspaces
    │
    ├── Studio Core
    │     ├── Connections
    │     ├── Configuration
    │     ├── Credentials
    │     ├── Logging
    │     └── Application Events
    │
    ├── Healthcare Extensions
    │     ├── HL7
    │     ├── FHIR
    │     ├── DICOM
    │     ├── Transformation
    │     ├── Simulation
    │     ├── Gateway
    │     └── Diagnostics
    │
    └── Service Manager
          ├── Native Processes
          ├── Docker Containers
          └── Remote Services
```

Keep modules independent and establish sensible shared interfaces. We eventually want community developers to contribute healthcare-specific extensions without modifying the entire application.

However, do not overengineer the extension SDK or service manager before we have working features.

## Workspace Concept

Users should eventually be able to create reusable workspaces representing healthcare integration projects.

A workspace could contain saved connections, sample messages, transformation configurations, simulation environments, gateway configurations and test suites.

Workspaces should be portable and suitable for version control, while excluding credentials and sensitive clinical data by default.

## Development Roadmap

### Phase 1 — Application Foundation

- Evaluate the official Eclipse Theia reference application.
- Establish the local development environment.
- Get the reference application running successfully.
- Establish our own branded desktop application.
- Customize navigation and the welcome screen.
- Establish a maintainable project structure.
- Create the foundation for adding healthcare-specific modules.

### Phase 2 — HL7 Workbench

- Create the first healthcare-specific extension.
- Implement an HL7 message editor.
- Introduce message parsing and structured inspection.
- Display segment and field descriptions.
- Add message validation.
- Add MLLP sending and receiving.
- Introduce ACK inspection and connection management.

### Phase 3 — Expanded HL7 Tooling

- Message history.
- Saved connections.
- Synthetic messages.
- Reusable templates.
- Message comparison.
- Basic transformations.
- Automated HL7 testing.

### Phase 4 — Service Management and FHIR

- Introduce optional external service management.
- Integrate a local FHIR server.
- Build the FHIR Explorer.
- Introduce ORU-to-FHIR conversion and validation.

### Phase 5 — Simulation and Gateway

- Build interconnected simulated clinical environments.
- Integrate an existing open-source integration engine.
- Add gateway management and monitoring.
- Introduce end-to-end workflow testing.

### Future Expansion

- DICOM.
- PACS simulation.
- Advanced diagnostics.
- Security testing.
- Community extension ecosystem.
- Independent gateway deployment.

## Deployment Vision

The initial development platform is macOS on Apple Silicon.

Eventually, users should be able to install the studio through:

- Homebrew Cask.
- macOS DMG.
- Windows installer or WinGet.
- Linux packages or AppImage.
- GitHub Releases.

Optional healthcare infrastructure should be installable through the studio rather than bundled into every installation.

The base application should not require Docker, Java or other external healthcare runtimes unless a specific optional module needs them.

## Development Expectations

- Work incrementally.
- Prefer mature libraries and established standards.
- Keep code modular, readable and maintainable.
- Avoid unnecessary dependencies.
- Explain major architectural decisions.
- Do not introduce multiple programming languages without a clear need.
- Maintain documentation as we develop.
- Write meaningful tests.
- Use synthetic healthcare data exclusively during development.
- Keep sensitive data and credentials out of logs and version control.
- Verify licensing before distributing third-party components.
- Keep the project vendor-neutral and avoid proprietary employer code or configurations.

