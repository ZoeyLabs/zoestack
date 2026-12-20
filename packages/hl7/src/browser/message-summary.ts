import { describe, findMeaning } from 'zoestack-hl7-definitions';
import { findByPath } from 'zoestack-hl7-parser';
import type { Delimiters, Hl7Document, Hl7Message, Range } from 'zoestack-hl7-parser';
import type { MessageTree, TreeNode } from './message-tree.js';

export interface SummaryItem {
    label: string;
    value: string;
    meaning?: string;
}

/** What can be said about a message at a glance, without validating it. */
export interface MessageSummary {
    /** Short text for the status bar, such as `ADT^A01`. */
    title?: string;
    /** Only what the message has: type, trigger event, version and so on. */
    items: SummaryItem[];
    status: 'empty' | 'parsed' | 'no-header';
    statusText: string;
}

/** Something the parser had to assume, at the place where it did. */
export interface ParserNote {
    range: Range;
    text: string;
}

/** Describes the message that holds the selected part, or the first one. */
export function summarize({ document }: MessageTree, selected?: TreeNode): MessageSummary {
    const { messages } = document;
    if (messages.length === 0) {
        return { items: [], status: 'empty', statusText: 'No message yet' };
    }
    const line = selected?.range.start.line;
    const index = Math.max(0, messages.findIndex(({ segments }) =>
        line !== undefined && segments[0].range.start.line <= line && line <= segments[segments.length - 1].range.end.line));
    const message = messages[index];
    const position: SummaryItem[] = messages.length > 1 ? [{ label: 'Message', value: `${index + 1} of ${messages.length}` }] : [];
    const segmentCount = `${message.segments.length} ${message.segments.length === 1 ? 'segment' : 'segments'}`;
    if (!hasHeader(message)) {
        return { items: position, status: 'no-header', statusText: `${segmentCount}, no MSH` };
    }
    const type = read(message, 9, 1);
    const event = read(message, 9, 2);
    const version = read(message, 12, 1);
    const charset = read(message, 18);
    return {
        title: [type?.value, event?.value].filter(Boolean).join('^') || undefined,
        items: [
            ...position,
            ...item('Type', type),
            ...item('Event', event),
            ...item('Version', version),
            // The only format the parser reads. The other one, XML, has no MSH line.
            { label: 'Format', value: 'ER7', meaning: 'Segments and delimiters, not XML' },
            ...item('Character set', charset)
        ],
        status: 'parsed',
        statusText: `Parsed, ${segmentCount}`
    };
}

/** Reading never fails, but without a header the delimiters are a guess. This isn't validation. */
export function getParserNotes({ messages }: Hl7Document): ParserNote[] {
    return messages.filter(message => !hasHeader(message)).map(({ segments, delimiters }) => ({
        range: segments[0].range,
        text: `There is no MSH segment here, so this was read with the delimiters ${listDelimiters(delimiters)}`
    }));
}

function hasHeader({ segments }: Hl7Message): boolean {
    return segments[0].name === 'MSH';
}

function listDelimiters({ field, component = '', repetition = '', escape = '', subcomponent = '' }: Delimiters): string {
    return field + component + repetition + escape + subcomponent;
}

function read(message: Hl7Message, field: number, component?: number): Omit<SummaryItem, 'label'> | undefined {
    const value = findByPath(message, component ? `MSH-${field}.${component}` : `MSH-${field}`)?.raw;
    const table = describe({ segment: 'MSH', field, component })?.table;
    return value ? { value, meaning: table && findMeaning(table, value)?.text } : undefined;
}

function item(label: string, content: Omit<SummaryItem, 'label'> | undefined): SummaryItem[] {
    return content ? [{ label, ...content }] : [];
}
