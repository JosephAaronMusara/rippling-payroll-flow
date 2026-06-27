import Placeholder, { Tiles } from "@/components/Placeholder";

export default function AppShopPage() {
  return (
    <Placeholder
      title="App Shop"
      blurb="Add internal and external apps to your company. Installed apps appear in Company Apps on the home page."
    >
      <Tiles
        items={[
          "Payroll", "Time Off", "Time & Attendance", "Devices", "Workflow Automator",
          "Insurance", "Learning Management", "Data Manager", "Activity Log", "Recruiting",
        ]}
      />
    </Placeholder>
  );
}
