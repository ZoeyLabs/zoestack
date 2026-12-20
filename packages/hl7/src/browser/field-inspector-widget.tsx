import { codicon, ReactWidget } from '@theia/core/lib/browser';
import React from '@theia/core/shared/react';
import { EditorMessage } from './editor-message.js';
import { MessageEditorLayout } from './message-editor-layout.js';
import { nameOfParts, shorten, TreeNode } from './message-tree.js';

const MAX_VALUE_LENGTH = 2000;
const MAX_PARTS = 200;

/** Everything known about the selected segment, field or component. */
export class FieldInspectorWidget extends ReactWidget {

    constructor(protected readonly message: EditorMessage, protected readonly editorLayout: MessageEditorLayout) {
        super();
        this.addClass('zoestack-hl7-inspector');
        this.scrollOptions = undefined;
        this.toDispose.push(message.onDidChangeSelection(() => this.update()));
        this.update();
    }

    protected render(): React.ReactNode {
        const { selected } = this.message;
        return <>
            <div className='zoestack-hl7-pane-title'>
                Field Inspector
                <button
                    type='button' className={codicon('close')} title='Hide the Field Inspector' aria-label='Hide the Field Inspector'
                    onClick={() => this.editorLayout.toggle('inspector')}
                />
            </div>
            {selected
                ? this.renderDetails(selected)
                : <p className='zoestack-hl7-tree-note'>Select a segment or field to see its details.</p>}
        </>;
    }

    protected renderDetails(node: TreeNode): React.ReactNode {
        return <div className='zoestack-hl7-details' key={node.key}>
            <div className='zoestack-hl7-details-path'>{node.label}</div>
            {node.description && <div>
                {node.description.name}
                {node.description.dataType && <span className='zoestack-hl7-data-type'>{node.description.dataType}</span>}
            </div>}
            {node.kind !== 'message' && <dl>
                <dt>As written</dt>
                <dd>{node.raw ? shorten(node.raw, MAX_VALUE_LENGTH) : 'empty'}</dd>
                {node.value !== node.raw && <>
                    <dt>Decoded</dt>
                    <dd>{shorten(node.value.replace(/\r/g, '\n'), MAX_VALUE_LENGTH)}</dd>
                </>}
                {node.meaning && <>
                    <dt>Meaning</dt>
                    <dd className='zoestack-hl7-text'>
                        {node.meaning.text}
                        <div className='zoestack-hl7-source'>
                            HL7 table {node.meaning.table}{node.meaning.userDefined && '. Suggested by HL7, so this site may use it differently.'}
                        </div>
                    </dd>
                </>}
                <dt>Validation</dt>
                <dd className='zoestack-hl7-text zoestack-hl7-source'>Not checked. Validation is planned.</dd>
            </dl>}
            {node.hasChildren && this.renderParts(node)}
        </div>;
    }

    protected renderParts(node: TreeNode): React.ReactNode {
        const parts = this.message.tree.getChildren(node);
        const filled = parts.filter(({ raw }) => raw);
        return <>
            <h4>{nameOfParts(node, parts)}</h4>
            <ul className='zoestack-hl7-parts'>
                {filled.slice(0, MAX_PARTS).map(part => <li key={part.key}>
                    <button type='button' onClick={() => this.message.select(part)}>
                        <span className='zoestack-hl7-path'>{part.label}</span>
                        {part.description && <span className='zoestack-hl7-name'>{part.description.name}</span>}
                        <span className='zoestack-hl7-value'>{shorten(part.value, 200)}</span>
                    </button>
                </li>)}
            </ul>
            {filled.length > MAX_PARTS && <p className='zoestack-hl7-source'>Showing the first {MAX_PARTS}. The Message Tree has all of them.</p>}
        </>;
    }
}
