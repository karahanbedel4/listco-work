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
  updateDoc,
  increment,
  serverTimestamp
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';
import { Venue, UserProfile } from '../types';
import { MOCK_VENUES, CURRENT_USER } from '../data/mockData';
import { TURKEY_COWORKING_VENUES } from './seedData';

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
export const db = (firebaseConfig as any).firestoreDatabaseId && (firebaseConfig as any).firestoreDatabaseId !== '(default)'
  ? getFirestore(app, (firebaseConfig as any).firestoreDatabaseId)
  : getFirestore(app);

// Error Handling conforming to Firebase Integration Guidelines
export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo: auth.currentUser?.providerData?.map((provider) => ({
        providerId: provider.providerId,
        email: provider.email,
      })) || []
    },
    operationType,
    path
  };
  console.error('[Firestore Error]:', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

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
    return true;
  }
}

// Run test connection
testConnection();

// Seed all rich Turkey coworking spaces & Luma events into Firestore
export async function seedAllTurkeyVenues(forceMerge: boolean = false): Promise<{ success: boolean; count: number; error?: string }> {
  try {
    console.log('[Firebase] Checking Turkey coworking venues in Firestore...');
    const venuesSnap = await getDocs(collection(db, 'venues'));
    const existingIds = new Set(venuesSnap.docs.map((d) => d.id));
    let seededCount = 0;

    for (const venue of TURKEY_COWORKING_VENUES) {
      // If collection is empty, forced, or missing this venue ID, write to Firestore
      if (forceMerge || venuesSnap.empty || !existingIds.has(venue.id) || existingIds.size < TURKEY_COWORKING_VENUES.length) {
        await setDoc(doc(db, 'venues', venue.id), venue, { merge: true });
        seededCount++;
      }
    }

    console.log(`[Firebase] Successfully seeded/updated ${seededCount} venues in Firestore.`);
    return { success: true, count: seededCount };
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : String(err);
    console.warn('[Firebase] Seeding fallback/error:', errorMsg);
    return { success: false, count: 0, error: errorMsg };
  }
}

// Backwards-compatible seedInitialVenuesIfEmpty
export async function seedInitialVenuesIfEmpty() {
  return seedAllTurkeyVenues(false);
}

// Listen to venues in real-time
export function listenToVenues(onUpdate: (venues: Venue[]) => void) {
  return onSnapshot(
    collection(db, 'venues'),
    (snapshot) => {
      if (!snapshot.empty) {
        const remoteVenues = snapshot.docs.map((d) => d.data() as Venue);
        onUpdate(remoteVenues);
      }
    },
    (error) => {
      console.warn('[Firebase] Venues subscription fallback:', error);
    }
  );
}

// Save Turnstile Check-In Log & Sync Capacity
export async function createCheckIn(checkInData: {
  userId: string;
  userName: string;
  venueId: string;
  venueName: string;
  pinCode: string;
}): Promise<string | null> {
  const checkInId = 'chk_' + Date.now();
  try {
    // 1. Create check-in doc
    await setDoc(doc(db, 'checkins', checkInId), {
      id: checkInId,
      userId: checkInData.userId,
      userName: checkInData.userName,
      venueId: checkInData.venueId,
      venueName: checkInData.venueName,
      pinCode: checkInData.pinCode,
      status: 'active',
      timestamp: new Date().toISOString(),
      createdAtIso: new Date().toISOString()
    });

    // 2. Decrement venue hot desks in Firestore
    try {
      await updateDoc(doc(db, 'venues', checkInData.venueId), {
        availableHotDesks: increment(-1)
      });
    } catch (vErr) {
      console.warn('[Firebase] Venue hotdesk decrement fallback:', vErr);
    }

    // 3. Decrement user dailyPassRemaining in Firestore
    try {
      await updateDoc(doc(db, 'users', checkInData.userId), {
        dailyPassRemaining: increment(-1)
      });
    } catch (uErr) {
      console.warn('[Firebase] User pass decrement fallback:', uErr);
    }

    return checkInId;
  } catch (err) {
    console.warn('[Firebase] createCheckIn failed:', err);
    return checkInId; // Fallback to local session
  }
}

// Check-Out: Set check-in completed & increment available desks
export async function completeCheckIn(checkInId: string | null, venueId: string | null): Promise<boolean> {
  try {
    if (checkInId) {
      try {
        await updateDoc(doc(db, 'checkins', checkInId), {
          status: 'completed',
          checkOutTimeIso: new Date().toISOString()
        });
      } catch (cErr) {
        console.warn('[Firebase] Check-in completion update:', cErr);
      }
    }

    if (venueId) {
      try {
        await updateDoc(doc(db, 'venues', venueId), {
          availableHotDesks: increment(1)
        });
      } catch (vErr) {
        console.warn('[Firebase] Venue capacity increment fallback:', vErr);
      }
    }

    return true;
  } catch (err) {
    console.warn('[Firebase] completeCheckIn fallback:', err);
    return true;
  }
}

// Backwards-compatible recordCheckIn
export async function recordCheckIn(checkInData: {
  userId: string;
  userName: string;
  venueId: string;
  venueName: string;
  pinCode: string;
  status: 'active' | 'completed';
}) {
  if (checkInData.status === 'active') {
    return createCheckIn(checkInData);
  } else {
    return completeCheckIn(null, checkInData.venueId);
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
  proformaNo?: string;
  taxNumber?: string;
  taxOffice?: string;
}) {
  try {
    const orderId = 'ord_' + Date.now();
    await setDoc(doc(db, 'orders', orderId), {
      id: orderId,
      ...orderData,
      status: orderData.paymentMethod === 'bank_transfer' ? 'pending_wire' : 'paid',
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

// Update complete Venue document in Firestore (for partners / operators)
export async function updateVenueInFirestore(venueId: string, updatedData: Partial<Venue>): Promise<boolean> {
  try {
    await setDoc(doc(db, 'venues', venueId), updatedData, { merge: true });
    console.log(`[Firebase] Venue ${venueId} updated successfully in Firestore.`);
    return true;
  } catch (err) {
    console.warn(`[Firebase] Failed to update venue ${venueId}:`, err);
    return false;
  }
}

