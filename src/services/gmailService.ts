import { GoogleAuthProvider, signInWithPopup, onAuthStateChanged, User } from 'firebase/auth';
import { auth, googleProvider } from './firebase';

// Add Gmail scopes to googleProvider
googleProvider.addScope('https://mail.google.com/');
googleProvider.addScope('https://www.googleapis.com/auth/gmail.send');
googleProvider.addScope('https://www.googleapis.com/auth/gmail.readonly');
googleProvider.addScope('https://www.googleapis.com/auth/gmail.modify');

let isSigningIn = false;
let cachedAccessToken: string | null = null;

export interface GmailMessageItem {
  id: string;
  threadId: string;
  snippet?: string;
  subject?: string;
  from?: string;
  date?: string;
}

export const initGmailAuth = (
  onAuthSuccess?: (user: User, token: string) => void,
  onAuthFailure?: () => void
) => {
  return onAuthStateChanged(auth, async (user: User | null) => {
    if (user) {
      if (cachedAccessToken) {
        if (onAuthSuccess) onAuthSuccess(user, cachedAccessToken);
      } else if (!isSigningIn) {
        cachedAccessToken = null;
        if (onAuthFailure) onAuthFailure();
      }
    } else {
      cachedAccessToken = null;
      if (onAuthFailure) onAuthFailure();
    }
  });
};

export const gmailSignIn = async (): Promise<{ user: User; accessToken: string } | null> => {
  try {
    isSigningIn = true;
    const result = await signInWithPopup(auth, googleProvider);
    const credential = GoogleAuthProvider.credentialFromResult(result);
    if (!credential?.accessToken) {
      throw new Error('Failed to obtain Gmail access token from Firebase Auth');
    }
    cachedAccessToken = credential.accessToken;
    return { user: result.user, accessToken: cachedAccessToken };
  } catch (error: any) {
    console.error('Gmail Sign-in Error:', error);
    throw error;
  } finally {
    isSigningIn = false;
  }
};

export const getGmailAccessToken = async (): Promise<string | null> => {
  return cachedAccessToken;
};

export const gmailSignOut = async () => {
  await auth.signOut();
  cachedAccessToken = null;
};

// Gmail API Client helpers
export const fetchUserGmailMessages = async (accessToken: string, maxResults = 10): Promise<GmailMessageItem[]> => {
  try {
    const res = await fetch(`https://gmail.googleapis.com/gmail/v1/users/me/messages?maxResults=${maxResults}`, {
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    if (!res.ok) {
      throw new Error(`Gmail API error: ${res.statusText}`);
    }
    const data = await res.json();
    if (!data.messages) return [];

    const messagePromises = data.messages.slice(0, maxResults).map(async (msg: { id: string; threadId: string }) => {
      const detailRes = await fetch(`https://gmail.googleapis.com/gmail/v1/users/me/messages/${msg.id}?format=metadata&metadataHeaders=Subject&metadataHeaders=From&metadataHeaders=Date`, {
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      if (!detailRes.ok) return { id: msg.id, threadId: msg.threadId, subject: 'Mesaj (Özet)' };
      const detail = await detailRes.json();
      const headers = detail.payload?.headers || [];
      const subjectHeader = headers.find((h: any) => h.name.toLowerCase() === 'subject');
      const fromHeader = headers.find((h: any) => h.name.toLowerCase() === 'from');
      const dateHeader = headers.find((h: any) => h.name.toLowerCase() === 'date');

      return {
        id: msg.id,
        threadId: msg.threadId,
        snippet: detail.snippet || '',
        subject: subjectHeader?.value || 'Konu Yok',
        from: fromHeader?.value || 'Bilinmeyen Gönderen',
        date: dateHeader?.value ? new Date(dateHeader.value).toLocaleDateString('tr-TR') : ''
      };
    });

    return await Promise.all(messagePromises);
  } catch (err) {
    console.error('Failed to fetch Gmail messages:', err);
    throw err;
  }
};

export const sendGmailNotification = async (
  accessToken: string,
  to: string,
  subject: string,
  bodyText: string
): Promise<boolean> => {
  try {
    const fullBody = [
      bodyText,
      '',
      '--------------------------------------------------',
      'Bu bilgilendirme ve ticari elektronik ileti Karahan Bedel (karahanbedel@gmail.com - 05348266570) tarafından listco.work platformu adına gönderilmiştir.',
      'Ticari iletilerden dilediğiniz an çıkmak (ret hakkı) ve aboneliği sonlandırmak için şu adrese bildirim gönderebilirsiniz: karahanbedel@gmail.com'
    ].join('\r\n');

    const emailContent = [
      `To: ${to}`,
      `Subject: =?utf-8?B?${btoa(unescape(encodeURIComponent(subject)))}?=`,
      'MIME-Version: 1.0',
      'Content-Type: text/plain; charset=UTF-8',
      '',
      fullBody
    ].join('\r\n');

    const encodedEmail = btoa(unescape(encodeURIComponent(emailContent)))
      .replace(/\+/g, '-')
      .replace(/\//g, '_')
      .replace(/=+$/, '');

    const res = await fetch('https://gmail.googleapis.com/gmail/v1/users/me/messages/send', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ raw: encodedEmail })
    });

    if (!res.ok) {
      const errJson = await res.json();
      throw new Error(errJson.error?.message || 'Mail gönderilemedi.');
    }
    return true;
  } catch (err) {
    console.error('Failed to send Gmail:', err);
    throw err;
  }
};
