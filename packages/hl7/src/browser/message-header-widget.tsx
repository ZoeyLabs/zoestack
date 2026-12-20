import { codicon, ReactWidget } from '@theia/core/lib/browser';
import React from '@theia/core/shared/react';
import { EditorMessage } from './editor-message.js';
import { MessageEditorLayout, MessagePane } from './message-editor-layout.js';
import { summarize } from './message-summary.js';

const PLANNED_ACTIONS = [
    { label: 'Validate', icon: 'checklist' },
    { label: 'Format', icon: 'list-flat' },
    { label: 'Send', icon: 'send' },
    { label: 'Export', icon: 'export' }
];

const PANES: { id: MessagePane, label: string, icon: string }[] = [
    { id: 'tree', label: 'Message Tree', icon: 'list-tree' },
    { id: 'inspector', label: 'Field Inspector', icon: 'inspect' }
];

/** The toolbar of the Message Editor, and a summary of the message below it. */
export class MessageHeaderWidget extends ReactWidget {

    /** Counts clicks on Parse, to show that something happened even if the result is the same. */
    protected parseCount = 0;

    constructor(protected readonly message: EditorMessage, protected readonly editorLayout: MessageEditorLayout) {
        super();
        this.addClass('zoestack-hl7-header');
        this.scrollOptions = undefined;
        this.toDispose.push(message.onDidChangeTree(() => this.update()));
        this.toDispose.push(message.onDidChangeSelection(() => this.update()));
        this.toDispose.push(editorLayout.onDidChange(() => this.update()));
        this.update();
    }

    /** Reads the message now and makes sure the result can be seen. */
    parse(): void {
        this.parseCount++;
        this.editorLayout.setVisible('tree', true);
        this.message.parse();
    }

    protected render(): React.ReactNode {
        const { items, status, statusText } = summarize(this.message.tree, this.message.selected);
        return <>
            <div className='zoestack-hl7-toolbar' role='toolbar' aria-label='Message'>
                <button type='button' className='primary' title='Read the message again and show its parts' onClick={() => this.parse()}>
                    <span className={codicon('play')} />Parse
                </button>
                {PLANNED_ACTIONS.map(({ label, icon }) =>
                    <button key={label} type='button' aria-disabled title={`${label} is planned. It doesn't work yet.`}>
                        <span className={codicon(icon)} />{label}
                    </button>)}
                <span className='zoestack-hl7-toolbar-space' />
                {PANES.map(({ id, label, icon }) => {
                    const visible = this.editorLayout.isVisible(id);
                    const title = `${visible ? 'Hide' : 'Show'} the ${label}`;
                    return <button
                        key={id} type='button' className='toggle' aria-pressed={visible} title={title} aria-label={label}
                        onClick={() => this.editorLayout.toggle(id)}
                    ><span className={codicon(icon)} /></button>;
                })}
            </div>
            <div className='zoestack-hl7-summary'>
                <span key={this.parseCount} className={`zoestack-hl7-status ${status}${this.parseCount > 0 ? ' just-parsed' : ''}`} role='status'>
                    <span className={codicon(status === 'parsed' ? 'check' : status === 'empty' ? 'circle-outline' : 'warning')} />
                    {statusText}
                </span>
                {items.map(({ label, value, meaning }) => <span key={label} className='zoestack-hl7-summary-item' title={meaning}>
                    {label}<strong>{value}</strong>
                </span>)}
                {status !== 'empty' && <span className='zoestack-hl7-summary-item' title='Validation is planned'>Not validated</span>}
            </div>
        </>;
    }
}
