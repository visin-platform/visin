import { Avatar } from '../models/Avatar';
import { User } from '../models/User';

/** An account's uploaded picture: the bytes live in `Avatar`, and the account carries the address and when it changed. */

/** Stores the picture and points the account at it. `false` when there is no such account. */
export async function savePicture(
  userId: string,
  picture: { contentType: string; data: Buffer; url: string; at: Date }
): Promise<boolean> {
  await Avatar.findOneAndUpdate(
    { userId },
    { $set: { contentType: picture.contentType, data: picture.data, updatedAt: picture.at } },
    { upsert: true }
  );
  const user = await User.findByIdAndUpdate(userId, { $set: { picture: picture.url, avatarUpdatedAt: picture.at } });
  return Boolean(user);
}

export async function removePicture(userId: string): Promise<void> {
  await Avatar.deleteOne({ userId });
  await User.updateOne({ _id: userId }, { $unset: { picture: '', avatarUpdatedAt: '' } });
}

/** The picture anyone may see: only of an account whose page is public and that uploaded one. */
export async function findPublicPicture(userId: string) {
  const user = await User.findById(userId).select('profilePublic avatarUpdatedAt');
  if (!user || user.profilePublic !== true || !user.avatarUpdatedAt) return null;
  return Avatar.findOne({ userId });
}
