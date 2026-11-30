#include "rsa.h"

uint64 mul_mod(uint64 a, uint64 b, uint64 m) {
    if (m == 0) {
        throw std::invalid_argument("zero modulus");
    }

    a %= m;
    b %= m;
    uint64 result = 0;
    while (b > 0) {
        if (b % 2 == 1) {
            result = (result + a) % m;
        }
        a = (a + a) % m;
        b /= 2;
    }
    return result;
}

uint64 mod_exp(uint64 b, uint64 n, uint64 m) {
    if (m == 0) {
        throw std::invalid_argument("zero modulus");
    }

    uint64 x = 1 % m;
    uint64 power = b % m;
    while (n > 0) {
        if (n % 2 == 1) {
            x = mul_mod(x, power, m);
        }
        power = mul_mod(power, power, m);
        n /= 2;
    }
    return x;
}

uint64 gcd(uint64 a, uint64 b) {
    while (b != 0) {
        uint64 remainder = a % b;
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

uint64 mod_inverse(uint64 a, uint64 m) {
    if (m == 0) {
        throw std::invalid_argument("zero modulus");
    }

    long long modulus = static_cast<long long>(m);
    long long s;
    long long t;
    if (extended_gcd(static_cast<long long>(a % m), modulus, s, t) != 1) {
        throw std::invalid_argument("no inverse");
    }

    long long remainder = s % modulus;
    if (remainder < 0) {
        remainder += modulus;
    }
    return static_cast<uint64>(remainder);
}

bool is_prime(uint64 n) {
    if (n < 2) {
        return false;
    }
    for (uint64 d = 2; d <= n / d; ++d) {
        if (n % d == 0) {
            return false;
        }
    }
    return true;
}

void generate_keys(uint64 p, uint64 q, uint64 e, uint64 &n, uint64 &d) {
    if (!is_prime(p) || !is_prime(q)) {
        throw std::invalid_argument("p and q must be prime");
    }
    if (p == q) {
        throw std::invalid_argument("p and q must be distinct");
    }

    uint64 phi = (p - 1) * (q - 1);
    if (e <= 1 || e >= phi || gcd(e, phi) != 1) {
        throw std::invalid_argument("invalid exponent");
    }
    d = mod_inverse(e, phi);
    n = p * q;
}

uint64 encrypt(uint64 M, uint64 n, uint64 e) {
    if (M >= n) {
        throw std::invalid_argument("plaintext block out of range");
    }
    return mod_exp(M, e, n);
}

uint64 decrypt(uint64 C, uint64 n, uint64 d) {
    if (C >= n) {
        throw std::invalid_argument("ciphertext block out of range");
    }
    return mod_exp(C, d, n);
}

int block_size(uint64 n) {
    if (n <= 25) {
        throw std::invalid_argument("modulus too small for text");
    }

    int k = 1;
    uint64 z = 25;
    while (k < 9) {
        z = z * 100 + 25;
        if (z >= n) {
            break;
        }
        ++k;
    }
    return k;
}

std::string encrypt_text(const std::string &text, uint64 n, uint64 e) {
    int k = block_size(n);
    std::string cleaned;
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

    std::string ciphertext;
    const auto width = std::to_string(n).length();
    for (std::string::size_type i = 0; i < cleaned.size(); i += k) {
        uint64 M = 0;
        for (int j = 0; j < k; ++j) {
            M = M * 100 + (cleaned[i + j] - 'A');
        }
        std::string block = std::to_string(encrypt(M, n, e));
        if (i != 0) {
            ciphertext += ' ';
        }
        ciphertext.append(width - block.length(), '0');
        ciphertext += block;
    }
    return ciphertext;
}

std::string decrypt_text(const std::string &blocks, uint64 n, uint64 d) {
    int k = block_size(n);
    std::string plaintext;
    uint64 num = 0;
    bool has_digits = false;
    for (std::string::size_type i = 0; i <= blocks.size(); ++i) {
        if (i == blocks.size() || blocks[i] == ' ') {
            if (has_digits) {
                uint64 M = decrypt(num, n, d);
                std::string block(k, 'A');
                for (int j = k; j > 0; --j) {
                    uint64 letter = M % 100;
                    if (letter > 25) {
                        throw std::invalid_argument("invalid decoded letter");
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
                throw std::invalid_argument("invalid ciphertext digit");
            }
            uint64 digit = character - '0';
            if (num > (n - 1 - digit) / 10) {
                throw std::invalid_argument("ciphertext block out of range");
            }
            num = num * 10 + digit;
            has_digits = true;
        }
    }
    return plaintext;
}
