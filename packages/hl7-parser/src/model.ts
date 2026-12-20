/** Lines and columns start at 1, as in the editor. */
export interface Position {
    line: number;
    column: number;
}

/** `end` is the column just after the last character. */
export interface Range {
    start: Position;
    end: Position;
}

interface Node {
    range: Range;
    /** The text exactly as written in the message. */
    raw: string;
}

export interface Subcomponent extends Node {
    kind: 'subcomponent';
    number: number;
    /** The text with its escape sequences decoded, e.g. `A\T\B` becomes `A&B`. */
    value: string;
}

export interface Component extends Node {
    kind: 'component';
    number: number;
    /** Empty when the component has no value. */
    subcomponents: Subcomponent[];
}

export interface Repetition extends Node {
    kind: 'repetition';
    number: number;
    /** Empty when the repetition has no value. */
    components: Component[];
}

export interface Field extends Node {
    kind: 'field';
    /** The HL7 field number. In header segments, field 1 is the field separator itself. */
    number: number;
    /** Empty when the field has no value. */
    repetitions: Repetition[];
}

export interface Segment extends Node {
    kind: 'segment';
    name: string;
    /** 1 for the first segment with this name in its message, 2 for the second, and so on. */
    occurrence: number;
    fields: Field[];
}

export type Hl7Node = Segment | Field | Repetition | Component | Subcomponent;

/** A delimiter is missing when the header's encoding characters leave it out. */
export interface Delimiters {
    field: string;
    component?: string;
    repetition?: string;
    escape?: string;
    subcomponent?: string;
}

export interface Hl7Message {
    delimiters: Delimiters;
    segments: Segment[];
}

export interface Hl7Document {
    /** Every segment in the text, including batch and file headers and trailers. */
    segments: Segment[];
    /** The messages in the text. Segments without an MSH still form a message. */
    messages: Hl7Message[];
}
