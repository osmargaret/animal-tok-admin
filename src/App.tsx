import React, { useState, useEffect } from 'react';
import { io } from 'socket.io-client';
import { 
  LayoutDashboard, 
  Users, 
  PawPrint, 
  Settings, 
  Bell, 
  Search, 
  CheckCircle2, 
  Trash2, 
  Video, 
  ShoppingBag, 
  Calendar, 
  RefreshCw,
  TrendingUp,
  Heart,
  AlertTriangle,
  ShieldAlert,
  FileText,
  UserX,
  UserCheck,
  UserPlus,
  Mail,
  Key,
  ShieldCheck,
  Check,
  Eye,
  Play,
  X,
  MapPin,
  Megaphone,
  Music,
  Plus,
  ExternalLink,
  Pause,
  Upload,
  Edit3,
  DollarSign
} from 'lucide-react';

// Backend API URL — set VITE_API_URL in Vercel env vars to your Render backend URL
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const API_URL: string = (import.meta as any).env?.VITE_API_URL || 'http://localhost:5000';


interface Animal {
  id: string;
  name: string;
  username: string;
  avatar: string;
  coverImage?: string;
  breed: string;
  age?: string;
  location?: string;
  bio?: string;
  handlerName: string;
  followersCount?: number;
  followers?: number;
  photos?: string[];
  isVerified?: boolean;
}

interface UserItem {
  id: string;
  name: string;
  username: string;
  email: string;
  role: string;
  status?: 'active' | 'suspended' | 'banned';
  subscriptionPlan: string;
}

interface PostItem {
  id: string;
  animalId?: string;
  animalName: string;
  animalAvatar: string;
  videoUrl?: string;
  imageUrl?: string;
  caption: string;
  likesCount: number;
  commentsCount: number;
  sharesCount?: number;
  isSuspended?: boolean;
  suspensionReason?: string;
  suspendedAt?: string;
  createdAt: string;
}

interface ProductItem {
  id: string;
  title: string;
  price: number;
  currency: string;
  category: string;
  sellerName: string;
  image?: string;
  description?: string;
  inStock?: boolean;
  approvalStatus?: 'pending' | 'approved' | 'rejected';
}

interface ServiceItem {
  id: string;
  title: string;
  providerName: string;
  category: string;
  price: string;
  image?: string;
  location?: string;
  description?: string;
  approvalStatus?: 'pending' | 'approved' | 'rejected';
}

interface EventItem {
  id: string;
  title: string;
  date: string;
  time?: string;
  location: string;
  category: string;
  petType?: string;
  image?: string;
  attendeesCount?: number;
  organizerName?: string;
  isPaid?: boolean;
  ticketPrice?: string;
  capacity?: number;
  status?: string;
}

interface ReportItem {
  id: string;
  targetType: string;
  targetId: string;
  targetTitle: string;
  reason: string;
  reporterName: string;
  status: 'pending' | 'resolved' | 'dismissed';
  createdAt: string;
}

interface AuditLog {
  id: string;
  adminName: string;
  action: string;
  details: string;
  timestamp: string;
}

interface TeamMember {
  id: string;
  name: string;
  email: string;
  role: string;
  status: string;
  invitedAt: string;
}

interface AdItem {
  id: string;
  title: string;
  advertiserName: string;
  advertiserAvatar: string;
  adType: 'video' | 'image' | 'audio';
  mediaUrl: string;
  caption: string;
  category: string;
  sponsorBadge: string;
  ctaText: string;
  ctaUrl: string;
  ctaPrice?: string;
  status: 'active' | 'paused' | 'completed';
  targetType?: 'external' | 'post' | 'product' | 'event' | 'service' | 'sound';
  targetId?: string;
  placements?: ('feed' | 'explore')[];
  impressions: number;
  views?: number;
  clicks: number;
  billingModel?: 'click' | 'view' | 'impression';
  currency?: 'NGN' | 'USD';
  unitRate?: number;
  spendAccrued?: number;
  budgetCap?: number;
  chargeThreshold?: number;
  createdAt: string;
}

type BillingModelKey = 'click' | 'view' | 'impression';
type CurrencyKey = 'NGN' | 'USD';

interface AdModelDraft {
  label: string;
  description: string;
  ratesCsv: string;
  defaultRate: string;
}

interface CurrencyPricingDraft {
  currency: CurrencyKey;
  symbol: string;
  verifyAmount: string;
  threshold: string;
  minCharge: string;
  budgetsCsv: string;
  tokenPrice: string;
  tokensPer100Reach: string;
  tokenPacksCsv: string;
  models: Record<BillingModelKey, AdModelDraft>;
}

type AdPricingDraftMap = Record<CurrencyKey, CurrencyPricingDraft>;

const FALLBACK_AD_PRICING = {
  NGN: {
    currency: 'NGN' as const,
    symbol: '₦',
    verifyAmount: 100,
    threshold: 2500,
    minCharge: 100,
    budgets: [2500, 5000, 10000, 25000],
    tokenPrice: 25,
    tokensPer100Reach: 10,
    tokenPacks: [100, 250, 500, 1000],
    models: {
      click: {
        label: 'Pay Per Click (CPC)',
        description: 'Debited only when someone taps to view or buy',
        rates: [25, 50, 100],
        defaultRate: 50,
      },
      view: {
        label: 'Pay Per Video View (CPV)',
        description: 'Debited when users watch your promoted video',
        rates: [5, 10, 20],
        defaultRate: 10,
      },
      impression: {
        label: 'Pay Per Impression',
        description: 'Broad reach across Home Feed & Explore',
        rates: [3, 6, 12],
        defaultRate: 6,
      },
    },
  },
  USD: {
    currency: 'USD' as const,
    symbol: '$',
    verifyAmount: 1,
    threshold: 10,
    minCharge: 1,
    budgets: [10, 25, 50, 100],
    tokenPrice: 0.05,
    tokensPer100Reach: 10,
    tokenPacks: [100, 250, 500, 1000],
    models: {
      click: {
        label: 'Pay Per Click (CPC)',
        description: 'Debited only when someone taps to view or buy',
        rates: [0.05, 0.1, 0.25],
        defaultRate: 0.1,
      },
      view: {
        label: 'Pay Per Video View (CPV)',
        description: 'Debited when users watch your promoted video',
        rates: [0.01, 0.02, 0.05],
        defaultRate: 0.02,
      },
      impression: {
        label: 'Pay Per Impression',
        description: 'Broad reach across Home Feed & Explore',
        rates: [0.005, 0.01, 0.025],
        defaultRate: 0.01,
      },
    },
  },
};

function pricingToDraft(raw: any): AdPricingDraftMap {
  const out: any = {};
  for (const curr of ['NGN', 'USD'] as const) {
    const src = raw?.[curr] || FALLBACK_AD_PRICING[curr];
    const def = FALLBACK_AD_PRICING[curr];
    const models: any = {};
    for (const m of ['click', 'view', 'impression'] as const) {
      const mSrc = src?.models?.[m] || def.models[m];
      const rates =
        Array.isArray(mSrc.rates) && mSrc.rates.length > 0 ? mSrc.rates : def.models[m].rates;
      models[m] = {
        label: mSrc.label || def.models[m].label,
        description: mSrc.description || def.models[m].description,
        ratesCsv: rates.join(', '),
        defaultRate: String(mSrc.defaultRate ?? def.models[m].defaultRate),
      };
    }
    const budgets =
      Array.isArray(src.budgets) && src.budgets.length > 0 ? src.budgets : def.budgets;
    const tokenPacks =
      Array.isArray(src.tokenPacks) && src.tokenPacks.length > 0 ? src.tokenPacks : def.tokenPacks;
    out[curr] = {
      currency: curr,
      symbol: src.symbol || def.symbol,
      verifyAmount: String(src.verifyAmount ?? def.verifyAmount),
      threshold: String(src.threshold ?? def.threshold),
      minCharge: String(src.minCharge ?? def.minCharge),
      budgetsCsv: budgets.join(', '),
      tokenPrice: String(src.tokenPrice ?? def.tokenPrice),
      tokensPer100Reach: String(src.tokensPer100Reach ?? def.tokensPer100Reach),
      tokenPacksCsv: tokenPacks.join(', '),
      models,
    };
  }
  return out;
}

function parsePositiveCsv(csv: string): number[] {
  return Array.from(
    new Set(
      csv
        .split(',')
        .map((s) => Number(s.trim()))
        .filter((n) => Number.isFinite(n) && n > 0)
    )
  ).sort((a, b) => a - b);
}

function draftToPricingPayload(draft: AdPricingDraftMap) {
  const payload: any = {};
  for (const curr of ['NGN', 'USD'] as const) {
    const c = draft[curr];
    const verifyAmount = Number(c.verifyAmount);
    const threshold = Number(c.threshold);
    const minCharge = Number(c.minCharge);
    const budgets = parsePositiveCsv(c.budgetsCsv);
    const tokenPrice = Number(c.tokenPrice);
    const tokensPer100Reach = Number(c.tokensPer100Reach);
    const tokenPacks = parsePositiveCsv(c.tokenPacksCsv).map((n) => Math.max(10, Math.round(n)));
    if (!Number.isFinite(verifyAmount) || verifyAmount <= 0) {
      throw new Error(`${curr}: Card verification hold must be greater than 0.`);
    }
    if (!Number.isFinite(threshold) || threshold <= 0) {
      throw new Error(`${curr}: Auto-charge threshold must be greater than 0.`);
    }
    if (!Number.isFinite(minCharge) || minCharge <= 0) {
      throw new Error(`${curr}: Minimum charge must be greater than 0.`);
    }
    if (budgets.length === 0) {
      throw new Error(`${curr}: Enter at least one valid budget preset.`);
    }
    if (!Number.isFinite(tokenPrice) || tokenPrice <= 0) {
      throw new Error(`${curr}: Token unit price must be greater than 0.`);
    }
    if (!Number.isFinite(tokensPer100Reach) || tokensPer100Reach < 1) {
      throw new Error(`${curr}: Tokens per 100 reach must be at least 1.`);
    }
    if (tokenPacks.length === 0) {
      throw new Error(`${curr}: Enter at least one valid token pack preset.`);
    }

    const models: any = {};
    for (const m of ['click', 'view', 'impression'] as const) {
      const mDraft = c.models[m];
      const rates = parsePositiveCsv(mDraft.ratesCsv);
      const defaultRate = Number(mDraft.defaultRate);
      if (rates.length === 0) {
        throw new Error(`${curr} (${m.toUpperCase()}): Enter at least one valid rate tier.`);
      }
      if (!Number.isFinite(defaultRate) || defaultRate <= 0) {
        throw new Error(`${curr} (${m.toUpperCase()}): Default rate must be greater than 0.`);
      }
      models[m] = {
        label: mDraft.label.trim() || FALLBACK_AD_PRICING[curr].models[m].label,
        description: mDraft.description.trim() || FALLBACK_AD_PRICING[curr].models[m].description,
        rates,
        defaultRate,
      };
    }

    payload[curr] = {
      verifyAmount,
      threshold,
      minCharge,
      budgets,
      tokenPrice,
      tokensPer100Reach: Math.round(tokensPer100Reach),
      tokenPacks,
      models,
    };
  }
  return payload;
}

interface SoundItem {
  id: string;
  title: string;
  artist: string;
  duration: string;
  category: string;
  isPromoted: boolean;
  sponsorBadge?: string;
  coverUrl: string;
  previewUrl: string;
  usageCount: string;
  externalUrl?: string;
  status?: string;
  createdAt?: string;
}

interface DashboardStats {
  totalAnimals?: number;
  totalUsers?: number;
  totalPosts?: number;
  totalProducts?: number;
  totalServices?: number;
  totalEvents?: number;
  totalReports?: number;
  totalFollows?: number;
  totalLikes?: number;
  totalAds?: number;
  activeAds?: number;
  totalSounds?: number;
  totalAdImpressions?: number;
  totalAdClicks?: number;
}

function renderAvatar(avatar: string | undefined, name?: string, size = 36) {
  const initials = name ? name.charAt(0).toUpperCase() : '?';
  const fallback = (
    <span style={{
      width: size, height: size, borderRadius: '50%', background: 'linear-gradient(135deg, #06b6d4, #8b5cf6)',
      display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
      fontSize: size * 0.4, fontWeight: 700, color: 'white', verticalAlign: 'middle',
      border: '1px solid rgba(255,255,255,0.15)', flexShrink: 0
    }}>{initials}</span>
  );
  if (!avatar) return fallback;
  // Handle emoji-only avatars
  if ([...avatar].length <= 2 && !avatar.startsWith('http') && !avatar.startsWith('/')) {
    return <span style={{ fontSize: size * 0.75, display: 'inline-block', verticalAlign: 'middle' }}>{avatar}</span>;
  }
  if (avatar.startsWith('http') || avatar.startsWith('data:') || avatar.startsWith('/')) {
    return (
      <img
        src={avatar}
        alt={name || 'Avatar'}
        style={{ width: size, height: size, borderRadius: '50%', objectFit: 'cover', display: 'inline-block', verticalAlign: 'middle', border: '1px solid rgba(255,255,255,0.15)', flexShrink: 0 }}
        onError={(e) => {
          const parent = e.currentTarget.parentNode as HTMLElement;
          if (parent) {
            const fb = document.createElement('span');
            fb.textContent = initials;
            fb.style.cssText = `width:${size}px;height:${size}px;border-radius:50%;background:linear-gradient(135deg,#06b6d4,#8b5cf6);display:inline-flex;align-items:center;justify-content:center;font-size:${size * 0.4}px;font-weight:700;color:white;vertical-align:middle;border:1px solid rgba(255,255,255,0.15)`;
            parent.replaceChild(fb, e.currentTarget);
          } else {
            e.currentTarget.style.display = 'none';
          }
        }}
      />
    );
  }
  return fallback;
}

export default function App() {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'profiles' | 'users' | 'reports' | 'approvals' | 'posts' | 'audit' | 'settings' | 'ads' | 'events'>('dashboard');
  const [events, setEvents] = useState<EventItem[]>([]);
  const [postsFilter, setPostsFilter] = useState<'all' | 'active' | 'suspended'>('all');
  const [postToSuspend, setPostToSuspend] = useState<PostItem | null>(null);
  const [suspensionReason, setSuspensionReason] = useState('🐾 Animal Welfare / Cruelty Violation (Zero Tolerance)');
  const [customSuspensionNote, setCustomSuspensionNote] = useState('');
  const [marketSubTab, setMarketSubTab] = useState<'approvals' | 'products' | 'services'>('approvals');

  // Event Form State
  const [showCreateEventModal, setShowCreateEventModal] = useState(false);
  const [newEventTitle, setNewEventTitle] = useState('');
  const [newEventDate, setNewEventDate] = useState('Saturday, Dec 5 • 11:00 AM');
  const [newEventLocation, setNewEventLocation] = useState('Zilker Park, Austin TX');
  const [newEventCategory, setNewEventCategory] = useState('Meetup');
  const [newEventPetType, setNewEventPetType] = useState('all');
  const [newEventIsPaid, setNewEventIsPaid] = useState(false);
  const [newEventPrice, setNewEventPrice] = useState('$15.00');
  const [newEventImage, setNewEventImage] = useState('https://images.unsplash.com/photo-1548767797-d8c844163c4c?w=600&fit=crop');
  const [newEventDesc, setNewEventDesc] = useState('');
  const [eventFormMsg, setEventFormMsg] = useState('');

  // Product Form State
  const [showCreateProductModal, setShowCreateProductModal] = useState(false);
  const [newProdTitle, setNewProdTitle] = useState('');
  const [newProdPrice, setNewProdPrice] = useState('19.99');
  const [newProdCategory, setNewProdCategory] = useState('Food & Treats');
  const [newProdImage, setNewProdImage] = useState('https://images.unsplash.com/photo-1545249390-6bdfa286032f?w=500&auto=format&fit=crop&q=80');
  const [newProdDesc, setNewProdDesc] = useState('');
  const [newProdSeller, setNewProdSeller] = useState('Animandler Official Store');
  const [prodFormMsg, setProdFormMsg] = useState('');

  // Service Form State
  const [showCreateServiceModal, setShowCreateServiceModal] = useState(false);
  const [newServTitle, setNewServTitle] = useState('');
  const [newServCategory, setNewServCategory] = useState('Grooming & Spa');
  const [newServPrice, setNewServPrice] = useState('$45/session');
  const [newServProvider, setNewServProvider] = useState('Verified Pet Specialist');
  const [newServLocation, setNewServLocation] = useState('Austin, TX & In-Home');
  const [newServDesc, setNewServDesc] = useState('');
  const [newServImage, setNewServImage] = useState('https://images.unsplash.com/photo-1516734212186-a967f81ad0d7?w=800&fit=crop');
  const [servFormMsg, setServFormMsg] = useState('');
  const [adsSubTab, setAdsSubTab] = useState<'campaigns' | 'sounds' | 'pricing'>('campaigns');
  const [adsFilter, setAdsFilter] = useState<'all' | 'video' | 'image' | 'audio'>('all');
  const [ads, setAds] = useState<AdItem[]>([]);
  const [sounds, setSounds] = useState<SoundItem[]>([]);
  const [adPricingDraft, setAdPricingDraft] = useState<AdPricingDraftMap>(() =>
    pricingToDraft(FALLBACK_AD_PRICING)
  );
  const [adPricingDefaults, setAdPricingDefaults] = useState<any>(FALLBACK_AD_PRICING);
  const [savingAdPricing, setSavingAdPricing] = useState(false);
  const [selectedAdForPreview, setSelectedAdForPreview] = useState<AdItem | null>(null);
  const [showCreateAdModal, setShowCreateAdModal] = useState(false);
  const [showAddSoundModal, setShowAddSoundModal] = useState(false);
  const [playingAudioId, setPlayingAudioId] = useState<string | null>(null);
  const [audioElement, setAudioElement] = useState<HTMLAudioElement | null>(null);

  // Create / Edit Ad Form State
  const [editingAdId, setEditingAdId] = useState<string | null>(null);
  const [newAdTitle, setNewAdTitle] = useState('');
  const [newAdAdvertiser, setNewAdAdvertiser] = useState('');
  const [newAdAvatar, setNewAdAvatar] = useState('https://images.unsplash.com/photo-1628009368231-7bb7cfcb0def?w=150&auto=format&fit=crop&q=80');
  const [newAdType, setNewAdType] = useState<'video' | 'image' | 'audio'>('video');
  const [newAdMediaUrl, setNewAdMediaUrl] = useState('');
  const [newAdCaption, setNewAdCaption] = useState('');
  const [newAdCategory, setNewAdCategory] = useState('Pet Hospital');
  const [newAdBadge, setNewAdBadge] = useState('Verified Hospital Partner');
  const [newAdCtaText, setNewAdCtaText] = useState('Call Emergency Vet 📞');
  const [newAdCtaUrl, setNewAdCtaUrl] = useState('tel:+15125550199');
  const [newAdPlacements, setNewAdPlacements] = useState<('feed' | 'explore')[]>(['feed', 'explore']);
  const [newAdTargetType, setNewAdTargetType] = useState<'external' | 'product' | 'service' | 'event' | 'post'>('external');
  const [newAdTargetId, setNewAdTargetId] = useState('');
  const [uploadingAdMedia, setUploadingAdMedia] = useState(false);
  const [uploadingAdLogo, setUploadingAdLogo] = useState(false);
  const [adFormMsg, setAdFormMsg] = useState('');
  const [newAdBillingModel, setNewAdBillingModel] = useState<'' | 'click' | 'view' | 'impression'>('');
  const [newAdCurrency, setNewAdCurrency] = useState<'' | 'NGN' | 'USD'>('');
  const [newAdUnitRate, setNewAdUnitRate] = useState('');
  const [newAdBudgetCap, setNewAdBudgetCap] = useState('');

  // Quick-Promote Catalog Modal State
  const [showPromoteCatalogModal, setShowPromoteCatalogModal] = useState(false);
  const [promoCatalogTab, setPromoCatalogTab] = useState<'product' | 'service' | 'event' | 'post'>('product');
  const [promoCatalogSearch, setPromoCatalogSearch] = useState('');
  const [promoPlacements, setPromoPlacements] = useState<('feed' | 'explore')[]>(['feed', 'explore']);
  const [promoSponsorBadge, setPromoSponsorBadge] = useState('Sponsored');
  const [promoCustomCta, setPromoCustomCta] = useState('');
  const [promotingTargetKey, setPromotingTargetKey] = useState<string | null>(null);
  const [promoNotice, setPromoNotice] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Add Sound Form State
  const [newSoundTitle, setNewSoundTitle] = useState('');
  const [newSoundArtist, setNewSoundArtist] = useState('');
  const [newSoundPreviewUrl, setNewSoundPreviewUrl] = useState('');
  const [newSoundCoverUrl, setNewSoundCoverUrl] = useState('https://images.unsplash.com/photo-1543466835-00a7907e9de1?auto=format&fit=crop&w=150&q=80');
  const [newSoundCategory, setNewSoundCategory] = useState<'Trending' | 'Promoted' | 'Sports' | 'Relaxing' | 'Funny'>('Promoted');
  const [newSoundBadge, setNewSoundBadge] = useState('Artist Spotlight');
  const [newSoundExternalUrl, setNewSoundExternalUrl] = useState('');
  const [soundFormMsg, setSoundFormMsg] = useState('');

  const [stats, setStats] = useState<DashboardStats>({});
  const [animals, setAnimals] = useState<Animal[]>([]);
  const [users, setUsers] = useState<UserItem[]>([]);
  const [posts, setPosts] = useState<PostItem[]>([]);
  const [products, setProducts] = useState<ProductItem[]>([]);
  const [services, setServices] = useState<ServiceItem[]>([]);
  const [reports, setReports] = useState<ReportItem[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [lastUpdated, setLastUpdated] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState('');

  // Interactive Modals & Panels State
  const [selectedAnimal, setSelectedAnimal] = useState<Animal | null>(null);
  const [selectedPost, setSelectedPost] = useState<PostItem | null>(null);
  const [showNotifications, setShowNotifications] = useState(false);
  const [postToDelete, setPostToDelete] = useState<string | null>(null);
  const [unreadCount, setUnreadCount] = useState(0);

  // Settings Form States
  const [adminEmail, setAdminEmail] = useState('admin@animandler.com');
  const [adminName, setAdminName] = useState('System Admin');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [profileMsg, setProfileMsg] = useState('');

  // System Configuration Toggles
  const [autoApproveVerified, setAutoApproveVerified] = useState(() =>
    localStorage.getItem('animaltok_auto_approve') !== 'false'
  );
  const [enable2FA, setEnable2FA] = useState(() =>
    localStorage.getItem('animaltok_enable_2fa') !== 'false'
  );
  const [_securityAlerts, _setSecurityAlerts] = useState(true);
  const [socketActive, setSocketActive] = useState(true);

  // Invite Form States
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteName, setInviteName] = useState('');
  const [inviteRole, setInviteRole] = useState<'admin' | 'moderator'>('moderator');
  const [inviteMsg, setInviteMsg] = useState('');

  // Admin Authentication State
  const [adminToken, setAdminToken] = useState<string>(() => localStorage.getItem('animaltok_admin_token') || '');
  const [needsSetup, setNeedsSetup] = useState(false);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [authName, setAuthName] = useState('System Admin');
  const [authEmail, setAuthEmail] = useState('admin@animandler.com');
  const [authPassword, setAuthPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [authBusy, setAuthBusy] = useState(false);

  useEffect(() => {
    localStorage.setItem('animaltok_auto_approve', String(autoApproveVerified));
  }, [autoApproveVerified]);

  useEffect(() => {
    localStorage.setItem('animaltok_enable_2fa', String(enable2FA));
  }, [enable2FA]);

  const handleAdminSignOut = () => {
    localStorage.removeItem('animaltok_admin_token');
    setAdminToken('');
    setAuthPassword('');
  };

  const adminFetch = async (url: string, options: RequestInit = {}) => {
    const token = localStorage.getItem('animaltok_admin_token') || adminToken;
    const headers: Record<string, string> = {
      ...((options.headers as Record<string, string>) || {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    };
    const res = await fetch(url, { ...options, headers });
    if (res.status === 401) {
      handleAdminSignOut();
      throw new Error('Admin session expired. Please sign in again.');
    }
    return res;
  };

  useEffect(() => {
    setCheckingAuth(true);
    fetch(`${API_URL}/api/admin/auth/status`)
      .then((res) => res.json())
      .then((data) => {
        setNeedsSetup(Boolean(data?.needsSetup));
      })
      .catch(() => {})
      .finally(() => setCheckingAuth(false));
  }, [adminToken]);

  const handleAdminAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthBusy(true);
    try {
      const endpoint = needsSetup ? '/api/admin/auth/setup' : '/api/admin/auth/login';
      const payload = needsSetup
        ? { name: authName, email: authEmail, password: authPassword }
        : { email: authEmail, password: authPassword };
      const res = await fetch(`${API_URL}${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok || !data?.token) {
        setAuthError(data?.error || 'Authentication failed.');
        return;
      }
      localStorage.setItem('animaltok_admin_token', data.token);
      setAdminToken(data.token);
      if (data.admin?.email) setAdminEmail(data.admin.email);
      if (data.admin?.name) setAdminName(data.admin.name);
      setNeedsSetup(false);
      setAuthPassword('');
    } catch (err: any) {
      setAuthError(err?.message || 'Unable to reach backend API.');
    } finally {
      setAuthBusy(false);
    }
  };

  const fetchDashboardData = () => {
    if (!(localStorage.getItem('animaltok_admin_token') || adminToken)) return;
    setLoading(true);
    adminFetch(`${API_URL}/api/admin/dashboard`)
      .then(res => res.json())
      .then(data => {
        if (data.stats) setStats(data.stats);
        if (data.animals) setAnimals(data.animals);
        if (data.users) setUsers(data.users);
        if (data.posts) setPosts(data.posts);
        if (data.products) setProducts(data.products);
        if (data.services) setServices(data.services);
        if (data.events) setEvents(data.events);
        if (data.reports) setReports(data.reports);
        if (data.auditLogs) setAuditLogs(data.auditLogs);
        if (data.ads) setAds(data.ads);
        if (data.sounds) setSounds(data.sounds);
        if (data.adPricing) setAdPricingDraft(pricingToDraft(data.adPricing));
        if (data.teamMembers) setTeamMembers(data.teamMembers);
        const liveUnread =
          (Array.isArray(data.reports) ? data.reports.filter((r: ReportItem) => r.status === 'pending').length : 0) +
          (Array.isArray(data.products) ? data.products.filter((p: ProductItem) => p.approvalStatus === 'pending').length : 0) +
          (Array.isArray(data.services) ? data.services.filter((s: ServiceItem) => s.approvalStatus === 'pending').length : 0);
        setUnreadCount(liveUnread);
        setLastUpdated(new Date().toLocaleTimeString());
        setLoading(false);
      })
      .catch(err => {
        console.error("Failed to fetch dashboard data:", err);
        setLoading(false);
      });
  };

  const handleToggleAdStatus = (adId: string, currentStatus: string) => {
    const nextStatus = currentStatus === 'active' ? 'paused' : 'active';
    adminFetch(`${API_URL}/api/admin/ads/${adId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: nextStatus })
    })
      .then(res => res.json())
      .then(() => fetchDashboardData())
      .catch(err => console.error("Failed to toggle ad status:", err));
  };

  const handleDeleteAd = (adId: string) => {
    if (!window.confirm("Are you sure you want to delete this ad campaign?")) return;
    adminFetch(`${API_URL}/api/admin/ads/${adId}`, { method: 'DELETE' })
      .then(res => res.json())
      .then(() => fetchDashboardData())
      .catch(err => console.error("Failed to delete ad:", err));
  };

  const togglePlacementInList = (
    list: ('feed' | 'explore')[],
    placement: 'feed' | 'explore'
  ): ('feed' | 'explore')[] => {
    const exists = list.includes(placement);
    if (exists && list.length === 1) return list; // keep at least 1 placement active
    return exists ? list.filter((p) => p !== placement) : [...list, placement];
  };

  const refreshAdPricing = async () => {
    try {
      const res = await adminFetch(`${API_URL}/api/admin/ads/pricing`);
      const data = await res.json();
      if (res.ok && data?.pricing) {
        setAdPricingDraft(pricingToDraft(data.pricing));
        if (data.defaults) setAdPricingDefaults(data.defaults);
      }
    } catch (err) {
      console.error('Failed to refresh ad pricing:', err);
    }
  };

  const updateCurrencyPricingField = (
    curr: CurrencyKey,
    field:
      | 'verifyAmount'
      | 'threshold'
      | 'minCharge'
      | 'budgetsCsv'
      | 'tokenPrice'
      | 'tokensPer100Reach'
      | 'tokenPacksCsv',
    value: string
  ) => {
    setAdPricingDraft((prev) => ({
      ...prev,
      [curr]: { ...prev[curr], [field]: value },
    }));
  };

  const updateModelPricingField = (
    curr: CurrencyKey,
    modelKey: BillingModelKey,
    field: 'ratesCsv' | 'defaultRate',
    value: string
  ) => {
    setAdPricingDraft((prev) => ({
      ...prev,
      [curr]: {
        ...prev[curr],
        models: {
          ...prev[curr].models,
          [modelKey]: { ...prev[curr].models[modelKey], [field]: value },
        },
      },
    }));
  };

  const handleSaveAdPricing = async () => {
    setPromoNotice(null);
    let payload: any;
    try {
      payload = draftToPricingPayload(adPricingDraft);
    } catch (err: any) {
      setPromoNotice({ type: 'error', text: err?.message || 'Invalid pricing input.' });
      return;
    }

    setSavingAdPricing(true);
    try {
      const res = await adminFetch(`${API_URL}/api/admin/ads/pricing`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setPromoNotice({ type: 'error', text: data?.error || 'Failed to save ad pricing.' });
        return;
      }
      if (data?.pricing) {
        setAdPricingDraft(pricingToDraft(data.pricing));
      }
      setPromoNotice({
        type: 'success',
        text: 'Saved live NGN & USD ad pricing! Mobile Promote & Paystack auto-billing now use these rates.',
      });
      fetchDashboardData();
    } catch (err: any) {
      setPromoNotice({ type: 'error', text: err?.message || 'Network error while saving ad pricing.' });
    } finally {
      setSavingAdPricing(false);
    }
  };

  const handleResetAdPricingDefaults = async () => {
    setPromoNotice(null);
    setSavingAdPricing(true);
    try {
      const res = await adminFetch(`${API_URL}/api/admin/ads/pricing`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(adPricingDefaults),
      });
      const data = await res.json();
      if (!res.ok) {
        setPromoNotice({ type: 'error', text: data?.error || 'Failed to reset ad pricing.' });
        return;
      }
      setAdPricingDraft(pricingToDraft(data?.pricing || adPricingDefaults));
      setPromoNotice({ type: 'success', text: 'Reset ad pricing to platform defaults (NGN & USD).' });
      fetchDashboardData();
    } catch (err: any) {
      setPromoNotice({ type: 'error', text: err?.message || 'Network error while resetting ad pricing.' });
    } finally {
      setSavingAdPricing(false);
    }
  };

  const openCreateAdModal = (preset?: {
    targetType?: 'external' | 'product' | 'service' | 'event' | 'post';
    targetId?: string;
    title?: string;
    advertiserName?: string;
    advertiserAvatar?: string;
    mediaUrl?: string;
    adType?: 'video' | 'image' | 'audio';
    caption?: string;
    category?: string;
    ctaText?: string;
  }) => {
    setEditingAdId(null);
    setNewAdTitle(preset?.title || '');
    setNewAdAdvertiser(preset?.advertiserName || '');
    setNewAdAvatar(preset?.advertiserAvatar || 'https://images.unsplash.com/photo-1628009368231-7bb7cfcb0def?w=150&auto=format&fit=crop&q=80');
    setNewAdType(preset?.adType || 'video');
    setNewAdMediaUrl(preset?.mediaUrl || '');
    setNewAdCaption(preset?.caption || '');
    setNewAdCategory(preset?.category || 'Pet Hospital');
    setNewAdBadge('Sponsored');
    setNewAdCtaText(preset?.ctaText || 'Learn More');
    setNewAdCtaUrl('https://animandler.com');
    setNewAdPlacements(['feed', 'explore']);
    setNewAdTargetType(preset?.targetType || 'external');
    setNewAdTargetId(preset?.targetId || '');
    setNewAdBillingModel('');
    setNewAdCurrency('');
    setNewAdUnitRate('');
    setNewAdBudgetCap('');
    setAdFormMsg('');
    setShowCreateAdModal(true);
  };

  const openEditAdModal = (ad: AdItem) => {
    setEditingAdId(ad.id);
    setNewAdTitle(ad.title || '');
    setNewAdAdvertiser(ad.advertiserName || '');
    setNewAdAvatar(ad.advertiserAvatar || '');
    setNewAdType(ad.adType || 'image');
    setNewAdMediaUrl(ad.mediaUrl || '');
    setNewAdCaption(ad.caption || '');
    setNewAdCategory(ad.category || 'Pet Products');
    setNewAdBadge(ad.sponsorBadge || 'Sponsored');
    setNewAdCtaText(ad.ctaText || 'Learn More');
    setNewAdCtaUrl(ad.ctaUrl || 'https://animandler.com');
    setNewAdPlacements(
      Array.isArray(ad.placements) && ad.placements.length > 0 ? ad.placements : ['feed', 'explore']
    );
    const tType = ad.targetType === 'sound' ? 'external' : (ad.targetType || 'external');
    setNewAdTargetType(tType);
    setNewAdTargetId(ad.targetId || '');
    setNewAdBillingModel(ad.billingModel || '');
    setNewAdCurrency(ad.currency || '');
    setNewAdUnitRate(ad.unitRate ? String(ad.unitRate) : '');
    setNewAdBudgetCap(ad.budgetCap ? String(ad.budgetCap) : '');
    setAdFormMsg('');
    setShowCreateAdModal(true);
  };

  const handleUploadAdAsset = async (file: File | null, kind: 'media' | 'avatar') => {
    if (!file) return;
    if (kind === 'media') setUploadingAdMedia(true);
    else setUploadingAdLogo(true);
    setAdFormMsg('');
    try {
      const resourceType =
        kind === 'avatar'
          ? 'image'
          : file.type.startsWith('video/')
          ? 'video'
          : file.type.startsWith('audio/')
          ? 'audio'
          : 'image';
      const fd = new FormData();
      fd.append('file', file);
      fd.append('folder', 'animaltok/ads');
      fd.append('resourceType', resourceType);

      const res = await adminFetch(`${API_URL}/api/upload`, {
        method: 'POST',
        body: fd,
      });
      const data = await res.json();
      if (!res.ok || (!data?.secure_url && !data?.url)) {
        throw new Error(data?.error || data?.message || 'Upload failed');
      }
      const uploadedUrl = data.secure_url || data.url;
      if (kind === 'media') {
        setNewAdMediaUrl(uploadedUrl);
        if (resourceType === 'video' || resourceType === 'image' || resourceType === 'audio') {
          setNewAdType(resourceType);
        }
      } else {
        setNewAdAvatar(uploadedUrl);
      }
    } catch (err: any) {
      setAdFormMsg(err?.message || 'Could not upload file. Paste a direct HTTPS media URL instead.');
    } finally {
      if (kind === 'media') setUploadingAdMedia(false);
      else setUploadingAdLogo(false);
    }
  };

  const handleSelectAdTargetItem = (targetType: 'product' | 'service' | 'event' | 'post', targetId: string) => {
    setNewAdTargetId(targetId);
    if (!targetId) return;
    if (targetType === 'product') {
      const p = products.find((item) => item.id === targetId);
      if (p) {
        if (!newAdTitle) setNewAdTitle(p.title);
        if (!newAdAdvertiser) setNewAdAdvertiser(p.sellerName || 'Animandler Shop');
        if (!newAdMediaUrl && p.image) {
          setNewAdMediaUrl(p.image);
          setNewAdType('image');
        }
        if (!newAdCaption) setNewAdCaption(p.description || `${p.category} — ${p.currency || '$'}${p.price}`);
        setNewAdCategory(p.category || 'Pet Products');
        setNewAdCtaText(`Shop Now (${p.currency || '$'}${p.price}) 🛍️`);
        setNewAdCtaUrl(`https://animandler.app/product/${p.id}`);
      }
    } else if (targetType === 'service') {
      const s = services.find((item) => item.id === targetId);
      if (s) {
        if (!newAdTitle) setNewAdTitle(s.title);
        if (!newAdAdvertiser) setNewAdAdvertiser(s.providerName);
        if (!newAdMediaUrl && s.image) {
          setNewAdMediaUrl(s.image);
          setNewAdType('image');
        }
        if (!newAdCaption) setNewAdCaption(s.description || '');
        setNewAdCategory(s.category || 'Pet Care');
        setNewAdCtaText(`Book Service (${s.price}) 🩺`);
        setNewAdCtaUrl(`https://animandler.app/service/${s.id}`);
      }
    } else if (targetType === 'event') {
      const ev = events.find((item) => item.id === targetId);
      if (ev) {
        if (!newAdTitle) setNewAdTitle(ev.title);
        if (!newAdAdvertiser) setNewAdAdvertiser(ev.organizerName || 'Animandler Events');
        if (!newAdMediaUrl && ev.image) {
          setNewAdMediaUrl(ev.image);
          setNewAdType('image');
        }
        if (!newAdCaption) setNewAdCaption(`${ev.date} • ${ev.location}`);
        setNewAdCategory(ev.category || 'Pet Event');
        setNewAdCtaText('Join Event 📅');
        setNewAdCtaUrl(`https://animandler.app/event/${ev.id}`);
      }
    } else if (targetType === 'post') {
      const post = posts.find((item) => item.id === targetId);
      if (post) {
        if (!newAdTitle) setNewAdTitle(`Featured: ${post.animalName}`);
        if (!newAdAdvertiser) setNewAdAdvertiser(post.animalName);
        if (!newAdMediaUrl) {
          const media = post.videoUrl || post.imageUrl || post.animalAvatar;
          if (media) {
            setNewAdMediaUrl(media);
            setNewAdType(post.videoUrl ? 'video' : 'image');
          }
        }
        if (!newAdCaption) setNewAdCaption(post.caption || '');
        setNewAdCategory('Pet Video');
        setNewAdCtaText('View Post 🐾');
        setNewAdCtaUrl(`https://animandler.app/post/${post.id}`);
      }
    }
  };

  const handleCreateAd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAdTitle.trim() || !newAdAdvertiser.trim() || !newAdMediaUrl.trim()) {
      setAdFormMsg("Title, Advertiser Name, and Media URL are required.");
      return;
    }
    if (newAdTargetType !== 'external' && !newAdTargetId) {
      setAdFormMsg(`Please select a ${newAdTargetType} to link this ad to, or switch Destination to External Link.`);
      return;
    }

    try {
      const endpoint = editingAdId ? `${API_URL}/api/admin/ads/${editingAdId}` : `${API_URL}/api/admin/ads`;
      const method = editingAdId ? 'PUT' : 'POST';
      const linkedProd =
        newAdTargetType === 'product' ? products.find((p) => p.id === newAdTargetId) : undefined;
      const linkedServ =
        newAdTargetType === 'service' ? services.find((s) => s.id === newAdTargetId) : undefined;
      const ctaPrice = linkedProd
        ? `${linkedProd.currency || '$'}${linkedProd.price}`
        : linkedServ
        ? linkedServ.price
        : undefined;

      const res = await adminFetch(endpoint, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: newAdTitle.trim(),
          advertiserName: newAdAdvertiser.trim(),
          advertiserAvatar: newAdAvatar.trim(),
          adType: newAdType,
          mediaUrl: newAdMediaUrl.trim(),
          caption: newAdCaption.trim(),
          category: newAdCategory,
          sponsorBadge: newAdBadge.trim() || 'Sponsored',
          ctaText: newAdCtaText.trim() || 'Learn More',
          ctaUrl: newAdCtaUrl.trim() || 'https://animandler.app',
          ctaPrice,
          targetType: newAdTargetType,
          targetId: newAdTargetType === 'external' ? undefined : newAdTargetId,
          placements: newAdPlacements,
          ...(editingAdId && newAdBillingModel ? { billingModel: newAdBillingModel } : {}),
          ...(editingAdId && newAdCurrency ? { currency: newAdCurrency } : {}),
          ...(editingAdId && Number(newAdUnitRate) > 0 ? { unitRate: Number(newAdUnitRate) } : {}),
          ...(editingAdId && Number(newAdBudgetCap) > 0 ? { budgetCap: Number(newAdBudgetCap) } : {}),
        })
      });
      const data = await res.json();
      if (!res.ok) {
        setAdFormMsg(data?.error || 'Failed to save ad campaign.');
        return;
      }

      const wasEdit = Boolean(editingAdId);
      setShowCreateAdModal(false);
      setEditingAdId(null);
      setNewAdTitle('');
      setNewAdAdvertiser('');
      setNewAdMediaUrl('');
      setNewAdCaption('');
      setNewAdTargetId('');
      setAdFormMsg('');
      setPromoNotice({
        type: 'success',
        text: wasEdit
          ? `Updated campaign "${data?.ad?.title || newAdTitle}".`
          : `Published "${data?.ad?.title || newAdTitle}" to ${newAdPlacements.join(' & ').toUpperCase()}.`,
      });
      fetchDashboardData();
    } catch (err: any) {
      setAdFormMsg(err?.message || 'Network error while saving ad campaign.');
    }
  };

  const handleQuickPromote = async (
    targetType: 'product' | 'post' | 'event' | 'service',
    targetId: string,
    opts?: {
      placements?: ('feed' | 'explore')[];
      customCtaText?: string;
      sponsorBadge?: string;
    }
  ) => {
    const key = `${targetType}:${targetId}`;
    setPromotingTargetKey(key);
    try {
      const res = await adminFetch(`${API_URL}/api/admin/ads/promote`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          targetType,
          targetId,
          placements: opts?.placements || ['feed', 'explore'],
          customCtaText: opts?.customCtaText?.trim() || undefined,
          sponsorBadge: opts?.sponsorBadge?.trim() || undefined,
        })
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error || `Failed to promote ${targetType}`);
      }
      setPromoNotice({
        type: 'success',
        text: `Promoted ${targetType} "${data?.ad?.title || targetId}" to ${
          (data?.ad?.placements || opts?.placements || ['feed', 'explore']).join(' & ')
        }!`,
      });
      fetchDashboardData();
    } catch (err: any) {
      setPromoNotice({
        type: 'error',
        text: err?.message || `Failed to promote ${targetType}.`,
      });
    } finally {
      setPromotingTargetKey(null);
    }
  };

  const handleAddSound = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSoundTitle || !newSoundArtist || !newSoundPreviewUrl) {
      setSoundFormMsg("Title, Artist, and Audio URL are required.");
      return;
    }

    adminFetch(`${API_URL}/api/admin/sounds`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: newSoundTitle,
        artist: newSoundArtist,
        previewUrl: newSoundPreviewUrl,
        coverUrl: newSoundCoverUrl,
        category: newSoundCategory,
        sponsorBadge: newSoundBadge,
        externalUrl: newSoundExternalUrl,
        duration: '0:30'
      })
    })
      .then(res => res.json())
      .then(() => {
        setShowAddSoundModal(false);
        setNewSoundTitle('');
        setNewSoundArtist('');
        setNewSoundPreviewUrl('');
        setSoundFormMsg('');
        fetchDashboardData();
      })
      .catch(err => console.error("Failed to add sound:", err));
  };

  const handleDeleteSound = (soundId: string) => {
    if (!window.confirm("Remove this sound track from the catalog?")) return;
    adminFetch(`${API_URL}/api/admin/sounds/${soundId}`, { method: 'DELETE' })
      .then(res => res.json())
      .then(() => fetchDashboardData())
      .catch(err => console.error("Failed to delete sound:", err));
  };

  const toggleAudioPreview = (soundId: string, url: string) => {
    if (playingAudioId === soundId && audioElement) {
      audioElement.pause();
      setPlayingAudioId(null);
      setAudioElement(null);
      return;
    }

    if (audioElement) {
      audioElement.pause();
    }

    const audio = new Audio(url);
    audio.play();
    audio.onended = () => {
      setPlayingAudioId(null);
      setAudioElement(null);
    };
    setAudioElement(audio);
    setPlayingAudioId(soundId);
  };

  // Post Moderation: Suspend / Flag or Restore
  const handleToggleSuspendPost = (post: PostItem, reason?: string) => {
    const isCurrentlySuspended = Boolean(post.isSuspended);
    const nextState = !isCurrentlySuspended;
    adminFetch(`${API_URL}/api/admin/posts/${post.id}/suspend`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        isSuspended: nextState,
        reason: nextState ? (reason || suspensionReason) : undefined
      })
    })
      .then(res => res.json())
      .then(() => {
        setPostToSuspend(null);
        setCustomSuspensionNote('');
        fetchDashboardData();
      })
      .catch(err => console.error("Failed to toggle post suspension:", err));
  };

  // Events Handlers
  const handleCreateEvent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newEventTitle) {
      setEventFormMsg("Event title is required.");
      return;
    }
    adminFetch(`${API_URL}/api/admin/events`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: newEventTitle,
        date: newEventDate,
        location: newEventLocation,
        category: newEventCategory,
        petType: newEventPetType,
        isPaid: newEventIsPaid,
        ticketPrice: newEventPrice,
        image: newEventImage,
        description: newEventDesc
      })
    })
      .then(res => res.json())
      .then(() => {
        setShowCreateEventModal(false);
        setNewEventTitle('');
        setNewEventDesc('');
        setEventFormMsg('');
        fetchDashboardData();
      })
      .catch(err => console.error("Failed to create event:", err));
  };

  const handleDeleteEvent = (eventId: string) => {
    if (!window.confirm("Permanently delete this event from Animandler?")) return;
    adminFetch(`${API_URL}/api/admin/events/${eventId}`, { method: 'DELETE' })
      .then(res => res.json())
      .then(() => fetchDashboardData())
      .catch(err => console.error("Failed to delete event:", err));
  };

  // Marketplace Products Handlers
  const handleCreateProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProdTitle) {
      setProdFormMsg("Product title is required.");
      return;
    }
    adminFetch(`${API_URL}/api/admin/products`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: newProdTitle,
        price: Number(newProdPrice) || 19.99,
        category: newProdCategory,
        image: newProdImage,
        description: newProdDesc,
        sellerName: newProdSeller
      })
    })
      .then(res => res.json())
      .then(() => {
        setShowCreateProductModal(false);
        setNewProdTitle('');
        setNewProdDesc('');
        setProdFormMsg('');
        fetchDashboardData();
      })
      .catch(err => console.error("Failed to create product:", err));
  };

  const handleDeleteProduct = (productId: string) => {
    if (!window.confirm("Delete this marketplace product listing?")) return;
    adminFetch(`${API_URL}/api/admin/products/${productId}`, { method: 'DELETE' })
      .then(res => res.json())
      .then(() => fetchDashboardData())
      .catch(err => console.error("Failed to delete product:", err));
  };

  // Pet Care Services Handlers
  const handleCreateService = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newServTitle) {
      setServFormMsg("Service title is required.");
      return;
    }
    adminFetch(`${API_URL}/api/admin/services`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: newServTitle,
        category: newServCategory,
        price: newServPrice,
        providerName: newServProvider,
        location: newServLocation,
        description: newServDesc,
        image: newServImage
      })
    })
      .then(res => res.json())
      .then(() => {
        setShowCreateServiceModal(false);
        setNewServTitle('');
        setNewServDesc('');
        setServFormMsg('');
        fetchDashboardData();
      })
      .catch(err => console.error("Failed to create service:", err));
  };

  const handleDeleteService = (serviceId: string) => {
    if (!window.confirm("Delete this pet care service listing?")) return;
    adminFetch(`${API_URL}/api/admin/services/${serviceId}`, { method: 'DELETE' })
      .then(res => res.json())
      .then(() => fetchDashboardData())
      .catch(err => console.error("Failed to delete service:", err));
  };

  // Real-time WebSockets Listener (only while authenticated)
  useEffect(() => {
    if (!adminToken) return;
    fetchDashboardData();

    const socket = io(API_URL, { auth: { token: adminToken } });
    
    socket.on('connect', () => {
      setSocketActive(true);
    });
    socket.on('disconnect', () => {
      setSocketActive(false);
    });

    socket.on('followers_updated', () => fetchDashboardData());
    socket.on('post_stats_updated', () => fetchDashboardData());
    socket.on('new_comment', () => fetchDashboardData());
    socket.on('post_created', () => fetchDashboardData());
    socket.on('animal_updated', () => fetchDashboardData());

    const interval = setInterval(fetchDashboardData, 5000);

    return () => {
      clearInterval(interval);
      socket.disconnect();
    };
  }, [adminToken]);

  const handleToggleVerify = (animalId: string) => {
    adminFetch(`${API_URL}/api/admin/animals/${animalId}/verify`, { method: 'POST' })
      .then(res => res.json())
      .then(() => fetchDashboardData())
      .catch(err => console.error("Failed to verify animal:", err));
  };

  const handleUserStatusToggle = (userId: string, currentStatus?: string) => {
    const nextStatus = currentStatus === 'suspended' ? 'active' : 'suspended';
    adminFetch(`${API_URL}/api/admin/users/${userId}/status`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: nextStatus })
    })
      .then(res => res.json())
      .then(() => fetchDashboardData())
      .catch(err => console.error("Failed to update status:", err));
  };

  const handleSubscriptionChange = (userId: string, plan: string) => {
    adminFetch(`${API_URL}/api/admin/users/${userId}/subscription`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ subscriptionPlan: plan })
    })
      .then(res => res.json())
      .then(() => fetchDashboardData())
      .catch(err => console.error("Failed to update subscription:", err));
  };

  const handleReportAction = (reportId: string, action: 'resolved' | 'dismissed') => {
    adminFetch(`${API_URL}/api/admin/reports/${reportId}/action`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action })
    })
      .then(res => res.json())
      .then(() => fetchDashboardData())
      .catch(err => console.error("Failed report action:", err));
  };

  const handleMarketplaceApproval = (type: 'product' | 'service', id: string, status: 'approved' | 'rejected') => {
    adminFetch(`${API_URL}/api/admin/marketplace/${type}/${id}/approval`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status })
    })
      .then(res => res.json())
      .then(() => fetchDashboardData())
      .catch(err => console.error("Failed approval:", err));
  };

  const confirmDeletePost = () => {
    if (!postToDelete) return;
    adminFetch(`${API_URL}/api/admin/posts/${postToDelete}`, { method: 'DELETE' })
      .then(res => res.json())
      .then(() => {
        setPostToDelete(null);
        fetchDashboardData();
      })
      .catch(err => console.error("Failed to delete post:", err));
  };

  const handleInviteTeamMember = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inviteEmail) return;

    adminFetch(`${API_URL}/api/admin/team/invite`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: inviteEmail, name: inviteName, role: inviteRole })
    })
      .then(async res => {
        const data = await res.json();
        if (!res.ok) throw new Error(data?.error || 'Failed to send invitation');
        if (data.teamMembers) setTeamMembers(data.teamMembers);
        setInviteMsg(`Invitation sent successfully to ${inviteEmail}!`);
        setInviteEmail('');
        setInviteName('');
        setTimeout(() => setInviteMsg(''), 4000);
        fetchDashboardData();
      })
      .catch(err => {
        console.error("Failed to invite team member:", err);
        setInviteMsg(err?.message || "Failed to send invitation");
      });
  };

  const handleUpdateProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword && newPassword !== confirmPassword) {
      setProfileMsg("New passwords do not match!");
      return;
    }

    adminFetch(`${API_URL}/api/admin/profile/update`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: adminEmail, name: adminName, currentPassword, newPassword })
    })
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) throw new Error(data?.error || 'Update failed');
        setProfileMsg("Admin credentials updated successfully!");
        setCurrentPassword('');
        setNewPassword('');
        setConfirmPassword('');
        setTimeout(() => setProfileMsg(''), 4000);
        fetchDashboardData();
      })
      .catch(err => {
        setProfileMsg(err?.message || "Failed to update profile");
      });
  };

  // Real-time Global Search Filtering
  const filteredAnimals = animals.filter(a => 
    a.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
    a.username.toLowerCase().includes(searchQuery.toLowerCase()) ||
    a.breed?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredUsers = users.filter(u => 
    u.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    u.username.toLowerCase().includes(searchQuery.toLowerCase()) ||
    u.email.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredPosts = posts.filter(p => {
    const matchesSearch = p.caption.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.animalName.toLowerCase().includes(searchQuery.toLowerCase());
    if (!matchesSearch) return false;
    if (postsFilter === 'active') return !p.isSuspended;
    if (postsFilter === 'suspended') return Boolean(p.isSuspended);
    return true;
  });

  const filteredEvents = events.filter(e => 
    e.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
    e.location.toLowerCase().includes(searchQuery.toLowerCase()) ||
    e.category.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const pendingReports = reports.filter(r => r.status === 'pending');
  const pendingApprovalsCount = products.filter(p => p.approvalStatus === 'pending').length + services.filter(s => s.approvalStatus === 'pending').length;

  if (!adminToken) {
    return (
      <div style={{ minHeight: '100vh', background: '#0b0f17', color: '#f8fafc', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24 }}>
        <form onSubmit={handleAdminAuthSubmit} style={{ width: '100%', maxWidth: 420, background: '#111827', border: '1px solid #1f2937', borderRadius: 16, padding: 28 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 20 }}>
            <div style={{ width: 42, height: 42, borderRadius: 12, background: 'linear-gradient(135deg, #38bdf8, #818cf8)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <PawPrint color="white" size={22} />
            </div>
            <div>
              <h1 style={{ fontSize: '1.25rem', fontWeight: 700, margin: 0 }}>Animandler Admin</h1>
              <p style={{ margin: 0, fontSize: '0.8rem', color: '#94a3b8' }}>
                {checkingAuth ? 'Checking backend security...' : needsSetup ? 'One-Time Super Admin Setup' : 'Authorized Staff Sign In'}
              </p>
            </div>
          </div>
          {needsSetup && (
            <div style={{ marginBottom: 14 }}>
              <label style={{ display: 'block', fontSize: '0.8rem', color: '#cbd5e1', marginBottom: 6 }}>Admin Name</label>
              <input
                type="text"
                value={authName}
                onChange={(e) => setAuthName(e.target.value)}
                required
                style={{ width: '100%', padding: '10px 12px', borderRadius: 10, border: '1px solid #334155', background: '#0b0f17', color: '#fff', boxSizing: 'border-box' }}
              />
            </div>
          )}
          <div style={{ marginBottom: 14 }}>
            <label style={{ display: 'block', fontSize: '0.8rem', color: '#cbd5e1', marginBottom: 6 }}>Admin Email</label>
            <input
              type="email"
              value={authEmail}
              onChange={(e) => setAuthEmail(e.target.value)}
              required
              style={{ width: '100%', padding: '10px 12px', borderRadius: 10, border: '1px solid #334155', background: '#0b0f17', color: '#fff', boxSizing: 'border-box' }}
            />
          </div>
          <div style={{ marginBottom: 18 }}>
            <label style={{ display: 'block', fontSize: '0.8rem', color: '#cbd5e1', marginBottom: 6 }}>
              {needsSetup ? 'Create Password (min 8 chars)' : 'Password'}
            </label>
            <input
              type="password"
              value={authPassword}
              onChange={(e) => setAuthPassword(e.target.value)}
              required
              style={{ width: '100%', padding: '10px 12px', borderRadius: 10, border: '1px solid #334155', background: '#0b0f17', color: '#fff', boxSizing: 'border-box' }}
            />
          </div>
          {authError && (
            <div style={{ marginBottom: 14, padding: '10px 12px', borderRadius: 10, background: 'rgba(245, 158, 11, 0.12)', border: '1px solid rgba(245, 158, 11, 0.35)', color: '#fbbf24', fontSize: '0.82rem' }}>
              {authError}
            </div>
          )}
          <button
            type="submit"
            disabled={authBusy || checkingAuth}
            style={{ width: '100%', padding: '12px 16px', borderRadius: 10, border: 'none', background: '#0284c7', color: '#ffffff', fontWeight: 700, cursor: 'pointer', fontSize: '0.95rem' }}
          >
            {authBusy ? 'Signing In...' : needsSetup ? 'Create Admin Account & Enter' : 'Sign In to Dashboard'}
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="app-layout">
      {/* Sidebar Navigation */}
      <aside className="sidebar">
        <div className="sidebar-brand" style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 24 }}>
          <div style={{ width: 42, height: 42, borderRadius: 12, background: 'linear-gradient(135deg, #38bdf8, #818cf8)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 0 12px rgba(56, 189, 248, 0.4)' }}>
            <PawPrint color="white" size={24} />
          </div>
          <div>
            <h1 style={{ fontSize: '1.25rem', fontWeight: 700, margin: 0, letterSpacing: '-0.02em' }}>Animandler</h1>
            <p style={{ fontSize: '0.75rem', color: 'var(--brand-primary)', margin: 0, fontWeight: 600 }}>Live Admin Portal</p>
          </div>
        </div>

        <nav className="sidebar-nav" aria-label="Admin sections">
          <div className={`nav-item ${activeTab === 'dashboard' ? 'active' : ''}`} onClick={() => setActiveTab('dashboard')}>
            <LayoutDashboard size={18} />
            <span>Overview</span>
          </div>
          <div className={`nav-item ${activeTab === 'ads' ? 'active' : ''}`} onClick={() => setActiveTab('ads')}>
            <Megaphone size={18} color="#38bdf8" />
            <span style={{ fontWeight: 600 }}>Ads &amp; Monetization ({ads.length})</span>
          </div>
          <div className={`nav-item ${activeTab === 'reports' ? 'active' : ''}`} onClick={() => setActiveTab('reports')}>
            <ShieldAlert size={18} color={pendingReports.length > 0 ? '#f87171' : 'currentColor'} />
            <span>Reports Queue ({pendingReports.length})</span>
          </div>
          <div className={`nav-item ${activeTab === 'events' ? 'active' : ''}`} onClick={() => setActiveTab('events')}>
            <Calendar size={18} color="#06b6d4" />
            <span style={{ fontWeight: 600 }}>Events &amp; Meetups ({events.length})</span>
          </div>
          <div className={`nav-item ${activeTab === 'approvals' ? 'active' : ''}`} onClick={() => setActiveTab('approvals')}>
            <ShoppingBag size={18} color={pendingApprovalsCount > 0 ? '#fbbf24' : 'currentColor'} />
            <span>Marketplace &amp; Care ({products.length + services.length})</span>
          </div>
          <div className={`nav-item ${activeTab === 'profiles' ? 'active' : ''}`} onClick={() => setActiveTab('profiles')}>
            <PawPrint size={18} />
            <span>Animal Profiles ({animals.length})</span>
          </div>
          <div className={`nav-item ${activeTab === 'users' ? 'active' : ''}`} onClick={() => setActiveTab('users')}>
            <Users size={18} />
            <span>Pet Handlers ({users.length})</span>
          </div>
          <div className={`nav-item ${activeTab === 'posts' ? 'active' : ''}`} onClick={() => setActiveTab('posts')}>
            <Video size={18} />
            <span>Video Content &amp; Policy ({posts.length})</span>
          </div>
          <div className={`nav-item ${activeTab === 'audit' ? 'active' : ''}`} onClick={() => setActiveTab('audit')}>
            <FileText size={18} />
            <span>Audit Logs ({auditLogs.length})</span>
          </div>
          <div className={`nav-item ${activeTab === 'settings' ? 'active' : ''}`} onClick={() => setActiveTab('settings')}>
            <Settings size={18} />
            <span>Admin & Settings</span>
          </div>
        </nav>

        <div className="sidebar-footer" style={{ padding: 12, background: 'rgba(255, 255, 255, 0.03)', borderRadius: 12, border: '1px solid var(--border-color)' }}>
          <p style={{ margin: 0, fontSize: '0.75rem', color: 'var(--text-muted)' }}>Backend Connection</p>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 4 }}>
            <span style={{ width: 8, height: 8, borderRadius: '50%', background: socketActive ? '#34d399' : '#f87171', display: 'inline-block' }} />
            <span style={{ fontSize: '0.8rem', fontWeight: 600, color: socketActive ? '#34d399' : '#f87171' }}>
              {socketActive ? 'Real-Time Socket (Port 5000)' : 'Disconnected'}
            </span>
          </div>
          <button
            type="button"
            onClick={handleAdminSignOut}
            style={{ marginTop: 10, width: '100%', padding: '6px 10px', borderRadius: 8, border: '1px solid rgba(148,163,184,0.25)', background: 'rgba(15,23,42,0.8)', color: '#cbd5e1', fontSize: '0.78rem', fontWeight: 600, cursor: 'pointer' }}
          >
            Sign Out Admin
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="main-content" style={{ position: 'relative' }}>
        {/* Top App Bar */}
        <header className="topbar">
          <div className="topbar-search">
            <Search size={18} color="var(--text-muted)" style={{ marginRight: 8 }} />
            <input 
              type="text" 
              placeholder="Real-time filter animals, handlers, videos..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{ background: 'transparent', border: 'none', color: 'white', outline: 'none', width: '100%', fontSize: '0.88rem' }}
            />
            {searchQuery && (
              <X size={16} color="var(--text-muted)" cursor="pointer" onClick={() => setSearchQuery('')} />
            )}
          </div>

          <div className="topbar-actions">
            {/* Real-time Refresh Button */}
            <button 
              onClick={fetchDashboardData}
              title="Click to trigger instant backend data fetch"
              style={{ display: 'flex', alignItems: 'center', gap: 6, background: 'rgba(56, 189, 248, 0.1)', border: '1px solid var(--border-color)', color: 'var(--brand-primary)', padding: '6px 14px', borderRadius: 'var(--radius-full)', cursor: 'pointer', fontSize: '0.85rem', fontWeight: 600 }}
            >
              <RefreshCw size={14} className={loading ? 'spin' : ''} />
              <span className="refresh-label">Refresh ({lastUpdated})</span>
            </button>

            {/* Interactive Bell Icon & Notification Panel */}
            <div style={{ position: 'relative' }}>
              <div 
                onClick={() => {
                  setShowNotifications(!showNotifications);
                  setUnreadCount(0);
                }}
                style={{ position: 'relative', cursor: 'pointer', padding: 8, borderRadius: '50%', background: showNotifications ? 'rgba(255,255,255,0.1)' : 'transparent' }}
              >
                <Bell size={20} color="var(--text-secondary)" />
                {unreadCount > 0 && (
                  <span style={{ position: 'absolute', top: 4, right: 4, width: 16, height: 16, borderRadius: '50%', background: '#f87171', color: 'white', fontSize: '0.65rem', fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    {unreadCount}
                  </span>
                )}
              </div>

              {/* Notification Popover Panel */}
              {showNotifications && (
                <div className="glass-panel" style={{ position: 'absolute', top: 44, right: 0, width: 340, padding: '1rem', zIndex: 100, boxShadow: '0 10px 25px rgba(0,0,0,0.5)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, borderBottom: '1px solid var(--border-color)', paddingBottom: 8 }}>
                    <h4 style={{ margin: 0, fontSize: '0.95rem', fontWeight: 700 }}>System Notifications</h4>
                    <button onClick={() => setShowNotifications(false)} style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}>
                      <X size={16} />
                    </button>
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: 10, maxHeight: 260, overflowY: 'auto' }}>
                    {pendingReports.length === 0 &&
                      products.filter((item) => item.approvalStatus === 'pending').length === 0 &&
                      services.filter((item) => item.approvalStatus === 'pending').length === 0 && (
                        <div style={{ padding: '10px 12px', border: '1px solid var(--border-color)', borderRadius: 8, color: 'var(--text-secondary)', fontSize: '0.78rem' }}>
                          No pending moderation or marketplace items.
                        </div>
                      )}
                    {pendingReports.slice(0, 5).map((report) => (
                      <button
                        key={report.id}
                        onClick={() => setActiveTab('reports')}
                        style={{ textAlign: 'left', width: '100%', padding: '8px 10px', background: 'rgba(248,113,113,.1)', border: 'none', borderLeft: '3px solid #f87171', borderRadius: 4, cursor: 'pointer' }}
                      >
                        <p style={{ margin: 0, fontSize: '0.8rem', fontWeight: 700, color: '#f87171' }}>{report.targetType} report</p>
                        <p style={{ margin: '2px 0 0', fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{report.targetTitle}: {report.reason}</p>
                      </button>
                    ))}
                    {products.filter((item) => item.approvalStatus === 'pending').slice(0, 3).map((product) => (
                      <button key={product.id} onClick={() => setActiveTab('approvals')} style={{ textAlign: 'left', width: '100%', padding: '8px 10px', background: 'rgba(251,191,36,.1)', border: 'none', borderLeft: '3px solid #fbbf24', borderRadius: 4, cursor: 'pointer' }}>
                        <p style={{ margin: 0, fontSize: '0.8rem', fontWeight: 700, color: '#fbbf24' }}>Product approval</p>
                        <p style={{ margin: '2px 0 0', fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{product.title}</p>
                      </button>
                    ))}
                    {services.filter((item) => item.approvalStatus === 'pending').slice(0, 3).map((service) => (
                      <button key={service.id} onClick={() => setActiveTab('approvals')} style={{ textAlign: 'left', width: '100%', padding: '8px 10px', background: 'rgba(56,189,248,.1)', border: 'none', borderLeft: '3px solid #38bdf8', borderRadius: 4, cursor: 'pointer' }}>
                        <p style={{ margin: 0, fontSize: '0.8rem', fontWeight: 700, color: '#38bdf8' }}>Service approval</p>
                        <p style={{ margin: '2px 0 0', fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{service.title}</p>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Clickable Admin Profile Card */}
            <div 
              onClick={() => setActiveTab('settings')}
              title="Click to open Admin Profile & Settings"
              style={{ 
                display: 'flex', 
                alignItems: 'center', 
                gap: 12, 
                cursor: 'pointer', 
                padding: '6px 12px', 
                borderRadius: 'var(--radius-full)', 
                background: activeTab === 'settings' ? 'rgba(56, 189, 248, 0.15)' : 'transparent',
                border: activeTab === 'settings' ? '1px solid var(--brand-primary)' : '1px solid transparent',
                transition: 'all 0.2s ease'
              }}
              onMouseEnter={(e) => (e.currentTarget.style.background = 'rgba(255, 255, 255, 0.05)')}
              onMouseLeave={(e) => (e.currentTarget.style.background = activeTab === 'settings' ? 'rgba(56, 189, 248, 0.15)' : 'transparent')}
            >
              <div style={{ textAlign: 'right' }}>
                <p style={{ margin: 0, fontSize: '0.875rem', fontWeight: 600 }}>{adminName}</p>
                <p className="admin-status" style={{ margin: 0, fontSize: '0.75rem', color: '#34d399' }}>● Online</p>
              </div>
              <div style={{ width: 38, height: 38, borderRadius: '50%', background: 'linear-gradient(135deg, #38bdf8, #818cf8)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, boxShadow: '0 0 10px rgba(56, 189, 248, 0.4)' }}>
                A
              </div>
            </div>
          </div>
        </header>

        {/* Scrollable Dashboard View */}
        <div className="dashboard-scroll">
          {promoNotice && activeTab !== 'ads' && (
            <div style={{
              marginBottom: 16,
              padding: '10px 14px',
              borderRadius: 10,
              background: promoNotice.type === 'success' ? 'rgba(16, 185, 129, 0.14)' : 'rgba(245, 158, 11, 0.16)',
              border: `1px solid ${promoNotice.type === 'success' ? '#10b981' : '#f59e0b'}`,
              color: promoNotice.type === 'success' ? '#34d399' : '#fbbf24',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: 12,
              fontSize: '0.86rem',
              fontWeight: 600,
            }}>
              <span>{promoNotice.text}</span>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <button
                  onClick={() => setActiveTab('ads')}
                  style={{ background: 'rgba(56, 189, 248, 0.16)', border: '1px solid #38bdf8', color: '#38bdf8', padding: '4px 10px', borderRadius: 6, cursor: 'pointer', fontSize: '0.78rem', fontWeight: 700 }}
                >
                  Open Ads Studio
                </button>
                <button
                  onClick={() => setPromoNotice(null)}
                  style={{ background: 'transparent', border: 'none', color: 'inherit', cursor: 'pointer', padding: 2 }}
                >
                  <X size={16} />
                </button>
              </div>
            </div>
          )}
          {activeTab === 'dashboard' && (
            <>
              <div style={{ marginBottom: 24, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <h2 style={{ fontSize: '1.8rem', fontWeight: 700, margin: 0, letterSpacing: '-0.02em' }}>Platform Overview</h2>
                  <p style={{ color: 'var(--text-secondary)', margin: '4px 0 0 0' }}>Real-time stats, flagged items, and pending marketplace approvals.</p>
                </div>
              </div>

              {/* Metric Cards */}
              <div className="metric-grid">
                <div className="glass-panel metric-card" style={{ position: 'relative' }}>
                  <PawPrint size={56} className="metric-icon" color="var(--brand-primary)" />
                  <span className="metric-title">Animal Profiles</span>
                  <span className="metric-value text-gradient">{stats.totalAnimals || animals.length}</span>
                </div>
                <div className="glass-panel metric-card" style={{ position: 'relative' }}>
                  <Users size={56} className="metric-icon" color="var(--brand-secondary)" />
                  <span className="metric-title">Registered Handlers</span>
                  <span className="metric-value">{stats.totalUsers || users.length}</span>
                </div>
                <div className="glass-panel metric-card" style={{ position: 'relative' }}>
                  <ShieldAlert size={56} className="metric-icon" color="#f87171" />
                  <span className="metric-title">Pending Reports</span>
                  <span className="metric-value" style={{ color: '#f87171' }}>{pendingReports.length}</span>
                </div>
                <div className="glass-panel metric-card" style={{ position: 'relative' }}>
                  <ShoppingBag size={56} className="metric-icon" color="#f59e0b" />
                  <span className="metric-title">Pending Approvals</span>
                  <span className="metric-value" style={{ color: '#fbbf24' }}>{pendingApprovalsCount}</span>
                </div>
              </div>

              {/* Secondary Stats */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', marginBottom: '2rem' }}>
                <div className="glass-panel" style={{ padding: '1rem 1.25rem', display: 'flex', alignItems: 'center', gap: 12 }}>
                  <Heart color="#f43f5e" size={24} />
                  <div>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Total Likes</span>
                    <h4 style={{ margin: 0, fontSize: '1.2rem', fontWeight: 700 }}>{stats.totalLikes || 0}</h4>
                  </div>
                </div>
                <div className="glass-panel" style={{ padding: '1rem 1.25rem', display: 'flex', alignItems: 'center', gap: 12 }}>
                  <TrendingUp color="#38bdf8" size={24} />
                  <div>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Platform Follows</span>
                    <h4 style={{ margin: 0, fontSize: '1.2rem', fontWeight: 700 }}>{stats.totalFollows || 0}</h4>
                  </div>
                </div>
                <div className="glass-panel" style={{ padding: '1rem 1.25rem', display: 'flex', alignItems: 'center', gap: 12 }}>
                  <Calendar color="#a855f7" size={24} />
                  <div>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Pet Events</span>
                    <h4 style={{ margin: 0, fontSize: '1.2rem', fontWeight: 700 }}>{stats.totalEvents || 0}</h4>
                  </div>
                </div>
              </div>

              {/* Animal Profiles Preview */}
              <div className="glass-panel" style={{ padding: '1.5rem' }}>
                <h3 style={{ fontSize: '1.25rem', fontWeight: 600, marginBottom: '1.25rem' }}>Recent Animal Profiles</h3>
                <div className="data-table-wrap">
                  <table className="data-table post-table">
                    <thead>
                      <tr>
                        <th>Pet Name</th>
                        <th>Breed / Species</th>
                        <th>Handler</th>
                        <th>Followers</th>
                        <th>Verified</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredAnimals.map((animal) => (
                        <tr key={animal.id}>
                          <td style={{ fontWeight: 600 }}>
                            <span style={{ marginRight: 8 }}>{renderAvatar(animal.avatar, animal.name, 28)}</span>
                            {animal.name} <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>({animal.username})</span>
                          </td>
                          <td style={{ color: 'var(--text-secondary)' }}>{animal.breed || 'Pet'}</td>
                          <td>{animal.handlerName || 'Not assigned'}</td>
                          <td>{((animal.followersCount || animal.followers || 0)).toLocaleString()}</td>
                          <td>
                            {animal.isVerified ? (
                              <span className="status-badge status-active" style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                                <CheckCircle2 size={12} /> Verified
                              </span>
                            ) : (
                              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Unverified</span>
                            )}
                          </td>
                          <td>
                            <div className="ad-format-filter" style={{ display: 'flex', gap: 8 }}>
                              <button 
                                onClick={() => setSelectedAnimal(animal)}
                                title="View full pet profile details"
                                style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid var(--border-color)', color: 'white', padding: '5px 10px', borderRadius: 'var(--radius-sm)', cursor: 'pointer', fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: 4 }}
                              >
                                <Eye size={14} /> View
                              </button>
                              <button 
                                onClick={() => handleToggleVerify(animal.id)}
                                style={{ background: animal.isVerified ? 'rgba(239, 68, 68, 0.1)' : 'rgba(56, 189, 248, 0.1)', border: '1px solid var(--border-color)', color: animal.isVerified ? '#f87171' : 'var(--brand-primary)', padding: '5px 10px', borderRadius: 'var(--radius-sm)', cursor: 'pointer', fontSize: '0.8rem', fontWeight: 600 }}
                              >
                                {animal.isVerified ? 'Unverify' : 'Verify'}
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          )}

          {activeTab === 'ads' && (
            <div>
              {/* Top Banner & Header */}
              <div style={{ marginBottom: 24, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 16 }}>
                <div>
                  <h2 style={{ fontSize: '1.8rem', fontWeight: 700, margin: 0, letterSpacing: '-0.02em', display: 'flex', alignItems: 'center', gap: 10 }}>
                    <Megaphone color="#38bdf8" size={28} /> Ads &amp; Monetization Studio
                  </h2>
                  <p style={{ color: 'var(--text-secondary)', margin: '4px 0 0 0' }}>
                    Manage company advertising (vets, animal hospitals, brands), promote artist songs in the sound picker, and boost user content to the feed.
                  </p>
                </div>
                <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
                  <button 
                    onClick={() => {
                      setPromoCatalogTab('product');
                      setPromoCatalogSearch('');
                      setShowPromoteCatalogModal(true);
                    }}
                    style={{ background: 'rgba(245, 158, 11, 0.16)', border: '1px solid #f59e0b', color: '#fbbf24', padding: '10px 18px', borderRadius: 'var(--radius-md)', cursor: 'pointer', fontWeight: 700, fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: 8 }}
                  >
                    <Megaphone size={16} /> Promote Product / Item
                  </button>
                  <button 
                    onClick={() => setShowAddSoundModal(true)}
                    style={{ background: 'rgba(168, 85, 247, 0.15)', border: '1px solid #a855f7', color: '#c084fc', padding: '10px 18px', borderRadius: 'var(--radius-md)', cursor: 'pointer', fontWeight: 600, fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: 8 }}
                  >
                    <Music size={16} /> + Add Artist Song
                  </button>
                  <button 
                    onClick={() => openCreateAdModal()}
                    style={{ background: 'linear-gradient(135deg, #06b6d4, #3b82f6)', border: 'none', color: 'white', padding: '10px 20px', borderRadius: 'var(--radius-md)', cursor: 'pointer', fontWeight: 700, fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: 8, boxShadow: '0 4px 14px rgba(6, 182, 212, 0.4)' }}
                  >
                    <Plus size={18} /> + Create Ad Campaign
                  </button>
                </div>
              </div>

              {promoNotice && (
                <div style={{
                  marginBottom: 16,
                  padding: '10px 14px',
                  borderRadius: 10,
                  background: promoNotice.type === 'success' ? 'rgba(16, 185, 129, 0.14)' : 'rgba(245, 158, 11, 0.16)',
                  border: `1px solid ${promoNotice.type === 'success' ? '#10b981' : '#f59e0b'}`,
                  color: promoNotice.type === 'success' ? '#34d399' : '#fbbf24',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  fontSize: '0.86rem',
                  fontWeight: 600,
                }}>
                  <span>{promoNotice.text}</span>
                  <button
                    onClick={() => setPromoNotice(null)}
                    style={{ background: 'transparent', border: 'none', color: 'inherit', cursor: 'pointer', padding: 2 }}
                  >
                    <X size={16} />
                  </button>
                </div>
              )}

              {/* Ads Performance KPI Metric Cards */}
              <div className="metric-grid" style={{ marginBottom: '1.5rem' }}>
                <div className="glass-panel metric-card" style={{ position: 'relative' }}>
                  <Megaphone size={56} className="metric-icon" color="#38bdf8" />
                  <span className="metric-title">Active Campaigns</span>
                  <span className="metric-value text-gradient">{ads.filter(a => a.status === 'active').length} / {ads.length}</span>
                </div>
                <div className="glass-panel metric-card" style={{ position: 'relative' }}>
                  <Eye size={56} className="metric-icon" color="#34d399" />
                  <span className="metric-title">Impressions Delivered</span>
                  <span className="metric-value" style={{ color: '#34d399' }}>
                    {ads.reduce((acc, a) => acc + (Number(a.impressions) || 0), 0).toLocaleString()}
                  </span>
                </div>
                <div className="glass-panel metric-card" style={{ position: 'relative' }}>
                  <TrendingUp size={56} className="metric-icon" color="#fbbf24" />
                  <span className="metric-title">Total Clicks &amp; CTR</span>
                  <span className="metric-value" style={{ color: '#fbbf24' }}>
                    {ads.reduce((acc, a) => acc + (Number(a.clicks) || 0), 0).toLocaleString()}
                    <span style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginLeft: 8, fontWeight: 500 }}>
                      ({ads.reduce((acc, a) => acc + (Number(a.impressions) || 0), 0) > 0 
                        ? ((ads.reduce((acc, a) => acc + (Number(a.clicks) || 0), 0) / ads.reduce((acc, a) => acc + (Number(a.impressions) || 0), 0)) * 100).toFixed(1) + '%'
                        : '0%'})
                    </span>
                  </span>
                </div>
                <div className="glass-panel metric-card" style={{ position: 'relative' }}>
                  <Music size={56} className="metric-icon" color="#c084fc" />
                  <span className="metric-title">Promoted Songs in Catalog</span>
                  <span className="metric-value" style={{ color: '#c084fc' }}>{sounds.length} Tracks</span>
                </div>
              </div>

              {/* Sub Navigation Bar */}
              <div style={{ display: 'flex', gap: 12, marginBottom: 20, borderBottom: '1px solid var(--border-color)', paddingBottom: 12 }}>
                <button
                  onClick={() => setAdsSubTab('campaigns')}
                  style={{
                    background: adsSubTab === 'campaigns' ? 'rgba(56, 189, 248, 0.15)' : 'transparent',
                    border: adsSubTab === 'campaigns' ? '1px solid #38bdf8' : '1px solid transparent',
                    color: adsSubTab === 'campaigns' ? '#38bdf8' : 'var(--text-secondary)',
                    padding: '8px 18px',
                    borderRadius: 'var(--radius-md)',
                    cursor: 'pointer',
                    fontWeight: 600,
                    fontSize: '0.9rem',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8
                  }}
                >
                  <Megaphone size={16} /> Company &amp; Partner Campaigns ({ads.length})
                </button>
                <button
                  onClick={() => setAdsSubTab('sounds')}
                  style={{
                    background: adsSubTab === 'sounds' ? 'rgba(192, 132, 252, 0.15)' : 'transparent',
                    border: adsSubTab === 'sounds' ? '1px solid #c084fc' : '1px solid transparent',
                    color: adsSubTab === 'sounds' ? '#c084fc' : 'var(--text-secondary)',
                    padding: '8px 18px',
                    borderRadius: 'var(--radius-md)',
                    cursor: 'pointer',
                    fontWeight: 600,
                    fontSize: '0.9rem',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8
                  }}
                >
                  <Music size={16} /> Artist Songs &amp; Sounds Catalog ({sounds.length})
                </button>
                <button
                  onClick={() => {
                    setAdsSubTab('pricing');
                    refreshAdPricing();
                  }}
                  style={{
                    background: adsSubTab === 'pricing' ? 'rgba(52, 211, 153, 0.15)' : 'transparent',
                    border: adsSubTab === 'pricing' ? '1px solid #34d399' : '1px solid transparent',
                    color: adsSubTab === 'pricing' ? '#34d399' : 'var(--text-secondary)',
                    padding: '8px 18px',
                    borderRadius: 'var(--radius-md)',
                    cursor: 'pointer',
                    fontWeight: 600,
                    fontSize: '0.9rem',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8
                  }}
                >
                  <DollarSign size={16} /> Ad Pricing &amp; Cost
                </button>
              </div>

              {/* SUBTAB 1: CAMPAIGNS */}
              {adsSubTab === 'campaigns' && (
                <div className="glass-panel" style={{ padding: '1.5rem' }}>
                  {/* Filter Pills */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18, flexWrap: 'wrap', gap: 12 }}>
                    <div style={{ display: 'flex', gap: 8 }}>
                      {(['all', 'video', 'image', 'audio'] as const).map(type => (
                        <button
                          key={type}
                          onClick={() => setAdsFilter(type)}
                          style={{
                            background: adsFilter === type ? 'var(--brand-primary)' : 'rgba(255,255,255,0.05)',
                            color: adsFilter === type ? '#0f172a' : 'var(--text-secondary)',
                            border: '1px solid var(--border-color)',
                            padding: '6px 14px',
                            borderRadius: 'var(--radius-full)',
                            fontSize: '0.8rem',
                            fontWeight: 600,
                            cursor: 'pointer',
                            textTransform: 'capitalize'
                          }}
                        >
                          {type === 'all' ? 'All Formats' : type === 'video' ? '🎬 Video Ads' : type === 'image' ? '🖼️ Picture Ads' : '🎵 Audio Ads'}
                        </button>
                      ))}
                    </div>
                    <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                      Showing {ads.filter(a => adsFilter === 'all' || a.adType === adsFilter).length} campaigns
                    </span>
                  </div>

                  {/* Campaigns Table */}
                  <div className="data-table-wrap">
                    <table className="data-table ad-campaign-table">
                      <thead>
                        <tr>
                          <th>Advertiser / Company</th>
                          <th>Format &amp; Placements</th>
                          <th>Headline &amp; Target</th>
                          <th>Sponsor Badge</th>
                          <th>Call To Action</th>
                          <th>Performance</th>
                          <th>Status</th>
                          <th>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {ads.filter(a => adsFilter === 'all' || a.adType === adsFilter).map(ad => {
                          const adPlacements = Array.isArray(ad.placements) && ad.placements.length > 0 ? ad.placements : ['feed', 'explore'];
                          return (
                          <tr key={ad.id}>
                            <td>
                              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                                <img 
                                  src={ad.advertiserAvatar || 'https://images.unsplash.com/photo-1628009368231-7bb7cfcb0def?w=150&auto=format&fit=crop&q=80'} 
                                  alt="Advertiser logo" 
                                  style={{ width: 38, height: 38, borderRadius: '50%', objectFit: 'cover', border: '2px solid #06b6d4' }} 
                                />
                                <div style={{ minWidth: 0 }}>
                                  <div className="ad-name" title={ad.advertiserName} style={{ fontWeight: 700, fontSize: '0.92rem' }}>{ad.advertiserName}</div>
                                  <span className="ad-category" title={ad.category || 'Vet Partner'} style={{ display: 'block', maxWidth: 150, fontSize: '0.72rem', color: '#06b6d4', background: 'rgba(6, 182, 212, 0.1)', padding: '2px 6px', borderRadius: 4 }}>
                                    {ad.category || 'Vet Partner'}
                                  </span>
                                </div>
                              </div>
                            </td>
                            <td>
                              <div style={{ display: 'flex', flexDirection: 'column', gap: 6, alignItems: 'flex-start' }}>
                                <span style={{
                                  padding: '4px 10px',
                                  borderRadius: 6,
                                  fontSize: '0.78rem',
                                  fontWeight: 700,
                                  background: ad.adType === 'video' ? 'rgba(59, 130, 246, 0.15)' : ad.adType === 'image' ? 'rgba(16, 185, 129, 0.15)' : 'rgba(168, 85, 247, 0.15)',
                                  color: ad.adType === 'video' ? '#60a5fa' : ad.adType === 'image' ? '#34d399' : '#c084fc',
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  gap: 4
                                }}>
                                  {ad.adType === 'video' ? '🎬 Vertical Video' : ad.adType === 'image' ? '🖼️ Picture Ad' : '🎵 Audio Ad'}
                                </span>
                                <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                                  {adPlacements.includes('feed') && (
                                    <span style={{ fontSize: '0.68rem', fontWeight: 700, padding: '2px 6px', borderRadius: 4, background: 'rgba(56,189,248,0.12)', color: '#38bdf8' }}>
                                      Home Feed
                                    </span>
                                  )}
                                  {adPlacements.includes('explore') && (
                                    <span style={{ fontSize: '0.68rem', fontWeight: 700, padding: '2px 6px', borderRadius: 4, background: 'rgba(45,212,191,0.12)', color: '#2dd4bf' }}>
                                      Explore
                                    </span>
                                  )}
                                </div>
                              </div>
                            </td>
                            <td style={{ maxWidth: 260 }}>
                              <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 2 }}>
                                <span style={{ fontSize: '0.68rem', fontWeight: 700, textTransform: 'uppercase', padding: '2px 6px', borderRadius: 4, background: 'rgba(255,255,255,0.08)', color: '#e2e8f0' }}>
                                  {ad.targetType === 'product'
                                    ? 'Product'
                                    : ad.targetType === 'service'
                                    ? 'Service'
                                    : ad.targetType === 'event'
                                    ? 'Event'
                                    : ad.targetType === 'post'
                                    ? 'Post'
                                    : 'External'}
                                </span>
                                <div style={{ fontWeight: 600, fontSize: '0.88rem', color: 'var(--text-primary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{ad.title}</div>
                              </div>
                              <p style={{ margin: 0, fontSize: '0.78rem', color: 'var(--text-secondary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                {ad.caption}
                              </p>
                            </td>
                            <td>
                              <span className="ad-badge" title={ad.sponsorBadge || 'Sponsored'} style={{ display: 'block', maxWidth: 135, background: 'rgba(245, 158, 11, 0.15)', color: '#fbbf24', border: '1px solid rgba(245, 158, 11, 0.3)', padding: '3px 8px', borderRadius: 4, fontSize: '0.75rem', fontWeight: 700 }}>
                                ✨ {ad.sponsorBadge || 'Sponsored'}
                              </span>
                            </td>
                            <td>
                              <a 
                                className="ad-cta"
                                title={ad.ctaText}
                                href={ad.ctaUrl} 
                                target="_blank" 
                                rel="noreferrer"
                                style={{
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  gap: 4,
                                  background: 'rgba(6, 182, 212, 0.15)',
                                  border: '1px solid #06b6d4',
                                  color: '#06b6d4',
                                  padding: '4px 10px',
                                  borderRadius: 6,
                                  fontSize: '0.78rem',
                                  fontWeight: 600,
                                  textDecoration: 'none'
                                }}
                              >
                                {ad.ctaText} <ExternalLink size={12} />
                              </a>
                            </td>
                            <td>
                              <div style={{ fontSize: '0.82rem' }}>
                                <div>👁️ <strong>{(Number(ad.impressions) || 0).toLocaleString()}</strong> impr</div>
                                {Number(ad.views || 0) > 0 && (
                                  <div style={{ color: '#2dd4bf' }}>▶️ <strong>{Number(ad.views).toLocaleString()}</strong> views</div>
                                )}
                                <div style={{ color: '#fbbf24' }}>👆 <strong>{(Number(ad.clicks) || 0).toLocaleString()}</strong> clicks</div>
                                {Number(ad.unitRate || 0) > 0 && (
                                  <div style={{ color: 'var(--text-muted)', marginTop: 2, fontSize: '0.74rem' }}>
                                    {ad.currency === 'USD' ? '$' : '₦'}{ad.unitRate}/{ad.billingModel || 'click'}
                                    {Number(ad.budgetCap || 0) > 0
                                      ? ` • Cap ${ad.currency === 'USD' ? '$' : '₦'}${Number(ad.budgetCap).toLocaleString()}`
                                      : ''}
                                  </div>
                                )}
                              </div>
                            </td>
                            <td>
                              <button
                                onClick={() => handleToggleAdStatus(ad.id, ad.status)}
                                style={{
                                  background: ad.status === 'active' ? 'rgba(52, 211, 153, 0.15)' : 'rgba(245, 158, 11, 0.15)',
                                  border: `1px solid ${ad.status === 'active' ? '#34d399' : '#f59e0b'}`,
                                  color: ad.status === 'active' ? '#34d399' : '#fbbf24',
                                  padding: '4px 10px',
                                  borderRadius: 6,
                                  cursor: 'pointer',
                                  fontSize: '0.78rem',
                                  fontWeight: 700
                                }}
                              >
                                {ad.status === 'active' ? '● Active' : '⏸ Paused'}
                              </button>
                            </td>
                            <td>
                              <button
                                className="ad-view-action"
                                onClick={() => setSelectedAdForPreview(ad)}
                                title="View complete ad details"
                              >
                                <Eye size={14} /> View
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

              {/* SUBTAB 2: ARTIST SOUNDS */}
              {adsSubTab === 'sounds' && (
                <div className="glass-panel" style={{ padding: '1.5rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
                    <div>
                      <h3 style={{ margin: 0, fontSize: '1.2rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: 8 }}>
                        <Music color="#c084fc" size={22} /> Promoted Artist Songs &amp; In-App Sounds
                      </h3>
                      <p style={{ margin: '4px 0 0 0', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                        These songs appear directly in the creator Sound Picker modal on the Animandler mobile app.
                      </p>
                    </div>
                  </div>

                  <div className="data-table-wrap">
                    <table className="data-table">
                      <thead>
                        <tr>
                          <th>Track / Song</th>
                          <th>Artist Name</th>
                          <th>Category</th>
                          <th>Spotlight Badge</th>
                          <th>Listen Preview</th>
                          <th>Usage Count</th>
                          <th>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {sounds.map(sound => (
                          <tr key={sound.id}>
                            <td>
                              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                                <img 
                                  src={sound.coverUrl || 'https://images.unsplash.com/photo-1543466835-00a7907e9de1?auto=format&fit=crop&w=150&q=80'} 
                                  alt="Song cover" 
                                  style={{ width: 42, height: 42, borderRadius: 8, objectFit: 'cover', border: '1px solid var(--border-color)' }} 
                                />
                                <div>
                                  <div style={{ fontWeight: 700, fontSize: '0.92rem' }}>{sound.title}</div>
                                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>⏱ {sound.duration || '0:30'}</span>
                                </div>
                              </div>
                            </td>
                            <td style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{sound.artist}</td>
                            <td>
                              <span style={{ background: 'rgba(168, 85, 247, 0.15)', color: '#c084fc', padding: '3px 8px', borderRadius: 4, fontSize: '0.78rem', fontWeight: 600 }}>
                                {sound.category}
                              </span>
                            </td>
                            <td>
                              <span style={{ background: 'rgba(245, 158, 11, 0.15)', color: '#fbbf24', border: '1px solid rgba(245, 158, 11, 0.3)', padding: '3px 8px', borderRadius: 4, fontSize: '0.75rem', fontWeight: 700 }}>
                                ✨ {sound.sponsorBadge || 'Artist Spotlight'}
                              </span>
                            </td>
                            <td>
                              <button
                                onClick={() => toggleAudioPreview(sound.id, sound.previewUrl)}
                                style={{
                                  background: playingAudioId === sound.id ? '#f43f5e' : 'rgba(56, 189, 248, 0.15)',
                                  border: `1px solid ${playingAudioId === sound.id ? '#f43f5e' : '#38bdf8'}`,
                                  color: playingAudioId === sound.id ? 'white' : '#38bdf8',
                                  padding: '6px 12px',
                                  borderRadius: 20,
                                  cursor: 'pointer',
                                  fontSize: '0.8rem',
                                  fontWeight: 600,
                                  display: 'flex',
                                  alignItems: 'center',
                                  gap: 6
                                }}
                              >
                                {playingAudioId === sound.id ? <Pause size={14} /> : <Play size={14} />}
                                {playingAudioId === sound.id ? 'Stop Playing' : 'Play Preview'}
                              </button>
                            </td>
                            <td style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>{sound.usageCount || 'Active'}</td>
                            <td>
                              <div style={{ display: 'flex', gap: 6 }}>
                                {sound.externalUrl && (
                                  <a
                                    href={sound.externalUrl}
                                    target="_blank"
                                    rel="noreferrer"
                                    style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid var(--border-color)', color: 'white', padding: '6px 10px', borderRadius: 6, textDecoration: 'none', display: 'flex', alignItems: 'center' }}
                                  >
                                    <ExternalLink size={14} />
                                  </a>
                                )}
                                <button
                                  onClick={() => handleDeleteSound(sound.id)}
                                  style={{ background: 'rgba(239, 68, 68, 0.15)', border: '1px solid rgba(239, 68, 68, 0.3)', color: '#f87171', padding: '6px 10px', borderRadius: 6, cursor: 'pointer' }}
                                >
                                  <Trash2 size={14} />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* SUBTAB 3: AD PRICING & COST */}
              {adsSubTab === 'pricing' && (
                <div className="glass-panel" style={{ padding: '1.5rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18, flexWrap: 'wrap', gap: 12 }}>
                    <div>
                      <h3 style={{ margin: 0, fontSize: '1.15rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: 8 }}>
                        <DollarSign size={18} color="#34d399" /> Global Self-Serve Ad Pricing &amp; Billing Controls
                      </h3>
                      <p style={{ margin: '4px 0 0 0', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                        Set live NGN (₦) and USD ($) rates per click, video view, and impression, plus Paystack card holds, auto-charge thresholds, and budget presets.
                      </p>
                    </div>
                    <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                      <button
                        type="button"
                        onClick={handleResetAdPricingDefaults}
                        disabled={savingAdPricing}
                        style={{
                          background: 'rgba(255,255,255,0.06)',
                          border: '1px solid var(--border-color)',
                          color: 'var(--text-secondary)',
                          padding: '9px 14px',
                          borderRadius: 8,
                          cursor: 'pointer',
                          fontSize: '0.84rem',
                          fontWeight: 600,
                          display: 'flex',
                          alignItems: 'center',
                          gap: 6,
                        }}
                      >
                        <RefreshCw size={14} /> Reset to Defaults
                      </button>
                      <button
                        type="button"
                        onClick={handleSaveAdPricing}
                        disabled={savingAdPricing}
                        style={{
                          background: 'linear-gradient(135deg, #10b981, #06b6d4)',
                          border: 'none',
                          color: '#042f2e',
                          padding: '9px 18px',
                          borderRadius: 8,
                          cursor: savingAdPricing ? 'wait' : 'pointer',
                          fontSize: '0.86rem',
                          fontWeight: 800,
                          display: 'flex',
                          alignItems: 'center',
                          gap: 6,
                          opacity: savingAdPricing ? 0.65 : 1,
                        }}
                      >
                        <CheckCircle2 size={15} /> {savingAdPricing ? 'Saving...' : 'Save Live Ad Pricing'}
                      </button>
                    </div>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))', gap: 18 }}>
                    {(['NGN', 'USD'] as const).map((curr) => {
                      const cfg = adPricingDraft[curr];
                      const accent = curr === 'NGN' ? '#34d399' : '#38bdf8';
                      return (
                        <div
                          key={curr}
                          style={{
                            background: 'rgba(15, 23, 42, 0.55)',
                            border: '1px solid var(--border-color)',
                            borderRadius: 12,
                            padding: '1.25rem',
                            display: 'flex',
                            flexDirection: 'column',
                            gap: 14,
                          }}
                        >
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <div style={{ fontWeight: 800, fontSize: '1.05rem', color: accent }}>
                              {curr === 'NGN' ? '🇳🇬 Nigeria (NGN ₦)' : '🌍 International (USD $)'}
                            </div>
                            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', background: 'rgba(255,255,255,0.05)', padding: '3px 9px', borderRadius: 999 }}>
                              Symbol: {cfg.symbol}
                            </span>
                          </div>

                          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10 }}>
                            <div>
                              <label style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-secondary)', marginBottom: 4 }}>
                                Card Hold ({cfg.symbol})
                              </label>
                              <input
                                type="number"
                                step="any"
                                min="0.01"
                                value={cfg.verifyAmount}
                                onChange={(e) => updateCurrencyPricingField(curr, 'verifyAmount', e.target.value)}
                                style={{ background: 'var(--bg-surface)', border: '1px solid var(--border-color)', borderRadius: 8, padding: '8px 10px', color: 'white', width: '100%', fontSize: '0.88rem' }}
                              />
                            </div>
                            <div>
                              <label style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-secondary)', marginBottom: 4 }}>
                                Auto-Charge ({cfg.symbol})
                              </label>
                              <input
                                type="number"
                                step="any"
                                min="0.01"
                                value={cfg.threshold}
                                onChange={(e) => updateCurrencyPricingField(curr, 'threshold', e.target.value)}
                                style={{ background: 'var(--bg-surface)', border: '1px solid var(--border-color)', borderRadius: 8, padding: '8px 10px', color: 'white', width: '100%', fontSize: '0.88rem' }}
                              />
                            </div>
                            <div>
                              <label style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-secondary)', marginBottom: 4 }}>
                                Min Charge ({cfg.symbol})
                              </label>
                              <input
                                type="number"
                                step="any"
                                min="0.01"
                                value={cfg.minCharge}
                                onChange={(e) => updateCurrencyPricingField(curr, 'minCharge', e.target.value)}
                                style={{ background: 'var(--bg-surface)', border: '1px solid var(--border-color)', borderRadius: 8, padding: '8px 10px', color: 'white', width: '100%', fontSize: '0.88rem' }}
                              />
                            </div>
                          </div>

                          <div>
                            <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 4 }}>
                              Budget Cap Presets (comma-separated, {cfg.symbol})
                            </label>
                            <input
                              type="text"
                              value={cfg.budgetsCsv}
                              onChange={(e) => updateCurrencyPricingField(curr, 'budgetsCsv', e.target.value)}
                              placeholder={curr === 'NGN' ? '2500, 5000, 10000, 25000' : '10, 25, 50, 100'}
                              style={{ background: 'var(--bg-surface)', border: '1px solid var(--border-color)', borderRadius: 8, padding: '8px 12px', color: 'white', width: '100%', fontSize: '0.88rem' }}
                            />
                          </div>

                          <div style={{ background: 'rgba(16, 185, 129, 0.08)', border: '1px solid rgba(16, 185, 129, 0.25)', borderRadius: 10, padding: 12 }}>
                            <div style={{ fontWeight: 700, fontSize: '0.85rem', color: '#34d399', marginBottom: 8 }}>
                              Boost Tokens &amp; Reach Pricing ({cfg.symbol})
                            </div>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 10 }}>
                              <div>
                                <label style={{ display: 'block', fontSize: '0.74rem', color: 'var(--text-secondary)', marginBottom: 4 }}>
                                  Cost per 1 Token ({cfg.symbol})
                                </label>
                                <input
                                  type="number"
                                  step="any"
                                  min="0.001"
                                  value={cfg.tokenPrice}
                                  onChange={(e) => updateCurrencyPricingField(curr, 'tokenPrice', e.target.value)}
                                  style={{ background: 'var(--bg-surface)', border: '1px solid var(--border-color)', borderRadius: 8, padding: '7px 10px', color: 'white', width: '100%', fontSize: '0.85rem' }}
                                />
                              </div>
                              <div>
                                <label style={{ display: 'block', fontSize: '0.74rem', color: 'var(--text-secondary)', marginBottom: 4 }}>
                                  Tokens per 100 Reach
                                </label>
                                <input
                                  type="number"
                                  step="1"
                                  min="1"
                                  value={cfg.tokensPer100Reach}
                                  onChange={(e) => updateCurrencyPricingField(curr, 'tokensPer100Reach', e.target.value)}
                                  style={{ background: 'var(--bg-surface)', border: '1px solid var(--border-color)', borderRadius: 8, padding: '7px 10px', color: 'white', width: '100%', fontSize: '0.85rem' }}
                                />
                              </div>
                            </div>
                            <div>
                              <label style={{ display: 'block', fontSize: '0.74rem', color: 'var(--text-secondary)', marginBottom: 4 }}>
                                Token Top-Up Packs (comma-separated)
                              </label>
                              <input
                                type="text"
                                value={cfg.tokenPacksCsv}
                                onChange={(e) => updateCurrencyPricingField(curr, 'tokenPacksCsv', e.target.value)}
                                placeholder="100, 250, 500, 1000"
                                style={{ background: 'var(--bg-surface)', border: '1px solid var(--border-color)', borderRadius: 8, padding: '7px 10px', color: 'white', width: '100%', fontSize: '0.85rem' }}
                              />
                            </div>
                          </div>

                          {(['click', 'view', 'impression'] as const).map((modelKey) => {
                            const m = cfg.models[modelKey];
                            return (
                              <div
                                key={modelKey}
                                style={{
                                  background: 'rgba(255,255,255,0.03)',
                                  border: '1px solid rgba(255,255,255,0.08)',
                                  borderRadius: 10,
                                  padding: 12,
                                }}
                              >
                                <div style={{ fontWeight: 700, fontSize: '0.86rem', color: 'white', marginBottom: 2 }}>
                                  {m.label}
                                </div>
                                <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)', marginBottom: 10 }}>
                                  {m.description}
                                </div>
                                <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 10 }}>
                                  <div>
                                    <label style={{ display: 'block', fontSize: '0.74rem', color: 'var(--text-secondary)', marginBottom: 4 }}>
                                      Rate Tiers ({cfg.symbol}, comma-separated)
                                    </label>
                                    <input
                                      type="text"
                                      value={m.ratesCsv}
                                      onChange={(e) => updateModelPricingField(curr, modelKey, 'ratesCsv', e.target.value)}
                                      style={{ background: 'var(--bg-surface)', border: '1px solid var(--border-color)', borderRadius: 8, padding: '7px 10px', color: 'white', width: '100%', fontSize: '0.85rem' }}
                                    />
                                  </div>
                                  <div>
                                    <label style={{ display: 'block', fontSize: '0.74rem', color: 'var(--text-secondary)', marginBottom: 4 }}>
                                      Default Rate ({cfg.symbol})
                                    </label>
                                    <input
                                      type="number"
                                      step="any"
                                      min="0.0001"
                                      value={m.defaultRate}
                                      onChange={(e) => updateModelPricingField(curr, modelKey, 'defaultRate', e.target.value)}
                                      style={{ background: 'var(--bg-surface)', border: '1px solid var(--border-color)', borderRadius: 8, padding: '7px 10px', color: 'white', width: '100%', fontSize: '0.85rem' }}
                                    />
                                  </div>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}

          {activeTab === 'reports' && (
            <div className="glass-panel" style={{ padding: '1.5rem' }}>
              <div style={{ marginBottom: 20 }}>
                <h2 style={{ fontSize: '1.5rem', fontWeight: 700, margin: 0, display: 'flex', alignItems: 'center', gap: 10 }}>
                  <ShieldAlert color="#f87171" size={24} /> Flagged Content & Reports Queue
                </h2>
                <p style={{ color: 'var(--text-secondary)', margin: '4px 0 0 0' }}>Review safety alerts, spam reports, and community policy violations.</p>
              </div>

              <div className="data-table-wrap">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Target Type</th>
                      <th>Content / Title</th>
                      <th>Reason</th>
                      <th>Reporter</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {reports.map((report) => (
                      <tr key={report.id}>
                        <td>
                          <span className="status-badge" style={{ background: 'rgba(248, 113, 113, 0.15)', color: '#f87171', textTransform: 'uppercase' }}>
                            {report.targetType}
                          </span>
                        </td>
                        <td style={{ fontWeight: 600 }}>{report.targetTitle}</td>
                        <td style={{ color: '#fbbf24' }}>
                          <AlertTriangle size={14} style={{ display: 'inline', marginRight: 6 }} />
                          {report.reason}
                        </td>
                        <td style={{ color: 'var(--text-secondary)' }}>{report.reporterName}</td>
                        <td>
                          <span className="status-badge" style={{ background: report.status === 'pending' ? 'rgba(251, 191, 36, 0.15)' : 'rgba(52, 211, 153, 0.15)', color: report.status === 'pending' ? '#fbbf24' : '#34d399' }}>
                            {report.status}
                          </span>
                        </td>
                        <td>
                          {report.status === 'pending' ? (
                            <div style={{ display: 'flex', gap: 8 }}>
                              <button 
                                onClick={() => handleReportAction(report.id, 'resolved')}
                                style={{ background: 'rgba(52, 211, 153, 0.15)', border: '1px solid #34d399', color: '#34d399', padding: '4px 10px', borderRadius: 'var(--radius-sm)', cursor: 'pointer', fontSize: '0.8rem', fontWeight: 600 }}
                              >
                                Resolve
                              </button>
                              <button 
                                onClick={() => handleReportAction(report.id, 'dismissed')}
                                style={{ background: 'rgba(255, 255, 255, 0.05)', border: '1px solid var(--border-color)', color: 'var(--text-muted)', padding: '4px 10px', borderRadius: 'var(--radius-sm)', cursor: 'pointer', fontSize: '0.8rem' }}
                              >
                                Dismiss
                              </button>
                            </div>
                          ) : (
                            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Actioned</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'approvals' && (
            <div className="glass-panel" style={{ padding: '1.5rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 20, flexWrap: 'wrap', gap: 12 }}>
                <div>
                  <h2 style={{ fontSize: '1.5rem', fontWeight: 700, margin: 0, display: 'flex', alignItems: 'center', gap: 10 }}>
                    <ShoppingBag color="#fbbf24" size={24} /> Marketplace &amp; Care Services Hub
                  </h2>
                  <p style={{ color: 'var(--text-secondary)', margin: '4px 0 0 0' }}>Manage product store inventory, verified grooming &amp; veterinary services, and review listings.</p>
                </div>
                <div style={{ display: 'flex', gap: 10 }}>
                  <button
                    onClick={() => setShowCreateProductModal(true)}
                    style={{ background: 'linear-gradient(135deg, #10b981, #059669)', border: 'none', color: 'white', padding: '10px 16px', borderRadius: 'var(--radius-md)', cursor: 'pointer', fontWeight: 600, fontSize: '0.88rem', display: 'flex', alignItems: 'center', gap: 6 }}
                  >
                    <Plus size={16} /> + Add Product
                  </button>
                  <button
                    onClick={() => setShowCreateServiceModal(true)}
                    style={{ background: 'linear-gradient(135deg, #06b6d4, #0284c7)', border: 'none', color: 'white', padding: '10px 16px', borderRadius: 'var(--radius-md)', cursor: 'pointer', fontWeight: 600, fontSize: '0.88rem', display: 'flex', alignItems: 'center', gap: 6 }}
                  >
                    <Plus size={16} /> + Add Service
                  </button>
                </div>
              </div>

              {/* Sub-Tabs: Pending Approvals | All Products | All Services */}
              <div style={{ display: 'flex', gap: 8, borderBottom: '1px solid var(--border-color)', paddingBottom: 12, marginBottom: 20 }}>
                <button
                  onClick={() => setMarketSubTab('approvals')}
                  style={{
                    background: marketSubTab === 'approvals' ? 'rgba(251, 191, 36, 0.15)' : 'transparent',
                    border: marketSubTab === 'approvals' ? '1px solid #fbbf24' : '1px solid transparent',
                    color: marketSubTab === 'approvals' ? '#fbbf24' : 'var(--text-secondary)',
                    padding: '8px 16px',
                    borderRadius: 'var(--radius-sm)',
                    cursor: 'pointer',
                    fontWeight: 600,
                    fontSize: '0.85rem'
                  }}
                >
                  Pending Approvals ({pendingApprovalsCount})
                </button>
                <button
                  onClick={() => setMarketSubTab('products')}
                  style={{
                    background: marketSubTab === 'products' ? 'rgba(16, 185, 129, 0.15)' : 'transparent',
                    border: marketSubTab === 'products' ? '1px solid #10b981' : '1px solid transparent',
                    color: marketSubTab === 'products' ? '#10b981' : 'var(--text-secondary)',
                    padding: '8px 16px',
                    borderRadius: 'var(--radius-sm)',
                    cursor: 'pointer',
                    fontWeight: 600,
                    fontSize: '0.85rem'
                  }}
                >
                  All Products ({products.length})
                </button>
                <button
                  onClick={() => setMarketSubTab('services')}
                  style={{
                    background: marketSubTab === 'services' ? 'rgba(6, 182, 212, 0.15)' : 'transparent',
                    border: marketSubTab === 'services' ? '1px solid #06b6d4' : '1px solid transparent',
                    color: marketSubTab === 'services' ? '#06b6d4' : 'var(--text-secondary)',
                    padding: '8px 16px',
                    borderRadius: 'var(--radius-sm)',
                    cursor: 'pointer',
                    fontWeight: 600,
                    fontSize: '0.85rem'
                  }}
                >
                  All Services &amp; Care ({services.length})
                </button>
              </div>

              {marketSubTab === 'approvals' && (
                <>
                  <h3 style={{ fontSize: '1.1rem', fontWeight: 600, margin: '16px 0 10px 0' }}>Products Awaiting Review</h3>
                  <div className="data-table-wrap" style={{ marginBottom: 24 }}>
                    <table className="data-table">
                      <thead>
                        <tr>
                          <th>Product Title</th>
                          <th>Category</th>
                          <th>Price</th>
                          <th>Seller</th>
                          <th>Status</th>
                          <th>Approval Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {products.map((prod) => (
                          <tr key={prod.id}>
                            <td style={{ fontWeight: 600 }}>{prod.title}</td>
                            <td style={{ color: 'var(--text-secondary)' }}>{prod.category}</td>
                            <td style={{ color: '#34d399', fontWeight: 600 }}>{prod.currency}{prod.price}</td>
                            <td>{prod.sellerName}</td>
                            <td>
                              <span className="status-badge" style={{ background: prod.approvalStatus === 'approved' ? 'rgba(52, 211, 153, 0.15)' : 'rgba(251, 191, 36, 0.15)', color: prod.approvalStatus === 'approved' ? '#34d399' : '#fbbf24' }}>
                                {prod.approvalStatus || 'approved'}
                              </span>
                            </td>
                            <td>
                              <div style={{ display: 'flex', gap: 8 }}>
                                <button 
                                  onClick={() => handleMarketplaceApproval('product', prod.id, 'approved')}
                                  style={{ background: 'rgba(52, 211, 153, 0.15)', border: '1px solid #34d399', color: '#34d399', padding: '4px 10px', borderRadius: 'var(--radius-sm)', cursor: 'pointer', fontSize: '0.8rem', fontWeight: 600 }}
                                >
                                  Approve
                                </button>
                                <button 
                                  onClick={() => handleMarketplaceApproval('product', prod.id, 'rejected')}
                                  style={{ background: 'rgba(239, 68, 68, 0.15)', border: '1px solid #f87171', color: '#f87171', padding: '4px 10px', borderRadius: 'var(--radius-sm)', cursor: 'pointer', fontSize: '0.8rem' }}
                                >
                                  Reject
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  <h3 style={{ fontSize: '1.1rem', fontWeight: 600, margin: '16px 0 10px 0' }}>Services Awaiting Review</h3>
                  <div className="data-table-wrap">
                    <table className="data-table">
                      <thead>
                        <tr>
                          <th>Service Title</th>
                          <th>Category</th>
                          <th>Price</th>
                          <th>Provider</th>
                          <th>Status</th>
                          <th>Approval Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {services.map((serv) => (
                          <tr key={serv.id}>
                            <td style={{ fontWeight: 600 }}>{serv.title}</td>
                            <td style={{ color: 'var(--text-secondary)' }}>{serv.category}</td>
                            <td style={{ color: '#38bdf8', fontWeight: 600 }}>{serv.price}</td>
                            <td>{serv.providerName}</td>
                            <td>
                              <span className="status-badge" style={{ background: serv.approvalStatus === 'approved' ? 'rgba(52, 211, 153, 0.15)' : 'rgba(251, 191, 36, 0.15)', color: serv.approvalStatus === 'approved' ? '#34d399' : '#fbbf24' }}>
                                {serv.approvalStatus || 'approved'}
                              </span>
                            </td>
                            <td>
                              <div style={{ display: 'flex', gap: 8 }}>
                                <button 
                                  onClick={() => handleMarketplaceApproval('service', serv.id, 'approved')}
                                  style={{ background: 'rgba(52, 211, 153, 0.15)', border: '1px solid #34d399', color: '#34d399', padding: '4px 10px', borderRadius: 'var(--radius-sm)', cursor: 'pointer', fontSize: '0.8rem', fontWeight: 600 }}
                                >
                                  Approve
                                </button>
                                <button 
                                  onClick={() => handleMarketplaceApproval('service', serv.id, 'rejected')}
                                  style={{ background: 'rgba(239, 68, 68, 0.15)', border: '1px solid #f87171', color: '#f87171', padding: '4px 10px', borderRadius: 'var(--radius-sm)', cursor: 'pointer', fontSize: '0.8rem' }}
                                >
                                  Reject
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </>
              )}

              {marketSubTab === 'products' && (
                <div className="data-table-wrap">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Product</th>
                        <th>Category</th>
                        <th>Price</th>
                        <th>Seller</th>
                        <th>Stock &amp; Status</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {products.map((prod) => {
                        const isPromoted = ads.some((a) => a.status === 'active' && a.targetType === 'product' && a.targetId === prod.id);
                        return (
                        <tr key={prod.id}>
                          <td style={{ fontWeight: 600 }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                              <img src={prod.image || 'https://images.unsplash.com/photo-1545249390-6bdfa286032f?w=100&auto=format&fit=crop&q=80'} alt={prod.title} style={{ width: 38, height: 38, borderRadius: 8, objectFit: 'cover' }} />
                              <div>
                                <div>{prod.title}</div>
                                {isPromoted && (
                                  <span style={{ fontSize: '0.68rem', fontWeight: 700, color: '#fbbf24', background: 'rgba(245, 158, 11, 0.14)', border: '1px solid rgba(245, 158, 11, 0.35)', padding: '1px 6px', borderRadius: 4, display: 'inline-block', marginTop: 2 }}>
                                    Active Ad
                                  </span>
                                )}
                              </div>
                            </div>
                          </td>
                          <td style={{ color: 'var(--text-secondary)' }}>{prod.category}</td>
                          <td style={{ color: '#34d399', fontWeight: 600 }}>{prod.currency}{prod.price}</td>
                          <td>{prod.sellerName}</td>
                          <td>
                            <span className="status-badge" style={{ background: prod.approvalStatus === 'approved' ? 'rgba(52, 211, 153, 0.15)' : 'rgba(251, 191, 36, 0.15)', color: prod.approvalStatus === 'approved' ? '#34d399' : '#fbbf24' }}>
                              {prod.approvalStatus || 'approved'}
                            </span>
                          </td>
                          <td>
                            <div style={{ display: 'flex', gap: 8 }}>
                              <button
                                onClick={() => handleQuickPromote('product', prod.id)}
                                disabled={promotingTargetKey === `product:${prod.id}`}
                                style={{ background: 'rgba(245, 158, 11, 0.15)', border: '1px solid #f59e0b', color: '#fbbf24', padding: '6px 12px', borderRadius: 'var(--radius-sm)', cursor: 'pointer', fontSize: '0.8rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 6 }}
                                title="Promote product into Home Feed and Explore ads"
                              >
                                <Megaphone size={14} /> {promotingTargetKey === `product:${prod.id}` ? 'Boosting...' : isPromoted ? 'Promote Again' : 'Promote'}
                              </button>
                              <button
                                onClick={() => handleDeleteProduct(prod.id)}
                                style={{ background: 'rgba(239, 68, 68, 0.15)', border: '1px solid rgba(239, 68, 68, 0.3)', color: '#f87171', padding: '6px 12px', borderRadius: 'var(--radius-sm)', cursor: 'pointer', fontSize: '0.8rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 6 }}
                              >
                                <Trash2 size={14} /> Delete
                              </button>
                            </div>
                          </td>
                        </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}

              {marketSubTab === 'services' && (
                <div className="data-table-wrap">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Service</th>
                        <th>Category</th>
                        <th>Rate</th>
                        <th>Provider</th>
                        <th>Location</th>
                        <th>Status</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {services.map((serv) => (
                        <tr key={serv.id}>
                          <td style={{ fontWeight: 600 }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                              <img src={serv.image || 'https://images.unsplash.com/photo-1516734212186-a967f81ad0d7?w=100&fit=crop'} alt={serv.title} style={{ width: 38, height: 38, borderRadius: 8, objectFit: 'cover' }} />
                              <div>{serv.title}</div>
                            </div>
                          </td>
                          <td style={{ color: 'var(--text-secondary)' }}>{serv.category}</td>
                          <td style={{ color: '#38bdf8', fontWeight: 600 }}>{serv.price}</td>
                          <td>{serv.providerName}</td>
                          <td style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>{serv.location || 'Local & Virtual'}</td>
                          <td>
                            <span className="status-badge" style={{ background: serv.approvalStatus === 'approved' ? 'rgba(52, 211, 153, 0.15)' : 'rgba(251, 191, 36, 0.15)', color: serv.approvalStatus === 'approved' ? '#34d399' : '#fbbf24' }}>
                              {serv.approvalStatus || 'approved'}
                            </span>
                          </td>
                          <td>
                            <div style={{ display: 'flex', gap: 8 }}>
                              <button
                                onClick={() => handleQuickPromote('service', serv.id)}
                                style={{ background: 'rgba(245, 158, 11, 0.15)', border: '1px solid #f59e0b', color: '#fbbf24', padding: '6px 12px', borderRadius: 'var(--radius-sm)', cursor: 'pointer', fontSize: '0.8rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 6 }}
                                title="Promote service into vertical feed ads"
                              >
                                <Megaphone size={14} /> Promote
                              </button>
                              <button
                                onClick={() => handleDeleteService(serv.id)}
                                style={{ background: 'rgba(239, 68, 68, 0.15)', border: '1px solid rgba(239, 68, 68, 0.3)', color: '#f87171', padding: '6px 12px', borderRadius: 'var(--radius-sm)', cursor: 'pointer', fontSize: '0.8rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 6 }}
                              >
                                <Trash2 size={14} /> Delete
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {activeTab === 'events' && (
            <div className="glass-panel" style={{ padding: '1.5rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 20, flexWrap: 'wrap', gap: 12 }}>
                <div>
                  <h2 style={{ fontSize: '1.5rem', fontWeight: 700, margin: 0, display: 'flex', alignItems: 'center', gap: 10 }}>
                    <Calendar color="#06b6d4" size={24} /> Community Events &amp; Meetups
                  </h2>
                  <p style={{ color: 'var(--text-secondary)', margin: '4px 0 0 0' }}>Manage local adoption drives, agility competitions, meetups, and promote events directly to the mobile feed.</p>
                </div>
                <button
                  onClick={() => setShowCreateEventModal(true)}
                  style={{ background: 'linear-gradient(135deg, #06b6d4, #0284c7)', border: 'none', color: 'white', padding: '10px 18px', borderRadius: 'var(--radius-md)', cursor: 'pointer', fontWeight: 600, fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: 8 }}
                >
                  <Plus size={16} /> + Create New Event
                </button>
              </div>

              <div className="data-table-wrap">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Event</th>
                      <th>Date &amp; Time</th>
                      <th>Location</th>
                      <th>Category</th>
                      <th>Attendees</th>
                      <th>Admission</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredEvents.map((ev) => (
                      <tr key={ev.id}>
                        <td style={{ fontWeight: 600 }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                            <img src={ev.image || 'https://images.unsplash.com/photo-1548767797-d8c844163c4c?w=100&fit=crop'} alt={ev.title} style={{ width: 40, height: 40, borderRadius: 8, objectFit: 'cover' }} />
                            <div>
                              <div>{ev.title}</div>
                              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Host: {ev.organizerName || 'Animandler Host'}</span>
                            </div>
                          </div>
                        </td>
                        <td style={{ color: 'var(--text-secondary)' }}>{ev.date} {ev.time ? `• ${ev.time}` : ''}</td>
                        <td style={{ color: 'var(--text-secondary)' }}>{ev.location}</td>
                        <td>
                          <span className="status-badge" style={{ background: 'rgba(6, 182, 212, 0.15)', color: '#06b6d4' }}>
                            {ev.category || 'Meetup'}
                          </span>
                        </td>
                        <td>{ev.attendeesCount || 1} attending</td>
                        <td>
                          <span style={{ color: ev.isPaid ? '#34d399' : '#38bdf8', fontWeight: 600 }}>
                            {ev.isPaid ? `${ev.ticketPrice || '$15'}` : 'Free'}
                          </span>
                        </td>
                        <td>
                          <div style={{ display: 'flex', gap: 8 }}>
                            <button
                              onClick={() => handleQuickPromote('event', ev.id)}
                              style={{ background: 'rgba(245, 158, 11, 0.15)', border: '1px solid #f59e0b', color: '#fbbf24', padding: '6px 12px', borderRadius: 'var(--radius-sm)', cursor: 'pointer', fontSize: '0.8rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 6 }}
                              title="Promote event into vertical ads in user feeds"
                            >
                              <Megaphone size={14} /> Promote
                            </button>
                            <button
                              onClick={() => handleDeleteEvent(ev.id)}
                              style={{ background: 'rgba(239, 68, 68, 0.15)', border: '1px solid rgba(239, 68, 68, 0.3)', color: '#f87171', padding: '6px 12px', borderRadius: 'var(--radius-sm)', cursor: 'pointer', fontSize: '0.8rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 6 }}
                            >
                              <Trash2 size={14} /> Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                    {filteredEvents.length === 0 && (
                      <tr>
                        <td colSpan={7} style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>
                          No events scheduled yet. Click "+ Create New Event" above to schedule an official community pet gathering!
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'profiles' && (
            <div className="glass-panel" style={{ padding: '1.5rem' }}>
              <div style={{ marginBottom: 20 }}>
                <h2 style={{ fontSize: '1.5rem', fontWeight: 700, margin: 0 }}>Animal Profiles Directory</h2>
                <p style={{ color: 'var(--text-secondary)', margin: '4px 0 0 0' }}>Manage pet accounts, verification badges, and handler links.</p>
              </div>
              <div className="data-table-wrap">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Avatar</th>
                      <th>Pet Name</th>
                      <th>Username</th>
                      <th>Breed</th>
                      <th>Handler</th>
                      <th>Followers</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredAnimals.map((animal) => (
                      <tr key={animal.id}>
                        <td>{renderAvatar(animal.avatar, animal.name, 40)}</td>
                        <td style={{ fontWeight: 600 }}>{animal.name}</td>
                        <td style={{ color: 'var(--brand-primary)' }}>{animal.username}</td>
                        <td style={{ color: 'var(--text-secondary)' }}>{animal.breed}</td>
                        <td>{animal.handlerName}</td>
                        <td>{(animal.followersCount || animal.followers || 0).toLocaleString()}</td>
                        <td>
                          <div style={{ display: 'flex', gap: 8 }}>
                            <button 
                              onClick={() => setSelectedAnimal(animal)}
                              style={{ background: 'rgba(255, 255, 255, 0.05)', border: '1px solid var(--border-color)', color: 'white', padding: '6px 12px', borderRadius: 'var(--radius-sm)', cursor: 'pointer', fontSize: '0.8rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 6 }}
                            >
                              <Eye size={14} /> View
                            </button>
                            <button 
                              onClick={() => handleToggleVerify(animal.id)}
                              style={{ background: animal.isVerified ? 'rgba(16, 185, 129, 0.15)' : 'rgba(255, 255, 255, 0.05)', border: '1px solid var(--border-color)', color: animal.isVerified ? '#34d399' : 'white', padding: '6px 12px', borderRadius: 'var(--radius-full)', cursor: 'pointer', fontSize: '0.8rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 6 }}
                            >
                              <CheckCircle2 size={14} color={animal.isVerified ? '#34d399' : '#64748b'} />
                              <span>{animal.isVerified ? 'Verified Pet' : 'Click to Verify'}</span>
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'users' && (
            <div className="glass-panel" style={{ padding: '1.5rem' }}>
              <div style={{ marginBottom: 20 }}>
                <h2 style={{ fontSize: '1.5rem', fontWeight: 700, margin: 0 }}>Registered Handlers & Account Governance</h2>
                <p style={{ color: 'var(--text-secondary)', margin: '4px 0 0 0' }}>Manage pet owners, ban/suspend accounts, and adjust subscription plans.</p>
              </div>
              <div className="data-table-wrap">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Handler Name</th>
                      <th>Username</th>
                      <th>Role</th>
                      <th>Account Status</th>
                      <th>Subscription Plan</th>
                      <th>Governance Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredUsers.map((user) => (
                      <tr key={user.id}>
                        <td style={{ fontWeight: 600 }}>
                          {user.name}
                          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{user.email}</div>
                        </td>
                        <td style={{ color: 'var(--text-secondary)' }}>@{user.username}</td>
                        <td>
                          <span className="status-badge" style={{ background: user.role === 'business' ? 'rgba(168, 85, 247, 0.2)' : 'rgba(56, 189, 248, 0.15)', color: user.role === 'business' ? '#c084fc' : '#38bdf8' }}>
                            {user.role}
                          </span>
                        </td>
                        <td>
                          <span className="status-badge" style={{ background: user.status === 'suspended' ? 'rgba(239, 68, 68, 0.15)' : 'rgba(52, 211, 153, 0.15)', color: user.status === 'suspended' ? '#f87171' : '#34d399' }}>
                            {user.status || 'active'}
                          </span>
                        </td>
                        <td>
                          <select 
                            value={user.subscriptionPlan || 'free'}
                            onChange={(e) => handleSubscriptionChange(user.id, e.target.value)}
                            style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border-color)', color: 'white', padding: '4px 8px', borderRadius: 'var(--radius-sm)', cursor: 'pointer' }}
                          >
                            <option value="free">Free Tier</option>
                            <option value="basic">Basic Business ($19/mo)</option>
                            <option value="enterprise">Enterprise Pro ($99/mo)</option>
                          </select>
                        </td>
                        <td>
                          <button 
                            onClick={() => handleUserStatusToggle(user.id, user.status)}
                            style={{ background: user.status === 'suspended' ? 'rgba(52, 211, 153, 0.15)' : 'rgba(239, 68, 68, 0.15)', border: '1px solid var(--border-color)', color: user.status === 'suspended' ? '#34d399' : '#f87171', padding: '5px 10px', borderRadius: 'var(--radius-sm)', cursor: 'pointer', fontSize: '0.8rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 6 }}
                          >
                            {user.status === 'suspended' ? <UserCheck size={14} /> : <UserX size={14} />}
                            <span>{user.status === 'suspended' ? 'Reinstate' : 'Suspend'}</span>
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'posts' && (
            <div className="glass-panel" style={{ padding: '1.5rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 20, flexWrap: 'wrap', gap: 12 }}>
                <div>
                  <h2 style={{ fontSize: '1.5rem', fontWeight: 700, margin: 0, display: 'flex', alignItems: 'center', gap: 10 }}>
                    <Video color="#38bdf8" size={24} /> Video Content &amp; Policy Moderation
                  </h2>
                  <p style={{ color: 'var(--text-secondary)', margin: '4px 0 0 0' }}>Enforce strict zero animal cruelty policies, suspend violating posts, or permanently remove non-compliant content.</p>
                </div>
              </div>

              {/* Policy Filter Pills */}
              <div style={{ display: 'flex', gap: 8, borderBottom: '1px solid var(--border-color)', paddingBottom: 12, marginBottom: 20 }}>
                <button
                  onClick={() => setPostsFilter('all')}
                  style={{
                    background: postsFilter === 'all' ? 'rgba(56, 189, 248, 0.15)' : 'transparent',
                    border: postsFilter === 'all' ? '1px solid #38bdf8' : '1px solid transparent',
                    color: postsFilter === 'all' ? '#38bdf8' : 'var(--text-secondary)',
                    padding: '8px 16px',
                    borderRadius: 'var(--radius-sm)',
                    cursor: 'pointer',
                    fontWeight: 600,
                    fontSize: '0.85rem'
                  }}
                >
                  All Posts ({posts.length})
                </button>
                <button
                  onClick={() => setPostsFilter('active')}
                  style={{
                    background: postsFilter === 'active' ? 'rgba(52, 211, 153, 0.15)' : 'transparent',
                    border: postsFilter === 'active' ? '1px solid #34d399' : '1px solid transparent',
                    color: postsFilter === 'active' ? '#34d399' : 'var(--text-secondary)',
                    padding: '8px 16px',
                    borderRadius: 'var(--radius-sm)',
                    cursor: 'pointer',
                    fontWeight: 600,
                    fontSize: '0.85rem'
                  }}
                >
                  Active &amp; Compliant ({posts.filter(p => !p.isSuspended).length})
                </button>
                <button
                  onClick={() => setPostsFilter('suspended')}
                  style={{
                    background: postsFilter === 'suspended' ? 'rgba(239, 68, 68, 0.15)' : 'transparent',
                    border: postsFilter === 'suspended' ? '1px solid #f87171' : '1px solid transparent',
                    color: postsFilter === 'suspended' ? '#f87171' : 'var(--text-secondary)',
                    padding: '8px 16px',
                    borderRadius: 'var(--radius-sm)',
                    cursor: 'pointer',
                    fontWeight: 600,
                    fontSize: '0.85rem'
                  }}
                >
                  Suspended / Flagged ({posts.filter(p => p.isSuspended).length})
                </button>
              </div>

              <div className="data-table-wrap">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Author</th>
                      <th>Caption</th>
                      <th>Engagement</th>
                      <th>Policy Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredPosts.map((post) => (
                      <tr key={post.id} style={{ background: post.isSuspended ? 'rgba(239, 68, 68, 0.05)' : undefined }}>
                        <td style={{ fontWeight: 600 }}>
                          <span style={{ marginRight: 6 }}>{renderAvatar(post.animalAvatar, post.animalName, 28)}</span>
                          {post.animalName}
                        </td>
                        <td style={{ maxWidth: 320, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', color: 'var(--text-secondary)' }}>
                          {post.caption}
                        </td>
                        <td>
                          <div style={{ display: 'flex', gap: 10, fontSize: '0.85rem' }}>
                            <span>❤️ {post.likesCount?.toLocaleString()}</span>
                            <span>💬 {post.commentsCount}</span>
                          </div>
                        </td>
                        <td>
                          {post.isSuspended ? (
                            <span style={{ background: 'rgba(239, 68, 68, 0.18)', border: '1px solid #f87171', color: '#f87171', padding: '4px 10px', borderRadius: 'var(--radius-full)', fontSize: '0.75rem', fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                              <AlertTriangle size={12} /> Suspended: {post.suspensionReason || 'Policy Violation'}
                            </span>
                          ) : (
                            <span style={{ background: 'rgba(52, 211, 153, 0.15)', border: '1px solid #34d399', color: '#34d399', padding: '4px 10px', borderRadius: 'var(--radius-full)', fontSize: '0.75rem', fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                              <CheckCircle2 size={12} /> Active &amp; Safe
                            </span>
                          )}
                        </td>
                        <td>
                          <button
                            className="post-detail-action"
                            onClick={() => setSelectedPost(post)}
                            title="View caption, engagement, media and moderation details"
                          >
                            <Eye size={14} /> More Details
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'audit' && (
            <div className="glass-panel" style={{ padding: '1.5rem' }}>
              <div style={{ marginBottom: 20 }}>
                <h2 style={{ fontSize: '1.5rem', fontWeight: 700, margin: 0, display: 'flex', alignItems: 'center', gap: 10 }}>
                  <FileText color="#38bdf8" size={24} /> Moderator Audit Logs
                </h2>
                <p style={{ color: 'var(--text-secondary)', margin: '4px 0 0 0' }}>Timestamped security trail of all actions performed by administrators.</p>
              </div>
              <div className="data-table-wrap">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Timestamp</th>
                      <th>Admin User</th>
                      <th>Action Performed</th>
                      <th>Details & Scope</th>
                    </tr>
                  </thead>
                  <tbody>
                    {auditLogs.map((log) => (
                      <tr key={log.id}>
                        <td style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>{log.timestamp}</td>
                        <td style={{ fontWeight: 600 }}>{log.adminName}</td>
                        <td>
                          <span className="status-badge" style={{ background: 'rgba(56, 189, 248, 0.15)', color: '#38bdf8' }}>
                            {log.action}
                          </span>
                        </td>
                        <td style={{ color: 'var(--text-secondary)' }}>{log.details}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'settings' && (
            <div className="settings-grid">
              
              {/* Card 1: Admin Profile & Credentials */}
              <div className="glass-panel settings-card">
                <div className="settings-card-header">
                  <ShieldCheck color="#38bdf8" size={24} />
                  <div>
                    <h3 style={{ margin: 0, fontSize: '1.2rem', fontWeight: 700 }}>Admin Profile & Credentials</h3>
                    <p style={{ margin: 0, fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Update email, name, and admin security password.</p>
                  </div>
                </div>

                {profileMsg && (
                  <div style={{ padding: '8px 12px', background: 'rgba(52, 211, 153, 0.15)', border: '1px solid #34d399', borderRadius: 8, color: '#34d399', fontSize: '0.85rem', marginBottom: 16, display: 'flex', alignItems: 'center', gap: 6 }}>
                    <Check size={16} /> {profileMsg}
                  </div>
                )}

                <form onSubmit={handleUpdateProfile} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: 6 }}>Admin Display Name</label>
                    <div style={{ display: 'flex', alignItems: 'center', background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border-color)', borderRadius: 8, padding: '8px 12px' }}>
                      <Users size={16} color="var(--text-muted)" style={{ marginRight: 8 }} />
                      <input 
                        type="text" 
                        value={adminName} 
                        onChange={(e) => setAdminName(e.target.value)}
                        style={{ background: 'transparent', border: 'none', color: 'white', outline: 'none', width: '100%' }}
                      />
                    </div>
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: 6 }}>Admin Email Address</label>
                    <div style={{ display: 'flex', alignItems: 'center', background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border-color)', borderRadius: 8, padding: '8px 12px' }}>
                      <Mail size={16} color="var(--text-muted)" style={{ marginRight: 8 }} />
                      <input 
                        type="email" 
                        value={adminEmail} 
                        onChange={(e) => setAdminEmail(e.target.value)}
                        style={{ background: 'transparent', border: 'none', color: 'white', outline: 'none', width: '100%' }}
                      />
                    </div>
                  </div>

                  <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: 14, marginTop: 4 }}>
                    <h4 style={{ margin: '0 0 10px 0', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>Change Password</h4>
                    
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                      <div>
                        <input 
                          type="password" 
                          placeholder="Current password" 
                          value={currentPassword}
                          onChange={(e) => setCurrentPassword(e.target.value)}
                          style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border-color)', borderRadius: 8, padding: '8px 12px', color: 'white', outline: 'none', width: '100%', fontSize: '0.85rem' }}
                        />
                      </div>
                      <div>
                        <input 
                          type="password" 
                          placeholder="New password" 
                          value={newPassword}
                          onChange={(e) => setNewPassword(e.target.value)}
                          style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border-color)', borderRadius: 8, padding: '8px 12px', color: 'white', outline: 'none', width: '100%', fontSize: '0.85rem' }}
                        />
                      </div>
                      <div>
                        <input 
                          type="password" 
                          placeholder="Confirm new password" 
                          value={confirmPassword}
                          onChange={(e) => setConfirmPassword(e.target.value)}
                          style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border-color)', borderRadius: 8, padding: '8px 12px', color: 'white', outline: 'none', width: '100%', fontSize: '0.85rem' }}
                        />
                      </div>
                    </div>
                  </div>

                  <button 
                    type="submit"
                    style={{ background: 'linear-gradient(135deg, #38bdf8, #818cf8)', border: 'none', color: 'white', padding: '10px 16px', borderRadius: 8, fontWeight: 600, cursor: 'pointer', marginTop: 6, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}
                  >
                    <Key size={16} /> Save Admin Profile
                  </button>
                </form>
              </div>

              {/* Card 2: Invite Admins & Moderators */}
              <div className="glass-panel settings-card">
                <div className="settings-card-header">
                  <UserPlus color="#818cf8" size={24} />
                  <div>
                    <h3 style={{ margin: 0, fontSize: '1.2rem', fontWeight: 700 }}>Invite Admins & Moderators</h3>
                    <p style={{ margin: 0, fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Grant moderation privileges to team members.</p>
                  </div>
                </div>

                {inviteMsg && (
                  <div style={{ padding: '8px 12px', background: 'rgba(52, 211, 153, 0.15)', border: '1px solid #34d399', borderRadius: 8, color: '#34d399', fontSize: '0.85rem', marginBottom: 16, display: 'flex', alignItems: 'center', gap: 6 }}>
                    <Check size={16} /> {inviteMsg}
                  </div>
                )}

                <form onSubmit={handleInviteTeamMember} style={{ display: 'flex', flexDirection: 'column', gap: 12, marginBottom: 24 }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: 4 }}>Email Address</label>
                    <input 
                      type="email" 
                      placeholder="colleague@animaltok.com" 
                      value={inviteEmail}
                      onChange={(e) => setInviteEmail(e.target.value)}
                      required
                      style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border-color)', borderRadius: 8, padding: '8px 12px', color: 'white', outline: 'none', width: '100%', fontSize: '0.85rem' }}
                    />
                  </div>

                  <div className="invite-grid">
                    <div>
                      <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: 4 }}>Full Name (Optional)</label>
                      <input 
                        type="text" 
                        placeholder="Alex Rivera" 
                        value={inviteName}
                        onChange={(e) => setInviteName(e.target.value)}
                        style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border-color)', borderRadius: 8, padding: '8px 12px', color: 'white', outline: 'none', width: '100%', fontSize: '0.85rem' }}
                      />
                    </div>

                    <div>
                      <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: 4 }}>Role Permission</label>
                      <select 
                        value={inviteRole}
                        onChange={(e) => setInviteRole(e.target.value as 'admin' | 'moderator')}
                        style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border-color)', borderRadius: 8, padding: '8px 12px', color: 'white', outline: 'none', width: '100%', fontSize: '0.85rem', cursor: 'pointer' }}
                      >
                        <option value="moderator">Moderator (Reports & Content)</option>
                        <option value="admin">Full Admin (All Controls)</option>
                      </select>
                    </div>
                  </div>

                  <button 
                    type="submit"
                    style={{ background: 'rgba(129, 140, 248, 0.15)', border: '1px solid #818cf8', color: '#818cf8', padding: '9px 16px', borderRadius: 8, fontWeight: 600, cursor: 'pointer', marginTop: 4, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}
                  >
                    <UserPlus size={16} /> Send Invitation Email
                  </button>
                </form>

                {/* Team Members List */}
                <h4 style={{ margin: '0 0 10px 0', fontSize: '0.95rem', color: 'var(--text-secondary)' }}>Active Team Members ({teamMembers.length})</h4>
                <div className="team-list">
                  {teamMembers.map(member => (
                    <div className="team-member" key={member.id}>
                      <div className="team-member-info">
                        <p style={{ margin: 0, fontSize: '0.85rem', fontWeight: 600 }}>{member.name}</p>
                        <p style={{ margin: 0, fontSize: '0.75rem', color: 'var(--text-muted)' }}>{member.email}</p>
                      </div>
                      <div style={{ textAlign: 'right' }}>
                        <span className="status-badge" style={{ background: member.role === 'Super Admin' || member.role === 'Admin' ? 'rgba(56, 189, 248, 0.15)' : 'rgba(168, 85, 247, 0.15)', color: member.role === 'Super Admin' || member.role === 'Admin' ? '#38bdf8' : '#c084fc', fontSize: '0.7rem' }}>
                          {member.role}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Card 3: System & Security Rules */}
              <div className="glass-panel settings-card settings-card-wide">
                <h3 style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: 12 }}>Platform & Security Configuration</h3>
                
                <div className="security-grid">
                  <div className="security-setting">
                    <div className="security-setting-copy">
                      <h4 style={{ margin: 0, fontSize: '0.9rem' }}>Auto-Approve Verified Animals</h4>
                      <p style={{ margin: 0, fontSize: '0.75rem', color: 'var(--text-muted)' }}>Automatically grant verified status to registered business profiles</p>
                    </div>
                    <input 
                      type="checkbox" 
                      checked={autoApproveVerified} 
                      onChange={(e) => setAutoApproveVerified(e.target.checked)}
                      className="settings-toggle"
                    />
                  </div>

                  <div className="security-setting">
                    <div className="security-setting-copy">
                      <h4 style={{ margin: 0, fontSize: '0.9rem' }}>Two-Factor Authentication (2FA)</h4>
                      <p style={{ margin: 0, fontSize: '0.75rem', color: 'var(--text-muted)' }}>Require 2FA code on admin login</p>
                    </div>
                    <input 
                      type="checkbox" 
                      checked={enable2FA} 
                      onChange={(e) => setEnable2FA(e.target.checked)}
                      className="settings-toggle"
                    />
                  </div>

                  <div className="security-setting">
                    <div className="security-setting-copy">
                      <h4 style={{ margin: 0, fontSize: '0.9rem' }}>Realtime Socket Engine</h4>
                      <p style={{ margin: 0, fontSize: '0.75rem', color: 'var(--text-muted)' }}>Broadcast live post likes, comments, & follower changes</p>
                    </div>
                    <span 
                      onClick={() => setSocketActive(!socketActive)}
                      className="status-badge" 
                      style={{ background: socketActive ? 'rgba(52, 211, 153, 0.15)' : 'rgba(248, 113, 113, 0.15)', color: socketActive ? '#34d399' : '#f87171', cursor: 'pointer' }}
                    >
                      {socketActive ? 'ACTIVE' : 'INACTIVE'}
                    </span>
                  </div>
                </div>
              </div>

            </div>
          )}
        </div>
      </main>

      {/* --- INTERACTIVE MODALS --- */}

      {/* 1. Animal Profile Detail Modal */}
      {selectedAnimal && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(8px)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }}>
          <div className="glass-panel" style={{ width: '100%', maxWidth: 550, maxHeight: '90vh', overflowY: 'auto', padding: 0, overflow: 'hidden', position: 'relative' }}>
            <button 
              onClick={() => setSelectedAnimal(null)}
              style={{ position: 'absolute', top: 12, right: 12, width: 32, height: 32, borderRadius: '50%', background: 'rgba(0,0,0,0.6)', border: 'none', color: 'white', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 10 }}
            >
              <X size={18} />
            </button>

            <div style={{ height: 160, backgroundImage: `url(${selectedAnimal.coverImage || 'https://images.unsplash.com/photo-1552053831-71594a27632d?w=800&auto=format&fit=crop&q=80'})`, backgroundSize: 'cover', backgroundPosition: 'center', position: 'relative' }}>
              <div style={{ position: 'absolute', bottom: -30, left: 24, width: 70, height: 70, borderRadius: '50%', background: 'var(--bg-surface)', border: '3px solid var(--brand-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 12px rgba(0,0,0,0.4)', overflow: 'hidden' }}>
                {renderAvatar(selectedAnimal.avatar, selectedAnimal.name, 70)}
              </div>
            </div>

            <div style={{ padding: '40px 24px 24px 24px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div>
                  <h3 style={{ margin: 0, fontSize: '1.5rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: 8 }}>
                    {selectedAnimal.name}
                    {selectedAnimal.isVerified && <CheckCircle2 size={18} color="#34d399" />}
                  </h3>
                  <p style={{ margin: 0, color: 'var(--brand-primary)', fontWeight: 600 }}>{selectedAnimal.username}</p>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <span className="status-badge status-active">{selectedAnimal.breed || 'Pet'}</span>
                </div>
              </div>

              <div style={{ display: 'flex', gap: 16, margin: '16px 0', padding: '12px 16px', background: 'rgba(255,255,255,0.03)', borderRadius: 12 }}>
                <div>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Followers</span>
                  <p style={{ margin: 0, fontSize: '1.1rem', fontWeight: 700 }}>{((selectedAnimal.followersCount || selectedAnimal.followers || 0)).toLocaleString()}</p>
                </div>
                <div style={{ borderLeft: '1px solid var(--border-color)', paddingLeft: 16 }}>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Location</span>
                  <p style={{ margin: 0, fontSize: '0.9rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 4 }}>
                    <MapPin size={14} color="#38bdf8" /> {selectedAnimal.location || 'United States'}
                  </p>
                </div>
              </div>

              <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', lineHeight: 1.5 }}>
                {selectedAnimal.bio || 'Official pet account on AnimalTok.'}
              </p>

              <div style={{ marginTop: 20 }}>
                <h4 style={{ margin: '0 0 10px 0', fontSize: '0.9rem', color: 'var(--text-muted)' }}>Photo Gallery</h4>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
                  {(selectedAnimal.photos || [selectedAnimal.coverImage]).map((img, idx) => (
                    <img key={idx} src={img} alt="Pet photo" style={{ width: '100%', height: 90, objectFit: 'cover', borderRadius: 8, border: '1px solid var(--border-color)' }} />
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 2. Video Post More Details Modal */}
      {selectedPost && (
        <div
          className="post-detail-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setSelectedPost(null);
          }}
        >
          <div className="post-detail-modal">
            <button
              className="post-detail-close"
              onClick={() => setSelectedPost(null)}
              title="Close video details"
            >
              <X size={18} />
            </button>

            <div className="post-detail-layout">
              <div className="post-detail-media">
                <div className="post-detail-media-frame">
                  {selectedPost.videoUrl ? (
                    <video src={selectedPost.videoUrl} controls autoPlay />
                  ) : (
                    <img src={selectedPost.imageUrl} alt={selectedPost.caption || 'Post media'} />
                  )}
                </div>
              </div>

              <div className="post-detail-content">
                <div className="post-detail-author">
                  {renderAvatar(selectedPost.animalAvatar, selectedPost.animalName, 42)}
                  <div style={{ minWidth: 0 }}>
                    <div className="post-detail-author-name">{selectedPost.animalName}</div>
                    <span className="status-badge" style={{
                      marginTop: 5,
                      display: 'inline-flex',
                      alignItems: 'center',
                      background: selectedPost.isSuspended ? 'rgba(239,68,68,.15)' : 'rgba(52,211,153,.15)',
                      color: selectedPost.isSuspended ? '#f87171' : '#34d399'
                    }}>
                      {selectedPost.isSuspended ? 'Suspended' : 'Active & Safe'}
                    </span>
                  </div>
                </div>

                <div>
                  <span className="post-detail-field-label">Caption</span>
                  <p className="post-detail-caption">
                    {selectedPost.caption || 'No caption provided.'}
                  </p>
                </div>

                <div className="post-detail-grid">
                  <div className="post-detail-field">
                    <span className="post-detail-field-label">Likes</span>
                    <div className="post-detail-field-value">❤️ {(selectedPost.likesCount || 0).toLocaleString()}</div>
                  </div>
                  <div className="post-detail-field">
                    <span className="post-detail-field-label">Comments</span>
                    <div className="post-detail-field-value">💬 {(selectedPost.commentsCount || 0).toLocaleString()}</div>
                  </div>
                  <div className="post-detail-field">
                    <span className="post-detail-field-label">Shares</span>
                    <div className="post-detail-field-value">↗ {(selectedPost.sharesCount || 0).toLocaleString()}</div>
                  </div>
                  <div className="post-detail-field">
                    <span className="post-detail-field-label">Posted</span>
                    <div className="post-detail-field-value">
                      {selectedPost.createdAt
                        ? new Date(selectedPost.createdAt).toLocaleString()
                        : 'Date unavailable'}
                    </div>
                  </div>
                  <div className="post-detail-field post-detail-field-wide">
                    <span className="post-detail-field-label">Policy Status</span>
                    <div className="post-detail-field-value">
                      {selectedPost.isSuspended
                        ? selectedPost.suspensionReason || 'Suspended for a policy violation'
                        : 'No moderation action. This post is visible and compliant.'}
                    </div>
                  </div>
                  {selectedPost.isSuspended && selectedPost.suspendedAt && (
                    <div className="post-detail-field post-detail-field-wide">
                      <span className="post-detail-field-label">Suspended At</span>
                      <div className="post-detail-field-value">
                        {new Date(selectedPost.suspendedAt).toLocaleString()}
                      </div>
                    </div>
                  )}
                </div>

                <div className="post-detail-actions">
                  {!selectedPost.isSuspended ? (
                    <button
                      type="button"
                      onClick={() => {
                        const post = selectedPost;
                        setSelectedPost(null);
                        setPostToSuspend(post);
                      }}
                      style={{ border: '1px solid rgba(239,68,68,.45)', background: 'rgba(239,68,68,.12)', color: '#f87171' }}
                    >
                      <ShieldAlert size={15} /> Suspend Post
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        handleToggleSuspendPost(selectedPost);
                        setSelectedPost(null);
                      }}
                      style={{ border: '1px solid #34d399', background: 'rgba(52,211,153,.12)', color: '#34d399' }}
                    >
                      <CheckCircle2 size={15} /> Restore Post
                    </button>
                  )}
                  {!selectedPost.isSuspended && (
                    <button
                      type="button"
                      onClick={() => {
                        const post = selectedPost;
                        setSelectedPost(null);
                        handleQuickPromote('post', post.id);
                      }}
                      style={{ border: '1px solid #f59e0b', background: 'rgba(245,158,11,.12)', color: '#fbbf24' }}
                    >
                      <Megaphone size={15} /> Promote Post
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      const post = selectedPost;
                      setSelectedPost(null);
                      setPostToDelete(post.id);
                    }}
                    style={{ border: '1px solid rgba(148,163,184,.35)', background: 'rgba(255,255,255,.05)', color: '#cbd5e1', gridColumn: '1 / -1' }}
                  >
                    <Trash2 size={15} /> Permanently Delete Post
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 3. Delete Confirmation Modal */}
      {postToDelete && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(4px)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }}>
          <div className="glass-panel" style={{ width: '100%', maxWidth: 400, padding: '1.5rem', textAlign: 'center' }}>
            <AlertTriangle size={48} color="#f87171" style={{ marginBottom: 12 }} />
            <h3 style={{ margin: 0, fontSize: '1.2rem', fontWeight: 700 }}>Confirm Post Removal</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', margin: '8px 0 20px 0' }}>
              Are you sure you want to delete this video post from AnimalTok? This moderation action cannot be undone.
            </p>
            <div style={{ display: 'flex', gap: 12, justifyContent: 'center' }}>
              <button 
                onClick={() => setPostToDelete(null)}
                style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid var(--border-color)', color: 'white', padding: '8px 16px', borderRadius: 8, cursor: 'pointer' }}
              >
                Cancel
              </button>
              <button 
                onClick={confirmDeletePost}
                style={{ background: '#f87171', border: 'none', color: 'white', padding: '8px 16px', borderRadius: 8, fontWeight: 600, cursor: 'pointer' }}
              >
                Yes, Delete Post
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 4. Create / Edit Ad Campaign Modal (with File Upload, Target Picker & Live Preview) */}
      {showCreateAdModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.85)', backdropFilter: 'blur(10px)', zIndex: 1100, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }}>
          <div className="glass-panel" style={{ width: '100%', maxWidth: 940, maxHeight: '90vh', overflowY: 'auto', padding: '2rem', position: 'relative' }}>
            <button 
              onClick={() => {
                setShowCreateAdModal(false);
                setEditingAdId(null);
              }}
              style={{ position: 'absolute', top: 16, right: 16, background: 'rgba(255,255,255,0.1)', border: 'none', color: 'white', width: 32, height: 32, borderRadius: '50%', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
            >
              <X size={18} />
            </button>

            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 20 }}>
              <Megaphone color="#06b6d4" size={24} />
              <div>
                <h3 style={{ margin: 0, fontSize: '1.4rem', fontWeight: 800 }}>
                  {editingAdId ? 'Edit Ad Campaign' : 'Create Sponsored Ad Campaign'}
                </h3>
                <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                  Launch or edit ads for veterinary clinics, brands, or custom creative linked directly to an in-app Product, Service, Event, or Post.
                </p>
              </div>
            </div>

            {adFormMsg && (
              <div style={{ padding: '8px 14px', background: 'rgba(245, 158, 11, 0.16)', border: '1px solid #f59e0b', borderRadius: 8, color: '#fbbf24', fontSize: '0.85rem', marginBottom: 16 }}>
                {adFormMsg}
              </div>
            )}

            <div style={{ display: 'grid', gridTemplateColumns: '1.1fr 0.9fr', gap: 24, alignItems: 'start' }}>
              {/* Form Column */}
              <form onSubmit={handleCreateAd} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 4 }}>
                      Ad Destination Type
                    </label>
                    <select
                      value={newAdTargetType}
                      onChange={(e) => {
                        const next = e.target.value as 'external' | 'product' | 'service' | 'event' | 'post';
                        setNewAdTargetType(next);
                        setNewAdTargetId('');
                      }}
                      style={{ background: 'var(--bg-surface)', border: '1px solid var(--border-color)', borderRadius: 8, padding: '10px 14px', color: 'white', width: '100%', fontSize: '0.9rem', cursor: 'pointer' }}
                    >
                      <option value="external">External Link / Website / Phone</option>
                      <option value="product">In-App Product</option>
                      <option value="service">In-App Service</option>
                      <option value="event">In-App Event</option>
                      <option value="post">In-App Post / Video</option>
                    </select>
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 4 }}>
                      Placements *
                    </label>
                    <div style={{ display: 'flex', gap: 8, paddingTop: 4 }}>
                      {(['feed', 'explore'] as const).map((pl) => {
                        const active = newAdPlacements.includes(pl);
                        return (
                          <button
                            key={pl}
                            type="button"
                            onClick={() => setNewAdPlacements((prev) => togglePlacementInList(prev, pl))}
                            style={{
                              flex: 1,
                              padding: '8px 10px',
                              borderRadius: 8,
                              border: `1px solid ${active ? '#06b6d4' : 'var(--border-color)'}`,
                              background: active ? 'rgba(6, 182, 212, 0.16)' : 'rgba(255,255,255,0.04)',
                              color: active ? '#38bdf8' : 'var(--text-secondary)',
                              fontWeight: 700,
                              fontSize: '0.8rem',
                              cursor: 'pointer',
                            }}
                          >
                            {pl === 'feed' ? 'Home Feed' : 'Explore'}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {newAdTargetType !== 'external' && (
                  <div>
                    <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 4 }}>
                      Select {newAdTargetType.toUpperCase()} to Link *
                    </label>
                    <select
                      value={newAdTargetId}
                      onChange={(e) => handleSelectAdTargetItem(newAdTargetType, e.target.value)}
                      style={{ background: 'var(--bg-surface)', border: '1px solid var(--border-color)', borderRadius: 8, padding: '10px 14px', color: 'white', width: '100%', fontSize: '0.9rem', cursor: 'pointer' }}
                    >
                      <option value="">-- Choose {newAdTargetType} --</option>
                      {newAdTargetType === 'product' &&
                        products.map((p) => (
                          <option key={p.id} value={p.id}>
                            {p.title} ({p.currency || '$'}{p.price}) — {p.sellerName}
                          </option>
                        ))}
                      {newAdTargetType === 'service' &&
                        services.map((s) => (
                          <option key={s.id} value={s.id}>
                            {s.title} ({s.price}) — {s.providerName}
                          </option>
                        ))}
                      {newAdTargetType === 'event' &&
                        events.map((ev) => (
                          <option key={ev.id} value={ev.id}>
                            {ev.title} ({ev.date})
                          </option>
                        ))}
                      {newAdTargetType === 'post' &&
                        posts.map((post) => (
                          <option key={post.id} value={post.id}>
                            @{post.animalName} — {(post.caption || '').slice(0, 45)}
                          </option>
                        ))}
                    </select>
                  </div>
                )}

                <div>
                  <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 4 }}>
                    Company / Advertiser Name *
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Austin Pet Emergency Hospital"
                    value={newAdAdvertiser}
                    onChange={e => setNewAdAdvertiser(e.target.value)}
                    required
                    style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid var(--border-color)', borderRadius: 8, padding: '10px 14px', color: 'white', width: '100%', fontSize: '0.9rem' }}
                  />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 4 }}>
                      Ad Format *
                    </label>
                    <select
                      value={newAdType}
                      onChange={e => setNewAdType(e.target.value as any)}
                      style={{ background: 'var(--bg-surface)', border: '1px solid var(--border-color)', borderRadius: 8, padding: '10px 14px', color: 'white', width: '100%', fontSize: '0.9rem', cursor: 'pointer' }}
                    >
                      <option value="video">🎬 Vertical Video Ad</option>
                      <option value="image">🖼️ Picture / Banner Ad</option>
                      <option value="audio">🎵 Audio Ad (Single / Track)</option>
                    </select>
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 4 }}>
                      Category
                    </label>
                    <select
                      value={newAdCategory}
                      onChange={e => setNewAdCategory(e.target.value)}
                      style={{ background: 'var(--bg-surface)', border: '1px solid var(--border-color)', borderRadius: 8, padding: '10px 14px', color: 'white', width: '100%', fontSize: '0.9rem', cursor: 'pointer' }}
                    >
                      <option value="Pet Hospital">Pet Hospital</option>
                      <option value="Vet Care">Vet Care & Vaccines</option>
                      <option value="Emergency Care">Emergency Care 24/7</option>
                      <option value="Pet Products">Pet Products & Food</option>
                      <option value="Grooming">Pet Grooming & Spa</option>
                      <option value="Artist Music">Artist Music Promotion</option>
                    </select>
                  </div>
                </div>

                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                    <label style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-secondary)' }}>
                      Media File URL ({newAdType === 'video' ? 'Direct .mp4 video URL' : newAdType === 'image' ? 'Image / Banner URL' : 'Audio .mp3 URL'}) *
                    </label>
                    <label style={{ display: 'inline-flex', alignItems: 'center', gap: 5, padding: '4px 10px', borderRadius: 6, background: 'rgba(6, 182, 212, 0.16)', border: '1px solid #06b6d4', color: '#38bdf8', fontSize: '0.75rem', fontWeight: 700, cursor: 'pointer' }}>
                      <Upload size={12} /> {uploadingAdMedia ? 'Uploading...' : 'Upload Media'}
                      <input
                        type="file"
                        accept="video/*,image/*,audio/*"
                        disabled={uploadingAdMedia}
                        style={{ display: 'none' }}
                        onChange={(e) => {
                          const file = e.target.files?.[0] || null;
                          handleUploadAdAsset(file, 'media');
                          e.target.value = '';
                        }}
                      />
                    </label>
                  </div>
                  <input
                    type="url"
                    placeholder="https://.../video.mp4 or image.jpg (or click Upload Media)"
                    value={newAdMediaUrl}
                    onChange={e => setNewAdMediaUrl(e.target.value)}
                    required
                    style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid var(--border-color)', borderRadius: 8, padding: '10px 14px', color: 'white', width: '100%', fontSize: '0.9rem' }}
                  />
                </div>

                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                    <label style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-secondary)' }}>
                      Advertiser Logo / Avatar URL
                    </label>
                    <label style={{ display: 'inline-flex', alignItems: 'center', gap: 5, padding: '4px 10px', borderRadius: 6, background: 'rgba(255,255,255,0.08)', border: '1px solid var(--border-color)', color: '#cbd5e1', fontSize: '0.75rem', fontWeight: 600, cursor: 'pointer' }}>
                      <Upload size={12} /> {uploadingAdLogo ? 'Uploading...' : 'Upload Logo'}
                      <input
                        type="file"
                        accept="image/*"
                        disabled={uploadingAdLogo}
                        style={{ display: 'none' }}
                        onChange={(e) => {
                          const file = e.target.files?.[0] || null;
                          handleUploadAdAsset(file, 'avatar');
                          e.target.value = '';
                        }}
                      />
                    </label>
                  </div>
                  <input
                    type="url"
                    value={newAdAvatar}
                    onChange={e => setNewAdAvatar(e.target.value)}
                    style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid var(--border-color)', borderRadius: 8, padding: '10px 14px', color: 'white', width: '100%', fontSize: '0.9rem' }}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 4 }}>
                    Headline / Campaign Title *
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. 24/7 Emergency Surgery & Radiography"
                    value={newAdTitle}
                    onChange={e => setNewAdTitle(e.target.value)}
                    required
                    style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid var(--border-color)', borderRadius: 8, padding: '10px 14px', color: 'white', width: '100%', fontSize: '0.9rem' }}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 4 }}>
                    Promotional Copy / Description
                  </label>
                  <textarea
                    rows={3}
                    placeholder="Enter message for pet owners scrolling through the feed..."
                    value={newAdCaption}
                    onChange={e => setNewAdCaption(e.target.value)}
                    style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid var(--border-color)', borderRadius: 8, padding: '10px 14px', color: 'white', width: '100%', fontSize: '0.9rem', resize: 'vertical' }}
                  />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 4 }}>
                      Sponsor Tag / Badge
                    </label>
                    <input
                      type="text"
                      placeholder="Verified Hospital Partner"
                      value={newAdBadge}
                      onChange={e => setNewAdBadge(e.target.value)}
                      style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid var(--border-color)', borderRadius: 8, padding: '10px 14px', color: 'white', width: '100%', fontSize: '0.9rem' }}
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 4 }}>
                      CTA Button Label
                    </label>
                    <input
                      type="text"
                      placeholder="Book Appointment 🩺"
                      value={newAdCtaText}
                      onChange={e => setNewAdCtaText(e.target.value)}
                      style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid var(--border-color)', borderRadius: 8, padding: '10px 14px', color: 'white', width: '100%', fontSize: '0.9rem' }}
                    />
                  </div>
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 4 }}>
                    Destination Link (Website, Deep Link, or Phone)
                  </label>
                  <input
                    type="text"
                    placeholder="https://... or tel:+1512..."
                    value={newAdCtaUrl}
                    onChange={e => setNewAdCtaUrl(e.target.value)}
                    style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid var(--border-color)', borderRadius: 8, padding: '10px 14px', color: 'white', width: '100%', fontSize: '0.9rem' }}
                  />
                </div>

                {editingAdId && (
                  <div style={{ background: 'rgba(16, 185, 129, 0.08)', border: '1px solid rgba(16, 185, 129, 0.25)', borderRadius: 10, padding: 12 }}>
                    <div style={{ fontSize: '0.78rem', fontWeight: 700, color: '#34d399', marginBottom: 8 }}>
                      Campaign Cost Override (Optional)
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr', gap: 8 }}>
                      <div>
                        <label style={{ display: 'block', fontSize: '0.72rem', color: 'var(--text-secondary)', marginBottom: 3 }}>Model</label>
                        <select
                          value={newAdBillingModel}
                          onChange={(e) => setNewAdBillingModel(e.target.value as '' | 'click' | 'view' | 'impression')}
                          style={{ background: 'var(--bg-surface)', border: '1px solid var(--border-color)', borderRadius: 6, padding: '7px 8px', color: 'white', width: '100%', fontSize: '0.8rem' }}
                        >
                          <option value="">House / Free</option>
                          <option value="click">CPC (Click)</option>
                          <option value="view">CPV (View)</option>
                          <option value="impression">CPM (Impr)</option>
                        </select>
                      </div>
                      <div>
                        <label style={{ display: 'block', fontSize: '0.72rem', color: 'var(--text-secondary)', marginBottom: 3 }}>Currency</label>
                        <select
                          value={newAdCurrency}
                          onChange={(e) => setNewAdCurrency(e.target.value as '' | 'NGN' | 'USD')}
                          style={{ background: 'var(--bg-surface)', border: '1px solid var(--border-color)', borderRadius: 6, padding: '7px 8px', color: 'white', width: '100%', fontSize: '0.8rem' }}
                        >
                          <option value="">Auto</option>
                          <option value="NGN">NGN (₦)</option>
                          <option value="USD">USD ($)</option>
                        </select>
                      </div>
                      <div>
                        <label style={{ display: 'block', fontSize: '0.72rem', color: 'var(--text-secondary)', marginBottom: 3 }}>Unit Rate</label>
                        <input
                          type="number"
                          step="any"
                          min="0"
                          placeholder="e.g. 50"
                          value={newAdUnitRate}
                          onChange={(e) => setNewAdUnitRate(e.target.value)}
                          style={{ background: 'var(--bg-surface)', border: '1px solid var(--border-color)', borderRadius: 6, padding: '7px 8px', color: 'white', width: '100%', fontSize: '0.8rem' }}
                        />
                      </div>
                      <div>
                        <label style={{ display: 'block', fontSize: '0.72rem', color: 'var(--text-secondary)', marginBottom: 3 }}>Budget Cap</label>
                        <input
                          type="number"
                          step="any"
                          min="0"
                          placeholder="e.g. 5000"
                          value={newAdBudgetCap}
                          onChange={(e) => setNewAdBudgetCap(e.target.value)}
                          style={{ background: 'var(--bg-surface)', border: '1px solid var(--border-color)', borderRadius: 6, padding: '7px 8px', color: 'white', width: '100%', fontSize: '0.8rem' }}
                        />
                      </div>
                    </div>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={uploadingAdMedia || uploadingAdLogo}
                  style={{ background: 'linear-gradient(135deg, #06b6d4, #3b82f6)', border: 'none', color: 'white', padding: '12px 20px', borderRadius: 8, fontWeight: 700, fontSize: '0.95rem', cursor: 'pointer', marginTop: 8, boxShadow: '0 4px 14px rgba(6, 182, 212, 0.4)' }}
                >
                  {editingAdId ? 'Save Campaign Changes' : 'Publish Sponsored Ad Campaign 🚀'}
                </button>
              </form>

              {/* Live Vertical Mockup Preview */}
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                <span style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--text-muted)', marginBottom: 10, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                  Live Mobile Vertical Preview
                </span>
                <div style={{
                  width: 270,
                  height: 520,
                  borderRadius: 36,
                  border: '10px solid #1a2230',
                  boxShadow: '0 20px 40px rgba(0,0,0,0.6), 0 0 30px rgba(6,182,212,0.2)',
                  overflow: 'hidden',
                  background: '#0b0f19',
                  position: 'relative',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  fontFamily: 'Inter, sans-serif'
                }}>
                  {/* Dynamic Island / Notch */}
                  <div style={{ position: 'absolute', top: 8, left: '50%', transform: 'translateX(-50%)', width: 70, height: 16, background: '#000', borderRadius: 12, zIndex: 30 }} />

                  {/* Media Backdrop */}
                  <div style={{ position: 'absolute', inset: 0, overflow: 'hidden' }}>
                    {newAdType === 'video' && newAdMediaUrl ? (
                      <video src={newAdMediaUrl} autoPlay loop muted style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    ) : newAdType === 'image' && newAdMediaUrl ? (
                      <img src={newAdMediaUrl} alt="Ad background" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    ) : (
                      <div style={{ width: '100%', height: '100%', background: 'linear-gradient(180deg, #0f172a 0%, #1e1b4b 50%, #0b0f19 100%)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                        <div style={{ width: 90, height: 90, borderRadius: '50%', background: '#0f172a', border: '3px solid #334155', display: 'flex', alignItems: 'center', justifyContent: 'center', animation: 'spin 8s linear infinite' }}>
                          <span style={{ fontSize: 32 }}>🐾</span>
                        </div>
                        <span style={{ marginTop: 12, color: '#38bdf8', fontSize: '0.8rem', fontWeight: 600 }}>🎵 Audio Single</span>
                      </div>
                    )}
                    {/* Dark gradient overlay */}
                    <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(0,0,0,0.4) 0%, transparent 35%, rgba(11,15,25,0.92) 80%, #0b0f19 100%)' }} />
                  </div>

                  {/* Top Bar on Mobile */}
                  <div style={{ position: 'relative', zIndex: 20, padding: '32px 14px 0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ background: 'rgba(245, 158, 11, 0.9)', color: '#000', fontWeight: 900, fontSize: '0.68rem', padding: '3px 8px', borderRadius: 4, letterSpacing: '0.5px' }}>
                      AD • {newAdBadge || 'SPONSORED'}
                    </span>
                    <span style={{ color: 'white', fontSize: '0.75rem', fontWeight: 700 }}>Animandler</span>
                  </div>

                  {/* Bottom Content & CTA */}
                  <div style={{ position: 'relative', zIndex: 20, padding: '0 14px 20px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                      <img src={newAdAvatar} alt="Logo" style={{ width: 32, height: 32, borderRadius: '50%', border: '2px solid #06b6d4', objectFit: 'cover' }} />
                      <div>
                        <div style={{ color: 'white', fontWeight: 800, fontSize: '0.85rem', lineHeight: 1.1 }}>{newAdAdvertiser || 'Advertiser Name'}</div>
                        <div style={{ color: '#06b6d4', fontSize: '0.68rem', fontWeight: 600 }}>{newAdCategory}</div>
                      </div>
                    </div>

                    <h4 style={{ color: 'white', margin: '0 0 4px 0', fontSize: '0.88rem', fontWeight: 700, lineHeight: 1.2 }}>
                      {newAdTitle || 'Campaign Headline'}
                    </h4>
                    <p style={{ color: 'rgba(255,255,255,0.75)', margin: '0 0 12px 0', fontSize: '0.72rem', lineHeight: 1.3, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                      {newAdCaption || 'Promotional description of services, vaccines, checkups, or products.'}
                    </p>

                    {/* High Converting CTA Button */}
                    <div style={{
                      background: 'linear-gradient(135deg, #06b6d4, #0d9488)',
                      color: 'white',
                      textAlign: 'center',
                      padding: '10px 14px',
                      borderRadius: 10,
                      fontWeight: 800,
                      fontSize: '0.82rem',
                      boxShadow: '0 4px 15px rgba(6, 182, 212, 0.45)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: 6
                    }}>
                      {newAdCtaText || 'Learn More'} ➔
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 4B. Quick-Promote Catalog Modal (Products, Services, Events, Posts) */}
      {showPromoteCatalogModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.85)', backdropFilter: 'blur(8px)', zIndex: 1120, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }}>
          <div className="glass-panel" style={{ width: '100%', maxWidth: 820, maxHeight: '88vh', display: 'flex', flexDirection: 'column', padding: '1.75rem', position: 'relative' }}>
            <button
              onClick={() => setShowPromoteCatalogModal(false)}
              style={{ position: 'absolute', top: 16, right: 16, background: 'rgba(255,255,255,0.1)', border: 'none', color: 'white', width: 32, height: 32, borderRadius: '50%', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
            >
              <X size={18} />
            </button>

            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14 }}>
              <Megaphone color="#fbbf24" size={24} />
              <div>
                <h3 style={{ margin: 0, fontSize: '1.3rem', fontWeight: 800 }}>Promote Marketplace Item, Event, or Post</h3>
                <p style={{ margin: 0, fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
                  Choose placement, optional Sponsor badge &amp; CTA, then click Promote on any item below.
                </p>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 10, marginBottom: 14, padding: 12, borderRadius: 10, background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border-color)' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-secondary)', marginBottom: 4 }}>Placements</label>
                <div style={{ display: 'flex', gap: 6 }}>
                  {(['feed', 'explore'] as const).map((pl) => {
                    const active = promoPlacements.includes(pl);
                    return (
                      <button
                        key={pl}
                        type="button"
                        onClick={() => setPromoPlacements((prev) => togglePlacementInList(prev, pl))}
                        style={{
                          flex: 1,
                          padding: '6px 8px',
                          borderRadius: 6,
                          border: `1px solid ${active ? '#fbbf24' : 'var(--border-color)'}`,
                          background: active ? 'rgba(245, 158, 11, 0.16)' : 'transparent',
                          color: active ? '#fbbf24' : 'var(--text-secondary)',
                          fontSize: '0.76rem',
                          fontWeight: 700,
                          cursor: 'pointer',
                        }}
                      >
                        {pl === 'feed' ? 'Home Feed' : 'Explore'}
                      </button>
                    );
                  })}
                </div>
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-secondary)', marginBottom: 4 }}>Sponsor Badge</label>
                <input
                  type="text"
                  value={promoSponsorBadge}
                  onChange={(e) => setPromoSponsorBadge(e.target.value)}
                  placeholder="Sponsored"
                  style={{ width: '100%', padding: '7px 10px', borderRadius: 6, border: '1px solid var(--border-color)', background: 'rgba(255,255,255,0.05)', color: '#fff', fontSize: '0.82rem', boxSizing: 'border-box' }}
                />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-secondary)', marginBottom: 4 }}>Custom CTA (optional)</label>
                <input
                  type="text"
                  value={promoCustomCta}
                  onChange={(e) => setPromoCustomCta(e.target.value)}
                  placeholder="Leave blank for auto CTA"
                  style={{ width: '100%', padding: '7px 10px', borderRadius: 6, border: '1px solid var(--border-color)', background: 'rgba(255,255,255,0.05)', color: '#fff', fontSize: '0.82rem', boxSizing: 'border-box' }}
                />
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, marginBottom: 12, flexWrap: 'wrap' }}>
              <div style={{ display: 'flex', gap: 8 }}>
                {([
                  { id: 'product', label: `🛍️ Products (${products.length})` },
                  { id: 'service', label: `🩺 Services (${services.length})` },
                  { id: 'event', label: `📅 Events (${events.length})` },
                  { id: 'post', label: `🎬 Posts (${posts.length})` },
                ] as const).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setPromoCatalogTab(tab.id)}
                    style={{
                      padding: '7px 12px',
                      borderRadius: 8,
                      border: `1px solid ${promoCatalogTab === tab.id ? '#38bdf8' : 'var(--border-color)'}`,
                      background: promoCatalogTab === tab.id ? 'rgba(56, 189, 248, 0.16)' : 'rgba(255,255,255,0.04)',
                      color: promoCatalogTab === tab.id ? '#38bdf8' : 'var(--text-secondary)',
                      fontWeight: 700,
                      fontSize: '0.8rem',
                      cursor: 'pointer',
                    }}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
              <input
                type="text"
                placeholder={`Filter ${promoCatalogTab}s...`}
                value={promoCatalogSearch}
                onChange={(e) => setPromoCatalogSearch(e.target.value)}
                style={{ padding: '7px 12px', borderRadius: 8, border: '1px solid var(--border-color)', background: 'rgba(255,255,255,0.05)', color: '#fff', fontSize: '0.82rem', minWidth: 200 }}
              />
            </div>

            <div style={{ overflowY: 'auto', flex: 1, display: 'flex', flexDirection: 'column', gap: 8, paddingRight: 4 }}>
              {promoCatalogTab === 'product' &&
                products
                  .filter((p) =>
                    !promoCatalogSearch.trim() ||
                    p.title.toLowerCase().includes(promoCatalogSearch.toLowerCase()) ||
                    p.sellerName.toLowerCase().includes(promoCatalogSearch.toLowerCase())
                  )
                  .map((prod) => {
                    const activePromo = ads.some((a) => a.status === 'active' && a.targetType === 'product' && a.targetId === prod.id);
                    const busy = promotingTargetKey === `product:${prod.id}`;
                    return (
                      <div key={prod.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, padding: '10px 12px', borderRadius: 10, background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border-color)' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
                          <img src={prod.image || 'https://images.unsplash.com/photo-1545249390-6bdfa286032f?w=100&auto=format&fit=crop&q=80'} alt={prod.title} style={{ width: 42, height: 42, borderRadius: 8, objectFit: 'cover' }} />
                          <div style={{ minWidth: 0 }}>
                            <div style={{ fontWeight: 700, fontSize: '0.9rem', color: '#fff', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{prod.title}</div>
                            <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>{prod.category} • {prod.currency || '$'}{prod.price} • Seller: {prod.sellerName}</div>
                          </div>
                        </div>
                        <button
                          type="button"
                          disabled={busy}
                          onClick={async () => {
                            await handleQuickPromote('product', prod.id, {
                              placements: promoPlacements,
                              customCtaText: promoCustomCta,
                              sponsorBadge: promoSponsorBadge,
                            });
                            setShowPromoteCatalogModal(false);
                          }}
                          style={{ background: 'rgba(245, 158, 11, 0.16)', border: '1px solid #f59e0b', color: '#fbbf24', padding: '7px 14px', borderRadius: 8, fontWeight: 700, fontSize: '0.8rem', cursor: 'pointer', flexShrink: 0, display: 'flex', alignItems: 'center', gap: 6 }}
                        >
                          <Megaphone size={14} /> {busy ? 'Promoting...' : activePromo ? 'Promote Again' : 'Promote'}
                        </button>
                      </div>
                    );
                  })}

              {promoCatalogTab === 'service' &&
                services
                  .filter((s) =>
                    !promoCatalogSearch.trim() ||
                    s.title.toLowerCase().includes(promoCatalogSearch.toLowerCase()) ||
                    s.providerName.toLowerCase().includes(promoCatalogSearch.toLowerCase())
                  )
                  .map((serv) => {
                    const busy = promotingTargetKey === `service:${serv.id}`;
                    return (
                      <div key={serv.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, padding: '10px 12px', borderRadius: 10, background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border-color)' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
                          <img src={serv.image || 'https://images.unsplash.com/photo-1516734212186-a967f81ad0d7?w=100&fit=crop'} alt={serv.title} style={{ width: 42, height: 42, borderRadius: 8, objectFit: 'cover' }} />
                          <div style={{ minWidth: 0 }}>
                            <div style={{ fontWeight: 700, fontSize: '0.9rem', color: '#fff' }}>{serv.title}</div>
                            <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>{serv.category} • {serv.price} • {serv.providerName}</div>
                          </div>
                        </div>
                        <button
                          type="button"
                          disabled={busy}
                          onClick={async () => {
                            await handleQuickPromote('service', serv.id, {
                              placements: promoPlacements,
                              customCtaText: promoCustomCta,
                              sponsorBadge: promoSponsorBadge,
                            });
                            setShowPromoteCatalogModal(false);
                          }}
                          style={{ background: 'rgba(245, 158, 11, 0.16)', border: '1px solid #f59e0b', color: '#fbbf24', padding: '7px 14px', borderRadius: 8, fontWeight: 700, fontSize: '0.8rem', cursor: 'pointer', flexShrink: 0, display: 'flex', alignItems: 'center', gap: 6 }}
                        >
                          <Megaphone size={14} /> {busy ? 'Promoting...' : 'Promote'}
                        </button>
                      </div>
                    );
                  })}

              {promoCatalogTab === 'event' &&
                events
                  .filter((ev) =>
                    !promoCatalogSearch.trim() ||
                    ev.title.toLowerCase().includes(promoCatalogSearch.toLowerCase()) ||
                    ev.location.toLowerCase().includes(promoCatalogSearch.toLowerCase())
                  )
                  .map((ev) => {
                    const busy = promotingTargetKey === `event:${ev.id}`;
                    return (
                      <div key={ev.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, padding: '10px 12px', borderRadius: 10, background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border-color)' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
                          <img src={ev.image || 'https://images.unsplash.com/photo-1548767797-d8c844163c4c?w=150&fit=crop'} alt={ev.title} style={{ width: 42, height: 42, borderRadius: 8, objectFit: 'cover' }} />
                          <div style={{ minWidth: 0 }}>
                            <div style={{ fontWeight: 700, fontSize: '0.9rem', color: '#fff' }}>{ev.title}</div>
                            <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>{ev.date} • {ev.location}</div>
                          </div>
                        </div>
                        <button
                          type="button"
                          disabled={busy}
                          onClick={async () => {
                            await handleQuickPromote('event', ev.id, {
                              placements: promoPlacements,
                              customCtaText: promoCustomCta,
                              sponsorBadge: promoSponsorBadge,
                            });
                            setShowPromoteCatalogModal(false);
                          }}
                          style={{ background: 'rgba(245, 158, 11, 0.16)', border: '1px solid #f59e0b', color: '#fbbf24', padding: '7px 14px', borderRadius: 8, fontWeight: 700, fontSize: '0.8rem', cursor: 'pointer', flexShrink: 0, display: 'flex', alignItems: 'center', gap: 6 }}
                        >
                          <Megaphone size={14} /> {busy ? 'Promoting...' : 'Promote'}
                        </button>
                      </div>
                    );
                  })}

              {promoCatalogTab === 'post' &&
                posts
                  .filter((p) =>
                    !promoCatalogSearch.trim() ||
                    p.animalName.toLowerCase().includes(promoCatalogSearch.toLowerCase()) ||
                    (p.caption || '').toLowerCase().includes(promoCatalogSearch.toLowerCase())
                  )
                  .map((post) => {
                    const busy = promotingTargetKey === `post:${post.id}`;
                    return (
                      <div key={post.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, padding: '10px 12px', borderRadius: 10, background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border-color)' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
                          <img src={post.imageUrl || post.animalAvatar} alt={post.animalName} style={{ width: 42, height: 42, borderRadius: 8, objectFit: 'cover' }} />
                          <div style={{ minWidth: 0 }}>
                            <div style={{ fontWeight: 700, fontSize: '0.9rem', color: '#fff' }}>{post.animalName}</div>
                            <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{post.caption}</div>
                          </div>
                        </div>
                        <button
                          type="button"
                          disabled={busy}
                          onClick={async () => {
                            await handleQuickPromote('post', post.id, {
                              placements: promoPlacements,
                              customCtaText: promoCustomCta,
                              sponsorBadge: promoSponsorBadge,
                            });
                            setShowPromoteCatalogModal(false);
                          }}
                          style={{ background: 'rgba(245, 158, 11, 0.16)', border: '1px solid #f59e0b', color: '#fbbf24', padding: '7px 14px', borderRadius: 8, fontWeight: 700, fontSize: '0.8rem', cursor: 'pointer', flexShrink: 0, display: 'flex', alignItems: 'center', gap: 6 }}
                        >
                          <Megaphone size={14} /> {busy ? 'Promoting...' : 'Promote'}
                        </button>
                      </div>
                    );
                  })}
            </div>
          </div>
        </div>
      )}

      {/* 5. Add Promoted Artist Song Modal */}
      {showAddSoundModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.85)', backdropFilter: 'blur(8px)', zIndex: 1100, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }}>
          <div className="glass-panel" style={{ width: '100%', maxWidth: 520, padding: '2rem', position: 'relative' }}>
            <button 
              onClick={() => setShowAddSoundModal(false)}
              style={{ position: 'absolute', top: 16, right: 16, background: 'rgba(255,255,255,0.1)', border: 'none', color: 'white', width: 32, height: 32, borderRadius: '50%', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
            >
              <X size={18} />
            </button>

            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 20 }}>
              <Music color="#c084fc" size={24} />
              <div>
                <h3 style={{ margin: 0, fontSize: '1.3rem', fontWeight: 700 }}>Add Promoted Artist Track</h3>
                <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                  This song will be placed at the top of the in-app Sound Picker for all video creators.
                </p>
              </div>
            </div>

            {soundFormMsg && (
              <div style={{ padding: '8px 12px', background: 'rgba(239, 68, 68, 0.2)', border: '1px solid #ef4444', borderRadius: 8, color: '#fca5a5', fontSize: '0.85rem', marginBottom: 14 }}>
                {soundFormMsg}
              </div>
            )}

            <form onSubmit={handleAddSound} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.82rem', color: 'var(--text-secondary)', marginBottom: 4 }}>Song Title *</label>
                <input
                  type="text"
                  placeholder="e.g. Bark & Bounce (Single)"
                  value={newSoundTitle}
                  onChange={e => setNewSoundTitle(e.target.value)}
                  required
                  style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid var(--border-color)', borderRadius: 8, padding: '10px 14px', color: 'white', width: '100%', fontSize: '0.9rem' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.82rem', color: 'var(--text-secondary)', marginBottom: 4 }}>Artist Name *</label>
                <input
                  type="text"
                  placeholder="e.g. The Paws Crew"
                  value={newSoundArtist}
                  onChange={e => setNewSoundArtist(e.target.value)}
                  required
                  style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid var(--border-color)', borderRadius: 8, padding: '10px 14px', color: 'white', width: '100%', fontSize: '0.9rem' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.82rem', color: 'var(--text-secondary)', marginBottom: 4 }}>Audio File URL (.mp3 or .wav) *</label>
                <input
                  type="url"
                  placeholder="https://.../audio.mp3"
                  value={newSoundPreviewUrl}
                  onChange={e => setNewSoundPreviewUrl(e.target.value)}
                  required
                  style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid var(--border-color)', borderRadius: 8, padding: '10px 14px', color: 'white', width: '100%', fontSize: '0.9rem' }}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.82rem', color: 'var(--text-secondary)', marginBottom: 4 }}>Cover Artwork URL</label>
                  <input
                    type="url"
                    value={newSoundCoverUrl}
                    onChange={e => setNewSoundCoverUrl(e.target.value)}
                    style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid var(--border-color)', borderRadius: 8, padding: '10px 14px', color: 'white', width: '100%', fontSize: '0.9rem' }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.82rem', color: 'var(--text-secondary)', marginBottom: 4 }}>Category</label>
                  <select
                    value={newSoundCategory}
                    onChange={e => setNewSoundCategory(e.target.value as any)}
                    style={{ background: 'var(--bg-surface)', border: '1px solid var(--border-color)', borderRadius: 8, padding: '10px 14px', color: 'white', width: '100%', fontSize: '0.9rem', cursor: 'pointer' }}
                  >
                    <option value="Promoted">Promoted</option>
                    <option value="Trending">Trending</option>
                    <option value="Sports">Sports / Agility</option>
                    <option value="Relaxing">Relaxing / Lofi</option>
                    <option value="Funny">Funny / Quirky</option>
                  </select>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.82rem', color: 'var(--text-secondary)', marginBottom: 4 }}>Sponsor Badge</label>
                  <input
                    type="text"
                    placeholder="Artist Spotlight"
                    value={newSoundBadge}
                    onChange={e => setNewSoundBadge(e.target.value)}
                    style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid var(--border-color)', borderRadius: 8, padding: '10px 14px', color: 'white', width: '100%', fontSize: '0.9rem' }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.82rem', color: 'var(--text-secondary)', marginBottom: 4 }}>Spotify / Stream URL</label>
                  <input
                    type="url"
                    placeholder="https://spotify.com/..."
                    value={newSoundExternalUrl}
                    onChange={e => setNewSoundExternalUrl(e.target.value)}
                    style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid var(--border-color)', borderRadius: 8, padding: '10px 14px', color: 'white', width: '100%', fontSize: '0.9rem' }}
                  />
                </div>
              </div>

              <button
                type="submit"
                style={{ background: 'linear-gradient(135deg, #a855f7, #6366f1)', border: 'none', color: 'white', padding: '12px 18px', borderRadius: 8, fontWeight: 700, fontSize: '0.95rem', cursor: 'pointer', marginTop: 8 }}
              >
                Add Promoted Track to App 🎵
              </button>
            </form>
          </div>
        </div>
      )}

      {/* 6. Ad Detail View Modal */}
      {selectedAdForPreview && (
        <div className="ad-detail-backdrop" onMouseDown={(e) => {
          if (e.target === e.currentTarget) setSelectedAdForPreview(null);
        }}>
          <div className="ad-detail-modal">
            <button
              className="ad-detail-close"
              onClick={() => setSelectedAdForPreview(null)}
              title="Close ad details"
            >
              <X size={18} />
            </button>

            <div className="ad-detail-layout">
              <div className="ad-detail-preview">
                <div className="ad-detail-preview-media">
                  {selectedAdForPreview.adType === 'video' ? (
                    <video src={selectedAdForPreview.mediaUrl} autoPlay loop muted controls />
                  ) : selectedAdForPreview.adType === 'image' ? (
                    <img src={selectedAdForPreview.mediaUrl} alt={selectedAdForPreview.title} />
                  ) : (
                    <div style={{ height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', background: 'linear-gradient(180deg, #172554, #111827)' }}>
                      <Music size={52} color="#38bdf8" />
                      <span style={{ marginTop: 14, color: '#38bdf8', fontWeight: 800 }}>Audio Ad</span>
                      <audio src={selectedAdForPreview.mediaUrl} controls autoPlay style={{ width: '80%', marginTop: 16 }} />
                    </div>
                  )}
                  <div className="ad-detail-preview-overlay">
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                      {renderAvatar(selectedAdForPreview.advertiserAvatar, selectedAdForPreview.advertiserName, 34)}
                      <div style={{ minWidth: 0 }}>
                        <div style={{ fontWeight: 800, fontSize: '0.78rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {selectedAdForPreview.advertiserName}
                        </div>
                        <div style={{ color: '#38bdf8', fontSize: '0.68rem' }}>{selectedAdForPreview.category}</div>
                      </div>
                    </div>
                    <div style={{ fontWeight: 800, fontSize: '0.88rem', lineHeight: 1.25 }}>{selectedAdForPreview.title}</div>
                  </div>
                </div>
              </div>

              <div className="ad-detail-content">
                <div className="ad-detail-heading">
                  <span className="status-badge" style={{
                    background: selectedAdForPreview.status === 'active' ? 'rgba(52,211,153,.15)' : 'rgba(245,158,11,.15)',
                    color: selectedAdForPreview.status === 'active' ? '#34d399' : '#fbbf24'
                  }}>
                    {selectedAdForPreview.status === 'active' ? '● Active' : '⏸ Paused'}
                  </span>
                  <h3>{selectedAdForPreview.title}</h3>
                  <p>{selectedAdForPreview.caption || 'No campaign caption provided.'}</p>
                </div>

                <div className="ad-detail-grid">
                  <div className="ad-detail-field">
                    <span className="ad-detail-field-label">Advertiser</span>
                    <div className="ad-detail-field-value">{selectedAdForPreview.advertiserName}</div>
                  </div>
                  <div className="ad-detail-field">
                    <span className="ad-detail-field-label">Format</span>
                    <div className="ad-detail-field-value" style={{ textTransform: 'capitalize' }}>
                      {selectedAdForPreview.adType} advertisement
                    </div>
                  </div>
                  <div className="ad-detail-field">
                    <span className="ad-detail-field-label">Placements</span>
                    <div className="ad-detail-placements">
                      {(selectedAdForPreview.placements?.length ? selectedAdForPreview.placements : ['feed', 'explore']).map((placement) => (
                        <span key={placement} className="status-badge" style={{
                          background: 'rgba(56,189,248,.12)',
                          color: '#38bdf8',
                          textTransform: 'capitalize'
                        }}>
                          {placement === 'feed' ? 'Home Feed' : 'Explore'}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div className="ad-detail-field">
                    <span className="ad-detail-field-label">Target</span>
                    <div className="ad-detail-field-value">
                      {(selectedAdForPreview.targetType || 'external').replace(/^./, (value) => value.toUpperCase())}
                      {selectedAdForPreview.targetId ? ` • ${selectedAdForPreview.targetId}` : ''}
                    </div>
                  </div>
                  <div className="ad-detail-field ad-detail-field-wide">
                    <span className="ad-detail-field-label">Sponsor Badge</span>
                    <div className="ad-detail-field-value">{selectedAdForPreview.sponsorBadge || 'Sponsored'}</div>
                  </div>
                  <div className="ad-detail-field">
                    <span className="ad-detail-field-label">Call to action</span>
                    <div className="ad-detail-field-value">{selectedAdForPreview.ctaText || 'Learn More'}</div>
                  </div>
                  <div className="ad-detail-field">
                    <span className="ad-detail-field-label">CTA URL</span>
                    <div className="ad-detail-field-value">{selectedAdForPreview.ctaUrl || 'Not provided'}</div>
                  </div>
                  <div className="ad-detail-field">
                    <span className="ad-detail-field-label">Performance</span>
                    <div className="ad-detail-field-value">
                      {(Number(selectedAdForPreview.impressions) || 0).toLocaleString()} impressions<br />
                      {(Number(selectedAdForPreview.views) || 0).toLocaleString()} views • {(Number(selectedAdForPreview.clicks) || 0).toLocaleString()} clicks
                    </div>
                  </div>
                  <div className="ad-detail-field">
                    <span className="ad-detail-field-label">Billing</span>
                    <div className="ad-detail-field-value">
                      {selectedAdForPreview.unitRate
                        ? `${selectedAdForPreview.currency === 'USD' ? '$' : '₦'}${selectedAdForPreview.unitRate} / ${selectedAdForPreview.billingModel || 'click'}`
                        : 'Billing model not set'}
                      {Number(selectedAdForPreview.budgetCap || 0) > 0
                        ? ` • Cap ${selectedAdForPreview.currency === 'USD' ? '$' : '₦'}${Number(selectedAdForPreview.budgetCap).toLocaleString()}`
                        : ''}
                    </div>
                  </div>
                </div>

                <div className="ad-detail-actions">
                  <button
                    type="button"
                    onClick={() => {
                      const ad = selectedAdForPreview;
                      setSelectedAdForPreview(null);
                      openEditAdModal(ad);
                    }}
                    style={{ border: '1px solid #10b981', background: 'rgba(16,185,129,.15)', color: '#34d399' }}
                  >
                    <Edit3 size={15} /> Edit Campaign
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const ad = selectedAdForPreview;
                      setSelectedAdForPreview(null);
                      handleDeleteAd(ad.id);
                    }}
                    style={{ border: '1px solid rgba(239,68,68,.35)', background: 'rgba(239,68,68,.12)', color: '#f87171' }}
                  >
                    <Trash2 size={15} /> Delete Campaign
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 7. Suspend Post for Policy Violation Modal */}
      {postToSuspend && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.85)', backdropFilter: 'blur(8px)', zIndex: 1200, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }}>
          <div className="glass-panel" style={{ width: '100%', maxWidth: 520, padding: '2rem', position: 'relative' }}>
            <button 
              onClick={() => { setPostToSuspend(null); setCustomSuspensionNote(''); }}
              style={{ position: 'absolute', top: 16, right: 16, background: 'rgba(255,255,255,0.1)', border: 'none', color: 'white', width: 32, height: 32, borderRadius: '50%', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
            >
              <X size={18} />
            </button>

            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
              <div style={{ width: 42, height: 42, borderRadius: 12, background: 'rgba(239, 68, 68, 0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <ShieldAlert size={24} color="#f87171" />
              </div>
              <div>
                <h3 style={{ margin: 0, fontSize: '1.25rem', fontWeight: 700, color: '#f87171' }}>Suspend Post (Policy Moderation)</h3>
                <p style={{ margin: 0, fontSize: '0.8rem', color: 'var(--text-secondary)' }}>This post will be immediately hidden from the mobile feed.</p>
              </div>
            </div>

            <div style={{ background: 'rgba(255,255,255,0.03)', padding: 12, borderRadius: 8, marginBottom: 16, border: '1px solid var(--border-color)' }}>
              <div style={{ fontWeight: 600, fontSize: '0.9rem', marginBottom: 4 }}>Author: {postToSuspend.animalName}</div>
              <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>"{postToSuspend.caption}"</div>
            </div>

            <div style={{ marginBottom: 14 }}>
              <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 6 }}>
                Primary Community Standards Violation *
              </label>
              <select
                value={suspensionReason}
                onChange={e => setSuspensionReason(e.target.value)}
                style={{ background: 'var(--bg-surface)', border: '1px solid var(--border-color)', borderRadius: 8, padding: '10px 14px', color: 'white', width: '100%', fontSize: '0.9rem', cursor: 'pointer' }}
              >
                <option value="🐾 Animal Cruelty / Welfare Violation (Zero Tolerance)">🐾 Animal Cruelty / Harm Violation (Zero Tolerance)</option>
                <option value="⚠️ Dangerous Activity / Animal Neglect">⚠️ Dangerous Activity / Animal Neglect</option>
                <option value="🚫 Inappropriate / Sexually Explicit / Vulgar">🚫 Inappropriate / Graphic / Vulgar</option>
                <option value="📢 Spam / Commercial Scam / Phishing">📢 Spam / Commercial Scam / Phishing</option>
                <option value="© Copyright Infringement / Stolen Media">© Copyright Infringement / Stolen Media</option>
                <option value="Other Policy Violation">Other Policy Violation</option>
              </select>
            </div>

            <div style={{ marginBottom: 20 }}>
              <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 6 }}>
                Additional Moderator Notes (Optional)
              </label>
              <textarea
                rows={3}
                placeholder="Details of the violation for the audit log..."
                value={customSuspensionNote}
                onChange={e => setCustomSuspensionNote(e.target.value)}
                style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid var(--border-color)', borderRadius: 8, padding: '10px 14px', color: 'white', width: '100%', fontSize: '0.9rem', resize: 'vertical' }}
              />
            </div>

            <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
              <button
                type="button"
                onClick={() => { setPostToSuspend(null); setCustomSuspensionNote(''); }}
                style={{ background: 'transparent', border: '1px solid var(--border-color)', color: 'white', padding: '10px 18px', borderRadius: 8, cursor: 'pointer', fontWeight: 600 }}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => handleToggleSuspendPost(postToSuspend, customSuspensionNote || suspensionReason)}
                style={{ background: 'linear-gradient(135deg, #ef4444, #dc2626)', border: 'none', color: 'white', padding: '10px 20px', borderRadius: 8, cursor: 'pointer', fontWeight: 700 }}
              >
                Confirm &amp; Suspend Post
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 8. Create Event Modal */}
      {showCreateEventModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.85)', backdropFilter: 'blur(8px)', zIndex: 1200, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }}>
          <div className="glass-panel" style={{ width: '100%', maxWidth: 540, maxHeight: '90vh', overflowY: 'auto', padding: '2rem', position: 'relative' }}>
            <button 
              onClick={() => setShowCreateEventModal(false)}
              style={{ position: 'absolute', top: 16, right: 16, background: 'rgba(255,255,255,0.1)', border: 'none', color: 'white', width: 32, height: 32, borderRadius: '50%', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
            >
              <X size={18} />
            </button>

            <h3 style={{ margin: '0 0 6px 0', fontSize: '1.3rem', fontWeight: 700, color: 'white' }}>Create Community Pet Event</h3>
            <p style={{ margin: '0 0 16px 0', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Publish an official pet meetup, adoption drive, or agility tournament.</p>

            {eventFormMsg && (
              <div style={{ background: 'rgba(239, 68, 68, 0.2)', color: '#f87171', padding: '8px 12px', borderRadius: 8, marginBottom: 14, fontSize: '0.85rem' }}>
                {eventFormMsg}
              </div>
            )}

            <form onSubmit={handleCreateEvent} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.82rem', color: 'var(--text-secondary)', marginBottom: 4 }}>Event Title *</label>
                <input
                  type="text"
                  placeholder="e.g. Austin Golden Retriever Playday 🎾"
                  value={newEventTitle}
                  onChange={e => setNewEventTitle(e.target.value)}
                  required
                  style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid var(--border-color)', borderRadius: 8, padding: '10px 14px', color: 'white', width: '100%', fontSize: '0.9rem' }}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.82rem', color: 'var(--text-secondary)', marginBottom: 4 }}>Date &amp; Time *</label>
                  <input
                    type="text"
                    placeholder="Saturday, Dec 5 • 11:00 AM"
                    value={newEventDate}
                    onChange={e => setNewEventDate(e.target.value)}
                    required
                    style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid var(--border-color)', borderRadius: 8, padding: '10px 14px', color: 'white', width: '100%', fontSize: '0.9rem' }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.82rem', color: 'var(--text-secondary)', marginBottom: 4 }}>Category</label>
                  <select
                    value={newEventCategory}
                    onChange={e => setNewEventCategory(e.target.value)}
                    style={{ background: 'var(--bg-surface)', border: '1px solid var(--border-color)', borderRadius: 8, padding: '10px 14px', color: 'white', width: '100%', fontSize: '0.9rem', cursor: 'pointer' }}
                  >
                    <option value="Meetup">🐾 Meetup &amp; Play</option>
                    <option value="Adoption">🏠 Adoption Drive</option>
                    <option value="Sports">🏆 Sports &amp; Agility</option>
                    <option value="Contest">🎃 Costume Contest</option>
                    <option value="Mating">❤️ Mating &amp; Breeding</option>
                  </select>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.82rem', color: 'var(--text-secondary)', marginBottom: 4 }}>Pet Type</label>
                  <select
                    value={newEventPetType}
                    onChange={e => setNewEventPetType(e.target.value)}
                    style={{ background: 'var(--bg-surface)', border: '1px solid var(--border-color)', borderRadius: 8, padding: '10px 14px', color: 'white', width: '100%', fontSize: '0.9rem', cursor: 'pointer' }}
                  >
                    <option value="all">🐾 All Pets Welcome</option>
                    <option value="dogs">🐕 Dogs Only</option>
                    <option value="cats">🐈 Cats Only</option>
                    <option value="birds">🦜 Birds & Parrots</option>
                    <option value="reptiles">🦎 Reptiles & Exotic</option>
                  </select>
                </div>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.82rem', color: 'var(--text-secondary)', marginBottom: 4 }}>Location *</label>
                <input
                  type="text"
                  placeholder="e.g. Zilker Park, Austin TX"
                  value={newEventLocation}
                  onChange={e => setNewEventLocation(e.target.value)}
                  required
                  style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid var(--border-color)', borderRadius: 8, padding: '10px 14px', color: 'white', width: '100%', fontSize: '0.9rem' }}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.82rem', color: 'var(--text-secondary)', marginBottom: 4 }}>Admission Type</label>
                  <div style={{ display: 'flex', gap: 10, marginTop: 4 }}>
                    <button
                      type="button"
                      onClick={() => setNewEventIsPaid(false)}
                      style={{ flex: 1, padding: '8px', borderRadius: 8, border: !newEventIsPaid ? '1px solid #06b6d4' : '1px solid var(--border-color)', background: !newEventIsPaid ? 'rgba(6,182,212,0.15)' : 'transparent', color: 'white', cursor: 'pointer', fontWeight: 600, fontSize: '0.82rem' }}
                    >
                      Free RSVP
                    </button>
                    <button
                      type="button"
                      onClick={() => setNewEventIsPaid(true)}
                      style={{ flex: 1, padding: '8px', borderRadius: 8, border: newEventIsPaid ? '1px solid #10b981' : '1px solid var(--border-color)', background: newEventIsPaid ? 'rgba(16,185,129,0.15)' : 'transparent', color: 'white', cursor: 'pointer', fontWeight: 600, fontSize: '0.82rem' }}
                    >
                      Paid Ticket
                    </button>
                  </div>
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.82rem', color: 'var(--text-secondary)', marginBottom: 4 }}>Ticket Price (if paid)</label>
                  <input
                    type="text"
                    placeholder="$15.00"
                    disabled={!newEventIsPaid}
                    value={newEventPrice}
                    onChange={e => setNewEventPrice(e.target.value)}
                    style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid var(--border-color)', borderRadius: 8, padding: '10px 14px', color: 'white', width: '100%', fontSize: '0.9rem', opacity: newEventIsPaid ? 1 : 0.5 }}
                  />
                </div>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.82rem', color: 'var(--text-secondary)', marginBottom: 4 }}>Cover Image URL</label>
                <input
                  type="url"
                  placeholder="https://images.unsplash.com/..."
                  value={newEventImage}
                  onChange={e => setNewEventImage(e.target.value)}
                  style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid var(--border-color)', borderRadius: 8, padding: '10px 14px', color: 'white', width: '100%', fontSize: '0.9rem' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.82rem', color: 'var(--text-secondary)', marginBottom: 4 }}>Description</label>
                <textarea
                  rows={3}
                  placeholder="Describe activities, snacks provided, leash requirements..."
                  value={newEventDesc}
                  onChange={e => setNewEventDesc(e.target.value)}
                  style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid var(--border-color)', borderRadius: 8, padding: '10px 14px', color: 'white', width: '100%', fontSize: '0.9rem', resize: 'vertical' }}
                />
              </div>

              <button
                type="submit"
                style={{ background: 'linear-gradient(135deg, #06b6d4, #0284c7)', border: 'none', color: 'white', padding: '12px 18px', borderRadius: 8, fontWeight: 700, fontSize: '0.95rem', cursor: 'pointer', marginTop: 6 }}
              >
                Publish Event to App 📅
              </button>
            </form>
          </div>
        </div>
      )}

      {/* 9. Create Product Modal */}
      {showCreateProductModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.85)', backdropFilter: 'blur(8px)', zIndex: 1200, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }}>
          <div className="glass-panel" style={{ width: '100%', maxWidth: 500, padding: '2rem', position: 'relative' }}>
            <button 
              onClick={() => setShowCreateProductModal(false)}
              style={{ position: 'absolute', top: 16, right: 16, background: 'rgba(255,255,255,0.1)', border: 'none', color: 'white', width: 32, height: 32, borderRadius: '50%', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
            >
              <X size={18} />
            </button>

            <h3 style={{ margin: '0 0 6px 0', fontSize: '1.3rem', fontWeight: 700, color: 'white' }}>Add Marketplace Product</h3>
            <p style={{ margin: '0 0 16px 0', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>List verified pet merchandise, toys, or organic food in the store.</p>

            {prodFormMsg && (
              <div style={{ background: 'rgba(239, 68, 68, 0.2)', color: '#f87171', padding: '8px 12px', borderRadius: 8, marginBottom: 14, fontSize: '0.85rem' }}>
                {prodFormMsg}
              </div>
            )}

            <form onSubmit={handleCreateProduct} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.82rem', color: 'var(--text-secondary)', marginBottom: 4 }}>Product Title *</label>
                <input
                  type="text"
                  placeholder="e.g. Grain-Free Salmon Bites (12oz)"
                  value={newProdTitle}
                  onChange={e => setNewProdTitle(e.target.value)}
                  required
                  style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid var(--border-color)', borderRadius: 8, padding: '10px 14px', color: 'white', width: '100%', fontSize: '0.9rem' }}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.82rem', color: 'var(--text-secondary)', marginBottom: 4 }}>Price ($) *</label>
                  <input
                    type="number"
                    step="0.01"
                    placeholder="19.99"
                    value={newProdPrice}
                    onChange={e => setNewProdPrice(e.target.value)}
                    required
                    style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid var(--border-color)', borderRadius: 8, padding: '10px 14px', color: 'white', width: '100%', fontSize: '0.9rem' }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.82rem', color: 'var(--text-secondary)', marginBottom: 4 }}>Category</label>
                  <select
                    value={newProdCategory}
                    onChange={e => setNewProdCategory(e.target.value)}
                    style={{ background: 'var(--bg-surface)', border: '1px solid var(--border-color)', borderRadius: 8, padding: '10px 14px', color: 'white', width: '100%', fontSize: '0.9rem', cursor: 'pointer' }}
                  >
                    <option value="Food & Treats">🥩 Food &amp; Treats</option>
                    <option value="Toys & Gear">🧸 Toys &amp; Gear</option>
                    <option value="Accessories">🎀 Accessories</option>
                    <option value="Health & Wellness">💊 Health &amp; Wellness</option>
                  </select>
                </div>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.82rem', color: 'var(--text-secondary)', marginBottom: 4 }}>Product Image URL</label>
                <input
                  type="url"
                  placeholder="https://images.unsplash.com/..."
                  value={newProdImage}
                  onChange={e => setNewProdImage(e.target.value)}
                  style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid var(--border-color)', borderRadius: 8, padding: '10px 14px', color: 'white', width: '100%', fontSize: '0.9rem' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.82rem', color: 'var(--text-secondary)', marginBottom: 4 }}>Seller / Brand Name</label>
                <input
                  type="text"
                  placeholder="Animandler Official Store"
                  value={newProdSeller}
                  onChange={e => setNewProdSeller(e.target.value)}
                  style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid var(--border-color)', borderRadius: 8, padding: '10px 14px', color: 'white', width: '100%', fontSize: '0.9rem' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.82rem', color: 'var(--text-secondary)', marginBottom: 4 }}>Description</label>
                <textarea
                  rows={2}
                  placeholder="Key features and ingredients..."
                  value={newProdDesc}
                  onChange={e => setNewProdDesc(e.target.value)}
                  style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid var(--border-color)', borderRadius: 8, padding: '10px 14px', color: 'white', width: '100%', fontSize: '0.9rem', resize: 'vertical' }}
                />
              </div>

              <button
                type="submit"
                style={{ background: 'linear-gradient(135deg, #10b981, #059669)', border: 'none', color: 'white', padding: '12px 18px', borderRadius: 8, fontWeight: 700, fontSize: '0.95rem', cursor: 'pointer', marginTop: 6 }}
              >
                Publish Product to Store 🛍️
              </button>
            </form>
          </div>
        </div>
      )}

      {/* 10. Create Service Modal */}
      {showCreateServiceModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.85)', backdropFilter: 'blur(8px)', zIndex: 1200, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }}>
          <div className="glass-panel" style={{ width: '100%', maxWidth: 500, padding: '2rem', position: 'relative' }}>
            <button 
              onClick={() => setShowCreateServiceModal(false)}
              style={{ position: 'absolute', top: 16, right: 16, background: 'rgba(255,255,255,0.1)', border: 'none', color: 'white', width: 32, height: 32, borderRadius: '50%', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
            >
              <X size={18} />
            </button>

            <h3 style={{ margin: '0 0 6px 0', fontSize: '1.3rem', fontWeight: 700, color: 'white' }}>Add Pet Care Service</h3>
            <p style={{ margin: '0 0 16px 0', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>List verified grooming, vet telehealth, behavioral training, or boarding.</p>

            {servFormMsg && (
              <div style={{ background: 'rgba(239, 68, 68, 0.2)', color: '#f87171', padding: '8px 12px', borderRadius: 8, marginBottom: 14, fontSize: '0.85rem' }}>
                {servFormMsg}
              </div>
            )}

            <form onSubmit={handleCreateService} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.82rem', color: 'var(--text-secondary)', marginBottom: 4 }}>Service Title *</label>
                <input
                  type="text"
                  placeholder="e.g. Full Luxury Spa Grooming &amp; Nail Trim"
                  value={newServTitle}
                  onChange={e => setNewServTitle(e.target.value)}
                  required
                  style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid var(--border-color)', borderRadius: 8, padding: '10px 14px', color: 'white', width: '100%', fontSize: '0.9rem' }}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.82rem', color: 'var(--text-secondary)', marginBottom: 4 }}>Category</label>
                  <select
                    value={newServCategory}
                    onChange={e => setNewServCategory(e.target.value)}
                    style={{ background: 'var(--bg-surface)', border: '1px solid var(--border-color)', borderRadius: 8, padding: '10px 14px', color: 'white', width: '100%', fontSize: '0.9rem', cursor: 'pointer' }}
                  >
                    <option value="Grooming & Spa">✨ Grooming &amp; Spa</option>
                    <option value="Veterinary Care">🩺 Veterinary Wellness</option>
                    <option value="Dog Walking">🐕 Dog Walking</option>
                    <option value="Sitting & Boarding">🏠 Sitting &amp; Boarding</option>
                    <option value="Training">🎓 Behavioral Training</option>
                  </select>
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.82rem', color: 'var(--text-secondary)', marginBottom: 4 }}>Rate / Price *</label>
                  <input
                    type="text"
                    placeholder="$45.00/session"
                    value={newServPrice}
                    onChange={e => setNewServPrice(e.target.value)}
                    required
                    style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid var(--border-color)', borderRadius: 8, padding: '10px 14px', color: 'white', width: '100%', fontSize: '0.9rem' }}
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.82rem', color: 'var(--text-secondary)', marginBottom: 4 }}>Provider Name</label>
                  <input
                    type="text"
                    placeholder="Verified Specialist"
                    value={newServProvider}
                    onChange={e => setNewServProvider(e.target.value)}
                    style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid var(--border-color)', borderRadius: 8, padding: '10px 14px', color: 'white', width: '100%', fontSize: '0.9rem' }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.82rem', color: 'var(--text-secondary)', marginBottom: 4 }}>Location / Coverage</label>
                  <input
                    type="text"
                    placeholder="Austin, TX &amp; In-Home"
                    value={newServLocation}
                    onChange={e => setNewServLocation(e.target.value)}
                    style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid var(--border-color)', borderRadius: 8, padding: '10px 14px', color: 'white', width: '100%', fontSize: '0.9rem' }}
                  />
                </div>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.82rem', color: 'var(--text-secondary)', marginBottom: 4 }}>Cover Photo URL</label>
                <input
                  type="url"
                  placeholder="https://images.unsplash.com/..."
                  value={newServImage}
                  onChange={e => setNewServImage(e.target.value)}
                  style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid var(--border-color)', borderRadius: 8, padding: '10px 14px', color: 'white', width: '100%', fontSize: '0.9rem' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.82rem', color: 'var(--text-secondary)', marginBottom: 4 }}>Description</label>
                <textarea
                  rows={2}
                  placeholder="Service breakdown, products used, vaccination requirements..."
                  value={newServDesc}
                  onChange={e => setNewServDesc(e.target.value)}
                  style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid var(--border-color)', borderRadius: 8, padding: '10px 14px', color: 'white', width: '100%', fontSize: '0.9rem', resize: 'vertical' }}
                />
              </div>

              <button
                type="submit"
                style={{ background: 'linear-gradient(135deg, #06b6d4, #0284c7)', border: 'none', color: 'white', padding: '12px 18px', borderRadius: 8, fontWeight: 700, fontSize: '0.95rem', cursor: 'pointer', marginTop: 6 }}
              >
                Publish Service to Directory 🩺
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
