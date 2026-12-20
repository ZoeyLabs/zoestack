import { BoxLayout, StorageService, Widget } from '@theia/core/lib/browser';
import { ContributionProvider, Disposable, SelectionService } from '@theia/core/lib/common';
import URI from '@theia/core/lib/common/uri';
import { inject, injectable, named } from '@theia/core/shared/inversify';
import { EditorWidget, TextEditor } from '@theia/editor/lib/browser';
import { EditorWidgetFactory } from '@theia/editor/lib/browser/editor-widget-factory';
import { MonacoEditor } from '@theia/monaco/lib/browser/monaco-editor';
import { EditorPanes, EditorPanesProvider } from './editor-panes.js';
import { SplitPanes } from './split-panes.js';

/** Marks the place of the text in the layout. The text itself is drawn by the editor, on top of it. */
class TextArea extends Widget {

    constructor(private readonly onPlaced: (area: TextArea, width: number, height: number) => void) {
        super();
        this.addClass('zoestack-text-area');
    }

    protected override onResize({ width, height }: Widget.ResizeMessage): void {
        this.onPlaced(this, width < 0 ? this.node.offsetWidth : width, height < 0 ? this.node.offsetHeight : height);
    }
}

/**
 * Theia's editor tab, plus the panes that a module adds for the language of the file. Other files look as usual.
 * The editor's own element stays where Theia puts it, because Theia takes it out and back in when the tab is hidden and shown.
 */
export class EditorWithPanes extends EditorWidget {

    protected panes: EditorPanes | undefined;
    protected panesLanguage: string | undefined;
    protected split: SplitPanes | undefined;

    constructor(
        protected readonly monacoEditor: MonacoEditor,
        selectionService: SelectionService,
        protected readonly providers: EditorPanesProvider[],
        protected readonly storage: StorageService
    ) {
        super(monacoEditor, selectionService);
        this.toDispose.push(monacoEditor.onLanguageChanged(() => this.updatePanes()));
        this.toDispose.push(Disposable.create(() => this.removePanes()));
        this.updatePanes();
    }

    protected updatePanes(): void {
        const { languageId } = this.monacoEditor.document;
        if (languageId === this.panesLanguage) {
            return;
        }
        this.removePanes();
        const provider = this.providers.find(candidate => candidate.languageId === languageId);
        if (provider) {
            this.panesLanguage = languageId;
            this.panes = provider.createPanes(this.monacoEditor);
            this.showPanes(this.panes);
        }
    }

    protected showPanes({ header, side }: EditorPanes): void {
        this.split ??= this.createLayout();
        (this.layout as BoxLayout).insertWidget(0, header);
        BoxLayout.setStretch(header, 0);
        side.addClass('zoestack-side-pane');
        this.split.addWidget(side);
    }

    /** A widget's layout can only be set once, so it stays when the panes go away. The text then fills it. */
    protected createLayout(): SplitPanes {
        const split = new SplitPanes('horizontal', [3, 2], 'zoestack.editorPanes', this.storage);
        split.addWidget(new TextArea((area, width, height) => {
            this.node.style.setProperty('--zoestack-text-top', `${split.node.offsetTop + area.node.offsetTop}px`);
            this.node.style.setProperty('--zoestack-text-width', `${width}px`);
            this.monacoEditor.setSize({ width, height });
        }));
        const layout = new BoxLayout({ direction: 'top-to-bottom', spacing: 0 });
        this.addClass('zoestack-editor-with-panes');
        this.layout = layout;
        layout.addWidget(split);
        return split;
    }

    protected removePanes(): void {
        this.panes?.header.dispose();
        this.panes?.side.dispose();
        this.panes?.dispose();
        this.panes = undefined;
        this.panesLanguage = undefined;
    }

    protected override onResize(msg: Widget.ResizeMessage): void {
        if (!this.split) {
            super.onResize(msg);
        }
    }
}

@injectable()
export class EditorWithPanesFactory extends EditorWidgetFactory {

    @inject(ContributionProvider) @named(EditorPanesProvider)
    protected readonly providers!: ContributionProvider<EditorPanesProvider>;

    @inject(StorageService)
    protected readonly storage!: StorageService;

    protected override async constructEditor(uri: URI): Promise<EditorWidget> {
        const editor: TextEditor = await this.editorProvider(uri);
        return editor instanceof MonacoEditor
            ? new EditorWithPanes(editor, this.selectionService, this.providers.getContributions(), this.storage)
            : new EditorWidget(editor, this.selectionService);
    }
}
