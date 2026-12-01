# RSA investigation website

Static photographic walkthrough with interactive RSA key generation, encoding,
encryption, decryption and a toy intercept case. All computation runs locally
in the browser. This is an educational small-prime demonstration.

## Run locally

From this folder:

```
npm ci
npm run build
python -m http.server 4173 --directory dist
```

Open http://localhost:4173. The built `dist` folder can be hosted by any static
web server. GSAP and Motion are bundled into `dist/case.js`.

## Interaction

Initiate investigation turns the photographed vault wheel, swings the door and
moves into the evidence archive. Enter two primes and a public exponent in the
key lab. Click the typewriter to enter a message or ciphertext. Typed characters
light up the corresponding photographed keys and feed a live paper transcript.
Encoding, encryption and recovery finish with an evidence stamp.

Example: p = 43, q = 59, e = 13 gives n = 2537 and d = 937.
HELP encodes as 704 1115, encrypts as 0981 0461, and recovers as HELP.

The original C++ implementation remains in the repository root. The website
uses JavaScript BigInt for the same modular arithmetic and block encoding.

Photography credits are available within the site. The vault photograph was
supplied by the project owner. The typewriter is a photographic cutout with
animated overlays rather than mechanically articulated video footage.

## Telephone states

| Action | Photograph animation | RSA evidence |
| --- | --- | --- |
| Arrive | Receiver rings on its cradle | Intercepted n, e and ciphertext |
| Answer | Receiver lifts and the body tilts | p = 1000003, q = 1000033 |
| Find d | Camera zooms into the dial, then dials public exponent 65537 | d = e inverse modulo phi = 983264276609 |
| Decrypt | Receiver moves into listening position and the signal pulses | NUMBERTHEORYISFUNX, including padding X |

Animations lock the next action until their result is ready. Navigation cancels
pending animation work. Reduced motion shows each result immediately. The header,
scene and route occupy a single viewport with no document scrolling.
