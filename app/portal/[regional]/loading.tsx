export default function PortalLoading() {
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
        <div className="flex flex-col gap-2">
          <div className="h-8 w-72 rounded-md" style={{ background: "#22262F" }} />
          <div className="h-5 w-40 rounded-md" style={{ background: "#1A1D23" }} />
        </div>

        {/* Grid skeleton */}
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div
              key={i}
              className="rounded-lg border p-5 flex flex-col gap-4"
              style={{ background: "#13161B", borderColor: "#22262F" }}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex flex-col gap-1.5">
                  <div className="h-5 w-32 rounded-md" style={{ background: "#22262F" }} />
                  <div className="h-4 w-24 rounded-md" style={{ background: "#1A1D23" }} />
                </div>
                <div className="h-6 w-16 rounded-full" style={{ background: "#22262F" }} />
              </div>
              <div className="h-2 w-full rounded-full" style={{ background: "#22262F" }} />
              <div className="h-4 w-28 rounded-md" style={{ background: "#1A1D23" }} />
            </div>
          ))}
        </div>
      </main>
    </div>
  )
}
