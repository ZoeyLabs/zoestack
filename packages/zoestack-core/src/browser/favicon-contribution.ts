import { injectable } from '@theia/core/shared/inversify';
import { FrontendApplicationContribution } from '@theia/core/lib/browser';
import icon from '../../resources/icon.png';

/** Sets the browser tab icon. Theia generates `index.html`, so the link is added at startup. */
@injectable()
export class FaviconContribution implements FrontendApplicationContribution {

    initialize(): void {
        const link = document.createElement('link');
        link.rel = 'icon';
        link.href = icon;
        document.head.appendChild(link);
    }
}
