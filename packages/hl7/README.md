# zoestack-hl7

The Theia extension for the HL7 Workbench: editing, inspecting, validating and sending HL7 v2 messages.

| Feature | Status |
|---|---|
| Colors for `.hl7` files, using each message's own delimiters | Working |
| Message Tree view, linked to the text, with search | Working |
| Original line endings kept on save | Working, `.hl7` files only |
| Field names in the tree, on hover and in search | Working |
| Code meanings, such as Female for `F` in PID-8 | Working |
| Workbench: side bar, toolbar, Message Tree and Field Inspector next to the text, sample messages | Working |
| Parser warnings in the Problems view (text without an MSH segment) | Working |
| Validate, Format, Send, Export, the other tools and bottom panel views | Placeholders, marked Planned |
| Validation | Planned |
| MLLP send, receive and ACK viewing | Planned |

## How it fits together

| File in `src/browser` | What it does |
|---|---|
| `hl7-language.ts` | Registers the language, its colors and its default editor settings |
| `hl7-file-resource.ts`, `line-endings.ts` | Put the original line endings back when a file is saved |
| `hl7-hover.ts` | Shows path, name, data type and code meaning under the mouse |
| `hl7-editors.ts` | Adds the panes to every HL7 editor, and knows which message is the current one |
| `editor-message.ts` | Reads the message in one editor and keeps text and panes in step |
| `message-tree.ts`, `message-summary.ts` | The tree's contents and search, and the message summary, without any UI |
| `message-header-widget.tsx`, `message-side-widget.ts` | The toolbar with the summary, and the side pane |
| `message-tree-widget.tsx`, `field-inspector-widget.tsx` | The two parts of the side pane |
| `message-status-contribution.ts` | The status bar and the Problems view |
| `workbench-*.ts(x)` | The side bar, and opening tools and messages |
| `planned-features.ts` | Everything that is only a placeholder. Remove an entry when it is built |
| `hl7-status-bar-contribution.ts` | Shows the real line endings in the status bar |

- A Message Editor is a normal Theia editor tab with panes around it, from `editor-with-panes.ts` in `packages/zoestack-core`. Other modules can add panes for their own language by binding an `EditorPanesProvider`.
- The HL7 parser is its own package, [`packages/hl7-parser`](../hl7-parser), without Theia or Node dependencies.
- Field names and code meanings come from [`packages/hl7-definitions`](../hl7-definitions).
- The colors are in `packages/zoestack-core/src/browser/zoestack-themes.ts`, with the other theme colors.
- MLLP and other network I/O will go in `src/node`, because it must stay in the backend.

## Line endings

HL7 uses CR, but the editor only knows LF and CRLF, so it would change the file on save. `LineEndings` remembers the ending of every line and puts it back, also in files that mix them. New lines get the most common one. If you pick another line ending in the status bar, your choice wins.

New and sample messages start without a file, so they are first saved with LF.

## Tests

`npm test` covers the line endings, the tree, the summary and the samples. The view itself is checked by hand in the app.
