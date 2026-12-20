import { codicon, Message, ReactWidget } from '@theia/core/lib/browser';
import React from '@theia/core/shared/react';
import { PlannedBadge } from './navigation-list.js';

export interface PlannedFeature {
    id: string;
    label: string;
    icon: string;
    /** What it will do, in a sentence or two. */
    description: string;
}

/** Holds the place of a tool or view that isn't built yet, and says so. */
export class PlannedWidget extends ReactWidget {

    constructor(widgetId: string, readonly feature: PlannedFeature) {
        super();
        this.id = widgetId;
        this.title.label = feature.label;
        this.title.caption = `${feature.label} (planned)`;
        this.title.iconClass = codicon(feature.icon);
        this.title.closable = true;
        this.node.tabIndex = 0;
        this.addClass('zoestack-planned');
        this.update();
    }

    protected override onActivateRequest(msg: Message): void {
        super.onActivateRequest(msg);
        this.node.focus();
    }

    protected render(): React.ReactNode {
        const { label, icon, description } = this.feature;
        return <div className='zoestack-planned-content'>
            <span className={codicon(icon)} />
            <h2>{label}<PlannedBadge /></h2>
            <p>{description}</p>
        </div>;
    }
}
