# Investigation Locker - RSA investigation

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
2. The camera pushes almost inside the original drawer photograph before revealing
   all seven Part A files in a spaced archive. Hover or focus lifts only that file;
   selecting it opens the corresponding computation. In the key lab, three files
   open the p, q and e inputs.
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

## Vault asset repair

The stationary rim uses a smooth circular mask. The wheel mask extracts the
original hub and six spokes with a common centre at (277,277) in the 554-square
source. Only the wheel rotates before the door swings on its right hinge.

`dist/photos/vault-wheel-backing.png` is a centre-only backing patch made with
the built-in image tool. The original photograph supplies the visible wheel,
door and rim. The generated patch is feathered into the small area behind the
wheel so the stationary copy does not show through during rotation.

Image-edit prompt used:

> Use case: precise-object-edit. Edit target: the supplied square vault photograph. Make an inpainting source for a web animation. Keep the original photo's EXACT square composition, scale, viewpoint, every rim, bolt, hinge, locking bar, and entire outer boundary at exactly the same positions. Change ONLY the small central wheel assembly around center (50%,50%) in a radius of 18% of image width: REMOVE the central round wheel hub and its SIX short radial spoke handles extending to roughly x=35%-65%, y=34%-66%. Behind it reconstruct a continuous realistic brushed silver circular steel mounting plate and its fixed mechanical surroundings. No wheel hub, spokes or new handles in this central area. Do NOT remove the large long horizontal locking bar extending to right hinge, vertical locking rods or other locking mechanisms outside the small central wheel area. Original gray background and silver material identical. No text. Output one square photograph with exact unchanged framing. Only the central patch will be used; its edges must blend with the original silver material.

## Horror interactions and drawer camera

The landing title reads Investigation Locker in self-hosted Nosifer, using ivory and parchment tones with irregular ink flicker,
displaced text echoes and slow blood drips. Nine placements use the supplied
blood texture. Buttons reveal blood-stained metal on hover; every enabled button
uses a native magnifying-glass cursor. Clicks briefly reveal a pooled blood mark
and play a locally synthesized four-burst sinister laugh. The existing Sound
control mutes both effects and ambience, including when the tab is hidden.

The drawer camera animates the intact PNG, then hands off to a bounded interior
view. Each file uses a clipped surface from that same PNG. All seven Part A
files appear together in a grid, with separate hit areas and independent hover
and keyboard-focus lifts. The key lab uses three clearly spaced p/q/e files.
The hidden cabinet control and entering archive cannot receive keyboard input.
No duplicated cabinet fragments or small overlapping folder hit areas remain.

Reduced motion disables title flicker, drip movement and long camera moves;
click marks fade without a flicker. No external audio service is required.

Browser verification covered a custom p=11, q=13, e=7 round trip for Secret;
all seven file targets; magnifier cursor styles; desktop 1440x900 and mobile
390x844 and 360x560 layouts; archive/file/paper bounds and absence of page scroll.
The browser reported no JavaScript errors. Automated RSA tests also pass.

The Nosifer font is bundled in `dist/fonts/` with its SIL Open Font License.
Source: https://github.com/google/fonts/tree/main/ofl/nosifer

## Spoken transmission and real typewriter paper

The final phone action speaks the actual recovered message through the browser's
Web Speech API, preferring a local English device voice. It preserves decoded
padding, lowers ambience while speaking and stops on mute, editing, navigation
or a hidden tab. Written results remain available if speech is unsupported.
No prerecorded message, external TTS service or new runtime library is used.

The typewriter's ink is transparent and aligned to the exposed photographed sheet.
It is nested inside the same machine transform as the photograph, so typing,
zoom and carriage vibration move them together. Output scrolls within that
physical paper area; the separate floating rectangle and vertical lift are gone.
Encoding, encryption, recovery and stamps retain their calculated results.

Verified in Chrome with the custom n=143, e=7 SECRET intercept: speech entered
its playing state and completed normally. The STOP round trip with p=43, q=59,
e=13 produced 2081 2182 and recovered STOP on the real paper. Desktop and mobile
390x844 checks kept the ink inside the photographic sheet. All nine automated
RSA and speech lifecycle checks pass.
