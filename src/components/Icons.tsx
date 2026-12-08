import type { ServiceIcon } from "@/lib/site";

type P = { className?: string };

/** Flèche des boutons ronds */
export function Arrow({ className }: P) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <path d="M4 12h15M13 6l6 6-6 6" />
    </svg>
  );
}

export function Phone({ className }: P) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M7.4 3c.5 0 .9.3 1 .8l1.2 3.5c.2.5 0 1-.4 1.3L7.6 9.8a12 12 0 0 0 5.6 5.6l1.2-1.6c.3-.4.8-.6 1.3-.4l3.5 1.2c.5.1.8.5.8 1V19c0 .6-.5 1.2-1.2 1.2C10.5 20.2 3.8 13.5 3.8 4.2 3.8 3.5 4.3 3 5 3Z" />
    </svg>
  );
}

export function Check({ className }: P) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <circle cx="12" cy="12" r="9" />
      <path d="m8 12 3 3 5-6" />
    </svg>
  );
}

export function Camera({ className }: P) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
      <path d="M3 8h4l2-3h6l2 3h4v11H3Z" />
      <circle cx="12" cy="13" r="4" />
    </svg>
  );
}

/** Pictogrammes des prestations (trait fin + détail rouge en classe "a") */
export function ServiceGlyph({ icon, strokeWidth = 1.1 }: { icon: ServiceIcon; strokeWidth?: number }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {icon === "oil" && (
        <>
          <path d="M12 3c3 4 5 6.5 5 9.5a5 5 0 0 1-10 0C7 9.5 9 7 12 3Z" />
          <path className="a" d="M10 13a2 2 0 0 0 2 2" />
        </>
      )}
      {icon === "brake" && (
        <>
          <circle cx="12" cy="12" r="8.5" />
          <circle cx="12" cy="12" r="2.5" />
          <path className="a" d="M5 8.5A8 8 0 0 1 9 4.4" />
        </>
      )}
      {icon === "battery" && (
        <>
          <rect x="3" y="7" width="18" height="12" rx="2" />
          <path d="M7 7V5h3v2M14 7V5h3v2" />
          <path className="a" d="M12.5 9.5 10 13.5h4l-2.5 4" />
        </>
      )}
      {icon === "diag" && (
        <>
          <rect x="3" y="4" width="18" height="12" rx="2" />
          <path className="a" d="M6 11l2.5-3 2.5 4 2-2.5 1.5 1.5H18" />
          <path d="M9 20h6M12 16v4" />
        </>
      )}
      {icon === "tyre" && (
        <>
          <circle cx="12" cy="12" r="9" />
          <circle cx="12" cy="12" r="4" />
          <path className="a" d="M12 3v5M12 16v5M3 12h5M16 12h5" />
        </>
      )}
      {icon === "wrench" && <path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.6 2.6-2.4-.6-.6-2.4Z" />}
    </svg>
  );
}

/** Icônes blanches des pastilles « garanties » */
export function GuaranteeGlyph({ icon }: { icon: "award" | "doc" | "eye" | "shield" }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="1.7" aria-hidden="true">
      {icon === "award" && (
        <>
          <circle cx="12" cy="9" r="6" />
          <path d="m8.5 14-1.5 7 5-3 5 3-1.5-7" />
        </>
      )}
      {icon === "doc" && (
        <>
          <path d="M6 3h9l4 4v14H6Z" />
          <path d="m9 13 2 2 4-4" />
        </>
      )}
      {icon === "eye" && (
        <>
          <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z" />
          <circle cx="12" cy="12" r="3" />
        </>
      )}
      {icon === "shield" && (
        <>
          <path d="M12 3 4 6v6c0 4.5 3.4 8 8 9 4.6-1 8-4.5 8-9V6Z" />
          <path d="m8.5 12 2.5 2.5 4.5-5" />
        </>
      )}
    </svg>
  );
}
