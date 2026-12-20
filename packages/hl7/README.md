# zoestudio-hl7

The Theia extension for the HL7 Workbench: editing, inspecting, validating and sending HL7 v2 messages.

**Status: planned.** This is an empty skeleton that both apps load. It adds nothing to the UI yet.

- `src/browser`: UI code.
- `src/node` (later): MLLP and other network I/O, which must stay in the backend.
- The HL7 parser will be its own package without Theia or Node dependencies, so it doesn't belong here.
