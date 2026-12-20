import { Disposable, DisposableCollection, Emitter } from '@theia/core/lib/common';
import type { MonacoEditor } from '@theia/monaco/lib/browser/monaco-editor';
import * as monaco from '@theia/monaco-editor-core';
import { parseHl7 } from 'zoestack-hl7-parser';
import { MessageTree, TreeNode } from './message-tree.js';

/** How long to wait after the last keystroke before reading the message again. */
const PARSE_DELAY = 200;

/** The HL7 text in one editor, and which part of it is selected. Keeps the editor and the panes around it in step. */
export class EditorMessage implements Disposable {

    tree: MessageTree;
    selected: TreeNode | undefined;

    protected readonly onDidChangeTreeEmitter = new Emitter<void>();
    /** The text was read again. */
    readonly onDidChangeTree = this.onDidChangeTreeEmitter.event;

    protected readonly onDidChangeSelectionEmitter = new Emitter<void>();
    readonly onDidChangeSelection = this.onDidChangeSelectionEmitter.event;

    protected readonly highlight: monaco.editor.IEditorDecorationsCollection;
    protected pendingParse: number | undefined;
    protected movingCursor = false;

    protected readonly toDispose = new DisposableCollection(this.onDidChangeTreeEmitter, this.onDidChangeSelectionEmitter);

    constructor(readonly editor: MonacoEditor) {
        this.highlight = editor.getControl().createDecorationsCollection();
        this.tree = this.readTree();
        this.setSelected(this.findAtCursor());
        this.toDispose.pushAll([
            editor.onDocumentContentChanged(() => this.scheduleParse()),
            editor.onCursorPositionChanged(() => this.followCursor()),
            editor.getControl().onDidChangeModel(() => this.onShownOrHidden()),
            Disposable.create(() => {
                this.cancelParse();
                this.highlight.clear();
            })
        ]);
    }

    dispose(): void {
        this.toDispose.dispose();
    }

    /** Selects a part and shows it in the editor, without moving the focus there. */
    select(node: TreeNode): void {
        this.setSelected(node);
        const control = this.editor.getControl();
        const range = toMonacoRange(node);
        this.movingCursor = true;
        try {
            control.setPosition(range.getStartPosition());
        } finally {
            this.movingCursor = false;
        }
        control.revealRangeInCenterIfOutsideViewport(range);
    }

    focusEditor(): void {
        this.editor.focus();
    }

    /** Reads the text right away. This also happens by itself shortly after every edit. */
    parse(): void {
        this.cancelParse();
        this.tree = this.readTree();
        this.setSelected(this.findAtCursor());
        this.onDidChangeTreeEmitter.fire();
    }

    protected readTree(): MessageTree {
        return new MessageTree(parseHl7(this.editor.document.getText()));
    }

    protected scheduleParse(): void {
        this.cancelParse();
        this.pendingParse = window.setTimeout(() => this.parse(), PARSE_DELAY);
    }

    protected cancelParse(): void {
        window.clearTimeout(this.pendingParse);
        this.pendingParse = undefined;
    }

    protected followCursor(): void {
        // While an edit waits to be read, the tree doesn't match the text. parse() catches up.
        // A hidden editor has no cursor, and keeps the part that was selected.
        if (!this.movingCursor && this.pendingParse === undefined && this.editor.getControl().getModel()) {
            this.setSelected(this.findAtCursor());
        }
    }

    /** Theia only gives a tab its text while it is shown. Without it there is no cursor, and the highlight is lost. */
    protected onShownOrHidden(): void {
        if (this.selected) {
            this.updateHighlight();
        } else {
            this.followCursor();
        }
    }

    protected findAtCursor(): TreeNode | undefined {
        const position = this.editor.getControl().getPosition();
        return position ? this.tree.findAt({ line: position.lineNumber, column: position.column }) : undefined;
    }

    protected setSelected(node: TreeNode | undefined): void {
        this.selected = node;
        this.updateHighlight();
        this.onDidChangeSelectionEmitter.fire();
    }

    protected updateHighlight(): void {
        const { selected } = this;
        this.highlight.set(selected?.kind === 'part' && this.editor.getControl().getModel() ? [{
            range: toMonacoRange(selected),
            options: selected.raw
                ? { className: 'zoestack-hl7-selected', stickiness: monaco.editor.TrackedRangeStickiness.NeverGrowsWhenTypingAtEdges }
                : { className: 'zoestack-hl7-selected-empty', showIfCollapsed: true }
        }] : []);
    }
}

function toMonacoRange({ range: { start, end } }: TreeNode): monaco.Range {
    return new monaco.Range(start.line, start.column, end.line, end.column);
}
