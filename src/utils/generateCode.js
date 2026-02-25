export function generateCode(existingCodes = []) {
  const usedCodes = new Set(existingCodes);
  let attempts = 0;

  while (attempts < 5000) {
    const code = String(Math.floor(10000 + Math.random() * 90000));
    if (!usedCodes.has(code)) {
      return code;
    }
    attempts += 1;
  }

  throw new Error("Unable to generate a unique class code");
}
