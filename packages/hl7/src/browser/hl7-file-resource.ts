import { Resource, ResourceReadOptions, ResourceResolver } from '@theia/core/lib/common/resource';
import URI from '@theia/core/lib/common/uri';
import { inject, injectable } from '@theia/core/shared/inversify';
import { FileResourceResolver } from '@theia/filesystem/lib/browser/file-resource';
import { HL7_FILE_EXTENSION } from './hl7-language.js';
import { LineEndings } from './line-endings.js';

/**
 * A file that keeps its line endings when saved. Everything else is passed on to Theia's own file resource.
 * It leaves out streaming and partial saves, because both skip the step that restores the line endings.
 */
export class Hl7FileResource implements Resource {

    lineEndings = new LineEndings('');

    constructor(private readonly file: Resource, private readonly onDispose: () => void) { }

    get uri(): URI { return this.file.uri; }
    get version(): Resource['version'] { return this.file.version; }
    get encoding(): Resource['encoding'] { return this.file.encoding; }
    get readOnly(): Resource['readOnly'] { return this.file.readOnly; }
    get initiallyDirty(): Resource['initiallyDirty'] { return this.file.initiallyDirty; }
    get autosaveable(): Resource['autosaveable'] { return this.file.autosaveable; }
    get onDidChangeReadOnly(): Resource['onDidChangeReadOnly'] { return this.file.onDidChangeReadOnly; }
    get onDidChangeContents(): Resource['onDidChangeContents'] { return this.file.onDidChangeContents; }

    async readContents(options?: ResourceReadOptions): Promise<string> {
        const content = await this.file.readContents(options);
        this.lineEndings = new LineEndings(content);
        return content;
    }

    /** Missing when the file is read-only, which is how Theia tells the two apart. */
    get saveContents(): Resource['saveContents'] {
        if (!this.file.saveContents) {
            return undefined;
        }
        return async (content, options) => {
            const restored = this.lineEndings.restore(content);
            await this.file.saveContents!(restored, options);
            this.lineEndings = this.lineEndings.afterSaving(restored);
        };
    }

    async guessEncoding(): Promise<string | undefined> {
        return this.file.guessEncoding?.();
    }

    dispose(): void {
        this.onDispose();
        this.file.dispose();
    }
}

@injectable()
export class Hl7FileResourceResolver implements ResourceResolver {

    /** Before Theia's file resolver, which uses -10. */
    readonly priority = -5;

    @inject(FileResourceResolver)
    protected readonly files!: FileResourceResolver;

    protected readonly openFiles = new Map<string, Hl7FileResource>();

    async resolve(uri: URI): Promise<Resource> {
        if (uri.scheme !== 'file' || uri.path.ext.toLowerCase() !== HL7_FILE_EXTENSION) {
            throw new Error(`Not an HL7 file: ${uri}`);
        }
        const key = uri.toString();
        const resource: Hl7FileResource = new Hl7FileResource(await this.files.resolve(uri), () => {
            if (this.openFiles.get(key) === resource) {
                this.openFiles.delete(key);
            }
        });
        this.openFiles.set(key, resource);
        return resource;
    }

    getLineEndings(uri: string): LineEndings | undefined {
        return this.openFiles.get(uri)?.lineEndings;
    }
}
