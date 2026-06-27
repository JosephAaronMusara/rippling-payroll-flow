import Placeholder, { Tiles } from "@/components/Placeholder";

export default function ITPage() {
  return (
    <Placeholder
      title="IT Management"
      blurb="Provision devices and app access for employees from the same record that drives payroll — one hire, fully set up."
    >
      <Tiles items={["Devices", "Identity / SSO", "App Management", "Inventory", "MDM", "Security"]} />
    </Placeholder>
  );
}
