// Park–Miller generator: repeatable decoration and celebrations, no external assets.
export function createRandom(seed = 1) {
  let value = (Math.abs(seed) % 2147483646) + 1;
  return () => { value = value * 16807 % 2147483647; return (value - 1) / 2147483646; };
}
