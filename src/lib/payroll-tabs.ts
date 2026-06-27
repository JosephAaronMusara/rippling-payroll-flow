// The Payroll product tab bar. Each tab is its own route under /payroll.
export const PAYROLL_TABS = [
  { label: "Overview", href: "/payroll" },
  { label: "People", href: "/payroll/people" },
  { label: "Settings", href: "/payroll/settings" },
  { label: "Reimbursements", href: "/payroll/reimbursements" },
  { label: "Deductions", href: "/payroll/deductions" },
  { label: "Garnishments", href: "/payroll/garnishments" },
  { label: "Accounting", href: "/payroll/accounting" },
  { label: "Reports", href: "/payroll/reports" },
  { label: "Docs", href: "/payroll/docs" },
  { label: "Expected Tax Notices", href: "/payroll/tax-notices" },
  { label: "Tax Exemptions", href: "/payroll/tax-exemptions" },
];

export const PAYROLL_TAB_HREFS = PAYROLL_TABS.map((t) => t.href);
