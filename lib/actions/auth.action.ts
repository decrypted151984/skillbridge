'use server';

import { auth, db } from "@/firebase/admin";
import { cookies } from "next/headers";


const ONE_WEEK_S = 60 * 60 * 24 * 7;     // 7 days in seconds (cookie maxAge)
const ONE_WEEK_MS = ONE_WEEK_S * 1000;   // 7 days in milliseconds (Firebase session)

export async function signUp(params: SignUpParams) {
  const { uid, name, email } = params;

  try {
    const userRecord = await db.collection('users').doc(uid).get();
    if (userRecord.exists) {
      return {
        success: false,
        message: 'User already exists. Please sign in instead.',
      };
    }

    await db.collection('users').doc(uid).set({ name, email });

    return {
      success: true,
      message: 'Account created successfully. Please sign in to continue.',
    };
  } catch (e: any) {
    console.error('Error creating a user', e);
    return {
      success: false,
      message: 'An error occurred while creating the user.',
    };
  }
}

export async function signIn(params: SignInParams) {
  const { idToken } = params;

  try {
    // verify the token on the server and enforce email verification here too
    const decoded = await auth.verifyIdToken(idToken);
    if (!decoded.email_verified) {
      return {
        success: false,
        message: 'Please verify your email before signing in.',
      };
    }

    await setSessionCookie(idToken);
    return { success: true };
  } catch (e: any) {
    console.log(e);
    return {
      success: false,
      message: 'Failed to log into an account.',
    };
  }
}

export async function setSessionCookie(idToken: string) {
  const cookieStore = await cookies();

  const sessionCookie = await auth.createSessionCookie(idToken, {
    expiresIn: ONE_WEEK_MS,
  });

  cookieStore.set('session', sessionCookie, {
    maxAge: ONE_WEEK_S,
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    sameSite: 'strict',
  });
}

export async function signOut() {
  const cookieStore = await cookies();
  cookieStore.delete('session');
}

export async function getCurrentUser(): Promise<User | null> {
  const cookieStore = await cookies();
  const sessionCookie = cookieStore.get('session')?.value;
  if (!sessionCookie) return null;

  try {
    const decodedClaims = await auth.verifySessionCookie(sessionCookie, true);

    const userRecord = await db
      .collection('users')
      .doc(decodedClaims.uid)
      .get();
    if (!userRecord.exists) return null;

    return {
      ...userRecord.data(),
      id: userRecord.id,
    } as User;
  } catch (e) {
    console.log(e);
    return null;
  }
}

export async function isAuthenticated() {
  const user = await getCurrentUser();
  return !!user;
}

export async function getInterviewsByUserId(userId: string): Promise<Interview[] | null> {
  const interviews = await db
    .collection('interviews')
    .where('userId', '==', userId)
    .orderBy('createdAt', 'desc')
    .get();

  return interviews.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
  })) as Interview[];
}

export async function getLatestInterviews(
  params: GetLatestInterviewsParams
): Promise<Interview[] | null> {
  const { userId, limit = 20 } = params;

  const interviews = await db
    .collection('interviews')
    .where('finalized', '==', true)
    .where('userId', '!=', userId)
    .orderBy('createdAt', 'desc')
    .limit(limit)
    .get();

  return interviews.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
  })) as Interview[];
}