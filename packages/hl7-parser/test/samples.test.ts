/**
 * Checks every samples/*.hl7 file against its samples/*.expected.txt.
 * To add a case: add the .hl7 file, run `npm run test:update` and review the new expected file.
 */
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { test } from 'node:test';
import { findAtPosition, findByPath, formatPath, parseHl7, tokenizeLine } from '../lib/index.js';
import type { DelimiterState, Hl7Document, Hl7Node, Segment } from '../lib/index.js';

const samples = new URL('./samples/', import.meta.url);

for (const file of readdirSync(samples).filter(name => name.endsWith('.hl7')).sort()) {
    const text = readFileSync(new URL(file, samples), 'utf8');
    const document = parseHl7(text);

    test(`${file}: matches the expected result`, () => {
        const expected = new URL(file.replace(/\.hl7$/, '.expected.txt'), samples);
        if (process.env.UPDATE_EXPECTED) {
            writeFileSync(expected, describe(document));
        }
        assert.ok(existsSync(expected), `${file} has no expected result: run "npm run test:update"`);
        assert.equal(describe(document), readFileSync(expected, 'utf8'));
    });

    test(`${file}: positions point at the original text`, () => {
        const lines = text.split(/\r\n|\r|\n/);
        for (const node of document.segments.flatMap(withDescendants)) {
            const { start, end } = node.range;
            assert.equal(start.line, end.line);
            assert.equal(lines[start.line - 1].slice(start.column - 1, end.column - 1), node.raw);
        }
    });

    test(`${file}: no text is lost between fields`, () => {
        for (const { name, raw, fields } of document.segments) {
            const isHeader = ['MSH', 'FHS', 'BHS'].includes(name);
            const separator = isHeader ? raw.charAt(3) : raw.charAt(name.length);
            const values = fields.map(field => field.raw);
            assert.equal([name, ...(isHeader ? values.slice(1) : values)].join(separator), raw);
        }
    });

    test(`${file}: every cursor position leads to a path that finds the same place`, () => {
        for (const message of document.messages) {
            for (const segment of message.segments.filter(({ name }) => /^[A-Z][A-Z0-9]{2}$/.test(name))) {
                const { line } = segment.range.start;
                for (let column = segment.range.start.column; column <= segment.range.end.column; column++) {
                    const location = findAtPosition(document, { line, column });
                    assert.ok(location, `nothing found at ${line}:${column}`);
                    const deepest = location.subcomponent ?? location.component ?? location.repetition ?? location.field ?? location.segment;
                    assert.equal(findByPath(message, formatPath(location)), deepest);
                }
            }
        }
    });
}

for (const file of readdirSync(samples).filter(name => name.endsWith('.hl7')).sort()) {
    test(`${file}: colors agree with the parsed values`, () => {
        const text = readFileSync(new URL(file, samples), 'utf8');
        const lines = text.split(/\r\n|\r|\n/);
        let state: DelimiterState | undefined;
        const tokens = lines.map(line => {
            const result = tokenizeLine(line, state);
            state = result.state;
            return result.tokens;
        });
        for (const segment of parseHl7(text).segments) {
            for (const leaf of withDescendants(segment).filter(node => node.kind === 'subcomponent')) {
                const { line, column } = leaf.range.start;
                const inside = tokens[line - 1].filter(({ start }) => start >= column - 1 && start < leaf.range.end.column - 1);
                const header = ['MSH', 'FHS', 'BHS'].includes(segment.name) && leaf.range.start.column <= segment.range.start.column + 4;
                if (!header) {
                    assert.ok(inside.every(({ type }) => type === 'value' || type === 'escape'), `${segment.name} ${leaf.raw}`);
                }
            }
        }
    });
}

/** One line per value, so that expected files are easy to read and compare. */
function describe(document: Hl7Document): string {
    const output: string[] = [];
    for (const segment of document.segments) {
        const message = document.messages.findIndex(({ segments }) => segments.includes(segment));
        output.push(`${segment.name || '(no name)'}  line ${segment.range.start.line}, ${message < 0 ? 'envelope' : `message ${message + 1}`}`);
        for (const field of segment.fields) {
            const leaves = withDescendants(field).filter(node => node.kind === 'subcomponent' || isEmpty(node));
            for (const leaf of leaves) {
                const { start, end } = leaf.range;
                const path = pathTo(segment, leaf);
                output.push(`  ${path}  ${start.column}-${end.column}  ${leaf.kind === 'subcomponent' ? JSON.stringify(leaf.value) : '(empty)'}`);
            }
        }
    }
    return output.join('\n') + '\n';
}

function pathTo(segment: Segment, leaf: Hl7Node): string {
    for (const field of segment.fields) {
        for (const repetition of [undefined, ...field.repetitions]) {
            for (const component of [undefined, ...repetition?.components ?? []]) {
                for (const subcomponent of [undefined, ...component?.subcomponents ?? []]) {
                    if ((subcomponent ?? component ?? repetition ?? field) === leaf) {
                        return formatPath({ segment, field, repetition, component, subcomponent });
                    }
                }
            }
        }
    }
    throw new Error('The node is not in the segment');
}

function children(node: Hl7Node): Hl7Node[] {
    switch (node.kind) {
        case 'segment': return node.fields;
        case 'field': return node.repetitions;
        case 'repetition': return node.components;
        case 'component': return node.subcomponents;
        case 'subcomponent': return [];
    }
}

function isEmpty(node: Hl7Node): boolean {
    return node.kind !== 'subcomponent' && children(node).length === 0;
}

function withDescendants(node: Hl7Node): Hl7Node[] {
    return [node, ...children(node).flatMap(withDescendants)];
}
