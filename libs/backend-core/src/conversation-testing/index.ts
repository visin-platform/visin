/**
 * Who may read a conversation, as cases. chat-service and assistant-service each hold their own copy of the rule
 * (they are separate services on purpose), and each runs these against its copy, so a change to one that the other
 * does not follow fails a test instead of leaking a conversation. A change to the rule changes this table first.
 *
 * Test data only, behind its own entry point (`@visin/backend-core/conversation-testing`).
 */

/** The person asking in every case. */
export const CALLER = 'alice';

export interface CaseParticipant {
  userId: string;
  state: 'active' | 'invited' | 'left' | 'blocked';
  joinedAt?: Date | null;
  joinedSeq?: number;
}

export interface CaseConversation {
  kind: 'direct' | 'room' | 'group' | 'project' | 'assistant';
  createdBy?: string;
  groupId?: string;
  projectId?: string;
  participants: CaseParticipant[];
}

export interface AccessCase {
  name: string;
  conversation: CaseConversation;
  /** The groups the caller belongs to. */
  groups?: string[];
  /** Who owns the conversation's project now. */
  projectOwner?: { kind: 'user' | 'group'; id: string };
  write?: boolean;
  refused?: { error: 'NotFoundError' | 'ForbiddenError'; message: string };
}

const conversation = (kind: CaseConversation['kind'], extra: Partial<CaseConversation> = {}): CaseConversation => ({
  kind,
  participants: [],
  ...extra
});
const me = (state: CaseParticipant['state']): CaseParticipant => ({ userId: CALLER, state });
const bob = (state: CaseParticipant['state']): CaseParticipant => ({ userId: 'bob', state });

const gone = { error: 'NotFoundError', message: 'Conversation not found' } as const;
const closed = { error: 'ForbiddenError', message: 'This conversation is closed' } as const;
const moved = {
  error: 'NotFoundError',
  message: 'Project discussion is unavailable after an ownership change'
} as const;

const GROUP_CASES: AccessCase[] = [
  {
    name: "a group channel, to the group's member",
    conversation: conversation('group', { groupId: 'g1', createdBy: 'bob' }),
    groups: ['g1']
  },
  {
    name: 'a group channel, to an outsider',
    conversation: conversation('group', { groupId: 'g1', createdBy: 'bob' }),
    groups: ['g2'],
    refused: gone
  },
  {
    name: 'a group channel, to its creator who has left the group',
    conversation: conversation('group', { groupId: 'g1', createdBy: CALLER }),
    groups: [],
    refused: gone
  },
  { name: 'a personal channel, to its creator', conversation: conversation('group', { createdBy: CALLER }) },
  {
    name: 'a personal channel, to someone else',
    conversation: conversation('group', { createdBy: 'bob' }),
    refused: gone
  }
];

const project = (extra: Partial<CaseConversation>) => conversation('project', { projectId: 'p1', ...extra });
const PROJECT_CASES: AccessCase[] = [
  {
    name: "a group project's discussion",
    conversation: project({ groupId: 'g1', createdBy: 'bob' }),
    groups: ['g1'],
    projectOwner: { kind: 'group', id: 'g1' }
  },
  {
    name: "a personal project's discussion",
    conversation: project({ createdBy: CALLER }),
    projectOwner: { kind: 'user', id: CALLER }
  },
  {
    name: 'a project that moved to another group',
    conversation: project({ groupId: 'g1', createdBy: 'bob' }),
    groups: ['g1', 'g2'],
    projectOwner: { kind: 'group', id: 'g2' },
    refused: moved
  },
  {
    name: 'a group project that became personal',
    conversation: project({ groupId: 'g1', createdBy: 'bob' }),
    groups: ['g1'],
    projectOwner: { kind: 'user', id: 'bob' },
    refused: moved
  },
  {
    name: 'a personal project that changed owner',
    conversation: project({ createdBy: CALLER }),
    projectOwner: { kind: 'user', id: 'bob' },
    refused: moved
  },
  {
    name: 'a personal project that moved to a group',
    conversation: project({ createdBy: CALLER }),
    projectOwner: { kind: 'group', id: 'g1' },
    refused: moved
  }
];

const MEMBER_CASES: AccessCase[] = (['room', 'direct', 'assistant'] as const).flatMap((kind): AccessCase[] => [
  {
    name: `${kind}: a member reads`,
    conversation: conversation(kind, { participants: [me('active'), bob('active')] })
  },
  {
    name: `${kind}: a member writes`,
    conversation: conversation(kind, { participants: [me('active'), bob('active')] }),
    write: true
  },
  {
    name: `${kind}: an invited person reads`,
    conversation: conversation(kind, { participants: [me('invited'), bob('active')] })
  },
  {
    name: `${kind}: an invited person cannot write`,
    conversation: conversation(kind, { participants: [me('invited'), bob('active')] }),
    write: true,
    refused: { error: 'ForbiddenError', message: 'Accept the invitation first' }
  },
  {
    name: `${kind}: someone not in it`,
    conversation: conversation(kind, { participants: [bob('active')] }),
    refused: gone
  },
  {
    name: `${kind}: someone who left`,
    conversation: conversation(kind, { participants: [me('left')] }),
    refused: gone
  },
  {
    name: `${kind}: someone blocked`,
    conversation: conversation(kind, { participants: [me('blocked')] }),
    refused: gone
  }
]);

const DIRECT_CASES: AccessCase[] = [
  {
    name: 'a direct chat the other person left',
    conversation: conversation('direct', { participants: [me('active'), bob('left')] }),
    refused: closed
  },
  {
    name: 'a direct chat the other person blocked',
    conversation: conversation('direct', { participants: [me('active'), bob('blocked')] }),
    refused: closed
  },
  {
    name: 'a room someone else left',
    conversation: conversation('room', { participants: [me('active'), bob('left')] })
  }
];

export const CONVERSATION_ACCESS_CASES: AccessCase[] = [
  ...GROUP_CASES,
  ...PROJECT_CASES,
  ...MEMBER_CASES,
  ...DIRECT_CASES
];

const joined = (state: CaseParticipant['state'], joinedAt: Date | null): CaseParticipant => ({
  userId: CALLER,
  state,
  joinedAt,
  joinedSeq: 3
});

/** Which messages of a conversation the caller sees, as the query filter each service must produce. */
export const HISTORY_CASES: { name: string; conversation: CaseConversation; filter: object }[] = [
  {
    name: 'a room, from after the caller joined',
    conversation: conversation('room', { participants: [joined('active', new Date(0))] }),
    filter: { seq: { $gt: 3 } }
  },
  {
    name: 'a room, to someone only invited',
    conversation: conversation('room', { participants: [joined('invited', new Date(0))] }),
    filter: { seq: -1 }
  },
  {
    name: 'a room, to someone never recorded as joining',
    conversation: conversation('room', { participants: [joined('active', null)] }),
    filter: { seq: -1 }
  },
  { name: 'a room, to someone not in it', conversation: conversation('room'), filter: { seq: -1 } },
  {
    name: 'a direct chat, whole',
    conversation: conversation('direct', { participants: [joined('active', new Date(0))] }),
    filter: {}
  },
  { name: 'a group channel, whole', conversation: conversation('group', { groupId: 'g1' }), filter: {} }
];

/** The query that leaves out conversations that no longer exist for people. */
export const LIVE_CONVERSATION_FILTER = { deletedAt: null, $nor: [{ kind: 'assistant', bindingKey: null }] };

export interface CaseQuote {
  messageId: string;
  body: string;
  unsent?: boolean;
}

/** What a quote of a message shows: its words, unless that message has since been unsent. */
export const QUOTE_REDACTION_CASES: {
  name: string;
  quotes: (CaseQuote | null)[];
  /** Ids of quoted messages that have been unsent. */
  unsent: string[];
  expected: (CaseQuote | null)[];
}[] = [
  {
    name: 'keeps the words of a message still there',
    quotes: [{ messageId: 'm1', body: 'hello' }],
    unsent: [],
    expected: [{ messageId: 'm1', body: 'hello' }]
  },
  {
    name: 'hides the words of an unsent one, everywhere it is quoted',
    quotes: [
      { messageId: 'm1', body: 'secret' },
      null,
      { messageId: 'm2', body: 'fine' },
      { messageId: 'm1', body: 'secret' }
    ],
    unsent: ['m1'],
    expected: [
      { messageId: 'm1', body: 'Message unsent', unsent: true },
      null,
      { messageId: 'm2', body: 'fine' },
      { messageId: 'm1', body: 'Message unsent', unsent: true }
    ]
  },
  { name: 'does nothing where nothing is quoted', quotes: [null], unsent: [], expected: [null] }
];
