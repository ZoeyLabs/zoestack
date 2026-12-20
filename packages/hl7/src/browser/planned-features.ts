import type { PlannedFeature } from 'zoestack-core/lib/browser/planned-widget.js';

/** Tools that open as a tab. Remove a tool from here when it is built. */
export const PLANNED_TOOLS: PlannedFeature[] = [
    { id: 'validator', label: 'Validator', icon: 'checklist', description: 'Will check messages against HL7 rules and your own profiles, and list what is wrong.' },
    { id: 'mllp-client', label: 'MLLP Client', icon: 'send', description: 'Will send messages to a host and port over MLLP, and show the reply.' },
    { id: 'mllp-listener', label: 'MLLP Listener', icon: 'broadcast', description: 'Will receive messages over MLLP on a port you choose, and answer with an ACK.' },
    { id: 'compare', label: 'Message Compare', icon: 'diff', description: 'Will compare two messages field by field, not just as text.' },
    { id: 'transformer', label: 'Transformer', icon: 'arrow-swap', description: 'Will change messages with reusable mapping rules.' }
];

/** Views for the bottom panel. Problems is missing because Theia's own view already works. */
export const PLANNED_VIEWS: PlannedFeature[] = [
    { id: 'output', label: 'Output', icon: 'output', description: 'Will log what the HL7 tools do.' },
    { id: 'ack', label: 'ACK Response', icon: 'reply', description: 'Will show the reply to the last message you sent. Needs the MLLP Client.' },
    { id: 'traffic', label: 'Traffic', icon: 'pulse', description: 'Will show connections and messages as they come and go. Needs the MLLP Client or Listener.' },
    { id: 'history', label: 'History', icon: 'history', description: 'Will keep the messages you sent and received, to open or send again.' }
];
