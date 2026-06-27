/*
  Warnings:

  - Added the required column `approveBy` to the `PayRun` table without a default value. This is not possible if the table is not empty.

*/
-- CreateTable
CREATE TABLE "Timecard" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "employeeId" TEXT NOT NULL,
    "date" DATETIME NOT NULL,
    "clockIn" TEXT NOT NULL,
    "clockOut" TEXT,
    "regularMin" INTEGER NOT NULL DEFAULT 0,
    "overtimeMin" INTEGER NOT NULL DEFAULT 0,
    "status" TEXT NOT NULL DEFAULT 'PENDING',
    "missedClockout" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Timecard_employeeId_fkey" FOREIGN KEY ("employeeId") REFERENCES "Employee" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Todo" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "title" TEXT NOT NULL,
    "priority" TEXT NOT NULL DEFAULT 'NORMAL',
    "dueDate" DATETIME NOT NULL,
    "done" BOOLEAN NOT NULL DEFAULT false,
    "employeeId" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Todo_employeeId_fkey" FOREIGN KEY ("employeeId") REFERENCES "Employee" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_Employee" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "firstName" TEXT NOT NULL,
    "lastName" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "department" TEXT NOT NULL,
    "workLocation" TEXT NOT NULL DEFAULT 'San Francisco',
    "managerName" TEXT,
    "payType" TEXT NOT NULL DEFAULT 'SALARY',
    "annualSalary" INTEGER NOT NULL DEFAULT 0,
    "hourlyRate" REAL NOT NULL DEFAULT 0,
    "flatPay" REAL NOT NULL DEFAULT 0,
    "state" TEXT NOT NULL DEFAULT 'CA',
    "retirementPct" REAL NOT NULL DEFAULT 0.05,
    "lifeInsuranceImputed" REAL NOT NULL DEFAULT 0,
    "longTermDisability" REAL NOT NULL DEFAULT 0,
    "shortTermDisability" REAL NOT NULL DEFAULT 0,
    "reimbursements" REAL NOT NULL DEFAULT 0,
    "bankAccount" TEXT,
    "ssn" TEXT,
    "homeLocation" TEXT,
    "federalWithholding" TEXT,
    "stateWithholding" TEXT,
    "status" TEXT NOT NULL DEFAULT 'ACTIVE',
    "hireDate" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);
INSERT INTO "new_Employee" ("annualSalary", "createdAt", "department", "email", "firstName", "hireDate", "hourlyRate", "id", "lastName", "payType", "retirementPct", "state", "status", "title") SELECT "annualSalary", "createdAt", "department", "email", "firstName", "hireDate", "hourlyRate", "id", "lastName", "payType", "retirementPct", "state", "status", "title" FROM "Employee";
DROP TABLE "Employee";
ALTER TABLE "new_Employee" RENAME TO "Employee";
CREATE UNIQUE INDEX "Employee_email_key" ON "Employee"("email");
CREATE TABLE "new_PayRun" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "label" TEXT NOT NULL,
    "scheduleType" TEXT NOT NULL DEFAULT 'Semi-monthly',
    "periodStart" DATETIME NOT NULL,
    "periodEnd" DATETIME NOT NULL,
    "payDate" DATETIME NOT NULL,
    "approveBy" DATETIME NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'DRAFT',
    "isOffCycle" BOOLEAN NOT NULL DEFAULT false,
    "autoApprove" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "approvedAt" DATETIME,
    "paidAt" DATETIME
);
INSERT INTO "new_PayRun" ("approvedAt", "createdAt", "id", "label", "paidAt", "payDate", "periodEnd", "periodStart", "status") SELECT "approvedAt", "createdAt", "id", "label", "paidAt", "payDate", "periodEnd", "periodStart", "status" FROM "PayRun";
DROP TABLE "PayRun";
ALTER TABLE "new_PayRun" RENAME TO "PayRun";
CREATE TABLE "new_PayStub" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "payRunId" TEXT NOT NULL,
    "employeeId" TEXT NOT NULL,
    "included" BOOLEAN NOT NULL DEFAULT true,
    "basePay" REAL NOT NULL DEFAULT 0,
    "overtimePay" REAL NOT NULL DEFAULT 0,
    "doubleOtPay" REAL NOT NULL DEFAULT 0,
    "additionalPay" REAL NOT NULL DEFAULT 0,
    "reimbursements" REAL NOT NULL DEFAULT 0,
    "hoursWorked" REAL NOT NULL DEFAULT 0,
    "overtimeHours" REAL NOT NULL DEFAULT 0,
    "grossPay" REAL NOT NULL DEFAULT 0,
    "federalTax" REAL NOT NULL DEFAULT 0,
    "stateTax" REAL NOT NULL DEFAULT 0,
    "socialSecurity" REAL NOT NULL DEFAULT 0,
    "medicare" REAL NOT NULL DEFAULT 0,
    "retirement401k" REAL NOT NULL DEFAULT 0,
    "employerSocialSecurity" REAL NOT NULL DEFAULT 0,
    "employerMedicare" REAL NOT NULL DEFAULT 0,
    "employerFuta" REAL NOT NULL DEFAULT 0,
    "employerSuta" REAL NOT NULL DEFAULT 0,
    "netPay" REAL NOT NULL DEFAULT 0,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "PayStub_payRunId_fkey" FOREIGN KEY ("payRunId") REFERENCES "PayRun" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "PayStub_employeeId_fkey" FOREIGN KEY ("employeeId") REFERENCES "Employee" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);
INSERT INTO "new_PayStub" ("createdAt", "employeeId", "federalTax", "grossPay", "hoursWorked", "id", "medicare", "netPay", "payRunId", "retirement401k", "socialSecurity", "stateTax") SELECT "createdAt", "employeeId", "federalTax", "grossPay", "hoursWorked", "id", "medicare", "netPay", "payRunId", "retirement401k", "socialSecurity", "stateTax" FROM "PayStub";
DROP TABLE "PayStub";
ALTER TABLE "new_PayStub" RENAME TO "PayStub";
CREATE UNIQUE INDEX "PayStub_payRunId_employeeId_key" ON "PayStub"("payRunId", "employeeId");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
