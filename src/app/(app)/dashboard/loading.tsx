export default function DashboardLoading() {
  return (
    <div className="mx-auto max-w-6xl space-y-4 animate-pulse">
      <div className="h-7 w-56 rounded bg-[var(--muted)]" />
      <div className="grid gap-4 md:grid-cols-3">
        <div className="h-28 rounded-xl bg-[var(--muted)]" />
        <div className="h-28 rounded-xl bg-[var(--muted)]" />
        <div className="h-28 rounded-xl bg-[var(--muted)]" />
      </div>
      <div className="h-40 rounded-xl bg-[var(--muted)]" />
      <div className="h-40 rounded-xl bg-[var(--muted)]" />
    </div>
  );
}
