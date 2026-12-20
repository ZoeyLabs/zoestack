import type { Delimiters } from './model.js';

export const STANDARD_DELIMITERS: Delimiters = {
    field: '|', component: '^', repetition: '~', escape: '\\', subcomponent: '&'
};

const HEADER = /^(MSH|FHS|BHS)(?![A-Za-z0-9])/;
const TRAILER = /^(BTS|FTS)(?![A-Za-z0-9])/;

/** Byte order mark or MLLP start byte, possibly with spaces, before a header. */
const BEFORE_HEADER = /^[\uFEFF\x0B\s]+(?=MSH|FHS|BHS)/;

/** The delimiters in force after a line, plus those of the open batch and file, which their trailers use. */
export interface DelimiterState {
    current: Delimiters;
    batch?: Delimiters;
    file?: Delimiters;
}

/** Number of characters before the header on this line, 0 if there are none. */
export function headerIndent(line: string): number {
    return BEFORE_HEADER.exec(line)?.[0].length ?? 0;
}

export function isHeader(content: string): boolean {
    return HEADER.test(content);
}

export function isTrailer(content: string): boolean {
    return TRAILER.test(content);
}

/** Works out which delimiters a line uses. `content` is the line without its header indent. */
export function advanceDelimiters(content: string, state: DelimiterState, defaults: Delimiters): DelimiterState {
    if (isHeader(content)) {
        const current = readDelimiters(content, defaults);
        switch (content.slice(0, 3)) {
            case 'FHS': return { current, file: current };
            case 'BHS': return { ...state, current, batch: current };
            default: return { ...state, current };
        }
    }
    if (isTrailer(content)) {
        return { ...state, current: (content.startsWith('BTS') ? state.batch : state.file) ?? state.current };
    }
    return state;
}

function readDelimiters(header: string, defaults: Delimiters): Delimiters {
    const field = header.charAt(3);
    if (!field) {
        return defaults;
    }
    const encoding = header.slice(4).split(field, 1)[0];
    if (!encoding) {
        return { ...defaults, field };
    }
    const [component, repetition, escape, subcomponent] = encoding;
    return { field, component, repetition, escape, subcomponent };
}
