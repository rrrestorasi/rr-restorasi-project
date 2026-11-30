/**
 * Faint RR logo over a printable document page (vector, so it stays sharp at any size).
 * - Default: absolute, one per on-screen page card (hidden when printing).
 * - `print`: fixed, rendered once — browsers repeat fixed elements on every printed page.
 * Sits above the white card at low opacity, so it shows on screen and on paper alike.
 */
export function DocWatermark({ src = "/logo-mark.svg", print }: { src?: string; print?: boolean }) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none inset-0 z-10 items-center justify-center overflow-hidden ${
        print ? "fixed hidden print:flex" : "absolute flex print:hidden"
      }`}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={src} alt="" className="w-[55%] max-w-[420px] opacity-[0.05]" style={{ filter: "grayscale(1)" }} />
    </div>
  )
}
