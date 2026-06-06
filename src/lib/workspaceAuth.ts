import { GoogleAuthProvider, signInWithPopup } from 'firebase/auth';
import { auth } from './firebase';

let cachedAccessToken: string | null = null;

export function setCachedAccessToken(token: string | null) {
  cachedAccessToken = token;
}

export function getCachedAccessToken(): string | null {
  return cachedAccessToken;
}

// Clear token on signout
auth.onAuthStateChanged((user) => {
  if (!user) {
    cachedAccessToken = null;
  }
});

// Gmail.send is the specific scope requested by the user and confirmed
export const GMAIL_SCOPE = 'https://www.googleapis.com/auth/gmail.send';

export async function googleSignInWithGmail(): Promise<{ credential?: any; user?: any } | null> {
  const provider = new GoogleAuthProvider();
  provider.addScope(GMAIL_SCOPE);
  provider.setCustomParameters({ prompt: 'select_account' });
  
  try {
    const result = await signInWithPopup(auth, provider);
    const credential = GoogleAuthProvider.credentialFromResult(result);
    if (credential?.accessToken) {
      setCachedAccessToken(credential.accessToken);
      return { credential, user: result.user };
    }
  } catch (error: any) {
    if (error?.code === 'auth/popup-closed-by-user' || error?.message?.includes('popup-closed-by-user')) {
      console.warn('Workspace Google Sign-In: Popup was closed by user.');
    } else {
      console.error('Workspace Google Sign-In Error:', error);
    }
    throw error;
  }
  return null;
}
