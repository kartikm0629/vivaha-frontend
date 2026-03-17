export default function DashboardLoading() {
  return (
    <div className="p-4 md:p-6 max-w-5xl mx-auto">
      {/* Page header skeleton */}
      <div className="flex items-start justify-between mb-6">
        <div>
          <div className="skeleton h-7 w-36 rounded-lg mb-2" />
          <div className="skeleton h-4 w-52 rounded" />
        </div>
        <div className="skeleton h-9 w-28 rounded-xl" />
      </div>

      {/* Stat cards skeleton */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-5">
        {[...Array(4)].map((_, i) => (
          <div
            key={i}
            className="rounded-2xl border border-[var(--border)] bg-[var(--bg-card)] p-4"
            style={{ animationDelay: `${i * 60}ms` }}
          >
            <div className="skeleton h-3 w-16 rounded mb-3" />
            <div className="skeleton h-6 w-24 rounded" />
          </div>
        ))}
      </div>

      {/* Main content skeleton */}
      <div className="rounded-2xl border border-[var(--border)] bg-[var(--bg-card)] overflow-hidden">
        {[...Array(5)].map((_, i) => (
          <div
            key={i}
            className="flex items-center gap-4 px-4 py-3.5 border-b border-[var(--border)] last:border-0"
            style={{ animationDelay: `${i * 40}ms` }}
          >
            <div className="skeleton h-4 w-32 rounded" />
            <div className="skeleton h-4 w-24 rounded" />
            <div className="skeleton h-4 w-20 rounded ml-auto" />
          </div>
        ))}
      </div>
    </div>
  )
}
