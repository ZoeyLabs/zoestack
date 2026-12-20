import type { Command } from '@theia/core/lib/common';

const category = 'HL7';

export const Hl7Commands = {
    /** The Welcome screen of zoestack-core runs this one too, by its ID. */
    OPEN: { id: 'zoestack.hl7.open', category, label: 'Open HL7 Workbench' },
    NEW_MESSAGE: { id: 'zoestack.hl7.newMessage', category, label: 'New Message' },
    PARSE: { id: 'zoestack.hl7.parse', category, label: 'Parse Message' },
    TOGGLE_TREE: { id: 'zoestack.hl7.messageTree.toggle', category, label: 'Toggle Message Tree' },
    TOGGLE_INSPECTOR: { id: 'zoestack.hl7.inspector.toggle', category, label: 'Toggle Field Inspector' }
} satisfies Record<string, Command>;
