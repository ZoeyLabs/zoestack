import assert from 'node:assert/strict';
import { test } from 'node:test';
import { tokenizeLine } from '../lib/index.js';

/** Writes tokens as `type:text`, which is easier to check than positions. */
function tokens(line: string, before?: Parameters<typeof tokenizeLine>[1]): string[] {
    const result = tokenizeLine(line, before).tokens;
    return result.map(({ start, type }, index) => `${type}:${line.slice(start, result[index + 1]?.start)}`);
}

test('colors each kind of delimiter', () => {
    assert.deepEqual(tokens('PID|1||A^B&C~D'), [
        'segment:PID', 'field:|', 'value:1', 'field:||', 'value:A', 'component:^', 'value:B', 'subcomponent:&', 'value:C', 'repetition:~', 'value:D'
    ]);
});

test('keeps the encoding characters of a header together', () => {
    assert.deepEqual(tokens('MSH|^~\\&|LAB'), ['segment:MSH', 'field:|', 'encoding:^~\\&', 'field:|', 'value:LAB']);
});

test('uses the delimiters of the header on the lines after it', () => {
    const { state } = tokenizeLine('MSH$%~\\&$LAB');
    assert.deepEqual(tokens('PID$A%B^C|D', state), ['segment:PID', 'field:$', 'value:A', 'component:%', 'value:B^C|D']);
});

test('marks only closed escape sequences', () => {
    assert.deepEqual(tokens('NTE|A\\T\\B\\X|C'), ['segment:NTE', 'field:|', 'value:A', 'escape:\\T\\', 'value:B\\X', 'field:|', 'value:C']);
});

test('accepts text that is not HL7', () => {
    assert.deepEqual(tokens('hello'), ['value:hello']);
    assert.deepEqual(tokens(''), []);
    assert.deepEqual(tokens('MSH'), ['segment:MSH']);
});
