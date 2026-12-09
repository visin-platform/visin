/**
 * The collections more than one service reads. Each has one owner, which keeps
 * the schema and its rules; everyone else reaches it here, so the collection
 * names and field names are written down once. Reads are of the live
 * connection, so call these when querying, not at import.
 */
import mongoose, { type Types } from 'mongoose';

/** An account. auth-service owns it (`models/User.ts`); assistant-service also writes its bots' identities. */
export interface SharedUserDoc {
  _id: Types.ObjectId;
  email: string;
  /** Absent on accounts older than bots: they are human. */
  kind?: 'human' | 'assistant';
  /** Absent means active. */
  status?: 'active' | 'suspended' | 'deleted';
  roles?: string[];
  tokenVersion?: number;
  lastActiveAt?: Date;
  /** API keys and OAuth tokens issued at or before this are dead. */
  credentialsRevokedAt?: Date;
  signupMethod?: string;
  firstName?: string;
  lastName?: string;
  handle?: string;
  bio?: string;
  picture?: string;
  links?: string[];
  profilePublic?: boolean;
  showActivity?: boolean;
  /** The chat assistant this bot account is the public face of. */
  assistantId?: string;
  assistantPaused?: boolean;
  managerIds?: string[];
  createdAt?: Date;
  updatedAt?: Date;
}

/** A group. group-service owns it (`models/Group.ts`). */
export interface SharedGroupDoc {
  _id: Types.ObjectId;
  name: string;
  members: { userId: string; email?: string; role: 'owner' | 'admin' | 'member'; joinedAt?: Date }[];
  deletedAt?: Date | null;
}

/** A chat assistant. assistant-service owns it (`models/Assistant.ts`). */
export interface SharedAssistantDoc {
  _id: Types.ObjectId;
  profileUserId?: string;
  createdBy: string;
  managerIds: string[];
  platformDefault?: boolean;
  deletedAt?: Date | null;
}

export const usersCollection = () => mongoose.connection.collection<SharedUserDoc>('users');
export const groupsCollection = () => mongoose.connection.collection<SharedGroupDoc>('groups');
export const assistantsCollection = () => mongoose.connection.collection<SharedAssistantDoc>('chatassistants');
