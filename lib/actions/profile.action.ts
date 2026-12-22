'use server';

import { auth, db } from "@/firebase/admin";
import { getCurrentUser } from "@/lib/actions/auth.action";
import { cookies } from "next/headers";
import { isValidAvatar } from "@/lib/avatars";

// deletes every doc in a collection that belongs to this user (in batches)
async function deleteByUserId(collection: string, userId: string) {
  while (true) {
    const snapshot = await db
      .collection(collection)
      .where('userId', '==', userId)
      .limit(400)
      .get();
    if (snapshot.empty) break;

    const batch = db.batch();
    snapshot.docs.forEach((doc) => batch.delete(doc.ref));
    await batch.commit();
  }
}

export async function updateProfileName(name: string) {
  const user = await getCurrentUser();
  if (!user) return { success: false, message: 'You must be signed in.' };

  const trimmed = name.trim();
  if (trimmed.length < 3 || trimmed.length > 50) {
    return { success: false, message: 'Name must be between 3 and 50 characters.' };
  }

  try {
    await db.collection('users').doc(user.id).update({ name: trimmed });
    await auth.updateUser(user.id, { displayName: trimmed });
    return { success: true, message: 'Profile updated.' };
  } catch (e) {
    console.error('Error updating profile', e);
    return { success: false, message: 'Could not update your profile.' };
  }
}

export async function getProfileStats(userId: string) {
  const [interviewsSnap, feedbackSnap] = await Promise.all([
    db.collection('interviews').where('userId', '==', userId).get(),
    db.collection('feedback').where('userId', '==', userId).get(),
  ]);

  const scores = feedbackSnap.docs
    .map((d) => d.data().totalScore)
    .filter((s): s is number => typeof s === 'number');

  return {
    interviewsCreated: interviewsSnap.size,
    interviewsCompleted: scores.length,
    averageScore: scores.length
      ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length)
      : null,
    bestScore: scores.length ? Math.max(...scores) : null,
  };
}

export async function deleteAccount(idToken: string) {
  const user = await getCurrentUser();
  if (!user) return { success: false, message: 'You must be signed in.' };

  try {
    // the token must belong to this user and be from a fresh sign-in (last 5 min)
    const decoded = await auth.verifyIdToken(idToken);
    const freshLogin = Date.now() / 1000 - decoded.auth_time < 300;
    if (decoded.uid !== user.id || !freshLogin) {
      return { success: false, message: 'Please confirm your password again.' };
    }

    await deleteByUserId('feedback', user.id);
    await deleteByUserId('interviews', user.id);
    await db.collection('users').doc(user.id).delete();
    await auth.deleteUser(user.id);

    const cookieStore = await cookies();
    cookieStore.delete('session');

    return { success: true };
  } catch (e) {
    console.error('Error deleting account', e);
    return { success: false, message: 'Could not delete your account.' };
  }
}
export async function updateAvatar(avatarId: string) {
  const user = await getCurrentUser();
  if (!user) return { success: false, message: 'You must be signed in.' };

  if (!isValidAvatar(avatarId)) {
    return { success: false, message: 'Invalid avatar.' };
  }

  try {
    await db.collection('users').doc(user.id).update({ avatar: avatarId });
    return { success: true, message: 'Avatar updated.' };
  } catch (e) {
    console.error('Error updating avatar', e);
    return { success: false, message: 'Could not update your avatar.' };
  }
}