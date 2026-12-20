import { codicon } from '@theia/core/lib/browser';
import React from '@theia/core/shared/react';

export interface NavigationItem {
    id: string;
    label: string;
    icon: string;
    /** Less important text after the label, such as a folder. */
    detail?: string;
    tooltip?: string;
    /** For what isn't built yet. Opening it should explain what it will do. */
    planned?: boolean;
    active?: boolean;
    open: () => void;
}

/** The list of things to open in a module's side bar. */
export function NavigationList({ label, items }: { label: string, items: NavigationItem[] }): React.ReactElement {
    return <ul className='zoestack-nav' aria-label={label}>
        {items.map(item => <li key={item.id}>
            <button
                type='button' className={`zoestack-nav-item${item.active ? ' active' : ''}${item.planned ? ' planned' : ''}`}
                aria-current={item.active || undefined} title={item.tooltip} onClick={item.open}
            >
                <span className={codicon(item.icon)} />
                <span className='zoestack-nav-label'>{item.label}</span>
                {item.detail && <span className='zoestack-nav-detail'>{item.detail}</span>}
                {item.planned && <PlannedBadge />}
            </button>
        </li>)}
    </ul>;
}

/** A part of the side bar that can be folded. */
export function NavigationGroup({ label, count, children }: { label: string, count?: number, children: React.ReactNode }): React.ReactElement {
    const [open, setOpen] = React.useState(true);
    return <section className='zoestack-nav-group'>
        <button type='button' className='zoestack-nav-header' aria-expanded={open} onClick={() => setOpen(!open)}>
            <span className={codicon(open ? 'chevron-down' : 'chevron-right')} />
            <span className='zoestack-nav-label'>{label}</span>
            {count !== undefined && <span className='zoestack-nav-detail'>{count}</span>}
        </button>
        {open && children}
    </section>;
}

export function PlannedBadge(): React.ReactElement {
    return <span className='zoestack-planned-badge'>Planned</span>;
}
