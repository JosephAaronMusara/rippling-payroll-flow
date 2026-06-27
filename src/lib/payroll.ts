// ─────────────────────────────────────────────────────────────────────────
// Payroll calculation engine
//
// This is the part Rippling automates. Given a worker and a pay period, it
// computes one paycheck: gross, employee withholdings, employer taxes, net.
//
// Pure functions, no server imports — safe to use on client and server, which
// lets the run-payroll wizard preview numbers live as you edit them.
//
// Numbers are SIMPLIFIED but structured like the real thing. Not tax advice.
// ─────────────────────────────────────────────────────────────────────────

export const PAY_PERIODS_PER_YEAR = 24; // semi-monthly

const SOCIAL_SECURITY_RATE = 0.062;
const MEDICARE_RATE = 0.0145;
const SOCIAL_SECURITY_WAGE_BASE = 168_600;

// Employer-only payroll taxes (simplified).
const FUTA_RATE = 0.006; // first $7,000 of wages
const FUTA_WAGE_BASE = 7_000;
const SUTA_RATE = 0.03; // first $7,000 of wages (varies by state IRL)
const SUTA_WAGE_BASE = 7_000;

const STATE_TAX_RATES: Record<string, number> = {
  CA: 0.06,
  NY: 0.0585,
  TX: 0.0,
  FL: 0.0,
  WA: 0.0,
  IL: 0.0495,
  MA: 0.05,
};

const FEDERAL_BRACKETS: { upTo: number; rate: number }[] = [
  { upTo: 11_600, rate: 0.1 },
  { upTo: 47_150, rate: 0.12 },
  { upTo: 100_525, rate: 0.22 },
  { upTo: 191_950, rate: 0.24 },
  { upTo: 243_725, rate: 0.32 },
  { upTo: 609_350, rate: 0.35 },
  { upTo: Infinity, rate: 0.37 },
];

function annualFederalTax(annualTaxable: number): number {
  let tax = 0;
  let lower = 0;
  for (const bracket of FEDERAL_BRACKETS) {
    if (annualTaxable <= lower) break;
    const taxableInBracket = Math.min(annualTaxable, bracket.upTo) - lower;
    tax += taxableInBracket * bracket.rate;
    lower = bracket.upTo;
  }
  return tax;
}

function round(n: number): number {
  return Math.round(n * 100) / 100;
}

// ── Missing-info detection ────────────────────────────────────────────────
// These five fields must exist before an employee can be paid. This mirrors
// the "Missing N critical details" flag in the wizard.
export const CRITICAL_FIELDS = [
  { key: "bankAccount", label: "Missing bank account" },
  { key: "stateWithholding", label: "Missing state tax withholding information" },
  { key: "homeLocation", label: "Missing home location" },
  { key: "ssn", label: "Missing ssn" },
  { key: "federalWithholding", label: "Missing federal tax withholding information" },
] as const;

export function missingCriticalInfo(
  emp: Record<string, unknown>
): string[] {
  // Contractors are 1099 — they don't need tax-withholding info.
  if (emp.payType === "CONTRACTOR") {
    return emp.bankAccount ? [] : ["Missing bank account"];
  }
  return CRITICAL_FIELDS.filter((f) => !emp[f.key]).map((f) => f.label);
}

export interface PayInput {
  payType: string; // SALARY | HOURLY | CONTRACTOR
  annualSalary: number;
  hourlyRate: number;
  flatPay: number;
  state: string;
  retirementPct: number;

  hoursWorked: number;
  overtimeHours: number;
  additionalPay: number;
  reimbursements: number;
}

export interface PayCalculation {
  basePay: number;
  overtimePay: number;
  doubleOtPay: number;
  additionalPay: number;
  reimbursements: number;
  hoursWorked: number;
  overtimeHours: number;
  grossPay: number;
  federalTax: number;
  stateTax: number;
  socialSecurity: number;
  medicare: number;
  retirement401k: number;
  employerSocialSecurity: number;
  employerMedicare: number;
  employerFuta: number;
  employerSuta: number;
  netPay: number;
}

/** Calculate one paycheck for one pay period. */
export function calculatePay(emp: PayInput): PayCalculation {
  const zeroEmployer = {
    employerSocialSecurity: 0,
    employerMedicare: 0,
    employerFuta: 0,
    employerSuta: 0,
  };

  // ── Contractors: 1099, no tax withholding on either side.
  if (emp.payType === "CONTRACTOR") {
    const basePay = emp.flatPay;
    const grossPay = basePay + emp.additionalPay;
    return {
      basePay,
      overtimePay: 0,
      doubleOtPay: 0,
      additionalPay: emp.additionalPay,
      reimbursements: emp.reimbursements,
      hoursWorked: 0,
      overtimeHours: 0,
      grossPay: round(grossPay),
      federalTax: 0,
      stateTax: 0,
      socialSecurity: 0,
      medicare: 0,
      retirement401k: 0,
      ...zeroEmployer,
      netPay: round(grossPay + emp.reimbursements),
    };
  }

  const isHourly = emp.payType === "HOURLY";
  const basePay = isHourly
    ? emp.hourlyRate * emp.hoursWorked
    : emp.annualSalary / PAY_PERIODS_PER_YEAR;
  // Overtime at 1.5x base rate (hourly only).
  const overtimePay = isHourly ? emp.hourlyRate * 1.5 * emp.overtimeHours : 0;

  const cashGross = basePay + overtimePay + emp.additionalPay;

  const retirement401k = cashGross * emp.retirementPct;
  const taxablePerPeriod = cashGross - retirement401k;

  const annualTaxable = taxablePerPeriod * PAY_PERIODS_PER_YEAR;
  const federalTax = annualFederalTax(annualTaxable) / PAY_PERIODS_PER_YEAR;
  const stateRate = STATE_TAX_RATES[emp.state] ?? 0.05;
  const stateTax = taxablePerPeriod * stateRate;

  const ssWageThisPeriod = Math.min(
    cashGross,
    SOCIAL_SECURITY_WAGE_BASE / PAY_PERIODS_PER_YEAR
  );
  const socialSecurity = ssWageThisPeriod * SOCIAL_SECURITY_RATE;
  const medicare = cashGross * MEDICARE_RATE;

  // Employer matches FICA + pays unemployment taxes (annualized caps simplified
  // to a per-period slice).
  const futaWageThisPeriod = Math.min(
    cashGross,
    FUTA_WAGE_BASE / PAY_PERIODS_PER_YEAR
  );
  const sutaWageThisPeriod = Math.min(
    cashGross,
    SUTA_WAGE_BASE / PAY_PERIODS_PER_YEAR
  );

  const netPay =
    cashGross -
    federalTax -
    stateTax -
    socialSecurity -
    medicare -
    retirement401k +
    emp.reimbursements;

  return {
    basePay: round(basePay),
    overtimePay: round(overtimePay),
    doubleOtPay: 0,
    additionalPay: round(emp.additionalPay),
    reimbursements: round(emp.reimbursements),
    hoursWorked: isHourly ? emp.hoursWorked : 0,
    overtimeHours: isHourly ? emp.overtimeHours : 0,
    grossPay: round(cashGross),
    federalTax: round(federalTax),
    stateTax: round(stateTax),
    socialSecurity: round(socialSecurity),
    medicare: round(medicare),
    retirement401k: round(retirement401k),
    employerSocialSecurity: round(socialSecurity),
    employerMedicare: round(medicare),
    employerFuta: round(futaWageThisPeriod * FUTA_RATE),
    employerSuta: round(sutaWageThisPeriod * SUTA_RATE),
    netPay: round(netPay),
  };
}

export const STATES = Object.keys(STATE_TAX_RATES);
