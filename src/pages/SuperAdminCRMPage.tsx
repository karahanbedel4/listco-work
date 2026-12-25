import React, { useState, useEffect } from 'react';
import {
  Building2,
  Users,
  DollarSign,
  TrendingUp,
  ShieldCheck,
  X,
  Save,
  Search,
  Edit3,
  BarChart3,
  QrCode,
  Plus,
  Mail,
  Briefcase,
  KeyRound,
  CheckCircle2,
  XCircle,
  UserCog,
  Crown,
  Upload
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { BulkVenueImportModal } from '../components/BulkVenueImportModal';
import {
  Venue,
  OfficeCompany,
  PartnerAccount,
  CorporateLead,
  SupportedWorkspaceModel,
  VenuePassTier,
  PassTier,
  UserProfile,
  OrderRecord
} from '../types';
import {
  resolveVenuePassTier,
  getVenueTierBadgeMeta,
  getPassTierLabel,
  normalizePassTier
} from '../utils/tierUtils';
import {
  auth,
  googleProvider,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  listenToAllUsers,
  updateUserSubscriptionInFirestore,
  getPlanActivationDefaults,
  resolveAuthenticatedAccessRole,
  formatFirebaseAuthError
} from '../services/firebase';

export const SuperAdminCRMPage: React.FC = () => {
  const {
    venues,
    companies,
    partnerAccounts,
    corporateLeads,
    orders,
    activeVenueCheckIns,
    updateVenueData,
    addNewVenue,
    updateCompanyData,
    addNewCompany,
    updatePartnerAccount,
    addPartnerAccount,
    updateCorporateLead,
    approveOrder,
    cancelOrder,
    showToast,
    navigateTo,
    user,
    firebaseUser
  } = useApp();

  // Authentication State (strictly backed by Firebase Auth + Firestore role check)
  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState(false);
  const [isAuthSubmitting, setIsAuthSubmitting] = useState(false);
  const [isBulkImportOpen, setIsBulkImportOpen] = useState(false);
  const [adminEmail, setAdminEmail] = useState('');
  const [adminPassword, setAdminPassword] = useState('');

  // Active authenticated role & inspected email
  const [verifiedRole, setVerifiedRole] = useState<'admin' | 'partner' | null>(null);
  const [currentRoleEmail, setCurrentRoleEmail] = useState<string>('');
  const isVerifiedSuperAdmin = verifiedRole === 'admin' || (Boolean(firebaseUser) && user?.role === 'admin');
  const isSuperAdmin =
    isVerifiedSuperAdmin &&
    (!currentRoleEmail || currentRoleEmail.toLowerCase() === (firebaseUser?.email || 'admin@listco.work').toLowerCase());

  // Automatically sync CRM access strictly from active Firebase Authentication session
  useEffect(() => {
    let cancelled = false;

    const verifyExistingSession = async () => {
      if (!firebaseUser) {
        if (!cancelled) {
          setIsAdminLoggedIn(false);
          setVerifiedRole(null);
          setCurrentRoleEmail('');
        }
        return;
      }

      const resolved = await resolveAuthenticatedAccessRole(firebaseUser);
      if (cancelled) return;

      if (resolved.role === 'admin' || resolved.role === 'partner') {
        setVerifiedRole(resolved.role);
        setIsAdminLoggedIn(true);
        setCurrentRoleEmail((prev) => prev || firebaseUser.email || '');
      } else {
        setVerifiedRole(null);
        setIsAdminLoggedIn(false);
      }
    };

    verifyExistingSession();
    return () => {
      cancelled = true;
    };
  }, [firebaseUser, user?.role]);

  // Find partner account & company if logged in as Partner
  const activePartnerAccount = partnerAccounts.find(
    (acc) => acc.email.toLowerCase() === currentRoleEmail.toLowerCase()
  );
  const activePartnerCompany = companies.find(
    (c) =>
      c.id === activePartnerAccount?.companyId ||
      c.authorizedEmails.some((e) => e.toLowerCase() === currentRoleEmail.toLowerCase()) ||
      currentRoleEmail.toLowerCase().includes(c.name.toLowerCase().split(' ')[0])
  );

  // Main 6 Tabs
  const [activeTab, setActiveTab] = useState<
    'overview' | 'companies' | 'branches' | 'rbac' | 'logs_leads' | 'users'
  >('branches');

  // Search & Filters for Branches Matrix
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedBrandFilter, setSelectedBrandFilter] = useState('all');
  const [selectedCityFilter, setSelectedCityFilter] = useState('all');

  // Orders & Users Management State
  const [processingOrderId, setProcessingOrderId] = useState<string | null>(null);
  const [allUsers, setAllUsers] = useState<UserProfile[]>([]);
  const [userSearchQuery, setUserSearchQuery] = useState('');
  const [editingMember, setEditingMember] = useState<UserProfile | null>(null);
  const [editMemberPlan, setEditMemberPlan] = useState<PassTier | 'none'>('plus');
  const [editMemberStatus, setEditMemberStatus] = useState<'active' | 'inactive'>('active');
  const [editMemberDays, setEditMemberDays] = useState<number>(15);
  const [editMemberLounge, setEditMemberLounge] = useState<number>(0);
  const [isSavingMember, setIsSavingMember] = useState(false);

  // Subscribe to all Firestore users when Super Admin is signed in
  useEffect(() => {
    if (!isAdminLoggedIn || !isSuperAdmin) return;
    const unsub = listenToAllUsers((usersList) => {
      setAllUsers(usersList);
    });
    return () => unsub();
  }, [isAdminLoggedIn, isSuperAdmin]);

  const handleOpenEditMember = (member: UserProfile) => {
    setEditingMember(member);
    const hasPlan = member.activePlan !== null && Boolean(member.activePlan || member.membershipTier);
    const tier = hasPlan ? normalizePassTier(member.activePlan ?? member.membershipTier) : 'none';
    setEditMemberPlan(tier);
    setEditMemberStatus(member.subscriptionStatus || member.membershipStatus || 'active');
    setEditMemberDays(
      typeof member.monthlyDaysRemaining === 'number'
        ? member.monthlyDaysRemaining
        : member.dailyPassRemaining ?? 0
    );
    setEditMemberLounge(
      typeof member.loungeRightsRemaining === 'number'
        ? member.loungeRightsRemaining
        : tier === 'pro'
          ? Math.max(0, 2 - (member.loungeUsedThisMonth ?? 0))
          : 0
    );
  };

  const handleMemberPlanSelectChange = (newPlan: PassTier | 'none') => {
    setEditMemberPlan(newPlan);
    if (newPlan === 'none') {
      setEditMemberStatus('inactive');
      setEditMemberDays(0);
      setEditMemberLounge(0);
    } else {
      const defaults = getPlanActivationDefaults(newPlan);
      setEditMemberStatus('active');
      setEditMemberDays(defaults.monthlyDaysRemaining);
      setEditMemberLounge(defaults.loungeRightsRemaining);
    }
  };

  const handleSaveMemberSubscription = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingMember) return;
    setIsSavingMember(true);
    try {
      const uid = editingMember.uid || editingMember.id;
      const ok = await updateUserSubscriptionInFirestore(uid, {
        activePlan: editMemberPlan === 'none' ? null : editMemberPlan,
        subscriptionStatus: editMemberStatus,
        monthlyDaysRemaining: editMemberDays,
        loungeRightsRemaining: editMemberLounge
      });
      if (ok) {
        setAllUsers((prev) =>
          prev.map((u) =>
            (u.uid || u.id) === uid
              ? {
                  ...u,
                  activePlan: editMemberPlan === 'none' ? null : editMemberPlan,
                  membershipTier: editMemberPlan === 'none' ? 'standart' : editMemberPlan,
                  subscriptionStatus: editMemberStatus,
                  membershipStatus: editMemberStatus,
                  monthlyDaysRemaining: editMemberDays,
                  dailyPassRemaining: editMemberDays,
                  loungeRightsRemaining: editMemberLounge
                }
              : u
          )
        );
        showToast(`✅ ${editingMember.name} üyesinin paket ve hakları Firestore'a kaydedildi.`);
        setEditingMember(null);
      } else {
        showToast('⚠️ Üye güncellenemedi. Firestore yetkilerinizi kontrol edin.');
      }
    } finally {
      setIsSavingMember(false);
    }
  };

  const handleApproveOrderAction = async (order: OrderRecord) => {
    setProcessingOrderId(order.id);
    try {
      await approveOrder(order, currentRoleEmail || 'admin@listco.work');
    } finally {
      setProcessingOrderId(null);
    }
  };

  const handleCancelOrderAction = async (orderId: string) => {
    setProcessingOrderId(orderId);
    try {
      await cancelOrder(orderId, currentRoleEmail || 'admin@listco.work');
    } finally {
      setProcessingOrderId(null);
    }
  };

  // Slide-over Drawer State for Editing / Adding a Venue (`venues`)
  const [isVenueDrawerOpen, setIsVenueDrawerOpen] = useState(false);
  const [isCreatingNewVenue, setIsCreatingNewVenue] = useState(false);
  const [editingVenueId, setEditingVenueId] = useState<string | null>(null);

  // Venue Form Fields
  const [vName, setVName] = useState('');
  const [vBrandName, setVBrandName] = useState('Workinton');
  const [vCompanyId, setVCompanyId] = useState('comp_workinton');
  const [vCity, setVCity] = useState('İstanbul');
  const [vDistrict, setVDistrict] = useState('Levent');
  const [vAddress, setVAddress] = useState('');
  const [vDescription, setVDescription] = useState('');
  const [vStatus, setVStatus] = useState<'active' | 'closed' | 'maintenance'>('active');
  const [vPassTier, setVPassTier] = useState<VenuePassTier>('standart');
  const [vOpenHours, setVOpenHours] = useState('08:00 - 22:00');
  const [vAvailableDesks, setVAvailableDesks] = useState(18);
  const [vTotalDesks, setVTotalDesks] = useState(50);
  const [vDailyPassQuota, setVDailyPassQuota] = useState(30);
  const [vHourlyMeetingPrice, setVHourlyMeetingPrice] = useState(550);
  const [vDailyGuestPrice, setVDailyGuestPrice] = useState(480);
  const [vMonthlyReadyOfficePrice, setVMonthlyReadyOfficePrice] = useState(28000);
  const [vMonthlyVirtualOfficePrice, setVMonthlyVirtualOfficePrice] = useState(1950);
  const [vSpeedMbps, setVSpeedMbps] = useState(950);
  const [vNoiseDb, setVNoiseDb] = useState(41);
  const [vCoverImage, setVCoverImage] = useState('');
  const [vGalleryText, setVGalleryText] = useState('');
  const [vPerksText, setVPerksText] = useState('');
  const [vSupportedModels, setVSupportedModels] = useState<SupportedWorkspaceModel[]>([
    'listco_pass',
    'private_office',
    'meeting_room',
    'virtual_office'
  ]);
  const [vBarista, setVBarista] = useState(true);
  const [vFiber, setVFiber] = useState(true);
  const [vBooths, setVBooths] = useState(true);
  const [vParking, setVParking] = useState(true);
  const [vTerrace, setVTerrace] = useState(true);
  const [vLounge, setVLounge] = useState(true);
  const [vFloorManagerName, setVFloorManagerName] = useState('');
  const [vFloorManagerRole, setVFloorManagerRole] = useState('');
  const [vFloorManagerPhone, setVFloorManagerPhone] = useState('');
  const [vCampaignTitle, setVCampaignTitle] = useState('');
  const [vCampaignDesc, setVCampaignDesc] = useState('');

  // Company Modal State (`companies`)
  const [isCompanyModalOpen, setIsCompanyModalOpen] = useState(false);
  const [isCreatingCompany, setIsCreatingCompany] = useState(false);
  const [editingCompanyId, setEditingCompanyId] = useState<string | null>(null);
  const [compBrandName, setCompBrandName] = useState('');
  const [compLegalTitle, setCompLegalTitle] = useState('');
  const [compTaxOffice, setCompTaxOffice] = useState('');
  const [compTaxNumber, setCompTaxNumber] = useState('');
  const [compIban, setCompIban] = useState('');
  const [compCommissionRate, setCompCommissionRate] = useState(30);
  const [compUnitCheckInFee, setCompUnitCheckInFee] = useState(220);
  const [compEmailsText, setCompEmailsText] = useState('');
  const [compHeadquartersCity, setCompHeadquartersCity] = useState('İstanbul');
  const [compContactPhone, setCompContactPhone] = useState('');
  const [compStatus, setCompStatus] = useState<'active' | 'suspended' | 'pending'>('active');

  // Partner Account Modal State (`partner_accounts` RBAC)
  const [isAccountModalOpen, setIsAccountModalOpen] = useState(false);
  const [isCreatingAccount, setIsCreatingAccount] = useState(false);
  const [editingAccountId, setEditingAccountId] = useState<string | null>(null);
  const [accEmail, setAccEmail] = useState('');
  const [accName, setAccName] = useState('');
  const [accRoleTitle, setAccRoleTitle] = useState('Ülke Operasyon & Şube Direktörü');
  const [accCompanyId, setAccCompanyId] = useState('comp_workinton');
  const [accAllowedVenueIds, setAccAllowedVenueIds] = useState<string[]>(['all']);
  const [accCanViewFinance, setAccCanViewFinance] = useState(true);
  const [accCanManageCapacity, setAccCanManageCapacity] = useState(true);
  const [accCanEditContent, setAccCanEditContent] = useState(true);

  // Mail Sub-state inside Tab 5
  const [fromAddress, setFromAddress] = useState('bildirim@listco.work');
  const [recipientEmail, setRecipientEmail] = useState('');
  const [emailSubject, setEmailSubject] = useState('listco.work - Kurumsal Üyelik ve Aktivasyon Bilgilendirmesi');
  const [emailBody, setEmailBody] = useState(
    'Sayın iş ortağımız,\n\nlistco.work kurumsal aboneliğiniz ve tüm Türkiye şubelerimizdeki QR giriş yetkiniz aktif edilmiştir.'
  );

  // Firebase Auth + Firestore Role Verification Handler
  const handleAdminLogin = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const email = adminEmail.trim();
    const pass = adminPassword;

    if (!email || !pass) {
      showToast('⚠️ Lütfen yönetici e-posta ve şifrenizi girin.');
      return;
    }

    setIsAuthSubmitting(true);
    try {
      const cred = await signInWithEmailAndPassword(auth, email, pass);
      const resolved = await resolveAuthenticatedAccessRole(cred.user);

      if (resolved.role === 'admin') {
        setVerifiedRole('admin');
        setIsAdminLoggedIn(true);
        setCurrentRoleEmail(cred.user.email || email);
        setActiveTab('branches');
        showToast('🔒 Listco Super Admin olarak doğrulandı.');
        return;
      }

      if (resolved.role === 'partner') {
        setVerifiedRole('partner');
        setIsAdminLoggedIn(true);
        setCurrentRoleEmail(cred.user.email || email);
        setActiveTab('branches');
        showToast(`🏢 ${resolved.partnerAccount?.brandName || 'İş Ortağı'} yöneticisi olarak doğrulandı.`);
        return;
      }

      await signOut(auth);
      showToast('⚠️ Bu hesabın Super Admin veya İş Ortağı erişim yetkisi bulunmamaktadır.');
    } catch (err) {
      showToast(`⚠️ ${formatFirebaseAuthError(err)}`);
    } finally {
      setIsAuthSubmitting(false);
    }
  };

  const handleAdminGoogleLogin = async () => {
    setIsAuthSubmitting(true);
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      const resolved = await resolveAuthenticatedAccessRole(cred.user);

      if (resolved.role === 'admin' || resolved.role === 'partner') {
        setVerifiedRole(resolved.role);
        setIsAdminLoggedIn(true);
        setCurrentRoleEmail(cred.user.email || '');
        setActiveTab('branches');
        showToast(
          resolved.role === 'admin'
            ? '🔒 Google ile Listco Super Admin girişi doğrulandı.'
            : `🏢 ${resolved.partnerAccount?.brandName || 'İş Ortağı'} Google oturumu doğrulandı.`
        );
        return;
      }

      await signOut(auth);
      showToast('⚠️ Bu Google hesabının yönetim veya iş ortağı yetkisi bulunmamaktadır.');
    } catch (err) {
      showToast(`⚠️ ${formatFirebaseAuthError(err)}`);
    } finally {
      setIsAuthSubmitting(false);
    }
  };

  const handleAdminLogout = async () => {
    await signOut(auth);
    setIsAdminLoggedIn(false);
    setVerifiedRole(null);
    setCurrentRoleEmail('');
    setAdminPassword('');
    showToast('🔒 Yönetici oturumu güvenli şekilde kapatıldı.');
  };

  // Filter visible branches by role, brand, city, and search query
  const visibleVenues = venues.filter((v) => {
    // If Partner role, only show their brand/company's branches
    if (!isSuperAdmin) {
      const brandMatch =
        (activePartnerAccount && v.companyId === activePartnerAccount.companyId) ||
        (activePartnerCompany &&
          (v.companyId === activePartnerCompany.id ||
            (v.brandName || v.name)
              .toLowerCase()
              .includes(activePartnerCompany.name.toLowerCase().split(' ')[0]))) ||
        v.name.toLowerCase().includes('workinton');

      if (!brandMatch) return false;

      if (
        activePartnerAccount &&
        !activePartnerAccount.allowedVenueIds.includes('all') &&
        !activePartnerAccount.allowedVenueIds.includes(v.id)
      ) {
        return false;
      }
    }

    if (selectedBrandFilter !== 'all') {
      const b = selectedBrandFilter.toLowerCase();
      const matchesBrand =
        (v.brandName || '').toLowerCase().includes(b) ||
        (v.companyId || '').toLowerCase().includes(b) ||
        v.name.toLowerCase().includes(b);
      if (!matchesBrand) return false;
    }

    if (selectedCityFilter !== 'all') {
      if (v.city.toLowerCase() !== selectedCityFilter.toLowerCase()) return false;
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        v.name.toLowerCase().includes(q) ||
        v.district.toLowerCase().includes(q) ||
        v.city.toLowerCase().includes(q) ||
        (v.brandName || '').toLowerCase().includes(q)
      );
    }

    return true;
  });

  // Open Venue Drawer for Edit
  const handleOpenEditVenueDrawer = (venue: Venue) => {
    setIsCreatingNewVenue(false);
    setEditingVenueId(venue.id);
    setVName(venue.name);
    setVBrandName(venue.brandName || venue.name.split(' ')[0] || 'Workinton');
    setVCompanyId(venue.companyId || 'comp_workinton');
    setVCity(venue.city);
    setVDistrict(venue.district);
    setVAddress(venue.address);
    setVDescription(
      venue.description ||
        `${venue.city} ${venue.district} merkezinde yüksek hızlı fiber internetli ve tam donanımlı ortak çalışma alanı.`
    );
    setVStatus(venue.status || 'active');
    setVPassTier(resolveVenuePassTier(venue));
    setVOpenHours(venue.openHours || '08:00 - 22:00');
    setVAvailableDesks(venue.availableHotDesks);
    setVTotalDesks(venue.totalHotDesks || 45);
    setVDailyPassQuota(venue.dailyPassQuota || venue.totalHotDesks || 30);
    setVHourlyMeetingPrice(venue.hourlyMeetingPrice || 550);
    setVDailyGuestPrice(venue.dailyGuestPrice || 480);
    setVMonthlyReadyOfficePrice(venue.monthlyReadyOfficePrice || 28000);
    setVMonthlyVirtualOfficePrice(venue.monthlyVirtualOfficePrice || 1950);
    setVSpeedMbps(venue.speedtestMbps || 900);
    setVNoiseDb(venue.noiseLevelDb || 41);
    setVCoverImage(venue.coverImage);
    setVGalleryText((venue.galleryImages || [venue.coverImage]).join('\n'));
    setVPerksText((venue.perks || []).join(', '));
    setVSupportedModels(
      venue.supportedModels && venue.supportedModels.length > 0
        ? venue.supportedModels
        : ['listco_pass', 'private_office', 'meeting_room', 'virtual_office']
    );
    setVBarista(venue.features?.baristaCoffee ?? true);
    setVFiber(venue.features?.highSpeedFiber ?? true);
    setVBooths(venue.features?.quietBooths ?? true);
    setVParking(venue.features?.parking ?? true);
    setVTerrace(venue.features?.terrace ?? true);
    setVLounge(venue.features?.lounge ?? true);
    setVFloorManagerName(venue.contactPerson?.name || 'Selin Kaya');
    setVFloorManagerRole(venue.contactPerson?.title || 'Topluluk & Operasyon Yöneticisi');
    setVFloorManagerPhone(venue.contactPerson?.phoneOrExtension || '+90 212 310 10 00');
    setVCampaignTitle(venue.activeCampaign?.title || '');
    setVCampaignDesc(venue.activeCampaign?.description || '');
    setIsVenueDrawerOpen(true);
  };

  // Open Venue Drawer for Creating a New Branch
  const handleOpenNewVenueDrawer = () => {
    setIsCreatingNewVenue(true);
    setEditingVenueId(null);
    const defaultComp = !isSuperAdmin && activePartnerCompany ? activePartnerCompany : companies[0];
    setVBrandName(defaultComp?.name || 'Workinton');
    setVCompanyId(defaultComp?.id || 'comp_workinton');
    setVName(`${defaultComp?.name || 'Workinton'} Yeni Şube`);
    setVCity('İstanbul');
    setVDistrict('Levent');
    setVAddress('Büyükdere Cad. Levent / İstanbul');
    setVDescription(
      'Ergonomik çalışma istasyonları, akustik toplantı odaları ve sınırsız barista kahve ikramıyla yeni nesil çalışma alanı.'
    );
    setVStatus('active');
    setVPassTier('standart');
    setVOpenHours('08:00 - 22:00');
    setVAvailableDesks(25);
    setVTotalDesks(40);
    setVDailyPassQuota(25);
    setVHourlyMeetingPrice(550);
    setVDailyGuestPrice(480);
    setVMonthlyReadyOfficePrice(28000);
    setVMonthlyVirtualOfficePrice(1950);
    setVSpeedMbps(950);
    setVNoiseDb(41);
    const defaultImg =
      'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1200&q=80';
    setVCoverImage(defaultImg);
    setVGalleryText(defaultImg);
    setVPerksText('Barista Kahve, Yüksek Hızlı Fiber Wi-Fi, Sessiz Çalışma Alanı, Otopark, Listco Pass Geçerli');
    setVSupportedModels(['listco_pass', 'private_office', 'meeting_room', 'virtual_office']);
    setVBarista(true);
    setVFiber(true);
    setVBooths(true);
    setVParking(true);
    setVTerrace(true);
    setVLounge(true);
    setVFloorManagerName('Merve Aydın');
    setVFloorManagerRole('Şube Operasyon Yöneticisi');
    setVFloorManagerPhone('+90 212 300 00 00');
    setVCampaignTitle('Yeni Şube Açılış Özel: İlk Ay %20 İndirim');
    setVCampaignDesc('Hazır ofis ve toplantı odası rezervasyonlarında geçerli açılış fırsatı.');
    setIsVenueDrawerOpen(true);
  };

  // Toggle supported model in drawer
  const toggleSupportedModel = (model: SupportedWorkspaceModel) => {
    setVSupportedModels((prev) =>
      prev.includes(model) ? prev.filter((m) => m !== model) : [...prev, model]
    );
  };

  // Save Venue (Edit or Create) to Firestore
  const handleSaveVenueDrawer = async (e: React.FormEvent) => {
    e.preventDefault();
    const galleryList = vGalleryText
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);
    const perksList = vPerksText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const occupancy = Math.min(
      100,
      Math.max(
        5,
        Math.round(((Number(vTotalDesks) - Number(vAvailableDesks)) / Math.max(1, Number(vTotalDesks))) * 100)
      )
    );

    if (isCreatingNewVenue) {
      const newId =
        'venue_' +
        vName
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '_')
          .replace(/^_+|_+$/g, '') +
        '_' +
        Date.now();
      const newVenueObj: Venue = {
        id: newId,
        slug: vName.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
        companyId: vCompanyId,
        brandName: vBrandName,
        name: vName,
        description: vDescription,
        city: vCity,
        district: vDistrict,
        address: vAddress,
        shortLocation: `${vDistrict}, ${vCity}`,
        isPopularHub: true,
        supportedModels:
          vSupportedModels.length > 0
            ? vSupportedModels
            : ['listco_pass', 'private_office', 'meeting_room', 'virtual_office'],
        status: vStatus,
        dailyPassQuota: Number(vDailyPassQuota),
        coverImage:
          vCoverImage ||
          galleryList[0] ||
          'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1200&q=80',
        galleryImages:
          galleryList.length > 0
            ? galleryList
            : [
                vCoverImage ||
                  'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1200&q=80'
              ],
        openHours: vOpenHours,
        speedtestMbps: Number(vSpeedMbps),
        noiseLevelDb: Number(vNoiseDb),
        rating: 4.9,
        reviewCount: 12,
        metroDistanceText: 'Merkezi Ulaşım Noktası',
        reviews: [],
        availableHotDesks: Number(vAvailableDesks),
        totalHotDesks: Number(vTotalDesks),
        currentOccupancyRate: occupancy,
        instantTurnstileAccess: vSupportedModels.includes('listco_pass'),
        verifiedPartner: true,
        passTier: vPassTier,
        passTierRequired: vPassTier,
        features: {
          baristaCoffee: vBarista,
          highSpeedFiber: vFiber,
          quietBooths: vBooths,
          parking: vParking,
          terrace: vTerrace,
          lounge: vLounge
        },
        perks: perksList.length > 0 ? perksList : ['Barista Kahve', 'Yüksek Hızlı Fiber Wi-Fi', 'Listco Pass Geçerli'],
        coordinates: {
          lat: vCity === 'Ankara' ? 39.9116 : vCity === 'İzmir' ? 38.4361 : 41.0792,
          lng: vCity === 'Ankara' ? 32.8085 : vCity === 'İzmir' ? 27.1418 : 29.0112,
          xPercent: 52,
          yPercent: 44
        },
        hourlyMeetingPrice: Number(vHourlyMeetingPrice),
        dailyGuestPrice: Number(vDailyGuestPrice),
        monthlyReadyOfficePrice: Number(vMonthlyReadyOfficePrice),
        monthlyVirtualOfficePrice: Number(vMonthlyVirtualOfficePrice),
        contactPerson: {
          name: vFloorManagerName,
          title: vFloorManagerRole,
          phoneOrExtension: vFloorManagerPhone
        },
        activeCampaign: vCampaignTitle
          ? {
              id: 'camp_' + newId,
              badge: 'Şube Fırsatı',
              title: vCampaignTitle,
              description: vCampaignDesc,
              validUntil: 'Ay Sonuna Kadar'
            }
          : undefined,
        subUnits: [
          {
            id: `${newId}_hotdesk`,
            name: 'Paylaşımlı Masa (Listco Pass)',
            type: 'hotdesk',
            capacity: Number(vTotalDesks),
            hourlyPrice: 160,
            includedInPass: true,
            passTypes: ['standart', 'plus', 'pro'],
            features: ['Yüksek Hızlı Fiber Wi-Fi', 'Barista Kahve', 'Ergonomik Koltuk'],
            imageUrl:
              vCoverImage ||
              'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1200&q=80'
          },
          {
            id: `${newId}_meeting`,
            name: '8 Kişilik Akustik Toplantı Odası',
            type: 'meeting',
            capacity: 8,
            hourlyPrice: Number(vHourlyMeetingPrice),
            includedInPass: false,
            passTypes: ['plus', 'pro'],
            features: ['4K Sunum Ekranı', 'Video Konferans', 'Whiteboard'],
            imageUrl:
              'https://images.unsplash.com/photo-1504384308090-c894fdcc538d?auto=format&fit=crop&w=1200&q=80'
          },
          {
            id: `${newId}_private`,
            name: '6-12 Kişilik Kurumsal Hazır Ofis',
            type: 'private',
            capacity: 10,
            hourlyPrice: 1200,
            includedInPass: false,
            passTypes: ['pro'],
            features: ['7/24 Özel Erişim', 'Yasal Adres & Sekreterya', 'Özel Alan'],
            imageUrl:
              'https://images.unsplash.com/photo-1497366811353-6870744d04b2?auto=format&fit=crop&w=1200&q=80'
          }
        ]
      };

      await addNewVenue(newVenueObj, currentRoleEmail);
      setIsVenueDrawerOpen(false);
      return;
    }

    if (!editingVenueId) return;

    const updatedPayload: Partial<Venue> = {
      name: vName,
      brandName: vBrandName,
      companyId: vCompanyId,
      city: vCity,
      district: vDistrict,
      shortLocation: `${vDistrict}, ${vCity}`,
      address: vAddress,
      description: vDescription,
      status: vStatus,
      passTier: vPassTier,
      passTierRequired: vPassTier,
      openHours: vOpenHours,
      availableHotDesks: Number(vAvailableDesks),
      totalHotDesks: Number(vTotalDesks),
      dailyPassQuota: Number(vDailyPassQuota),
      currentOccupancyRate: occupancy,
      instantTurnstileAccess: vSupportedModels.includes('listco_pass'),
      hourlyMeetingPrice: Number(vHourlyMeetingPrice),
      dailyGuestPrice: Number(vDailyGuestPrice),
      monthlyReadyOfficePrice: Number(vMonthlyReadyOfficePrice),
      monthlyVirtualOfficePrice: Number(vMonthlyVirtualOfficePrice),
      speedtestMbps: Number(vSpeedMbps),
      noiseLevelDb: Number(vNoiseDb),
      coverImage: vCoverImage || galleryList[0],
      galleryImages: galleryList.length > 0 ? galleryList : [vCoverImage],
      perks: perksList,
      supportedModels: vSupportedModels,
      features: {
        baristaCoffee: vBarista,
        highSpeedFiber: vFiber,
        quietBooths: vBooths,
        parking: vParking,
        terrace: vTerrace,
        lounge: vLounge
      },
      contactPerson: {
        name: vFloorManagerName,
        title: vFloorManagerRole,
        phoneOrExtension: vFloorManagerPhone
      },
      activeCampaign: vCampaignTitle
        ? {
            id: 'camp_' + editingVenueId,
            badge: 'Şube Kampanyası',
            title: vCampaignTitle,
            description: vCampaignDesc,
            validUntil: 'Aktif Kampanya'
          }
        : undefined
    };

    await updateVenueData(editingVenueId, updatedPayload, currentRoleEmail);
    setIsVenueDrawerOpen(false);
  };

  // Open Company Modal for Edit or Add
  const handleOpenEditCompany = (comp: OfficeCompany) => {
    setIsCreatingCompany(false);
    setEditingCompanyId(comp.id);
    setCompBrandName(comp.name);
    setCompLegalTitle(comp.commercialTitle);
    setCompTaxOffice(comp.taxOffice);
    setCompTaxNumber(comp.taxNumber);
    setCompIban(comp.iban);
    setCompCommissionRate(comp.commissionRatePercent);
    setCompUnitCheckInFee(comp.unitCheckInPayoutTRY);
    setCompEmailsText(comp.authorizedEmails.join(', '));
    setCompHeadquartersCity(comp.headquartersCity);
    setCompContactPhone(comp.contactPhone);
    setCompStatus(comp.contractStatus);
    setIsCompanyModalOpen(true);
  };

  const handleOpenNewCompany = () => {
    setIsCreatingCompany(true);
    setEditingCompanyId(null);
    setCompBrandName('');
    setCompLegalTitle('');
    setCompTaxOffice('Levent V.D.');
    setCompTaxNumber('');
    setCompIban('TR00 0000 0000 0000 0000 0000 00');
    setCompCommissionRate(30);
    setCompUnitCheckInFee(220);
    setCompEmailsText('');
    setCompHeadquartersCity('İstanbul');
    setCompContactPhone('+90 (212) ');
    setCompStatus('active');
    setIsCompanyModalOpen(true);
  };

  const handleSaveCompany = async (e: React.FormEvent) => {
    e.preventDefault();
    const emails = compEmailsText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    if (isCreatingCompany) {
      const newCompId =
        'comp_' +
        compBrandName
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '_')
          .replace(/^_+|_+$/g, '') +
        '_' +
        Date.now();
      const newComp: OfficeCompany = {
        id: newCompId,
        name: compBrandName,
        commercialTitle: compLegalTitle || `${compBrandName} Çalışma Alanları A.Ş.`,
        logoUrl:
          'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=200&q=80',
        taxOffice: compTaxOffice,
        taxNumber: compTaxNumber,
        iban: compIban,
        commissionRatePercent: Number(compCommissionRate),
        unitCheckInPayoutTRY: Number(compUnitCheckInFee),
        authorizedEmails: emails.length > 0 ? emails : [`yonetim@${compBrandName.toLowerCase()}.com`],
        contactPhone: compContactPhone,
        headquartersCity: compHeadquartersCity,
        contractStatus: compStatus,
        contractStartDate: new Date().toISOString().split('T')[0],
        totalBranchesCount: 1,
        updatedAt: new Date().toISOString()
      };
      await addNewCompany(newComp);
      setIsCompanyModalOpen(false);
      return;
    }

    if (!editingCompanyId) return;
    await updateCompanyData(editingCompanyId, {
      name: compBrandName,
      commercialTitle: compLegalTitle,
      taxOffice: compTaxOffice,
      taxNumber: compTaxNumber,
      iban: compIban,
      commissionRatePercent: Number(compCommissionRate),
      unitCheckInPayoutTRY: Number(compUnitCheckInFee),
      authorizedEmails: emails,
      headquartersCity: compHeadquartersCity,
      contactPhone: compContactPhone,
      contractStatus: compStatus
    });
    setIsCompanyModalOpen(false);
  };

  // Open RBAC Account Modal for Edit or Create
  const handleOpenEditAccount = (acc: PartnerAccount) => {
    setIsCreatingAccount(false);
    setEditingAccountId(acc.id);
    setAccEmail(acc.email);
    setAccName(acc.name);
    setAccRoleTitle(acc.roleTitle || 'Şube Operasyon Direktörü');
    setAccCompanyId(acc.companyId);
    setAccAllowedVenueIds(acc.allowedVenueIds || ['all']);
    setAccCanViewFinance(acc.canViewFinance);
    setAccCanManageCapacity(acc.canManageCapacity);
    setAccCanEditContent(acc.canEditContent);
    setIsAccountModalOpen(true);
  };

  const handleOpenNewAccount = () => {
    setIsCreatingAccount(true);
    setEditingAccountId(null);
    setAccEmail('');
    setAccName('');
    setAccRoleTitle('Şube & Operasyon Direktörü');
    setAccCompanyId(companies[0]?.id || 'comp_workinton');
    setAccAllowedVenueIds(['all']);
    setAccCanViewFinance(true);
    setAccCanManageCapacity(true);
    setAccCanEditContent(true);
    setIsAccountModalOpen(true);
  };

  const handleSaveAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    const targetComp = companies.find((c) => c.id === accCompanyId);
    const brandName = targetComp?.name || 'Workinton';

    if (isCreatingAccount) {
      const newAcc: PartnerAccount = {
        id: 'acc_' + Date.now(),
        email: accEmail.trim(),
        name: accName.trim() || `${brandName} Yöneticisi`,
        roleTitle: accRoleTitle,
        companyId: accCompanyId,
        brandName,
        allowedVenueIds: accAllowedVenueIds,
        canViewFinance: accCanViewFinance,
        canManageCapacity: accCanManageCapacity,
        canEditContent: accCanEditContent,
        status: 'active',
        updatedAt: new Date().toISOString()
      };
      await addPartnerAccount(newAcc);
      setIsAccountModalOpen(false);
      return;
    }

    if (!editingAccountId) return;
    await updatePartnerAccount(editingAccountId, {
      email: accEmail.trim(),
      name: accName.trim(),
      roleTitle: accRoleTitle,
      companyId: accCompanyId,
      brandName,
      allowedVenueIds: accAllowedVenueIds,
      canViewFinance: accCanViewFinance,
      canManageCapacity: accCanManageCapacity,
      canEditContent: accCanEditContent
    });
    setIsAccountModalOpen(false);
  };

  // Login Screen
  if (!isAdminLoggedIn) {
    return (
      <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center p-4">
        <div className="max-w-lg w-full bg-slate-900 border border-slate-800 rounded-3xl p-8 shadow-2xl space-y-6">
          <div className="text-center space-y-2">
            <div className="w-12 h-12 rounded-2xl bg-orange-600/20 text-orange-500 flex items-center justify-center mx-auto border border-orange-500/30">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <span className="font-mono text-xs text-orange-400 font-bold bg-orange-950/60 px-2.5 py-1 rounded-full border border-orange-800">
              yonetim.listco.work
            </span>
            <h1 className="font-display text-xl font-extrabold tracking-tight">
              Listco Super Admin &amp; Partner Yönetim Sistemi
            </h1>
            <p className="text-xs text-slate-400">
              Ana ofis firmalarını, {venues.length} şubeyi, RBAC yetkilerini ve gerçek zamanlı Firestore verilerini yönetin.
            </p>
          </div>

          <form onSubmit={(e) => handleAdminLogin(e)} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-1">
                Yönetici E-Posta
              </label>
              <input
                type="email"
                required
                value={adminEmail}
                onChange={(e) => setAdminEmail(e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs font-semibold focus:outline-none focus:border-orange-500"
                placeholder="ornek@listco.work"
                autoComplete="email"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-1">
                Yönetici Şifresi
              </label>
              <input
                type="password"
                required
                value={adminPassword}
                onChange={(e) => setAdminPassword(e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs font-semibold focus:outline-none focus:border-orange-500"
                placeholder="••••••••"
                autoComplete="current-password"
              />
            </div>

            <button
              type="submit"
              disabled={isAuthSubmitting}
              className="w-full py-3.5 rounded-xl bg-orange-600 hover:bg-orange-700 disabled:opacity-50 text-white font-display text-xs font-bold flex items-center justify-center gap-2 shadow-lg transition-all cursor-pointer"
            >
              <span>{isAuthSubmitting ? 'Doğrulanıyor...' : 'Yönetici Oturumu Aç'}</span>
              <ShieldCheck className="w-4 h-4" />
            </button>
          </form>

          <button
            type="button"
            disabled={isAuthSubmitting}
            onClick={handleAdminGoogleLogin}
            className="w-full py-3 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 disabled:opacity-50 text-slate-100 text-xs font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <span>Google ile Yetkili Girişi Yap</span>
          </button>

          <div className="pt-2 text-center">
            <button
              type="button"
              onClick={() => navigateTo('home')}
              className="text-xs text-slate-400 hover:text-white transition-colors"
            >
              ← listco.work Ana Vitrinine Dön
            </button>
          </div>
        </div>
      </div>
    );
  }

  const totalHotDeskCapacity = visibleVenues.reduce((sum, v) => sum + (v.totalHotDesks || 30), 0);
  const totalAvailableDesks = visibleVenues.reduce((sum, v) => sum + (v.availableHotDesks || 10), 0);
  const canSeeFinance = isSuperAdmin || (activePartnerAccount?.canViewFinance ?? true);

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 pt-20 pb-20">
      {/* Sticky Top Header Bar */}
      <div className="bg-slate-800 border-b border-slate-700 px-4 sm:px-6 lg:px-8 py-3.5 sticky top-20 z-40 shadow-md">
        <div className="max-w-[1440px] mx-auto flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-orange-500 to-amber-600 flex items-center justify-center font-bold text-white shadow-sm">
              L
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs text-orange-400 font-bold bg-orange-950/60 px-2 py-0.5 rounded border border-orange-800/50">
                  yonetim.listco.work
                </span>
                <span className="text-xs text-emerald-400 font-semibold flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                  Firestore Canlı Senkronizasyon Aktif ({venues.length} Şube)
                </span>
              </div>
              <h1 className="font-display text-base sm:text-lg font-extrabold text-white mt-0.5">
                {isSuperAdmin
                  ? `Listco Super Admin CRM · ${companies.length} Ofis Firması & ${venues.length} Şube`
                  : `${activePartnerCompany?.name || 'Workinton'} Kurumsal Şube Yönetimi (${visibleVenues.length} Şube)`}
              </h1>
            </div>
          </div>

          {/* Role Switcher & Quick Links */}
          <div className="flex flex-wrap items-center gap-2.5">
            {isVerifiedSuperAdmin ? (
              <div className="flex items-center gap-2 bg-slate-900 px-3 py-2 rounded-xl border border-slate-700">
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Görünüm:</span>
                <select
                  value={currentRoleEmail}
                  onChange={(e) => {
                    setCurrentRoleEmail(e.target.value);
                    setSelectedBrandFilter('all');
                  }}
                  className="bg-transparent text-xs font-bold text-amber-400 focus:outline-none cursor-pointer"
                >
                  <option value={firebaseUser?.email || 'admin@listco.work'} className="bg-slate-900 text-white">
                    👑 Super Admin ({firebaseUser?.email || 'admin@listco.work'})
                  </option>
                  {partnerAccounts.map((acc) => (
                    <option key={acc.id} value={acc.email} className="bg-slate-900 text-white">
                      🏢 {acc.brandName} ({acc.email})
                    </option>
                  ))}
                </select>
              </div>
            ) : (
              <div className="flex items-center gap-2 bg-slate-900 px-3 py-2 rounded-xl border border-slate-700">
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Yetkili:</span>
                <span className="text-xs font-bold text-amber-400">{currentRoleEmail}</span>
              </div>
            )}

            {!isSuperAdmin && (
              <button
                type="button"
                onClick={() => navigateTo('partner')}
                className="px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition-colors cursor-pointer"
              >
                Danışma QR Terminaline Git →
              </button>
            )}

            <button
              type="button"
              onClick={() => navigateTo('discovery')}
              className="px-3.5 py-2 rounded-xl bg-slate-700 hover:bg-slate-600 text-white text-xs font-bold transition-colors cursor-pointer"
            >
              Canlı Vitrin ({venues.length} Şube) →
            </button>

            <button
              type="button"
              onClick={handleAdminLogout}
              className="px-3 py-2 rounded-xl bg-red-950/70 hover:bg-red-900 text-red-200 border border-red-800/70 text-xs font-bold transition-colors cursor-pointer"
            >
              Çıkış
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        {/* Top 4 KPI Summary Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-gradient-to-br from-emerald-950/80 to-slate-900 p-5 rounded-3xl border border-emerald-800/60 shadow-lg">
            <div className="flex items-center justify-between text-emerald-400">
              <span className="text-[11px] font-extrabold uppercase tracking-wider">
                {isSuperAdmin ? 'Toplam Brüt Ciro (MRR)' : 'Şube Toplam Hak Ediş'}
              </span>
              <TrendingUp className="w-4 h-4" />
            </div>
            <div className="mt-3">
              <h3 className="font-display text-2xl font-black text-white">
                {canSeeFinance ? (isSuperAdmin ? '₺1.840.000' : '₺342.500') : '🔒 Yetki Kısıtlı'}
              </h3>
              <p className="text-xs text-emerald-400 font-bold mt-1">
                ↑ %21.4 büyüme · {visibleVenues.length} aktif şube
              </p>
            </div>
          </div>

          <div className="bg-gradient-to-br from-orange-950/80 to-slate-900 p-5 rounded-3xl border border-orange-800/60 shadow-lg">
            <div className="flex items-center justify-between text-orange-400">
              <span className="text-[11px] font-extrabold uppercase tracking-wider">
                {isSuperAdmin ? 'Mekanlara Ödenen Hak Ediş' : 'Birim Giriş Hak Edişi'}
              </span>
              <DollarSign className="w-4 h-4" />
            </div>
            <div className="mt-3">
              <h3 className="font-display text-2xl font-black text-white">
                {canSeeFinance
                  ? isSuperAdmin
                    ? '₺1.268.000'
                    : `₺${activePartnerCompany?.unitCheckInPayoutTRY || 220} / giriş`
                  : '🔒 Yetki Kısıtlı'}
              </h3>
              <p className="text-xs text-orange-300 font-bold mt-1">
                {companies.length} Ana Ofis Markası Sözleşmeli
              </p>
            </div>
          </div>

          <div className="bg-gradient-to-br from-blue-950/80 to-slate-900 p-5 rounded-3xl border border-blue-800/60 shadow-lg">
            <div className="flex items-center justify-between text-blue-400">
              <span className="text-[11px] font-extrabold uppercase tracking-wider">
                {isSuperAdmin ? 'Net Listco Komisyon Geliri' : 'Anlık Boş Masa Kapasitesi'}
              </span>
              <BarChart3 className="w-4 h-4" />
            </div>
            <div className="mt-3">
              <h3 className="font-display text-2xl font-black text-white">
                {isSuperAdmin
                  ? canSeeFinance
                    ? '₺572.000'
                    : '🔒 Gizli'
                  : `${totalAvailableDesks} / ${totalHotDeskCapacity} Masa`}
              </h3>
              <p className="text-xs text-blue-400 font-bold mt-1">
                {isSuperAdmin
                  ? 'Ortalama %31 Net Komisyon Marjı'
                  : 'Firestore gerçek zamanlı kapasite'}
              </p>
            </div>
          </div>

          <div className="bg-gradient-to-br from-purple-950/80 to-slate-900 p-5 rounded-3xl border border-purple-800/60 shadow-lg">
            <div className="flex items-center justify-between text-purple-400">
              <span className="text-[11px] font-extrabold uppercase tracking-wider">
                Aktif Şube & Kurumsal Talepler
              </span>
              <Users className="w-4 h-4" />
            </div>
            <div className="mt-3">
              <h3 className="font-display text-2xl font-black text-white">
                {visibleVenues.length} Şube · {corporateLeads.length} Lead
              </h3>
              <p className="text-xs text-purple-300 font-bold mt-1">
                {activeVenueCheckIns.length} üye şu an şubelerde çalışıyor
              </p>
            </div>
          </div>
        </div>

        {/* 5 MANDATORY NAVIGATION TABS */}
        <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-800 p-2 rounded-2xl border border-slate-700">
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setActiveTab('overview')}
              className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
                activeTab === 'overview'
                  ? 'bg-orange-600 text-white shadow-sm'
                  : 'text-slate-300 hover:text-white hover:bg-slate-700'
              }`}
            >
              <BarChart3 className="w-4 h-4" />
              <span>1. Genel Bakış & Finansal Analitik</span>
            </button>

            {isSuperAdmin && (
              <button
                type="button"
                onClick={() => setActiveTab('companies')}
                className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
                  activeTab === 'companies'
                    ? 'bg-orange-600 text-white shadow-sm'
                    : 'text-slate-300 hover:text-white hover:bg-slate-700'
                }`}
              >
                <Briefcase className="w-4 h-4" />
                <span>2. Ofis Firmaları & Sözleşmeler ({companies.length})</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setActiveTab('branches')}
              className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
                activeTab === 'branches'
                  ? 'bg-orange-600 text-white shadow-sm'
                  : 'text-slate-300 hover:text-white hover:bg-slate-700'
              }`}
            >
              <Building2 className="w-4 h-4" />
              <span>3. Tüm Şubeler Matrisi ({visibleVenues.length})</span>
            </button>

            {isSuperAdmin && (
              <button
                type="button"
                onClick={() => setActiveTab('rbac')}
                className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
                  activeTab === 'rbac'
                    ? 'bg-orange-600 text-white shadow-sm'
                    : 'text-slate-300 hover:text-white hover:bg-slate-700'
                }`}
              >
                <KeyRound className="w-4 h-4" />
                <span>4. Yetkilendirme & RBAC ({partnerAccounts.length})</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setActiveTab('logs_leads')}
              className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
                activeTab === 'logs_leads'
                  ? 'bg-orange-600 text-white shadow-sm'
                  : 'text-slate-300 hover:text-white hover:bg-slate-700'
              }`}
            >
              <QrCode className="w-4 h-4" />
              <span>5. Siparişler, Leadler & QR Logları ({orders.length + corporateLeads.length})</span>
            </button>

            {isSuperAdmin && (
              <button
                type="button"
                onClick={() => setActiveTab('users')}
                className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
                  activeTab === 'users'
                    ? 'bg-orange-600 text-white shadow-sm'
                    : 'text-slate-300 hover:text-white hover:bg-slate-700'
                }`}
              >
                <UserCog className="w-4 h-4" />
                <span>6. Kullanıcılar & Abonelikler ({allUsers.length})</span>
              </button>
            )}
          </div>
        </div>

        {/* =====================================================================
            TAB 1: GENEL BAKIŞ & FİNANSAL ANALİTİK
        ===================================================================== */}
        {activeTab === 'overview' && (
          <div className="space-y-6 animate-in fade-in duration-200">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Omnichannel Financial Funnel */}
              <div className="lg:col-span-8 bg-slate-800 p-6 rounded-3xl border border-slate-700 shadow-xl space-y-5">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-display text-base font-bold text-white">
                      Finansal Akış Hunisi & Hak Ediş Dağılımı
                    </h3>
                    <p className="text-xs text-slate-400">
                      Listco Pass abonelikleri, saatlik toplantı odaları, hazır ofis ve sanal ofis gelir kırılımı
                    </p>
                  </div>
                  <span className="text-xs font-mono bg-slate-900 text-emerald-400 px-3 py-1 rounded-xl border border-slate-700">
                    Canlı Bilanço
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                  <div className="bg-slate-900/90 p-4 rounded-2xl border border-slate-700 text-center space-y-1">
                    <span className="text-[10px] font-bold text-slate-400 uppercase">1. Brüt Ciro (MRR)</span>
                    <p className="font-display font-extrabold text-lg text-white">₺1.840.000</p>
                    <span className="text-[10px] text-emerald-400 font-semibold">1.840 Aktif Üye</span>
                  </div>
                  <div className="bg-slate-900/90 p-4 rounded-2xl border border-slate-700 text-center space-y-1">
                    <span className="text-[10px] font-bold text-slate-400 uppercase">2. Aktif Şube Ağı</span>
                    <p className="font-display font-extrabold text-lg text-amber-400">{venues.length} Şube</p>
                    <span className="text-[10px] text-slate-400">8 İl · {companies.length} Marka</span>
                  </div>
                  <div className="bg-slate-900/90 p-4 rounded-2xl border border-slate-700 text-center space-y-1">
                    <span className="text-[10px] font-bold text-slate-400 uppercase">3. Partner Hak Edişi</span>
                    <p className="font-display font-extrabold text-lg text-orange-400">₺1.268.000</p>
                    <span className="text-[10px] text-orange-300 font-semibold">%69 Partner Payı</span>
                  </div>
                  <div className="bg-emerald-950/90 p-4 rounded-2xl border border-emerald-800 text-center space-y-1">
                    <span className="text-[10px] font-bold text-emerald-400 uppercase">4. Net Listco Geliri</span>
                    <p className="font-display font-extrabold text-lg text-emerald-300">₺572.000</p>
                    <span className="text-[10px] text-emerald-400 font-bold">%31 Net Komisyon</span>
                  </div>
                </div>

                {/* Brand Breakdown Table */}
                <div className="pt-2">
                  <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider mb-3">
                    Marka Bazlı Şube Sayısı ve Aylık Hak Ediş Özeti
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    {companies.map((comp) => {
                      const compVenues = venues.filter(
                        (v) =>
                          v.companyId === comp.id ||
                          (v.brandName || v.name)
                            .toLowerCase()
                            .includes(comp.name.toLowerCase().split(' ')[0])
                      );
                      return (
                        <div
                          key={comp.id}
                          className="p-3.5 rounded-2xl bg-slate-900 border border-slate-700/80 flex items-center justify-between"
                        >
                          <div>
                            <p className="font-display font-bold text-white text-xs">{comp.name}</p>
                            <p className="text-[11px] text-slate-400">
                              {compVenues.length} Şube · %{comp.commissionRatePercent} Komisyon
                            </p>
                          </div>
                          <span className="font-mono text-xs font-bold text-emerald-400">
                            ₺{comp.unitCheckInPayoutTRY}/giriş
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Most Used Branches */}
              <div className="lg:col-span-4 bg-slate-800 p-6 rounded-3xl border border-slate-700 shadow-xl space-y-4">
                <h3 className="font-display text-base font-bold text-white">
                  En Çok Kullanılan Prestij Şubeler
                </h3>
                <div className="space-y-2.5">
                  {visibleVenues.slice(0, 6).map((v, i) => (
                    <div
                      key={v.id}
                      onClick={() => handleOpenEditVenueDrawer(v)}
                      className="flex items-center justify-between text-xs p-3 bg-slate-900 hover:bg-slate-700/60 rounded-xl border border-slate-700/60 cursor-pointer transition-colors"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span className="w-5 h-5 rounded-full bg-orange-500/20 text-orange-400 font-bold text-[11px] flex items-center justify-center shrink-0">
                          {i + 1}
                        </span>
                        <div className="truncate">
                          <p className="font-bold text-white truncate">{v.name}</p>
                          <p className="text-[10px] text-slate-400">
                            {v.district}, {v.city}
                          </p>
                        </div>
                      </div>
                      <span className="font-mono font-bold text-emerald-400 shrink-0 ml-2">
                        {v.availableHotDesks}/{v.totalHotDesks} Boş
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* =====================================================================
            TAB 2: OFİS FİRMALARI & SÖZLEŞMELER (`companies` YÖNETİMİ)
        ===================================================================== */}
        {activeTab === 'companies' && isSuperAdmin && (
          <div className="bg-slate-800 rounded-3xl border border-slate-700 shadow-xl overflow-hidden animate-in fade-in duration-200">
            <div className="p-6 border-b border-slate-700 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="font-display text-lg font-extrabold text-white">
                  Ana Ofis Firmaları & Sözleşme Yönetimi (`companies` Koleksiyonu)
                </h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  Workinton, Kolektif House, Han Spaces, Assembly, JustWork, eOfis ve CoZone markalarının komisyon, birim hak ediş ve IBAN ayarları.
                </p>
              </div>
              <button
                type="button"
                onClick={handleOpenNewCompany}
                className="px-4 py-2.5 bg-orange-600 hover:bg-orange-700 text-white text-xs font-bold rounded-xl flex items-center gap-1.5 transition-colors cursor-pointer shrink-0"
              >
                <Plus className="w-4 h-4" />
                <span>+ Yeni Ofis Firması Ekle</span>
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-900/90 text-slate-400 font-bold uppercase tracking-wider border-b border-slate-700">
                    <th className="py-4 px-5">Marka & Resmi Ticari Ünvan</th>
                    <th className="py-4 px-4">Aktif Şube Sayısı</th>
                    <th className="py-4 px-4">Komisyon & Birim Hak Ediş</th>
                    <th className="py-4 px-4">Vergi Dairesi / VKN & IBAN</th>
                    <th className="py-4 px-4">Yetkili E-Postalar</th>
                    <th className="py-4 px-5 text-right">Düzenle</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-700/60">
                  {companies.map((comp) => {
                    const branchCount = venues.filter(
                      (v) =>
                        v.companyId === comp.id ||
                        (v.brandName || v.name)
                          .toLowerCase()
                          .includes(comp.name.toLowerCase().split(' ')[0])
                    ).length;

                    return (
                      <tr key={comp.id} className="hover:bg-slate-700/40 transition-colors">
                        <td className="py-4 px-5">
                          <div className="font-display font-bold text-white text-sm">{comp.name}</div>
                          <div className="text-[11px] text-slate-400">{comp.commercialTitle}</div>
                          <div className="text-[10px] text-slate-500 mt-0.5">
                            Merkez: {comp.headquartersCity} · Tel: {comp.contactPhone}
                          </div>
                        </td>
                        <td className="py-4 px-4">
                          <span className="px-2.5 py-1 rounded-full bg-blue-950 text-blue-300 border border-blue-800 font-bold text-xs">
                            {branchCount} Şube
                          </span>
                        </td>
                        <td className="py-4 px-4 font-mono">
                          <div className="text-emerald-400 font-bold">
                            ₺{comp.unitCheckInPayoutTRY} / tekil giriş
                          </div>
                          <div className="text-[11px] text-orange-400">
                            %{comp.commissionRatePercent} Listco Komisyonu
                          </div>
                        </td>
                        <td className="py-4 px-4 font-mono text-[11px]">
                          <div className="text-slate-200">
                            {comp.taxOffice} · {comp.taxNumber}
                          </div>
                          <div className="text-slate-400 truncate max-w-[210px]">{comp.iban}</div>
                        </td>
                        <td className="py-4 px-4">
                          <div className="flex flex-wrap gap-1">
                            {comp.authorizedEmails.map((em) => (
                              <span
                                key={em}
                                className="px-2 py-0.5 rounded bg-slate-900 border border-slate-700 text-[11px] font-mono text-amber-300"
                              >
                                {em}
                              </span>
                            ))}
                          </div>
                        </td>
                        <td className="py-4 px-5 text-right">
                          <button
                            type="button"
                            onClick={() => handleOpenEditCompany(comp)}
                            className="px-3.5 py-2 bg-slate-700 hover:bg-orange-600 text-white rounded-xl text-xs font-bold transition-colors inline-flex items-center gap-1.5 cursor-pointer"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                            <span>Sözleşme Düzenle</span>
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* =====================================================================
            TAB 3: TÜM ŞUBELER MATRİSİ (`venues` YÖNETİMİ - 25+ ŞUBE)
        ===================================================================== */}
        {activeTab === 'branches' && (
          <div className="space-y-4 animate-in fade-in duration-200">
            {/* Filter & Action Toolbar */}
            <div className="bg-slate-800 p-4 rounded-2xl border border-slate-700 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2.5">
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Şube adı, il veya ilçe ara..."
                    className="bg-slate-900 text-white text-xs pl-9 pr-3 py-2.5 rounded-xl border border-slate-700 focus:outline-none focus:border-orange-500 w-56"
                  />
                </div>

                {isSuperAdmin && (
                  <select
                    value={selectedBrandFilter}
                    onChange={(e) => setSelectedBrandFilter(e.target.value)}
                    className="bg-slate-900 text-white text-xs px-3 py-2.5 rounded-xl border border-slate-700 focus:outline-none focus:border-orange-500 cursor-pointer"
                  >
                    <option value="all">Tüm Markalar ({venues.length} Şube)</option>
                    {companies.map((c) => (
                      <option key={c.id} value={c.name}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                )}

                <select
                  value={selectedCityFilter}
                  onChange={(e) => setSelectedCityFilter(e.target.value)}
                  className="bg-slate-900 text-white text-xs px-3 py-2.5 rounded-xl border border-slate-700 focus:outline-none focus:border-orange-500 cursor-pointer"
                >
                  <option value="all">Tüm Şehirler</option>
                  <option value="İstanbul">İstanbul</option>
                  <option value="Ankara">Ankara</option>
                  <option value="İzmir">İzmir</option>
                  <option value="Bursa">Bursa</option>
                  <option value="Antalya">Antalya</option>
                  <option value="Muğla">Muğla (Bodrum)</option>
                  <option value="Adana">Adana</option>
                  <option value="Gaziantep">Gaziantep</option>
                  <option value="Eskişehir">Eskişehir</option>
                  <option value="Kocaeli">Kocaeli</option>
                </select>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs text-slate-400 mr-2">
                  Gösterilen: <strong className="text-white">{visibleVenues.length}</strong> şube
                </span>
                {isSuperAdmin && (
                  <button
                    type="button"
                    onClick={() => setIsBulkImportOpen(true)}
                    className="px-4 py-2.5 bg-slate-700 hover:bg-slate-600 text-white text-xs font-bold rounded-xl border border-slate-600 flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <Upload className="w-4 h-4 text-emerald-400" />
                    <span>Toplu Şube Yükle (CSV / JSON)</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleOpenNewVenueDrawer}
                  className="px-4 py-2.5 bg-orange-600 hover:bg-orange-700 text-white text-xs font-bold rounded-xl flex items-center gap-1.5 transition-colors cursor-pointer shadow-md"
                >
                  <Plus className="w-4 h-4" />
                  <span>+ Yeni Şube Ekle</span>
                </button>
              </div>
            </div>

            {/* Live Branches Table */}
            <div className="bg-slate-800 rounded-3xl border border-slate-700 shadow-xl overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-slate-900/90 text-slate-400 font-bold uppercase tracking-wider border-b border-slate-700">
                      <th className="py-4 px-5">Şube & Marka</th>
                      <th className="py-4 px-4">İl / İlçe</th>
                      <th className="py-4 px-4">Erişim Katmanı</th>
                      <th className="py-4 px-4">Durum</th>
                      <th className="py-4 px-4">Masa Kapasitesi & Kota</th>
                      <th className="py-4 px-4">Toplantı / Hazır Ofis / Sanal Ofis</th>
                      <th className="py-4 px-4">Son Güncelleme</th>
                      <th className="py-4 px-5 text-right">Aksiyon</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-700/60 font-medium">
                    {visibleVenues.map((venue) => {
                      const status = venue.status || 'active';
                      const venueTier = resolveVenuePassTier(venue);
                      const tierBadge = getVenueTierBadgeMeta(venueTier);
                      return (
                        <tr key={venue.id} className="hover:bg-slate-700/40 transition-colors">
                          <td className="py-3.5 px-5">
                            <div className="flex items-center gap-3">
                              <img
                                src={venue.coverImage}
                                alt={venue.name}
                                className="w-11 h-11 rounded-xl object-cover ring-1 ring-slate-700 shrink-0"
                              />
                              <div>
                                <div className="flex items-center gap-2">
                                  <span className="font-display font-bold text-white text-sm">
                                    {venue.name}
                                  </span>
                                  {venue.brandName && (
                                    <span className="text-[10px] font-bold bg-slate-900 text-orange-400 px-2 py-0.5 rounded border border-slate-700">
                                      {venue.brandName}
                                    </span>
                                  )}
                                </div>
                                <p className="text-[11px] text-slate-400 truncate max-w-[260px]">
                                  {venue.address}
                                </p>
                              </div>
                            </div>
                          </td>

                          <td className="py-3.5 px-4">
                            <span className="font-bold text-white">{venue.city}</span>
                            <span className="block text-[11px] text-slate-400">{venue.district}</span>
                          </td>

                          <td className="py-3.5 px-4">
                            <span
                              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold ${
                                venueTier === 'pro'
                                  ? 'bg-amber-400/15 text-amber-300 border border-amber-400/40'
                                  : venueTier === 'plus'
                                    ? 'bg-orange-500/20 text-orange-300 border border-orange-500/40'
                                    : 'bg-slate-700 text-slate-200 border border-slate-600'
                              }`}
                            >
                              {venueTier === 'pro' && <Crown className="w-3 h-3" />}
                              <span>{tierBadge.label}</span>
                            </span>
                          </td>

                          <td className="py-3.5 px-4">
                            {status === 'active' && (
                              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-950 text-emerald-300 border border-emerald-800">
                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                                Aktif
                              </span>
                            )}
                            {status === 'maintenance' && (
                              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold bg-amber-950 text-amber-300 border border-amber-800">
                                Bakımda
                              </span>
                            )}
                            {status === 'closed' && (
                              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold bg-red-950 text-red-300 border border-red-800">
                                Pasif
                              </span>
                            )}
                          </td>

                          <td className="py-3.5 px-4">
                            <div className="space-y-1">
                              <div className="flex items-center justify-between text-[11px]">
                                <span className="font-bold text-white">
                                  {venue.availableHotDesks} / {venue.totalHotDesks} Boş
                                </span>
                                <span className="text-orange-400 font-mono">
                                  Kota: {venue.dailyPassQuota || venue.totalHotDesks}
                                </span>
                              </div>
                              <div className="w-32 bg-slate-900 rounded-full h-1.5 overflow-hidden">
                                <div
                                  className="bg-emerald-500 h-full rounded-full"
                                  style={{
                                    width: `${Math.min(
                                      100,
                                      Math.round(
                                        (venue.availableHotDesks / Math.max(1, venue.totalHotDesks)) * 100
                                      )
                                    )}%`
                                  }}
                                />
                              </div>
                            </div>
                          </td>

                          <td className="py-3.5 px-4 font-mono text-[11px]">
                            <div className="text-slate-200">
                              Toplantı: <strong>₺{venue.hourlyMeetingPrice || 450}/sa</strong>
                            </div>
                            <div className="text-emerald-400">
                              Hazır Ofis: ₺{(venue.monthlyReadyOfficePrice || 26000).toLocaleString('tr-TR')}/ay
                            </div>
                            <div className="text-blue-400">
                              Sanal Ofis: ₺{(venue.monthlyVirtualOfficePrice || 1850).toLocaleString('tr-TR')}/ay
                            </div>
                          </td>

                          <td className="py-3.5 px-4 text-[11px] text-slate-400">
                            {venue.lastModifiedBy ? (
                              <div>
                                <span className="text-emerald-400 font-semibold block">
                                  ✓ {venue.lastModifiedBy}
                                </span>
                                <span className="text-[10px] text-slate-500">
                                  {venue.updatedAt
                                    ? new Date(venue.updatedAt).toLocaleTimeString('tr-TR', {
                                        hour: '2-digit',
                                        minute: '2-digit'
                                      })
                                    : 'Firestore Kayıtlı'}
                                </span>
                              </div>
                            ) : (
                              <span className="text-slate-500">Master Veri (Korunuyor)</span>
                            )}
                          </td>

                          <td className="py-3.5 px-5 text-right">
                            <button
                              type="button"
                              onClick={() => handleOpenEditVenueDrawer(venue)}
                              className="px-3.5 py-2 bg-slate-700 hover:bg-orange-600 text-white rounded-xl text-xs font-bold transition-colors inline-flex items-center gap-1.5 cursor-pointer"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                              <span>Düzenle</span>
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* =====================================================================
            TAB 4: YETKİLENDİRME & HESAP YÖNETİMİ (RBAC - `partner_accounts`)
        ===================================================================== */}
        {activeTab === 'rbac' && isSuperAdmin && (
          <div className="bg-slate-800 rounded-3xl border border-slate-700 shadow-xl overflow-hidden animate-in fade-in duration-200">
            <div className="p-6 border-b border-slate-700 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="font-display text-lg font-extrabold text-white">
                  Partner Yetkilendirme & Hesap Yönetimi (RBAC · `partner_accounts`)
                </h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  Hangi e-posta adresinin hangi ana firmaya veya şubeye erişebileceğini ve modül yetkilerini (`Finans`, `Kapasite`, `İçerik`) yönetin.
                </p>
              </div>
              <button
                type="button"
                onClick={handleOpenNewAccount}
                className="px-4 py-2.5 bg-orange-600 hover:bg-orange-700 text-white text-xs font-bold rounded-xl flex items-center gap-1.5 transition-colors cursor-pointer shrink-0"
              >
                <Plus className="w-4 h-4" />
                <span>+ Yeni Partner Hesabı Ekle</span>
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-900/90 text-slate-400 font-bold uppercase tracking-wider border-b border-slate-700">
                    <th className="py-4 px-5">Yönetici Adı & E-Posta</th>
                    <th className="py-4 px-4">Kimlik Doğrulama</th>
                    <th className="py-4 px-4">Atanan Ofis Firması</th>
                    <th className="py-4 px-4">Yetki Matrisi (RBAC)</th>
                    <th className="py-4 px-5 text-right">İşlemler</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-700/60">
                  {partnerAccounts.map((acc) => (
                    <tr key={acc.id} className="hover:bg-slate-700/40 transition-colors">
                      <td className="py-4 px-5">
                        <div className="font-display font-bold text-white text-sm">{acc.name}</div>
                        <div className="font-mono text-xs text-amber-400">{acc.email}</div>
                      </td>
                      <td className="py-4 px-4">
                        <span className="px-2.5 py-1 rounded-lg bg-emerald-950/70 border border-emerald-800 text-emerald-300 font-semibold text-[11px]">
                          Firebase Auth · Aktif
                        </span>
                      </td>
                      <td className="py-4 px-4">
                        <span className="px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-700 text-white font-bold">
                          {acc.brandName}
                        </span>
                      </td>
                      <td className="py-4 px-4">
                        <div className="flex flex-wrap gap-1.5">
                          <span
                            className={`px-2 py-0.5 rounded text-[11px] font-bold ${
                              acc.canViewFinance
                                ? 'bg-emerald-950 text-emerald-300 border border-emerald-800'
                                : 'bg-slate-900 text-slate-500 border border-slate-800'
                            }`}
                          >
                            {acc.canViewFinance ? '✓ Finans Görebilir' : '✕ Finans Gizli'}
                          </span>
                          <span
                            className={`px-2 py-0.5 rounded text-[11px] font-bold ${
                              acc.canManageCapacity
                                ? 'bg-blue-950 text-blue-300 border border-blue-800'
                                : 'bg-slate-900 text-slate-500 border border-slate-800'
                            }`}
                          >
                            {acc.canManageCapacity ? '✓ Kapasite Yönetir' : '✕ Kapasite Kilitli'}
                          </span>
                          <span
                            className={`px-2 py-0.5 rounded text-[11px] font-bold ${
                              acc.canEditContent
                                ? 'bg-purple-950 text-purple-300 border border-purple-800'
                                : 'bg-slate-900 text-slate-500 border border-slate-800'
                            }`}
                          >
                            {acc.canEditContent ? '✓ İçerik Düzenler' : '✕ İçerik Kilitli'}
                          </span>
                        </div>
                      </td>
                      <td className="py-4 px-5 text-right space-x-2">
                        <button
                          type="button"
                          onClick={() => {
                            setCurrentRoleEmail(acc.email);
                            setActiveTab('branches');
                            showToast(`🏢 ${acc.brandName} (${acc.email}) görünümüne geçildi.`);
                          }}
                          className="px-3 py-1.5 bg-blue-600/20 hover:bg-blue-600 text-blue-300 hover:text-white border border-blue-500/30 rounded-xl text-xs font-bold transition-colors cursor-pointer"
                        >
                          Hesaba Geç
                        </button>
                        <button
                          type="button"
                          onClick={() => handleOpenEditAccount(acc)}
                          className="px-3 py-1.5 bg-slate-700 hover:bg-orange-600 text-white rounded-xl text-xs font-bold transition-colors cursor-pointer"
                        >
                          Yetki Düzenle
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* =====================================================================
            TAB 5: KULLANICILAR, TURNİKE CHECK-IN LOGLARI, LEAD TAKİBİ & MAİL
        ===================================================================== */}
        {activeTab === 'logs_leads' && (
          <div className="space-y-6 animate-in fade-in duration-200">
            {/* Live Subscription & Proforma Orders (`orders`) */}
            <div className="bg-slate-800 rounded-3xl border border-slate-700 p-6 shadow-xl space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <h3 className="font-display text-base font-bold text-white">
                    Abonelik & Kurumsal Proforma Siparişleri (`orders`)
                  </h3>
                  <p className="text-xs text-slate-400">
                    Checkout akışından gelen bireysel abonelik ve kurumsal proforma ön talepleri
                  </p>
                </div>
                <span className="px-2.5 py-1 rounded-full bg-emerald-950 text-emerald-400 border border-emerald-800 text-xs font-bold self-start sm:self-auto">
                  {orders.length} Sipariş Kaydı
                </span>
              </div>

              {orders.length === 0 ? (
                <div className="p-6 rounded-2xl bg-slate-900/70 border border-slate-700/80 text-center text-xs text-slate-400">
                  Henüz kayıtlı abonelik veya proforma siparişi bulunmuyor.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="border-b border-slate-700 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                        <th className="py-2.5 px-3">Referans</th>
                        <th className="py-2.5 px-3">Firma / Müşteri</th>
                        <th className="py-2.5 px-3">Paket & Koltuk</th>
                        <th className="py-2.5 px-3">Toplam Tutar</th>
                        <th className="py-2.5 px-3">Durum</th>
                        {isSuperAdmin && <th className="py-2.5 px-3 text-right">Operasyon Aksiyonu</th>}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-700/60">
                      {orders.map((order) => {
                        const isApproved = order.status === 'approved' || order.status === 'paid' || order.status === 'active';
                        const isCancelled = order.status === 'cancelled';
                        const isBusy = processingOrderId === order.id;

                        return (
                          <tr key={order.id} className="hover:bg-slate-900/50">
                            <td className="py-3 px-3 font-mono font-bold text-orange-400">
                              {order.referenceNo || order.id}
                            </td>
                            <td className="py-3 px-3">
                              <p className="font-bold text-white">
                                {order.companyTitle || order.contactName || 'Bireysel Müşteri'}
                              </p>
                              <p className="text-[11px] text-slate-400">
                                {[order.contactName, order.email, order.phone].filter(Boolean).join(' · ')}
                              </p>
                            </td>
                            <td className="py-3 px-3 text-slate-200">
                              <span className="font-semibold">{order.planName || order.planTier}</span>
                              <span className="text-slate-400 block text-[11px]">
                                {order.seats || 1} kişi · {order.type === 'b2b_proforma' ? 'Kurumsal' : 'Bireysel'}
                              </span>
                              {order.items && order.items.length > 0 && (
                                <div className="flex flex-wrap gap-1 mt-1">
                                  {order.items.map((item) => (
                                    <span
                                      key={item.tier}
                                      className="text-[10px] px-1.5 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700"
                                    >
                                      {item.tierLabel || item.tier}: {item.count}
                                    </span>
                                  ))}
                                </div>
                              )}
                            </td>
                            <td className="py-3 px-3 font-display font-bold text-emerald-400">
                              ₺{Number(order.totalAmount || 0).toLocaleString('tr-TR')}
                            </td>
                            <td className="py-3 px-3">
                              <span
                                className={`inline-flex px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                                  isApproved
                                    ? 'bg-emerald-950 text-emerald-300 border-emerald-800'
                                    : isCancelled
                                      ? 'bg-red-950 text-red-300 border-red-800'
                                      : 'bg-amber-950 text-amber-300 border-amber-800'
                                }`}
                              >
                                {isApproved
                                  ? 'Onaylandı & Aktif'
                                  : isCancelled
                                    ? 'İptal Edildi'
                                    : order.status === 'proforma_sent'
                                      ? 'Proforma İletildi'
                                      : 'Onay Bekliyor'}
                              </span>
                            </td>
                            {isSuperAdmin && (
                              <td className="py-3 px-3 text-right">
                                <div className="inline-flex items-center gap-1.5">
                                  {!isApproved && !isCancelled && (
                                    <button
                                      type="button"
                                      disabled={isBusy}
                                      onClick={() => handleApproveOrderAction(order)}
                                      className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-bold inline-flex items-center gap-1 transition-colors cursor-pointer disabled:opacity-50"
                                    >
                                      <CheckCircle2 className="w-3.5 h-3.5" />
                                      <span>Ödemeyi Onayla &amp; Paketi Aktifleştir</span>
                                    </button>
                                  )}
                                  {!isCancelled && (
                                    <button
                                      type="button"
                                      disabled={isBusy}
                                      onClick={() => handleCancelOrderAction(order.id)}
                                      className="px-2.5 py-1.5 rounded-xl bg-slate-700 hover:bg-red-600 text-slate-200 hover:text-white text-[11px] font-bold inline-flex items-center gap-1 transition-colors cursor-pointer disabled:opacity-50"
                                    >
                                      <XCircle className="w-3.5 h-3.5" />
                                      <span>İptal Et</span>
                                    </button>
                                  )}
                                </div>
                              </td>
                            )}
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Corporate Leads (`leads`) */}
              <div className="lg:col-span-7 bg-slate-800 rounded-3xl border border-slate-700 p-6 shadow-xl space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-display text-base font-bold text-white">
                      Kurumsal Teklif & Mekan Başvuru Talepleri (`leads`)
                    </h3>
                    <p className="text-xs text-slate-400">
                      Şube teklifleri, kurumsal abonelik ön talepleri ve yeni mekan başvurularını yönetin
                    </p>
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-orange-950 text-orange-400 border border-orange-800 text-xs font-bold">
                    {corporateLeads.length} Aktif Lead
                  </span>
                </div>

                {corporateLeads.length === 0 ? (
                  <div className="p-6 rounded-2xl bg-slate-900/70 border border-slate-700/80 text-center text-xs text-slate-400">
                    Henüz kayıtlı teklif veya başvuru talebi bulunmuyor.
                  </div>
                ) : (
                  <div className="space-y-3">
                    {corporateLeads.map((lead) => (
                      <div
                        key={lead.id}
                        className="p-4 rounded-2xl bg-slate-900 border border-slate-700/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                      >
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-display font-bold text-white text-sm">
                              {lead.companyName}
                            </span>
                            {lead.referenceNo && (
                              <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-slate-800 text-orange-300 border border-slate-700">
                                {lead.referenceNo}
                              </span>
                            )}
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-blue-950 text-blue-300 border border-blue-800">
                              {lead.type === 'partner_application'
                                ? 'Mekan Başvurusu'
                                : lead.requestedModel === 'private_office'
                                ? 'Hazır Ofis'
                                : lead.requestedModel === 'virtual_office'
                                ? 'Sanal Ofis'
                                : lead.requestedModel === 'corporate_pass'
                                ? 'Kurumsal Pass'
                                : 'Toplantı Odası'}{' '}
                              · {lead.teamSize} Kişi
                            </span>
                          </div>
                          <p className="text-xs text-amber-400 font-semibold">{lead.targetVenueName}</p>
                          <p className="text-[11px] text-slate-400">
                            İletişim: {lead.contactPerson || lead.contactName} · {lead.contactPhone || lead.phone} ·{' '}
                            {lead.contactEmail || lead.email}
                          </p>
                          {lead.notes && <p className="text-[11px] text-slate-300 italic">"{lead.notes}"</p>}
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <select
                            value={lead.status}
                            onChange={(e) =>
                              updateCorporateLead(lead.id, {
                                status: e.target.value as CorporateLead['status']
                              })
                            }
                            className="bg-slate-800 text-white text-xs font-bold px-3 py-2 rounded-xl border border-slate-600 focus:outline-none focus:border-orange-500 cursor-pointer"
                          >
                            <option value="new">Yeni Talep</option>
                            <option value="contacted">İletişime Geçildi</option>
                            <option value="proposal_sent">Teklif İletildi</option>
                            <option value="won">Sözleşme İmzalandı</option>
                            <option value="lost">İptal / Kapandı</option>
                          </select>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Live Turnstile Check-in Logs */}
              <div className="lg:col-span-5 bg-slate-800 rounded-3xl border border-slate-700 p-6 shadow-xl space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-display text-base font-bold text-white">
                      Canlı QR Check-in Logları
                    </h3>
                    <p className="text-xs text-slate-400">Şu an şubelerde bulunan aktif Listco Pass üyeleri</p>
                  </div>
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
                </div>

                {activeVenueCheckIns.length === 0 ? (
                  <div className="p-5 rounded-2xl bg-slate-900/70 border border-slate-700/80 text-center text-xs text-slate-400">
                    Şu an şubelerde aktif QR girişi bulunmuyor.
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    {activeVenueCheckIns.map((chk) => (
                      <div
                        key={chk.id}
                        className="p-3.5 rounded-2xl bg-slate-900 border border-slate-700/80 flex items-center justify-between gap-3"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <img
                            src={
                              chk.userAvatarUrl ||
                              'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80'
                            }
                            alt={chk.userName}
                            className="w-9 h-9 rounded-full object-cover shrink-0"
                          />
                          <div className="min-w-0">
                            <p className="font-bold text-white text-xs truncate">
                              {chk.userName} ({chk.userCompany})
                            </p>
                            <p className="text-[11px] text-orange-400 truncate">{chk.venueName}</p>
                          </div>
                        </div>
                        <span className="font-mono text-[11px] text-emerald-400 font-bold shrink-0">
                          {chk.deskNumber}
                        </span>
                      </div>
                    ))}
                  </div>
                )}

                {/* Quick Corporate Mail Notification Box */}
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    showToast(
                      `✅ Kurumsal bildirim ${fromAddress} adresinden ${recipientEmail} alıcısına gönderildi.`
                    );
                  }}
                  className="pt-4 border-t border-slate-700 space-y-3"
                >
                  <h4 className="font-display text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                    <Mail className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Hızlı Kurumsal Bildirim / Proforma Gönder</span>
                  </h4>
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      value={fromAddress}
                      onChange={(e) => setFromAddress(e.target.value)}
                      className="px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white"
                      placeholder="Gönderici"
                    />
                    <input
                      type="email"
                      value={recipientEmail}
                      onChange={(e) => setRecipientEmail(e.target.value)}
                      className="px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white"
                      placeholder="Alıcı E-posta"
                    />
                  </div>
                  <input
                    type="text"
                    value={emailSubject}
                    onChange={(e) => setEmailSubject(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white"
                    placeholder="E-posta konusu"
                  />
                  <textarea
                    rows={2}
                    value={emailBody}
                    onChange={(e) => setEmailBody(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white"
                  />
                  <button
                    type="submit"
                    className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition-colors cursor-pointer"
                  >
                    Kurumsal E-Posta Gönder
                  </button>
                </form>
              </div>
            </div>
          </div>
        )}

        {/* =====================================================================
            TAB 6: KULLANICILAR & ABONELİK YÖNETİMİ (`users` KOLEKSİYONU)
        ===================================================================== */}
        {activeTab === 'users' && isSuperAdmin && (
          <div className="bg-slate-800 rounded-3xl border border-slate-700 shadow-xl overflow-hidden animate-in fade-in duration-200">
            <div className="p-6 border-b border-slate-700 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="font-display text-lg font-extrabold text-white">
                  Kayıtlı Kullanıcılar &amp; Abonelik Hakları (`users`)
                </h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  Üyelerin aktif paketini, kalan aylık gün hakkını ve havalimanı lounge hakkını manuel olarak güncelleyin.
                </p>
              </div>
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={userSearchQuery}
                  onChange={(e) => setUserSearchQuery(e.target.value)}
                  placeholder="Ad veya e-posta ara..."
                  className="bg-slate-900 text-white text-xs pl-9 pr-3 py-2.5 rounded-xl border border-slate-700 focus:outline-none focus:border-orange-500 w-60"
                />
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-900/90 text-slate-400 font-bold uppercase tracking-wider border-b border-slate-700">
                    <th className="py-4 px-5">Üye Adı &amp; E-Posta</th>
                    <th className="py-4 px-4">Rol</th>
                    <th className="py-4 px-4">Aktif Paket</th>
                    <th className="py-4 px-4">Durum</th>
                    <th className="py-4 px-4">Kalan Gün</th>
                    <th className="py-4 px-4">Kalan Lounge</th>
                    <th className="py-4 px-5 text-right">İşlem</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-700/60">
                  {allUsers
                    .filter((u) => {
                      if (!userSearchQuery.trim()) return true;
                      const q = userSearchQuery.toLowerCase();
                      return (
                        (u.name || '').toLowerCase().includes(q) ||
                        (u.email || '').toLowerCase().includes(q)
                      );
                    })
                    .map((member) => {
                      const hasPlan = member.activePlan !== null && Boolean(member.activePlan || member.membershipTier);
                      const tier = hasPlan ? normalizePassTier(member.activePlan ?? member.membershipTier) : null;
                      const status = member.subscriptionStatus || member.membershipStatus || 'active';
                      const daysRemaining =
                        typeof member.monthlyDaysRemaining === 'number'
                          ? member.monthlyDaysRemaining
                          : member.dailyPassRemaining ?? 0;
                      const loungeRemaining =
                        typeof member.loungeRightsRemaining === 'number'
                          ? member.loungeRightsRemaining
                          : tier === 'pro'
                            ? Math.max(0, 2 - (member.loungeUsedThisMonth ?? 0))
                            : 0;

                      return (
                        <tr key={member.uid || member.id} className="hover:bg-slate-700/40 transition-colors">
                          <td className="py-3.5 px-5">
                            <p className="font-display font-bold text-white text-sm">{member.name || 'Üye'}</p>
                            <p className="font-mono text-[11px] text-slate-400">{member.email}</p>
                          </td>
                          <td className="py-3.5 px-4">
                            <span className="px-2 py-0.5 rounded bg-slate-900 border border-slate-700 text-[11px] font-bold text-slate-300 uppercase">
                              {member.role || 'member'}
                            </span>
                          </td>
                          <td className="py-3.5 px-4">
                            <span
                              className={`px-2.5 py-1 rounded-lg text-[11px] font-bold ${
                                tier === 'pro'
                                  ? 'bg-amber-400/15 text-amber-300 border border-amber-400/40'
                                  : tier === 'plus'
                                    ? 'bg-orange-500/20 text-orange-300 border border-orange-500/40'
                                    : tier
                                      ? 'bg-slate-700 text-slate-200 border border-slate-600'
                                      : 'bg-slate-900 text-slate-500 border border-slate-800'
                              }`}
                            >
                              {tier ? getPassTierLabel(tier) : 'Paket Yok'}
                            </span>
                          </td>
                          <td className="py-3.5 px-4">
                            <span
                              className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                                status === 'active'
                                  ? 'bg-emerald-950 text-emerald-300 border-emerald-800'
                                  : 'bg-red-950 text-red-300 border-red-800'
                              }`}
                            >
                              {status === 'active' ? 'Aktif' : 'Pasif'}
                            </span>
                          </td>
                          <td className="py-3.5 px-4 font-mono font-bold text-white">
                            {daysRemaining} gün
                          </td>
                          <td className="py-3.5 px-4 font-mono font-bold text-amber-300">
                            {loungeRemaining} hak
                          </td>
                          <td className="py-3.5 px-5 text-right">
                            <button
                              type="button"
                              onClick={() => handleOpenEditMember(member)}
                              className="px-3.5 py-2 bg-slate-700 hover:bg-orange-600 text-white rounded-xl text-xs font-bold transition-colors inline-flex items-center gap-1.5 cursor-pointer"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                              <span>Paketi Düzenle</span>
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                </tbody>
              </table>
              {allUsers.length === 0 && (
                <div className="p-8 text-center text-xs text-slate-400">
                  Firestore `users` koleksiyonunda kayıtlı kullanıcı bulunamadı.
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* =====================================================================
          SLIDE-OVER DRAWER FOR EDITING OR CREATING A VENUE (`venues/{venueId}`)
      ===================================================================== */}
      {isVenueDrawerOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/75 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="w-full max-w-2xl bg-slate-900 border-l border-slate-700 h-full flex flex-col justify-between overflow-y-auto p-6 sm:p-8 shadow-2xl space-y-6">
            <div className="space-y-6">
              {/* Drawer Header */}
              <div className="flex items-center justify-between border-b border-slate-800 pb-4">
                <div>
                  <span className="text-[10px] font-mono uppercase tracking-wider text-orange-400 bg-orange-950/80 px-2.5 py-0.5 rounded border border-orange-800">
                    {isCreatingNewVenue ? 'YENİ ŞUBE EKLE (FIRESTORE)' : `ŞUBE DÜZENLE · ${editingVenueId}`}
                  </span>
                  <h3 className="font-display text-lg font-extrabold text-white mt-1">
                    {isCreatingNewVenue ? 'Yeni Coworking Şubesi Oluştur' : vName}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setIsVenueDrawerOpen(false)}
                  className="p-2 rounded-xl bg-slate-800 text-slate-400 hover:text-white"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Drawer Form */}
              <form id="venue-drawer-form" onSubmit={handleSaveVenueDrawer} className="space-y-5 text-xs">
                {/* 1. Basic Identity, Status & Listco Pass Access Tier */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="sm:col-span-2">
                    <label className="block font-bold text-slate-300 uppercase mb-1">Şube Adı *</label>
                    <input
                      type="text"
                      required
                      value={vName}
                      onChange={(e) => setVName(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white font-semibold focus:outline-none focus:border-orange-500"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-300 uppercase mb-1">Yayın Durumu</label>
                    <select
                      value={vStatus}
                      onChange={(e) => setVStatus(e.target.value as any)}
                      className="w-full px-3 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white font-bold focus:outline-none focus:border-orange-500"
                    >
                      <option value="active">🟢 Aktif (Yayında)</option>
                      <option value="maintenance">🟡 Bakımda</option>
                      <option value="closed">🔴 Pasif (Gizli)</option>
                    </select>
                  </div>
                </div>

                {/* Listco Pass Access Tier (`passTier`) Selector */}
                <div className="p-4 rounded-2xl bg-slate-800/80 border border-orange-500/30 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <label className="text-[11px] font-bold text-orange-400 uppercase tracking-wider">
                      Listco Pass Erişim Katmanı (`passTier`)
                    </label>
                    <span className="text-[10px] text-slate-400">
                      Turnike QR kilidi ve Keşfet filtresi bu alana göre çalışır
                    </span>
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    {(
                      [
                        { id: 'standart', label: 'Listco Standart', desc: 'Tüm paketlere açık' },
                        { id: 'plus', label: 'Listco Plus', desc: 'Plus, Nomad & Pro' },
                        { id: 'pro', label: 'Listco Pro', desc: 'Yalnızca Pro üyeler' }
                      ] as { id: VenuePassTier; label: string; desc: string }[]
                    ).map((tierOpt) => {
                      const active = vPassTier === tierOpt.id;
                      return (
                        <button
                          key={tierOpt.id}
                          type="button"
                          onClick={() => setVPassTier(tierOpt.id)}
                          className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                            active
                              ? tierOpt.id === 'pro'
                                ? 'bg-amber-400/15 border-amber-400 text-amber-300'
                                : tierOpt.id === 'plus'
                                  ? 'bg-orange-600/20 border-orange-500 text-orange-300'
                                  : 'bg-slate-700 border-white text-white'
                              : 'bg-slate-900 border-slate-700 text-slate-400 hover:border-slate-500'
                          }`}
                        >
                          <div className="font-display font-bold text-xs">{tierOpt.label}</div>
                          <div className="text-[10px] opacity-80 mt-0.5">{tierOpt.desc}</div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Brand, City, District, Open Hours */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div>
                    <label className="block font-bold text-slate-300 uppercase mb-1">Ana Firma</label>
                    <select
                      value={vCompanyId}
                      onChange={(e) => {
                        setVCompanyId(e.target.value);
                        const found = companies.find((c) => c.id === e.target.value);
                        if (found) setVBrandName(found.name);
                      }}
                      className="w-full px-3 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white font-semibold"
                    >
                      {companies.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block font-bold text-slate-300 uppercase mb-1">Şehir (İl)</label>
                    <select
                      value={vCity}
                      onChange={(e) => setVCity(e.target.value)}
                      className="w-full px-3 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white font-semibold"
                    >
                      <option value="İstanbul">İstanbul</option>
                      <option value="Ankara">Ankara</option>
                      <option value="İzmir">İzmir</option>
                      <option value="Bursa">Bursa</option>
                      <option value="Antalya">Antalya</option>
                      <option value="Eskişehir">Eskişehir</option>
                      <option value="Kocaeli">Kocaeli</option>
                      <option value="Muğla">Muğla</option>
                    </select>
                  </div>
                  <div>
                    <label className="block font-bold text-slate-300 uppercase mb-1">İlçe / Semt</label>
                    <input
                      type="text"
                      value={vDistrict}
                      onChange={(e) => setVDistrict(e.target.value)}
                      className="w-full px-3 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white font-semibold"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-300 uppercase mb-1">Açılış Saatleri</label>
                    <input
                      type="text"
                      value={vOpenHours}
                      onChange={(e) => setVOpenHours(e.target.value)}
                      className="w-full px-3 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white font-semibold"
                    />
                  </div>
                </div>

                {/* Full Address & Description */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-bold text-slate-300 uppercase mb-1">Açık Adres</label>
                    <input
                      type="text"
                      value={vAddress}
                      onChange={(e) => setVAddress(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-300 uppercase mb-1">Şube Açıklaması</label>
                    <input
                      type="text"
                      value={vDescription}
                      onChange={(e) => setVDescription(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white"
                    />
                  </div>
                </div>

                {/* Capacities & Quotas */}
                <div className="p-4 rounded-2xl bg-slate-800/80 border border-slate-700 space-y-3">
                  <span className="text-[11px] font-bold text-orange-400 uppercase tracking-wider block">
                    Kapasite, Günlük Pass Kotası & Donanım Metrikleri
                  </span>
                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                    <div>
                      <label className="block text-[11px] text-slate-400 mb-1">Boş Masa</label>
                      <input
                        type="number"
                        value={vAvailableDesks}
                        onChange={(e) => setVAvailableDesks(Number(e.target.value))}
                        className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-emerald-400 font-bold"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] text-slate-400 mb-1">Toplam Masa</label>
                      <input
                        type="number"
                        value={vTotalDesks}
                        onChange={(e) => setVTotalDesks(Number(e.target.value))}
                        className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white font-bold"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] text-slate-400 mb-1">Günlük Pass Kotası</label>
                      <input
                        type="number"
                        value={vDailyPassQuota}
                        onChange={(e) => setVDailyPassQuota(Number(e.target.value))}
                        className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-orange-400 font-bold"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] text-slate-400 mb-1">Fiber Hız (Mbps)</label>
                      <input
                        type="number"
                        value={vSpeedMbps}
                        onChange={(e) => setVSpeedMbps(Number(e.target.value))}
                        className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-blue-400 font-bold"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] text-slate-400 mb-1">Akustik (dB)</label>
                      <input
                        type="number"
                        value={vNoiseDb}
                        onChange={(e) => setVNoiseDb(Number(e.target.value))}
                        className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white font-bold"
                      />
                    </div>
                  </div>
                </div>

                {/* Pricing Matrix */}
                <div className="p-4 rounded-2xl bg-slate-800/80 border border-slate-700 space-y-3">
                  <span className="text-[11px] font-bold text-emerald-400 uppercase tracking-wider block">
                    Fiyatlandırma (Toplantı Odası, Hazır Ofis, Sanal Ofis & Günlük Giriş)
                  </span>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <div>
                      <label className="block text-[11px] text-slate-400 mb-1">Saatlik Toplantı (₺)</label>
                      <input
                        type="number"
                        value={vHourlyMeetingPrice}
                        onChange={(e) => setVHourlyMeetingPrice(Number(e.target.value))}
                        className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white font-bold"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] text-slate-400 mb-1">Günlük Misafir (₺)</label>
                      <input
                        type="number"
                        value={vDailyGuestPrice}
                        onChange={(e) => setVDailyGuestPrice(Number(e.target.value))}
                        className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white font-bold"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] text-slate-400 mb-1">Hazır Ofis Başlangıç (₺/Ay)</label>
                      <input
                        type="number"
                        value={vMonthlyReadyOfficePrice}
                        onChange={(e) => setVMonthlyReadyOfficePrice(Number(e.target.value))}
                        className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-emerald-400 font-bold"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] text-slate-400 mb-1">Sanal Ofis (₺/Ay)</label>
                      <input
                        type="number"
                        value={vMonthlyVirtualOfficePrice}
                        onChange={(e) => setVMonthlyVirtualOfficePrice(Number(e.target.value))}
                        className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-blue-400 font-bold"
                      />
                    </div>
                  </div>
                </div>

                {/* Supported Workspace Models & Amenities */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="p-3.5 rounded-2xl bg-slate-800/80 border border-slate-700 space-y-2">
                    <span className="text-[11px] font-bold text-slate-300 uppercase block">
                      Desteklenen Çalışma Modelleri
                    </span>
                    <div className="grid grid-cols-2 gap-2">
                      {(
                        [
                          { id: 'listco_pass', label: '⚡ Listco Pass' },
                          { id: 'private_office', label: '🏢 Hazır Ofis' },
                          { id: 'meeting_room', label: '👥 Toplantı Odası' },
                          { id: 'virtual_office', label: '🛡️ Sanal Ofis' }
                        ] as { id: SupportedWorkspaceModel; label: string }[]
                      ).map((m) => (
                        <label
                          key={m.id}
                          className="flex items-center gap-2 p-2 rounded-lg bg-slate-900 border border-slate-700 cursor-pointer"
                        >
                          <input
                            type="checkbox"
                            checked={vSupportedModels.includes(m.id)}
                            onChange={() => toggleSupportedModel(m.id)}
                            className="accent-orange-500"
                          />
                          <span>{m.label}</span>
                        </label>
                      ))}
                    </div>
                  </div>

                  <div className="p-3.5 rounded-2xl bg-slate-800/80 border border-slate-700 space-y-2">
                    <span className="text-[11px] font-bold text-slate-300 uppercase block">
                      Şube İmkanları (Features)
                    </span>
                    <div className="grid grid-cols-2 gap-1.5">
                      <label className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          checked={vBarista}
                          onChange={(e) => setVBarista(e.target.checked)}
                          className="accent-orange-500"
                        />
                        <span>Barista Kahve</span>
                      </label>
                      <label className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          checked={vFiber}
                          onChange={(e) => setVFiber(e.target.checked)}
                          className="accent-orange-500"
                        />
                        <span>Gigabit Fiber</span>
                      </label>
                      <label className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          checked={vBooths}
                          onChange={(e) => setVBooths(e.target.checked)}
                          className="accent-orange-500"
                        />
                        <span>Sessiz Kabin</span>
                      </label>
                      <label className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          checked={vParking}
                          onChange={(e) => setVParking(e.target.checked)}
                          className="accent-orange-500"
                        />
                        <span>Otopark / Vale</span>
                      </label>
                      <label className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          checked={vTerrace}
                          onChange={(e) => setVTerrace(e.target.checked)}
                          className="accent-orange-500"
                        />
                        <span>Açık Teras</span>
                      </label>
                      <label className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          checked={vLounge}
                          onChange={(e) => setVLounge(e.target.checked)}
                          className="accent-orange-500"
                        />
                        <span>VIP Lounge</span>
                      </label>
                    </div>
                  </div>
                </div>

                {/* Photos & Perks */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-bold text-slate-300 uppercase mb-1">
                      Kapak Fotoğrafı URL
                    </label>
                    <input
                      type="url"
                      value={vCoverImage}
                      onChange={(e) => setVCoverImage(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-300 uppercase mb-1">
                      Öne Çıkan Rozetler (Virgülle ayırın)
                    </label>
                    <input
                      type="text"
                      value={vPerksText}
                      onChange={(e) => setVPerksText(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white"
                    />
                  </div>
                </div>

                {/* Floor Manager & Active Campaign */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block font-bold text-slate-300 uppercase mb-1">
                      Şube Sorumlusu
                    </label>
                    <input
                      type="text"
                      value={vFloorManagerName}
                      onChange={(e) => setVFloorManagerName(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-300 uppercase mb-1">Telefon</label>
                    <input
                      type="text"
                      value={vFloorManagerPhone}
                      onChange={(e) => setVFloorManagerPhone(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-300 uppercase mb-1">
                      Aktif Kampanya Başlığı
                    </label>
                    <input
                      type="text"
                      value={vCampaignTitle}
                      onChange={(e) => setVCampaignTitle(e.target.value)}
                      placeholder="Örn: Toplantı odalarında %25 indirim"
                      className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white"
                    />
                  </div>
                </div>
              </form>
            </div>

            {/* Sticky Save Actions */}
            <div className="pt-4 border-t border-slate-800 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setIsVenueDrawerOpen(false)}
                className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold"
              >
                İptal
              </button>
              <button
                type="submit"
                form="venue-drawer-form"
                className="px-6 py-2.5 rounded-xl bg-orange-600 hover:bg-orange-700 text-white text-xs font-bold flex items-center gap-2 shadow-lg cursor-pointer"
              >
                <Save className="w-4 h-4" />
                <span>Değişiklikleri Firestore'a Kalıcı Kaydet</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
          MODAL FOR EDITING / CREATING AN OFFICE COMPANY (`companies/{companyId}`)
      ===================================================================== */}
      {isCompanyModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-xs p-4">
          <div className="w-full max-w-xl bg-slate-900 border border-slate-700 rounded-3xl p-6 sm:p-8 shadow-2xl space-y-5">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="font-display text-lg font-extrabold text-white">
                {isCreatingCompany ? 'Yeni Ofis Firması Ekle' : `${compBrandName} Sözleşme & Finans Ayarları`}
              </h3>
              <button
                type="button"
                onClick={() => setIsCompanyModalOpen(false)}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveCompany} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-300 uppercase mb-1">Marka Adı *</label>
                  <input
                    type="text"
                    required
                    value={compBrandName}
                    onChange={(e) => setCompBrandName(e.target.value)}
                    placeholder="Örn: Workinton"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white font-bold"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-300 uppercase mb-1">Resmi Ticari Ünvan *</label>
                  <input
                    type="text"
                    required
                    value={compLegalTitle}
                    onChange={(e) => setCompLegalTitle(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div>
                  <label className="block font-bold text-slate-300 uppercase mb-1">Komisyon (%)</label>
                  <input
                    type="number"
                    value={compCommissionRate}
                    onChange={(e) => setCompCommissionRate(Number(e.target.value))}
                    className="w-full px-3 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-orange-400 font-bold"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-300 uppercase mb-1">Giriş Başı (₺)</label>
                  <input
                    type="number"
                    value={compUnitCheckInFee}
                    onChange={(e) => setCompUnitCheckInFee(Number(e.target.value))}
                    className="w-full px-3 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-emerald-400 font-bold"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-300 uppercase mb-1">Vergi Dairesi</label>
                  <input
                    type="text"
                    value={compTaxOffice}
                    onChange={(e) => setCompTaxOffice(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-300 uppercase mb-1">Vergi No (VKN)</label>
                  <input
                    type="text"
                    value={compTaxNumber}
                    onChange={(e) => setCompTaxNumber(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-300 uppercase mb-1">Kurumsal IBAN</label>
                <input
                  type="text"
                  value={compIban}
                  onChange={(e) => setCompIban(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white font-mono"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-300 uppercase mb-1">
                  Yetkili E-Posta Adresleri (Virgülle ayırın)
                </label>
                <input
                  type="text"
                  value={compEmailsText}
                  onChange={(e) => setCompEmailsText(e.target.value)}
                  placeholder="yonetim@workinton.com, finans@workinton.com"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-amber-300 font-mono"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-300 uppercase mb-1">Merkez Şehir</label>
                  <input
                    type="text"
                    value={compHeadquartersCity}
                    onChange={(e) => setCompHeadquartersCity(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-300 uppercase mb-1">Yetkili Telefon</label>
                  <input
                    type="text"
                    value={compContactPhone}
                    onChange={(e) => setCompContactPhone(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white"
                  />
                </div>
              </div>

              <div className="pt-3 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsCompanyModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl bg-slate-800 text-slate-300 font-bold"
                >
                  İptal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-orange-600 hover:bg-orange-700 text-white font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  <Save className="w-4 h-4" />
                  <span>Firestore'a Kaydet</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* =====================================================================
          MODAL FOR EDITING / CREATING PARTNER ACCOUNT (`partner_accounts`)
      ===================================================================== */}
      {isAccountModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-xs p-4">
          <div className="w-full max-w-lg bg-slate-900 border border-slate-700 rounded-3xl p-6 sm:p-8 shadow-2xl space-y-5">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="font-display text-lg font-extrabold text-white">
                {isCreatingAccount ? 'Yeni Partner Yönetici Hesabı' : 'Partner Yetkilerini (RBAC) Düzenle'}
              </h3>
              <button
                type="button"
                onClick={() => setIsAccountModalOpen(false)}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveAccount} className="space-y-4 text-xs">
              <div>
                <label className="block font-bold text-slate-300 uppercase mb-1">Yönetici Adı Soyadı *</label>
                <input
                  type="text"
                  required
                  value={accName}
                  onChange={(e) => setAccName(e.target.value)}
                  placeholder="Örn: Workinton Genel Müdürlük"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-300 uppercase mb-1">Giriş E-Posta *</label>
                  <input
                    type="email"
                    required
                    value={accEmail}
                    onChange={(e) => setAccEmail(e.target.value)}
                    placeholder="yonetim@workinton.com"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-amber-300 font-mono"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-300 uppercase mb-1">Kimlik Doğrulama</label>
                  <div className="w-full px-3.5 py-2.5 rounded-xl bg-slate-800/60 border border-slate-700 text-emerald-300 text-[11px] font-semibold">
                    Firebase Auth (E-Posta / Google OAuth)
                  </div>
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-300 uppercase mb-1">Bağlı Olduğu Ana Ofis Firması</label>
                <select
                  value={accCompanyId}
                  onChange={(e) => setAccCompanyId(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white font-bold"
                >
                  {companies.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} ({c.commercialTitle})
                    </option>
                  ))}
                </select>
              </div>

              <div className="p-4 rounded-2xl bg-slate-800 border border-slate-700 space-y-2.5">
                <span className="text-[11px] font-bold text-orange-400 uppercase block">
                  Modül Erişim Yetkileri (RBAC)
                </span>
                <label className="flex items-center gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={accCanViewFinance}
                    onChange={(e) => setAccCanViewFinance(e.target.checked)}
                    className="w-4 h-4 accent-orange-500"
                  />
                  <span>Finansal Ciro, Hak Ediş ve Fatura Raporlarını Görebilir</span>
                </label>
                <label className="flex items-center gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={accCanManageCapacity}
                    onChange={(e) => setAccCanManageCapacity(e.target.checked)}
                    className="w-4 h-4 accent-orange-500"
                  />
                  <span>Anlık Masa Kapasitesi, Günlük Pass Kotası ve Fiyatları Yönetebilir</span>
                </label>
                <label className="flex items-center gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={accCanEditContent}
                    onChange={(e) => setAccCanEditContent(e.target.checked)}
                    className="w-4 h-4 accent-orange-500"
                  />
                  <span>Şube Fotoğraflarını, Açıklamalarını ve Kampanyalarını Düzenleyebilir</span>
                </label>
              </div>

              <div className="pt-3 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsAccountModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl bg-slate-800 text-slate-300 font-bold"
                >
                  İptal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-orange-600 hover:bg-orange-700 text-white font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  <Save className="w-4 h-4" />
                  <span>Yetkileri Firestore'a Kaydet</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* =====================================================================
          MODAL FOR EDITING USER SUBSCRIPTION & QUOTAS (`users/{uid}`)
      ===================================================================== */}
      {editingMember && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-xs p-4">
          <div className="w-full max-w-md bg-slate-900 border border-slate-700 rounded-3xl p-6 sm:p-7 shadow-2xl space-y-5">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div>
                <h3 className="font-display text-base font-extrabold text-white">
                  Üye Paket &amp; Kota Düzenle
                </h3>
                <p className="text-[11px] text-slate-400 font-mono mt-0.5">
                  {editingMember.name} · {editingMember.email}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setEditingMember(null)}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveMemberSubscription} className="space-y-4 text-xs">
              <div>
                <label className="block font-bold text-slate-300 uppercase mb-1">
                  Aktif Paket (`activePlan`)
                </label>
                <select
                  value={editMemberPlan}
                  onChange={(e) => handleMemberPlanSelectChange(e.target.value as PassTier | 'none')}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white font-bold"
                >
                  <option value="standart">Listco Standart (8 Gün)</option>
                  <option value="plus">Listco Plus (15 Gün)</option>
                  <option value="pro">Listco Pro (30 Gün + 2 Lounge)</option>
                  <option value="nomad">Nomad Weekly Pass (7 Gün)</option>
                  <option value="none">Paket Yok (Pasif)</option>
                </select>
              </div>

              <div>
                <label className="block font-bold text-slate-300 uppercase mb-1">
                  Abonelik Durumu (`subscriptionStatus`)
                </label>
                <select
                  value={editMemberStatus}
                  onChange={(e) => setEditMemberStatus(e.target.value as 'active' | 'inactive')}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white font-bold"
                >
                  <option value="active">🟢 Aktif</option>
                  <option value="inactive">🔴 Pasif</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-300 uppercase mb-1">
                    Kalan Gün Hakkı
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="999"
                    value={editMemberDays}
                    onChange={(e) => setEditMemberDays(Number(e.target.value))}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-emerald-400 font-bold"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-300 uppercase mb-1">
                    Kalan Lounge Hakkı
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="20"
                    value={editMemberLounge}
                    onChange={(e) => setEditMemberLounge(Number(e.target.value))}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-amber-300 font-bold"
                  />
                </div>
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setEditingMember(null)}
                  className="px-4 py-2.5 rounded-xl bg-slate-800 text-slate-300 font-bold"
                >
                  İptal
                </button>
                <button
                  type="submit"
                  disabled={isSavingMember}
                  className="px-5 py-2.5 rounded-xl bg-orange-600 hover:bg-orange-700 text-white font-bold flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                >
                  <Save className="w-4 h-4" />
                  <span>{isSavingMember ? 'Kaydediliyor...' : "Firestore'a Kaydet"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* BULK CSV / JSON VENUE IMPORT MODAL */}
      <BulkVenueImportModal
        isOpen={isBulkImportOpen}
        onClose={() => setIsBulkImportOpen(false)}
        existingVenues={venues}
        companies={companies}
        importedBy={currentRoleEmail}
        onImportComplete={({ insertedCount, skippedCount }) => {
          showToast(
            `✅ ${insertedCount} yeni şube Firestore'a eklendi${
              skippedCount > 0 ? ` (${skippedCount} mevcut şube korunarak atlandı)` : ''
            }.`
          );
        }}
      />
    </div>
  );
};
