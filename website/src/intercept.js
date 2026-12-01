import { buildKey } from "./rsa.js";

export function parseIntercept({n,e,ciphertext}) {
  if(!/^\d{1,19}$/.test(n.trim()) || !/^\d{1,19}$/.test(e.trim())) throw new Error("Enter n and e as whole numbers.");
  n=BigInt(n);e=BigInt(e);
  if(n<=25n || n>=9223372036854775808n) throw new Error("n must exceed 25 and be smaller than 2⁶³.");
  if(e<=1n || e>=n) throw new Error("e must satisfy 1 < e < n.");
  ciphertext=ciphertext.trim();
  if(!/^\d+(?:\s+\d+)*$/.test(ciphertext)) throw new Error("Enter numeric ciphertext blocks separated by spaces.");
  if(ciphertext.split(/\s+/).some(block=>block.length>19||BigInt(block)>=n)) throw new Error("Each ciphertext block must be smaller than n.");
  return {n,e,ciphertext};
}

// Rosen trial division, yielded in batches so navigation can cancel a long search.
export async function recoverFactors(n,signal,onProgress=()=>{}) {
  let tested=0;
  for(let p=2n;p<=n/p;p++) {
    if(signal?.aborted) throw new DOMException("Search cancelled", "AbortError");
    if(n%p===0n) {
      const q=n/p;
      if(p===q) throw new Error("RSA needs two different primes.");
      if(p>=2147483648n||q>=2147483648n) throw new Error("Recovered primes must be smaller than 2³¹, as in the project.");
      // generate_keys checks that both recovered factors really are prime.
      buildKey({p,q,e:findCoprimeExponent(p,q)});
      return [p,q];
    }
    if(++tested%10000===0) {onProgress(p);await new Promise(resolve=>setTimeout(resolve,0));}
  }
  throw new Error("n is prime; enter a product of two distinct primes.");
}

function findCoprimeExponent(p,q) {
  const phi=(p-1n)*(q-1n);
  for(let e=3n;e<phi;e+=2n) {
    let a=e,b=phi;
    while(b!==0n) [a,b]=[b,a%b];
    if(a===1n) return e;
  }
  throw new Error("These factors do not form a valid RSA key.");
}
