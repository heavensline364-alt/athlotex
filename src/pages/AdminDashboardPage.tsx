import React, { useCallback, useEffect, useState } from 'react';
import {
  BarChart3,
  Boxes,
  Building2,
  FolderTree,
  Image as ImageIcon,
  LayoutTemplate,
  LogOut,
  MessageSquare,
  Package,
  Settings,
  ShoppingCart,
  Tag,
  Users,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { BrandLogo } from '../components/BrandLogo';
import { useApp } from '../context/AppContext';
import { apiRequest } from '../lib/api';
import type { Category, HomepageContent, MediaAsset, WebsiteSettings } from '../types';
import { AdminAuthGate } from './admin/AdminAuthGate';
import { AdminOverviewTab, type AnalyticsData } from './admin/AdminOverviewTab';
import { AdminProductsTab } from './admin/AdminProductsTab';
import { AdminOrdersTab } from './admin/AdminOrdersTab';
import { AdminPartnershipsTab } from './admin/AdminPartnershipsTab';
import { AdminReviewsSubscribersTab } from './admin/AdminReviewsSubscribersTab';
import {
  AdminCategoriesTab,
  AdminCouponsTab,
  AdminCustomersTab,
  AdminInventoryTab,
} from './admin/AdminOperationsTabs';
import {
  AdminCmsTab,
  AdminMediaLibraryTab,
  AdminSettingsTab,
} from './admin/AdminCmsSettingsTabs';

type AdminTab =
  | 'overview'
  | 'products'
  | 'categories'
  | 'orders'
  | 'inventory'
  | 'customers'
  | 'coupons'
  | 'partnerships'
  | 'community'
  | 'cms'
  | 'media'
  | 'settings';

export const AdminDashboardPage: React.FC = () => {
  const { homepage, settings, refreshStorefront, showToast } = useApp();

  const [authState, setAuthState] = useState<{
    loading: boolean;
    authenticated: boolean;
    needsSetup: boolean;
    authorizedEmail: string;
    email: string | null;
  }>({
    loading: true,
    authenticated: false,
    needsSetup: false,
    authorizedEmail: 'athlotexadmin@gmail.com',
    email: null,
  });

  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [coupons, setCoupons] = useState<
    Array<{
      id: number;
      code: string;
      discount_type: 'percentage' | 'fixed';
      discount_value: number;
      min_order_qar: number;
      expires_at: string | null;
      usage_limit: number;
      used_count: number;
      is_active: number;
    }>
  >([]);
  const [media, setMedia] = useState<{ assets: MediaAsset[]; cloudinaryConfigured: boolean }>({
    assets: [],
    cloudinaryConfigured: false,
  });

  const checkAuth = useCallback(async () => {
    try {
      const status = await apiRequest<{
        authenticated: boolean;
        needsSetup: boolean;
        authorizedEmail: string;
        email: string | null;
      }>('/api/admin/auth/status');
      setAuthState({ loading: false, ...status });
    } catch {
      setAuthState((prev) => ({ ...prev, loading: false, authenticated: false }));
    }
  }, []);

  const loadCoreAdminData = useCallback(async () => {
    if (!authState.authenticated) return;
    try {
      const [an, cat, coup, med] = await Promise.all([
        apiRequest<AnalyticsData>('/api/admin/analytics'),
        apiRequest<{ categories: Category[] }>('/api/admin/categories'),
        apiRequest<{ coupons: typeof coupons }>('/api/admin/coupons'),
        apiRequest<typeof media>('/api/admin/media'),
      ]);
      setAnalytics(an);
      setCategories(cat.categories);
      setCoupons(coup.coupons);
      setMedia(med);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Unable to fetch admin data', 'error');
    }
  }, [authState.authenticated, showToast]);

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  useEffect(() => {
    if (authState.authenticated) {
      loadCoreAdminData();
    }
  }, [authState.authenticated, loadCoreAdminData]);

  const handleLogout = async () => {
    await apiRequest('/api/admin/auth/logout', { method: 'POST' });
    await checkAuth();
  };

  if (authState.loading) {
    return (
      <div className="min-h-screen bg-[#F4F4F5] flex items-center justify-center text-sm text-zinc-500">
        Verifying administrator session...
      </div>
    );
  }

  if (!authState.authenticated) {
    return (
      <AdminAuthGate
        authorizedEmail={authState.authorizedEmail}
        needsSetup={authState.needsSetup}
        onAuthenticated={checkAuth}
      />
    );
  }

  const navItems: Array<{ id: AdminTab; label: string; icon: React.FC<{ className?: string }> }> = [
    { id: 'overview', label: 'Analytics Overview', icon: BarChart3 },
    { id: 'products', label: 'Products', icon: Package },
    { id: 'categories', label: 'Categories', icon: FolderTree },
    { id: 'orders', label: 'Orders', icon: ShoppingCart },
    { id: 'inventory', label: 'Inventory', icon: Boxes },
    { id: 'customers', label: 'Customers', icon: Users },
    { id: 'partnerships', label: 'Gym Partnerships', icon: Building2 },
    { id: 'community', label: 'Reviews & Newsletter', icon: MessageSquare },
    { id: 'coupons', label: 'Coupons', icon: Tag },
    { id: 'cms', label: 'Homepage CMS', icon: LayoutTemplate },
    { id: 'media', label: 'Media Library', icon: ImageIcon },
    { id: 'settings', label: 'Settings & Inbox', icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-[#F4F4F5] flex flex-col lg:flex-row" dir="ltr">
      {/* Sidebar */}
      <aside className="w-full lg:w-64 bg-[#111113] text-zinc-300 shrink-0 flex flex-col justify-between border-b lg:border-b-0 lg:border-e border-zinc-800">
        <div>
          <div className="p-6 border-b border-zinc-800 flex items-center justify-between">
            <BrandLogo variant="dark" className="w-28 h-8" />
            <span className="text-[10px] font-mono text-zinc-400 uppercase">Admin</span>
          </div>

          <nav className="p-3 flex lg:flex-col gap-1 overflow-x-auto">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`px-3.5 py-2.5 text-xs font-medium flex items-center gap-3 whitespace-nowrap shrink-0 transition-colors text-start ${
                    active
                      ? 'bg-white text-[#111113] font-bold'
                      : 'text-zinc-400 hover:text-white hover:bg-zinc-900'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="p-4 border-t border-zinc-800 hidden lg:block space-y-3">
          <div className="text-[11px] text-zinc-400 truncate font-mono">{authState.email}</div>
          <div className="flex gap-2">
            <Link
              to="/"
              className="flex-1 py-2 text-center border border-zinc-700 text-xs text-zinc-300 hover:text-white"
            >
              Storefront
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="px-3 py-2 border border-zinc-700 text-xs text-zinc-300 hover:text-white inline-flex items-center gap-1"
            >
              <LogOut className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="bg-white border-b border-zinc-200 px-6 py-4 flex items-center justify-between gap-4">
          <div className="text-xs text-zinc-500">
            ATHLOTEX Admin <span className="mx-1.5">/</span>
            <span className="font-bold text-[#111113]">
              {navItems.find((n) => n.id === activeTab)?.label}
            </span>
          </div>
          <div className="flex items-center gap-3 lg:hidden">
            <Link to="/" className="text-xs underline">
              Storefront
            </Link>
            <button type="button" onClick={handleLogout} className="text-xs text-[#9B1C31] font-bold">
              Logout
            </button>
          </div>
        </header>

        <main className="p-6 lg:p-8 flex-1 overflow-y-auto">
          {activeTab === 'overview' && <AdminOverviewTab data={analytics} />}
          {activeTab === 'products' && (
            <AdminProductsTab
              categories={categories}
              onRefreshStorefront={async () => {
                await Promise.all([loadCoreAdminData(), refreshStorefront()]);
              }}
              showToast={showToast}
            />
          )}
          {activeTab === 'categories' && (
            <AdminCategoriesTab
              categories={categories}
              onRefresh={async () => {
                await Promise.all([loadCoreAdminData(), refreshStorefront()]);
              }}
              showToast={showToast}
            />
          )}
          {activeTab === 'orders' && (
            <AdminOrdersTab onRefreshAnalytics={loadCoreAdminData} showToast={showToast} />
          )}
          {activeTab === 'inventory' && (
            <AdminInventoryTab onRefreshAnalytics={loadCoreAdminData} showToast={showToast} />
          )}
          {activeTab === 'customers' && <AdminCustomersTab />}
          {activeTab === 'partnerships' && <AdminPartnershipsTab showToast={showToast} />}
          {activeTab === 'community' && <AdminReviewsSubscribersTab showToast={showToast} />}
          {activeTab === 'coupons' && (
            <AdminCouponsTab coupons={coupons} onRefresh={loadCoreAdminData} showToast={showToast} />
          )}
          {activeTab === 'cms' && homepage && (
            <AdminCmsTab
              homepage={homepage}
              onSave={async (next: HomepageContent) => {
                await apiRequest('/api/admin/homepage', {
                  method: 'PUT',
                  body: JSON.stringify(next),
                });
                await refreshStorefront();
                showToast('Homepage content published.');
              }}
              showToast={showToast}
            />
          )}
          {activeTab === 'media' && (
            <AdminMediaLibraryTab
              media={media}
              onRefresh={loadCoreAdminData}
              showToast={showToast}
            />
          )}
          {activeTab === 'settings' && settings && (
            <AdminSettingsTab
              settings={settings}
              onSave={async (next: WebsiteSettings) => {
                await apiRequest('/api/admin/settings', {
                  method: 'PUT',
                  body: JSON.stringify(next),
                });
                await refreshStorefront();
                showToast('Website settings updated.');
              }}
            />
          )}
        </main>
      </div>
    </div>
  );
};

