import { FrontendApplicationContribution, StatusBar, StatusBarAlignment } from '@theia/core/lib/browser';
import { ColorContribution } from '@theia/core/lib/browser/color-application-contribution';
import { ColorRegistry } from '@theia/core/lib/browser/color-registry';
import { inject, injectable } from '@theia/core/shared/inversify';
import { DiagnosticSeverity } from '@theia/core/shared/vscode-languageserver-protocol';
import { ProblemManager } from '@theia/markers/lib/browser/problem/problem-manager';
import { EditorMessage } from './editor-message.js';
import { CurrentMessage, Hl7Editors } from './hl7-editors.js';
import { Hl7Commands } from './hl7-commands.js';
import { getParserNotes, summarize } from './message-summary.js';

const PATH_ID = 'zoestack-hl7-path';
const SUMMARY_ID = 'zoestack-hl7-summary';
const PROBLEM_OWNER = 'HL7 parser';

/** Reports on messages outside their tab: in the status bar and the Problems view. */
@injectable()
export class MessageStatusContribution implements FrontendApplicationContribution, ColorContribution {

    @inject(CurrentMessage)
    protected readonly current!: CurrentMessage;

    @inject(Hl7Editors)
    protected readonly editors!: Hl7Editors;

    @inject(StatusBar)
    protected readonly statusBar!: StatusBar;

    @inject(ProblemManager)
    protected readonly problems!: ProblemManager;

    initialize(): void {
        this.editors.onDidChange(message => this.updateProblems(message));
        this.current.onDidChange(() => this.updateStatusBar());
    }

    onStart(): void {
        this.updateStatusBar();
    }

    registerColors(colors: ColorRegistry): void {
        colors.register({
            id: 'hl7.segmentForeground',
            defaults: { dark: 'textLink.foreground', light: 'textLink.foreground', hcDark: 'textLink.foreground', hcLight: 'textLink.foreground' },
            description: 'Color of segment names in the HL7 message tree.'
        });
    }

    protected updateStatusBar(): void {
        const { message } = this.current;
        if (!message) {
            this.statusBar.removeElement(SUMMARY_ID);
            this.statusBar.removeElement(PATH_ID);
            return;
        }
        const { title, items, statusText } = summarize(message.tree, message.selected);
        const value = (label: string) => items.find(item => item.label === label)?.value;
        this.statusBar.setElement(SUMMARY_ID, {
            text: [title, value('Version') && `HL7 ${value('Version')}`, value('Format'), statusText].filter(Boolean).join(' · '),
            alignment: StatusBarAlignment.RIGHT,
            priority: 210,
            tooltip: [...items.map(item => `${item.label}: ${item.value}${item.meaning ? ` (${item.meaning})` : ''}`), statusText, 'Not validated'].join('\n')
        });
        if (message.selected) {
            this.statusBar.setElement(PATH_ID, {
                text: message.selected.label,
                alignment: StatusBarAlignment.RIGHT,
                priority: 200,
                tooltip: 'HL7 path at the cursor. Click to show or hide the Message Tree.',
                command: Hl7Commands.TOGGLE_TREE.id
            });
        } else {
            this.statusBar.removeElement(PATH_ID);
        }
    }

    protected readonly reported = new WeakMap<EditorMessage, EditorMessage['tree']>();

    protected updateProblems(message: EditorMessage): void {
        const { uri } = message.editor;
        const isOpen = this.editors.messages.some(({ editor }) => editor.uri.isEqual(uri));
        if (isOpen && this.reported.get(message) === message.tree) {
            return; // Only the selection changed.
        }
        this.reported.set(message, message.tree);
        this.problems.setMarkers(uri, PROBLEM_OWNER, !isOpen ? [] : getParserNotes(message.tree.document).map(({ range, text }) => ({
            range: {
                start: { line: range.start.line - 1, character: range.start.column - 1 },
                end: { line: range.end.line - 1, character: range.end.column - 1 }
            },
            severity: DiagnosticSeverity.Warning,
            source: PROBLEM_OWNER,
            message: text
        })));
    }
}
