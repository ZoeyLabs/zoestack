import { FrontendApplicationContribution } from '@theia/core/lib/browser';
import { PreferenceSchemaService } from '@theia/core/lib/common/preferences';
import { inject, injectable } from '@theia/core/shared/inversify';
import * as monaco from '@theia/monaco-editor-core';
import { DelimiterState, INITIAL_STATE, tokenizeLine, TokenType } from 'zoestack-hl7-parser';

export const HL7_LANGUAGE_ID = 'hl7';
export const HL7_FILE_EXTENSION = '.hl7';

/** Common scope names, so that every theme has some color for them. The ZoeStack themes color them individually. */
const SCOPES: Record<TokenType, string> = {
    segment: 'entity.name.tag.hl7',
    field: 'punctuation.separator.field.hl7',
    encoding: 'punctuation.separator.encoding.hl7',
    component: 'keyword.operator.component.hl7',
    repetition: 'keyword.operator.repetition.hl7',
    subcomponent: 'keyword.operator.subcomponent.hl7',
    escape: 'constant.character.escape.hl7',
    value: ''
};

/** What the editor remembers from one line to the next: the delimiters in force. */
class LineState implements monaco.languages.IState {

    constructor(readonly delimiters: DelimiterState) { }

    clone(): LineState {
        return this;
    }

    equals(other: monaco.languages.IState): boolean {
        return other instanceof LineState
            && (other.delimiters === this.delimiters || JSON.stringify(other.delimiters) === JSON.stringify(this.delimiters));
    }
}

/** Teaches the editor about .hl7 files: their colors, and wrapping long segments by default. */
@injectable()
export class Hl7LanguageContribution implements FrontendApplicationContribution {

    @inject(PreferenceSchemaService)
    protected readonly preferences!: PreferenceSchemaService;

    initialize(): void {
        monaco.languages.register({ id: HL7_LANGUAGE_ID, aliases: ['HL7 v2'], extensions: [HL7_FILE_EXTENSION] });
        monaco.languages.setTokensProvider(HL7_LANGUAGE_ID, {
            getInitialState: () => new LineState(INITIAL_STATE),
            tokenize: (line, state) => {
                const result = tokenizeLine(line, (state as LineState).delimiters);
                return {
                    tokens: result.tokens.map(({ start, type }) => ({ startIndex: start, scopes: SCOPES[type] })),
                    endState: new LineState(result.state)
                };
            }
        });
        this.preferences.registerOverrideIdentifier(HL7_LANGUAGE_ID);
        this.preferences.registerOverride('editor.wordWrap', HL7_LANGUAGE_ID, 'on');
        // It would compete with the highlight that marks the selected field.
        this.preferences.registerOverride('editor.occurrencesHighlight', HL7_LANGUAGE_ID, 'off');
    }
}
