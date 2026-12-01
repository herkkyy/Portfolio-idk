import brandPaths from "@/data/brandPaths.json";
import type { BrandKey } from "@/data/types";

type IconDef = { path: string; hex: string };

const SIMPLE_MAP = brandPaths as Partial<Record<BrandKey, IconDef>>;

export function BrandIcon({
  brand,
  size = 16,
  className = "",
}: {
  brand: BrandKey;
  size?: number;
  className?: string;
}) {
  const simple = SIMPLE_MAP[brand];
  if (simple) {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="currentColor"
        aria-hidden="true"
        className={`brand-icon ${className}`}
        style={{ ["--brand-hex" as string]: simple.hex }}
      >
        <path d={simple.path} />
      </svg>
    );
  }

  if (brand === "capcut") {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="currentColor"
        aria-hidden="true"
        className={`brand-icon ${className}`}
        style={{ ["--brand-hex" as string]: "#121212" }}
      >
        <path
          fillRule="evenodd"
          d="M24 6.44V2.67l-4.53 2.38V4.91c0-1.5-1.08-2.41-2.64-2.41H2.64C.99 2.5 0 3.41 0 4.91v3.81L6.35 12 0 15.32v3.8C0 20.6 1 21.5 2.64 21.5h14.37c1.56 0 2.64-.91 2.64-2.38v-.2L24 21.33V17.5L13.64 12 24 6.44zM9.98 13.87l7.8 4.08H2.16zm7.74-7.83L9.98 10.1 2.16 6.04z"
        />
      </svg>
    );
  }

  if (brand === "remotion") {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
        className={`brand-icon ${className}`}
        style={{ ["--brand-hex" as string]: "#0B84F3" }}
      >
        <path
          d="M6.2 4.3c0-1 .9-1.6 1.8-1.1l12.4 7.7c.8.5.8 1.7 0 2.2L8 20.8c-.9.5-1.8-.1-1.8-1.1V4.3z"
          stroke="currentColor"
          strokeWidth="1.9"
          strokeLinejoin="round"
        />
        <path d="M9.4 8.2l6.4 3.8-6.4 3.8V8.2z" fill="currentColor" />
      </svg>
    );
  }

  if (brand === "slack") {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="currentColor"
        aria-hidden="true"
        className={`brand-icon ${className}`}
        style={{ ["--brand-hex" as string]: "#4A154B" }}
      >
        <path d="M6 15a2 2 0 1 1-2-2h2v2zm1 0a2 2 0 1 1 4 0v5a2 2 0 1 1-4 0v-5zM9 6a2 2 0 1 1 2-2v2H9zm0 1a2 2 0 1 1 0 4H4a2 2 0 1 1 0-4h5zm9 2a2 2 0 1 1 2 2h-2V9zm-1 0a2 2 0 1 1-4 0V4a2 2 0 1 1 4 0v5zm-2 9a2 2 0 1 1-2 2v-2h2zm0-1a2 2 0 1 1 0-4h5a2 2 0 1 1 0 4h-5z" />
      </svg>
    );
  }

  if (brand === "midtrans") {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
        className={`brand-icon ${className}`}
        style={{ ["--brand-hex" as string]: "#002855" }}
      >
        <rect x="3" y="5" width="3.5" height="14" rx="1" fill="currentColor" />
        <rect x="10.25" y="3" width="3.5" height="18" rx="1" fill="currentColor" />
        <rect x="17.5" y="7" width="3.5" height="10" rx="1" fill="currentColor" />
      </svg>
    );
  }

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      aria-hidden="true"
      className={`brand-icon ${className}`}
      style={{ ["--brand-hex" as string]: "#2541ff" }}
    >
      <ellipse cx="12" cy="6" rx="7.5" ry="3" />
      <path d="M4.5 6v6c0 1.66 3.36 3 7.5 3s7.5-1.34 7.5-3V6" />
      <path d="M4.5 12v6c0 1.66 3.36 3 7.5 3s7.5-1.34 7.5-3v-6" />
    </svg>
  );
}
