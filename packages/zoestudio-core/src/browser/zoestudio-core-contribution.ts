import { injectable, inject } from '@theia/core/shared/inversify';
import { Command, CommandContribution, CommandRegistry, MenuContribution, MenuModelRegistry, MessageService } from '@theia/core/lib/common';
import { CommonMenus } from '@theia/core/lib/browser';

export const ZoestudioCoreCommand: Command = {
    id: 'ZoestudioCore.command',
    label: 'Say Hello'
};

@injectable()
export class ZoestudioCoreCommandContribution implements CommandContribution {
    
    @inject(MessageService)
    protected readonly messageService!: MessageService;

    registerCommands(registry: CommandRegistry): void {
        registry.registerCommand(ZoestudioCoreCommand, {
            execute: () => this.messageService.info('Hello World!')
        });
    }
}

@injectable()
export class ZoestudioCoreMenuContribution implements MenuContribution {

    registerMenus(menus: MenuModelRegistry): void {
        menus.registerMenuAction(CommonMenus.EDIT_FIND, {
            commandId: ZoestudioCoreCommand.id,
            label: ZoestudioCoreCommand.label
        });
    }
}
