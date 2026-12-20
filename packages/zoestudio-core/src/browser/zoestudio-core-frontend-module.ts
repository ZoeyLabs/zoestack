import { AboutDialog } from '@theia/core/lib/browser/about-dialog';
import { ContainerModule } from '@theia/core/shared/inversify';
import { ZoeStudioAboutDialog } from './zoestudio-about-dialog.js';

export default new ContainerModule((bind, unbind, isBound, rebind) => {
    rebind(AboutDialog).to(ZoeStudioAboutDialog).inSingletonScope();
});
