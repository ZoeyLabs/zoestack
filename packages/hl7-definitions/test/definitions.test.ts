import assert from 'node:assert/strict';
import { test } from 'node:test';
import { describe, findMeaning } from '../lib/index.js';
import { OPEN_DATA_TYPES, OPEN_SEGMENTS } from '../lib/open-data.js';
import { OPEN_TABLES } from '../lib/open-tables.js';
import { OWN_DATA_TYPES, OWN_SEGMENTS, SEGMENT_NAMES } from '../lib/own-data.js';
import { TABLE_LINKS } from '../lib/table-links.js';

const name = (segment: string, field?: number, component?: number, subcomponent?: number, valueType?: string) =>
    describe({ segment, field, component, subcomponent, valueType })?.name;

test('describes every level', () => {
    assert.equal(name('PID'), 'Patient');
    assert.deepEqual(describe({ segment: 'PID', field: 5 }), { name: 'Patient Name', dataType: 'XPN', table: undefined });
    assert.equal(name('PID', 5, 1), 'Family Name');
    assert.equal(name('PID', 3, 4), 'Assigning Authority');
    assert.equal(name('PID', 3, 4, 2), 'Universal ID');
    assert.equal(name('MSH', 1), 'Field Separator');
    assert.equal(name('MSH', 9, 2), 'Trigger Event');
    assert.equal(name('GT1', 3, 1), 'Family Name');
    assert.equal(name('ERR', 2, 3), 'Field number');
});

test('OBX-5 follows the data type in OBX-2', () => {
    assert.equal(name('OBX', 5, 2, undefined, 'CWE'), 'Text');
    assert.equal(name('OBX', 5, 1, undefined, 'XPN'), 'Family Name');
    assert.equal(name('OBX', 5, 1, undefined, 'ST'), undefined);
    assert.equal(name('OBX', 5, 1), undefined);
    assert.equal(name('OBX', 5), 'Observation Value');
});

test('returns undefined for what is not known', () => {
    for (const unknown of [name('ZPI'), name('ZPI', 1), name('PID', 99), name('PID', 5, 99), name('PID', 1, 2), name('constructor'), name('toString', 1)]) {
        assert.equal(unknown, undefined);
    }
});

test('explains codes', () => {
    const meaning = (code: string, segment: string, field: number, component?: number) =>
        findMeaning(describe({ segment, field, component })?.table ?? '', code)?.text;
    assert.equal(meaning('F', 'PID', 8), 'Female');
    assert.equal(meaning('F', 'PID', 8, 1), 'Female');
    assert.equal(meaning('F', 'PID', 8, 2), undefined);
    assert.equal(meaning('MR', 'PID', 3, 5), 'Medical record number');
    assert.equal(meaning('P', 'MSH', 11), 'Production');
    assert.equal(meaning('ADT', 'MSH', 9, 1), 'ADT message');
    assert.equal(meaning('Y', 'PID', 30), 'Yes');
    assert.equal(meaning('H', 'OBX', 8), 'High');
    assert.equal(meaning('NM', 'OBX', 2), 'Numeric');
    assert.equal(meaning('f', 'PID', 8), undefined);
    assert.equal(meaning('constructor', 'PID', 8), undefined);
    assert.equal(meaning('F', 'PID', 5, 1), undefined);
    assert.equal(findMeaning('0001', 'F')?.userDefined, true);
    assert.equal(findMeaning('0085', 'F')?.userDefined, false);
});

test('every table link leads somewhere', () => {
    for (const [link, table] of Object.entries(TABLE_LINKS)) {
        assert.ok(OPEN_TABLES[table], `${link} needs table ${table}`);
        const [id, number] = link.split(/[-.]/);
        const parts = { ...OPEN_SEGMENTS, ...OWN_SEGMENTS, ...OPEN_DATA_TYPES, ...OWN_DATA_TYPES }[id];
        assert.ok(parts?.[Number(number) - 1], `${link} does not exist`);
    }
    assert.deepEqual(Object.keys(OPEN_TABLES).sort(), [...new Set(Object.values(TABLE_LINKS))].sort());
    for (const [table, { codes }] of Object.entries(OPEN_TABLES)) {
        assert.ok(Object.values(codes).every(Boolean), `${table} has a code without a meaning`);
    }
});

test('the data is consistent', () => {
    const own = [...Object.keys(OWN_SEGMENTS), ...Object.keys(OWN_DATA_TYPES)];
    const open = [...Object.keys(OPEN_SEGMENTS), ...Object.keys(OPEN_DATA_TYPES)];
    assert.deepEqual(own.filter(id => open.includes(id)), [], 'our own data must not hide open data');
    for (const id of [...Object.keys(OPEN_SEGMENTS), ...Object.keys(OWN_SEGMENTS)]) {
        assert.ok(SEGMENT_NAMES[id], `${id} needs a name`);
    }
    for (const [id, parts] of Object.entries({ ...OPEN_SEGMENTS, ...OPEN_DATA_TYPES, ...OWN_SEGMENTS, ...OWN_DATA_TYPES })) {
        for (const [partName, type] of parts) {
            assert.equal(partName, partName.trim(), id);
            assert.doesNotMatch(partName, /[*+]$|[^\x20-\x7E]/, `${id}: ${partName}`);
            assert.match(type ?? 'ST', /^[A-Z][A-Z0-9]{1,2}$/, id);
        }
    }
});

// From the HL7 2.5.1 field counts. A missing or extra entry would shift every name after it.
test('our own segments have the right number of fields', () => {
    const counts = Object.fromEntries(Object.entries(OWN_SEGMENTS).map(([id, parts]) => [id, parts.length]));
    assert.deepEqual(counts, { ACC: 11, BHS: 12, BTS: 3, ERR: 12, FHS: 12, FTS: 2, GT1: 57, IN2: 72 });
});
