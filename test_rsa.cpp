#include "rsa.h"

int failed_tests = 0;

// Each test asks whether a calculated answer equals the expected answer.
void check(bool correct, string test_name) {
    if (correct == false) {
        cout << test_name << " failed.\n";
        failed_tests = failed_tests + 1;
    }
}

int main() {
    check(mul_mod(7, 8, 5) == 1, "Test 1");
    check(mul_mod(0, 99, 7) == 0, "Test 2");
    check(mul_mod(123456789012, 987654321098, 1000036000099) ==
           813538246183, "Test 3");

    check(mod_exp(3, 644, 645) == 36, "Test 4");
    check(mod_exp(1819, 13, 2537) == 2081, "Test 5");
    check(mod_exp(5, 0, 7) == 1, "Test 6");
    check(mod_exp(2, 1000000000, 1000000007) == 140625001, "Test 7");

    check(gcd(252, 198) == 18, "Test 8");
    check(gcd(13, 2436) == 1, "Test 9");
    check(gcd(17, 0) == 17, "Test 10");

    long long s;
    long long t;
    long long g = extended_gcd(252, 198, s, t);
    check(g == 18 && s == 4 && t == -5, "Test 11");
    g = extended_gcd(4620, 101, s, t);
    check(g == 1 && s == -35 && t == 1601, "Test 12");

    check(mod_inverse(3, 7) == 5, "Test 13");
    check(mod_inverse(101, 4620) == 1601, "Test 14");
    check(mod_inverse(13, 2436) == 937, "Test 15");
    bool threw = false;
    try {
        mod_inverse(2, 6);
    } catch (const invalid_argument &) {
        threw = true;
    }
    check(threw, "Test 16");

    check(is_prime(2) && is_prime(2539) && is_prime(1000003), "Test 17");
    check(!is_prime(0) && !is_prime(1) && !is_prime(2537) && !is_prime(561), "Test 18");

    unsigned long long n;
    unsigned long long d;
    generate_keys(43, 59, 13, n, d);
    check(n == 2537 && d == 937, "Test 19");

    threw = false;
    try {
        generate_keys(42, 59, 13, n, d);
    } catch (const invalid_argument &) {
        threw = true;
    }
    check(threw, "Test 20");

    threw = false;
    try {
        generate_keys(43, 43, 13, n, d);
    } catch (const invalid_argument &) {
        threw = true;
    }
    check(threw, "Test 21");

    threw = false;
    try {
        generate_keys(43, 59, 2, n, d);
    } catch (const invalid_argument &) {
        threw = true;
    }
    check(threw, "Test 22");

    check(encrypt(1819, 2537, 13) == 2081, "Test 23");
    check(encrypt(1415, 2537, 13) == 2182, "Test 24");
    check(decrypt(981, 2537, 937) == 704, "Test 25");
    check(decrypt(461, 2537, 937) == 1115, "Test 26");

    check(encrypt_text("STOP", 2537, 13) == "2081 2182", "Test 27");
    check(encrypt_text("Stop!", 2537, 13) == "2081 2182", "Test 28");
    check(encrypt_text("abc", 2537, 13) == "0001 0027", "Test 29");
    check(decrypt_text("0981 0461", 2537, 937) == "HELP", "Test 30");
    check(decrypt_text(encrypt_text("DISCRETE", 2537, 13), 2537, 937) ==
           "DISCRETE", "Test 31");

    // A decrypted number must fit the chosen letter block size.
    threw = false;
    try {
        unsigned long long ciphertext = encrypt(100, 143, 7);
        decrypt_text(to_string(ciphertext), 143, 103);
    } catch (const invalid_argument &) {
        threw = true;
    }
    check(threw, "Reject a number too large for one letter");

    if (failed_tests > 0) {
        cout << failed_tests << " tests failed.\n";
        return 1;
    }
    cout << "All tests passed.\n";
    return 0;
}
