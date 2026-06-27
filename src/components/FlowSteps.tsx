// Visual stepper showing where a pay run is in its lifecycle.
const STEPS = [
  { key: "DRAFT", label: "Draft" },
  { key: "PENDING_APPROVAL", label: "Review" },
  { key: "APPROVED", label: "Approve" },
  { key: "PAID", label: "Pay" },
];

export default function FlowSteps({ status }: { status: string }) {
  // DRAFT and FAILED both sit at the very start of the lifecycle.
  const normalized = status === "FAILED" ? "DRAFT" : status;
  const currentIndex = STEPS.findIndex((s) => s.key === normalized);

  return (
    <div className="flex items-center">
      {STEPS.map((step, i) => {
        const done = i < currentIndex;
        const active = i === currentIndex;
        return (
          <div key={step.key} className="flex items-center">
            <div className="flex flex-col items-center">
              <div
                className={`flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold ${
                  done
                    ? "bg-emerald-500 text-white"
                    : active
                    ? "bg-brand-500 text-white"
                    : "bg-slate-200 text-slate-500"
                }`}
              >
                {done ? "✓" : i + 1}
              </div>
              <span
                className={`mt-1 text-xs font-semibold ${
                  active ? "text-brand-700" : "text-ink-500"
                }`}
              >
                {step.label}
              </span>
            </div>
            {i < STEPS.length - 1 && (
              <div
                className={`mx-2 mb-5 h-0.5 w-12 ${
                  i < currentIndex ? "bg-emerald-500" : "bg-slate-200"
                }`}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}
