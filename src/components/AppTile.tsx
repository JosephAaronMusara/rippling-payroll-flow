import Link from "next/link";

export default function AppTile({
  name,
  icon,
  href,
  accent,
}: {
  name: string;
  icon: string;
  href: string;
  accent?: boolean;
}) {
  return (
    <Link href={href} className="group flex w-24 flex-col items-center gap-2">
      <div
        className={`flex h-16 w-16 items-center justify-center rounded-2xl text-2xl shadow-sm transition group-hover:-translate-y-0.5 group-hover:shadow-md ${
          accent
            ? "border-2 border-dashed border-brand-300 bg-brand-50 text-brand-600"
            : "bg-ink-900 text-white"
        }`}
      >
        {icon}
      </div>
      <span className="text-center text-xs font-medium leading-tight text-ink-700">
        {name}
      </span>
    </Link>
  );
}
