import React from '@theia/core/shared/react';
import { injectable } from '@theia/core/shared/inversify';
import { AboutDialog } from '@theia/core/lib/browser/about-dialog';
import { FrontendApplicationConfigProvider } from '@theia/core/lib/browser/frontend-application-config-provider';

@injectable()
export class ZoeStudioAboutDialog extends AboutDialog {

    protected override renderHeader() {
        const theiaVersion = this.extensionsInfos.find(extension => extension.name === '@theia/core')?.version;
        return React.createElement(React.Fragment, undefined,
            React.createElement('h3', undefined, FrontendApplicationConfigProvider.get().applicationName),
            React.createElement('div', { className: 'about-details' },
                React.createElement('p', undefined, 'Open-source, local-first IDE for healthcare interoperability.'),
                this.applicationInfo && React.createElement('p', undefined, `Version: ${this.applicationInfo.version}`),
                theiaVersion && React.createElement('p', undefined, `Built on Eclipse Theia ${theiaVersion}`)
            )
        );
    }
}
