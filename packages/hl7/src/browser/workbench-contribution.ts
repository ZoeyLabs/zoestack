import {
    AbstractViewContribution, codicon, CommonMenus, FrontendApplicationContribution, StorageService, ViewContainer, WidgetFactory, WidgetManager
} from '@theia/core/lib/browser';
import { CommandRegistry, MenuModelRegistry } from '@theia/core/lib/common';
import { inject, injectable } from '@theia/core/shared/inversify';
import { ProblemContribution } from '@theia/markers/lib/browser/problem/problem-contribution';
import { Hl7Commands } from './hl7-commands.js';
import { CurrentMessage } from './hl7-editors.js';
import { MessageEditorLayout } from './message-editor-layout.js';
import { WorkbenchActions } from './workbench-actions.js';
import { MessagesWidget, ToolsWidget } from './workbench-sidebar.js';

const CONTAINER_ID = 'zoestack-hl7-workbench';
const LABEL = 'HL7 Workbench';
/** Wide enough for the longest tool name and its badge. */
const INITIAL_SIDE_BAR_WIDTH = 290;
const INITIAL_PANEL_HEIGHT = 190;
const ALREADY_OPENED_KEY = 'zoestack.hl7.workbenchOpened';

/** Creates the side bar: the tools above the messages, in foldable sections like those of the Explorer. */
@injectable()
export class WorkbenchContainerFactory implements WidgetFactory {

    readonly id = CONTAINER_ID;

    @inject(ViewContainer.Factory)
    protected readonly createContainer!: ViewContainer.Factory;

    @inject(WidgetManager)
    protected readonly widgets!: WidgetManager;

    async createWidget(): Promise<ViewContainer> {
        const container = this.createContainer({ id: CONTAINER_ID });
        container.setTitleOptions({ label: LABEL, caption: LABEL, iconClass: codicon('mail'), closeable: false });
        const options = { canHide: false, disableDraggingToOtherContainers: true };
        container.addWidget(await this.widgets.getOrCreateWidget(ToolsWidget.ID), { ...options, order: 0, weight: 35 });
        container.addWidget(await this.widgets.getOrCreateWidget(MessagesWidget.ID), { ...options, order: 1, weight: 65 });
        return container;
    }
}

/** Adds the Workbench to the app: its side bar, commands and menu entries. */
@injectable()
export class WorkbenchContribution extends AbstractViewContribution<ViewContainer> implements FrontendApplicationContribution {

    @inject(WorkbenchActions)
    protected readonly actions!: WorkbenchActions;

    @inject(CurrentMessage)
    protected readonly current!: CurrentMessage;

    @inject(MessageEditorLayout)
    protected readonly editorLayout!: MessageEditorLayout;

    @inject(ProblemContribution)
    protected readonly problems!: ProblemContribution;

    @inject(StorageService)
    protected readonly storage!: StorageService;

    constructor() {
        super({
            widgetId: CONTAINER_ID,
            widgetName: LABEL,
            defaultWidgetOptions: { area: 'left', rank: 150 },
            toggleCommandId: 'zoestack.hl7.workbench.toggle'
        });
    }

    /** Also adds the icon to layouts that were saved before the Workbench existed. */
    async onDidInitializeLayout(): Promise<void> {
        await this.openView();
    }

    override registerCommands(commands: CommandRegistry): void {
        super.registerCommands(commands);
        const hasMessage = () => !!this.current.message;
        commands.registerCommand(Hl7Commands.OPEN, { execute: () => this.openWorkbench() });
        commands.registerCommand(Hl7Commands.NEW_MESSAGE, { execute: () => this.actions.newMessage() });
        commands.registerCommand(Hl7Commands.PARSE, { isEnabled: hasMessage, execute: () => this.current.parse() });
        commands.registerCommand(Hl7Commands.TOGGLE_TREE, { isEnabled: hasMessage, execute: () => this.editorLayout.toggle('tree') });
        commands.registerCommand(Hl7Commands.TOGGLE_INSPECTOR, { isEnabled: hasMessage, execute: () => this.editorLayout.toggle('inspector') });
    }

    override registerMenus(menus: MenuModelRegistry): void {
        super.registerMenus(menus);
        menus.registerMenuAction(CommonMenus.VIEW_VIEWS, { commandId: Hl7Commands.TOGGLE_TREE.id, label: 'HL7 Message Tree' });
        menus.registerMenuAction(CommonMenus.VIEW_VIEWS, { commandId: Hl7Commands.TOGGLE_INSPECTOR.id, label: 'HL7 Field Inspector' });
        menus.registerMenuAction(CommonMenus.FILE_NEW_TEXT, { commandId: Hl7Commands.NEW_MESSAGE.id, label: 'New HL7 Message', order: 'a2' });
    }

    protected async openWorkbench(): Promise<void> {
        await this.openView({ reveal: true });
        await this.actions.addPlannedViews(await this.problems.openView());
        // After the first time, the size of the panels and whether the bottom one is open are up to the user.
        if (!await this.storage.getData<boolean>(ALREADY_OPENED_KEY)) {
            await this.storage.setData(ALREADY_OPENED_KEY, true);
            await this.problems.openView({ reveal: true });
            this.shell.resize(INITIAL_SIDE_BAR_WIDTH, 'left');
            this.shell.resize(INITIAL_PANEL_HEIGHT, 'bottom');
        }
        await this.actions.openMessageEditor();
    }
}
