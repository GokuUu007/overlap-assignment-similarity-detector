import { useEffect, useRef, useState, type ChangeEvent, type DragEvent } from 'react';
import {
  Folder,
  FileText,
  AlignLeft,
  Info,
  ShieldCheck,
  X,
} from 'lucide-react';
import type { AssignmentDataset, RawSubmissionInput } from '../types/similarity';
import {
  deriveStudentName,
  getFileExtension,
  getFileFormatLabel,
  isSupportedFilename,
} from '../lib/similarity/triage';
import { extractTextFromPdfFile } from '../lib/similarity/extractPdf';

export type UploadMode = 'folder' | 'pdf' | 'text';

interface NewComparisonModalProps {
  open: boolean;
  onClose: () => void;
  minWordThreshold: number;
  initialTargetFolderId: string | null;
  datasets: AssignmentDataset[];
  savedDatasetIds: string[];
  onUploadCustomDataset: (
    dataset: AssignmentDataset,
    targetFolderId: string | null,
    saveToDevice: boolean
  ) => Promise<void> | void;
}

const MAX_FILES = 60;
const MAX_FILE_BYTES = 5 * 1024 * 1024; // 5 MB per file
const NEW_FOLDER_ID = '__new_exam_folder__';

const UPLOAD_MODES: Array<{
  id: UploadMode;
  label: string;
  ctaLabel: string;
  hint: string;
  limits: string;
  icon: typeof Folder;
}> = [
  {
    id: 'folder',
    label: 'Folder',
    ctaLabel: 'Choose a submissions folder',
    hint: 'Reads all PDF (.pdf) & Text (.txt) files inside a local folder',
    limits: 'Up to 60 files · 5 MB per file · Other file types automatically skipped',
    icon: Folder,
  },
  {
    id: 'pdf',
    label: 'PDF (.pdf)',
    ctaLabel: 'Choose PDF files',
    hint: 'Select or drag & drop multiple .pdf student submissions',
    limits: 'Up to 60 PDF files · 5 MB per file · Text extracted locally in browser',
    icon: FileText,
  },
  {
    id: 'text',
    label: 'Text (.txt)',
    ctaLabel: 'Choose text (.txt) files',
    hint: 'Select or drag & drop multiple plain-text .txt submissions',
    limits: 'Up to 60 text files · 5 MB per file · Instant local comparison',
    icon: AlignLeft,
  },
];

export function NewComparisonModal({
  open,
  onClose,
  minWordThreshold,
  initialTargetFolderId,
  datasets,
  savedDatasetIds,
  onUploadCustomDataset,
}: NewComparisonModalProps) {
  const folderInputRef = useRef<HTMLInputElement>(null);
  const pdfInputRef = useRef<HTMLInputElement>(null);
  const textInputRef = useRef<HTMLInputElement>(null);

  const [mode, setMode] = useState<UploadMode>('folder');
  const [isDragging, setIsDragging] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [isReading, setIsReading] = useState(false);
  const [readingProgress, setReadingProgress] = useState<string | null>(null);
  const [saveToDevice, setSaveToDevice] = useState(true);
  const [targetFolderId, setTargetFolderId] = useState(NEW_FOLDER_ID);
  const [folderName, setFolderName] = useState('');

  useEffect(() => {
    if (open) {
      setSaveToDevice(true);
      setTargetFolderId(initialTargetFolderId ?? NEW_FOLDER_ID);
      setFolderName('');
      setUploadError(null);
    }
  }, [open, initialTargetFolderId]);

  if (!open) return null;

  const activeModeConfig = UPLOAD_MODES.find((m) => m.id === mode) ?? UPLOAD_MODES[0];
  const ActiveIcon = activeModeConfig.icon;
  const targetFolderIsSaved = savedDatasetIds.includes(targetFolderId);

  const triggerPicker = () => {
    setUploadError(null);
    if (mode === 'folder') folderInputRef.current?.click();
    else if (mode === 'pdf') pdfInputRef.current?.click();
    else textInputRef.current?.click();
  };

  const processFileList = async (files: FileList | File[], sourceMode: UploadMode) => {
    const fileArray = Array.from(files);
    if (fileArray.length === 0) return;

    setUploadError(null);

    if (fileArray.length > MAX_FILES) {
      setUploadError(
        `Please select up to ${MAX_FILES} files at once (you selected ${fileArray.length}).`
      );
      return;
    }

    const isAllowedForMode = (filename: string): boolean => {
      const ext = getFileExtension(filename);
      if (sourceMode === 'pdf') return ext === 'pdf';
      if (sourceMode === 'text') return ext === 'txt';
      return isSupportedFilename(filename); // Folder accepts both .pdf and .txt
    };

    const matchingFiles = fileArray.filter((f) => isAllowedForMode(f.name));
    if (matchingFiles.length === 0) {
      if (sourceMode === 'pdf') {
        setUploadError('Only PDF (.pdf) files are accepted in PDF mode. Switch tabs for .txt or folder uploads.');
      } else if (sourceMode === 'text') {
        setUploadError('Only Text (.txt) files are accepted in Text mode. Switch tabs for .pdf or folder uploads.');
      } else {
        setUploadError('No PDF (.pdf) or Text (.txt) files were found in the selected folder.');
      }
      return;
    }

    setIsReading(true);
    try {
      const submissions: RawSubmissionInput[] = [];
      let datasetTitle =
        sourceMode === 'pdf'
          ? 'Uploaded PDF submissions'
          : sourceMode === 'text'
            ? 'Uploaded text submissions'
            : 'Uploaded assignment folder';

      for (let i = 0; i < fileArray.length; i++) {
        const file = fileArray[i];
        const relPath = (file as File & { webkitRelativePath?: string }).webkitRelativePath;
        if (i === 0 && relPath && relPath.includes('/')) {
          datasetTitle = relPath.split('/')[0];
        }

        const supported = isAllowedForMode(file.name);
        if (!supported) {
          submissions.push({
            id: `upload-${crypto.randomUUID()}`,
            studentName: deriveStudentName(file.name),
            filename: file.name,
            fileType: 'Unsupported file',
            sizeBytes: file.size,
            rawText: '',
            isSupported: false,
          });
          continue;
        }

        if (file.size > MAX_FILE_BYTES) {
          submissions.push({
            id: `upload-${crypto.randomUUID()}`,
            studentName: deriveStudentName(file.name),
            filename: file.name,
            fileType: 'Exceeds 5 MB limit',
            sizeBytes: file.size,
            rawText: '',
            isSupported: false,
          });
          continue;
        }

        const ext = getFileExtension(file.name);
        setReadingProgress(`Reading file ${i + 1} of ${fileArray.length}…`);

        let rawText = '';
        let parseFailed = false;
        try {
          if (ext === 'pdf') {
            rawText = await extractTextFromPdfFile(file);
          } else {
            rawText = await file.text();
          }
        } catch {
          parseFailed = true;
        }

        submissions.push({
          id: `upload-${crypto.randomUUID()}`,
          studentName: deriveStudentName(file.name),
          filename: file.name,
          fileType: parseFailed ? 'Unreadable file' : getFileFormatLabel(file.name),
          sizeBytes: file.size,
          rawText,
          ...(ext === 'pdf'
            ? { originalFile: file.slice(0, file.size, 'application/pdf') }
            : {}),
          isSupported: !parseFailed,
        });
      }

      const courseCode =
        sourceMode === 'pdf' ? 'PDF' : sourceMode === 'text' ? 'TXT' : 'FOLDER';
      const subtitle =
        sourceMode === 'pdf'
          ? 'Local PDF import'
          : sourceMode === 'text'
            ? 'Local text import'
            : 'Local folder import';
      const sourceLabel =
        sourceMode === 'pdf'
          ? 'PDF similarity analysis'
          : sourceMode === 'text'
            ? 'Text similarity analysis'
            : 'Folder similarity analysis';

      const newDataset: AssignmentDataset = {
        id: `custom-${Date.now()}-${crypto.randomUUID()}`,
        title: folderName.trim() || datasetTitle,
        courseCode,
        workspaceName: 'Westbridge University',
        subtitle,
        sourceLabel,
        submissions,
      };

      const shouldSave = saveToDevice || targetFolderIsSaved;
      setReadingProgress(shouldSave ? 'Saving exam folder…' : null);
      await onUploadCustomDataset(
        newDataset,
        targetFolderId === NEW_FOLDER_ID ? null : targetFolderId,
        shouldSave
      );
      onClose();
    } catch (error) {
      setUploadError(
        error instanceof Error
          ? error.message
          : 'Could not read one or more selected files. Please check your files and try again.'
      );
    } finally {
      setIsReading(false);
      setReadingProgress(null);
    }
  };

  const handleFileChange = (sourceMode: UploadMode) => (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      void processFileList(e.target.files, sourceMode);
      e.target.value = '';
    }
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files?.length) {
      void processFileList(e.dataTransfer.files, mode);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="new-comparison-title"
    >
      <div
        className="fixed inset-0 bg-[#18181B]/35 backdrop-blur-[2px]"
        onClick={onClose}
        aria-hidden="true"
      />

      <div className="relative z-10 w-full max-w-[540px] rounded-2xl bg-white border border-[#EAEBF2] shadow-2xl p-6 sm:p-7 max-h-[90vh] overflow-y-auto overlap-scroll">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close new comparison dialog"
          className="absolute right-5 top-5 p-2 rounded-lg text-[#71717A] hover:text-[#18181B] hover:bg-[#F4F4F8] transition-colors"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Top icon */}
        <div className="w-11 h-11 rounded-xl bg-[#F3EFFD] text-[#7C5CE6] flex items-center justify-center mb-5">
          <ActiveIcon className="w-5 h-5" />
        </div>

        <h2
          id="new-comparison-title"
          className="text-[22px] font-bold tracking-[-0.025em] text-[#18181B]"
        >
          Create or add to an exam folder
        </h2>
        <p className="mt-1.5 text-[13.5px] leading-relaxed text-[#71717A]">
          Keep each exam&apos;s submissions together. Add files to a folder or start a new one;
          eligible submissions are compared on this device.
        </p>

        <div className="mt-5 space-y-3">
          <label className="block">
            <span className="mb-1.5 block text-[12.5px] font-medium text-[#52525B]">
              Exam folder
            </span>
            <select
              value={targetFolderId}
              onChange={(event) => {
                const nextFolderId = event.target.value;
                setTargetFolderId(nextFolderId);
                setSaveToDevice(true);
              }}
              className="w-full rounded-xl border border-[#E6E7EF] bg-white px-3 py-2 text-[13px] text-[#18181B] focus:border-[#7C5CE6] focus:outline-none"
            >
              <option value={NEW_FOLDER_ID}>Create a new exam folder</option>
              {datasets.map((dataset) => (
                <option key={dataset.id} value={dataset.id}>
                  Add to {dataset.title} ({dataset.submissions.length} files)
                </option>
              ))}
            </select>
          </label>

          {targetFolderId === NEW_FOLDER_ID && (
            <label className="block">
              <span className="mb-1.5 block text-[12.5px] font-medium text-[#52525B]">
                New folder name
              </span>
              <input
                type="text"
                value={folderName}
                onChange={(event) => setFolderName(event.target.value)}
                placeholder="e.g. Biology midterm, Fall 2026"
                maxLength={80}
                className="w-full rounded-xl border border-[#E6E7EF] bg-white px-3 py-2 text-[13px] text-[#18181B] placeholder:text-[#9CA3AF] focus:border-[#7C5CE6] focus:outline-none"
              />
            </label>
          )}
        </div>

        {/* 3-Format Mode Selector: Folder | PDF (.pdf) | Text (.txt) */}
        <div
          role="tablist"
          aria-label="Choose upload format"
          className="mt-5 grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-[#F3F3F8] border border-[#EAEBF2]"
        >
          {UPLOAD_MODES.map((item) => {
            const Icon = item.icon;
            const selected = mode === item.id;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => {
                  setMode(item.id);
                  setUploadError(null);
                }}
                className={`flex items-center justify-center gap-2 py-2 px-2.5 rounded-lg text-[13px] font-medium transition-colors whitespace-nowrap ${
                  selected
                    ? 'bg-white text-[#5B3CC4] shadow-xs'
                    : 'text-[#6B7280] hover:text-[#18181B]'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>

        {/* Dedicated native file inputs for all 3 upload formats */}
        <input
          ref={folderInputRef}
          type="file"
          multiple
          webkitdirectory=""
          onChange={handleFileChange('folder')}
          aria-label="Choose submissions folder"
          data-testid="input-folder"
          className="hidden"
        />
        <input
          ref={pdfInputRef}
          type="file"
          accept=".pdf,application/pdf"
          multiple
          onChange={handleFileChange('pdf')}
          aria-label="Choose PDF submission files"
          data-testid="input-pdf"
          className="hidden"
        />
        <input
          ref={textInputRef}
          type="file"
          accept=".txt,text/plain"
          multiple
          onChange={handleFileChange('text')}
          aria-label="Choose text submission files"
          data-testid="input-text"
          className="hidden"
        />

        {/* Dropzone */}
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          className={`mt-4 rounded-2xl border-2 border-dashed p-7 text-center transition-colors ${
            isDragging
              ? 'border-[#7C5CE6] bg-[#F4F0FD]'
              : 'border-[#DDD6F5] bg-[#FAF9FE] hover:border-[#B9A7EE]'
          }`}
        >
          <ActiveIcon className="w-7 h-7 text-[#7C5CE6] mx-auto mb-3" aria-hidden="true" />
          <button
            type="button"
            disabled={isReading}
            onClick={triggerPicker}
            className="text-[14.5px] font-semibold text-[#6342D1] hover:text-[#4F32B0] underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7C5CE6] rounded px-1"
          >
            {isReading ? readingProgress ?? 'Reading submissions…' : activeModeConfig.ctaLabel}
          </button>
          <p className="mt-1.5 text-[12.5px] text-[#71717A]">{activeModeConfig.hint}</p>
          <p className="mt-1 text-[11.5px] text-[#9CA3AF]">{activeModeConfig.limits}</p>
        </div>

        <label className="mt-4 flex cursor-pointer items-start gap-3 rounded-xl border border-[#E8E4F3] bg-white p-3.5">
          <input
            type="checkbox"
            checked={saveToDevice || targetFolderIsSaved}
            disabled={targetFolderIsSaved}
            onChange={(e) => setSaveToDevice(e.target.checked)}
            className="mt-0.5 h-4 w-4 accent-[#7C5CE6]"
          />
          <span>
            <span className="block text-[13px] font-medium text-[#27272A]">
              Keep this exam folder saved on this device
            </span>
            <span className="mt-0.5 block text-[12px] leading-relaxed text-[#71717A]">
              {targetFolderIsSaved
                ? 'This folder is already saved; new submissions will be kept with it.'
                : 'Checked by default. Uncheck to keep this folder only until you close the app. PDFs are stored locally, not uploaded.'}
            </span>
          </span>
        </label>

        {uploadError && (
          <div
            role="alert"
            className="mt-3 rounded-xl border border-[#F5C6CB] bg-[#FFF5F5] px-3.5 py-2.5 text-[12.5px] text-[#B91C1C]"
          >
            {uploadError}
          </div>
        )}

        {/* Exclusion Info Callout */}
        <div className="mt-4 rounded-xl bg-[#F7F6FA] border border-[#ECEBF3] p-3.5 flex items-start gap-2.5 text-[12.5px] leading-relaxed text-[#6B7280]">
          <Info className="w-4 h-4 text-[#8F92A1] shrink-0 mt-0.5" aria-hidden="true" />
          <span>
            Supports local folders, PDF (.pdf), and Text (.txt) files. Unsupported formats, empty
            files, and submissions under {minWordThreshold} words are excluded automatically.
          </span>
        </div>

        {/* Privacy reassurance footer */}
        <div className="mt-4 flex items-center justify-center gap-1.5 text-[12px] text-[#8F92A1]">
          <ShieldCheck className="w-3.5 h-3.5 text-[#7C5CE6]" aria-hidden="true" />
          <span>Private, local analysis. Files are never uploaded.</span>
        </div>
      </div>
    </div>
  );
}
