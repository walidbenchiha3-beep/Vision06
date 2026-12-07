type P = { className?: string };
const s = { fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };

export const IconSac = ({ className = "size-6" }: P) => (
  <svg viewBox="0 0 24 24" className={className} {...s} aria-hidden><path d="M5 8h14l-1 12H6z" /><path d="M9 8V6a3 3 0 0 1 6 0v2" /></svg>
);
export const IconMenu = ({ className = "size-6" }: P) => (
  <svg viewBox="0 0 24 24" className={className} {...s} aria-hidden><path d="M4 7h16M4 12h16M4 17h10" /></svg>
);
export const IconX = ({ className = "size-6" }: P) => (
  <svg viewBox="0 0 24 24" className={className} {...s} aria-hidden><path d="M6 6l12 12M18 6L6 18" /></svg>
);
export const IconFleche = ({ className = "size-5" }: P) => (
  <svg viewBox="0 0 24 24" className={className} {...s} strokeWidth={2.6} aria-hidden><path d="M5 12h14M13 6l6 6-6 6" /></svg>
);
export const IconLoupe = ({ className = "size-5" }: P) => (
  <svg viewBox="0 0 24 24" className={className} {...s} aria-hidden><circle cx="11" cy="11" r="7" /><path d="M20 20l-4-4" /></svg>
);
export const IconMaison = ({ className = "size-6" }: P) => (
  <svg viewBox="0 0 24 24" className={className} {...s} aria-hidden><path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z" /></svg>
);
export const IconTacos = ({ className = "size-6" }: P) => (
  <svg viewBox="0 0 24 24" className={className} {...s} aria-hidden><path d="M3 15a9 9 0 0 1 18 0z" /><path d="M7 12l2 2M11 10l2 2M15 11l2 2" /></svg>
);
export const IconCheck = ({ className = "size-4" }: P) => (
  <svg viewBox="0 0 24 24" className={className} {...s} strokeWidth={3} aria-hidden><path d="M5 12l5 5 9-10" /></svg>
);
export const IconPlus = ({ className = "size-4" }: P) => (
  <svg viewBox="0 0 24 24" className={className} {...s} strokeWidth={2.6} aria-hidden><path d="M12 5v14M5 12h14" /></svg>
);
export const IconMoins = ({ className = "size-4" }: P) => (
  <svg viewBox="0 0 24 24" className={className} {...s} strokeWidth={2.6} aria-hidden><path d="M5 12h14" /></svg>
);
export const IconPoubelle = ({ className = "size-4" }: P) => (
  <svg viewBox="0 0 24 24" className={className} {...s} aria-hidden><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13" /></svg>
);
export const IconWhatsApp = ({ className = "size-6" }: P) => (
  <svg viewBox="0 0 32 32" className={className} aria-hidden>
    <path fill="currentColor" d="M16 3C9 3 3.3 8.6 3.3 15.6c0 2.4.7 4.7 1.9 6.7L3 29l6.9-2.1c1.9 1 4 1.6 6.1 1.6 7 0 12.7-5.7 12.7-12.7S23 3 16 3zm0 23.2c-2 0-3.9-.6-5.5-1.6l-.4-.2-4.1 1.2 1.2-4-.3-.4a10.4 10.4 0 0 1-1.6-5.6C5.3 9.9 10.1 5.2 16 5.2s10.6 4.7 10.6 10.4S21.9 26.2 16 26.2zm5.8-7.8c-.3-.2-1.9-.9-2.2-1-.3-.1-.5-.2-.7.2l-1 1.2c-.2.2-.4.2-.7.1-.3-.2-1.3-.5-2.5-1.6-.9-.8-1.6-1.9-1.7-2.2-.2-.3 0-.5.1-.6l.5-.6.3-.5c.1-.2 0-.4 0-.5l-1-2.4c-.3-.6-.5-.5-.7-.5h-.6c-.2 0-.6.1-.9.4-.3.3-1.1 1.1-1.1 2.7s1.2 3.1 1.3 3.3c.2.2 2.3 3.5 5.6 4.9 2.8 1.1 3.3.9 3.9.8.6-.1 1.9-.8 2.2-1.5.3-.7.3-1.4.2-1.5-.1-.2-.3-.3-.6-.4z" />
  </svg>
);
export const IconSnap = ({ className = "size-6" }: P) => (
  <svg viewBox="0 0 24 24" className={className} aria-hidden>
    <path fill="currentColor" d="M12 2.2c2.9 0 5.2 2.2 5.2 5.4v2.3l1.6-.5c.5-.1 1 .3.8.8-.2.6-1.5.9-2.2 1.3.4 1.4 1.9 3.3 3.8 3.8.4.1.4.6.1.8-.6.4-1.7.5-2 .8-.2.3 0 .9-.4 1.1-.7.2-1.6-.2-2.7.3-1 .4-2 1.6-4.2 1.6s-3.2-1.2-4.2-1.6c-1.1-.5-2-.1-2.7-.3-.4-.2-.2-.8-.4-1.1-.3-.3-1.4-.4-2-.8-.3-.2-.3-.7.1-.8 1.9-.5 3.4-2.4 3.8-3.8-.7-.4-2-.7-2.2-1.3-.2-.5.3-.9.8-.8l1.6.5V7.6c0-3.2 2.3-5.4 5.2-5.4z" />
  </svg>
);
