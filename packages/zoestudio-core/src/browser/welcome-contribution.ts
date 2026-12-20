import { inject, injectable } from '@theia/core/shared/inversify';
import { AbstractViewContribution, CommonMenus, FrontendApplicationContribution } from '@theia/core/lib/browser';
import { Command, CommandRegistry, MenuModelRegistry } from '@theia/core/lib/common';
import { WorkspaceService } from '@theia/workspace/lib/browser';
import { WelcomeWidget } from './welcome-widget.js';

export const OPEN_WELCOME_COMMAND: Command = {
    id: 'zoestudio.welcome.open',
    category: 'Help',
    label: 'Welcome'
};

@injectable()
export class WelcomeContribution extends AbstractViewContribution<WelcomeWidget> implements FrontendApplicationContribution {

    @inject(WorkspaceService)
    protected readonly workspaceService!: WorkspaceService;

    constructor() {
        super({
            widgetId: WelcomeWidget.ID,
            widgetName: WelcomeWidget.LABEL,
            defaultWidgetOptions: { area: 'main' }
        });
    }

    async onDidInitializeLayout(): Promise<void> {
        await this.workspaceService.ready;
        if (!this.workspaceService.opened) {
            await this.openView({ reveal: true });
        }
    }

    override registerCommands(commands: CommandRegistry): void {
        super.registerCommands(commands);
        commands.registerCommand(OPEN_WELCOME_COMMAND, {
            execute: () => this.openView({ activate: true })
        });
    }

    override registerMenus(menus: MenuModelRegistry): void {
        menus.registerMenuAction(CommonMenus.HELP, {
            commandId: OPEN_WELCOME_COMMAND.id,
            label: OPEN_WELCOME_COMMAND.label,
            order: '0'
        });
    }
}
