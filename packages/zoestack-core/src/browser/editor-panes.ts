import type { Widget } from '@theia/core/lib/browser';
import type { Disposable } from '@theia/core/lib/common';
import type { MonacoEditor } from '@theia/monaco/lib/browser/monaco-editor';

/** What a module shows around the text of one editor tab. Whoever receives it disposes the widgets too. */
export interface EditorPanes extends Disposable {
    /** Above the text. Its CSS must give it a fixed height. */
    readonly header: Widget;
    /** To the right of the text. Hiding this widget gives its space to the text. */
    readonly side: Widget;
}

export const EditorPanesProvider = Symbol('EditorPanesProvider');

/**
 * Lets a module add its own tools around the text of every file in its language, without replacing Theia's editor:
 * saving, undo, search and everything else in the tab keep working. Bind one per language.
 */
export interface EditorPanesProvider {
    readonly languageId: string;
    createPanes(editor: MonacoEditor): EditorPanes;
}
