import { ApplicationShell, ReactWidget } from '@theia/core/lib/browser';
import { CommandRegistry } from '@theia/core/lib/common';
import { inject, injectable, postConstruct } from '@theia/core/shared/inversify';
import React from '@theia/core/shared/react';
import { EditorWidget } from '@theia/editor/lib/browser';
import { WorkspaceCommands, WorkspaceService } from '@theia/workspace/lib/browser';
import { NavigationGroup, NavigationList, PlannedBadge } from 'zoestack-core/lib/browser/navigation-list.js';
import { CurrentMessage } from './hl7-editors.js';
import { PLANNED_TOOLS } from './planned-features.js';
import { SAMPLE_MESSAGES } from './sample-messages.js';
import { WorkbenchActions } from './workbench-actions.js';
import { WorkspaceMessages } from './workspace-messages.js';

/** The tools of the Workbench. */
@injectable()
export class ToolsWidget extends ReactWidget {

    static readonly ID = 'zoestack-hl7-tools';

    @inject(WorkbenchActions)
    protected readonly actions!: WorkbenchActions;

    @inject(CurrentMessage)
    protected readonly current!: CurrentMessage;

    @inject(ApplicationShell)
    protected readonly shell!: ApplicationShell;

    @postConstruct()
    protected init(): void {
        this.id = ToolsWidget.ID;
        this.title.label = 'Tools';
        this.toDispose.push(this.shell.mainPanel.onDidChangeCurrent(() => this.update()));
        this.toDispose.push(this.current.onDidChange(() => this.update()));
        this.update();
    }

    protected render(): React.ReactNode {
        const currentTab = this.shell.getCurrentWidget('main');
        return <NavigationList label='Tools' items={[
            {
                id: 'message-editor', label: 'Message Editor', icon: 'edit',
                active: currentTab instanceof EditorWidget && !!this.current.message,
                open: () => this.actions.openMessageEditor()
            },
            ...PLANNED_TOOLS.map(tool => ({
                id: tool.id, label: tool.label, icon: tool.icon, planned: true, tooltip: tool.description,
                active: currentTab?.id === WorkbenchActions.plannedWidgetId(tool.id),
                open: () => this.actions.openPlannedTool(tool)
            }))
        ]} />;
    }
}

/** Messages to open: from the workspace, or the samples that come with the app. */
@injectable()
export class MessagesWidget extends ReactWidget {

    static readonly ID = 'zoestack-hl7-messages';

    @inject(WorkbenchActions)
    protected readonly actions!: WorkbenchActions;

    @inject(CurrentMessage)
    protected readonly current!: CurrentMessage;

    @inject(CommandRegistry)
    protected readonly commands!: CommandRegistry;

    @inject(WorkspaceMessages)
    protected readonly workspaceMessages!: WorkspaceMessages;

    @inject(WorkspaceService)
    protected readonly workspace!: WorkspaceService;

    @postConstruct()
    protected init(): void {
        this.id = MessagesWidget.ID;
        this.title.label = 'Messages';
        this.toDispose.push(this.workspaceMessages.onDidChange(() => this.update()));
        this.toDispose.push(this.current.onDidChange(() => this.update()));
        this.update();
    }

    protected render(): React.ReactNode {
        return <>
            {this.renderWorkspaceMessages()}
            <NavigationGroup label='Saved messages'>
                <p className='zoestack-nav-note'>Will keep messages you use often, in any workspace. <PlannedBadge /></p>
            </NavigationGroup>
            <NavigationGroup label='Sample messages' count={SAMPLE_MESSAGES.length}>
                <NavigationList label='Sample messages' items={SAMPLE_MESSAGES.map(sample => ({
                    id: sample.name, label: sample.name, icon: 'mail', detail: sample.description, tooltip: 'Made-up data, safe to change',
                    open: () => this.actions.openSample(sample)
                }))} />
            </NavigationGroup>
            <NavigationGroup label='Templates'>
                <p className='zoestack-nav-note'>Will create messages from a pattern with blanks to fill in. <PlannedBadge /></p>
            </NavigationGroup>
        </>;
    }

    protected renderWorkspaceMessages(): React.ReactNode {
        const { files } = this.workspaceMessages;
        const currentUri = this.current.message?.editor.uri.toString();
        if (!this.workspace.opened) {
            return <NavigationGroup label='Workspace messages'>
                <p className='zoestack-nav-note'>
                    <button type='button' onClick={() => this.commands.executeCommand(WorkspaceCommands.OPEN_FOLDER.id)}>Open a folder</button> to see its .hl7 files.
                </p>
            </NavigationGroup>;
        }
        return <NavigationGroup label='Workspace messages' count={files.length}>
            {files.length === 0 && <p className='zoestack-nav-note'>This folder has no .hl7 files.</p>}
            <NavigationList label='Workspace messages' items={files.map(uri => ({
                id: uri.toString(), label: uri.path.base, icon: 'file', tooltip: uri.path.fsPath(),
                detail: this.getFolder(uri.parent.toString()), active: uri.toString() === currentUri,
                open: () => this.actions.openFile(uri)
            }))} />
            {files.length === WorkspaceMessages.LIMIT && <p className='zoestack-nav-note'>Showing {files.length} files. The Explorer has all of them.</p>}
        </NavigationGroup>;
    }

    /** The folder as seen from the top of the workspace. Files at the top have none. */
    protected getFolder(folder: string): string {
        const root = this.workspace.tryGetRoots().map(({ resource }) => resource.toString()).find(uri => folder.startsWith(uri));
        return decodeURIComponent(folder.slice(root?.length ?? 0).replace(/^\//, ''));
    }
}
