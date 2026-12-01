# RSA Project

Part A was done and submitted to teacher and was done by hand. Part B implements the same
operations in C++17: modular arithmetic, the Euclidean algorithm, modular
inverses, and RSA encryption and decryption.

## How RSA works

Choose distinct primes `p` and `q`. Compute `n = p * q` and
`phi = (p - 1) * (q - 1)`. The public exponent `e` must be coprime with
`phi`. The extended Euclidean algorithm finds the private exponent `d`,
the inverse of `e` modulo `phi`.

The program cleans the message, groups its letters into blocks, and encodes
each letter as two digits from `00` for A through `25` for Z. It pads the
last block with X when needed. It encrypts each number `M` as
`C = M^e mod n` and decrypts with `M = C^d mod n`. Repeated squaring
keeps powers small, and repeated doubling keeps intermediate products
within the assignment's 64-bit limits.

## Build and run

In the project directory, run these in PowerShell on Windows with C++17 GCC.

```powershell
g++ -std=c++17 -O2 rsa.cpp test_rsa.cpp -o test_rsa.exe
.\test_rsa.exe

g++ -std=c++17 -O2 rsa.cpp demo.cpp -o demo.exe
.\demo.exe

g++ -std=c++17 -O2 rsa.cpp break_key.cpp -o break_key.exe
.\break_key.exe
```

On Linux or macOS, omit `.exe` from the output names and use `./test_rsa`,
`./demo`, and `./break_key` to run them.

## Demonstration

1. Run `test_rsa`. It runs the assertions in the brief and prints
   `All tests passed.`
2. Run `demo`. Enter `42 59 13` first to show that a composite value is
   rejected. Then enter `43 59 13` and the message `Stop!`. The demo shows
   the public key `(2537, 13)`, private exponent `937`, plaintext blocks
   `1819 1415`, ciphertext `2081 2182`, and recovered message `STOP`.
3. Run `break_key`. Explain that trial division finds the factors of the
   assignment's small modulus. The factors give `phi`, which lets the
   program calculate `d` and decrypt the supplied ciphertext.

## Toy-key output

```text
p = 1000003
q = 1000033
Private key: d = 983264276609
Decrypted: NUMBERTHEORYISFUNX
```

The final X is padding retained by the decoder as required in Part B.

Methods follow the project brief and Kenneth H. Rosen, *Discrete Mathematics
and Its Applications*, 7th ed., sections 4.1–4.4 and 4.6.

## Website

The static investigation website is in `website/`. See its README for build and
browser test instructions. The website is unchanged by the C++ simplification.

`demo.exe` accepts your own primes, exponent and message. `break_key.exe` solves
only the public key and ciphertext supplied in B10 of the assignment; these
numbers are part of the question. Run it directly without command-line options.

## Beginner reading order

1. Start with `demo.cpp`: input, key generation, message, encryption, decryption.
2. Read `encrypt` and `decrypt` in `rsa.cpp`: each calls `mod_exp`.
3. Read `gcd`, `is_prime` and `generate_keys` to understand key creation.
4. Read `mul_mod` and `mod_exp`: repeated doubling and repeated squaring.
5. Read `extended_gcd` and `mod_inverse`: divisions and back substitution.
6. Read `encrypt_text` and `decrypt_text`: letters to numbers and back again.
7. Read `break_key.cpp`: the four steps of the supplied B10 problem.

The B0-B8 comments in `rsa.cpp` match the assignment sections.
`test_rsa.cpp` checks calculated answers against the assignment's expected answers.
Its `check` function prints the test name if an answer is wrong.

## C++ notation

The code uses `unsigned long long` directly for the project's large nonnegative
integers, rather than a type alias. `long long` holds signed coefficients in the
Euclidean back substitution. The only directly included standard header is
`<iostream>`, and `using namespace std;` lets the code use `cout`, `cin`,
`string` and `getline` without the `std::` prefix. The existing fixed quotient
array is retained.

Useful notation while reading:

- `%` means remainder: `17 % 5` is `2`.
- `==` compares two values; `=` stores a value.
- `bool` stores `true` or `false`.
- `string` stores text, and `text[i]` reads its letter at position `i`, starting at 0.
- `text.length()` gives the number of characters; `to_string(number)` makes text.
- `&n` and `&d` in a function's parameter list let it fill the caller's variables.
- `const string &text` lets a function read existing text without changing it.
- `throw invalid_argument(...)` reports invalid input. `try`/`catch` lets the demo
  display that explanation and ask again. `error.what()` reads the explanation.

`unsigned long long` holds large nonnegative whole numbers. An ordinary `int`
cannot hold the modulus `1000036000099` required by B10. `long long` also allows
negative values, which are needed for the Euclidean coefficients `s` and `t`.
These types and the required algorithms stay, but the implementation uses
ordinary indexed loops, named intermediate values and explicit steps.
