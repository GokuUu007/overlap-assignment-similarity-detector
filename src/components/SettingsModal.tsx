import { Settings, ShieldCheck, X } from 'lucide-react';

interface SettingsModalProps {
  open: boolean;
  onClose: () => void;
  reviewThreshold: number;
  onChangeReviewThreshold: (value: number) => void;
  minWordThreshold: number;
  onChangeMinWordThreshold: (value: number) => void;
  boilerplateEnabled: boolean;
  onToggleBoilerplate: (enabled: boolean) => void;
  boilerplateText: string;
  onChangeBoilerplateText: (text: string) => void;
  excludedCount: number;
  flaggedCount: number;
}

export function SettingsModal({
  open,
  onClose,
  reviewThreshold,
  onChangeReviewThreshold,
  minWordThreshold,
  onChangeMinWordThreshold,
  boilerplateEnabled,
  onToggleBoilerplate,
  boilerplateText,
  onChangeBoilerplateText,
  excludedCount,
  flaggedCount,
}: SettingsModalProps) {
  if (!open) return null;

  const reviewFill = ((reviewThreshold - 10) / (90 - 10)) * 100;
  const wordFill = ((minWordThreshold - 10) / (100 - 10)) * 100;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="settings-modal-title"
    >
      <div
        className="fixed inset-0 bg-[#18181B]/35 backdrop-blur-[2px]"
        onClick={onClose}
        aria-hidden="true"
      />

      <div className="relative z-10 w-full max-w-[480px] rounded-2xl bg-white border border-[#EAEBF2] shadow-2xl p-6 sm:p-7 max-h-[90vh] overflow-y-auto overlap-scroll">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close comparison settings"
          className="absolute right-5 top-5 p-2 rounded-lg text-[#71717A] hover:text-[#18181B] hover:bg-[#F4F4F8] transition-colors"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="w-11 h-11 rounded-xl bg-[#F3EFFD] text-[#7C5CE6] flex items-center justify-center mb-5">
          <Settings className="w-5 h-5" />
        </div>

        <h2
          id="settings-modal-title"
          className="text-[21px] font-bold tracking-[-0.02em] text-[#18181B]"
        >
          Comparison settings
        </h2>
        <p className="mt-1.5 text-[13.5px] leading-relaxed text-[#71717A]">
          Decide which pairs deserve a closer look. Review threshold changes flags, not similarity
          scores.
        </p>

        {/* Review Threshold Slider (Figma wireframe) */}
        <div className="mt-6">
          <div className="flex items-center justify-between mb-2.5">
            <label
              htmlFor="review-threshold-slider"
              className="text-[13.5px] font-medium text-[#27272A]"
            >
              Review threshold
            </label>
            <span className="font-mono tabular-nums text-[14px] font-bold text-[#6342D1]">
              {reviewThreshold}%
            </span>
          </div>
          <input
            id="review-threshold-slider"
            type="range"
            min={10}
            max={90}
            step={5}
            value={reviewThreshold}
            onChange={(e) => onChangeReviewThreshold(Number(e.target.value))}
            className="w-full overlap-slider"
            style={{
              background: `linear-gradient(to right, #7C5CE6 ${reviewFill}%, #E5E7EB ${reviewFill}%)`,
            }}
          />
          <div className="mt-1.5 flex items-center justify-between text-[11.5px] text-[#8F92A1]">
            <span>More sensitive</span>
            <span className="tabular-nums text-[#52525B]">
              {flaggedCount} {flaggedCount === 1 ? 'pair' : 'pairs'} flagged
            </span>
            <span>Fewer flags</span>
          </div>
        </div>

        {/* Minimum Word Count Slider (PRD §1.2 & Step 2) */}
        <div className="mt-6 pt-5 border-t border-[#F0F1F6]">
          <div className="flex items-center justify-between mb-2.5">
            <label
              htmlFor="min-word-threshold-slider"
              className="text-[13.5px] font-medium text-[#27272A]"
            >
              Minimum word count
            </label>
            <span className="font-mono tabular-nums text-[14px] font-bold text-[#6342D1]">
              {minWordThreshold} words
            </span>
          </div>
          <input
            id="min-word-threshold-slider"
            type="range"
            min={10}
            max={100}
            step={5}
            value={minWordThreshold}
            onChange={(e) => onChangeMinWordThreshold(Number(e.target.value))}
            className="w-full overlap-slider"
            style={{
              background: `linear-gradient(to right, #7C5CE6 ${wordFill}%, #E5E7EB ${wordFill}%)`,
            }}
          />
          <div className="mt-1.5 flex items-center justify-between text-[11.5px] text-[#8F92A1]">
            <span>10 words</span>
            <span className="tabular-nums text-[#52525B]">
              {excludedCount} {excludedCount === 1 ? 'file' : 'files'} excluded
            </span>
            <span>100 words</span>
          </div>
        </div>

        {/* Boilerplate / Prompt Stripping (PRD §5) */}
        <div className="mt-6 pt-5 border-t border-[#F0F1F6]">
          <div className="flex items-center justify-between gap-3">
            <div>
              <div className="text-[13.5px] font-medium text-[#27272A]">
                Strip assignment prompt boilerplate
              </div>
              <p className="text-[12px] text-[#71717A]">
                Ignore shared phrases copied directly from your prompt.
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={boilerplateEnabled}
              aria-label="Toggle assignment prompt stripping"
              onClick={() => onToggleBoilerplate(!boilerplateEnabled)}
              className={`relative inline-flex h-6 w-11 shrink-0 rounded-full transition-colors ${
                boilerplateEnabled ? 'bg-[#7C5CE6]' : 'bg-[#D4D6E0]'
              }`}
            >
              <span
                className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform mt-0.5 ${
                  boilerplateEnabled ? 'translate-x-5.5' : 'translate-x-0.5'
                }`}
              />
            </button>
          </div>

          {boilerplateEnabled && (
            <textarea
              rows={3}
              value={boilerplateText}
              onChange={(e) => onChangeBoilerplateText(e.target.value)}
              placeholder="Paste the assignment prompt or template text to ignore..."
              aria-label="Assignment prompt boilerplate text"
              className="mt-3 w-full rounded-xl border border-[#E2E3EC] bg-[#FAFAFC] p-3 text-[12.5px] text-[#27272A] focus:bg-white focus:border-[#7C5CE6] focus:outline-none"
            />
          )}
        </div>

        {/* Info Callout matching Figma */}
        <div className="mt-5 rounded-xl bg-[#F7F6FA] border border-[#ECEBF3] p-3.5 flex items-start gap-2.5 text-[12.5px] leading-relaxed text-[#6B7280]">
          <ShieldCheck className="w-4 h-4 text-[#8F92A1] shrink-0 mt-0.5" aria-hidden="true" />
          <span>
            Submissions below {minWordThreshold} words are always excluded. This helps prevent
            misleading scores for very short or empty files.
          </span>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="mt-5 w-full py-2.5 px-4 rounded-xl bg-[#7C5CE6] hover:bg-[#6A4AD6] text-white text-[14px] font-semibold transition-colors"
        >
          Done
        </button>
      </div>
    </div>
  );
}
