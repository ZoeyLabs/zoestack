import { join } from 'node:path';
import { app } from '@theia/core/electron-shared/electron';
import { ContainerModule, injectable } from '@theia/core/shared/inversify';
import { ElectronMainApplicationContribution } from '@theia/core/lib/electron-main/electron-main-application';

/** Shows our Dock icon during development. A packaged app gets its icon from `icon.icns` instead. */
@injectable()
export class DockIconContribution implements ElectronMainApplicationContribution {

    onStart(): void {
        if (!app.isPackaged) {
            app.dock?.setIcon(join(app.getAppPath(), 'resources', 'icon-macos.png'));
        }
    }
}

export default new ContainerModule(bind => {
    bind(ElectronMainApplicationContribution).to(DockIconContribution).inSingletonScope();
});
