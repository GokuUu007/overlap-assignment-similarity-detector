import { ShieldCheck, Layers, Filter, Scale, X } from 'lucide-react';

interface HowItWorksModalProps {
  open: boolean;
  onClose: () => void;
}

export function HowItWorksModal({ open, onClose }: HowItWorksModalProps) {
  if (!open) return null;

  const steps = [
    {
      icon: ShieldCheck,
      title: '1. Private, local processing',
      body: 'Files are processed in your browser and never uploaded. You can optionally save a comparison on this device; saved data stays in browser storage and is scoped to your account.',
    },
    {
      icon: Filter,
      title: '2. Automatic edge-case triage',
      body: 'Upload an entire local folder, PDF (.pdf) documents, or Text (.txt) files. Unsupported formats, empty or scanned image-only files, and submissions shorter than your minimum word threshold are automatically separated so brief notes never trigger false alarms.',
    },
    {
      icon: Layers,
      title: '3. Deterministic 5-word passage matching',
      body: 'Valid essays are compared using overlapping 5-word shingles and Jaccard similarity. Adjacent matching shingles merge into clickable side-by-side highlights aligned to original punctuation.',
    },
    {
      icon: Scale,
      title: '4. Human judgment comes first',
      body: 'Overlap can come from shared citations, assignment prompts, or collaborative lab work. Use passage comparison as context—you always make the final call.',
    },
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="how-it-works-title"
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
          aria-label="Close how it works dialog"
          className="absolute right-5 top-5 p-2 rounded-lg text-[#71717A] hover:text-[#18181B] hover:bg-[#F4F4F8] transition-colors"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="text-[11px] font-medium tracking-[0.06em] text-[#7C5CE6]">
          How overlap works
        </div>
        <h2
          id="how-it-works-title"
          className="mt-1 text-[21px] font-bold tracking-[-0.02em] text-[#18181B]"
        >
          Built for clarity and academic fairness
        </h2>

        <div className="mt-5 space-y-4">
          {steps.map((step) => {
            const Icon = step.icon;
            return (
              <div
                key={step.title}
                className="flex items-start gap-3.5 rounded-xl border border-[#EFEFF5] bg-[#FAFAFC] p-4"
              >
                <div className="w-9 h-9 rounded-lg bg-[#F3EFFD] text-[#7C5CE6] flex items-center justify-center shrink-0">
                  <Icon className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-[14px] font-semibold text-[#18181B]">{step.title}</h3>
                  <p className="mt-1 text-[13px] leading-relaxed text-[#6B7280]">{step.body}</p>
                </div>
              </div>
            );
          })}
        </div>

        <button
          type="button"
          onClick={onClose}
          className="mt-6 w-full py-2.5 px-4 rounded-xl bg-[#7C5CE6] hover:bg-[#6A4AD6] text-white text-[14px] font-semibold transition-colors"
        >
          Got it
        </button>
      </div>
    </div>
  );
}
