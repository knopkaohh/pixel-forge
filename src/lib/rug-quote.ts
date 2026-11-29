export const JUTE_PRICE_PER_METER = 30;
export const RUG_MIN_CM = 50;
export const RUG_MAX_CM = 250;
export const OVAL_METER_FACTOR = 1.15;

const JUTE_THICKNESS_MM = 8;

/** Length of an Archimedean spiral from the center, pitch 8 mm. Inner diameter is 0. */
export function spiralJuteMeters(diameterCm: number) {
  const diameterMm = diameterCm * 10;
  const pitch = JUTE_THICKNESS_MM / (2 * Math.PI);
  const theta = (Math.PI * diameterMm) / JUTE_THICKNESS_MM;
  return (pitch / 2) * (theta * Math.sqrt(theta * theta + 1) + Math.asinh(theta)) / 1000;
}

export function rugSizeAllowed(shape: string, size: number, length: number) {
  const widthOk = size >= RUG_MIN_CM && size <= RUG_MAX_CM;
  const lengthOk = shape !== "Овал" || (length >= RUG_MIN_CM && length <= RUG_MAX_CM);
  return widthOk && lengthOk;
}

export function rugQuote(input: { shape: string; size: number; length: number; backing: boolean }) {
  const equivalentCm = input.shape === "Овал" ? (input.size + input.length) / 2 : input.size;
  const rawMeters = spiralJuteMeters(equivalentCm);
  const meters = rawMeters * (input.shape === "Овал" ? OVAL_METER_FACTOR : 1);
  const backingCost = input.backing ? 200 : 0;
  const rawTotal = meters * JUTE_PRICE_PER_METER + backingCost;
  const total = Math.round(rawTotal / 10) * 10;
  return {
    inRange: rugSizeAllowed(input.shape, input.size, input.length),
    equivalentCm,
    meters,
    total,
  };
}
