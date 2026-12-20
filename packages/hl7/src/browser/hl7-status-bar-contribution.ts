import { StatusBar, StatusBarAlignment } from '@theia/core/lib/browser';
import { inject, injectable } from '@theia/core/shared/inversify';
import { EditorCommands } from '@theia/editor/lib/browser';
import * as monaco from '@theia/monaco-editor-core';
import { EDITOR_STATUS_EOL, MonacoStatusBarContribution } from '@theia/monaco/lib/browser/monaco-status-bar-contribution';
import { Hl7FileResourceResolver } from './hl7-file-resource.js';

const NAMES: Record<string, string> = { '\r': 'CR', '\n': 'LF', '\r\n': 'CRLF' };

/** Shows the line endings that an HL7 file really has, instead of the ones the editor uses in memory. */
@injectable()
export class Hl7StatusBarContribution extends MonacoStatusBarContribution {

    @inject(Hl7FileResourceResolver)
    protected readonly files!: Hl7FileResourceResolver;

    protected override setLineEndingWidget(statusBar: StatusBar, model: monaco.editor.ITextModel): void {
        const endings = this.files.getLineEndings(model.uri.toString());
        if (!endings?.needsRestoring || endings.isOverriddenBy(model.getEOL())) {
            super.setLineEndingWidget(statusBar, model);
            return;
        }
        statusBar.setElement(EDITOR_STATUS_EOL, {
            text: NAMES[endings.main!],
            alignment: StatusBarAlignment.RIGHT,
            priority: 11,
            command: EditorCommands.CONFIG_EOL.id,
            tooltip: 'Line endings in the file. They are kept when you save.'
        });
    }
}
