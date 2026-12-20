import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { parseHl7 } from 'zoestack-hl7-parser';
import { getParserNotes, summarize } from '../lib/browser/message-summary.js';
import { MessageTree, nameOfParts } from '../lib/browser/message-tree.js';
import { SAMPLE_MESSAGES } from '../lib/browser/sample-messages.js';

const treeOf = (text: string) => new MessageTree(parseHl7(text));
const readSample = (name: string) => treeOf(readFileSync(new URL(`../../hl7-parser/test/samples/${name}.hl7`, import.meta.url), 'utf8'));
const valuesOf = (tree: MessageTree, line?: number) =>
    Object.fromEntries(summarize(tree, line ? tree.findAt({ line, column: 1 }) : undefined).items.map(({ label, value }) => [label, value]));

test('summarizes the header', () => {
    const tree = readSample('adt-a01');
    assert.deepEqual(valuesOf(tree), { Type: 'ADT', Event: 'A01', Version: '2.5.1', Format: 'ER7' });
    const { title, status, statusText, items } = summarize(tree);
    assert.deepEqual([title, status, statusText], ['ADT^A01', 'parsed', 'Parsed, 4 segments']);
    assert.match(items[1].meaning!, /Admit/);
});

test('describes the message at the cursor, with its own delimiters', () => {
    const tree = readSample('batch');
    assert.deepEqual([valuesOf(tree, 3).Message, valuesOf(tree, 3).Event], ['1 of 2', 'A01']);
    assert.deepEqual([valuesOf(tree, 6).Message, valuesOf(tree, 6).Type], ['2 of 2', 'ADT']);
});

test('does not call text without a header a parsed message', () => {
    assert.equal(summarize(treeOf('')).status, 'empty');
    for (const name of ['no-msh', 'not-hl7']) {
        const tree = readSample(name);
        assert.equal(summarize(tree).status, 'no-header');
        assert.equal(getParserNotes(tree.document).length, 1);
        assert.match(getParserNotes(tree.document)[0].text, /\|\^~\\&$/);
    }
    assert.deepEqual(getParserNotes(readSample('batch').document), []);
});

test('copes with a header that is cut short', () => {
    for (const text of ['MSH', 'MSH|', 'MSH|^~\\&', 'MSH|^~\\&|||||||']) {
        assert.equal(summarize(treeOf(text)).status, 'parsed', text);
        assert.equal(summarize(treeOf(text)).title, undefined, text);
    }
});

test('names the parts of a node', () => {
    const tree = treeOf('MSH|^~\\&|A\rPID|||1^2^3^Z&1&ISO~4||N^M\rPID||||||||X&Y');
    const partsOf = (line: number, column: number) => {
        let node = tree.findAt({ line, column });
        const names: string[] = [];
        for (; node; node = node.parent) {
            if (node.hasChildren) {
                names.push(nameOfParts(node, tree.getChildren(node)));
            }
        }
        return names;
    };
    assert.deepEqual(partsOf(2, 13), ['Subcomponents', 'Components', 'Repetitions', 'Fields']);
    assert.deepEqual(partsOf(2, 25), ['Components', 'Fields']);
    assert.deepEqual(partsOf(3, 12), ['Subcomponents', 'Components', 'Fields']);
});

test('samples are complete and their segments are known', () => {
    for (const { name, segments } of SAMPLE_MESSAGES) {
        const tree = treeOf(segments.join('\n'));
        assert.equal(summarize(tree).title, name.replace('_', '^'));
        assert.equal(tree.roots.length, segments.length);
        assert.ok(tree.roots.every(({ description }) => description), name);
    }
});

test('sample values are in the fields they are meant for', () => {
    const nameAt = (index: number, text: string) => {
        const { segments } = SAMPLE_MESSAGES[index];
        const line = segments.findIndex(segment => segment.includes(text));
        return treeOf(segments.join('\n')).findAt({ line: line + 1, column: segments[line].indexOf(text) + 1 })?.label;
    };
    assert.equal(nameAt(0, 'UNICODE'), 'MSH-18');
    assert.equal(nameAt(0, '20260115082500'), 'PV1-44');
    assert.equal(nameAt(0, 'V0001'), 'PV1-19.1');
    assert.equal(nameAt(1, 'CR'), 'OBR-24');
    assert.equal(nameAt(1, 'Cough'), 'OBR-13');
    assert.equal(nameAt(2, '20260115101000'), 'OBR-22');
});
