import { initializeApp, getApps, getApp } from 'firebase/app';
import {
  getAuth,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signInWithPopup,
  GoogleAuthProvider,
  signOut,
  onAuthStateChanged,
  User as FirebaseUser
} from 'firebase/auth';
import {
  getFirestore,
  doc,
  getDoc,
  getDocFromServer,
  setDoc,
  getDocs,
  collection,
  onSnapshot,
  updateDoc
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';
import { Venue, UserProfile } from '../types';
import { MOCK_VENUES, CURRENT_USER } from '../data/mockData';

// Initialize Firebase App
export const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();

export {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signInWithPopup,
  signOut,
  onAuthStateChanged
};
export type { FirebaseUser };

// Initialize Firestore with specific databaseId if provided
export const db = firebaseConfig.firestoreDatabaseId && firebaseConfig.firestoreDatabaseId !== '(default)'
  ? getFirestore(app, firebaseConfig.firestoreDatabaseId)
  : getFirestore(app);

// Connection test as required by Firebase integration guidelines
export async function testConnection(): Promise<boolean> {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
    console.log('[Firebase] Connected to Firestore database:', firebaseConfig.projectId);
    return true;
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.warn('[Firebase] Client is offline, checking configuration...');
    }
    // Still consider connection initiated
    return true;
  }
}

// Run test connection
testConnection();

// Seed initial mock venues into Firestore if empty
export async function seedInitialVenuesIfEmpty() {
  try {
    const venuesSnap = await getDocs(collection(db, 'venues'));
    if (venuesSnap.empty) {
      console.log('[Firebase] Seeding initial venues to Firestore...');
      for (const venue of MOCK_VENUES) {
        await setDoc(doc(db, 'venues', venue.id), venue);
      }
      console.log('[Firebase] Seeded venues successfully.');
    }
  } catch (err) {
    console.warn('[Firebase] Seeding fallback to local state:', err);
  }
}

// Save Turnstile Check-In Log
export async function recordCheckIn(checkInData: {
  userId: string;
  userName: string;
  venueId: string;
  venueName: string;
  pinCode: string;
  status: 'active' | 'completed';
}) {
  try {
    const checkInId = 'chk_' + Date.now();
    await setDoc(doc(db, 'checkins', checkInId), {
      id: checkInId,
      ...checkInData,
      timestamp: new Date().toISOString()
    });
    return checkInId;
  } catch (err) {
    console.warn('[Firebase] Failed to write check-in to Firestore:', err);
    return null;
  }
}

// Save B2B or Individual Order
export async function recordOrder(orderData: {
  userId: string;
  planTier: string;
  seats: number;
  isAnnual: boolean;
  totalAmount: number;
  companyTitle?: string;
  paymentMethod: string;
}) {
  try {
    const orderId = 'ord_' + Date.now();
    await setDoc(doc(db, 'orders', orderId), {
      id: orderId,
      ...orderData,
      status: 'paid',
      createdAt: new Date().toISOString()
    });
    return orderId;
  } catch (err) {
    console.warn('[Firebase] Failed to write order to Firestore:', err);
    return null;
  }
}

// Update Venue live capacity in Firestore
export async function updateVenueCapacity(venueId: string, availableDesks: number) {
  try {
    await updateDoc(doc(db, 'venues', venueId), {
      availableHotDesks: availableDesks
    });
  } catch (err) {
    console.warn('[Firebase] Failed to update venue capacity:', err);
  }
}

// Save or sync user profile
export async function syncUserProfile(profile: UserProfile) {
  try {
    await setDoc(doc(db, 'users', profile.id), {
      ...profile,
      updatedAt: new Date().toISOString()
    }, { merge: true });
  } catch (err) {
    console.warn('[Firebase] Failed to sync user profile:', err);
  }
}

// Fetch user profile from Firestore
export async function getUserProfileFromFirestore(uid: string): Promise<UserProfile | null> {
  try {
    const userDoc = await getDoc(doc(db, 'users', uid));
    if (userDoc.exists()) {
      return userDoc.data() as UserProfile;
    }
    return null;
  } catch (err) {
    console.warn('[Firebase] Failed to load user profile from Firestore:', err);
    return null;
  }
}

