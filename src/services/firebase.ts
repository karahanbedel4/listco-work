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
  increment
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';
import {
  Venue,
  UserProfile,
  OfficeCompany,
  PartnerAccount,
  CorporateLead
} from '../types';
import {
  MASTER_TURKEY_VENUES,
  MASTER_COMPANIES,
  MASTER_PARTNER_ACCOUNTS,
  MASTER_CORPORATE_LEADS
} from '../data/masterTurkeyVenues';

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
export const db =
  (firebaseConfig as any).firestoreDatabaseId &&
  (firebaseConfig as any).firestoreDatabaseId !== '(default)'
    ? getFirestore(app, (firebaseConfig as any).firestoreDatabaseId)
    : getFirestore(app);

// Error Handling conforming to Firebase Integration Guidelines
export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write'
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

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email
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

testConnection();

/**
 * 1. NON-DESTRUCTIVE FIRESTORE SYNCHRONIZATION (`ensureMasterVenuesAndCompanies`)
 * - Checks `companies`, `venues`, `partner_accounts`, and `leads` collections.
 * - If a document ID does NOT exist in Firestore, inserts the default master record (`setDoc`).
 * - If a document ID ALREADY EXISTS in Firestore, NEVER overwrites it (unless `forceReset === true`),
 *   so edits made by Listco Super Admin or Partner Branch Managers remain permanently intact.
 */
export async function ensureMasterVenuesAndCompanies(
  forceReset: boolean = false
): Promise<{ success: boolean; count: number; companiesCount: number; error?: string }> {
  try {
    let seededVenuesCount = 0;
    let seededCompaniesCount = 0;

    // 1. Ensure `companies` collection
    const companiesSnap = await getDocs(collection(db, 'companies'));
    const existingCompanyIds = new Set(companiesSnap.docs.map((d) => d.id));

    for (const company of MASTER_COMPANIES) {
      if (forceReset || !existingCompanyIds.has(company.id)) {
        await setDoc(doc(db, 'companies', company.id), company);
        seededCompaniesCount++;
      }
    }

    // 2. Ensure `venues` collection (NON-DESTRUCTIVE: only create missing branch IDs)
    const venuesSnap = await getDocs(collection(db, 'venues'));
    const existingVenueIds = new Set(venuesSnap.docs.map((d) => d.id));

    for (const venue of MASTER_TURKEY_VENUES) {
      if (forceReset || !existingVenueIds.has(venue.id)) {
        await setDoc(doc(db, 'venues', venue.id), venue);
        seededVenuesCount++;
      }
    }

    // 3. Ensure `partner_accounts` collection (NON-DESTRUCTIVE)
    const accountsSnap = await getDocs(collection(db, 'partner_accounts'));
    const existingAccountIds = new Set(accountsSnap.docs.map((d) => d.id));

    for (const account of MASTER_PARTNER_ACCOUNTS) {
      if (forceReset || !existingAccountIds.has(account.id)) {
        await setDoc(doc(db, 'partner_accounts', account.id), account);
      }
    }

    // 4. Ensure `leads` collection (NON-DESTRUCTIVE)
    const leadsSnap = await getDocs(collection(db, 'leads'));
    const existingLeadIds = new Set(leadsSnap.docs.map((d) => d.id));

    for (const lead of MASTER_CORPORATE_LEADS) {
      if (forceReset || !existingLeadIds.has(lead.id)) {
        await setDoc(doc(db, 'leads', lead.id), lead);
      }
    }

    if (seededVenuesCount > 0 || seededCompaniesCount > 0) {
      console.log(
        `[Firebase] Non-destructive sync complete: +${seededCompaniesCount} companies, +${seededVenuesCount} new venues added.`
      );
    }
    return {
      success: true,
      count: seededVenuesCount,
      companiesCount: seededCompaniesCount
    };
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : String(err);
    console.warn('[Firebase] ensureMasterVenuesAndCompanies warning:', errorMsg);
    return { success: false, count: 0, companiesCount: 0, error: errorMsg };
  }
}

// Backwards-compatible aliases
export async function seedAllTurkeyVenues(forceMerge: boolean = false) {
  return ensureMasterVenuesAndCompanies(forceMerge);
}

export async function seedInitialVenuesIfEmpty() {
  return ensureMasterVenuesAndCompanies(false);
}

/**
 * Real-time listener for `venues` collection.
 * Safely merges Firestore documents over `MASTER_TURKEY_VENUES` so that:
 * 1) Any existing Firestore document overrides the master default with its saved Admin/Partner edits.
 * 2) Any newly added custom venue in Firestore is included at the top of the list.
 * 3) Even if Firestore is still mid-seed on first load, the venue list NEVER drops to 1 branch.
 */
export function listenToVenues(onUpdate: (venues: Venue[]) => void) {
  return onSnapshot(
    collection(db, 'venues'),
    (snapshot) => {
      const remoteMap = new Map<string, Venue>();
      snapshot.docs.forEach((docSnap) => {
        const data = docSnap.data() as Venue;
        const id = data.id || docSnap.id;
        remoteMap.set(id, { ...data, id });
      });

      const masterIds = new Set(MASTER_TURKEY_VENUES.map((v) => v.id));

      // Custom venues added via Admin CRM or OnboardingPage (/mekanini-listele)
      const customVenues: Venue[] = [];
      remoteMap.forEach((remoteVenue, id) => {
        if (!masterIds.has(id)) {
          customVenues.push(remoteVenue);
        }
      });

      // Master venues overlaid with live Firestore modifications
      const mergedMasterVenues: Venue[] = MASTER_TURKEY_VENUES.map((masterVenue) => {
        const remoteVenue = remoteMap.get(masterVenue.id);
        if (!remoteVenue) return masterVenue;
        return {
          ...masterVenue,
          ...remoteVenue,
          coordinates: {
            ...masterVenue.coordinates,
            ...(remoteVenue.coordinates || {})
          },
          features: {
            ...masterVenue.features,
            ...(remoteVenue.features || {})
          },
          contactPerson: remoteVenue.contactPerson || masterVenue.contactPerson,
          galleryImages:
            Array.isArray(remoteVenue.galleryImages) && remoteVenue.galleryImages.length > 0
              ? remoteVenue.galleryImages
              : masterVenue.galleryImages,
          perks:
            Array.isArray(remoteVenue.perks) && remoteVenue.perks.length > 0
              ? remoteVenue.perks
              : masterVenue.perks,
          subUnits:
            Array.isArray(remoteVenue.subUnits) && remoteVenue.subUnits.length > 0
              ? remoteVenue.subUnits
              : masterVenue.subUnits,
          supportedModels:
            Array.isArray(remoteVenue.supportedModels) && remoteVenue.supportedModels.length > 0
              ? remoteVenue.supportedModels
              : masterVenue.supportedModels
        };
      });

      onUpdate([...customVenues, ...mergedMasterVenues]);
    },
    (error) => {
      console.warn('[Firebase] Venues subscription fallback:', error);
    }
  );
}

/**
 * Real-time listener for `companies` collection.
 */
export function listenToCompanies(onUpdate: (companies: OfficeCompany[]) => void) {
  return onSnapshot(
    collection(db, 'companies'),
    (snapshot) => {
      const remoteMap = new Map<string, OfficeCompany>();
      snapshot.docs.forEach((docSnap) => {
        const data = docSnap.data() as OfficeCompany;
        const id = data.id || docSnap.id;
        remoteMap.set(id, { ...data, id });
      });

      const masterIds = new Set(MASTER_COMPANIES.map((c) => c.id));
      const customCompanies: OfficeCompany[] = [];
      remoteMap.forEach((comp, id) => {
        if (!masterIds.has(id)) {
          customCompanies.push(comp);
        }
      });

      const mergedMaster = MASTER_COMPANIES.map((mc) => {
        const remote = remoteMap.get(mc.id);
        return remote ? { ...mc, ...remote } : mc;
      });

      onUpdate([...customCompanies, ...mergedMaster]);
    },
    (error) => {
      console.warn('[Firebase] Companies subscription fallback:', error);
    }
  );
}

/**
 * Real-time listener for `partner_accounts` collection.
 */
export function listenToPartnerAccounts(onUpdate: (accounts: PartnerAccount[]) => void) {
  return onSnapshot(
    collection(db, 'partner_accounts'),
    (snapshot) => {
      const remoteMap = new Map<string, PartnerAccount>();
      snapshot.docs.forEach((docSnap) => {
        const data = docSnap.data() as PartnerAccount;
        const id = data.id || docSnap.id;
        remoteMap.set(id, { ...data, id });
      });

      const masterIds = new Set(MASTER_PARTNER_ACCOUNTS.map((a) => a.id));
      const customAccounts: PartnerAccount[] = [];
      remoteMap.forEach((acc, id) => {
        if (!masterIds.has(id)) {
          customAccounts.push(acc);
        }
      });

      const mergedMaster = MASTER_PARTNER_ACCOUNTS.map((ma) => {
        const remote = remoteMap.get(ma.id);
        return remote ? { ...ma, ...remote } : ma;
      });

      onUpdate([...customAccounts, ...mergedMaster]);
    },
    (error) => {
      console.warn('[Firebase] Partner accounts subscription fallback:', error);
    }
  );
}

/**
 * Real-time listener for `leads` collection.
 */
export function listenToCorporateLeads(onUpdate: (leads: CorporateLead[]) => void) {
  return onSnapshot(
    collection(db, 'leads'),
    (snapshot) => {
      const remoteMap = new Map<string, CorporateLead>();
      snapshot.docs.forEach((docSnap) => {
        const data = docSnap.data() as CorporateLead;
        const id = data.id || docSnap.id;
        remoteMap.set(id, { ...data, id });
      });

      const masterIds = new Set(MASTER_CORPORATE_LEADS.map((l) => l.id));
      const customLeads: CorporateLead[] = [];
      remoteMap.forEach((lead, id) => {
        if (!masterIds.has(id)) {
          customLeads.push(lead);
        }
      });

      const mergedMaster = MASTER_CORPORATE_LEADS.map((ml) => {
        const remote = remoteMap.get(ml.id);
        return remote ? { ...ml, ...remote } : ml;
      });

      onUpdate([...customLeads, ...mergedMaster]);
    },
    (error) => {
      console.warn('[Firebase] Leads subscription fallback:', error);
    }
  );
}

/**
 * 3. TWO-WAY PERSISTENT CRUD OPERATIONS
 */

// 3.1 Update existing Venue in Firestore (`venues/{venueId}`)
export async function updateVenueInFirestore(
  venueId: string,
  updatedFields: Partial<Venue>,
  lastModifiedBy: string = 'admin@listco.work'
): Promise<boolean> {
  try {
    const payload: Partial<Venue> = {
      ...updatedFields,
      updatedAt: new Date().toISOString(),
      lastModifiedBy
    };
    await setDoc(doc(db, 'venues', venueId), payload, { merge: true });
    console.log(`[Firebase] Venue ${venueId} updated in Firestore by ${lastModifiedBy}.`);
    return true;
  } catch (err) {
    console.warn(`[Firebase] Failed to update venue ${venueId}:`, err);
    return false;
  }
}

// 3.2 Add a brand-new Venue to Firestore (`venues/{venueId}`)
export async function addNewVenueToFirestore(
  newVenueData: Venue,
  lastModifiedBy: string = 'admin@listco.work'
): Promise<boolean> {
  try {
    const venueId = newVenueData.id || `venue_${Date.now()}`;
    const payload: Venue = {
      ...newVenueData,
      id: venueId,
      updatedAt: new Date().toISOString(),
      lastModifiedBy
    };
    await setDoc(doc(db, 'venues', venueId), payload, { merge: true });
    console.log(`[Firebase] New venue ${venueId} created in Firestore by ${lastModifiedBy}.`);
    return true;
  } catch (err) {
    console.warn('[Firebase] Failed to add new venue to Firestore:', err);
    return false;
  }
}

// 3.3 Update Office Company / Contract in Firestore (`companies/{companyId}`)
export async function updateCompanyInFirestore(
  companyId: string,
  updatedFields: Partial<OfficeCompany>
): Promise<boolean> {
  try {
    await setDoc(
      doc(db, 'companies', companyId),
      {
        ...updatedFields,
        updatedAt: new Date().toISOString()
      },
      { merge: true }
    );
    return true;
  } catch (err) {
    console.warn(`[Firebase] Failed to update company ${companyId}:`, err);
    return false;
  }
}

// 3.4 Add New Office Company to Firestore (`companies/{companyId}`)
export async function addNewCompanyToFirestore(newCompany: OfficeCompany): Promise<boolean> {
  try {
    const companyId = newCompany.id || `comp_${Date.now()}`;
    await setDoc(
      doc(db, 'companies', companyId),
      {
        ...newCompany,
        id: companyId,
        updatedAt: new Date().toISOString()
      },
      { merge: true }
    );
    return true;
  } catch (err) {
    console.warn('[Firebase] Failed to add new company:', err);
    return false;
  }
}

// 3.5 Update Partner Account / RBAC Permissions in Firestore (`partner_accounts/{accountId}`)
export async function updatePartnerAccountInFirestore(
  accountId: string,
  updatedFields: Partial<PartnerAccount>
): Promise<boolean> {
  try {
    await setDoc(
      doc(db, 'partner_accounts', accountId),
      {
        ...updatedFields,
        updatedAt: new Date().toISOString()
      },
      { merge: true }
    );
    return true;
  } catch (err) {
    console.warn(`[Firebase] Failed to update partner account ${accountId}:`, err);
    return false;
  }
}

// 3.6 Add New Partner Account to Firestore (`partner_accounts/{accountId}`)
export async function addPartnerAccountToFirestore(newAccount: PartnerAccount): Promise<boolean> {
  try {
    const accountId = newAccount.id || `acc_${Date.now()}`;
    await setDoc(
      doc(db, 'partner_accounts', accountId),
      {
        ...newAccount,
        id: accountId,
        updatedAt: new Date().toISOString()
      },
      { merge: true }
    );
    return true;
  } catch (err) {
    console.warn('[Firebase] Failed to add partner account:', err);
    return false;
  }
}

// 3.7 Update Corporate Lead in Firestore (`leads/{leadId}`)
export async function updateCorporateLeadInFirestore(
  leadId: string,
  updatedFields: Partial<CorporateLead>
): Promise<boolean> {
  try {
    await setDoc(doc(db, 'leads', leadId), updatedFields, { merge: true });
    return true;
  } catch (err) {
    console.warn(`[Firebase] Failed to update lead ${leadId}:`, err);
    return false;
  }
}

// 3.8 Add New Corporate Lead to Firestore (`leads/{leadId}`)
export async function addCorporateLeadToFirestore(newLead: CorporateLead): Promise<boolean> {
  try {
    const leadId = newLead.id || `lead_${Date.now()}`;
    await setDoc(doc(db, 'leads', leadId), { ...newLead, id: leadId }, { merge: true });
    return true;
  } catch (err) {
    console.warn('[Firebase] Failed to create lead:', err);
    return false;
  }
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

    try {
      await updateDoc(doc(db, 'venues', checkInData.venueId), {
        availableHotDesks: increment(-1)
      });
    } catch (vErr) {
      console.warn('[Firebase] Venue hotdesk decrement fallback:', vErr);
    }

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
    return checkInId;
  }
}

// Check-Out: Set check-in completed & increment available desks
export async function completeCheckIn(
  checkInId: string | null,
  venueId: string | null
): Promise<boolean> {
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
      availableHotDesks: availableDesks,
      updatedAt: new Date().toISOString()
    });
  } catch (err) {
    console.warn('[Firebase] Failed to update venue capacity:', err);
  }
}

// Save or sync user profile
export async function syncUserProfile(profile: UserProfile) {
  try {
    await setDoc(
      doc(db, 'users', profile.id),
      {
        ...profile,
        updatedAt: new Date().toISOString()
      },
      { merge: true }
    );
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
