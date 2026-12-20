import { ApplicationShell, OpenerService, Widget, WidgetManager, open } from '@theia/core/lib/browser';
import { UNTITLED_SCHEME, UntitledResource, UntitledResourceResolver } from '@theia/core/lib/common';
import URI from '@theia/core/lib/common/uri';
import { inject, injectable } from '@theia/core/shared/inversify';
import { PlannedFeature, PlannedWidget } from 'zoestack-core/lib/browser/planned-widget.js';
import { CurrentMessage, Hl7Editors } from './hl7-editors.js';
import { HL7_FILE_EXTENSION } from './hl7-language.js';
import { PLANNED_TOOLS, PLANNED_VIEWS } from './planned-features.js';
import { SampleMessage } from './sample-messages.js';

/** Opened from memory. Closing one without changes doesn't ask to save it. */
class SampleResource extends UntitledResource {
    override readonly initiallyDirty = false;
}

/** Gives samples to the editor as files that were never saved, so that saving one asks where to put it. */
@injectable()
export class SampleResourceResolver extends UntitledResourceResolver {

    createSample(uri: URI, content: string): void {
        if (!this.has(uri)) {
            new SampleResource(this.resources, uri, content);
        }
    }
}

/** Opens the parts of the Workbench. */
@injectable()
export class WorkbenchActions {

    static readonly PLANNED_FACTORY_ID = 'zoestack-hl7-planned';

    @inject(ApplicationShell)
    protected readonly shell!: ApplicationShell;

    @inject(WidgetManager)
    protected readonly widgets!: WidgetManager;

    @inject(OpenerService)
    protected readonly opener!: OpenerService;

    @inject(UntitledResourceResolver)
    protected readonly untitled!: SampleResourceResolver;

    @inject(Hl7Editors)
    protected readonly editors!: Hl7Editors;

    @inject(CurrentMessage)
    protected readonly current!: CurrentMessage;

    static createPlanned({ id }: Pick<PlannedFeature, 'id'>): PlannedWidget {
        const feature = [...PLANNED_TOOLS, ...PLANNED_VIEWS].find(candidate => candidate.id === id);
        if (!feature) {
            throw new Error(`Not a planned feature: ${id}`);
        }
        return new PlannedWidget(WorkbenchActions.plannedWidgetId(id), feature);
    }

    static plannedWidgetId(id: string): string {
        return `${WorkbenchActions.PLANNED_FACTORY_ID}:${id}`;
    }

    async openFile(uri: URI): Promise<void> {
        await open(this.opener, uri);
    }

    async newMessage(): Promise<void> {
        await this.openFile(this.untitled.createUntitledURI(HL7_FILE_EXTENSION));
    }

    async openSample({ name, segments }: SampleMessage): Promise<void> {
        const uri = new URI(`${UNTITLED_SCHEME}:/Sample ${name}${HL7_FILE_EXTENSION}`);
        this.untitled.createSample(uri, segments.join('\n') + '\n');
        await this.openFile(uri);
    }

    /** Goes to the message that is open, or starts an empty one. */
    async openMessageEditor(): Promise<void> {
        const message = this.current.message ?? this.editors.messages.pop();
        await (message ? this.openFile(message.editor.uri) : this.newMessage());
    }

    async openPlannedTool({ id }: PlannedFeature): Promise<void> {
        const widget = await this.getPlanned(id);
        if (!widget.isAttached) {
            await this.shell.addWidget(widget, { area: 'main' });
        }
        await this.shell.activateWidget(widget.id);
    }

    /** Adds the views that aren't in the bottom panel yet, in order, after the given one. */
    async addPlannedViews(after: Widget): Promise<void> {
        let ref = after;
        for (const { id } of PLANNED_VIEWS) {
            const widget = await this.getPlanned(id);
            if (!widget.isAttached) {
                await this.shell.addWidget(widget, { area: 'bottom', mode: 'tab-after', ref });
            }
            ref = widget;
        }
    }

    protected getPlanned(id: string): Promise<PlannedWidget> {
        return this.widgets.getOrCreateWidget<PlannedWidget>(WorkbenchActions.PLANNED_FACTORY_ID, { id });
    }
}
