const LINE_ENDING = /\r\n|\r|\n/g;

/**
 * Remembers the line endings of a file, so they can be put back when it is saved.
 * The editor only knows LF and CRLF: it converts the CR endings that HL7 uses as soon as it opens a file.
 */
export class LineEndings {

    private readonly lines: string[];
    private readonly endings: string[];

    /** The line ending that the editor picks for this file. */
    private readonly editorEnding: string;

    constructor(original: string, editorEnding?: string) {
        this.lines = original.split(LINE_ENDING);
        this.endings = original.match(LINE_ENDING) ?? [];
        const withCarriageReturn = this.endings.filter(ending => ending !== '\n').length;
        this.editorEnding = editorEnding ?? (withCarriageReturn > this.endings.length / 2 ? '\r\n' : '\n');
    }

    /** The most common line ending, which new lines get. Undefined if the file has a single line. */
    get main(): string | undefined {
        const count = (ending: string) => this.endings.filter(candidate => candidate === ending).length;
        return ['\r', '\r\n', '\n'].filter(ending => this.endings.includes(ending)).sort((a, b) => count(b) - count(a))[0];
    }

    /** Whether the editor would change this file's line endings. */
    get needsRestoring(): boolean {
        return this.endings.some(ending => ending !== this.editorEnding);
    }

    /** Whether the user picked another line ending in the editor, which then wins over the original. */
    isOverriddenBy(editorEnding: string): boolean {
        return editorEnding !== this.editorEnding;
    }

    /** Puts the original line endings back into text that comes from the editor. */
    restore(text: string): string {
        const usedEnding = text.match(/\r\n|\n/)?.[0];
        if (!usedEnding || !this.needsRestoring || this.isOverriddenBy(usedEnding)) {
            return text;
        }
        const lines = text.split(LINE_ENDING);
        const added = lines.length - this.lines.length;
        const shortest = Math.min(lines.length, this.lines.length);
        let unchangedStart = 0;
        while (unchangedStart < shortest && lines[unchangedStart] === this.lines[unchangedStart]) {
            unchangedStart++;
        }
        let unchangedEnd = 0;
        while (unchangedEnd < shortest - unchangedStart && lines[lines.length - 1 - unchangedEnd] === this.lines[this.lines.length - 1 - unchangedEnd]) {
            unchangedEnd++;
        }
        const main = this.main!;
        return lines.map((line, index) => {
            if (index === lines.length - 1) {
                return line;
            }
            if (added === 0 || index < unchangedStart) {
                return line + (this.endings[index] ?? main);
            }
            return line + (index >= lines.length - unchangedEnd ? this.endings[index - added] ?? main : main);
        }).join('');
    }

    /** The line endings after saving `written`. The open editor keeps the ending it had. */
    afterSaving(written: string): LineEndings {
        return new LineEndings(written, this.editorEnding);
    }
}
