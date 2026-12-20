import '../../src/browser/style/shell.css';
import '../../src/browser/style/welcome.css';
import { bindViewContribution, FrontendApplicationContribution, WidgetFactory } from '@theia/core/lib/browser';
import { AboutDialog } from '@theia/core/lib/browser/about-dialog';
import { BuiltinThemeProvider } from '@theia/core/lib/browser/theming';
import { ContainerModule } from '@theia/core/shared/inversify';
import { MonacoThemeRegistry } from '@theia/monaco/lib/browser/textmate/monaco-theme-registry';
import { FaviconContribution } from './favicon-contribution.js';
import { WelcomeContribution } from './welcome-contribution.js';
import { WelcomeWidget } from './welcome-widget.js';
import { ZoeStackAboutDialog } from './zoestack-about-dialog.js';
import { ZOESTACK_DARK, ZOESTACK_LIGHT, ZoeStackThemeRegistry } from './zoestack-themes.js';

// Added before Theia picks the startup theme, so the app never flashes a stock theme first.
BuiltinThemeProvider.themes.push(ZOESTACK_DARK, ZOESTACK_LIGHT);

export default new ContainerModule((bind, unbind, isBound, rebind) => {
    rebind(AboutDialog).to(ZoeStackAboutDialog).inSingletonScope();
    rebind(MonacoThemeRegistry).to(ZoeStackThemeRegistry).inSingletonScope();
    bind(FrontendApplicationContribution).to(FaviconContribution).inSingletonScope();

    bindViewContribution(bind, WelcomeContribution);
    bind(FrontendApplicationContribution).toService(WelcomeContribution);
    bind(WelcomeWidget).toSelf();
    bind(WidgetFactory).toDynamicValue(({ container }) => ({
        id: WelcomeWidget.ID,
        createWidget: () => container.get(WelcomeWidget)
    })).inSingletonScope();
});
