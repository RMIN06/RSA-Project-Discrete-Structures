# CASE UNKNOWN - RSA investigation

Static website for the Discrete Structures RSA project. Computations run locally
in JavaScript; the submitted C++17 implementation is in the repository root.

## Run

```
npm ci
npm test
npm run build
python -m http.server 4173 --directory dist
```

Open http://localhost:4173. Publish `dist` on a static web host.

## Demonstrate

1. Open the vault. Its white exposure transition enters the evidence archive.
2. The drawer zooms in before revealing the three folders clipped from the
   supplied PNG. Hover or focus one folder to lift only that original layer.
   The folders group assigned Part A work; arrows access all seven questions.
3. Enter your own distinct primes p, q and exponent e. Inputs start empty.
4. Enter a message on the typewriter. Its paper shows the cleaned groups,
   numeric blocks and calculated padding. Encode, encrypt, then recover it.
5. Load an intercept by entering n, e and ciphertext. Alternatively explicitly
   choose your newly encrypted message or the labeled instructor B10 case.
6. The phone answers while trial division recovers factors, dials the entered e
   while its inverse is computed, then reveals the actual decrypted text.

For example, entering p=11, q=13, e=7 and Secret gives n=143, d=103 and
ciphertext `138 082 128 030 082 046`. Both decryption and an intercept attack
recover SECRET. These are documentation examples, not prefilled app values.

## Data and methods

Key generation, block size, padding, encryption, decryption, factor recovery,
private exponent and the case summary follow the entered data. Edits clear
related results. Factor search yields between batches and is cancelled on
navigation. No factors or recovered messages are stored in the assignment case.

Part A's numbers, test vectors and the B10 public key/ciphertext are prescribed
by the assignment, rather than placeholders. Part A is labeled as assigned
computations. B10 is loaded only by explicit selection. Methods follow Rosen
4.1-4.4 and 4.6: repeated doubling, repeated squaring, Euclid with backward
substitution, modular inverses and trial division. No crypto library is used.

## Presentation

The stage fits one viewport and reserves animation clearance. The footer route
is removed. Inputs remain native keyboard-accessible controls. Reduced motion
removes the flash and long movement. Audio starts after a user gesture, fades
when muted or hidden, and uses low drones, breathing air and distant radio tones.

The original drawer, phone, locker and blood assets were supplied by the owner.
Photography credits remain in the site. GSAP and Motion animate the interface.

## Verification

`npm test` covers several keys and messages, padding, independent modular-product
checks, a custom intercept, the prescribed B10 attack, malformed inputs, prime
and repeated-prime moduli, and cancellation. Browser checks cover the complete
custom-key round trip and phone recovery, input editing and compact form layout.
