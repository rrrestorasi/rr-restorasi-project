/**
 * Canonical car brand from the free-text brand + model fields.
 * Staff often type nicknames ("Mercy"), typos ("Mersedez", "Toyotq"), "-" or only a
 * chassis/series code ("W212", "F07"), so: brand names first, then well-known model
 * names, then chassis codes. Unrecognised → the typed brand (Title Case) or "Lainnya".
 * ponytail: hand-kept pattern list; add a line when a new nickname/code shows up.
 */
type Rule = [RegExp, string]

// Checked against "brand model". Sub-brands before parents (Lexus before Toyota, Mini before BMW).
const NAMES: Rule[] = [
  [/\blexus\b/, "Lexus"],
  [/\bmini\b/, "Mini"],
  [/\b(land|range)\s*rover\b/, "Land Rover"],
  [/\bmerc|\bmers|\bmerz|\bbenz\b/, "Mercedes-Benz"],
  [/\bbmw\b/, "BMW"],
  [/\btoyot|\bkijang\b/, "Toyota"],
  [/\bhonda\b/, "Honda"],
  [/\bmits?ubi|\bmistubi/, "Mitsubishi"],
  [/\bnissan\b/, "Nissan"],
  [/\bsuzuki\b/, "Suzuki"],
  [/\bdaihatsu\b/, "Daihatsu"],
  [/\bmazda\b/, "Mazda"],
  [/\bhyundai\b/, "Hyundai"],
  [/\bkia\b/, "Kia"],
  [/\bchevrolet|\bchevy\b/, "Chevrolet"],
  [/\b(vw|volkswagen|volkswagon)\b/, "Volkswagen"],
  [/\bporsche\b/, "Porsche"],
  [/\baudi\b/, "Audi"],
  [/\bvolvo\b/, "Volvo"],
  [/\bjeep\b/, "Jeep"],
  [/\bsubaru\b/, "Subaru"],
  [/\bpeugeot\b/, "Peugeot"],
  [/\bjaguar\b/, "Jaguar"],
  [/\bmaserati\b/, "Maserati"],
  [/\bisuzu|\bizusu\b/, "Isuzu"],
  [/\bwuling\b/, "Wuling"],
  [/\bbyd\b/, "BYD"],
  [/\bdenza\b/, "Denza"],
  [/\bchery\b/, "Chery"],
  [/\bxpeng\b/, "Xpeng"],
  [/\binfiniti\b/, "Infiniti"],
  [/\bford\b/, "Ford"],
  [/\btesla\b/, "Tesla"],
]

// Model names / chassis & series codes, used only when no brand name matched.
const MODELS: Rule[] = [
  // Mercedes: W124/W212 chassis, C200/E 250/GLC200/ML400/S-class…
  [/\bw\s?\d{3}\b|\b(a|b|c|e|s|g|cl|cla|clk|cls|gl|gla|glb|glc|gle|gls|ml|sl|slk|sls)[\s-]?\d{3}\b|\b[a-gs][\s-]?class\b|\bgclass\b|\bamg\b/, "Mercedes-Benz"],
  // BMW: E46/F30/F 07/G20 chassis, 320i/528 i, X1–X7, Z4, 3GT
  [/\b[efg]\s?\d{2}\b|\b[1-8]\d{2}\s?[id]\b|\bx[1-7]\b|\bz[34]\b|\b\dgt\b/, "BMW"],
  [/\balph?ard|\balpard|\bvell?fire|\bfortuner|\binnova|\bzenix|\bcamry|\bharr?ier|\bhilux|\bland\s*cru|\bfj\s*cru|\brush\b|\bavanza|\byaris|\baltis|\braize|\bnav1|\bractis/, "Toyota"],
  [/\bcr-?v\b|\bhr-?v\b|\bbr-?v\b|\bjazz\b|\bbrio\b|\bodyssey|\baccord|\bmobilio|\bcivic|\bferr?io/, "Honda"],
  [/\bpajero|\bxpander/, "Mitsubishi"],
  [/\bx[\s-]?trail|\belgrand|\bserena|\bnavara/, "Nissan"],
  [/\bterios|\btaruna|\bgran\s?max|\bxenia|\bayla/, "Daihatsu"],
  [/\bertiga|\bswift|\bvitara|\bkatana/, "Suzuki"],
  [/\bcx[\s-]?\d{1,2}\b/, "Mazda"],
  [/\bcreta|\bstargazer|\bpalisade|\bsanta\s?fe/, "Hyundai"],
  [/\bcayenn?e|\bmacan/, "Porsche"],
]

const EMPTY = /^[\s\-–.]*$/

export function carBrand(brand: string, model = ""): string {
  const text = `${brand} ${model}`.toLowerCase().replace(/\s+/g, " ")
  for (const [re, name] of NAMES) if (re.test(text)) return name
  for (const [re, name] of MODELS) if (re.test(text)) return name
  const b = brand.trim().replace(/\s+/g, " ")
  return EMPTY.test(b) ? "Lainnya" : b.replace(/\b\w/g, (c) => c.toUpperCase())
}

/** Split a free-text vehicle ("Toyota Avanza", "Alphard 2020") into brand + model for the unit form. */
export function splitVehicle(vehicle: string): { brand: string; model: string } {
  const v = vehicle.trim().replace(/\s+/g, " ")
  const [first = "", ...rest] = v.split(" ")
  const brand = carBrand(first, rest.join(" "))
  if (brand === "Lainnya") return { brand: "", model: v }
  // First word names the brand (Toyota, Mercy, BMW) → model is the rest; else it's a model name (Alphard) → keep it whole.
  return brand.toLowerCase().startsWith(first.toLowerCase().slice(0, 3))
    ? { brand, model: rest.join(" ") }
    : { brand, model: v }
}
