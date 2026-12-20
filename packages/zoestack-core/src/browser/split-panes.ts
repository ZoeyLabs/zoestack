import { Message, SplitPanel, StorageService, Widget } from '@theia/core/lib/browser';

/** Space between two panes, where the divider can be dragged. */
const DIVIDER_WIDTH = 4;

/**
 * Panes with a divider between them that keeps its position: when a pane is hidden and shown again,
 * between sessions, and for panels opened later with the same key.
 */
export class SplitPanes extends SplitPanel {

    constructor(orientation: 'horizontal' | 'vertical', protected sizes: number[], storageKey: string, storage: StorageService) {
        super({ orientation, spacing: DIVIDER_WIDTH });
        this.handleMoved.connect(() => {
            this.sizes = this.relativeSizes();
            storage.setData(storageKey, this.sizes);
        });
        storage.getData<number[]>(storageKey).then(saved => {
            if (saved && !this.isDisposed) {
                this.sizes = saved;
                this.restoreSizes();
            }
        });
    }

    restoreSizes(): void {
        this.setRelativeSizes(this.sizes);
    }

    override addWidget(widget: Widget): void {
        super.addWidget(widget);
        this.restoreSizes();
    }

    override processMessage(msg: Message): void {
        super.processMessage(msg);
        // Lumino gives a pane that was hidden its smallest size.
        if (msg.type === 'child-shown') {
            this.restoreSizes();
        }
    }
}
