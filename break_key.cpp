#include "rsa.h"

unsigned long long read_integer(const string &text) {
    if (text.empty()) throw invalid_argument("enter a whole number");
    unsigned long long value = 0;
    for (char c : text) {
        if (c < '0' || c > '9') throw invalid_argument("enter a whole number");
        unsigned long long digit = c - '0';
        if (value > (9223372036854775807ULL - digit) / 10)
            throw invalid_argument("value must be less than 2^63");
        value = value * 10 + digit;
    }
    return value;
}

int main(int argc, char *argv[]) {
    // The assignment explicitly supplies this B10 public key and ciphertext.
    unsigned long long n = 1000036000099ULL;
    unsigned long long e = 65537;
    string ciphertext = "0614157364221 0502078796304 0031583460315";
    try {
        if (argc > 1) {
            if (argc != 2 || string(argv[1]) != "--custom")
                throw invalid_argument("usage: break_key [--custom]");
            string input;
            cout << "Public modulus n: ";
            if (!getline(cin, input)) return 0;
            n = read_integer(input);
            cout << "Public exponent e: ";
            if (!getline(cin, input)) return 0;
            e = read_integer(input);
            cout << "Ciphertext: ";
            if (!getline(cin, ciphertext)) return 0;
        }
        if (n <= 25 || e <= 1 || e >= n)
            throw invalid_argument("require n > 25 and 1 < e < n");
        unsigned long long p = 2;
        while (p <= n / p && n % p != 0) ++p;
        if (p > n / p) throw invalid_argument("n is prime");
        unsigned long long q = n / p;
        if (p >= 2147483648ULL || q >= 2147483648ULL)
            throw invalid_argument("factors must be less than 2^31");
        unsigned long long verified_n, d;
        generate_keys(p, q, e, verified_n, d);
        string recovered = decrypt_text(ciphertext, verified_n, d);
        cout << "p = " << p << '\n';
        cout << "q = " << q << '\n';
        cout << "Private key: d = " << d << '\n';
        cout << "Decrypted: " << recovered << '\n';
    } catch (const invalid_argument &ex) {
        cerr << ex.what() << '\n';
        return 1;
    }
}
