export default function TVLoading() {
  return (
    <div
      className="flex min-h-screen items-center justify-center animate-pulse"
      style={{ background: "#0A0D11" }}
    >
      <div className="flex flex-col items-center gap-4">
        <div className="h-8 w-64 rounded-md" style={{ background: "#1A1D23" }} />
        <div className="h-4 w-32 rounded-md" style={{ background: "#1A1D23" }} />
      </div>
    </div>
  )
}
