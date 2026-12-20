# zoestack-hl7-parser

Reads HL7 v2 text into segments, fields, repetitions, components and subcomponents, each with its position in the text. It has no Theia or Node dependencies, so it can run anywhere.

**Status: working.** Used by [`packages/hl7`](../hl7).

```ts
import { findAtPosition, findByPath, formatPath, parseHl7 } from 'zoestack-hl7-parser';

const document = parseHl7(text);
findByPath(document.messages[0], 'PID-5.1')?.raw;            // "TESTER"
formatPath(findAtPosition(document, { line: 2, column: 8 })!); // "PID-3"
```

- `raw` is the text as written; a subcomponent's `value` has its escape sequences decoded.
- Lines and columns start at 1, as in the editor.
- `tokenizeLine` splits a line for syntax coloring, with the same delimiter rules.
- Malformed messages never throw. Validation will be a separate step.

## Why it wraps Glion

The low-level reading is done by [`@glion/parser`](https://github.com/rethinkhealth/glion) (MIT), formerly `@rethinkhealth/hl7v2-parser`. It is pre-1.0 and changes often, so its version is pinned and only `src/parser.ts` uses it. The rest of ZoeStack uses our own model.

We read header segments and delimiters ourselves because Glion 0.31.0 misreads a short MSH-2 and only recognizes an MSH at the very start of the text.

## Tests

```bash
npm test
```

To add a case, put a synthetic message in `test/samples/name.hl7`, run this from this folder, and review the new `name.expected.txt`:

```bash
npm run test:update
```
