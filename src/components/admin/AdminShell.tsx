'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  LayoutDashboard,
  Package,
  Layers,
  FolderKanban,
  ShoppingCart,
  Boxes,
  Users,
  Percent,
  Star,
  Compass,
  FileText,
  BarChart3,
  Settings,
  UserCheck,
  History,
  ExternalLink,
  LogOut,
  Menu,
  X,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { getStorefrontUrl } from '@/lib/storefront-url';

export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { signOut } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  if (pathname === '/login') {
    return <>{children}</>;
  }

  const navItems = [
    { label: 'Overview', href: '/', icon: LayoutDashboard },
    { label: 'Products', href: '/products', icon: Package },
    { label: 'Categories', href: '/categories', icon: Layers },
    { label: 'Collections', href: '/collections', icon: FolderKanban },
    { label: 'Orders', href: '/orders', icon: ShoppingCart },
    { label: 'Inventory', href: '/inventory', icon: Boxes },
    { label: 'Customers', href: '/customers', icon: Users },
    { label: 'Coupons', href: '/coupons', icon: Percent },
    { label: 'Reviews', href: '/reviews', icon: Star },
    { label: 'Homepage Editor', href: '/homepage', icon: Compass },
    { label: 'Blog & Pages', href: '/pages', icon: FileText },
    { label: 'Reports & Analytics', href: '/analytics', icon: BarChart3 },
    { label: 'Website Settings', href: '/settings', icon: Settings },
    { label: 'Admin Account', href: '/account', icon: UserCheck },
    { label: 'Activity Logs', href: '/activity', icon: History },
  ];

  const handleSignOut = async () => {
    await signOut();
    router.push('/login');
  };

  const storefrontHome = getStorefrontUrl('/');

  return (
    <div className="min-h-screen bg-[#F8F9FA] text-[#1E293B] flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex flex-col w-64 bg-[#10382D] text-white shrink-0 border-r border-[#174C3C]">
        <div className="h-16 flex items-center justify-between px-6 border-b border-[#174C3C]/60 bg-[#0C2B22]">
          <Link href="/" className="flex items-center gap-2">
            <span className="font-serif text-xl tracking-wider font-semibold text-white">
              ZIPAL<span className="text-[#C47750]">.</span>IN
            </span>
            <span className="text-[10px] bg-[#174C3C] text-[#C47750] px-1.5 py-0.5 rounded uppercase font-bold tracking-wider">
              Admin
            </span>
          </Link>
        </div>

        <div className="flex-1 overflow-y-auto py-4 px-3 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive =
              item.href === '/' ? pathname === '/' : pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-xs font-medium transition-colors ${
                  isActive
                    ? 'bg-[#174C3C] text-white font-semibold shadow-xs'
                    : 'text-white/70 hover:text-white hover:bg-white/5'
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? 'text-[#C47750]' : 'text-white/60'}`} />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </div>

        <div className="p-4 border-t border-[#174C3C]/60 bg-[#0C2B22] space-y-2">
          <a
            href={storefrontHome}
            target="_blank"
            rel="noreferrer"
            className="flex items-center justify-between px-3 py-2 text-xs text-white/80 hover:text-white hover:bg-white/5 rounded-lg transition-colors"
          >
            <span className="flex items-center gap-2">
              <ExternalLink className="w-3.5 h-3.5 text-[#C47750]" />
              <span>View Storefront</span>
            </span>
            <span className="text-[10px] text-white/40">New tab</span>
          </a>

          <button
            type="button"
            onClick={handleSignOut}
            className="w-full flex items-center gap-2 px-3 py-2 text-xs text-red-300 hover:text-red-100 hover:bg-red-950/40 rounded-lg transition-colors"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/60 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        >
          <div
            className="w-72 bg-[#10382D] text-white h-full flex flex-col justify-between"
            onClick={(e) => e.stopPropagation()}
          >
            <div>
              <div className="h-16 flex items-center justify-between px-6 border-b border-[#174C3C]">
                <span className="font-serif text-xl tracking-wider text-white">
                  ZIPAL<span className="text-[#C47750]">.</span>IN Admin
                </span>
                <button
                  type="button"
                  onClick={() => setSidebarOpen(false)}
                  className="text-white/60 hover:text-white"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="py-4 px-3 space-y-1 overflow-y-auto max-h-[calc(100vh-140px)]">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  const isActive =
                    item.href === '/' ? pathname === '/' : pathname.startsWith(item.href);

                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setSidebarOpen(false)}
                      className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs ${
                        isActive
                          ? 'bg-[#174C3C] text-white font-semibold'
                          : 'text-white/70 hover:bg-white/5'
                      }`}
                    >
                      <Icon className="w-4 h-4 text-[#C47750]" />
                      <span>{item.label}</span>
                    </Link>
                  );
                })}
              </div>
            </div>

            <div className="p-4 border-t border-[#174C3C] bg-[#0C2B22]">
              <a
                href={storefrontHome}
                target="_blank"
                rel="noreferrer"
                className="block text-xs text-white/80 py-2 hover:underline"
              >
                View Live Storefront &rarr;
              </a>
            </div>
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-y-auto">
        <header className="h-16 bg-white border-b border-[#E2E8F0] px-4 sm:px-8 flex items-center justify-between shrink-0 shadow-xs">
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 text-[#64748B] hover:text-[#0F172A]"
            >
              <Menu className="w-6 h-6" />
            </button>

            <div className="hidden sm:flex items-center gap-2 text-xs text-[#64748B]">
              <span>Single-Seller Control Center</span>
              <span>/</span>
              <span className="text-[#0F172A] font-semibold capitalize">
                {pathname.replace(/^\//, '') || 'Overview'}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <a
              href={storefrontHome}
              target="_blank"
              rel="noreferrer"
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#FAF8F3] border border-[#E8E5DD] text-[#10382D] text-xs font-semibold rounded-md hover:border-[#174C3C] transition-colors"
            >
              <ExternalLink className="w-3.5 h-3.5 text-[#C47750]" />
              <span>Live Store</span>
            </a>

            <div className="flex items-center gap-2 pl-4 border-l border-[#E2E8F0]">
              <div className="w-8 h-8 rounded-full bg-[#10382D] text-[#FAF8F3] font-serif flex items-center justify-center font-bold text-xs">
                Z
              </div>
              <div className="hidden md:block text-left text-xs">
                <span className="block font-semibold text-[#0F172A]">Store Owner</span>
                <span className="block text-[10px] text-[#64748B]">Administrator</span>
              </div>
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-8 max-w-7xl w-full mx-auto">{children}</main>
      </div>
    </div>
  );
}
