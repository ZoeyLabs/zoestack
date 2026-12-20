import { StorageService } from '@theia/core/lib/browser';
import { Disposable, DisposableCollection, Emitter } from '@theia/core/lib/common';
import { inject, injectable, postConstruct } from '@theia/core/shared/inversify';
import { EditorManager } from '@theia/editor/lib/browser';
import { MonacoEditor } from '@theia/monaco/lib/browser/monaco-editor';
import type { EditorPanes, EditorPanesProvider } from 'zoestack-core/lib/browser/editor-panes.js';
import { EditorMessage } from './editor-message.js';
import { HL7_LANGUAGE_ID } from './hl7-language.js';
import { MessageEditorLayout } from './message-editor-layout.js';
import { MessageHeaderWidget } from './message-header-widget.js';
import { MessageSideWidget } from './message-side-widget.js';

/** Turns every editor with HL7 text into a Message Editor, and knows which messages are open. */
@injectable()
export class Hl7Editors implements EditorPanesProvider {

    readonly languageId = HL7_LANGUAGE_ID;

    @inject(MessageEditorLayout)
    protected readonly editorLayout!: MessageEditorLayout;

    @inject(StorageService)
    protected readonly storage!: StorageService;

    protected readonly open = new Map<MonacoEditor, { message: EditorMessage, header: MessageHeaderWidget }>();

    protected readonly onDidChangeEmitter = new Emitter<EditorMessage>();
    /** A message was opened, closed, read again, or another part of it was selected. */
    readonly onDidChange = this.onDidChangeEmitter.event;

    createPanes(editor: MonacoEditor): EditorPanes {
        const message = new EditorMessage(editor);
        const header = new MessageHeaderWidget(message, this.editorLayout);
        const notify = () => this.onDidChangeEmitter.fire(message);
        this.open.set(editor, { message, header });
        const toDispose = new DisposableCollection(
            message.onDidChangeTree(notify),
            message.onDidChangeSelection(notify),
            message,
            Disposable.create(() => {
                this.open.delete(editor);
                notify();
            })
        );
        notify();
        return { header, side: new MessageSideWidget(message, this.editorLayout, this.storage), dispose: () => toDispose.dispose() };
    }

    get messages(): EditorMessage[] {
        return [...this.open.values()].map(({ message }) => message);
    }

    getMessage(editor: MonacoEditor | undefined): EditorMessage | undefined {
        return editor && this.open.get(editor)?.message;
    }

    parse(editor: MonacoEditor): void {
        this.open.get(editor)?.header.parse();
    }
}

/** The message in the editor that was used last. Apart from `Hl7Editors`, because the editors themselves depend on that one. */
@injectable()
export class CurrentMessage {

    @inject(EditorManager)
    protected readonly editors!: EditorManager;

    @inject(Hl7Editors)
    protected readonly hl7Editors!: Hl7Editors;

    protected readonly onDidChangeEmitter = new Emitter<void>();
    /** Another message became the current one, it was read again, or another part of it was selected. */
    readonly onDidChange = this.onDidChangeEmitter.event;

    @postConstruct()
    protected init(): void {
        this.editors.onCurrentEditorChanged(() => this.onDidChangeEmitter.fire());
        this.hl7Editors.onDidChange(({ editor }) => {
            if (editor === MonacoEditor.getCurrent(this.editors)) {
                this.onDidChangeEmitter.fire();
            }
        });
    }

    get message(): EditorMessage | undefined {
        return this.hl7Editors.getMessage(MonacoEditor.getCurrent(this.editors));
    }

    parse(): void {
        const { message } = this;
        if (message) {
            this.hl7Editors.parse(message.editor);
        }
    }
}
