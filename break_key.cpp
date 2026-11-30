#include "rsa.h"

#include <iostream>

int main() {
    const uint64 n = 1000036000099ULL;
    const uint64 e = 65537;
    const std::string ciphertext = "0614157364221 0502078796304 0031583460315";

    uint64 p = 2;
    while (n % p != 0) {
        ++p;
    }
    uint64 q = n / p;
    uint64 phi = (p - 1) * (q - 1);
    uint64 d = mod_inverse(e, phi);

    std::cout << "p = " << p << '\n';
    std::cout << "q = " << q << '\n';
    std::cout << "Private key: d = " << d << '\n';
    std::cout << "Decrypted: " << decrypt_text(ciphertext, n, d) << '\n';
}
