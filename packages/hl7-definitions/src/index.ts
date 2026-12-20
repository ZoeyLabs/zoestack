import type { Part } from './model.js';
import { OPEN_DATA_TYPES, OPEN_SEGMENTS } from './open-data.js';
import { OPEN_TABLES } from './open-tables.js';
import { OWN_DATA_TYPES, OWN_SEGMENTS, SEGMENT_NAMES } from './own-data.js';
import { TABLE_LINKS } from './table-links.js';

const SEGMENTS = { ...OPEN_SEGMENTS, ...OWN_SEGMENTS };
const DATA_TYPES = { ...OPEN_DATA_TYPES, ...OWN_DATA_TYPES };
/** Types that hold a code in their first part. The table belongs to the field that uses them. */
const CODED_TYPES = ['CE', 'CNE', 'CWE'];

/** Which part of a message to describe. Numbers start at 1, as in HL7 paths. */
export interface PartNumbers {
    segment: string;
    field?: number;
    component?: number;
    subcomponent?: number;
    /** The content of OBX-2, which decides the data type of OBX-5. */
    valueType?: string;
}

export interface Description {
    name: string;
    dataType?: string;
    /** The HL7 table with the codes for this part, e.g. `0001`. For a part made of smaller ones, it is for the first. */
    table?: string;
}

export interface CodeMeaning {
    text: string;
    table: string;
    /** HL7 only suggests the codes of this table, so a site may use them differently. */
    userDefined: boolean;
}

/**
 * Describes a segment, field, component or subcomponent.
 * There is one set of names for all HL7 versions, so older messages may officially use a slightly different name.
 * Returns `undefined` for anything not known, such as Z-segments.
 */
export function describe({ segment, field, component, subcomponent, valueType }: PartNumbers): Description | undefined {
    if (!field) {
        return Object.hasOwn(SEGMENT_NAMES, segment) ? { name: SEGMENT_NAMES[segment] } : undefined;
    }
    let part = partOf(SEGMENTS, segment, field);
    let table = linkOf(`${segment}-${field}`);
    if (part && segment === 'OBX' && field === 5) {
        part = [part[0], valueType];
    }
    for (const number of [component, subcomponent]) {
        if (number) {
            const type = part?.[1] ?? '';
            table = linkOf(`${type}.${number}`) ?? (number === 1 && CODED_TYPES.includes(type) ? table : undefined);
            part = partOf(DATA_TYPES, type, number);
        }
    }
    return part?.[0] ? { name: part[0], dataType: part[1] || undefined, table: table ?? tableOfFirstPart(part[1]) } : undefined;
}

/** Looks up what a code means. Returns `undefined` for codes that HL7 doesn't list, which can still be valid. */
export function findMeaning(table: string, code: string): CodeMeaning | undefined {
    const entry = Object.hasOwn(OPEN_TABLES, table) ? OPEN_TABLES[table] : undefined;
    return entry && Object.hasOwn(entry.codes, code) ? { text: entry.codes[code], table, userDefined: entry.userDefined } : undefined;
}

/** A value without separators is the first part of its data type: `P` in MSH-11 is PT.1. */
function tableOfFirstPart(type: string | undefined): string | undefined {
    const first = partOf(DATA_TYPES, type, 1);
    return first && (linkOf(`${type}.1`) ?? tableOfFirstPart(first[1]));
}

function linkOf(id: string): string | undefined {
    return Object.hasOwn(TABLE_LINKS, id) ? TABLE_LINKS[id] : undefined;
}

function partOf(lists: Record<string, readonly Part[]>, id: string | undefined, number: number): Part | undefined {
    return id && Object.hasOwn(lists, id) ? lists[id][number - 1] : undefined;
}
