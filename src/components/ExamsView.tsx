import { useMemo, useState } from 'react';
import { ArrowRight, FileText, Folder, Plus, Search } from 'lucide-react';
import type { AssignmentDataset } from '../types/similarity';

interface ExamsViewProps {
  datasets: AssignmentDataset[];
  activeDatasetId: string;
  savedDatasetIds: string[];
  onCreateFolder: () => void;
  onOpenFolder: (datasetId: string) => void;
  onAddSubmissions: (datasetId: string) => void;
  onSaveFolder: (datasetId: string) => Promise<void>;
}

export function ExamsView({
  datasets,
  activeDatasetId,
  savedDatasetIds,
  onCreateFolder,
  onOpenFolder,
  onAddSubmissions,
  onSaveFolder,
}: ExamsViewProps) {
  const [query, setQuery] = useState('');
  const [savingFolderId, setSavingFolderId] = useState<string | null>(null);

  const filteredDatasets = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    if (!normalizedQuery) return datasets;
    return datasets.filter((dataset) => dataset.title.toLowerCase().includes(normalizedQuery));
  }, [datasets, query]);

  const handleSaveFolder = async (datasetId: string) => {
    setSavingFolderId(datasetId);
    try {
      await onSaveFolder(datasetId);
    } finally {
      setSavingFolderId(null);
    }
  };

  return (
    <section aria-label="Exam folders" className="space-y-4">
      <div className="rounded-2xl border border-[#EAEBF2] bg-white overflow-hidden">
        <div className="flex flex-col gap-4 border-b border-[#F0F1F6] px-6 py-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex items-center gap-2.5">
              <h2 className="text-[17px] font-bold text-[#18181B]">Exam folders</h2>
              <span className="font-mono tabular-nums text-[12.5px] text-[#71717A]">
                {datasets.length}
              </span>
            </div>
            <p className="mt-1 text-[13px] text-[#71717A]">
              Find each exam and manage its submissions. Saved folders stay in this browser.
            </p>
          </div>
          <button
            type="button"
            onClick={onCreateFolder}
            className="inline-flex items-center justify-center gap-2 self-start whitespace-nowrap rounded-xl bg-[#7C5CE6] px-4 py-2.5 text-[13px] font-semibold text-white transition-colors hover:bg-[#6A4AD6] sm:self-center"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            Create exam folder
          </button>
        </div>

        <div className="border-b border-[#F0F1F6] bg-[#FAFAFC] px-6 py-3.5">
          <div className="relative max-w-md">
            <Search
              className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#A1A1AA]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search exam folders..."
              aria-label="Search exam folders"
              className="w-full rounded-xl border border-[#E6E7EF] bg-white py-2 pl-9 pr-3 text-[13px] text-[#18181B] placeholder:text-[#9CA3AF] focus:border-[#7C5CE6] focus:outline-none"
            />
          </div>
        </div>

        {filteredDatasets.length === 0 ? (
          <div className="px-6 py-14 text-center">
            <Folder className="mx-auto h-8 w-8 text-[#B9A7EE]" aria-hidden="true" />
            <p className="mt-3 text-[14px] font-semibold text-[#27272A]">
              {datasets.length === 0 ? 'No exam folders yet' : 'No folders match your search'}
            </p>
            <p className="mt-1 text-[12.5px] text-[#71717A]">
              {datasets.length === 0
                ? 'Create a folder for an exam, then upload or append its submissions.'
                : 'Try another folder name.'}
            </p>
            {datasets.length === 0 && (
              <button
                type="button"
                onClick={onCreateFolder}
                className="mt-4 inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-[13px] font-medium text-[#5B3CC4] hover:bg-[#F4F0FD]"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                Create your first exam folder
              </button>
            )}
          </div>
        ) : (
          <div className="grid gap-3 p-4 sm:grid-cols-2 xl:grid-cols-3">
            {filteredDatasets.map((dataset) => {
              const isSaved = savedDatasetIds.includes(dataset.id);
              const isSaving = savingFolderId === dataset.id;
              return (
                <article
                  key={dataset.id}
                  className={`rounded-xl border p-4 transition-colors ${
                    activeDatasetId === dataset.id
                      ? 'border-[#CFC2F1] bg-[#FCFBFF]'
                      : 'border-[#EAEBF2] bg-white'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F3EFFD] text-[#6B48D8]">
                      <Folder className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <h3 className="truncate text-[14px] font-semibold text-[#18181B]" title={dataset.title}>
                        {dataset.title}
                      </h3>
                      <p className="mt-1 flex items-center gap-1.5 text-[12px] text-[#71717A]">
                        <FileText className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        {dataset.submissions.length}{' '}
                        {dataset.submissions.length === 1 ? 'submission' : 'submissions'}
                      </p>
                    </div>
                    <span
                      className={`shrink-0 rounded-md px-2 py-0.5 text-[10.5px] font-medium ${
                        isSaved
                          ? 'bg-[#EAF7EF] text-[#15803D]'
                          : 'bg-[#FEF5E7] text-[#B45309]'
                      }`}
                    >
                      {isSaved ? 'Saved' : 'Session only'}
                    </span>
                  </div>

                  <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-[#F0F1F6] pt-3">
                    <button
                      type="button"
                      onClick={() => onOpenFolder(dataset.id)}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[#F3EFFD] px-3 py-1.5 text-[12px] font-medium text-[#5B3CC4] hover:bg-[#E9E0FB]"
                    >
                      Open submissions
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onAddSubmissions(dataset.id)}
                      className="rounded-lg border border-[#E2E3EC] bg-white px-3 py-1.5 text-[12px] font-medium text-[#52525B] hover:bg-[#F7F7FB]"
                    >
                      Add files
                    </button>
                    {!isSaved && (
                      <button
                        type="button"
                        disabled={isSaving}
                        onClick={() => void handleSaveFolder(dataset.id)}
                        className="rounded-lg border border-[#E2E3EC] bg-white px-3 py-1.5 text-[12px] font-medium text-[#52525B] hover:bg-[#F7F7FB] disabled:cursor-wait disabled:opacity-60"
                      >
                        {isSaving ? 'Saving…' : 'Save on device'}
                      </button>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
