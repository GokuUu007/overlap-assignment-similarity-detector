import { useEffect, useMemo, useState } from 'react';
import { Plus, ShieldCheck, ArrowRight } from 'lucide-react';
import type {
  AssignmentDataset,
  PairFilterTab,
  PairSortField,
  SortDirection,
  WorkspaceTab,
} from './types/similarity';
import { triageAllSubmissions } from './lib/similarity/triage';
import { compareAllSubmissions } from './lib/similarity/compare';
import { computeReviewCounts, filterAndSortPairs } from './lib/similarity/filters';
import { buildComparisonCsv, triggerCsvDownload } from './lib/similarity/exportCsv';
import { Sidebar } from './components/Sidebar';
import { TopBar } from './components/TopBar';
import { AssignmentBanner } from './components/AssignmentBanner';
import { KpiStrip } from './components/KpiStrip';
import { ExcludedTriagePanel } from './components/ExcludedTriagePanel';
import { ComparisonWorkspace } from './components/ComparisonWorkspace';
import { ExamsView } from './components/ExamsView';
import { SubmissionsView } from './components/SubmissionsView';
import { ReportsView } from './components/ReportsView';
import { NewComparisonModal } from './components/NewComparisonModal';
import { SettingsModal } from './components/SettingsModal';
import { HowItWorksModal } from './components/HowItWorksModal';
import { LoginPage } from './components/LoginPage';
import { ProfileModal } from './components/ProfileModal';
import { supabase, setRememberSession } from './lib/supabase';
import {
  appendSubmissionsToDataset,
  loadSavedComparisons,
  saveComparison,
  type SavedComparison,
} from './lib/similarity/savedComparisons';
import type { User } from '@supabase/supabase-js';

const authRedirectUrl =
  import.meta.env.VITE_AUTH_REDIRECT_URL ||
  (import.meta.env.DEV
    ? 'https://overlap-assignment-similarity-detec.vercel.app'
    : window.location.origin);

const PAGE_COPY: Record<WorkspaceTab, { title: string; subtitle: string }> = {
  overview: {
    title: 'Your workspace, at a glance',
    subtitle: "Find what's shared. Focus on what matters.",
  },
  review: {
    title: 'Similarity review',
    subtitle: "Find what's shared. Focus on what matters.",
  },
  exams: {
    title: 'Exam folders',
    subtitle: 'Browse exam folders and manage their submissions.',
  },
  submissions: {
    title: 'Your submissions',
    subtitle: 'Every submission, organized and ready for a thoughtful review.',
  },
  reports: {
    title: 'Similarity reports',
    subtitle: "Find what's shared. Focus on what matters.",
  },
};

const EMPTY_DATASET: AssignmentDataset = {
  id: '',
  title: 'No comparison selected',
  courseCode: 'Workspace',
  workspaceName: 'My workspace',
  subtitle: 'Upload submissions to begin',
  sourceLabel: 'Local similarity analysis',
  submissions: [],
};

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [authError, setAuthError] = useState('');
  const [showResendConfirmation, setShowResendConfirmation] = useState(false);
  const [datasets, setDatasets] = useState<AssignmentDataset[]>([]);
  const [savedComparisonsByDataset, setSavedComparisonsByDataset] = useState<
    Record<string, SavedComparison>
  >({});
  const [savedComparisonIds, setSavedComparisonIds] = useState<string[]>([]);
  const [savedDataUserId, setSavedDataUserId] = useState<string | null>(null);
  const [comparisonStorageError, setComparisonStorageError] = useState('');
  const [activeDatasetId, setActiveDatasetId] = useState<string>('');
  const [activeTab, setActiveTab] = useState<WorkspaceTab>('review');

  // Interactive settings state
  const [reviewThreshold, setReviewThreshold] = useState<number>(40);
  const [minWordThreshold, setMinWordThreshold] = useState<number>(30);
  const [boilerplateEnabled, setBoilerplateEnabled] = useState<boolean>(false);
  const [boilerplateText, setBoilerplateText] = useState<string>('');

  // Pair review & filter state
  const [reviewedByDataset, setReviewedByDataset] = useState<Record<string, string[]>>({});
  const [filterTab, setFilterTab] = useState<PairFilterTab>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [sortField, setSortField] = useState<PairSortField>('similarity');
  const [sortDirection, setSortDirection] = useState<SortDirection>('desc');
  const [selectedPairId, setSelectedPairId] = useState<string | null>(null);
  const [excludedExpanded, setExcludedExpanded] = useState<boolean>(false);

  // Modals & drawers
  const [mobileNavOpen, setMobileNavOpen] = useState<boolean>(false);
  const [newComparisonOpen, setNewComparisonOpen] = useState<boolean>(false);
  const [initialUploadTargetFolderId, setInitialUploadTargetFolderId] = useState<string | null>(
    null
  );
  const [settingsOpen, setSettingsOpen] = useState<boolean>(false);
  const [howItWorksOpen, setHowItWorksOpen] = useState<boolean>(false);
  const [profileOpen, setProfileOpen] = useState<boolean>(false);

  useEffect(() => {
    setDatasets([]);
    setSavedComparisonsByDataset({});
    setSavedComparisonIds([]);
    setSavedDataUserId(null);
    setComparisonStorageError('');
    setActiveDatasetId('');
    setReviewedByDataset({});
    setFilterTab('all');
    setSearchQuery('');
    setSortField('similarity');
    setSortDirection('desc');
    setSelectedPairId(null);
    setExcludedExpanded(false);
    setReviewThreshold(40);
    setMinWordThreshold(30);
    setBoilerplateEnabled(false);
    setBoilerplateText('');
    setActiveTab('review');
    setMobileNavOpen(false);
    setNewComparisonOpen(false);
    setInitialUploadTargetFolderId(null);
    setSettingsOpen(false);
    setHowItWorksOpen(false);
    setProfileOpen(false);
    setAuthError('');
  }, [user?.id]);

  useEffect(() => {
    const userId = user?.id;
    if (!userId) return;

    let active = true;
    void loadSavedComparisons(userId)
      .then((comparisons) => {
        if (!active) return;
        const sortedComparisons = comparisons.sort((a, b) =>
          b.dataset.id.localeCompare(a.dataset.id)
        );
        setDatasets(sortedComparisons.map((comparison) => comparison.dataset));
        setSavedComparisonsByDataset(
          Object.fromEntries(
            sortedComparisons.map((comparison) => [comparison.dataset.id, comparison])
          )
        );
        setSavedComparisonIds(sortedComparisons.map((comparison) => comparison.dataset.id));
        if (sortedComparisons.length > 0) {
          const mostRecent = sortedComparisons[0];
          setActiveDatasetId(mostRecent.dataset.id);
          setReviewThreshold(mostRecent.reviewThreshold);
          setMinWordThreshold(mostRecent.minWordThreshold);
          setBoilerplateEnabled(mostRecent.boilerplateEnabled);
          setBoilerplateText(mostRecent.boilerplateText);
          setReviewedByDataset(
            Object.fromEntries(
              sortedComparisons.map((comparison) => [
                comparison.dataset.id,
                comparison.reviewedPairIds,
              ])
            )
          );
        }
        setComparisonStorageError('');
        setSavedDataUserId(userId);
      })
      .catch((error: unknown) => {
        if (!active) return;
        setComparisonStorageError(
          error instanceof Error ? error.message : 'Could not load saved comparisons from this device.'
        );
        setSavedDataUserId(userId);
      });

    return () => {
      active = false;
    };
  }, [user?.id]);

  const activeDataset = useMemo(
    () => datasets.find((d) => d.id === activeDatasetId) ?? EMPTY_DATASET,
    [datasets, activeDatasetId]
  );

  useEffect(() => {
    if (
      !user?.id ||
      savedDataUserId !== user.id ||
      !activeDataset.id ||
      !savedComparisonIds.includes(activeDataset.id)
    ) {
      return;
    }

    const comparison: SavedComparison = {
      id: `${user.id}:${activeDataset.id}`,
      userId: user.id,
      dataset: activeDataset,
      reviewThreshold,
      minWordThreshold,
      boilerplateEnabled,
      boilerplateText,
      reviewedPairIds: reviewedByDataset[activeDataset.id] ?? [],
    };

    let active = true;
    void saveComparison(comparison)
      .then(() => {
        if (!active) return;
        setSavedComparisonsByDataset((previous) => ({
          ...previous,
          [activeDataset.id]: comparison,
        }));
        setComparisonStorageError('');
      })
      .catch((error: unknown) => {
        if (!active) return;
        setComparisonStorageError(
          error instanceof Error ? error.message : 'Could not save this comparison on this device.'
        );
      });

    return () => {
      active = false;
    };
  }, [
    activeDataset,
    boilerplateEnabled,
    boilerplateText,
    minWordThreshold,
    reviewThreshold,
    reviewedByDataset,
    savedComparisonIds,
    savedDataUserId,
    user?.id,
  ]);

  useEffect(() => {
    if (!supabase) {
      setAuthLoading(false);
      return;
    }

    let active = true;

    // Supabase can redirect back with an error in the URL fragment when a
    // confirmation or recovery link has expired. Surface a useful message
    // instead of leaving the raw error in the address bar.
    const callbackParams = new URLSearchParams(window.location.hash.replace(/^#/, ''));
    const callbackError = callbackParams.get('error_code') || callbackParams.get('error');
    if (callbackError) {
      const message =
        callbackError === 'otp_expired'
          ? 'This email link has expired or was already used. Request a fresh link and open the newest email.'
          : callbackParams.get('error_description')?.replace(/\\+/g, ' ') ||
            'Authentication could not be completed. Request a new email link and try again.';
      setAuthError(message);
      setShowResendConfirmation(callbackError === 'otp_expired');
      window.history.replaceState(
        window.history.state,
        document.title,
        window.location.pathname + window.location.search
      );
    }

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      setUser(session?.user ?? null);
      if (session) setAuthError('');
      if (event === 'PASSWORD_RECOVERY') setProfileOpen(true);
    });

    supabase.auth
      .getSession()
      .then(({ data, error }) => {
        if (!active) return;
        if (error) setAuthError(error.message);
        setUser(data.session?.user ?? null);
      })
      .catch((error: unknown) => {
        if (active) {
          setAuthError(error instanceof Error ? error.message : 'Unable to load your session.');
        }
      })
      .finally(() => {
        if (active) setAuthLoading(false);
      });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  // Close open modals on Escape
  useEffect(() => {
    function handleEsc(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        setNewComparisonOpen(false);
        setSettingsOpen(false);
        setHowItWorksOpen(false);
        setProfileOpen(false);
        setMobileNavOpen(false);
      }
    }
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, []);

  // Deterministic client-side triage & pairwise comparison
  const { valid: validSubmissions, excluded: excludedSubmissions } = useMemo(
    () => triageAllSubmissions(activeDataset.submissions, minWordThreshold),
    [activeDataset.submissions, minWordThreshold]
  );

  const allPairs = useMemo(
    () =>
      compareAllSubmissions(validSubmissions, {
        boilerplateText: boilerplateEnabled ? boilerplateText : undefined,
      }),
    [validSubmissions, boilerplateEnabled, boilerplateText]
  );

  const reviewedPairIds = useMemo(
    () => new Set(reviewedByDataset[activeDataset.id] ?? []),
    [reviewedByDataset, activeDataset.id]
  );

  const reviewCounts = useMemo(
    () => computeReviewCounts(allPairs, reviewThreshold, reviewedPairIds),
    [allPairs, reviewThreshold, reviewedPairIds]
  );

  const visiblePairs = useMemo(
    () =>
      filterAndSortPairs(allPairs, {
        tab: filterTab,
        searchQuery,
        reviewThreshold,
        reviewedPairIds,
        sortField,
        sortDirection,
      }),
    [allPairs, filterTab, searchQuery, reviewThreshold, reviewedPairIds, sortField, sortDirection]
  );

  // Ensure a valid pair is selected whenever dataset or visible list updates
  const selectedPair = useMemo(() => {
    if (visiblePairs.length === 0) return null;
    if (selectedPairId) {
      const found = visiblePairs.find((p) => p.id === selectedPairId);
      if (found) return found;
    }
    return visiblePairs[0];
  }, [visiblePairs, selectedPairId]);

  const handleSelectDataset = (datasetId: string) => {
    const next = datasets.find((d) => d.id === datasetId);
    if (!next) return;
    const savedComparison = savedComparisonsByDataset[datasetId];
    setActiveDatasetId(datasetId);
    setSelectedPairId(null);
    setSearchQuery('');
    setFilterTab('all');
    setBoilerplateEnabled(savedComparison?.boilerplateEnabled ?? false);
    setBoilerplateText(savedComparison?.boilerplateText ?? next.defaultBoilerplate ?? '');
    if (savedComparison) {
      setReviewThreshold(savedComparison.reviewThreshold);
      setMinWordThreshold(savedComparison.minWordThreshold);
      setReviewedByDataset((previous) => ({
        ...previous,
        [datasetId]: savedComparison.reviewedPairIds,
      }));
    }
  };

  const handleUploadCustomDataset = async (
    newDataset: AssignmentDataset,
    targetFolderId: string | null,
    saveToDevice: boolean
  ) => {
    const targetDataset = targetFolderId
      ? datasets.find((dataset) => dataset.id === targetFolderId)
      : undefined;
    if (targetFolderId && !targetDataset) {
      throw new Error('The selected exam folder is no longer available. Please choose another one.');
    }

    const dataset = targetDataset
      ? appendSubmissionsToDataset(targetDataset, newDataset.submissions)
      : newDataset;
    const savedComparison = savedComparisonsByDataset[dataset.id];
    const shouldSave = saveToDevice || savedComparisonIds.includes(dataset.id);
    const folderSettings = {
      reviewThreshold: savedComparison?.reviewThreshold ?? reviewThreshold,
      minWordThreshold: savedComparison?.minWordThreshold ?? minWordThreshold,
      boilerplateEnabled: savedComparison?.boilerplateEnabled ?? false,
      boilerplateText: savedComparison?.boilerplateText ?? '',
      reviewedPairIds: savedComparison?.reviewedPairIds ?? reviewedByDataset[dataset.id] ?? [],
    };

    if (shouldSave) {
      if (!user?.id) throw new Error('Sign in before saving an exam folder on this device.');
      const updatedComparison: SavedComparison = {
        id: `${user.id}:${dataset.id}`,
        userId: user.id,
        dataset,
        ...folderSettings,
      };
      await saveComparison(updatedComparison);
      setSavedComparisonsByDataset((previous) => ({
        ...previous,
        [dataset.id]: updatedComparison,
      }));
      setSavedComparisonIds((previous) =>
        previous.includes(dataset.id) ? previous : [...previous, dataset.id]
      );
      setComparisonStorageError('');
    }

    setDatasets((previous) =>
      targetDataset
        ? previous.map((item) => (item.id === dataset.id ? dataset : item))
        : [dataset, ...previous]
    );
    setActiveDatasetId(dataset.id);
    setSelectedPairId(null);
    setSearchQuery('');
    setFilterTab('all');
    setReviewThreshold(folderSettings.reviewThreshold);
    setMinWordThreshold(folderSettings.minWordThreshold);
    setBoilerplateEnabled(folderSettings.boilerplateEnabled);
    setBoilerplateText(folderSettings.boilerplateText);
    setReviewedByDataset((previous) => ({
      ...previous,
      [dataset.id]: folderSettings.reviewedPairIds,
    }));
    setActiveTab('review');
  };

  const openNewExamFolder = () => {
    setInitialUploadTargetFolderId(null);
    setNewComparisonOpen(true);
  };

  const openAddSubmissionsToActiveFolder = () => {
    setInitialUploadTargetFolderId(activeDataset.id || null);
    setNewComparisonOpen(true);
  };

  const openAddSubmissionsToFolder = (datasetId: string) => {
    setInitialUploadTargetFolderId(datasetId);
    setNewComparisonOpen(true);
  };

  const handleOpenExamFolder = (datasetId: string) => {
    handleSelectDataset(datasetId);
    setActiveTab('submissions');
  };

  const handleSaveExamFolder = async (datasetId: string) => {
    const dataset = datasets.find((item) => item.id === datasetId);
    if (!dataset || !user?.id) {
      setComparisonStorageError('Could not save this exam folder. Please sign in and try again.');
      return;
    }

    const existing = savedComparisonsByDataset[datasetId];
    const isActiveDataset = activeDataset.id === datasetId;
    const comparison: SavedComparison = {
      id: `${user.id}:${dataset.id}`,
      userId: user.id,
      dataset,
      reviewThreshold: existing?.reviewThreshold ?? (isActiveDataset ? reviewThreshold : 40),
      minWordThreshold: existing?.minWordThreshold ?? (isActiveDataset ? minWordThreshold : 30),
      boilerplateEnabled: existing?.boilerplateEnabled ?? (isActiveDataset && boilerplateEnabled),
      boilerplateText: existing?.boilerplateText ?? (isActiveDataset ? boilerplateText : ''),
      reviewedPairIds: existing?.reviewedPairIds ?? reviewedByDataset[datasetId] ?? [],
    };

    try {
      await saveComparison(comparison);
      setSavedComparisonsByDataset((previous) => ({
        ...previous,
        [datasetId]: comparison,
      }));
      setSavedComparisonIds((previous) =>
        previous.includes(datasetId) ? previous : [...previous, datasetId]
      );
      setComparisonStorageError('');
    } catch (error) {
      setComparisonStorageError(
        error instanceof Error ? error.message : 'Could not save this exam folder on this device.'
      );
    }
  };

  const handleDeleteSubmission = (submissionId: string) => {
    const deletedPairIds = new Set(
      allPairs
        .filter(
          (pair) =>
            pair.submissionA.id === submissionId || pair.submissionB.id === submissionId
        )
        .map((pair) => pair.id)
    );

    setDatasets((prev) =>
      prev.map((dataset) =>
        dataset.id === activeDataset.id
          ? {
              ...dataset,
              submissions: dataset.submissions.filter(
                (submission) => submission.id !== submissionId
              ),
            }
          : dataset
      )
    );
    setReviewedByDataset((prev) => ({
      ...prev,
      [activeDataset.id]: (prev[activeDataset.id] ?? []).filter(
        (pairId) => !deletedPairIds.has(pairId)
      ),
    }));
    setSelectedPairId(null);
  };

  const handleToggleReviewed = (pairId: string) => {
    setReviewedByDataset((prev) => {
      const current = new Set(prev[activeDataset.id] ?? []);
      if (current.has(pairId)) current.delete(pairId);
      else current.add(pairId);
      return { ...prev, [activeDataset.id]: Array.from(current) };
    });
  };

  const handleExportCsv = () => {
    const csv = buildComparisonCsv(allPairs, reviewThreshold, reviewedPairIds);
    const slug = activeDataset.title.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    triggerCsvDownload(csv, `${slug}-similarity-report.csv`);
  };

  const handleInspectPairFromSubmissions = (pairId: string) => {
    setFilterTab('all');
    setSearchQuery('');
    setSelectedPairId(pairId);
    setActiveTab('review');
  };

  const copy = PAGE_COPY[activeTab];

  const handleLogin = async (email: string, password: string, rememberMe: boolean) => {
    if (!supabase) throw new Error('Supabase is not configured. Add its URL and anon key to your environment.');
    setRememberSession(rememberMe);
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw error;
  };

  const handleSignUp = async (email: string, password: string, fullName: string) => {
    if (!supabase) throw new Error('Supabase is not configured. Add its URL and anon key to your environment.');
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { full_name: fullName },
        // Send confirmation links back to this app so Supabase can complete
        // the auth callback on the correct local or deployed origin.
        emailRedirectTo: authRedirectUrl,
      },
    });
    if (error) throw error;
  };

  const handlePasswordReset = async (email: string) => {
    if (!supabase) throw new Error('Supabase is not configured. Add its URL and anon key to your environment.');
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      // Recovery links return to the app root; the Supabase client consumes
      // the recovery tokens and PASSWORD_RECOVERY opens the password form.
      redirectTo: authRedirectUrl,
    });
    if (error) throw error;
  };

  const handleResendConfirmation = async (email: string) => {
    if (!supabase) throw new Error('Supabase is not configured. Add its URL and anon key to your environment.');
    const { error } = await supabase.auth.resend({
      type: 'signup',
      email,
      options: { emailRedirectTo: authRedirectUrl },
    });
    if (error) throw error;
    setAuthError('');
    setShowResendConfirmation(false);
  };

  const handleLogout = async () => {
    if (!supabase) return;
    const { error } = await supabase.auth.signOut();
    if (error) setAuthError(error.message);
  };

  const handleProfileUpdate = async (fullName: string, newPassword?: string) => {
    if (!supabase) throw new Error('Supabase is not configured.');
    const { data, error } = await supabase.auth.updateUser({
      data: { full_name: fullName.trim() },
      ...(newPassword ? { password: newPassword } : {}),
    });
    if (error) throw error;
    setUser(data.user);
  };

  if (authLoading) {
    return (
      <main className="min-h-screen flex items-center justify-center bg-[#FAFAFC] text-[13px] text-[#71717A]">
        Loading your secure workspace…
      </main>
    );
  }

  if (!user) {
    return (
      <LoginPage
        onLogin={handleLogin}
        onSignUp={handleSignUp}
        onPasswordReset={handlePasswordReset}
        onResendConfirmation={handleResendConfirmation}
        authError={authError}
        showResendConfirmation={showResendConfirmation}
        configured={Boolean(supabase)}
      />
    );
  }

  if (savedDataUserId !== user.id) {
    return (
      <main className="min-h-screen flex items-center justify-center bg-[#FAFAFC] text-[13px] text-[#71717A]">
        Loading your saved comparisons…
      </main>
    );
  }

  return (
    <div className="min-h-screen flex bg-[#FAFAFC] text-[#18181B]">
      {/* Left Workspace Sidebar */}
      <Sidebar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        needsReviewCount={reviewCounts.needsReview}
        datasets={datasets}
        activeDataset={activeDataset}
        onSelectDataset={handleSelectDataset}
        onOpenSettings={() => setSettingsOpen(true)}
        onOpenHowItWorks={() => setHowItWorksOpen(true)}
        onLogout={handleLogout}
        onOpenProfile={() => setProfileOpen(true)}
        profileName={String(user.user_metadata.full_name ?? '')}
        profileEmail={user.email ?? ''}
        mobileOpen={mobileNavOpen}
        onCloseMobile={() => setMobileNavOpen(false)}
      />

      {/* Main Content Shell */}
      <div className="flex-1 flex flex-col min-w-0">
        <TopBar activeTab={activeTab} onOpenMobileNav={() => setMobileNavOpen(true)} />

        <main className="flex-1 w-full max-w-[1220px] mx-auto px-4 sm:px-8 py-7 space-y-6">
          {/* Page Header Band */}
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <div className="text-[12px] font-medium tracking-[0.02em] text-[#8F92A1]">
                A little clarity. A fairer review.
              </div>
              <h1 className="mt-1.5 text-[28px] sm:text-[32px] font-bold tracking-[-0.03em] text-[#18181B] leading-tight text-balance">
                {copy.title}
              </h1>
              <p className="mt-1 text-[14.5px] text-[#71717A]">{copy.subtitle}</p>
            </div>

            <button
              type="button"
              onClick={openNewExamFolder}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#7C5CE6] hover:bg-[#6A4AD6] text-white text-[13.5px] font-semibold transition-colors shadow-xs whitespace-nowrap shrink-0 self-start sm:self-auto"
            >
              <Plus className="w-4 h-4" />
              <span>New exam folder</span>
            </button>
          </div>

          {comparisonStorageError && (
            <div
              role="alert"
              className="rounded-xl border border-[#F5C6CB] bg-[#FFF5F5] px-4 py-3 text-[13px] text-[#B91C1C]"
            >
              Saved comparison storage: {comparisonStorageError}
            </div>
          )}

          {/* Active Assignment Context Banner */}
          <AssignmentBanner
            dataset={activeDataset}
            totalSubmissions={activeDataset.submissions.length}
            boilerplateEnabled={boilerplateEnabled}
            onOpenSettings={() => setSettingsOpen(true)}
          />

          {/* 4-Column KPI Summary Strip */}
          <KpiStrip
            totalSubmissions={activeDataset.submissions.length}
            pairsCompared={allPairs.length}
            flaggedCount={reviewCounts.flagged}
            excludedCount={excludedSubmissions.length}
            reviewThreshold={reviewThreshold}
            minWordThreshold={minWordThreshold}
            excludedExpanded={excludedExpanded}
            onClickTotal={() => setActiveTab('submissions')}
            onClickFlagged={() => {
              setActiveTab('review');
              setFilterTab('needs_review');
            }}
            onClickExcluded={() => setExcludedExpanded((prev) => !prev)}
          />

          {/* Collapsible Excluded Files Edge-Case Triage Panel (PRD §1.2) */}
          {(activeTab === 'review' || activeTab === 'overview') && (
            <ExcludedTriagePanel
              excludedSubmissions={excludedSubmissions}
              minWordThreshold={minWordThreshold}
              expanded={excludedExpanded}
              onToggleExpanded={() => setExcludedExpanded((prev) => !prev)}
              onOpenSettings={() => setSettingsOpen(true)}
            />
          )}

          {/* Primary Active Workspace View */}
          {(activeTab === 'review' || activeTab === 'overview') && (
            <ComparisonWorkspace
              headingTitle={activeTab === 'overview' ? 'Latest comparison' : 'Comparison results'}
              allPairsCount={allPairs.length}
              visiblePairs={visiblePairs}
              selectedPair={selectedPair}
              onSelectPair={setSelectedPairId}
              filterTab={filterTab}
              onChangeFilterTab={setFilterTab}
              needsReviewCount={reviewCounts.needsReview}
              reviewedCount={reviewCounts.reviewed}
              searchQuery={searchQuery}
              onChangeSearchQuery={setSearchQuery}
              sortField={sortField}
              sortDirection={sortDirection}
              onChangeSortField={setSortField}
              onToggleSortDirection={() =>
                setSortDirection((prev) => (prev === 'desc' ? 'asc' : 'desc'))
              }
              reviewThreshold={reviewThreshold}
              reviewedPairIds={reviewedPairIds}
              onToggleReviewed={handleToggleReviewed}
              onExportCsv={handleExportCsv}
            />
          )}

          {activeTab === 'exams' && (
            <ExamsView
              datasets={datasets}
              activeDatasetId={activeDataset.id}
              savedDatasetIds={savedComparisonIds}
              onCreateFolder={openNewExamFolder}
              onOpenFolder={handleOpenExamFolder}
              onAddSubmissions={openAddSubmissionsToFolder}
              onSaveFolder={handleSaveExamFolder}
            />
          )}

          {activeTab === 'submissions' && (
            <SubmissionsView
              validSubmissions={validSubmissions}
              excludedSubmissions={excludedSubmissions}
              pairs={allPairs}
              folderName={activeDataset.title}
              folderSaved={savedComparisonIds.includes(activeDataset.id)}
              minWordThreshold={minWordThreshold}
              reviewThreshold={reviewThreshold}
              onOpenImportModal={openAddSubmissionsToActiveFolder}
              onInspectPair={handleInspectPairFromSubmissions}
              onDeleteSubmission={handleDeleteSubmission}
            />
          )}

          {activeTab === 'reports' && (
            <ReportsView
              pairs={allPairs}
              reviewThreshold={reviewThreshold}
              reviewedPairIds={reviewedPairIds}
              flaggedCount={reviewCounts.flagged}
              onExportCsv={handleExportCsv}
            />
          )}

          {/* Contextual Guidance Strip (matching Figma wireframe bottom band) */}
          <div className="rounded-xl border border-[#ECE8F8] bg-[#F7F5FD] px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start sm:items-center gap-2.5 text-[12.5px] text-[#52525B]">
              <ShieldCheck className="w-4 h-4 text-[#7C5CE6] shrink-0 mt-0.5 sm:mt-0" />
              <span>
                <strong className="font-semibold text-[#18181B]">
                  A thoughtful review starts with context.
                </strong>{' '}
                Similarity can come from shared sources, common phrases, or collaboration. You
                make the final call.
              </span>
            </div>
            <button
              type="button"
              onClick={() => setHowItWorksOpen(true)}
              className="inline-flex items-center gap-1 text-[12.5px] font-medium text-[#6342D1] hover:text-[#4F32B0] whitespace-nowrap shrink-0 self-start sm:self-auto"
            >
              <span>How it works</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Quiet Footer */}
          <footer className="pt-2 pb-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-[12px] text-[#9CA3AF]">
            <span>Built for integrity. Designed for educators.</span>
            <span>overlap · A clearer perspective</span>
          </footer>
        </main>
      </div>

      {/* Modals */}
      <NewComparisonModal
        open={newComparisonOpen}
        onClose={() => setNewComparisonOpen(false)}
        minWordThreshold={minWordThreshold}
        initialTargetFolderId={initialUploadTargetFolderId}
        datasets={datasets}
        savedDatasetIds={savedComparisonIds}
        onUploadCustomDataset={handleUploadCustomDataset}
      />

      <SettingsModal
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        reviewThreshold={reviewThreshold}
        onChangeReviewThreshold={setReviewThreshold}
        minWordThreshold={minWordThreshold}
        onChangeMinWordThreshold={setMinWordThreshold}
        boilerplateEnabled={boilerplateEnabled}
        onToggleBoilerplate={setBoilerplateEnabled}
        boilerplateText={boilerplateText}
        onChangeBoilerplateText={setBoilerplateText}
        excludedCount={excludedSubmissions.length}
        flaggedCount={reviewCounts.flagged}
      />

      <HowItWorksModal open={howItWorksOpen} onClose={() => setHowItWorksOpen(false)} />
      <ProfileModal
        open={profileOpen}
        onClose={() => setProfileOpen(false)}
        user={user}
        onSave={handleProfileUpdate}
      />
    </div>
  );
}
