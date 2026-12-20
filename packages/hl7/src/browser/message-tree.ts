import { describe, findMeaning } from 'zoestack-hl7-definitions';
import type { CodeMeaning, Description } from 'zoestack-hl7-definitions';
import { findAtPosition, formatPath } from 'zoestack-hl7-parser';
import type { Component, Hl7Document, Hl7Message, Hl7Node, Location, Position, Range, Segment } from 'zoestack-hl7-parser';

export interface TreeNode {
    /** Unique in the whole text, unlike the path, which repeats in every message. */
    key: string;
    /** `PID-5.1`, or `Message 2` for a message. */
    label: string;
    kind: 'message' | 'segment' | 'part';
    /** What this part holds, e.g. `Family Name`. Missing for Z-segments and anything else we don't know. */
    description?: Description;
    /** What the value stands for, if it is a code from an HL7 table, e.g. `Female` for `F`. */
    meaning?: CodeMeaning;
    range: Range;
    /** As written in the message. */
    raw: string;
    /** With escape sequences decoded. Same as `raw` for anything that has parts. */
    value: string;
    parent?: TreeNode;
    hasChildren: boolean;
}

/**
 * The tree shown next to the text. Children are only created when asked for, so large files stay fast.
 * A level with a single part is left out: `PID-8` has no `PID-8.1` below it.
 */
export class MessageTree {

    readonly roots: TreeNode[] = [];

    private readonly nodes = new Map<string, TreeNode>();
    private readonly locations = new Map<string, Location>();
    private readonly children = new Map<string, TreeNode[]>();
    private readonly messageNumbers = new Map<Segment, number>();

    constructor(readonly document: Hl7Document) {
        document.messages.forEach((message, index) => message.segments.forEach(segment => this.messageNumbers.set(segment, index + 1)));
        const grouped = document.messages.length > 1;
        for (const segment of document.segments) {
            const number = this.messageNumbers.get(segment);
            if (!grouped || !number) {
                this.roots.push(this.createNode({ segment }));
            } else if (document.messages[number - 1].segments[0] === segment) {
                this.roots.push(this.createMessage(document.messages[number - 1], number));
            }
        }
    }

    getNode(key: string): TreeNode | undefined {
        return this.nodes.get(key);
    }

    getChildren(node: TreeNode): TreeNode[] {
        let children = this.children.get(node.key);
        if (!children) {
            children = this.createChildren(node);
            this.children.set(node.key, children);
        }
        return children;
    }

    /** Finds the deepest node at a cursor position. */
    findAt(position: Position): TreeNode | undefined {
        const location = findAtPosition(this.document, position);
        if (!location) {
            return undefined;
        }
        const number = this.messageNumbers.get(location.segment);
        const message = number && this.document.messages.length > 1 ? this.nodes.get(`${number}`) : undefined;
        let node = message ?? this.nodes.get(this.keyOf({ segment: location.segment }));
        const key = this.keyOf(location);
        // Each step creates the next level, which makes the node we look for available.
        while (node && node.key !== key) {
            const { start, end } = this.nodes.get(key)?.range ?? location.subcomponent?.range ?? location.component?.range
                ?? location.repetition?.range ?? location.field?.range ?? location.segment.range;
            node = this.getChildren(node).find(({ range }) => contains(range, start) && contains(range, end));
        }
        return node;
    }

    /** The rows to show, from top to bottom. Empty parts are left out unless `showEmpty` is set. */
    getRows(isExpanded: (node: TreeNode) => boolean, showEmpty: boolean, alwaysShow?: TreeNode): { node: TreeNode, depth: number }[] {
        const rows: { node: TreeNode, depth: number }[] = [];
        const add = (nodes: TreeNode[], depth: number) => {
            for (const node of nodes) {
                if (node.raw || showEmpty || node === alwaysShow) {
                    rows.push({ node, depth });
                    if (node.hasChildren && isExpanded(node)) {
                        add(this.getChildren(node), depth + 1);
                    }
                }
            }
        };
        add(this.roots, 0);
        return rows;
    }

    /** Finds nodes whose path starts with the text, or whose name, value or meaning contains it. */
    search(text: string, limit: number): TreeNode[] {
        const query = text.trim().toLowerCase();
        const results: TreeNode[] = [];
        const visit = (nodes: TreeNode[]) => {
            for (const node of nodes) {
                if (results.length >= limit) {
                    return;
                }
                if (node.label.toLowerCase().startsWith(query)
                    || node.description?.name.toLowerCase().includes(query)
                    || node.meaning?.text.toLowerCase().includes(query)
                    || (!node.hasChildren && node.value.toLowerCase().includes(query))) {
                    results.push(node);
                }
                if (node.hasChildren) {
                    visit(this.getChildren(node));
                }
            }
        };
        if (query) {
            visit(this.roots);
        }
        return results;
    }

    private createMessage({ segments }: Hl7Message, number: number): TreeNode {
        const header = segments[0].name === 'MSH' ? segments[0] : undefined;
        const summary = [header?.fields[8]?.raw, header?.fields[9]?.raw].filter(Boolean).join('  ');
        const range = { start: segments[0].range.start, end: segments[segments.length - 1].range.end };
        const node: TreeNode = {
            key: `${number}`, label: `Message ${number}`, kind: 'message', range,
            raw: summary || segments[0].raw, value: summary, hasChildren: true
        };
        this.nodes.set(node.key, node);
        this.children.set(node.key, segments.map(segment => this.createNode({ segment }, node)));
        return node;
    }

    private createChildren(parent: TreeNode): TreeNode[] {
        const location = this.locations.get(parent.key);
        if (!location || !parent.hasChildren) {
            return [];
        }
        return getParts(location).map(part => this.createNode(part, parent));
    }

    private createNode(location: Location, parent?: TreeNode): TreeNode {
        const { segment, field, repetition, component, subcomponent } = location;
        const source: Hl7Node = subcomponent ?? component ?? repetition ?? field ?? segment;
        const hasChildren = getParts(location).length > 0;
        const value = hasChildren ? source.raw : decode(source);
        const description = describeLocation(location);
        const node: TreeNode = {
            key: this.keyOf(location),
            label: formatPath(location),
            kind: field ? 'part' : 'segment',
            description,
            meaning: description?.table && !hasChildren ? findMeaning(description.table, value) : undefined,
            range: source.range,
            raw: source.raw,
            value,
            parent,
            hasChildren
        };
        this.nodes.set(node.key, node);
        this.locations.set(node.key, location);
        return node;
    }

    /** Segments outside any message, such as batch headers, have number 0. */
    private keyOf(location: Location): string {
        return `${this.messageNumbers.get(location.segment) ?? 0}/${formatPath(location)}`;
    }
}

function describeLocation({ segment, field, component, subcomponent }: Location): Description | undefined {
    return describe({
        segment: segment.name,
        field: field?.number,
        component: component?.number,
        subcomponent: subcomponent?.number,
        valueType: segment.name === 'OBX' ? segment.fields[1]?.raw : undefined
    });
}

/** The locations one level down, skipping levels with a single part. */
function getParts(location: Location): Location[] {
    const { segment, field, repetition, component, subcomponent } = location;
    if (!field) {
        return segment.fields.map(part => ({ segment, field: part }));
    }
    if (subcomponent) {
        return [];
    }
    if (component) {
        return splitComponent(location, component);
    }
    if (!repetition && field.repetitions.length > 1) {
        return field.repetitions.map(part => ({ segment, field, repetition: part }));
    }
    const only = repetition ?? field.repetitions[0];
    if (!only) {
        return [];
    }
    if (only.components.length > 1 || (only.components[0]?.subcomponents.length ?? 0) > 1) {
        return only.components.map(part => ({ segment, field, repetition: only, component: part }));
    }
    return [];
}

function splitComponent(location: Location, component: Component): Location[] {
    return component.subcomponents.length > 1 ? component.subcomponents.map(subcomponent => ({ ...location, subcomponent })) : [];
}

/** Joins the single value below a node that has no visible parts. */
function decode(node: Hl7Node): string {
    switch (node.kind) {
        case 'subcomponent': return node.value;
        case 'component': return node.subcomponents[0]?.value ?? '';
        case 'repetition': return node.components[0] ? decode(node.components[0]) : '';
        case 'field': return node.repetitions[0] ? decode(node.repetitions[0]) : '';
        case 'segment': return node.raw;
    }
}

function contains({ start, end }: Range, position: Position): boolean {
    const afterStart = position.line > start.line || (position.line === start.line && position.column >= start.column);
    const beforeEnd = position.line < end.line || (position.line === end.line && position.column <= end.column);
    return afterStart && beforeEnd;
}

/** What the parts right below a node are called, judging by how their paths differ. */
export function nameOfParts(node: TreeNode, [first]: TreeNode[]): string {
    if (node.kind !== 'part') {
        return node.kind === 'message' ? 'Segments' : 'Fields';
    }
    if (first.label === `${node.label}[1]`) {
        return 'Repetitions';
    }
    return first.label.split('.').length > 2 ? 'Subcomponents' : 'Components';
}

/** Values can be megabytes long, for embedded documents. The editor has the full text. */
export function shorten(text: string, length: number): string {
    return text.length > length ? `${text.slice(0, length)}…` : text;
}
