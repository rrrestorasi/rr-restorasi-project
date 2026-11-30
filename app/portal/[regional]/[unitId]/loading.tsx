export default function UnitDetailLoading() {
  return (
    <div style={{ minHeight: "100svh", background: "#0C0E12" }} className="animate-pulse">
      {/* Header */}
      <header style={{ borderBottom: "1px solid #22262F", background: "#0C0E12" }}>
        <div
          className="mx-auto flex h-[72px] items-center justify-between"
          style={{ maxWidth: 1280, padding: "0 32px" }}
        >
          <div className="h-9 w-28 rounded-md" style={{ background: "#22262F" }} />
          <div className="h-6 w-36 rounded-md" style={{ background: "#22262F" }} />
          <div className="h-4 w-32 rounded-md" style={{ background: "#22262F" }} />
        </div>
      </header>

      {/* Main */}
      <main
        className="mx-auto flex flex-col gap-8"
        style={{ maxWidth: 1280, padding: "48px 32px 96px" }}
      >
        {/* Page header */}
        <div className="flex flex-col gap-4">
          <div className="h-8 w-72 rounded-md" style={{ background: "#22262F" }} />
          <div className="flex items-center gap-2">
            <div className="h-4 w-20 rounded-md" style={{ background: "#22262F" }} />
            <div className="h-3 w-3 rounded-md" style={{ background: "#22262F" }} />
            <div className="h-4 w-12 rounded-md" style={{ background: "#1A1D23" }} />
          </div>
        </div>

        {/* Unit info card skeleton */}
        <div
          className="rounded-lg border overflow-hidden"
          style={{ background: "#13161B", borderColor: "#22262F" }}
        >
          <div className="flex items-start justify-between gap-4 px-5 pb-2 pt-3">
            <div className="flex flex-col gap-1.5">
              <div className="h-5 w-40 rounded-md" style={{ background: "#22262F" }} />
              <div className="h-4 w-32 rounded-md" style={{ background: "#1A1D23" }} />
            </div>
            <div className="h-6 w-16 rounded-full" style={{ background: "#22262F" }} />
          </div>
          <div
            className="rounded-lg border px-5 py-4 flex flex-col gap-2"
            style={{ background: "#0C0E12", borderColor: "#22262F" }}
          >
            <div className="h-2 w-full rounded-full" style={{ background: "#22262F" }} />
            <div className="h-4 w-32 rounded-md" style={{ background: "#1A1D23" }} />
          </div>
        </div>

        {/* Task list skeleton */}
        <div className="flex flex-col gap-4">
          <div className="h-6 w-40 rounded-md" style={{ background: "#22262F" }} />
          {Array.from({ length: 3 }).map((_, i) => (
            <div
              key={i}
              className="rounded-lg border p-4 flex flex-col gap-3"
              style={{ background: "#13161B", borderColor: "#22262F" }}
            >
              <div className="flex items-center gap-3">
                <div className="h-5 w-5 rounded-full shrink-0" style={{ background: "#22262F" }} />
                <div className="h-4 w-48 rounded-md" style={{ background: "#22262F" }} />
                <div className="ml-auto h-5 w-16 rounded-full" style={{ background: "#22262F" }} />
              </div>
              <div className="h-4 w-full rounded-md" style={{ background: "#1A1D23" }} />
            </div>
          ))}
        </div>
      </main>
    </div>
  )
}
