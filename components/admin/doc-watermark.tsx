/**
 * Faint RR logo over a printable document page.
 * - Default: absolute, one per on-screen page card (hidden when printing).
 * - `print`: fixed, rendered once — browsers repeat fixed elements on every printed page.
 * Sits above the white card at low opacity, so it shows on screen and on paper alike.
 */
export function DocWatermark({ src = "/logo.png", print }: { src?: string; print?: boolean }) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none inset-0 z-10 items-center justify-center overflow-hidden ${
        print ? "fixed hidden print:flex" : "absolute flex print:hidden"
      }`}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={src} alt="" className="w-[70%] max-w-[520px] rotate-[-20deg] opacity-[0.06]" style={{ filter: "grayscale(1)" }} />
    </div>
  )
}
