// Static config: the current user, the left-nav structure, and the app grids
// shown on the home page. Mirrors the Rippling demo workspace in the PDF.

export const CURRENT_USER = {
  name: "Algie Wintheiser",
  firstName: "Algie",
  role: "Admin · FSB Demo",
  company: "FSB Demo",
};

export interface NavItem {
  label: string;
  href?: string;
  icon: string;
  children?: { label: string; href: string; emoji?: string }[];
}

// Left navigation, matching the expanded NavBar in the PDF.
export const NAV: NavItem[] = [
  { label: "Home", href: "/", icon: "home" },
  { label: "Hire", href: "/hire", icon: "userPlus" },
  { label: "Offboard", href: "/offboard", icon: "userMinus" },
  {
    label: "HR Management",
    icon: "people",
    children: [
      { label: "Employees", href: "/employees", emoji: "👥" },
      { label: "Time Off", href: "/time-off", emoji: "🌴" },
      { label: "Org Chart", href: "/employees", emoji: "🗂️" },
    ],
  },
  { label: "Insurance & Benefits", href: "/benefits", icon: "heart" },
  { label: "IT Management", href: "/it", icon: "monitor" },
  {
    label: "Payroll & Time",
    icon: "dollar",
    children: [
      { label: "Payroll", href: "/payroll", emoji: "💲" },
      { label: "Time Off", href: "/time-off", emoji: "🌴" },
      { label: "Time & Attendance", href: "/time-attendance", emoji: "🕐" },
      { label: "Discover more Payroll apps", href: "/app-shop", emoji: "➕" },
    ],
  },
  { label: "Settings", href: "/settings", icon: "gear" },
  { label: "App Shop", href: "/app-shop", icon: "grid" },
  { label: "Resources & Support", href: "/resources", icon: "help" },
];

// Single sign-on tiles (top of the home page).
export const SSO_APPS = [
  { name: "Google Workspace", short: "Google W…", color: "#ffffff", glyph: "G", glyphColor: "#4285F4", border: true },
  { name: "Microsoft 365", short: "Microsoft …", color: "#ff4f2b", glyph: "M", glyphColor: "#ffffff" },
];

// Company Apps grid (home page) — internal + external add-ons.
export const COMPANY_APPS = [
  { name: "Add New App", icon: "➕", href: "/app-shop", accent: true },
  { name: "Payroll", icon: "💲", href: "/payroll" },
  { name: "Time Off", icon: "🌴", href: "/time-off" },
  { name: "Time & Attendance", icon: "🕐", href: "/time-attendance" },
  { name: "Devices", icon: "💻", href: "/it" },
  { name: "Workflow Automator", icon: "⚡", href: "/app-shop" },
  { name: "Insurance", icon: "➕", href: "/benefits" },
  { name: "Medical", icon: "❤️", href: "/benefits" },
  { name: "Dental", icon: "🦷", href: "/benefits" },
  { name: "Vision", icon: "👁️", href: "/benefits" },
];

// Benefits catalog (Insurance & Benefits page).
export const BENEFIT_APPS = [
  "Medical", "Dental", "Vision", "Life", "Voluntary Life",
  "Short Term Disability", "Long Term Disability", "Critical Illness",
  "Cancer", "Accident", "Hospital", "FSA", "HSA", "Commuter", "COBRA",
];
