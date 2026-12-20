import { Emitter } from '@theia/core/lib/common';
import URI from '@theia/core/lib/common/uri';
import { inject, injectable, postConstruct } from '@theia/core/shared/inversify';
import { FileSearchService } from '@theia/file-search/lib/common/file-search-service';
import { FileService } from '@theia/filesystem/lib/browser/file-service';
import { WorkspaceService } from '@theia/workspace/lib/browser';
import { HL7_FILE_EXTENSION } from './hl7-language.js';

const REFRESH_DELAY = 500;

/** The HL7 files in the open folder. */
@injectable()
export class WorkspaceMessages {

    /** More than this is easier to find in the Explorer. */
    static readonly LIMIT = 200;

    @inject(WorkspaceService)
    protected readonly workspace!: WorkspaceService;

    @inject(FileSearchService)
    protected readonly search!: FileSearchService;

    @inject(FileService)
    protected readonly fileService!: FileService;

    files: URI[] = [];

    protected readonly onDidChangeEmitter = new Emitter<void>();
    readonly onDidChange = this.onDidChangeEmitter.event;
    protected pendingRefresh: number | undefined;
    protected lastSearch = 0;

    @postConstruct()
    protected init(): void {
        this.workspace.onWorkspaceChanged(() => this.refresh());
        this.fileService.onDidFilesChange(event => {
            // A deleted folder may have had messages in it.
            if (event.gotDeleted() || event.getAdded().some(({ resource }) => isMessage(resource))) {
                window.clearTimeout(this.pendingRefresh);
                this.pendingRefresh = window.setTimeout(() => this.refresh(), REFRESH_DELAY);
            }
        });
        this.refresh();
    }

    get hasFolder(): boolean {
        return this.workspace.opened;
    }


    protected async refresh(): Promise<void> {
        const search = ++this.lastSearch;
        const rootUris = (await this.workspace.roots).map(({ resource }) => resource.toString());
        const found = rootUris.length === 0 ? [] : await this.search.find('', {
            rootUris,
            includePatterns: [`**/*${HL7_FILE_EXTENSION}`, `**/*${HL7_FILE_EXTENSION.toUpperCase()}`],
            limit: WorkspaceMessages.LIMIT
        });
        if (search === this.lastSearch) {
            this.files = found.sort().map(uri => new URI(uri));
            this.onDidChangeEmitter.fire();
        }
    }
}

function isMessage(uri: URI): boolean {
    return uri.path.ext.toLowerCase() === HL7_FILE_EXTENSION;
}
