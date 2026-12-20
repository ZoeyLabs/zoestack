import React from '@theia/core/shared/react';
import { injectable } from '@theia/core/shared/inversify';
import { AboutDialog } from '@theia/core/lib/browser/about-dialog';
import { FrontendApplicationConfigProvider } from '@theia/core/lib/browser/frontend-application-config-provider';

@injectable()
export class ZoeStudioAboutDialog extends AboutDialog {

    protected override renderHeader(): React.ReactNode {
        const theiaVersion = this.extensionsInfos.find(extension => extension.name === '@theia/core')?.version;
        return <>
            <h3>{FrontendApplicationConfigProvider.get().applicationName}</h3>
            <div className='about-details'>
                <p>Open-source, local-first IDE for healthcare interoperability.</p>
                {this.applicationInfo && <p>Version: {this.applicationInfo.version}</p>}
                {theiaVersion && <p>Built on Eclipse Theia {theiaVersion}</p>}
            </div>
        </>;
    }
}
