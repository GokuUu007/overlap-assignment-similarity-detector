import { useState, useRef, useEffect } from 'react';
import {
  LayoutGrid,
  Columns2,
  Folder,
  FolderOpen,
  BarChart3,
  ShieldCheck,
  ExternalLink,
  Settings,
  HelpCircle,
  ChevronDown,
  Check,
  X,
  LogOut,
  UserRound,
} from 'lucide-react';
import type { AssignmentDataset, WorkspaceTab } from '../types/similarity';
import { BrandMark } from './BrandMark';

interface SidebarProps {
  activeTab: WorkspaceTab;
  onSelectTab: (tab: WorkspaceTab) => void;
  needsReviewCount: number;
  datasets: AssignmentDataset[];
  activeDataset: AssignmentDataset;
  onSelectDataset: (datasetId: string) => void;
  onOpenSettings: () => void;
  onOpenHowItWorks: () => void;
  onLogout: () => void;
  onOpenProfile: () => void;
  profileName: string;
  profileEmail: string;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export function Sidebar({
  activeTab,
  onSelectTab,
  needsReviewCount,
  datasets,
  activeDataset,
  onSelectDataset,
  onOpenSettings,
  onOpenHowItWorks,
  onLogout,
  onOpenProfile,
  profileName,
  profileEmail,
  mobileOpen,
  onCloseMobile,
}: SidebarProps) {
  const [switcherOpen, setSwitcherOpen] = useState(false);
  const switcherRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleOutsideClick(e: MouseEvent) {
      if (switcherRef.current && !switcherRef.current.contains(e.target as Node)) {
        setSwitcherOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  const navItems: Array<{
    id: WorkspaceTab;
    label: string;
    icon: typeof LayoutGrid;
    badge?: number;
  }> = [
    { id: 'overview', label: 'Overview', icon: LayoutGrid },
    { id: 'review', label: 'Similarity review', icon: Columns2, badge: needsReviewCount },
    { id: 'exams', label: 'Exams', icon: Folder, badge: datasets.length },
    { id: 'submissions', label: 'Submissions', icon: FolderOpen },
    { id: 'reports', label: 'Reports', icon: BarChart3 },
  ];

  const handleNavClick = (tab: WorkspaceTab) => {
    onSelectTab(tab);
    onCloseMobile();
  };

  const displayName = profileName || profileEmail.split('@')[0] || 'Educator';
  const initials = displayName
    .split(/\s+/)
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const sidebarContent = (
    <div className="flex h-full flex-col bg-white border-r border-[#EAEBF2] w-[256px] shrink-0">
      {/* Brand header */}
      <div className="flex items-center justify-between px-5 pt-6 pb-5">
        <BrandMark />
        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Close navigation menu"
          className="lg:hidden p-1.5 rounded-lg text-[#71717A] hover:text-[#18181B] hover:bg-[#F4F4F8] transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Workspace / Assignment Switcher */}
      <div className="px-4 mb-6 relative" ref={switcherRef}>
        <button
          type="button"
          onClick={() => setSwitcherOpen((prev) => !prev)}
          aria-expanded={switcherOpen}
          aria-label="Switch workspace or comparison"
          className="w-full flex items-center gap-2.5 px-2.5 py-2.5 rounded-xl border border-[#EAEBF2] bg-white hover:border-[#D7D2EE] hover:bg-[#FCFBFF] transition-colors text-left"
        >
          <div className="w-8 h-8 rounded-lg bg-[#F3EFFD] text-[#6B48D8] font-semibold text-sm flex items-center justify-center shrink-0">
            W
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-[12.5px] font-semibold text-[#18181B] leading-snug truncate">
              {activeDataset.workspaceName}
            </div>
            <div className="text-[11px] text-[#71717A] truncate">Education workspace</div>
          </div>
          <ChevronDown
            className={`w-3.5 h-3.5 text-[#A1A1AA] shrink-0 transition-transform duration-150 ${
              switcherOpen ? 'rotate-180' : ''
            }`}
          />
        </button>

        {switcherOpen && (
          <div
            role="menu"
            className="absolute left-4 right-4 top-full mt-1.5 z-30 rounded-xl border border-[#E4E5EE] bg-white shadow-lg shadow-slate-900/5 p-1.5"
          >
            <div className="px-2.5 py-1.5 text-[11px] font-medium text-[#71717A]">
              Exam folders
            </div>
            {datasets.map((ds) => {
              const selected = ds.id === activeDataset.id;
              return (
                <button
                  key={ds.id}
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    onSelectDataset(ds.id);
                    setSwitcherOpen(false);
                    onCloseMobile();
                  }}
                  className={`w-full flex items-start gap-2.5 px-2.5 py-2 rounded-lg text-left transition-colors ${
                    selected
                      ? 'bg-[#F3EFFD] text-[#5B3CC4]'
                      : 'text-[#27272A] hover:bg-[#F7F7FB]'
                  }`}
                >
                  <div className="min-w-0 flex-1">
                    <div className="text-[13px] font-medium truncate">{ds.title}</div>
                    <div className="text-[11px] text-[#71717A] truncate">
                      {ds.submissions.length} submissions
                    </div>
                  </div>
                  {selected && <Check className="w-4 h-4 text-[#7C5CE6] shrink-0 mt-0.5" />}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Primary Workspace Nav */}
      <div className="px-4 flex-1 overflow-y-auto overlap-scroll">
        <div className="px-2.5 mb-2 text-[11px] font-medium tracking-[0.06em] text-[#8F92A1]">
          Workspace
        </div>
        <nav aria-label="Workspace navigation" className="space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`w-full flex items-center justify-between gap-2.5 px-3 py-2.5 rounded-xl text-[14px] font-medium transition-colors whitespace-nowrap ${
                  isActive
                    ? 'bg-[#F3EFFD] text-[#6342D1]'
                    : 'text-[#52525B] hover:bg-[#F6F6FA] hover:text-[#18181B]'
                }`}
              >
                <span className="flex items-center gap-3 min-w-0">
                  <Icon
                    className={`w-[18px] h-[18px] shrink-0 ${
                      isActive ? 'text-[#7C5CE6]' : 'text-[#71717A]'
                    }`}
                  />
                  <span className="truncate">{item.label}</span>
                </span>
                {typeof item.badge === 'number' && item.badge > 0 && (
                  <span
                    className={`font-mono tabular-nums text-[12px] font-semibold px-2 py-0.5 rounded-md ${
                      isActive
                        ? 'bg-[#E5DCF9] text-[#5B3CC4]'
                        : 'bg-[#F1F1F6] text-[#52525B]'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Privacy Card + Secondary Links + Profile */}
      <div className="p-4 space-y-3 border-t border-[#F1F1F6]">
        <div className="rounded-xl border border-[#ECE8F8] bg-[#FAF9FE] p-3.5">
          <ShieldCheck className="w-[18px] h-[18px] text-[#7C5CE6] mb-2" />
          <div className="text-[13px] font-semibold text-[#18181B] mb-1">
            Private by design
          </div>
          <p className="text-[12px] leading-relaxed text-[#6B7280] mb-2.5">
            Your submissions stay on your device. Always.
          </p>
          <button
            type="button"
            onClick={() => {
              onOpenHowItWorks();
              onCloseMobile();
            }}
            className="inline-flex items-center gap-1 text-[12px] font-medium text-[#7C5CE6] hover:text-[#5B3CC4] transition-colors"
          >
            <span>Learn more</span>
            <ExternalLink className="w-3 h-3" />
          </button>
        </div>

        <div className="space-y-0.5 pt-1">
          <button
            type="button"
            onClick={() => {
              onOpenSettings();
              onCloseMobile();
            }}
            className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-[13.5px] font-medium text-[#52525B] hover:bg-[#F6F6FA] hover:text-[#18181B] transition-colors"
          >
            <Settings className="w-4 h-4 text-[#71717A]" />
            <span>Settings</span>
          </button>
          <button
            type="button"
            onClick={() => {
              onOpenHowItWorks();
              onCloseMobile();
            }}
            className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-[13.5px] font-medium text-[#52525B] hover:bg-[#F6F6FA] hover:text-[#18181B] transition-colors"
          >
            <HelpCircle className="w-4 h-4 text-[#71717A]" />
            <span>Help &amp; resources</span>
          </button>
        </div>

        <div className="pt-2.5 border-t border-[#F1F1F6] flex items-center gap-2.5 px-1">
          <div className="w-8 h-8 rounded-full bg-[#EFEAFE] text-[#6342D1] text-[12px] font-semibold flex items-center justify-center shrink-0">
            {initials}
          </div>
          <button
            type="button"
            onClick={() => {
              onOpenProfile();
              onCloseMobile();
            }}
            className="min-w-0 flex-1 text-left rounded-md hover:text-[#6342D1]"
            aria-label="Open profile"
          >
            <div className="text-[13px] font-medium text-[#18181B] truncate">{displayName}</div>
            <div className="text-[11px] text-[#71717A] truncate">{profileEmail}</div>
          </button>
          <button
            type="button"
            onClick={() => {
              onOpenProfile();
              onCloseMobile();
            }}
            aria-label="Edit profile"
            title="Edit profile"
            className="p-2 rounded-lg text-[#71717A] hover:text-[#6342D1] hover:bg-[#F3EFFD] transition-colors"
          >
            <UserRound className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => {
              onLogout();
              onCloseMobile();
            }}
            aria-label="Sign out"
            title="Sign out"
            className="p-2 rounded-lg text-[#71717A] hover:text-[#A63D3D] hover:bg-[#FFF1F1] transition-colors"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop persistent sidebar */}
      <aside className="hidden lg:block sticky top-0 h-screen shrink-0">
        {sidebarContent}
      </aside>

      {/* Mobile slide-over drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-[#18181B]/30 backdrop-blur-[1px]"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-10 h-full">{sidebarContent}</aside>
        </div>
      )}
    </>
  );
}
