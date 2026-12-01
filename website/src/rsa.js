export const assignmentIntercept = {
  n: 1000036000099n,
  e: 65537n,
  ciphertext: "0614157364221 0502078796304 0031583460315"
};

export function multiplyMod(a, b, modulus) {
  if(modulus<=0n) throw new Error("Modulus must be positive.");
  a %= modulus;
  b %= modulus;
  let result = 0n;
  for (; b > 0n; b /= 2n) {
    if (b % 2n === 1n) result = (result + a) % modulus;
    a = (a + a) % modulus;
  }
  return result;
}

export function powerMod(base, exponent, modulus) {
  if(modulus<=0n || exponent<0n || base<0n) throw new Error("Use a nonnegative base and exponent with a positive modulus.");
  let x = 1n % modulus;
  let power = base % modulus;
  for (; exponent > 0n; exponent /= 2n) {
    if (exponent % 2n === 1n) x = multiplyMod(x, power, modulus);
    power = multiplyMod(power, power, modulus);
  }
  return x;
}

export function inverse(a, m) {
  if(a<0n || m<=1n) throw new Error("Use a nonnegative value and modulus greater than one.");
  const modulus = m;
  const quotients = [];
  while (m !== 0n) {
    quotients.push(a / m);
    [a, m] = [m, a % m];
  }
  if (a !== 1n) throw new Error("e must be coprime to φ.");
  let s = 1n;
  let t = 0n;
  for (let i = quotients.length - 1; i >= 0; i--) {
    [s, t] = [t, s - quotients[i] * t];
  }
  return (s % modulus + modulus) % modulus;
}

function isPrime(n) {
  if (n < 2n) return false;
  for (let divisor = 2n; divisor <= n / divisor; divisor++) {
    if (n % divisor === 0n) return false;
  }
  return true;
}

export function buildKey({ p, q, e }) {
  if (p >= 2147483648n || q >= 2147483648n) throw new Error("p and q must be smaller than 2³¹.");
  if (!isPrime(p)) throw new Error("p must be prime.");
  if (!isPrime(q)) throw new Error("q must be prime.");
  if (p === q) throw new Error("p and q must be different.");
  const phi = (p - 1n) * (q - 1n);
  if (e <= 1n || e >= phi) throw new Error("e must satisfy 1 < e < φ.");
  return { p, q, e, phi, n: p * q, d: inverse(e, phi) };
}

export function blockSize(n) {
  if (n <= 25n) throw new Error("n must exceed 25 to encode text.");
  let width = 0;
  for (let max = 25n; max < n; max = max * 100n + 25n) width++;
  return width;
}

export function encode(message, key) {
  const k = blockSize(key.n);
  const cleaned = message.replace(/[^A-Za-z]/g, "").toUpperCase();
  if (!cleaned) throw new Error("Enter at least one letter.");
  const padded = cleaned.padEnd(Math.ceil(cleaned.length / k) * k, "X");
  const groups = [];
  const values = [];
  for (let i = 0; i < padded.length; i += k) {
    const part = padded.slice(i, i + k);
    let value = 0n;
    for (const letter of part) value = value * 100n + BigInt(letter.charCodeAt(0) - 65);
    groups.push(part);
    values.push(value);
  }
  return { cleaned, groups, values, padding:padded.length-cleaned.length };
}

export function encrypt(values, { e, n }) {
  if(values.some(value=>value<0n||value>=n)) throw new Error("Each plaintext block must be nonnegative and smaller than n.");
  return values.map(value => String(powerMod(value, e, n)).padStart(String(n).length, "0")).join(" ");
}

export function decrypt(ciphertext, { n, d }) {
  const input = ciphertext.trim();
  if (!/^\d+(?:\s+\d+)*$/.test(input)) throw new Error("Enter ciphertext as numeric blocks separated by spaces.");
  const k = blockSize(n);
  const blocks = [];
  const groups = [];
  for (const digits of input.split(/\s+/)) {
    const block = BigInt(digits);
    if (block >= n) throw new Error("Each ciphertext block must be smaller than " + n + ".");
    let value = powerMod(block, d, n);
    blocks.push(value);
    let letters = "";
    for (let i = 0; i < k; i++) {
      const letter = Number(value % 100n);
      if (letter > 25) throw new Error("These blocks did not decode as letters with this key.");
      letters = String.fromCharCode(65 + letter) + letters;
      value /= 100n;
    }
    if (value !== 0n) throw new Error("A decoded block exceeds the key’s block size.");
    groups.push(letters);
  }
  return { blocks, groups, message: groups.join("") };
}
