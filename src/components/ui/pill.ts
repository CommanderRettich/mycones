/** Pill button style from the design board: active black, inactive white with grey border. */
export function pillClass(active: boolean): string {
  return `rounded-full border-2 px-[18px] py-3 text-[15px] font-semibold transition-colors ${
    active ? "border-ink bg-ink text-white" : "border-[#ddd] bg-white text-ink hover:border-[#999]"
  }`;
}
