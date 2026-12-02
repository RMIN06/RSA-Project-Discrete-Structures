<div align="center">

<a href="https://locker-pearl.vercel.app/">
  <img src="docs/images/vault-cover.jpg" width="1280" alt="Investigation Locker — the deployed vault page with Nosifer horror lettering, dripping ivory text and blood-spattered surroundings">
</a>

**Discrete Structures · Course Final Project**

A sealed vault. A paper trail. An intercepted message.<br>
The evidence is encrypted. The way through is number theory.

**CASE STATUS: CLOSED — FULL MARKS IN PROJECT EVALUATION**

[Enter the live investigation](https://locker-pearl.vercel.app/) · [Inspect the C++](rsa.cpp) · [Read the handwritten computations](output/pdf/RSA%20Part%20A%20-%20Worked%20Hand%20Computations.pdf)

</div>

---

## The case

Investigation Locker turns our Discrete Structures final project into a cryptographic investigation. We worked through RSA by hand, implemented its arithmetic in C++17, and built a static website where the same ideas unfold through a vault, evidence files, a typewriter and a rotary telephone.

The site follows a bloody, mysterious investigation theme: dark metal, parchment, scattered blood marks, flickering horror lettering and sound from the room around you. The objects are photographs brought into the scene through layered animation. You enter the primes, choose the exponent and write the message; the calculations follow your inputs.

## Follow the evidence

| Scene | Your next move |
| --- | --- |
| **01 · The vault** | Initiate the investigation. Watch the wheel turn, the door open and the camera enter through a white exposure transition. |
| **02 · The drawer** | Move into the archive. Inspect seven separate evidence files covering the handwritten Part A computations. Only the file under inspection lifts. |
| **03 · The key lab** | Open the `p`, `q` and `e` files. Supply distinct primes and a valid exponent to generate the public and private keys. |
| **04 · The typewriter** | Write a message. Watch its letter groups, numeric encoding and ciphertext appear on the actual paper in the photograph. |
| **05 · The recovery** | Decrypt the ciphertext and recover the message on the same paper. |
| **06 · The telephone** | Load a public key and intercepted ciphertext. Find the factors, dial for the private exponent and hear the recovered transmission spoken aloud. |
| **07 · The debrief** | Review the results of your investigation, then reopen the case if you want another run. |

<table>
  <tr>
    <td align="center"><img src="website/dist/photos/evidence-vault.jpg" width="200" alt="The photographed vault"><br><strong>THE LOCK</strong></td>
    <td align="center"><img src="website/dist/photos/typewriter-cutout.png" width="340" alt="The photographed typewriter and its paper"><br><strong>THE TRANSCRIPT</strong></td>
    <td align="center"><img src="website/dist/photos/evidence-phone.jpg" width="250" alt="The photographed rotary telephone"><br><strong>THE INTERCEPT</strong></td>
  </tr>
</table>

The title uses the dripping **Nosifer** font in ivory and parchment tones. Blood-stained controls, magnifying-glass cursors, click splatters and a synthesized sinister laugh carry the theme through the interactions. The Sound control mutes the room and effects; reduced-motion settings remove flicker and long camera moves.

## What is inside the locker?

**Part A — the handwritten evidence.** Modular arithmetic, repeated squaring, Euclid and Bézout coefficients, inverses, the Chinese Remainder Theorem, Fermat's theorem and RSA computations. The worked solution PDF is included in [`output/pdf/`](output/pdf/).

**Part B — the C++ implementation.** The arithmetic is implemented step by step: repeated doubling for modular multiplication, repeated squaring for powers, Euclid for the gcd, division followed by backward substitution for Bézout coefficients, modular inverses, trial-division primality checks, key generation, text encoding, encryption and decryption. The final program also recovers the factors and message for the public case supplied in B10.

**The website — the investigation.** A static JavaScript walkthrough with browser-side RSA calculations, photographic 3D interactions, GSAP and Motion animation, atmospheric audio and a spoken final transmission. It runs separately from the C++ programs; the browser performs its own calculations using `BigInt`.

Methods follow the project brief and Kenneth H. Rosen, *Discrete Mathematics and Its Applications*, 7th edition, sections 4.1–4.4 and 4.6.

## The mathematics behind the lock

Choose distinct primes `p` and `q`, then calculate:

```text
n   = p × q
phi = (p − 1) × (q − 1)

Choose e with 1 < e < phi and gcd(e, phi) = 1.
Find d so that e × d ≡ 1 (mod phi).

Public key:  (n, e)
Private key: d

Encrypt: C = M^e mod n
Decrypt: M = C^d mod n
```

Letters become two-digit numbers: `A = 00` through `Z = 25`. The program selects a safe block size, removes nonletters, converts lowercase letters to uppercase and pads the last group with `X` when needed. The decoder keeps that padding, as required by the assignment.

### One message through the system

Enter `43 59 13` for `p q e` and `Stop!` as the message:

```text
Cleaned message    STOP
Public key         n = 2537, e = 13
Private exponent   d = 937
Letter groups      ST | OP
Plaintext numbers  1819 | 1415
Ciphertext         2081 2182
Recovered message  STOP
```

For the phone investigation, the browser accepts your own public modulus, exponent and ciphertext. You can also explicitly load your newly encrypted message or the instructor's B10 case. The Part A evidence and B10 ciphertext are assigned question data; recovered keys and messages are calculated.

## Open the case

### Run the C++ programs

You need a C++17-capable GCC compiler. From the repository root, run these commands in PowerShell:

```powershell
# Check the assignment's expected answers.
g++ -std=c++17 -O2 rsa.cpp test_rsa.cpp -o test_rsa.exe
.\test_rsa.exe

# Enter your own primes, exponent and message.
g++ -std=c++17 -O2 rsa.cpp demo.cpp -o demo.exe
.\demo.exe

# Solve the public-key interception supplied in B10.
g++ -std=c++17 -O2 rsa.cpp break_key.cpp -o break_key.exe
.\break_key.exe
```

On Linux or macOS, omit `.exe` from the output names and run them with `./test_rsa`, `./demo` and `./break_key`.

The C++ source directly includes only `<iostream>` and uses `using namespace std;`. It uses ordinary indexed loops and a fixed quotient array, without vectors, crypto libraries or command-line flags. `unsigned long long` holds the large positive RSA values; `long long` also allows the negative coefficients used in back substitution.

### Enter the website

**[Open Investigation Locker — locker-pearl.vercel.app](https://locker-pearl.vercel.app/)**

The live investigation is deployed on Vercel. Open the vault and follow the case
in your browser. Turn on sound before listening to the final phone transmission;
speech uses a voice available in your browser or device.

To rebuild the static website from source, use Node.js with npm:

```powershell
cd website
npm ci
npm test
npm run build
```

For static hosting, publish **`website/dist/`**. It contains the page, compiled script, styles, photographs and locally hosted font. More presentation and implementation details are in the [website README](website/README.md).

## The intercepted case: B10

`break_key.cpp` starts with the public key and ciphertext supplied in the assignment. Trial division recovers the factors; the program then calculates the private exponent and decrypts the message.

```text
p = 1000003
q = 1000033
Private key: d = 983264276609
Decrypted: NUMBERTHEORYISFUNX
```

The final `X` is retained padding. These small, factorable keys make the mathematics visible for the course demonstration; this implementation is educational RSA, unsuitable for protecting real secrets.

## Evidence index

| File | What to inspect |
| --- | --- |
| [`rsa.h`](rsa.h) | Function declarations, with comments explaining inputs and outputs. |
| [`rsa.cpp`](rsa.cpp) | The B0–B8 arithmetic, key generation and text operations. |
| [`demo.cpp`](demo.cpp) | The interactive C++ encryption and decryption demonstration. Start here when reading the code. |
| [`break_key.cpp`](break_key.cpp) | The four steps of the supplied B10 interception. |
| [`test_rsa.cpp`](test_rsa.cpp) | Checks against the assignment's expected answers. |
| [`output/pdf/`](output/pdf/) | Worked Part A hand computations. |
| [`website/src/`](website/src/) | Browser RSA logic, scene animation, sound and phone speech. |
| [`website/tests/`](website/tests/) | RSA results, custom intercepts, invalid inputs, cancellation and speech lifecycle checks. |
| [`website/dist/`](website/dist/) | The static website ready to serve or deploy. |
| [`docs/images/vault-cover.jpg`](docs/images/vault-cover.jpg) | The README title cover, captured from the deployed vault page. |

## Case team

**Muhammad Ibrahim** and **Muhammad Hassaan Sajid**

Built as our **Discrete Structures course final project**. Awarded **full marks in the project evaluation**.

The locker, drawer, phone and blood assets were supplied for the project. Additional photography credits remain in the website. The bundled Nosifer font includes its [SIL Open Font License](website/dist/fonts/OFL-Nosifer.txt).

---

<div align="center">

**THE VAULT IS OPEN. THE MESSAGE IS RECOVERED. THE CASE IS CLOSED.**

</div>
