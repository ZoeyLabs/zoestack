/** The name of a field or component and, if known, its data type. An empty name means it is not known. */
export type Part = readonly [name: string, dataType?: string];

/** Parts in order: the first one is number 1. */
export type PartList = readonly Part[];

/** An HL7 code table. */
export interface CodeTable {
    /** HL7 only suggests these codes, so a site may use others or give them another meaning. */
    userDefined: boolean;
    codes: Record<string, string>;
}
