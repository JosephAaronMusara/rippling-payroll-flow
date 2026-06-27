import { prisma } from "@/lib/db";
import { shortDate } from "@/lib/format";
import { CURRENT_USER, SSO_APPS, COMPANY_APPS } from "@/lib/catalog";
import AppTile from "@/components/AppTile";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const todos = await prisma.todo.findMany({
    where: { done: false },
    orderBy: [{ priority: "asc" }, { dueDate: "asc" }],
  });

  return (
    <div className="mx-auto max-w-5xl px-8 py-8">
      {/* Single Sign-On */}
      <section className="mb-10">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-bold text-ink-700">Single Sign on</h2>
          <input
            placeholder="Search quick sign in"
            className="rounded-md border border-slate-200 bg-white px-3 py-1.5 text-sm placeholder:text-slate-400 focus:outline-none"
          />
        </div>
        <div className="flex gap-3">
          {SSO_APPS.map((a) => (
            <div key={a.name} className="flex w-20 flex-col items-center gap-1.5">
              <div
                className="flex h-12 w-12 items-center justify-center rounded-xl text-lg font-black shadow-sm"
                style={{
                  background: a.color,
                  color: a.glyphColor,
                  border: a.border ? "1px solid #e2e8f0" : undefined,
                }}
              >
                {a.glyph}
              </div>
              <span className="text-center text-[11px] text-ink-500">{a.short}</span>
            </div>
          ))}
        </div>
      </section>

      <h1 className="mb-8 text-3xl font-extrabold tracking-tight">
        Hello, {CURRENT_USER.firstName}
      </h1>

      {/* To-Do list */}
      <section className="mb-10">
        <h2 className="mb-3 font-bold">Your To-Do List</h2>
        <div className="card divide-y divide-slate-100">
          {todos.map((t) => (
            <div key={t.id} className="flex items-center gap-3 px-4 py-3">
              <input type="checkbox" className="h-4 w-4 rounded border-slate-300" />
              <span className="flex-1 text-sm text-ink-900">{t.title}</span>
              <button className="text-xs font-semibold text-brand-600">
                Show More
              </button>
              {t.priority === "IMPORTANT" && (
                <span className="badge bg-rose-100 text-rose-700">IMPORTANT</span>
              )}
              <span className="w-24 text-right text-xs text-ink-500">
                {shortDate(t.dueDate)}
              </span>
            </div>
          ))}
          {todos.length === 0 && (
            <div className="px-4 py-8 text-center text-sm text-ink-500">
              You&apos;re all caught up 🎉
            </div>
          )}
        </div>
      </section>

      {/* Company Apps */}
      <section>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-bold">Company Apps</h2>
          <input
            placeholder="Search company apps"
            className="rounded-md border border-slate-200 bg-white px-3 py-1.5 text-sm placeholder:text-slate-400 focus:outline-none"
          />
        </div>
        <div className="flex flex-wrap gap-x-2 gap-y-6">
          {COMPANY_APPS.map((a) => (
            <AppTile key={a.name} {...a} />
          ))}
        </div>
      </section>
    </div>
  );
}
