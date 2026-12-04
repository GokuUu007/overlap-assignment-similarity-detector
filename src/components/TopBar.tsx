import { ChevronRight, Menu, ShieldCheck } from 'lucide-react';
import type { WorkspaceTab } from '../types/similarity';

interface TopBarProps {
  activeTab: WorkspaceTab;
  onOpenMobileNav: () => void;
}

const TAB_LABELS: Record<WorkspaceTab, string> = {
  overview: 'Overview',
  review: 'Similarity review',
  exams: 'Exams',
  submissions: 'Submissions',
  reports: 'Reports',
};

export function TopBar({ activeTab, onOpenMobileNav }: TopBarProps) {
  return (
    <header className="sticky top-0 z-20 bg-[#FAFAFC]/95 backdrop-blur-sm border-b border-[#EAEBF2] px-4 sm:px-8 h-14 flex items-center justify-between gap-6">
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileNav}
          aria-label="Open navigation menu"
          className="lg:hidden p-2 -ml-2 rounded-lg text-[#52525B] hover:text-[#18181B] hover:bg-[#EFEFF5] transition-colors"
        >
          <Menu className="w-5 h-5" />
        </button>

        <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-[13px] min-w-0">
          <span className="text-[#8F92A1] whitespace-nowrap shrink-0">Workspace</span>
          <ChevronRight className="w-3.5 h-3.5 text-[#C2C4D0] shrink-0" aria-hidden="true" />
          <span className="font-medium text-[#18181B] truncate">
            {TAB_LABELS[activeTab]}
          </span>
        </nav>
      </div>

      <div className="flex items-center gap-2 text-[12.5px] text-[#71717A] whitespace-nowrap shrink-0">
        <ShieldCheck className="w-4 h-4 text-[#16A34A] shrink-0" aria-hidden="true" />
        <span className="hidden sm:inline">All files processed locally</span>
        <span className="sm:hidden">Local only</span>
      </div>
    </header>
  );
}
