import Icon from "./Icon";
import { CURRENT_USER } from "@/lib/catalog";

export default function TopBar() {
  return (
    <header className="sticky top-0 z-30 flex h-14 items-center gap-4 bg-ink-900 px-4 text-white">
      <div className="relative w-full max-w-md">
        <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
          <Icon name="search" className="h-4 w-4" />
        </span>
        <input
          placeholder="Search for a co-worker"
          className="w-full rounded-md bg-white/95 py-1.5 pl-9 pr-3 text-sm text-ink-900 placeholder:text-slate-400 focus:outline-none"
        />
      </div>

      <div className="ml-auto flex items-center gap-4">
        <button className="flex items-center gap-1 text-xs font-semibold uppercase tracking-wide text-slate-200 hover:text-white">
          <Icon name="help" className="h-4 w-4" />
          Support
        </button>
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-500 text-sm font-bold">
            {CURRENT_USER.firstName[0]}
          </div>
          <div className="leading-tight">
            <div className="text-sm font-semibold">{CURRENT_USER.name}</div>
            <div className="text-[11px] text-slate-300">{CURRENT_USER.role}</div>
          </div>
        </div>
      </div>
    </header>
  );
}
