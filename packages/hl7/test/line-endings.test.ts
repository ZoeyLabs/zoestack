import assert from 'node:assert/strict';
import { test } from 'node:test';
import { LineEndings } from '../lib/browser/line-endings.js';

/** Does what the editor does when it opens a file: one ending for all lines, never CR. */
function open(original: string): { endings: LineEndings, text: string } {
    const all = original.match(/\r\n|\r|\n/g) ?? [];
    const eol = all.filter(ending => ending !== '\n').length > all.length / 2 ? '\r\n' : '\n';
    return { endings: new LineEndings(original), text: original.replace(/\r\n|\r|\n/g, eol) };
}

test('saving without edits gives back the same file', () => {
    for (const original of ['', 'MSH', 'A\rB\rC\r', 'A\rB', 'A\nB\n', 'A\r\nB\r\n', 'A\rB\n\rC\r\n', 'A\rB\r\nC\rD\r\n', 'A\nB\nC\rD', '\r\r\n\n']) {
        const { endings, text } = open(original);
        assert.equal(endings.restore(text), original, JSON.stringify(original));
    }
});

test('new and changed lines get the main line ending', () => {
    const { endings, text } = open('A\rB\rC\r');
    assert.equal(text, 'A\r\nB\r\nC\r\n');
    assert.equal(endings.restore('A\r\nNEW\r\nB\r\nC\r\n'), 'A\rNEW\rB\rC\r');
    assert.equal(endings.restore('A\r\nCHANGED\r\nC\r\n'), 'A\rCHANGED\rC\r');
    assert.equal(endings.restore('A\r\nC\r\n'), 'A\rC\r');
    assert.equal(endings.restore('A\r\nB\r\nC\r\nD'), 'A\rB\rC\rD');
});

test('an edit in a mixed file leaves the other lines alone', () => {
    const { endings } = open('A\rB\r\nC\rD\r\n');
    assert.equal(endings.restore('A\r\nNEW\r\nB\r\nC\r\nD\r\n'), 'A\rNEW\rB\r\nC\rD\r\n');
});

test('repeated saves keep working', () => {
    const { endings } = open('A\rB\r');
    const first = endings.restore('A\r\nX\r\nB\r\n');
    assert.equal(first, 'A\rX\rB\r');
    assert.equal(endings.afterSaving(first).restore('A\r\nX\r\nY\r\nB\r\n'), 'A\rX\rY\rB\r');
});

test('a line ending picked by the user wins', () => {
    const { endings } = open('A\rB\r');
    assert.equal(endings.restore('A\nB\n'), 'A\nB\n');
});

test('reports the main line ending', () => {
    assert.equal(new LineEndings('A\rB\rC\n').main, '\r');
    assert.equal(new LineEndings('A').main, undefined);
    assert.equal(new LineEndings('A\nB').needsRestoring, false);
    assert.equal(new LineEndings('A\rB').needsRestoring, true);
});
