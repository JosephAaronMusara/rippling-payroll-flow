import Placeholder, { Tiles } from "@/components/Placeholder";
import { BENEFIT_APPS } from "@/lib/catalog";

export default function BenefitsPage() {
  return (
    <Placeholder
      title="Insurance & Benefits"
      blurb="Medical, dental, vision and supplemental coverage — administered alongside payroll so deductions flow automatically into each run."
    >
      <Tiles items={BENEFIT_APPS} />
    </Placeholder>
  );
}
