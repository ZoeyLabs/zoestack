import { FrontendApplicationContribution } from '@theia/core/lib/browser';
import { injectable } from '@theia/core/shared/inversify';
import * as monaco from '@theia/monaco-editor-core';
import { parseHl7 } from 'zoestack-hl7-parser';
import { HL7_LANGUAGE_ID } from './hl7-language.js';
import { MessageTree, TreeNode } from './message-tree.js';

/** Embedded documents can be megabytes long. */
const MAX_VALUE_LENGTH = 500;

/** Shows the path, name, data type and code meaning of whatever the mouse is over. */
@injectable()
export class Hl7HoverContribution implements FrontendApplicationContribution {

    /** The last message read for each open file, so moving the mouse doesn't read it again. */
    protected readonly trees = new WeakMap<monaco.editor.ITextModel, { version: number, tree: MessageTree }>();

    initialize(): void {
        monaco.languages.registerHoverProvider(HL7_LANGUAGE_ID, {
            provideHover: (model, position) => {
                const node = this.getTree(model).findAt({ line: position.lineNumber, column: position.column });
                return node && {
                    range: new monaco.Range(node.range.start.line, node.range.start.column, node.range.end.line, node.range.end.column),
                    contents: describeNode(node)
                };
            }
        });
    }

    protected getTree(model: monaco.editor.ITextModel): MessageTree {
        const known = this.trees.get(model);
        if (known?.version === model.getVersionId()) {
            return known.tree;
        }
        const tree = new MessageTree(parseHl7(model.getValue()));
        this.trees.set(model, { version: model.getVersionId(), tree });
        return tree;
    }
}

function describeNode(node: TreeNode): monaco.IMarkdownString[] {
    const { description } = node;
    const title = [node.label, description?.name, description?.dataType && `(${description.dataType})`].filter(Boolean).join('  ');
    const contents = [asPlainText(title)];
    if (node.value !== node.raw) {
        contents.push(asPlainText(node.value.replace(/\r/g, '\n').slice(0, MAX_VALUE_LENGTH)));
    }
    if (node.meaning) {
        contents.push(asPlainText(`${node.value} = ${node.meaning.text}${node.meaning.userDefined ? ' (suggested by HL7)' : ''}`));
    }
    return contents;
}

/** Message content can hold anything, so it goes in a code block that it can't close: Markdown in it stays text. */
function asPlainText(text: string): monaco.IMarkdownString {
    const longestRun = Math.max(2, ...(text.match(/`+/g) ?? []).map(run => run.length));
    const fence = '`'.repeat(longestRun + 1);
    return { value: `${fence}\n${text}\n${fence}` };
}
