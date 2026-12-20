/**
 * Generated using theia-extension-generator
 */
import { ZoestudioCoreCommandContribution, ZoestudioCoreMenuContribution } from './zoestudio-core-contribution';
import { CommandContribution, MenuContribution } from '@theia/core/lib/common';
import { ContainerModule } from '@theia/core/shared/inversify';

export default new ContainerModule(bind => {
    // add your contribution bindings here
    bind(CommandContribution).to(ZoestudioCoreCommandContribution);
    bind(MenuContribution).to(ZoestudioCoreMenuContribution);
});
