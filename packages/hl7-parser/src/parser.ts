import type { Field as GlionField, FieldRepetition, Segment as GlionSegment } from '@glion/ast';
import { parseHL7v2 } from '@glion/parser';
import { advanceDelimiters, headerIndent, isHeader, isTrailer, STANDARD_DELIMITERS } from './delimiters.js';
import type { DelimiterState } from './delimiters.js';
import type { Component, Delimiters, Field, Hl7Document, Hl7Message, Range, Repetition, Segment } from './model.js';

export interface ParseOptions {
    /** Delimiters for segments that have no header before them. Defaults to `|^~\&`. */
    defaultDelimiters?: Delimiters;
}

const ENVELOPE = new Set(['FHS', 'BHS', 'BTS', 'FTS']);

const MLLP_END = /\x1C$/;

/** Given to Glion for a delimiter the message doesn't have. It is never a valid character. */
const NO_DELIMITER = '\uFFFF';

/** Consecutive lines that share the same delimiters. Only the first can be a header or trailer. */
interface Block {
    delimiters: Delimiters;
    firstLine: number;
    /** Characters removed from the start of the first line. */
    indent: number;
    lines: string[];
}

/** Reads HL7 v2 text. Never throws on malformed messages: it returns what it could read. */
export function parseHl7(text: string, options: ParseOptions = {}): Hl7Document {
    const lines = text.split(/\r\n|\r|\n/);
    const document: Hl7Document = { segments: [], messages: [] };
    let message: Hl7Message | undefined;

    for (const block of splitBlocks(lines, options.defaultDelimiters ?? STANDARD_DELIMITERS)) {
        for (const segment of parseBlock(block, lines)) {
            document.segments.push(segment);
            if (ENVELOPE.has(segment.name)) {
                message = undefined;
                continue;
            }
            if (!message || segment.name === 'MSH') {
                message = { delimiters: block.delimiters, segments: [] };
                document.messages.push(message);
            }
            message.segments.push(segment);
        }
    }
    numberOccurrences(document);
    return document;
}

/**
 * Glion only recognizes a header at the very start of its input, so each header starts a new block.
 * Batch and file trailers do too, because they use the delimiters of their own header.
 */
function splitBlocks(lines: string[], defaults: Delimiters): Block[] {
    const blocks: Block[] = [];
    let state: DelimiterState = { current: defaults };
    lines.forEach((line, index) => {
        const indent = headerIndent(line);
        const content = line.slice(indent).replace(MLLP_END, '');
        state = advanceDelimiters(content, state, defaults);
        if (blocks.length === 0 || isHeader(content) || isTrailer(content)) {
            blocks.push({ delimiters: state.current, firstLine: index + 1, indent, lines: [content] });
        } else {
            blocks[blocks.length - 1].lines.push(content);
        }
    });
    return blocks;
}

function parseBlock(block: Block, lines: string[]): Segment[] {
    const { delimiters } = block;
    const startsWithHeader = isHeader(block.lines[0]);
    // Glion assumes MSH-2 always has four characters. Hiding the name makes it read the
    // header as a normal segment, and readHeader() then fixes the first two fields.
    const input = startsWithHeader ? ['???' + block.lines[0].slice(3), ...block.lines.slice(1)] : block.lines;

    const root = parseHL7v2(input.join('\r'), {
        preprocess: [context => ({
            ...context,
            delimiters: {
                field: delimiters.field,
                component: delimiters.component ?? NO_DELIMITER,
                repetition: delimiters.repetition ?? NO_DELIMITER,
                escape: delimiters.escape ?? NO_DELIMITER,
                subcomponent: delimiters.subcomponent ?? NO_DELIMITER,
                segment: '\r'
            }
        })]
    });

    const convert = new Converter(block, lines);
    return root.children
        .filter((node): node is GlionSegment => node.type === 'segment')
        .map(node => convert.segment(node))
        .filter(segment => segment.raw.trim() !== '')
        .map((segment, index) => startsWithHeader && index === 0 ? readHeader(segment, delimiters.field) : segment);
}

/** In a header, field 1 is the separator and field 2 the encoding characters, kept as one value. */
function readHeader(segment: Segment, separator: string): Segment {
    const name = segment.raw.slice(0, 3);
    if (segment.fields.length === 0) {
        return { ...segment, name };
    }
    const [encoding, ...rest] = segment.fields;
    const { line, column } = encoding.range.start;
    const separatorRange = { start: { line, column: column - 1 }, end: { line, column } };
    return {
        ...segment,
        name,
        fields: [
            literalField(1, separator, separatorRange),
            literalField(2, encoding.raw, encoding.range),
            ...rest.map(field => ({ ...field, number: field.number + 1 }))
        ]
    };
}

function literalField(number: number, raw: string, range: Range): Field {
    if (!raw) {
        return { kind: 'field', number, range, raw, repetitions: [] };
    }
    return {
        kind: 'field', number, range, raw,
        repetitions: [{
            kind: 'repetition', number: 1, range, raw,
            components: [{
                kind: 'component', number: 1, range, raw,
                subcomponents: [{ kind: 'subcomponent', number: 1, range, raw, value: raw }]
            }]
        }]
    };
}

/** Turns Glion's nodes into our model, with positions in the original text. */
class Converter {
    constructor(private readonly block: Block, private readonly lines: string[]) { }

    segment(node: GlionSegment): Segment {
        return {
            kind: 'segment',
            name: node.name,
            occurrence: 1,
            ...this.source(node),
            fields: node.children.map((field, index) => this.field(field, index + 1))
        };
    }

    private field(node: GlionField, number: number): Field {
        return {
            kind: 'field', number, ...this.source(node),
            repetitions: node.children.map((repetition, index) => this.repetition(repetition, index + 1))
        };
    }

    private repetition(node: FieldRepetition, number: number): Repetition {
        return {
            kind: 'repetition', number, ...this.source(node),
            components: node.children.map((component, index) => this.component(component, index + 1))
        };
    }

    private component(node: FieldRepetition['children'][number], number: number): Component {
        return {
            kind: 'component', number, ...this.source(node),
            subcomponents: node.children.map((subcomponent, index) => ({
                kind: 'subcomponent',
                number: index + 1,
                ...this.source(subcomponent),
                // Only `\T\` can produce this, when the header doesn't declare a subcomponent delimiter.
                value: subcomponent.value.replaceAll(NO_DELIMITER, '&')
            }))
        };
    }

    private source(node: { position?: Range }): { range: Range, raw: string } {
        const { start, end } = node.position!;
        const line = this.block.firstLine + start.line - 1;
        const indent = start.line === 1 ? this.block.indent : 0;
        const range = {
            start: { line, column: start.column + indent },
            end: { line, column: end.column + indent }
        };
        return { range, raw: this.lines[line - 1].slice(range.start.column - 1, range.end.column - 1) };
    }
}

function numberOccurrences({ segments, messages }: Hl7Document): void {
    const envelope = segments.filter(segment => ENVELOPE.has(segment.name));
    for (const group of [envelope, ...messages.map(message => message.segments)]) {
        const counts = new Map<string, number>();
        for (const segment of group) {
            segment.occurrence = (counts.get(segment.name) ?? 0) + 1;
            counts.set(segment.name, segment.occurrence);
        }
    }
}
