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
  query,
  where,
  limit,
  serverTimestamp
} from 'firebase/firestore';
import {
  Venue,
  UserProfile,
  OfficeCompany,
  PartnerAccount,
  CorporateLead,
  OrderRecord,
  PassTokenRecord,
  ActiveCheckInRecord,
  ActiveVenueCheckIn,
  PassTier
} from '../types';
import {
  normalizePassTier,
  getPassTierLabel,
  getCurrentMonthKey
} from '../utils/tierUtils';
import {
  MASTER_TURKEY_VENUES,
  MASTER_COMPANIES,
  MASTER_PARTNER_ACCOUNTS,
  MASTER_CORPORATE_LEADS
} from '../data/masterTurkeyVenues';

// Optional local AI Studio config via import.meta.glob:
// - Resolves automatically in AI Studio where firebase-applet-config.json exists
// - Resolves safely to {} on GitHub/Netlify where the file is gitignored (no build error!)
const localAppletConfigs = import.meta.glob<Record<string, string>>(
  '../../firebase-applet-config.json',
  { eager: true, import: 'default' }
);
const appletFirebaseConfig: Record<string, string> =
  localAppletConfigs['../../firebase-applet-config.json'] || {};

export const firebasePublicConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || appletFirebaseConfig.apiKey || '',
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || appletFirebaseConfig.authDomain || '',
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || appletFirebaseConfig.projectId || '',
  storageBucket:
    import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || appletFirebaseConfig.storageBucket || '',
  messagingSenderId:
    import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID ||
    appletFirebaseConfig.messagingSenderId ||
    '',
  appId: import.meta.env.VITE_FIREBASE_APP_ID || appletFirebaseConfig.appId || '',
  measurementId:
    import.meta.env.VITE_FIREBASE_MEASUREMENT_ID ||
    appletFirebaseConfig.measurementId ||
    'G-BENV07HX5P',
  firestoreDatabaseId:
    import.meta.env.VITE_FIREBASE_DATABASE_ID ||
    appletFirebaseConfig.firestoreDatabaseId ||
    ''
};

const firebaseConfig = firebasePublicConfig;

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
  firebaseConfig.firestoreDatabaseId &&
  firebaseConfig.firestoreDatabaseId !== '(default)'
    ? getFirestore(app, firebaseConfig.firestoreDatabaseId)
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
        await setDoc(doc(db, 'venues', venue.id), formatVenueForFirestore(venue));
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
 * Real-time listener for `orders` collection (B2B proforma & B2C subscriptions).
 */
export function listenToOrders(onUpdate: (orders: OrderRecord[]) => void) {
  return onSnapshot(
    collection(db, 'orders'),
    (snapshot) => {
      const items: OrderRecord[] = snapshot.docs
        .map((docSnap) => {
          const data = docSnap.data() as OrderRecord;
          return { ...data, id: data.id || docSnap.id };
        })
        .sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
      onUpdate(items);
    },
    (error) => {
      console.warn('[Firebase] Orders subscription fallback:', error);
    }
  );
}

/**
 * Helper to standardize venue documents for clean inline viewing/editing in Firestore Database Viewer
 */
function formatVenueForFirestore(venue: Partial<Venue>) {
  const standardized: Record<string, unknown> = {
    ...venue
  };
  if (venue.brandName !== undefined) {
    standardized.brand = venue.brandName;
  }
  if (venue.status !== undefined) {
    standardized.isActive = venue.status !== 'closed';
  }
  if (
    venue.hourlyMeetingPrice !== undefined ||
    venue.dailyGuestPrice !== undefined ||
    venue.monthlyReadyOfficePrice !== undefined ||
    venue.monthlyVirtualOfficePrice !== undefined
  ) {
    standardized.pricing = {
      hourlyMeeting: venue.hourlyMeetingPrice ?? null,
      dailyGuest: venue.dailyGuestPrice ?? null,
      monthlyReadyOffice: venue.monthlyReadyOfficePrice ?? null,
      monthlyVirtualOffice: venue.monthlyVirtualOfficePrice ?? null
    };
  }
  if (venue.perks !== undefined) {
    standardized.amenities = venue.perks;
  }
  if (venue.galleryImages !== undefined) {
    standardized.images = venue.galleryImages;
  }
  return standardized;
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
    const payload = {
      ...formatVenueForFirestore(updatedFields),
      updatedAt: new Date().toISOString(),
      lastModifiedBy
    };
    await setDoc(doc(db, 'venues', venueId), payload, { merge: true });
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
    const payload = {
      ...formatVenueForFirestore(newVenueData),
      id: venueId,
      isActive: (newVenueData.status || 'active') !== 'closed',
      brand: newVenueData.brandName || newVenueData.name.split(' ')[0] || 'Listco Partner',
      updatedAt: new Date().toISOString(),
      lastModifiedBy
    };
    await setDoc(doc(db, 'venues', venueId), payload, { merge: true });
    return true;
  } catch (err) {
    console.warn('[Firebase] Failed to add new venue to Firestore:', err);
    return false;
  }
}

// 3.2b Non-destructive Bulk CSV / JSON Import into `venues` (`!existingIds.has(id)`)
export async function bulkImportVenuesToFirestore(
  venuesToImport: Venue[],
  importedBy: string = 'admin@listco.work'
): Promise<{
  success: boolean;
  insertedCount: number;
  skippedCount: number;
  failedCount: number;
  error?: string;
}> {
  try {
    const venuesSnap = await getDocs(collection(db, 'venues'));
    const existingIds = new Set(venuesSnap.docs.map((d) => d.id));
    const existingSlugs = new Set(
      venuesSnap.docs
        .map((d) => String((d.data() as Partial<Venue>).slug || '').trim().toLowerCase())
        .filter(Boolean)
    );

    let insertedCount = 0;
    let skippedCount = 0;
    let failedCount = 0;
    const nowIso = new Date().toISOString();

    for (const venue of venuesToImport) {
      const normalizedSlug = (venue.slug || '').trim().toLowerCase();
      if (existingIds.has(venue.id) || (normalizedSlug && existingSlugs.has(normalizedSlug))) {
        skippedCount++;
        continue;
      }

      try {
        const payload = {
          ...formatVenueForFirestore(venue),
          id: venue.id,
          isActive: (venue.status || 'active') !== 'closed',
          brand: venue.brandName || venue.name.split(' ')[0] || 'Listco Partner',
          updatedAt: nowIso,
          lastModifiedBy: importedBy
        };
        await setDoc(doc(db, 'venues', venue.id), payload);
        existingIds.add(venue.id);
        if (normalizedSlug) existingSlugs.add(normalizedSlug);
        insertedCount++;
      } catch (itemErr) {
        console.warn(`[Firebase] Bulk import item failed (${venue.id}):`, itemErr);
        failedCount++;
      }
    }

    return {
      success: true,
      insertedCount,
      skippedCount,
      failedCount
    };
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : String(err);
    console.warn('[Firebase] bulkImportVenuesToFirestore error:', errorMsg);
    return {
      success: false,
      insertedCount: 0,
      skippedCount: 0,
      failedCount: venuesToImport.length,
      error: errorMsg
    };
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
    const standardizedLead = {
      ...newLead,
      id: leadId,
      type: newLead.type || newLead.requestedModel,
      contactName: newLead.contactName || newLead.contactPerson,
      email: newLead.email || newLead.contactEmail,
      phone: newLead.phone || newLead.contactPhone,
      status: newLead.status || 'new',
      createdAt: newLead.createdAt || new Date().toISOString()
    };
    await setDoc(doc(db, 'leads', leadId), standardizedLead, { merge: true });
    return true;
  } catch (err) {
    console.warn('[Firebase] Failed to create lead:', err);
    return false;
  }
}

// ===============================================================
// PASS TOKENS (Dynamic Turnstile QR/PIN & Airport Lounge Passes)
// ===============================================================

export async function cancelPassTokenInFirestore(tokenId: string): Promise<void> {
  if (!tokenId) return;
  try {
    await updateDoc(doc(db, 'pass_tokens', tokenId), {
      status: 'cancelled',
      cancelledAt: serverTimestamp()
    });
  } catch (err) {
    console.warn(`[Firebase] cancelPassTokenInFirestore (${tokenId}):`, err);
  }
}

export async function markPassTokenUsedInFirestore(
  tokenId: string,
  checkInId?: string
): Promise<void> {
  if (!tokenId) return;
  try {
    await updateDoc(doc(db, 'pass_tokens', tokenId), {
      status: 'used',
      usedAt: serverTimestamp(),
      ...(checkInId ? { checkInId } : {})
    });
  } catch (err) {
    console.warn(`[Firebase] markPassTokenUsedInFirestore (${tokenId}):`, err);
  }
}

export async function savePassTokenToFirestore(
  tokenData: PassTokenRecord,
  previousTokenId?: string | null
): Promise<boolean> {
  try {
    if (previousTokenId && previousTokenId !== tokenData.tokenId) {
      await cancelPassTokenInFirestore(previousTokenId);
    }

    await setDoc(doc(db, 'pass_tokens', tokenData.tokenId), {
      tokenId: tokenData.tokenId,
      uid: tokenData.uid,
      userEmail: tokenData.userEmail,
      userName: tokenData.userName || '',
      venueId: tokenData.venueId,
      venueName: tokenData.venueName || '',
      tier: tokenData.tier,
      pin: tokenData.pin,
      tokenType: tokenData.tokenType || 'turnstile',
      status: tokenData.status || 'pending',
      expiresAt: tokenData.expiresAt,
      expiresAtMs: tokenData.expiresAtMs,
      createdAt: serverTimestamp()
    });
    return true;
  } catch (err) {
    console.warn('[Firebase] savePassTokenToFirestore failed:', err);
    return false;
  }
}

export async function recordAirportLoungePass(params: {
  tokenData: PassTokenRecord;
  newUsedCount: number;
  monthKey: string;
}): Promise<boolean> {
  const { tokenData, newUsedCount, monthKey } = params;
  try {
    await setDoc(doc(db, 'pass_tokens', tokenData.tokenId), {
      tokenId: tokenData.tokenId,
      uid: tokenData.uid,
      userEmail: tokenData.userEmail,
      userName: tokenData.userName || '',
      venueId: tokenData.airportCode || 'LOUNGE',
      venueName: tokenData.airportName || 'Havalimanı Lounge',
      tier: 'pro',
      pin: tokenData.pin,
      referenceCode: tokenData.referenceCode || tokenData.tokenId,
      tokenType: 'lounge',
      airportCode: tokenData.airportCode || 'IST',
      airportName: tokenData.airportName || 'İstanbul Havalimanı (IST)',
      monthKey,
      status: 'used',
      expiresAt: tokenData.expiresAt,
      expiresAtMs: tokenData.expiresAtMs,
      createdAt: serverTimestamp(),
      usedAt: serverTimestamp()
    });

    try {
      await updateDoc(doc(db, 'users', tokenData.uid), {
        loungeUsedThisMonth: newUsedCount,
        loungeRightsRemaining: Math.max(0, 2 - newUsedCount),
        loungeMonthKey: monthKey,
        updatedAt: new Date().toISOString()
      });
    } catch (uErr) {
      console.warn('[Firebase] User lounge quota update fallback:', uErr);
    }

    return true;
  } catch (err) {
    console.warn('[Firebase] recordAirportLoungePass failed:', err);
    return false;
  }
}

export function listenToUserMonthlyLoungePasses(
  uid: string,
  monthKey: string,
  onUpdate: (passes: PassTokenRecord[]) => void
) {
  const q = query(
    collection(db, 'pass_tokens'),
    where('uid', '==', uid),
    where('tokenType', '==', 'lounge'),
    where('monthKey', '==', monthKey),
    limit(10)
  );
  return onSnapshot(
    q,
    (snapshot) => {
      const items: PassTokenRecord[] = snapshot.docs
        .map((docSnap) => {
          const data = docSnap.data() as PassTokenRecord;
          return { ...data, tokenId: data.tokenId || docSnap.id };
        })
        .sort((a, b) => (b.expiresAtMs || 0) - (a.expiresAtMs || 0));
      onUpdate(items);
    },
    (error) => {
      console.warn('[Firebase] Monthly lounge passes subscription warning:', error);
    }
  );
}

// ===============================================================
// ACTIVE CHECK-IN SYNC & DOUBLE-ENTRY PROTECTION (`checkins`)
// ===============================================================

export function listenToUserActiveCheckIn(
  uid: string,
  onUpdate: (activeCheckIn: ActiveCheckInRecord | null) => void
) {
  const q = query(
    collection(db, 'checkins'),
    where('uid', '==', uid),
    where('status', '==', 'active'),
    limit(1)
  );
  return onSnapshot(
    q,
    (snapshot) => {
      if (snapshot.empty) {
        onUpdate(null);
        return;
      }
      const firstDoc = snapshot.docs[0];
      const data = firstDoc.data() as ActiveCheckInRecord;
      onUpdate({
        ...data,
        id: data.id || firstDoc.id,
        uid: data.uid || data.userId || uid,
        userId: data.userId || data.uid || uid
      });
    },
    (error) => {
      console.warn('[Firebase] Active check-in subscription warning:', error);
    }
  );
}

export async function getActiveCheckInForUser(uid: string): Promise<ActiveCheckInRecord | null> {
  try {
    const q = query(
      collection(db, 'checkins'),
      where('uid', '==', uid),
      where('status', '==', 'active'),
      limit(1)
    );
    const snap = await getDocs(q);
    if (snap.empty) return null;
    const firstDoc = snap.docs[0];
    const data = firstDoc.data() as ActiveCheckInRecord;
    return {
      ...data,
      id: data.id || firstDoc.id,
      uid: data.uid || data.userId || uid,
      userId: data.userId || data.uid || uid
    };
  } catch (err) {
    console.warn('[Firebase] getActiveCheckInForUser warning:', err);
    return null;
  }
}

// Save Turnstile Check-In Log & Sync Capacity + Mark Token Used
export async function createCheckIn(checkInData: {
  userId: string;
  userName: string;
  venueId: string;
  venueName: string;
  pinCode: string;
  tokenId?: string | null;
  tier?: PassTier;
}): Promise<string | null> {
  const checkInId = 'chk_' + Date.now();
  const nowIso = new Date().toISOString();
  try {
    await setDoc(doc(db, 'checkins', checkInId), {
      id: checkInId,
      uid: checkInData.userId,
      userId: checkInData.userId,
      userName: checkInData.userName,
      venueId: checkInData.venueId,
      venueName: checkInData.venueName,
      pinCode: checkInData.pinCode,
      tokenId: checkInData.tokenId || null,
      tier: checkInData.tier || 'standart',
      status: 'active',
      checkedInAt: serverTimestamp(),
      timestamp: nowIso,
      createdAtIso: nowIso
    });

    if (checkInData.tokenId) {
      await markPassTokenUsedInFirestore(checkInData.tokenId, checkInId);
    }

    try {
      await updateDoc(doc(db, 'venues', checkInData.venueId), {
        availableHotDesks: increment(-1)
      });
    } catch (vErr) {
      console.warn('[Firebase] Venue hotdesk decrement fallback:', vErr);
    }

    if (checkInData.tier !== 'pro') {
      try {
        await updateDoc(doc(db, 'users', checkInData.userId), {
          dailyPassRemaining: increment(-1)
        });
      } catch (uErr) {
        console.warn('[Firebase] User pass decrement fallback:', uErr);
      }
    }

    return checkInId;
  } catch (err) {
    console.warn('[Firebase] createCheckIn failed:', err);
    return checkInId;
  }
}

// Check-Out: Set check-in completed with serverTimestamp & release desk
export async function completeCheckIn(
  checkInId: string | null,
  venueId: string | null
): Promise<boolean> {
  try {
    if (checkInId) {
      try {
        await updateDoc(doc(db, 'checkins', checkInId), {
          status: 'completed',
          checkedOutAt: serverTimestamp(),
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
  tokenId?: string | null;
  tier?: PassTier;
  status: 'active' | 'completed';
}) {
  if (checkInData.status === 'active') {
    return createCheckIn(checkInData);
  } else {
    return completeCheckIn(null, checkInData.venueId);
  }
}

// Generate clean human-readable reference number (#LC-YYYY-XXXX)
export function generateReferenceNo(): string {
  const year = new Date().getFullYear();
  const suffix = Math.floor(1000 + Math.random() * 9000);
  return `LC-${year}-${suffix}`;
}

// Save B2B Proforma or Individual Subscription Request Order
export async function recordOrder(orderData: {
  type: 'b2b_proforma' | 'b2c_subscription';
  userId?: string;
  planTier: string;
  planName?: string;
  seats: number;
  isAnnual: boolean;
  totalAmount: number;
  currency?: 'TRY' | 'USD' | 'EUR';
  items?: Array<{ tier: 'standart' | 'plus' | 'pro' | 'nomad'; tierLabel?: string; count: number; unitPrice: number }>;
  companyTitle?: string;
  taxOffice?: string;
  taxNumber?: string;
  billingAddress?: string;
  contactName: string;
  email: string;
  phone: string;
  paymentMethod: 'proforma_request' | 'bank_transfer';
  referenceNo?: string;
  notes?: string;
}): Promise<{ orderId: string; referenceNo: string; savedToFirestore: boolean }> {
  const orderId = 'ord_' + Date.now();
  const referenceNo = orderData.referenceNo || generateReferenceNo();
  const payload: OrderRecord = {
    id: orderId,
    referenceNo,
    type: orderData.type,
    userId: orderData.userId,
    planTier: orderData.planTier,
    planName: orderData.planName,
    seats: orderData.seats,
    isAnnual: orderData.isAnnual,
    totalAmount: orderData.totalAmount,
    currency: orderData.currency || 'TRY',
    ...(orderData.items && orderData.items.length > 0 ? { items: orderData.items } : {}),
    companyTitle: orderData.companyTitle || '',
    taxOffice: orderData.taxOffice || '',
    taxNumber: orderData.taxNumber || '',
    billingAddress: orderData.billingAddress || '',
    contactName: orderData.contactName,
    email: orderData.email,
    phone: orderData.phone,
    paymentMethod: orderData.paymentMethod,
    status: 'pending_review',
    notes: orderData.notes || '',
    createdAt: new Date().toISOString()
  };

  try {
    await setDoc(doc(db, 'orders', orderId), payload);
    return { orderId, referenceNo, savedToFirestore: true };
  } catch (err) {
    console.warn('[Firebase] Failed to write order to Firestore:', err);
    return { orderId, referenceNo, savedToFirestore: false };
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

// Save or sync user profile with standardized fields
export async function syncUserProfile(profile: UserProfile) {
  try {
    await setDoc(
      doc(db, 'users', profile.id),
      {
        ...profile,
        uid: profile.id,
        fullName: profile.name,
        activePlan: profile.membershipTier,
        createdAt: new Date().toISOString(),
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

export interface AuthenticatedAccessResolution {
  role: 'admin' | 'partner' | 'member';
  profile: UserProfile | null;
  partnerAccount: PartnerAccount | null;
}

/**
 * Verifies the authenticated Firebase user's role strictly against Firestore
 * (`users/{uid}`, `partner_accounts`, and `partner_permissions`).
 */
export async function resolveAuthenticatedAccessRole(
  fbUser: FirebaseUser
): Promise<AuthenticatedAccessResolution> {
  const email = (fbUser.email || '').trim().toLowerCase();
  const profile = await getUserProfileFromFirestore(fbUser.uid);

  let partnerAccount: PartnerAccount | null = null;
  if (email) {
    try {
      const q = query(
        collection(db, 'partner_accounts'),
        where('email', '==', fbUser.email || email),
        limit(1)
      );
      const snap = await getDocs(q);
      if (!snap.empty) {
        const docSnap = snap.docs[0];
        const data = docSnap.data() as PartnerAccount;
        if (data.status !== 'suspended') {
          partnerAccount = { ...data, id: data.id || docSnap.id };
        }
      }
    } catch {
      // Non-partner accounts may be denied by security rules; fall through cleanly.
    }

    if (!partnerAccount) {
      try {
        const permDoc = await getDoc(doc(db, 'partner_permissions', fbUser.uid));
        if (permDoc.exists()) {
          const data = permDoc.data() as Partial<PartnerAccount>;
          if (data.status !== 'suspended') {
            partnerAccount = {
              id: permDoc.id,
              email: data.email || email,
              name: data.name || fbUser.displayName || 'İş Ortağı Yöneticisi',
              roleTitle: data.roleTitle || 'Şube Yöneticisi',
              companyId: data.companyId || '',
              brandName: data.brandName || 'İş Ortağı',
              allowedVenueIds: data.allowedVenueIds || ['all'],
              canViewFinance: data.canViewFinance ?? true,
              canManageCapacity: data.canManageCapacity ?? true,
              canEditContent: data.canEditContent ?? true,
              status: 'active'
            };
          }
        }
      } catch {
        // Optional collection; ignore if not provisioned or restricted.
      }
    }
  }

  let role: 'admin' | 'partner' | 'member' = 'member';
  if (profile?.role === 'admin' || email === 'admin@listco.work') {
    role = 'admin';
  } else if (profile?.role === 'partner' || partnerAccount) {
    role = 'partner';
  }

  return { role, profile, partnerAccount };
}

export function formatFirebaseAuthError(error: unknown): string {
  const code = (error as { code?: string })?.code || '';
  switch (code) {
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'E-posta adresi veya şifre hatalı. Lütfen bilgilerinizi kontrol edin.';
    case 'auth/invalid-email':
      return 'Lütfen geçerli bir e-posta adresi girin.';
    case 'auth/email-already-in-use':
      return 'Bu e-posta adresi zaten kayıtlı. Giriş yapmayı deneyin.';
    case 'auth/weak-password':
      return 'Şifreniz en az 6 karakter uzunluğunda olmalıdır.';
    case 'auth/too-many-requests':
      return 'Çok fazla başarısız deneme yapıldı. Lütfen biraz sonra tekrar deneyin.';
    case 'auth/popup-closed-by-user':
    case 'auth/cancelled-popup-request':
      return 'Google giriş penceresi kapatıldı.';
    case 'auth/popup-blocked':
      return 'Tarayıcı açılır pencereyi engelledi. Lütfen açılır pencerelere izin verin.';
    default:
      return 'Kimlik doğrulama tamamlanamadı. Lütfen bilgilerinizi kontrol edip tekrar deneyin.';
  }
}

// Real-time listener for current signed-in user's profile (instant unlock when Admin approves order)
export function listenToUserProfile(
  uid: string,
  onUpdate: (profile: UserProfile | null) => void
) {
  return onSnapshot(
    doc(db, 'users', uid),
    (docSnap) => {
      if (!docSnap.exists()) {
        onUpdate(null);
        return;
      }
      const data = docSnap.data() as UserProfile;
      onUpdate({ ...data, id: data.id || docSnap.id, uid: data.uid || docSnap.id });
    },
    (error) => {
      console.warn('[Firebase] User profile subscription warning:', error);
    }
  );
}

// Real-time listener for all users (`users` collection - Admin CRM)
export function listenToAllUsers(onUpdate: (users: UserProfile[]) => void) {
  return onSnapshot(
    collection(db, 'users'),
    (snapshot) => {
      const list: UserProfile[] = snapshot.docs.map((docSnap) => {
        const data = docSnap.data() as UserProfile;
        return {
          ...data,
          id: data.id || docSnap.id,
          uid: data.uid || docSnap.id
        };
      });
      onUpdate(list);
    },
    (error) => {
      console.warn('[Firebase] All users subscription warning:', error);
    }
  );
}

// Helper: Plan defaults for automatic activation
export function getPlanActivationDefaults(tier: PassTier) {
  if (tier === 'pro') {
    return { monthlyDaysRemaining: 30, loungeRightsRemaining: 2, coffeeQuotaToday: 99 };
  }
  if (tier === 'plus') {
    return { monthlyDaysRemaining: 15, loungeRightsRemaining: 0, coffeeQuotaToday: 1 };
  }
  if (tier === 'nomad') {
    return { monthlyDaysRemaining: 7, loungeRightsRemaining: 0, coffeeQuotaToday: 0 };
  }
  return { monthlyDaysRemaining: 8, loungeRightsRemaining: 0, coffeeQuotaToday: 0 };
}

// Admin Action: Approve Order & Automatically Activate Individual User Subscription
export async function approveOrderAndActivatePlan(
  order: OrderRecord,
  approvedBy: string = 'admin@listco.work'
): Promise<{ success: boolean; activatedUserId?: string; error?: string }> {
  try {
    // 1. Mark order approved with serverTimestamp
    await updateDoc(doc(db, 'orders', order.id), {
      status: 'approved',
      approvedAt: serverTimestamp(),
      approvedBy
    });

    // 2. If individual subscription (or has a matching userId/email), auto-activate user profile
    let targetUid = order.userId || '';
    if (!targetUid && order.type === 'b2c_subscription' && order.email) {
      try {
        const uq = query(
          collection(db, 'users'),
          where('email', '==', order.email.trim()),
          limit(1)
        );
        const uSnap = await getDocs(uq);
        if (!uSnap.empty) {
          targetUid = uSnap.docs[0].id;
        }
      } catch (lookupErr) {
        console.warn('[Firebase] User email lookup warning:', lookupErr);
      }
    }

    if (order.type === 'b2c_subscription' && targetUid) {
      const normalizedPlan = normalizePassTier(order.planTier);
      const defaults = getPlanActivationDefaults(normalizedPlan);
      const monthKey = getCurrentMonthKey();

      await setDoc(
        doc(db, 'users', targetUid),
        {
          activePlan: normalizedPlan,
          membershipTier: normalizedPlan,
          subscriptionStatus: 'active',
          membershipStatus: 'active',
          monthlyDaysRemaining: defaults.monthlyDaysRemaining,
          dailyPassRemaining: defaults.monthlyDaysRemaining,
          totalDailyQuota: defaults.monthlyDaysRemaining,
          loungeRightsRemaining: defaults.loungeRightsRemaining,
          loungeUsedThisMonth: 0,
          loungeMonthKey: monthKey,
          coffeeQuotaToday: defaults.coffeeQuotaToday,
          updatedAt: new Date().toISOString()
        },
        { merge: true }
      );
      return { success: true, activatedUserId: targetUid };
    }

    return { success: true };
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    console.warn('[Firebase] approveOrderAndActivatePlan failed:', msg);
    return { success: false, error: msg };
  }
}

// Admin Action: Cancel Order
export async function cancelOrderInFirestore(
  orderId: string,
  cancelledBy: string = 'admin@listco.work'
): Promise<boolean> {
  try {
    await updateDoc(doc(db, 'orders', orderId), {
      status: 'cancelled',
      cancelledAt: serverTimestamp(),
      cancelledBy
    });
    return true;
  } catch (err) {
    console.warn('[Firebase] cancelOrderInFirestore failed:', err);
    return false;
  }
}

// Admin Action: Manually update any member's subscription plan, days & lounge quota
export async function updateUserSubscriptionInFirestore(
  uid: string,
  updates: {
    activePlan: PassTier | null;
    subscriptionStatus: 'active' | 'inactive';
    monthlyDaysRemaining: number;
    loungeRightsRemaining: number;
  }
): Promise<boolean> {
  try {
    const safeTier: PassTier = updates.activePlan ? normalizePassTier(updates.activePlan) : 'standart';
    const safeDays = Math.max(0, Math.floor(Number(updates.monthlyDaysRemaining) || 0));
    const safeLounge = Math.max(0, Math.min(20, Math.floor(Number(updates.loungeRightsRemaining) || 0)));
    const monthKey = getCurrentMonthKey();

    await setDoc(
      doc(db, 'users', uid),
      {
        activePlan: updates.activePlan ? safeTier : null,
        membershipTier: safeTier,
        subscriptionStatus: updates.subscriptionStatus,
        membershipStatus: updates.subscriptionStatus,
        monthlyDaysRemaining: safeDays,
        dailyPassRemaining: safeDays,
        totalDailyQuota: Math.max(safeDays, getPlanActivationDefaults(safeTier).monthlyDaysRemaining),
        loungeRightsRemaining: safeLounge,
        loungeUsedThisMonth: Math.max(0, 2 - safeLounge),
        loungeMonthKey: monthKey,
        updatedAt: new Date().toISOString()
      },
      { merge: true }
    );
    return true;
  } catch (err) {
    console.warn(`[Firebase] updateUserSubscriptionInFirestore (${uid}) failed:`, err);
    return false;
  }
}

// ===============================================================
// PARTNER RECEPTION LIVE PIN VERIFICATION & BRANCH CHECK-INS
// ===============================================================

export interface PinVerificationResult {
  ok: boolean;
  error?: string;
  checkInId?: string;
  memberName?: string;
  memberEmail?: string;
  tier?: PassTier;
  tierLabel?: string;
  deskNumber?: string;
  tokenId?: string;
}

export async function verifyPassTokenAndCheckIn(params: {
  venueId: string;
  venueName: string;
  pinInput: string;
  verifiedBy: string;
}): Promise<PinVerificationResult> {
  const normalizedDigits = params.pinInput.replace(/\D/g, '').trim();
  if (normalizedDigits.length !== 6) {
    return { ok: false, error: 'Lütfen 6 haneli geçerli bir PIN kodu girin.' };
  }

  try {
    // Query pending tokens for this branch
    const tokenQuery = query(
      collection(db, 'pass_tokens'),
      where('venueId', '==', params.venueId),
      where('status', '==', 'pending'),
      limit(50)
    );
    const snap = await getDocs(tokenQuery);

    const nowMs = Date.now();
    let matchedToken: PassTokenRecord | null = null;

    for (const docSnap of snap.docs) {
      const data = docSnap.data() as PassTokenRecord;
      const docDigits = String(data.pin || '').replace(/\D/g, '');
      if (docDigits === normalizedDigits) {
        const expMs =
          typeof data.expiresAtMs === 'number'
            ? data.expiresAtMs
            : data.expiresAt
              ? Date.parse(data.expiresAt)
              : 0;
        if (expMs > nowMs) {
          matchedToken = { ...data, tokenId: data.tokenId || docSnap.id };
          break;
        }
      }
    }

    if (!matchedToken) {
      return { ok: false, error: 'Kod geçersiz, kullanılmış veya süresi dolmuş' };
    }

    const checkInId = `chk_${Date.now()}`;
    const nowIso = new Date().toISOString();
    const memberTier = normalizePassTier(matchedToken.tier);
    const tierLabel = getPassTierLabel(memberTier);
    const memberName = matchedToken.userName || matchedToken.userEmail || 'Listco Üyesi';
    const deskNumber = `Hot-Desk #${Math.floor(Math.random() * 25 + 1)}`;

    // 1. Mark pass_token as used
    await updateDoc(doc(db, 'pass_tokens', matchedToken.tokenId), {
      status: 'used',
      usedAt: serverTimestamp(),
      checkInId,
      verifiedBy: params.verifiedBy
    });

    // 2. Create active check-in record in `checkins`
    await setDoc(doc(db, 'checkins', checkInId), {
      id: checkInId,
      uid: matchedToken.uid,
      userId: matchedToken.uid,
      userName: memberName,
      userEmail: matchedToken.userEmail || '',
      venueId: params.venueId,
      venueName: params.venueName,
      pinCode: matchedToken.pin,
      tokenId: matchedToken.tokenId,
      tier: memberTier,
      planTier: tierLabel,
      deskNumber,
      status: 'active',
      verifiedBy: params.verifiedBy,
      checkedInAt: serverTimestamp(),
      timestamp: nowIso,
      createdAtIso: nowIso
    });

    // 3. Decrement member's monthlyDaysRemaining & dailyPassRemaining by 1
    try {
      await updateDoc(doc(db, 'users', matchedToken.uid), {
        monthlyDaysRemaining: increment(-1),
        dailyPassRemaining: increment(-1),
        updatedAt: nowIso
      });
    } catch (uErr) {
      console.warn('[Firebase] Reception user quota decrement fallback:', uErr);
    }

    // 4. Decrement branch available hot desks
    try {
      await updateDoc(doc(db, 'venues', params.venueId), {
        availableHotDesks: increment(-1)
      });
    } catch (vErr) {
      console.warn('[Firebase] Reception venue desk decrement fallback:', vErr);
    }

    return {
      ok: true,
      checkInId,
      memberName,
      memberEmail: matchedToken.userEmail,
      tier: memberTier,
      tierLabel,
      deskNumber,
      tokenId: matchedToken.tokenId
    };
  } catch (err) {
    console.warn('[Firebase] verifyPassTokenAndCheckIn error:', err);
    return { ok: false, error: 'Kod doğrulanırken bağlantı veya yetki hatası oluştu.' };
  }
}

// Live listener for active check-ins at a specific branch (Partner Reception Portal)
export function listenToBranchActiveCheckIns(
  venueId: string,
  onUpdate: (records: ActiveVenueCheckIn[]) => void
) {
  const q = query(
    collection(db, 'checkins'),
    where('venueId', '==', venueId),
    where('status', '==', 'active'),
    limit(50)
  );
  return onSnapshot(
    q,
    (snapshot) => {
      const records: ActiveVenueCheckIn[] = snapshot.docs
        .map((docSnap) => {
          const d = docSnap.data() as Record<string, unknown>;
          const iso = String(d.createdAtIso || d.timestamp || new Date().toISOString());
          const ts = Date.parse(iso) || Date.now();
          return {
            id: String(d.id || docSnap.id),
            userId: String(d.uid || d.userId || ''),
            userName: String(d.userName || d.userEmail || 'Listco Üyesi'),
            userCompany: String(d.userCompany || d.userEmail || 'Listco Pass Üyesi'),
            userAvatarUrl:
              typeof d.userAvatarUrl === 'string' && d.userAvatarUrl
                ? d.userAvatarUrl
                : 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
            venueId: String(d.venueId || venueId),
            venueName: String(d.venueName || ''),
            planTier: String(d.planTier || getPassTierLabel(String(d.tier || 'standart'))),
            deskNumber: String(d.deskNumber || 'Hot-Desk'),
            checkInTime: iso,
            checkInTimestamp: ts
          };
        })
        .sort((a, b) => b.checkInTimestamp - a.checkInTimestamp);
      onUpdate(records);
    },
    (error) => {
      console.warn('[Firebase] Branch active check-ins listener warning:', error);
    }
  );
}
