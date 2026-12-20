import { StorageService } from '@theia/core/lib/browser';
import { Emitter } from '@theia/core/lib/common';
import { inject, injectable, postConstruct } from '@theia/core/shared/inversify';

const STORAGE_KEY = 'zoestack.hl7.editorPanes';

export type MessagePane = 'tree' | 'inspector';

/** Which panes are shown next to a message. The same for all messages, and remembered between sessions. */
@injectable()
export class MessageEditorLayout {

    @inject(StorageService)
    protected readonly storage!: StorageService;

    protected visible: Record<MessagePane, boolean> = { tree: true, inspector: true };

    protected readonly onDidChangeEmitter = new Emitter<void>();
    readonly onDidChange = this.onDidChangeEmitter.event;

    @postConstruct()
    protected init(): void {
        this.storage.getData<Record<MessagePane, boolean>>(STORAGE_KEY).then(saved => saved && this.set(saved));
    }

    isVisible(pane: MessagePane): boolean {
        return this.visible[pane];
    }

    toggle(pane: MessagePane): void {
        this.setVisible(pane, !this.visible[pane]);
    }

    setVisible(pane: MessagePane, visible: boolean): void {
        if (this.visible[pane] !== visible) {
            this.set({ ...this.visible, [pane]: visible });
            this.storage.setData(STORAGE_KEY, this.visible);
        }
    }

    protected set(visible: Record<MessagePane, boolean>): void {
        this.visible = visible;
        this.onDidChangeEmitter.fire();
    }
}
