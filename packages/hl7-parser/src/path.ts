import type { Component, Field, Hl7Document, Hl7Message, Hl7Node, Position, Range, Repetition, Segment, Subcomponent } from './model.js';

/** Where something is in a message. Everything after `segment` is as deep as the location goes. */
export interface Location {
    segment: Segment;
    field?: Field;
    repetition?: Repetition;
    component?: Component;
    subcomponent?: Subcomponent;
}

const PATH = /^([A-Z][A-Z0-9]{2})(?:\[(\d+)\])?(?:-(\d+)(?:\[(\d+)\])?(?:\.(\d+)(?:\.(\d+))?)?)?$/;

/**
 * Finds a node by its path: `PID`, `PID-5`, `PID-5.1`, `PID-3[2].4.1` or `OBX[2]-5`.
 * The number in brackets is the repetition, 1 if left out.
 * Returns `undefined` if the message doesn't have it, and throws if the path is not valid.
 */
export function findByPath(message: Hl7Message, path: string): Hl7Node | undefined {
    const match = PATH.exec(path);
    if (!match) {
        throw new Error(`Invalid HL7 path: ${path}`);
    }
    const [, name, occurrence = '1', field, repetition, component, subcomponent] = match;
    const segmentNode = message.segments.find(segment => segment.name === name && segment.occurrence === Number(occurrence));
    if (!field) {
        return segmentNode;
    }
    const fieldNode = segmentNode?.fields[Number(field) - 1];
    if (!repetition && !component) {
        return fieldNode;
    }
    const repetitionNode = fieldNode?.repetitions[Number(repetition ?? 1) - 1];
    if (!component) {
        return repetitionNode;
    }
    const componentNode = repetitionNode?.components[Number(component) - 1];
    return subcomponent ? componentNode?.subcomponents[Number(subcomponent) - 1] : componentNode;
}

/** Finds what is at a cursor position. A level with a single part is not entered: `PID-8`, not `PID-8.1.1`. */
export function findAtPosition(document: Hl7Document, position: Position): Location | undefined {
    const segment = at(document.segments, position);
    if (!segment) {
        return undefined;
    }
    const field = at(segment.fields, position);
    const repetition = at(field?.repetitions, position);
    const component = at(repetition?.components, position);
    const subcomponent = at(component?.subcomponents, position);
    const hasSubcomponents = component && component.subcomponents.length > 1;
    const hasComponents = hasSubcomponents || (repetition && repetition.components.length > 1);
    const hasRepetitions = hasComponents || (field && field.repetitions.length > 1);
    return {
        segment,
        field,
        repetition: hasRepetitions ? repetition : undefined,
        component: hasComponents ? component : undefined,
        subcomponent: hasSubcomponents ? subcomponent : undefined
    };
}

/** Writes a location as a path that `findByPath` understands. */
export function formatPath({ segment, field, repetition, component, subcomponent }: Location): string {
    let path = segment.name + index(segment.occurrence);
    if (field) {
        path += `-${field.number}`;
    }
    if (repetition) {
        path += component ? index(repetition.number) : `[${repetition.number}]`;
    }
    if (component) {
        path += `.${component.number}`;
    }
    if (subcomponent) {
        path += `.${subcomponent.number}`;
    }
    return path;
}

function index(number: number): string {
    return number > 1 ? `[${number}]` : '';
}

/** A position just after the last character still counts, so that empty fields can be found. */
function at<T extends { range: Range }>(nodes: T[] | undefined, { line, column }: Position): T | undefined {
    return nodes?.find(({ range }) => range.start.line === line && range.start.column <= column && column <= range.end.column);
}
