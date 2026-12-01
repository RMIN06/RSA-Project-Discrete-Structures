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

## Dynamic website and custom intercepts

The static investigation source is in `website/`. See its README for build and
browser test instructions. Its inputs start empty. Part A examples and B10's
public case are instructor-prescribed data, clearly labeled as such.

The required B10 run remains `./break_key.exe`. To attack a different public key:

```powershell
./break_key.exe --custom
```

Enter n, e and ciphertext on separate lines. For n=143, e=7 and
`138 082 128 030 082 046`, the program recovers p=11, q=13, d=103 and SECRET.
Custom mode uses the same trial division and functions as the required run.
It rejects prime, repeated-prime or invalid public keys and invalid ciphertext.

Verified C++17 builds of all three executables. All assignment assertions pass;
the required B10 output remains the output recorded above. The code directly
includes only iostream, retaining the requested fixed quotient array.

## C++ notation

The code uses `unsigned long long` directly for the project's large nonnegative
integers, rather than a type alias. `long long` holds signed coefficients in the
Euclidean back substitution. The only directly included standard header is
`<iostream>`, and `using namespace std;` lets the code use `cout`, `cin`,
`string` and `getline` without the `std::` prefix. The existing fixed quotient
array is retained.
