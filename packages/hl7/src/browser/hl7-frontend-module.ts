import '../../src/browser/style/message-editor.css';
import '../../src/browser/style/message-tree.css';
import { bindViewContribution, FrontendApplicationContribution, WidgetFactory } from '@theia/core/lib/browser';
import { ColorContribution } from '@theia/core/lib/browser/color-application-contribution';
import { ResourceResolver, UntitledResourceResolver } from '@theia/core/lib/common/resource';
import { ContainerModule } from '@theia/core/shared/inversify';
import { MonacoStatusBarContribution } from '@theia/monaco/lib/browser/monaco-status-bar-contribution';
import { EditorPanesProvider } from 'zoestack-core/lib/browser/editor-panes.js';
import { CurrentMessage, Hl7Editors } from './hl7-editors.js';
import { Hl7FileResourceResolver } from './hl7-file-resource.js';
import { Hl7HoverContribution } from './hl7-hover.js';
import { Hl7LanguageContribution } from './hl7-language.js';
import { Hl7StatusBarContribution } from './hl7-status-bar-contribution.js';
import { MessageEditorLayout } from './message-editor-layout.js';
import { MessageStatusContribution } from './message-status-contribution.js';
import { SampleResourceResolver, WorkbenchActions } from './workbench-actions.js';
import { WorkbenchContainerFactory, WorkbenchContribution } from './workbench-contribution.js';
import { MessagesWidget, ToolsWidget } from './workbench-sidebar.js';
import { WorkspaceMessages } from './workspace-messages.js';

export default new ContainerModule((bind, unbind, isBound, rebind) => {
    bind(Hl7LanguageContribution).toSelf().inSingletonScope();
    bind(FrontendApplicationContribution).toService(Hl7LanguageContribution);

    bind(Hl7HoverContribution).toSelf().inSingletonScope();
    bind(FrontendApplicationContribution).toService(Hl7HoverContribution);

    bind(Hl7FileResourceResolver).toSelf().inSingletonScope();
    bind(ResourceResolver).toService(Hl7FileResourceResolver);
    rebind(MonacoStatusBarContribution).to(Hl7StatusBarContribution).inSingletonScope();

    bind(MessageEditorLayout).toSelf().inSingletonScope();
    bind(Hl7Editors).toSelf().inSingletonScope();
    bind(EditorPanesProvider).toService(Hl7Editors);
    bind(CurrentMessage).toSelf().inSingletonScope();
    bind(MessageStatusContribution).toSelf().inSingletonScope();
    bind(FrontendApplicationContribution).toService(MessageStatusContribution);
    bind(ColorContribution).toService(MessageStatusContribution);

    rebind(UntitledResourceResolver).to(SampleResourceResolver).inSingletonScope();
    bind(WorkspaceMessages).toSelf().inSingletonScope();
    bind(WorkbenchActions).toSelf().inSingletonScope();
    bindViewContribution(bind, WorkbenchContribution);
    bind(FrontendApplicationContribution).toService(WorkbenchContribution);
    bind(WorkbenchContainerFactory).toSelf().inSingletonScope();
    bind(WidgetFactory).toService(WorkbenchContainerFactory);
    for (const widget of [ToolsWidget, MessagesWidget]) {
        bind<ToolsWidget | MessagesWidget>(widget).toSelf();
        bind(WidgetFactory).toDynamicValue(({ container }) => ({
            id: widget.ID,
            createWidget: () => container.get<ToolsWidget | MessagesWidget>(widget)
        })).inSingletonScope();
    }
    bind(WidgetFactory).toConstantValue({
        id: WorkbenchActions.PLANNED_FACTORY_ID,
        createWidget: WorkbenchActions.createPlanned
    });
});
