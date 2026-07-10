export function CardSkeleton({ count = 1 }) {
  return (
    <>
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="bg-white dark:bg-gray-800 rounded-2xl overflow-hidden border border-gray-100 dark:border-gray-700">
          <div className="aspect-[4/3] skeleton" />
          <div className="p-4 space-y-3">
            <div className="h-4 skeleton w-3/4" />
            <div className="h-3 skeleton w-1/2" />
            <div className="h-3 skeleton w-full" />
            <div className="h-3 skeleton w-2/3" />
            <div className="flex items-center justify-between pt-2">
              <div className="h-5 skeleton w-20" />
              <div className="h-8 skeleton w-16 rounded-xl" />
            </div>
          </div>
        </div>
      ))}
    </>
  )
}

export function TableSkeleton({ rows = 5, cols = 5 }) {
  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 overflow-hidden">
      <div className="p-4 border-b border-gray-100 dark:border-gray-700">
        <div className="flex gap-4">
          {Array.from({ length: cols }).map((_, i) => (
            <div key={i} className="h-4 skeleton flex-1" />
          ))}
        </div>
      </div>
      {Array.from({ length: rows }).map((_, r) => (
        <div key={r} className="p-4 border-b border-gray-100 dark:border-gray-700 last:border-0">
          <div className="flex gap-4">
            {Array.from({ length: cols }).map((_, c) => (
              <div key={c} className="h-3 skeleton flex-1" />
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}

export function ListSkeleton({ count = 4 }) {
  return (
    <div className="space-y-3">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="flex items-center gap-4 p-4 bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700">
          <div className="w-14 h-14 rounded-xl skeleton shrink-0" />
          <div className="flex-1 space-y-2">
            <div className="h-4 skeleton w-1/3" />
            <div className="h-3 skeleton w-1/2" />
          </div>
          <div className="h-4 skeleton w-16" />
        </div>
      ))}
    </div>
  )
}

export function TextSkeleton({ lines = 3 }) {
  return (
    <div className="space-y-2">
      {Array.from({ length: lines }).map((_, i) => (
        <div key={i} className={`h-3 skeleton ${i === lines - 1 ? 'w-2/3' : 'w-full'}`} />
      ))}
    </div>
  )
}

export default function LoadingSkeleton({ className = '', count = 1 }) {
  if (!className) {
    return (
      <>
        {Array.from({ length: count }).map((_, i) => (
          <div key={i} className="bg-white dark:bg-gray-800 rounded-2xl overflow-hidden border border-gray-100 dark:border-gray-700">
            <div className="aspect-[4/3] skeleton" />
            <div className="p-4 space-y-3">
              <div className="h-4 skeleton w-3/4" />
              <div className="h-3 skeleton w-1/2" />
              <div className="h-3 skeleton w-full" />
              <div className="h-3 skeleton w-2/3" />
            </div>
          </div>
        ))}
      </>
    )
  }
  return (
    <>
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className={`${className} skeleton`} />
      ))}
    </>
  )
}

export function StatsCardSkeleton({ count = 4 }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="p-4 bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700">
          <div className="w-10 h-10 rounded-xl skeleton mb-3" />
          <div className="h-4 skeleton w-1/2 mb-2" />
          <div className="h-8 skeleton w-1/3" />
        </div>
      ))}
    </div>
  )
}
