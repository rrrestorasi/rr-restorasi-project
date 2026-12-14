/** Rupiah tanpa spasi: 1500000 → "Rp1.500.000", -5000 → "-Rp5.000". */
export const rupiah = (n: number) => (n < 0 ? "-" : "") + "Rp" + Math.abs(n).toLocaleString("id-ID")
