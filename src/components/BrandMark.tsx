export function BrandMark() {
  return (
    <div className="flex items-center gap-2.5 select-none">
      <svg
        width="28"
        height="28"
        viewBox="0 0 28 28"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect
          x="3"
          y="4.5"
          width="13"
          height="17"
          rx="3"
          transform="rotate(-8 3 4.5)"
          fill="#DCD2FA"
          stroke="#7C5CE6"
          strokeWidth="1.6"
        />
        <rect
          x="11.5"
          y="6"
          width="13"
          height="17"
          rx="3"
          transform="rotate(6 11.5 6)"
          fill="#FFFFFF"
          stroke="#7C5CE6"
          strokeWidth="1.6"
        />
        <line x1="14.5" y1="11.5" x2="20.5" y2="12.1" stroke="#7C5CE6" strokeWidth="1.5" strokeLinecap="round" />
        <line x1="14.2" y1="15" x2="20.2" y2="15.6" stroke="#7C5CE6" strokeWidth="1.5" strokeLinecap="round" />
        <line x1="13.9" y1="18.5" x2="18.2" y2="18.9" stroke="#B6A3F2" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
      <span
        className="text-[22px] font-extrabold tracking-[-0.035em] text-[#18181B] leading-none"
        style={{ fontFamily: 'var(--font-display)' }}
      >
        overlap<span className="text-[#7C5CE6]">.</span>
      </span>
    </div>
  );
}
