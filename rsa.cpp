#include "rsa.h"

unsigned long long mul_mod(unsigned long long a, unsigned long long b, unsigned long long m) {
    if (m == 0) {
        throw invalid_argument("zero modulus");
    }

    a %= m;
    b %= m;
    unsigned long long result = 0;
    while (b > 0) {
        if (b % 2 == 1) {
            result = (result + a) % m;
        }
        a = (a + a) % m;
        b /= 2;
    }
    return result;
}

unsigned long long mod_exp(unsigned long long b, unsigned long long n, unsigned long long m) {
    if (m == 0) {
        throw invalid_argument("zero modulus");
    }

    unsigned long long x = 1 % m;
    unsigned long long power = b % m;
    while (n > 0) {
        if (n % 2 == 1) {
            x = mul_mod(x, power, m);
        }
        power = mul_mod(power, power, m);
        n /= 2;
    }
    return x;
}

unsigned long long gcd(unsigned long long a, unsigned long long b) {
    while (b != 0) {
        unsigned long long remainder = a % b;
        a = b;
        b = remainder;
    }
    return a;
}

long long extended_gcd(long long a, long long b, long long &s, long long &t) {
    // Consecutive Fibonacci numbers give the worst case. F(94) exceeds 64 bits.
    long long quotients[96];
    int count = 0;
    while (b != 0) {
        quotients[count++] = a / b;
        long long remainder = a % b;
        a = b;
        b = remainder;
    }

    // Start with gcd = 1 * a + 0 * b, then undo the divisions.
    s = 1;
    t = 0;
    while (count > 0) {
        long long quotient = quotients[--count];
        long long previous_t = t;
        t = s - quotient * t;
        s = previous_t;
    }
    return a;
}

unsigned long long mod_inverse(unsigned long long a, unsigned long long m) {
    if (m == 0) {
        throw invalid_argument("zero modulus");
    }

    long long modulus = static_cast<long long>(m);
    long long s;
    long long t;
    if (extended_gcd(static_cast<long long>(a % m), modulus, s, t) != 1) {
        throw invalid_argument("no inverse");
    }

    long long remainder = s % modulus;
    if (remainder < 0) {
        remainder += modulus;
    }
    return static_cast<unsigned long long>(remainder);
}

bool is_prime(unsigned long long n) {
    if (n < 2) {
        return false;
    }
    for (unsigned long long d = 2; d <= n / d; ++d) {
        if (n % d == 0) {
            return false;
        }
    }
    return true;
}

void generate_keys(unsigned long long p, unsigned long long q, unsigned long long e, unsigned long long &n, unsigned long long &d) {
    if (!is_prime(p) || !is_prime(q)) {
        throw invalid_argument("p and q must be prime");
    }
    if (p == q) {
        throw invalid_argument("p and q must be distinct");
    }

    unsigned long long phi = (p - 1) * (q - 1);
    if (e <= 1 || e >= phi || gcd(e, phi) != 1) {
        throw invalid_argument("invalid exponent");
    }
    d = mod_inverse(e, phi);
    n = p * q;
}

unsigned long long encrypt(unsigned long long M, unsigned long long n, unsigned long long e) {
    if (M >= n) {
        throw invalid_argument("plaintext block out of range");
    }
    return mod_exp(M, e, n);
}

unsigned long long decrypt(unsigned long long C, unsigned long long n, unsigned long long d) {
    if (C >= n) {
        throw invalid_argument("ciphertext block out of range");
    }
    return mod_exp(C, d, n);
}

int block_size(unsigned long long n) {
    if (n <= 25) {
        throw invalid_argument("modulus too small for text");
    }

    int k = 1;
    unsigned long long z = 25;
    while (k < 9) {
        z = z * 100 + 25;
        if (z >= n) {
            break;
        }
        ++k;
    }
    return k;
}

string encrypt_text(const string &text, unsigned long long n, unsigned long long e) {
    int k = block_size(n);
    string cleaned;
    for (char character : text) {
        if (character >= 'A' && character <= 'Z') {
            cleaned += character;
        } else if (character >= 'a' && character <= 'z') {
            cleaned += static_cast<char>('A' + (character - 'a'));
        }
    }
    while (cleaned.size() % k != 0) {
        cleaned += 'X';
    }

    string ciphertext;
    const auto width = to_string(n).length();
    for (string::size_type i = 0; i < cleaned.size(); i += k) {
        unsigned long long M = 0;
        for (int j = 0; j < k; ++j) {
            M = M * 100 + (cleaned[i + j] - 'A');
        }
        string block = to_string(encrypt(M, n, e));
        if (i != 0) {
            ciphertext += ' ';
        }
        ciphertext.append(width - block.length(), '0');
        ciphertext += block;
    }
    return ciphertext;
}

string decrypt_text(const string &blocks, unsigned long long n, unsigned long long d) {
    int k = block_size(n);
    string plaintext;
    unsigned long long num = 0;
    bool has_digits = false;
    for (string::size_type i = 0; i <= blocks.size(); ++i) {
        if (i == blocks.size() || blocks[i] == ' ') {
            if (has_digits) {
                unsigned long long M = decrypt(num, n, d);
                string block(k, 'A');
                for (int j = k; j > 0; --j) {
                    unsigned long long letter = M % 100;
                    if (letter > 25) {
                        throw invalid_argument("invalid decoded letter");
                    }
                    block[j - 1] = static_cast<char>('A' + letter);
                    M /= 100;
                }
                plaintext += block;
                num = 0;
                has_digits = false;
            }
        } else {
            char character = blocks[i];
            if (character < '0' || character > '9') {
                throw invalid_argument("invalid ciphertext digit");
            }
            unsigned long long digit = character - '0';
            if (num > (n - 1 - digit) / 10) {
                throw invalid_argument("ciphertext block out of range");
            }
            num = num * 10 + digit;
            has_digits = true;
        }
    }
    return plaintext;
}
