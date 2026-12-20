import { StorageService } from '@theia/core/lib/browser';
import { SplitPanes } from 'zoestack-core/lib/browser/split-panes.js';
import { EditorMessage } from './editor-message.js';
import { FieldInspectorWidget } from './field-inspector-widget.js';
import { MessageEditorLayout } from './message-editor-layout.js';
import { MessageTreeWidget } from './message-tree-widget.js';

/** The parsed message next to the text: the Message Tree above the Field Inspector. */
export class MessageSideWidget extends SplitPanes {

    constructor(message: EditorMessage, editorLayout: MessageEditorLayout, storage: StorageService) {
        super('vertical', [3, 2], 'zoestack.hl7.sideSizes', storage);
        const tree = new MessageTreeWidget(message);
        const inspector = new FieldInspectorWidget(message, editorLayout);
        this.addWidget(tree);
        this.addWidget(inspector);

        const updateVisibility = () => {
            tree.setHidden(!editorLayout.isVisible('tree'));
            inspector.setHidden(!editorLayout.isVisible('inspector'));
            this.setHidden(tree.isHidden && inspector.isHidden);
        };
        updateVisibility();
        const listener = editorLayout.onDidChange(updateVisibility);
        this.disposed.connect(() => listener.dispose());
    }
}
