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

## Case Unknown framing and evidence drawer

The supplied drawer image has a sliding front and individually selectable files.
A1-A7 expose the hand-computation evidence. The three key-lab files focus the
prime p, prime q or exponent e input. Only the hovered or focused file lifts.

The footer route is removed. Advance using each scene's action button, or use
the brand link to return to the vault. ResizeObserver fits each photographic rig
to the stage while reserving space for its maximum zoom, receiver movement,
paper feed and input controls. Decorative blood marks do not intercept input.

## Larger scene framing and vault entry

Object frames now fill more of the available stage while accounting for their
animated zoom. The phone frame excludes the photograph's unused left margin.
The opening wheel and door lead into one smooth white exposure transition,
which fades out over the evidence drawer. Reduced motion omits the flash.

Horizontal folder faces remain half visible in overlapping rows. Each file has
a stationary input strip, and only its face rises on hover or keyboard focus.
The supplied blood.png provides the decorative marks.

## Original PNG folders

The interactive folders are clipped directly from evidence-drawer.png. A shell
mask removes their fixed copies, revealing the dark drawer recess when a folder
lifts. Three stationary targets independently move the rear folder, paper layer
and front folder. No synthetic folder faces or visible text overlays are added.

The key lab maps these layers to p, q and e. The evidence scene maps them to
A1-A3, A4-A5 and A6-A7, with previous/next arrows preserving access to every note.
