import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { test } from 'node:test';
import { parseHl7 } from 'zoestack-hl7-parser';
import { MessageTree } from '../lib/browser/message-tree.js';
import type { TreeNode } from '../lib/browser/message-tree.js';

const samples = new URL('../../hl7-parser/test/samples/', import.meta.url);

const MESSAGE = [
    'MSH|^~\\&|LAB|ZOE HOSPITAL|||20260115083000||ORU^R01|1|P|2.5.1',
    'PID|1||100001^^^ZOE&1.2.3&ISO~100002||TESTER^ALICE',
    'OBX|1|TX|||A\\T\\B'
].join('\r');

function treeOf(text: string): MessageTree {
    return new MessageTree(parseHl7(text));
}

function labels(tree: MessageTree, expanded: string[], showEmpty = false): string[] {
    return tree.getRows(node => expanded.includes(node.label), showEmpty).map(({ node, depth }) => '  '.repeat(depth) + node.label);
}

test('shows segments, then the parts of what is expanded', () => {
    const tree = treeOf(MESSAGE);
    assert.deepEqual(labels(tree, []), ['MSH', 'PID', 'OBX']);
    assert.deepEqual(labels(tree, ['PID', 'PID-3', 'PID-3[1]', 'PID-3.4']), [
        'MSH', 'PID', '  PID-1', '  PID-3', '    PID-3[1]', '      PID-3.1', '      PID-3.4',
        '        PID-3.4.1', '        PID-3.4.2', '        PID-3.4.3', '    PID-3[2]', '  PID-5', 'OBX'
    ]);
    assert.deepEqual(labels(tree, ['PID'], true), ['MSH', 'PID', '  PID-1', '  PID-2', '  PID-3', '  PID-4', '  PID-5', 'OBX']);
});

test('groups segments when there are several messages', () => {
    const tree = treeOf(`FHS|^~\\&\r${MESSAGE}\r${MESSAGE}\rFTS|1`);
    assert.deepEqual(labels(tree, ['Message 2']), ['FHS', 'Message 1', 'Message 2', '  MSH', '  PID', '  OBX', 'FTS']);
    assert.equal(tree.roots[1].value, 'ORU^R01  1');
    assert.equal(tree.findAt({ line: 6, column: 1 })?.key, '2/PID');
});

test('searches by path and by decoded value', () => {
    const tree = treeOf(MESSAGE);
    assert.deepEqual(tree.search('pid-5', 10).map(node => node.label), ['PID-5', 'PID-5.1', 'PID-5.2']);
    assert.deepEqual(tree.search('a&b', 10).map(node => node.label), ['OBX-5']);
    assert.deepEqual(tree.search('nothing', 10), []);
    assert.equal(tree.search('pid', 3).length, 3);
});

test('knows what each part holds', () => {
    const tree = treeOf([MESSAGE, 'OBX|2|CWE|||F^Female', 'ZPI|1'].join('\r'));
    const name = (line: number, column: number) => tree.findAt({ line, column })?.description?.name;
    assert.equal(name(2, 1), 'Patient');
    assert.equal(name(2, 22), 'Universal ID');
    assert.equal(name(2, 33), 'Patient Identifier List');
    assert.equal(name(4, 17), 'Text');
    assert.equal(name(5, 1), undefined);
    assert.equal(name(5, 5), undefined);
});

test('explains codes, but not composite values', () => {
    const tree = treeOf([MESSAGE, 'PID|1|||||||F||W^White', 'PV1|1|XX'].join('\r'));
    const meaning = (line: number, column: number) => tree.findAt({ line, column })?.meaning?.text;
    assert.equal(meaning(4, 13), 'Female');
    assert.equal(tree.search('female', 10)[0]?.label, 'PID[2]-8');
    assert.equal(tree.findAt({ line: 5, column: 7 })?.meaning, undefined);
    assert.equal(tree.search('pid[2]-10', 1)[0]?.meaning, undefined);
});

test('searches by name', () => {
    assert.deepEqual(treeOf(MESSAGE).search('family name', 10).map(node => node.label), ['PID-5.1']);
});

for (const file of readdirSync(samples).filter(name => name.endsWith('.hl7'))) {
    test(`${file}: every cursor position finds the smallest node around it`, () => {
        const text = readFileSync(new URL(file, samples), 'utf8');
        const tree = treeOf(text);
        const reference = treeOf(text);
        const all: TreeNode[] = [];
        const collect = (nodes: TreeNode[]) => nodes.forEach(node => { all.push(node); collect(reference.getChildren(node)); });
        collect(reference.roots);
        assert.equal(new Set(all.map(node => node.key)).size, all.length, 'keys are unique');
        for (const { range } of tree.document.segments) {
            for (let column = range.start.column; column <= range.end.column; column++) {
                const line = range.start.line;
                const found = tree.findAt({ line, column });
                const around = all.filter(node => node.kind !== 'message' && node.range.start.line === line
                    && node.range.start.column <= column && column <= node.range.end.column);
                assert.equal(found?.key, around.at(-1)?.key && deepest(around, reference)?.key, `${line}:${column}`);
            }
        }
    });
}

/** Follows the first match down, as the parser does. */
function deepest(around: TreeNode[], tree: MessageTree): TreeNode | undefined {
    let node = around.find(({ kind }) => kind === 'segment');
    for (let next = node; next; next = tree.getChildren(next).find(child => around.includes(child))) {
        node = next;
    }
    return node;
}
