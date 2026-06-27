# Rippling Clone

A full-stack clone of [Rippling](https://www.rippling.com/) built to make the
**payroll run flow** legible end-to-end — modeled on the real product walkthrough.

## Stack
- **Next.js 14** (App Router, Server Components + Server Actions)
- **Prisma + SQLite** (local file DB, zero setup)
- **Tailwind CSS**

## Run it
```bash
npm install
npm run setup     # migrate + seed (14 employees, 2 pay runs, timecards, todos)
npm run dev       # http://localhost:3000
```
Already set up? Just `npm run dev`. Wipe & reseed: `npm run db:reset`.

## The flow (follow it in order)

### 1. Home (`/`)
After "login": Single Sign-On tiles, **a To-Do list** flagging what needs
attention, and the **Company Apps** grid. The left nav expands into HR, Benefits,
IT, Payroll & Time, etc.

### 2. Payroll landing (`/payroll`)
- **Action Required** banner — Rippling couldn't auto-approve the upcoming run
  because employees are missing key info.
- **Upcoming / Paid / Archived / Failed** tabs, each pay run with a **Run payroll**
  action, plus **Create an off-cycle pay run**.

### 3. Run Payroll wizard (`/payroll/[id]/run`)
The multi-step flow, exactly as in the product:
1. **Employees missing details** — who's blocked, with *Request missing info*
   (emails them) or *Add details*. Sam Sampson is missing all 5 critical fields.
2. **Salaried employees** — editable earnings grid (Earnings/Deductions/Settings).
   Blocked employees show a ⚠ and can't be checked.
3. **Hourly employees** — base pay, hours, overtime (1.5×).
4. **Contractors** — 1099 payments.
5. **Preview** — a brief "preparing your payroll" load, then a **Debit Summary**
   (direct deposits + employee taxes + employer taxes = total debit) and a
   **Payroll changes** table that **compares each line to the last pay run**.
6. **Approve** → the run is finalized and you can mark it **Paid**.

### 4. Employee profile (`/employees/[id]`)
Payrun Summary, and for hourly staff: **Time Tracking** with timecards — including
**potential missed-clockout** flags (red dots) and the unpaid-entries warning.

### 5. Off-cycle wizard (`/payroll/off-cycle`)
The special-run questionnaire: who to pay, gross vs net, pay via check, pay date,
percentage deductions, bonuses, withholding frequency, extra withholding.

## Where the logic lives
| Concern | File |
|---|---|
| Paycheck math + employer taxes + missing-info detection | `src/lib/payroll.ts` |
| Pay-run actions (create / finalize / pay / off-cycle) | `src/app/payroll/actions.ts` |
| Run-payroll wizard (all steps, live recalculation) | `src/components/RunWizard.tsx` |
| Data model | `prisma/schema.prisma` |
| Nav / app catalog | `src/lib/catalog.ts` |

> Tax numbers are simplified but structured like the real thing. Not tax advice.
