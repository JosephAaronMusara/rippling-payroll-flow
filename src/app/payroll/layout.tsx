import PayrollTabs from "@/components/PayrollTabs";

export default function PayrollLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <PayrollTabs />
      {children}
    </>
  );
}
