import { prisma } from "@/lib/db";
import { missingCriticalInfo } from "@/lib/payroll";
import PageHeader from "@/components/PageHeader";
import PeopleTable, { PersonRow } from "@/components/PeopleTable";

export const dynamic = "force-dynamic";

export default async function PeopleTab() {
  const employees = await prisma.employee.findMany({ orderBy: { lastName: "asc" } });

  const people: PersonRow[] = employees.map((e) => ({
    id: e.id,
    name: `${e.firstName} ${e.lastName}`,
    title: e.title,
    department: e.department,
    payType: e.payType,
    comp: e.payType === "SALARY" ? e.annualSalary : e.payType === "HOURLY" ? e.hourlyRate : e.flatPay,
    state: e.state,
    missing: missingCriticalInfo(e).length,
  }));

  return (
    <div className="px-8 py-6">
      <PageHeader title="People" subtitle={`${people.length} people on payroll`} />
      <PeopleTable people={people} />
    </div>
  );
}
