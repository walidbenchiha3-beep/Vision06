import Svg, { Path, Circle, Rect } from "react-native-svg";

/** Jeu d'icônes maison, trait 1.8 px, grille 24. */
const P: Record<string, (c: string) => React.ReactNode> = {
  home: () => <Path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z" />,
  users: () => <><Circle cx="9" cy="8" r="3.5" /><Path d="M2.5 20c.6-3.6 3.3-5.5 6.5-5.5s5.9 1.9 6.5 5.5M16 4.8a3.5 3.5 0 0 1 0 6.4M18.5 14.8c1.7.8 2.7 2.5 3 5.2" /></>,
  scan: () => <><Path d="M4 8V5a1 1 0 0 1 1-1h3M16 4h3a1 1 0 0 1 1 1v3M20 16v3a1 1 0 0 1-1 1h-3M8 20H5a1 1 0 0 1-1-1v-3" /><Path d="M4 12h16" /></>,
  card: () => <><Rect x="2.5" y="5" width="19" height="14" rx="3" /><Path d="M2.5 10h19M6.5 15h4" /></>,
  grid: () => <><Rect x="3.5" y="3.5" width="7" height="7" rx="2" /><Rect x="13.5" y="3.5" width="7" height="7" rx="2" /><Rect x="3.5" y="13.5" width="7" height="7" rx="2" /><Rect x="13.5" y="13.5" width="7" height="7" rx="2" /></>,
  "chevron-left": () => <Path d="M15 5l-7 7 7 7" />,
  "chevron-right": () => <Path d="M9 5l7 7-7 7" />,
  lock: () => <><Rect x="4.5" y="10.5" width="15" height="10" rx="2.5" /><Path d="M8 10.5V7.5a4 4 0 0 1 8 0v3" /></>,
  gift: () => <><Rect x="3.5" y="8.5" width="17" height="4" rx="1" /><Path d="M5 12.5V20h14v-7.5M12 8.5V20M12 8.5S10.5 4 8 4.5 7 8.5 12 8.5zm0 0s1.5-4.5 4-4 1 4-4 4z" /></>,
  star: () => <Path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z" />,
  chart: () => <Path d="M4 20V10M10 20V4M16 20v-7M22 20H2" />,
  bell: () => <Path d="M6 16V11a6 6 0 1 1 12 0v5l1.5 2h-15zM10 20.5a2 2 0 0 0 4 0" />,
  settings: () => <><Circle cx="12" cy="12" r="3" /><Path d="M12 2.5v2.5M12 19v2.5M4.6 4.6l1.8 1.8M17.6 17.6l1.8 1.8M2.5 12H5M19 12h2.5M4.6 19.4l1.8-1.8M17.6 6.4l1.8-1.8" /></>,
  help: () => <><Circle cx="12" cy="12" r="9" /><Path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.3-1 .9-1 1.7M12 17h.01" /></>,
  shield: () => <Path d="M12 3 4.5 6v5.5c0 4.5 3.2 8.2 7.5 9.5 4.3-1.3 7.5-5 7.5-9.5V6z" />,
  doc: () => <><Path d="M6 3h8l4 4v14H6z" /><Path d="M14 3v4h4M9 12h6M9 16h6" /></>,
  trash: () => <Path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13" />,
  plus: () => <Path d="M12 5v14M5 12h14" />,
  minus: () => <Path d="M5 12h14" />,
  check: () => <Path d="m5 12.5 4.5 4.5L19 7.5" />,
  x: () => <Path d="M6 6l12 12M18 6 6 18" />,
  store: () => <Path d="M3.5 9 5 4h14l1.5 5M3.5 9h17M3.5 9c0 1.7 1.3 3 3 3s3-1.3 3-3m0 0c0 1.7 1.3 3 3 3s3-1.3 3-3m0 0c0 1.7 1.3 3 3 3s2.5-1.3 2.5-3M5 12v8h14v-8" />,
  team: () => <><Circle cx="12" cy="8" r="3.5" /><Path d="M5 20c.7-3.6 3.5-5.5 7-5.5s6.3 1.9 7 5.5" /></>,
  megaphone: () => <Path d="M3.5 10v4h3l7 4V6l-7 4zM17 9a4 4 0 0 1 0 6M7 14l1.5 5.5" />,
  history: () => <><Path d="M3.5 12a8.5 8.5 0 1 0 2.5-6M3.5 4v4h4" /><Path d="M12 8v4.5l3 2" /></>,
  qr: () => <><Rect x="3.5" y="3.5" width="6" height="6" rx="1" /><Rect x="14.5" y="3.5" width="6" height="6" rx="1" /><Rect x="3.5" y="14.5" width="6" height="6" rx="1" /><Path d="M14.5 14.5h2.5V17M20.5 14.5v2.5M17 20.5h3.5M14.5 18v2.5" /></>,
  wallet: () => <><Path d="M3.5 7.5a2 2 0 0 1 2-2h12v3" /><Rect x="3.5" y="8.5" width="17" height="11" rx="2.5" /><Circle cx="16.5" cy="14" r="1.2" /></>,
  sparkle: () => <Path d="M12 3c.6 4.4 2.6 6.4 7 7-4.4.6-6.4 2.6-7 7-.6-4.4-2.6-6.4-7-7 4.4-.6 6.4-2.6 7-7zM19 16c.3 1.7 1 2.4 2.5 2.5-1.5.3-2.2 1-2.5 2.5-.3-1.5-1-2.2-2.5-2.5 1.5-.1 2.2-.8 2.5-2.5z" />,
  logout: () => <Path d="M14 4h5a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1h-5M10 16l-4-4 4-4M6 12h10" />,
  download: () => <Path d="M12 4v11M7.5 10.5 12 15l4.5-4.5M4.5 19.5h15" />,
  flash: () => <Path d="M13 3 5 13.5h6L10 21l8-10.5h-6z" />,
  mail: () => <><Rect x="3" y="5" width="18" height="14" rx="2.5" /><Path d="m4 7 8 6 8-6" /></>,
  moon: () => <Path d="M20 14.5A8 8 0 1 1 9.5 4 6.5 6.5 0 0 0 20 14.5z" />,
  tag: () => <><Path d="M3.5 12.5V4.5a1 1 0 0 1 1-1h8l8 8-9 9z" /><Circle cx="8" cy="8" r="1.4" /></>,
  crown: () => <Path d="M3.5 8 7.5 12 12 5l4.5 7 4-4-1.5 11h-14z" />,
  cake: () => <Path d="M4 20h16v-7a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2zM4 15.5c2 1.5 4 1.5 5.3 0 1.4 1.5 4 1.5 5.4 0 1.3 1.5 3.3 1.5 5.3 0M12 11V8M12 5.5v.01" />,
};
export type IconName = keyof typeof P;

export function Icon({ name, size = 22, color = "#fff", stroke = 1.8 }: { name: IconName; size?: number; color?: string; stroke?: number }) {
  return (
    <Svg style={{ position: "relative" }} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round">
      {P[name](color)}
    </Svg>
  );
}
