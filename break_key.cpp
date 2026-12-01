#include "rsa.h"

uint64 read_integer(const std::string &text) {
    if (text.empty()) throw std::invalid_argument("enter a whole number");
    uint64 value = 0;
    for (char c : text) {
        if (c < '0' || c > '9') throw std::invalid_argument("enter a whole number");
        uint64 digit = c - '0';
        if (value > (9223372036854775807ULL - digit) / 10)
            throw std::invalid_argument("value must be less than 2^63");
        value = value * 10 + digit;
    }
    return value;
}

int main(int argc, char *argv[]) {
    // The assignment explicitly supplies this B10 public key and ciphertext.
    uint64 n = 1000036000099ULL;
    uint64 e = 65537;
    std::string ciphertext = "0614157364221 0502078796304 0031583460315";
    try {
        if (argc > 1) {
            if (argc != 2 || std::string(argv[1]) != "--custom")
                throw std::invalid_argument("usage: break_key [--custom]");
            std::string input;
            std::cout << "Public modulus n: ";
            if (!std::getline(std::cin, input)) return 0;
            n = read_integer(input);
            std::cout << "Public exponent e: ";
            if (!std::getline(std::cin, input)) return 0;
            e = read_integer(input);
            std::cout << "Ciphertext: ";
            if (!std::getline(std::cin, ciphertext)) return 0;
        }
        if (n <= 25 || e <= 1 || e >= n)
            throw std::invalid_argument("require n > 25 and 1 < e < n");
        uint64 p = 2;
        while (p <= n / p && n % p != 0) ++p;
        if (p > n / p) throw std::invalid_argument("n is prime");
        uint64 q = n / p;
        if (p >= 2147483648ULL || q >= 2147483648ULL)
            throw std::invalid_argument("factors must be less than 2^31");
        uint64 verified_n, d;
        generate_keys(p, q, e, verified_n, d);
        std::string recovered = decrypt_text(ciphertext, verified_n, d);
        std::cout << "p = " << p << '\n';
        std::cout << "q = " << q << '\n';
        std::cout << "Private key: d = " << d << '\n';
        std::cout << "Decrypted: " << recovered << '\n';
    } catch (const std::invalid_argument &ex) {
        std::cerr << ex.what() << '\n';
        return 1;
    }
}
