import React from '@theia/core/shared/react';
import { inject, injectable, postConstruct } from '@theia/core/shared/inversify';
import { codicon, CommonCommands, LabelProvider, Message, ReactWidget, Widget } from '@theia/core/lib/browser';
import { CommandRegistry, URI } from '@theia/core/lib/common';
import { WorkspaceCommands, WorkspaceService } from '@theia/workspace/lib/browser';
import icon from '../../resources/icon.png';

const MAX_RECENT_WORKSPACES = 5;

const START_ACTIONS = [
    { label: 'Open Folder', icon: 'folder-opened', commandId: WorkspaceCommands.OPEN_FOLDER.id },
    { label: 'New File', icon: 'new-file', commandId: CommonCommands.NEW_UNTITLED_TEXT_FILE.id },
    { label: 'Open Workspace', icon: 'root-folder-opened', commandId: WorkspaceCommands.OPEN_WORKSPACE.id }
];

/** A module with a command can be opened from here. The command comes from the module's own package. */
const MODULES: { id: string, name: string, icon: string, status: string, description: string, commandId?: string }[] = [
    {
        id: 'hl7', name: 'HL7 Workbench', icon: 'mail', status: 'In progress', commandId: 'zoestack.hl7.open',
        description: 'Edit and inspect HL7 v2 messages. Validation and sending come later.'
    },
    { id: 'fhir', name: 'FHIR Explorer', icon: 'flame', status: 'Planned', description: 'Browse and query FHIR servers and resources.' },
    { id: 'simulation', name: 'Simulation Lab', icon: 'beaker', status: 'Planned', description: 'Simulate endpoints, patients and clinical orders.' },
    { id: 'gateway', name: 'Gateway Manager', icon: 'git-compare', status: 'Planned', description: 'Configure and monitor message routing.' }
];

@injectable()
export class WelcomeWidget extends ReactWidget {

    static readonly ID = 'zoestack-welcome';
    static readonly LABEL = 'Welcome';

    @inject(CommandRegistry)
    protected readonly commands!: CommandRegistry;

    @inject(LabelProvider)
    protected readonly labelProvider!: LabelProvider;

    @inject(WorkspaceService)
    protected readonly workspaceService!: WorkspaceService;

    protected recentWorkspaces: URI[] = [];

    @postConstruct()
    protected init(): void {
        this.id = WelcomeWidget.ID;
        this.title.label = WelcomeWidget.LABEL;
        this.title.caption = WelcomeWidget.LABEL;
        this.title.iconClass = codicon('home');
        this.title.closable = true;
        this.node.tabIndex = 0;
        this.addClass('zoestack-welcome');
        this.update();
    }

    protected override onActivateRequest(msg: Message): void {
        super.onActivateRequest(msg);
        this.node.focus();
    }

    // Theia sends `onAfterShow` only when returning to the tab, not when it is first attached.
    protected override onAfterAttach(msg: Message): void {
        super.onAfterAttach(msg);
        this.refreshRecentWorkspaces();
    }

    protected override onAfterShow(msg: Message): void {
        super.onAfterShow(msg);
        this.refreshRecentWorkspaces();
    }

    protected override onResize(msg: Widget.ResizeMessage): void {
        super.onResize(msg);
        this.update(); // Also resizes the scrollbar.
    }

    protected async refreshRecentWorkspaces(): Promise<void> {
        this.recentWorkspaces = (await this.workspaceService.recentWorkspaces())
            .slice(0, MAX_RECENT_WORKSPACES)
            .map(workspace => new URI(workspace));
        this.update();
    }

    protected render(): React.ReactNode {
        return <div className='zoestack-welcome-content'>
            <header>
                <img src={icon} alt='' />
                <div>
                    <h1>Welcome to ZoeStack</h1>
                    <p>Build, test and connect healthcare systems from one workspace.</p>
                </div>
            </header>
            {this.renderActions()}
            {this.renderRecent()}
            {this.renderModules()}
        </div>;
    }

    protected renderActions(): React.ReactNode {
        return <div className='zoestack-welcome-actions'>
            {START_ACTIONS.map(action => <button key={action.commandId} onClick={() => this.commands.executeCommand(action.commandId)}>
                <span className={codicon(action.icon)} />
                {action.label}
            </button>)}
        </div>;
    }

    protected renderRecent(): React.ReactNode {
        return <section>
            <h2>Recent</h2>
            {this.recentWorkspaces.length === 0 && <p>No recent workspaces.</p>}
            <ul className='zoestack-welcome-recent'>
                {this.recentWorkspaces.map(uri => <li key={uri.toString()}>
                    <button title={this.labelProvider.getLongName(uri)} onClick={() => this.workspaceService.open(uri)}>
                        <span className={codicon('folder-opened')} />
                        <span className='zoestack-welcome-name'>{this.labelProvider.getName(uri)}</span>
                        <span className='zoestack-welcome-path'>{this.labelProvider.getLongName(uri.parent)}</span>
                    </button>
                </li>)}
            </ul>
        </section>;
    }

    protected renderModules(): React.ReactNode {
        return <section>
            <h2>Modules</h2>
            <ul className='zoestack-welcome-modules'>
                {MODULES.map(module => <li key={module.id} className={`zoestack-module-${module.id}`}>
                    {module.commandId && this.commands.getCommand(module.commandId)
                        ? <button onClick={() => this.commands.executeCommand(module.commandId!)}>{this.renderModule(module)}</button>
                        : <div className='zoestack-welcome-module'>{this.renderModule(module)}</div>}
                </li>)}
            </ul>
        </section>;
    }

    protected renderModule({ name, icon: moduleIcon, status, description }: typeof MODULES[number]): React.ReactNode {
        return <>
            <span className={`zoestack-welcome-chip ${codicon(moduleIcon)}`} />
            <div>
                <h3>{name}<span className='zoestack-welcome-badge'>{status}</span></h3>
                <p>{description}</p>
            </div>
        </>;
    }
}
