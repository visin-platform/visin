import { User, type IUser } from '../models/User';
import { escapeRegex } from '../utils/escapeRegex';
import { hashPassword } from './passwordService';

/** The queries behind signing up and signing in. What to do with the answers is the controller's. */

export interface NewPasswordAccount {
  email: string;
  password: string;
  firstName?: string;
  lastName?: string;
}

export const emailInUse = async (email: string): Promise<boolean> => Boolean(await User.findOne({ email }));

/** A self-registered account with a password, signed in as of now. Roles come from groups, not from here. */
export async function createPasswordAccount({ email, password, firstName, lastName }: NewPasswordAccount) {
  return User.create({
    email,
    firstName,
    lastName,
    signupMethod: 'password',
    passwordHash: await hashPassword(password),
    roles: [],
    lastLoginAt: new Date()
  });
}

/** The person (never an assistant) behind an email, with the password hash, which is `select: false`. */
export const findForPasswordLogin = (email: string) =>
  User.findOne({ email: email.toLowerCase(), kind: { $ne: 'assistant' } }).select('+passwordHash');

export const markSignedIn = (userId: IUser['_id']) =>
  User.updateOne({ _id: userId }, { $set: { lastLoginAt: new Date() } });

/** What Google tells us about the person, as far as the account keeps it. */
export interface GoogleProfile {
  picture?: string;
  given_name?: string;
  family_name?: string;
}

/**
 * Records a Google sign-in: the time, and the picture Google last showed for this account (the one place it is kept,
 * for the avatar on what the account owns).
 */
export function recordGoogleSignIn(user: IUser, google: GoogleProfile) {
  return User.updateOne(
    { _id: user._id },
    {
      $set: {
        lastLoginAt: new Date(),
        // A picture the person uploaded is theirs, and Google's never replaces it.
        ...(google.picture && !user.avatarUpdatedAt ? { picture: google.picture } : {}),
        // Accounts Google signed up before names were kept have none, and so could not be found by name to be
        // added to a group. Google's fills only a missing name, never one the person set.
        ...(google.given_name && !user.firstName ? { firstName: google.given_name } : {}),
        ...(google.family_name && !user.lastName ? { lastName: google.family_name } : {})
      }
    }
  );
}

/** A name with a word starting with `word`: "berg" finds "van der Berg", "jose" finds "Maria-Jose". */
const nameWord = (word: string): RegExp => new RegExp(`(^|[\\s-])${escapeRegex(word)}`, 'i');

/**
 * Accounts for group-service's "Add member" search: one word finds an email with it anywhere before the "@" (never a
 * whole domain), or a first or last name with a word starting with it; several words find the names that have them all.
 */
export function searchAccounts(q: string, limit: number) {
  const words = q.split(/\s+/);
  const inName = (word: string) => ({ $or: [{ firstName: nameWord(word) }, { lastName: nameWord(word) }] });
  const filter =
    words.length === 1
      ? { $or: [{ email: new RegExp(`^[^@]*${escapeRegex(q)}`, 'i') }, ...inName(q).$or] }
      : { $and: words.map(inName) };
  return User.find({ $and: [filter, { kind: { $ne: 'assistant' } }] })
    .select('email firstName lastName')
    .sort({ email: 1 })
    .limit(limit);
}

/** Bumps the token version, which refuses every token issued so far. `null` when there is no such account. */
export const bumpTokenVersion = (email: string) =>
  User.findOneAndUpdate({ email: email.toLowerCase() }, { $inc: { tokenVersion: 1 } }, { returnDocument: 'after' });

export const newestAccounts = (limit: number) => User.find().sort({ createdAt: -1 }).limit(limit);
