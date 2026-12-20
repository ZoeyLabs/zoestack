import { codicon, Message, ReactWidget, Widget } from '@theia/core/lib/browser';
import React from '@theia/core/shared/react';
import { EditorMessage } from './editor-message.js';
import { shorten, TreeNode } from './message-tree.js';

const ROW_HEIGHT = 24;
/** Rows drawn above and below the visible ones, so scrolling doesn't show gaps. */
const EXTRA_ROWS = 10;
const MAX_RESULTS = 500;

/** The segments and fields of the message in one editor tab. */
export class MessageTreeWidget extends ReactWidget {

    protected readonly expanded = new Set<string>();
    protected rows: { node: TreeNode, depth: number }[] = [];
    protected showEmpty = false;
    protected query = '';

    protected listElement: HTMLDivElement | null = null;
    protected searchElement: HTMLInputElement | null = null;
    protected mustScroll = false;
    /** The visible part of the list, in pixels. Only the rows inside it are drawn. */
    protected view = { top: 0, height: 0 };

    constructor(protected readonly message: EditorMessage) {
        super();
        this.addClass('zoestack-hl7-tree');
        this.scrollOptions = undefined;
        this.toDispose.push(this.message.onDidChangeTree(() => this.revealSelected()));
        this.toDispose.push(this.message.onDidChangeSelection(() => this.revealSelected()));
        this.revealSelected();
    }

    protected override onActivateRequest(msg: Message): void {
        super.onActivateRequest(msg);
        (this.listElement ?? this.searchElement ?? this.node).focus();
    }

    /** Opens everything above the selected part and scrolls to it. */
    protected revealSelected(): void {
        const { selected } = this.message;
        for (let parent = selected?.parent; parent; parent = parent.parent) {
            this.expanded.add(parent.key);
        }
        this.mustScroll = true;
        this.updateRows();
    }

    protected override onResize(msg: Widget.ResizeMessage): void {
        super.onResize(msg);
        this.update();
    }

    /** Runs after every drawing, when the list has its final height. */
    protected afterRender(): void {
        const list = this.listElement;
        if (!list || list.clientHeight === 0) {
            return;
        }
        if (this.mustScroll) {
            this.mustScroll = false;
            const top = this.rows.findIndex(({ node }) => node === this.message.selected) * ROW_HEIGHT;
            if (top >= 0 && (top < list.scrollTop || top + ROW_HEIGHT > list.scrollTop + list.clientHeight)) {
                list.scrollTop = top - list.clientHeight / 2;
            }
        }
        this.updateView(list);
    }

    protected updateView({ scrollTop, clientHeight }: HTMLElement): void {
        if (this.view.top !== scrollTop || this.view.height !== clientHeight) {
            this.view = { top: scrollTop, height: clientHeight };
            this.update();
        }
    }

    protected updateRows(): void {
        const { tree, selected } = this.message;
        if (this.query.trim()) {
            this.rows = tree.search(this.query, MAX_RESULTS).map(node => ({ node, depth: 0 }));
        } else {
            this.rows = tree.getRows(node => this.expanded.has(node.key), this.showEmpty, selected);
        }
        this.update();
    }

    protected select(node: TreeNode): void {
        // Going to a search result leaves the search, so the part is seen in its place.
        this.query = '';
        this.message.select(node);
    }

    protected setExpanded(node: TreeNode, expanded: boolean): void {
        if (expanded) {
            this.expanded.add(node.key);
        } else {
            this.expanded.delete(node.key);
        }
        this.updateRows();
    }

    protected search(query: string): void {
        this.query = query;
        this.updateRows();
    }

    protected handleSearchKey(event: React.KeyboardEvent): void {
        if (event.key === 'Enter' && this.query.trim() && this.rows.length > 0) {
            this.select(this.rows[0].node);
            this.listElement?.focus();
        } else if (event.key === 'Escape') {
            this.search('');
        }
    }

    protected handleTreeKey(event: React.KeyboardEvent): void {
        const index = this.rows.findIndex(({ node }) => node === this.message.selected);
        const node = this.rows[index]?.node;
        const canExpand = node?.hasChildren && !this.query.trim();
        const isExpanded = node && this.expanded.has(node.key);
        let target: TreeNode | undefined;
        switch (event.key) {
            case 'ArrowDown': target = this.rows[index + 1]?.node; break;
            case 'ArrowUp': target = this.rows[index - 1]?.node; break;
            case 'Home': target = this.rows[0]?.node; break;
            case 'End': target = this.rows[this.rows.length - 1]?.node; break;
            case 'ArrowRight':
                if (canExpand && !isExpanded) {
                    this.setExpanded(node, true);
                } else if (canExpand) {
                    target = this.rows[index + 1]?.node;
                }
                break;
            case 'ArrowLeft':
                if (canExpand && isExpanded) {
                    this.setExpanded(node, false);
                } else {
                    target = node?.parent;
                }
                break;
            case 'Enter': this.message.focusEditor(); break;
            default: return;
        }
        event.preventDefault();
        event.stopPropagation();
        if (target) {
            this.message.select(target);
        }
    }

    protected render(): React.ReactNode {
        if (this.message.tree.roots.length === 0) {
            return <p className='zoestack-hl7-tree-note'>Type or paste a message to see its segments and fields, or open one from Sample messages.</p>;
        }
        const searching = this.query.trim().length > 0;
        const first = Math.max(0, Math.floor(this.view.top / ROW_HEIGHT) - EXTRA_ROWS);
        const last = Math.ceil((this.view.top + this.view.height) / ROW_HEIGHT) + EXTRA_ROWS;
        return <>
            <div className='zoestack-hl7-tree-tools'>
                <input
                    type='text' className='theia-input' spellCheck={false}
                    aria-label='Find a path, name or value' placeholder='Find a path, name or value'
                    ref={element => { this.searchElement = element; }}
                    value={this.query}
                    onChange={event => this.search(event.target.value)}
                    onKeyDown={event => this.handleSearchKey(event)}
                />
                <button
                    type='button' className='theia-button secondary' aria-pressed={this.showEmpty}
                    title={this.showEmpty ? 'Hide empty fields' : 'Show empty fields'}
                    onClick={() => { this.showEmpty = !this.showEmpty; this.updateRows(); }}
                >{this.showEmpty ? 'Hide empty' : 'Show empty'}</button>
            </div>
            {searching && this.rows.length === 0 && <p className='zoestack-hl7-tree-note'>No path, name or value matches.</p>}
            {searching && this.rows.length === MAX_RESULTS && <p className='zoestack-hl7-tree-note'>Showing the first {MAX_RESULTS} matches.</p>}
            <div
                className='zoestack-hl7-tree-rows' role='tree' aria-label='Message parts' tabIndex={0}
                aria-activedescendant={this.message.selected && rowId(this.message.selected)}
                ref={element => { this.listElement = element; }}
                onKeyDown={event => this.handleTreeKey(event)}
                onScroll={event => this.updateView(event.currentTarget)}
            >
                <div role='presentation' style={{ height: this.rows.length * ROW_HEIGHT }}>
                    <div role='presentation' style={{ transform: `translateY(${first * ROW_HEIGHT}px)` }}>
                        {this.rows.slice(first, last).map(({ node, depth }) => this.renderRow(node, depth, searching))}
                    </div>
                </div>
            </div>
            <AfterRender run={() => this.afterRender()} />
        </>;
    }

    protected renderRow(node: TreeNode, depth: number, searching: boolean): React.ReactNode {
        const canExpand = node.hasChildren && !searching;
        const expanded = this.expanded.has(node.key);
        const selected = node === this.message.selected;
        return <div
            key={node.key} id={rowId(node)} role='treeitem' aria-level={depth + 1} aria-selected={selected} aria-expanded={canExpand ? expanded : undefined}
            className={`zoestack-hl7-row ${node.kind}${selected ? ' selected' : ''}`}
            style={{ height: ROW_HEIGHT, paddingLeft: 4 + depth * 14 }}
            onClick={() => this.select(node)}
            onDoubleClick={() => canExpand && this.setExpanded(node, !expanded)}
        >
            <span
                className={`zoestack-hl7-toggle ${canExpand ? codicon(expanded ? 'chevron-down' : 'chevron-right') : ''}`}
                onClick={event => {
                    if (canExpand) {
                        event.stopPropagation();
                        this.setExpanded(node, !expanded);
                    }
                }}
            />
            <span className='zoestack-hl7-path'>{node.label}</span>
            {node.description && <span className='zoestack-hl7-name' title={node.description.name}>{node.description.name}</span>}
            {node.kind !== 'segment' && <span className={`zoestack-hl7-value${node.hasChildren || !node.raw ? ' muted' : ''}`}>
                {node.raw ? shorten(node.value, 200) : 'empty'}
                {node.meaning && <span className='zoestack-hl7-meaning'>{node.meaning.text}</span>}
            </span>}
        </div>;
    }
}

function AfterRender({ run }: { run: () => void }): null {
    React.useEffect(run);
    return null;
}

function rowId({ key }: TreeNode): string {
    return `zoestack-hl7-row-${key}`;
}
