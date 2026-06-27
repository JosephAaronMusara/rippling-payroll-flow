import { PrismaClient } from "@prisma/client";
import { calculatePay, missingCriticalInfo } from "../src/lib/payroll";

const prisma = new PrismaClient();

// Filled-in critical info for a normal, payroll-ready employee.
const complete = {
  bankAccount: "****1234",
  ssn: "***-**-1234",
  homeLocation: "San Francisco, CA",
  federalWithholding: "Single, 0 allowances",
  stateWithholding: "CA DE-4 on file",
};

type Seed = {
  firstName: string;
  lastName: string;
  title: string;
  department: string;
  payType: "SALARY" | "HOURLY" | "CONTRACTOR";
  annualSalary?: number;
  hourlyRate?: number;
  flatPay?: number;
  state: string;
  retirementPct: number;
  workLocation?: string;
  managerName?: string;
  ltd?: number;
  std?: number;
  life?: number;
  reimbursements?: number;
  missing?: Partial<typeof complete>; // fields to blank out
};

const people: Seed[] = [
  { firstName: "Algie", lastName: "Wintheiser", title: "People Operations Lead", department: "Human Resources", payType: "SALARY", annualSalary: 145000, state: "CA", retirementPct: 0.05, workLocation: "San Francisco", life: 2.5, ltd: 55.88, std: 45 },
  { firstName: "Clara", lastName: "Price", title: "CEO", department: "Finance", payType: "SALARY", annualSalary: 250000, state: "CA", retirementPct: 0.06, managerName: "—", life: 2.5, ltd: 75, std: 45 },
  { firstName: "Jaleesa", lastName: "Brekke", title: "VP Engineering", department: "Engineering", payType: "SALARY", annualSalary: 177500, state: "WA", retirementPct: 0.06, managerName: "Clara Price", life: 3, ltd: 66.56, std: 45 },
  { firstName: "Mauro", lastName: "Bechtelar", title: "Director of Operations", department: "Operations", payType: "SALARY", annualSalary: 149000, state: "CA", retirementPct: 0.05, managerName: "Clara Price", life: 2.5, ltd: 55.88, std: 45, reimbursements: 0 },
  { firstName: "Owen", lastName: "Cremin", title: "Director of Engineering", department: "Engineering", payType: "SALARY", annualSalary: 150000, state: "NY", retirementPct: 0.05, managerName: "Jaleesa Brekke", life: 5, ltd: 56.25, std: 45 },
  { firstName: "Le", lastName: "Crooks", title: "Account Executive", department: "Sales", payType: "SALARY", annualSalary: 125000, state: "TX", retirementPct: 0.03, managerName: "Clara Price", life: 2.5, ltd: 46.88, std: 45 },
  { firstName: "Hansford", lastName: "Walsh", title: "Sr. Software Engineer", department: "Engineering", payType: "SALARY", annualSalary: 129000, state: "MA", retirementPct: 0.07, managerName: "Owen Cremin", life: 2.5, ltd: 48.38, std: 45 },
  { firstName: "Beverlee", lastName: "Schiller", title: "Sales Development Rep", department: "Sales", payType: "SALARY", annualSalary: 75000, state: "IL", retirementPct: 0.04, managerName: "Le Crooks", life: 1.25, ltd: 28.13, std: 35.69 },
  { firstName: "Jakob", lastName: "Rath", title: "Software Engineer", department: "Engineering", payType: "SALARY", annualSalary: 138000, state: "CA", retirementPct: 0.05, managerName: "Owen Cremin", life: 2.5, ltd: 46.88, std: 45, missing: { bankAccount: undefined, stateWithholding: undefined } },
  { firstName: "Jacob", lastName: "Dach", title: "Operations Analyst", department: "Operations", payType: "SALARY", annualSalary: 96000, state: "FL", retirementPct: 0.03, managerName: "Mauro Bechtelar", life: 2, ltd: 36, std: 40 },

  // Missing EVERYTHING — the canonical blocked employee from the PDF.
  { firstName: "Sam", lastName: "Sampson", title: "BackEnd Operations Specialist", department: "Information Technology", payType: "SALARY", annualSalary: 132000, state: "CA", retirementPct: 0.05, managerName: "Mauro Bechtelar", missing: { bankAccount: undefined, ssn: undefined, homeLocation: undefined, federalWithholding: undefined, stateWithholding: undefined } },

  // Hourly
  { firstName: "Grace", lastName: "Okafor", title: "Support Specialist", department: "Support", payType: "HOURLY", hourlyRate: 32, state: "FL", retirementPct: 0.02, managerName: "Mauro Bechtelar", life: 1, ltd: 0, std: 0 },
  { firstName: "Leo", lastName: "Martins", title: "Warehouse Associate", department: "Operations", payType: "HOURLY", hourlyRate: 26, state: "MA", retirementPct: 0.03, managerName: "Mauro Bechtelar", life: 1, ltd: 0, std: 0 },

  // Contractor (1099)
  { firstName: "Kole", lastName: "King", title: "Software Engineer, Backend", department: "Engineering", payType: "CONTRACTOR", flatPay: 5208.33, state: "TX", retirementPct: 0, managerName: "Owen Cremin" },
];

function toInput(e: { payType: string; annualSalary: number; hourlyRate: number; flatPay: number; state: string; retirementPct: number; reimbursements: number }, hours: number, ot: number) {
  return {
    payType: e.payType,
    annualSalary: e.annualSalary,
    hourlyRate: e.hourlyRate,
    flatPay: e.flatPay,
    state: e.state,
    retirementPct: e.retirementPct,
    hoursWorked: e.payType === "HOURLY" ? hours : 0,
    overtimeHours: e.payType === "HOURLY" ? ot : 0,
    additionalPay: 0,
    reimbursements: e.reimbursements,
  };
}

async function main() {
  console.log("Seeding…");
  await prisma.timecard.deleteMany();
  await prisma.todo.deleteMany();
  await prisma.payStub.deleteMany();
  await prisma.payRun.deleteMany();
  await prisma.reimbursement.deleteMany();
  await prisma.deduction.deleteMany();
  await prisma.garnishment.deleteMany();
  await prisma.taxExemption.deleteMany();
  await prisma.taxNotice.deleteMany();
  await prisma.gLAccount.deleteMany();
  await prisma.employee.deleteMany();

  const created = [];
  for (const p of people) {
    const crit = { ...complete, ...(p.missing ?? {}) };
    const emp = await prisma.employee.create({
      data: {
        firstName: p.firstName,
        lastName: p.lastName,
        email: `${p.firstName}.${p.lastName}`.toLowerCase().replace(/[^a-z.]/g, "") + "@fsbdemo.com",
        title: p.title,
        department: p.department,
        workLocation: p.workLocation ?? "San Francisco",
        managerName: p.managerName ?? null,
        payType: p.payType,
        annualSalary: p.annualSalary ?? 0,
        hourlyRate: p.hourlyRate ?? 0,
        flatPay: p.flatPay ?? 0,
        state: p.state,
        retirementPct: p.retirementPct,
        lifeInsuranceImputed: p.life ?? 0,
        longTermDisability: p.ltd ?? 0,
        shortTermDisability: p.std ?? 0,
        reimbursements: p.reimbursements ?? 0,
        bankAccount: crit.bankAccount ?? null,
        ssn: crit.ssn ?? null,
        homeLocation: crit.homeLocation ?? null,
        federalWithholding: crit.federalWithholding ?? null,
        stateWithholding: crit.stateWithholding ?? null,
      },
    });
    created.push(emp);
  }

  // ── Timecards for Grace (hourly), incl. two potential missed clockouts.
  const grace = created.find((e) => e.firstName === "Grace")!;
  const cards = [
    { d: "2026-06-15", in: "07:05 AM", out: "02:23 PM", reg: 438, ot: 0, missed: false },
    { d: "2026-06-16", in: "04:56 AM", out: "07:02 PM", reg: 480, ot: 366, missed: true },
    { d: "2026-06-17", in: "05:44 AM", out: "02:50 PM", reg: 305, ot: 0, missed: false },
    { d: "2026-06-18", in: "06:18 AM", out: "04:13 PM", reg: 535, ot: 20, missed: false },
    { d: "2026-06-19", in: "04:53 AM", out: "02:40 PM", reg: 528, ot: 60, missed: false },
    { d: "2026-06-20", in: "04:53 AM", out: "05:34 PM", reg: 480, ot: 281, missed: true },
  ];
  for (const c of cards) {
    await prisma.timecard.create({
      data: {
        employeeId: grace.id,
        date: new Date(c.d),
        clockIn: c.in,
        clockOut: c.out,
        regularMin: c.reg,
        overtimeMin: c.ot,
        status: c.missed ? "PENDING" : "APPROVED",
        missedClockout: c.missed,
      },
    });
  }

  // ── To-Do list (flagged for the admin / company).
  const todos = [
    { title: "Signature required to complete your CA W-4 withholding form", priority: "IMPORTANT", dueDate: "2026-06-18" },
    { title: "Signature required to complete your federal W-4 form", priority: "IMPORTANT", dueDate: "2026-06-18" },
    { title: "You have an upcoming pay run: Jun 16 – Jun 30 (approve by Jul 1)", priority: "NORMAL", dueDate: "2026-07-01" },
    { title: "Mauro B: Take your new hire out to lunch within 7 days of their start", priority: "NORMAL", dueDate: "2026-06-30" },
  ];
  for (const t of todos) {
    await prisma.todo.create({
      data: { title: t.title, priority: t.priority, dueDate: new Date(t.dueDate) },
    });
  }

  // ── Previous PAID pay run (gives the "compare to last run" baseline).
  async function buildRun(opts: {
    label: string;
    periodStart: string;
    periodEnd: string;
    payDate: string;
    approveBy: string;
    status: string;
    hours: number;
    ot: number;
    salaryBump?: number; // tweak salaried base to create deltas vs last run
  }) {
    const run = await prisma.payRun.create({
      data: {
        label: opts.label,
        scheduleType: "Semi-monthly",
        periodStart: new Date(opts.periodStart),
        periodEnd: new Date(opts.periodEnd),
        payDate: new Date(opts.payDate),
        approveBy: new Date(opts.approveBy),
        status: opts.status,
        autoApprove: true,
        ...(opts.status === "PAID" ? { paidAt: new Date(opts.payDate), approvedAt: new Date(opts.approveBy) } : {}),
      },
    });

    for (const e of created) {
      const blocked = missingCriticalInfo(e).length > 0;
      const calc = calculatePay(
        toInput(
          {
            payType: e.payType,
            annualSalary: e.annualSalary + (opts.salaryBump ?? 0),
            hourlyRate: e.hourlyRate,
            flatPay: e.flatPay,
            state: e.state,
            retirementPct: e.retirementPct,
            reimbursements: e.reimbursements,
          },
          opts.hours,
          opts.ot
        )
      );
      await prisma.payStub.create({
        data: { payRunId: run.id, employeeId: e.id, included: !blocked, ...calc },
      });
    }
    return run;
  }

  await buildRun({
    label: "Jun 1 – Jun 15, 2026",
    periodStart: "2026-06-01",
    periodEnd: "2026-06-15",
    payDate: "2026-06-19",
    approveBy: "2026-06-17",
    status: "PAID",
    hours: 86,
    ot: 4,
  });

  // ── Upcoming run that FAILED auto-approval because Sam is missing info.
  // Salaried staff got a merit raise (▲) while hourly worked fewer hours (▼),
  // so the detail page's "vs previous" comparison shows real movement.
  await buildRun({
    label: "Jun 16 – Jun 30, 2026",
    periodStart: "2026-06-16",
    periodEnd: "2026-06-30",
    payDate: "2026-07-06",
    approveBy: "2026-07-01",
    status: "FAILED",
    hours: 72,
    ot: 0,
    salaryBump: 3600,
  });

  // ── Payroll tab data ──────────────────────────────────────────────────
  const byName = (f: string) => created.find((e) => e.firstName === f)!;

  await prisma.payrollSettings.upsert({
    where: { id: "singleton" },
    update: {},
    create: { id: "singleton" },
  });

  await prisma.gLAccount.createMany({
    data: [
      { category: "Wages Expense", code: "6000" },
      { category: "Reimbursements", code: "6100" },
      { category: "Employer Taxes", code: "6010" },
      { category: "401(k) Payable", code: "2200" },
      { category: "Tax Liabilities", code: "2100" },
      { category: "Cash", code: "1000" },
    ],
  });

  await prisma.reimbursement.createMany({
    data: [
      { employeeId: byName("Mauro").id, date: new Date("2026-06-12"), amount: 342.18, category: "Travel", memo: "Client site visit — airfare", status: "APPROVED" },
      { employeeId: byName("Owen").id, date: new Date("2026-06-14"), amount: 129.0, category: "Software", memo: "JetBrains license", status: "PENDING" },
      { employeeId: byName("Le").id, date: new Date("2026-06-16"), amount: 86.4, category: "Meals", memo: "Client dinner", status: "PENDING" },
      { employeeId: byName("Jaleesa").id, date: new Date("2026-06-10"), amount: 1240.0, category: "Conference", memo: "QCon ticket", status: "APPROVED" },
    ],
  });

  await prisma.deduction.createMany({
    data: [
      { employeeId: byName("Mauro").id, type: "Medical", calcType: "FIXED", amount: 185, preTax: true },
      { employeeId: byName("Mauro").id, type: "Dental", calcType: "FIXED", amount: 22, preTax: true },
      { employeeId: byName("Jaleesa").id, type: "Medical", calcType: "FIXED", amount: 210, preTax: true },
      { employeeId: byName("Jaleesa").id, type: "HSA", calcType: "FIXED", amount: 150, preTax: true },
      { employeeId: byName("Owen").id, type: "Vision", calcType: "FIXED", amount: 8, preTax: true },
      { employeeId: byName("Beverlee").id, type: "Custom", calcType: "PERCENT", amount: 2, preTax: false },
    ],
  });

  await prisma.garnishment.createMany({
    data: [
      { employeeId: byName("Le").id, type: "Child Support", caseNumber: "CS-2026-44817", agency: "CA State Disbursement Unit", calcType: "FIXED", amount: 250, maxPercent: 50, status: "ACTIVE" },
      { employeeId: byName("Jacob").id, type: "Tax Levy", caseNumber: "IRS-668W-9921", agency: "Internal Revenue Service", calcType: "PERCENT", amount: 15, maxPercent: 25, status: "ACTIVE" },
    ],
  });

  await prisma.taxNotice.createMany({
    data: [
      { agency: "IRS", jurisdiction: "Federal", form: "Form 941 (Quarterly)", period: "Q2 2026", dueDate: new Date("2026-07-31"), amount: 18420.55, status: "EXPECTED" },
      { agency: "IRS", jurisdiction: "Federal", form: "Form 940 (FUTA)", period: "2026", dueDate: new Date("2027-01-31"), amount: 420.0, status: "EXPECTED" },
      { agency: "CA EDD", jurisdiction: "California", form: "DE-9 / DE-9C", period: "Q2 2026", dueDate: new Date("2026-07-31"), amount: 6210.93, status: "ACTION_NEEDED" },
      { agency: "NY DTF", jurisdiction: "New York", form: "NYS-45", period: "Q1 2026", dueDate: new Date("2026-04-30"), amount: 2104.12, status: "FILED" },
      { agency: "IRS", jurisdiction: "Federal", form: "Form 941 (Quarterly)", period: "Q1 2026", dueDate: new Date("2026-04-30"), amount: 17890.0, status: "PAID" },
    ],
  });

  await prisma.taxExemption.createMany({
    data: [
      { scope: "COMPANY", taxType: "SUTA", reason: "New employer introductory rate (first 3 years)", active: true },
      { scope: "EMPLOYEE", employeeId: byName("Beverlee").id, taxType: "State Income", reason: "IL/IN reciprocity agreement", active: true },
      { scope: "EMPLOYEE", employeeId: byName("Kole").id, taxType: "FICA", reason: "1099 contractor — not subject to FICA", active: true },
    ],
  });

  console.log(
    `Seeded ${created.length} employees, 2 pay runs, ${cards.length} timecards, ${todos.length} todos, + payroll tab data.`
  );
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
