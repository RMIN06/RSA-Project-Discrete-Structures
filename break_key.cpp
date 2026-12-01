#include "rsa.h"

int main() {
    // B10 gives us this public key and intercepted message.
    unsigned long long n = 1000036000099;
    unsigned long long e = 65537;
    string ciphertext = "0614157364221 0502078796304 0031583460315";

    // Step 1: try divisors until we find a factor of n.
    unsigned long long p = 2;
    while (n % p != 0) {
        p = p + 1;
    }
    unsigned long long q = n / p;

    // Step 2: knowing p and q lets us calculate phi.
    unsigned long long phi = (p - 1) * (q - 1);

    // Step 3: find the private exponent, just as in key generation.
    unsigned long long d = mod_inverse(e, phi);

    // Step 4: use the private exponent to recover the message.
    string message = decrypt_text(ciphertext, n, d);

    cout << "p = " << p << '\n';
    cout << "q = " << q << '\n';
    cout << "Private key: d = " << d << '\n';
    cout << "Decrypted: " << message << '\n';
    return 0;
}
