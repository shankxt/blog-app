export function FeedSkeleton({ rows = 4 }) {
  return (
    <div aria-busy="true" aria-label="Loading articles" className="divide-y divide-hairline">
      {Array.from({ length: rows }).map((_, idx) => (
        <div key={idx} className="animate-pulse py-6">
          <div className="h-3 w-48 bg-subtle" />
          <div className="mt-3 h-7 w-3/4 bg-subtle" />
          <div className="mt-3 h-4 w-full max-w-[60ch] bg-subtle" />
          <div className="mt-2 h-4 w-2/3 max-w-[45ch] bg-subtle" />
        </div>
      ))}
    </div>
  );
}

export function ArticleSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading article" className="mx-auto max-w-[720px] animate-pulse py-4">
      <div className="h-3 w-44 bg-subtle" />
      <div className="mt-4 h-10 w-5/6 bg-subtle" />
      <div className="mt-2 h-10 w-2/3 bg-subtle" />
      <div className="mt-6 h-64 w-full border border-hairline bg-subtle" />
      <div className="mt-8 space-y-3">
        <div className="h-4 w-full bg-subtle" />
        <div className="h-4 w-full bg-subtle" />
        <div className="h-4 w-4/5 bg-subtle" />
      </div>
    </div>
  );
}

export function TableSkeleton({ rows = 5 }) {
  return (
    <div aria-busy="true" aria-label="Loading records" className="animate-pulse border border-hairline bg-surface">
      <div className="h-10 border-b border-hairline bg-subtle" />
      {Array.from({ length: rows }).map((_, idx) => (
        <div key={idx} className="flex items-center justify-between border-b border-hairline px-4 py-4 last:border-b-0">
          <div className="h-4 w-1/3 bg-subtle" />
          <div className="h-4 w-1/4 bg-subtle" />
          <div className="h-8 w-20 bg-subtle" />
        </div>
      ))}
    </div>
  );
}
