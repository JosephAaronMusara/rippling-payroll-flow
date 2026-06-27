export default function Placeholder({
  title,
  blurb,
  children,
}: {
  title: string;
  blurb: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="px-8 py-6">
      <h1 className="text-2xl font-extrabold tracking-tight">{title}</h1>
      <p className="mt-1 max-w-2xl text-sm text-ink-500">{blurb}</p>
      <div className="mt-6">{children}</div>
    </div>
  );
}

export function Tiles({ items }: { items: string[] }) {
  return (
    <div className="flex flex-wrap gap-x-2 gap-y-6">
      {items.map((name) => (
        <div key={name} className="flex w-24 flex-col items-center gap-2">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-ink-900 text-2xl text-white shadow-sm">
            {name[0]}
          </div>
          <span className="text-center text-xs font-medium leading-tight text-ink-700">
            {name}
          </span>
        </div>
      ))}
    </div>
  );
}
