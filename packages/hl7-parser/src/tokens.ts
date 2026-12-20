import { advanceDelimiters, headerIndent, isHeader, STANDARD_DELIMITERS } from './delimiters.js';
import type { DelimiterState } from './delimiters.js';

export type TokenType = 'segment' | 'field' | 'component' | 'repetition' | 'subcomponent' | 'encoding' | 'escape' | 'value';

/** A token runs from `start`, which counts from 0, to the start of the next one. */
export interface Token {
    start: number;
    type: TokenType;
}

export const INITIAL_STATE: DelimiterState = { current: STANDARD_DELIMITERS };

const SEGMENT_NAME = /^[A-Z][A-Z0-9]{2}$/;

/** Splits one line for syntax coloring. Pass the returned state to the next line. */
export function tokenizeLine(line: string, before: DelimiterState = INITIAL_STATE): { tokens: Token[], state: DelimiterState } {
    const indent = headerIndent(line);
    const state = advanceDelimiters(line.slice(indent), before, STANDARD_DELIMITERS);
    const { field, component, repetition, escape, subcomponent } = state.current;
    const tokens: Token[] = [];
    const add = (start: number, type: TokenType) => {
        if (tokens.at(-1)?.type !== type) {
            tokens.push({ start, type });
        }
    };
    const endOfField = (from: number) => {
        const end = line.indexOf(field, from);
        return end < 0 ? line.length : end;
    };

    if (indent > 0) {
        add(0, 'value');
    }
    let index = endOfField(indent);
    if (index > indent) {
        add(indent, SEGMENT_NAME.test(line.slice(indent, index)) ? 'segment' : 'value');
    }
    if (isHeader(line.slice(indent)) && index < line.length) {
        add(index, 'field');
        const end = endOfField(index + 1);
        if (end > index + 1) {
            add(index + 1, 'encoding');
        }
        index = end;
    }
    for (; index < line.length; index++) {
        switch (line[index]) {
            case field: add(index, 'field'); break;
            case component: add(index, 'component'); break;
            case repetition: add(index, 'repetition'); break;
            case subcomponent: add(index, 'subcomponent'); break;
            case escape: {
                const end = endOfEscape(line, index, state);
                add(index, end > index ? 'escape' : 'value');
                index = Math.max(index, end);
                break;
            }
            default: add(index, 'value');
        }
    }
    return { tokens, state };
}

/** The index of the character that closes the escape sequence at `start`, or -1 if it is never closed. */
function endOfEscape(line: string, start: number, { current }: DelimiterState): number {
    for (let index = start + 1; index < line.length; index++) {
        switch (line[index]) {
            case current.escape: return index;
            case current.field:
            case current.component:
            case current.repetition:
            case current.subcomponent: return -1;
        }
    }
    return -1;
}
