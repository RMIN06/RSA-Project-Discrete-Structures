#include "rsa.h"

#define CHECK(condition)                                                     \
    do {                                                                     \
        if (!(condition)) {                                                  \
            std::cerr << "Check failed at line " << __LINE__ << ": "          \
                      << #condition << '\n';                                 \
            return 1;                                                        \
        }                                                                    \
    } while (false)

int main() {
    CHECK(mul_mod(7, 8, 5) == 1);
    CHECK(mul_mod(0, 99, 7) == 0);
    CHECK(mul_mod(123456789012ULL, 987654321098ULL, 1000036000099ULL) ==
           813538246183ULL);

    CHECK(mod_exp(3, 644, 645) == 36);
    CHECK(mod_exp(1819, 13, 2537) == 2081);
    CHECK(mod_exp(5, 0, 7) == 1);
    CHECK(mod_exp(2, 1000000000ULL, 1000000007ULL) == 140625001ULL);

    CHECK(gcd(252, 198) == 18);
    CHECK(gcd(13, 2436) == 1);
    CHECK(gcd(17, 0) == 17);

    long long s;
    long long t;
    long long g = extended_gcd(252, 198, s, t);
    CHECK(g == 18 && s == 4 && t == -5);
    g = extended_gcd(4620, 101, s, t);
    CHECK(g == 1 && s == -35 && t == 1601);

    CHECK(mod_inverse(3, 7) == 5);
    CHECK(mod_inverse(101, 4620) == 1601);
    CHECK(mod_inverse(13, 2436) == 937);
    bool threw = false;
    try {
        mod_inverse(2, 6);
    } catch (const std::invalid_argument &) {
        threw = true;
    }
    CHECK(threw);

    CHECK(is_prime(2) && is_prime(2539) && is_prime(1000003));
    CHECK(!is_prime(0) && !is_prime(1) && !is_prime(2537) && !is_prime(561));

    uint64 n;
    uint64 d;
    generate_keys(43, 59, 13, n, d);
    CHECK(n == 2537 && d == 937);

    threw = false;
    try {
        generate_keys(42, 59, 13, n, d);
    } catch (const std::invalid_argument &) {
        threw = true;
    }
    CHECK(threw);

    threw = false;
    try {
        generate_keys(43, 43, 13, n, d);
    } catch (const std::invalid_argument &) {
        threw = true;
    }
    CHECK(threw);

    threw = false;
    try {
        generate_keys(43, 59, 2, n, d);
    } catch (const std::invalid_argument &) {
        threw = true;
    }
    CHECK(threw);

    CHECK(encrypt(1819, 2537, 13) == 2081);
    CHECK(encrypt(1415, 2537, 13) == 2182);
    CHECK(decrypt(981, 2537, 937) == 704);
    CHECK(decrypt(461, 2537, 937) == 1115);

    CHECK(encrypt_text("STOP", 2537, 13) == "2081 2182");
    CHECK(encrypt_text("Stop!", 2537, 13) == "2081 2182");
    CHECK(encrypt_text("abc", 2537, 13) == "0001 0027");
    CHECK(decrypt_text("0981 0461", 2537, 937) == "HELP");
    CHECK(decrypt_text(encrypt_text("DISCRETE", 2537, 13), 2537, 937) ==
           "DISCRETE");

    std::cout << "All tests passed.\n";
}
