export default function AdminLoading() {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="flex items-start justify-between">
        <div className="space-y-2">
          <div className="h-7 w-48 rounded-lg bg-[#E9EAEB]" />
          <div className="h-5 w-32 rounded-lg bg-[#E9EAEB]" />
        </div>
        <div className="h-9 w-32 rounded-lg bg-[#E9EAEB]" />
      </div>
      <div className="overflow-hidden rounded-lg border border-[#E9EAEB] glass ">
        <div className="border-b border-[#E9EAEB] px-6 py-4">
          <div className="h-5 w-40 rounded-md bg-[#E9EAEB]" />
        </div>
        <div className="divide-y divide-[#E9EAEB]">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="flex items-center gap-4 px-6 py-4">
              <div className="h-4 w-48 rounded-md bg-[#E9EAEB]" />
              <div className="h-4 w-24 rounded-md bg-[#E9EAEB]" />
              <div className="ml-auto h-4 w-16 rounded-md bg-[#E9EAEB]" />
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
