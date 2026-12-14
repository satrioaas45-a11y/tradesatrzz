const BIRD_PATH =
  'M7 14 L26 6.5 C33 5.5 38 9 39.5 14.5 C44 16 46 21 43.5 29 L39.5 24.5 L35.5 27.5 L32 30 L29 41 L21 36.5 L16.5 43 L12.5 34.5 L5 34 L9.5 24 Z M25.5 17 L35 14.5 L33.5 20 L27 21.5 Z M29.5 25 L32.5 24 L28.5 33.5 Z';

export function LogoMark({ size = 36, className = '' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" className={`shrink-0 ${className}`} role="img" aria-label="Logo TradeSatrzz">
      <rect width="48" height="48" rx="12" className="fill-brand" />
      <g transform="translate(2.88 2.88) scale(.88)">
        <path fill="#fff" fillRule="evenodd" d={BIRD_PATH} />
      </g>
    </svg>
  );
}

export default function Logo({ compact = false }) {
  return (
    <div className="flex items-center gap-2.5">
      <LogoMark size={36} />
      {!compact && (
        <span className="font-brand text-[20px] font-bold leading-none tracking-tight text-foreground">
          <span className="font-medium text-muted-foreground">Trade</span>Satr
          <span className="text-brand">zz</span>
        </span>
      )}
    </div>
  );
}