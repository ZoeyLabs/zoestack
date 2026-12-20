import assert from 'node:assert/strict';
import { test } from 'node:test';
import { findAtPosition, findByPath, formatPath, parseHl7 } from '../lib/index.js';

const MESSAGE = [
    'MSH|^~\\&|LAB|ZOE HOSPITAL|EHR|ZOE CLINIC|20260115083000||ORU^R01|1|P|2.5.1',
    'PID|1||100001^^^ZOE&1.2.3&ISO~100002||TESTER^ALICE',
    'OBX|1|TX|A||first',
    'OBX|2|TX|B||A\\T\\B'
].join('\r');

function raw(path: string): string | undefined {
    return findByPath(parseHl7(MESSAGE).messages[0], path)?.raw;
}

test('finds values by path', () => {
    assert.equal(raw('MSH-1'), '|');
    assert.equal(raw('MSH-2'), '^~\\&');
    assert.equal(raw('MSH-9.2'), 'R01');
    assert.equal(raw('PID-5.1'), 'TESTER');
    assert.equal(raw('PID-3'), '100001^^^ZOE&1.2.3&ISO~100002');
    assert.equal(raw('PID-3[2]'), '100002');
    assert.equal(raw('PID-3.4.2'), '1.2.3');
    assert.equal(raw('OBX[2]-3'), 'B');
});

test('returns undefined for what the message does not have', () => {
    for (const path of ['ZZZ', 'PID-99', 'PID-2.1', 'PID-5.9', 'PID-3[3]', 'OBX[3]-1', 'PID-0']) {
        assert.equal(raw(path), undefined, path);
    }
});

test('rejects invalid paths', () => {
    for (const path of ['', 'pid-5', 'PID.5', 'PID-', 'PID-5.1.1.1', 'PID-x']) {
        assert.throws(() => raw(path), /Invalid HL7 path/, path);
    }
});

test('finds the path at a cursor position', () => {
    const document = parseHl7(MESSAGE);
    const pathAt = (line: number, column: number) => {
        const location = findAtPosition(document, { line, column });
        return location && formatPath(location);
    };
    assert.equal(pathAt(2, 1), 'PID');
    assert.equal(pathAt(2, 5), 'PID-1');
    assert.equal(pathAt(2, 7), 'PID-2');
    assert.equal(pathAt(2, 22), 'PID-3.4.2');
    assert.equal(pathAt(4, 5), 'OBX[2]-1');
    assert.equal(pathAt(9, 1), undefined);
});

test('keeps both the decoded value and the original text', () => {
    const node = findByPath(parseHl7(MESSAGE).messages[0], 'OBX[2]-5.1.1');
    assert.ok(node?.kind === 'subcomponent');
    assert.equal(node.value, 'A&B');
    assert.equal(node.raw, 'A\\T\\B');
});

test('uses the default delimiters given for text without a header', () => {
    const { messages } = parseHl7('PID$1$$A%B', { defaultDelimiters: { field: '$', component: '%' } });
    assert.equal(findByPath(messages[0], 'PID-3.2')?.raw, 'B');
});

test('accepts empty and cut-off input', () => {
    assert.deepEqual(parseHl7(''), { segments: [], messages: [] });
    for (let length = 1; length <= MESSAGE.length; length++) {
        assert.equal(parseHl7(MESSAGE.slice(0, length)).messages.length, 1, `first ${length} characters`);
    }
});
