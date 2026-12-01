#include "rsa.h"

// B0: repeated doubling. We avoid multiplying two huge numbers directly.
unsigned long long mul_mod(unsigned long long a, unsigned long long b,
                           unsigned long long m) {
    if (m == 0) {
        throw invalid_argument("The modulus cannot be zero.");
    }

    a = a % m;
    b = b % m;
    unsigned long long answer = 0;

    while (b > 0) {
        if (b % 2 == 1) {
            answer = (answer + a) % m;
        }
        a = (a + a) % m;
        b = b / 2;
    }
    return answer;
}

// B1: repeated squaring, using B0 for each multiplication.
unsigned long long mod_exp(unsigned long long b, unsigned long long n,
                           unsigned long long m) {
    if (m == 0) {
        throw invalid_argument("The modulus cannot be zero.");
    }

    unsigned long long answer = 1 % m;
    unsigned long long power = b % m;

    while (n > 0) {
        if (n % 2 == 1) {
            answer = mul_mod(answer, power, m);
        }
        power = mul_mod(power, power, m);
        n = n / 2;
    }
    return answer;
}

// B2: keep replacing the pair with the divisor and remainder.
unsigned long long gcd(unsigned long long a, unsigned long long b) {
    while (b != 0) {
        unsigned long long remainder = a % b;
        a = b;
        b = remainder;
    }
    return a;
}

// B3: save the divisions, then undo them in reverse order.
long long extended_gcd(long long a, long long b, long long &s, long long &t) {
    // 96 places are enough for the project's 64-bit numbers.
    long long quotients[96];
    int count = 0;

    while (b != 0) {
        quotients[count] = a / b;
        count = count + 1;

        long long remainder = a % b;
        a = b;
        b = remainder;
    }
    // a now contains the gcd.
    s = 1;
    t = 0;

    while (count > 0) {
        count = count - 1;
        long long quotient = quotients[count];
        long long new_s = t;
        long long new_t = s - quotient * t;
        s = new_s;
        t = new_t;
    }
    return a;
}

// B4: a*s + m*t = 1 means that s is an inverse of a modulo m.
unsigned long long mod_inverse(unsigned long long a, unsigned long long m) {
    if (m == 0) {
        throw invalid_argument("The modulus cannot be zero.");
    }

    // Use signed numbers here because the inverse coefficient can be negative.
    // The project guarantees that m is smaller than 2^63.
    long long signed_a = a % m;
    long long signed_m = m;
    long long s;
    long long t;
    long long common_divisor = extended_gcd(signed_a, signed_m, s, t);

    if (common_divisor != 1) {
        throw invalid_argument("No modular inverse exists.");
    }
    long long answer = s % signed_m;
    if (answer < 0) {
        answer = answer + signed_m;
    }
    return answer;
}

// B5: look for a divisor starting from 2.
bool is_prime(unsigned long long n) {
    if (n < 2) {
        return false;
    }

    unsigned long long divisor = 2;
    // divisor <= n/divisor is the safe way to write divisor*divisor <= n.
    while (divisor <= n / divisor) {
        if (n % divisor == 0) {
            return false;
        }
        divisor = divisor + 1;
    }
    return true;
}

// B6: check the inputs, then calculate the two keys.
void generate_keys(unsigned long long p, unsigned long long q, unsigned long long e,
                   unsigned long long &n, unsigned long long &d) {
    if (is_prime(p) == false) {
        throw invalid_argument("p must be prime.");
    }
    if (is_prime(q) == false) {
        throw invalid_argument("q must be prime.");
    }
    if (p == q) {
        throw invalid_argument("p and q must be different.");
    }

    unsigned long long phi = (p - 1) * (q - 1);
    if (e <= 1) {
        throw invalid_argument("e must be greater than 1.");
    }
    if (e >= phi) {
        throw invalid_argument("e must be smaller than phi.");
    }
    if (gcd(e, phi) != 1) {
        throw invalid_argument("e and phi must be coprime.");
    }

    n = p * q;
    d = mod_inverse(e, phi);
}

// B7: C = M^e mod n.
unsigned long long encrypt(unsigned long long M, unsigned long long n,
                           unsigned long long e) {
    if (M >= n) {
        throw invalid_argument("The message number must be smaller than n.");
    }
    return mod_exp(M, e, n);
}

// B7: M = C^d mod n.
unsigned long long decrypt(unsigned long long C, unsigned long long n,
                           unsigned long long d) {
    if (C >= n) {
        throw invalid_argument("The ciphertext number must be smaller than n.");
    }
    return mod_exp(C, d, n);
}

// B8: find how many letters fit safely in one block.
int block_size(unsigned long long n) {
    if (n <= 25) {
        throw invalid_argument("n is too small for letter encoding.");
    }

    int letters = 1;
    unsigned long long largest_block = 25;  // Z
    while (letters < 9) {
        unsigned long long next_block = largest_block * 100 + 25;
        if (next_block >= n) {
            break;
        }
        largest_block = next_block;
        letters = letters + 1;
    }
    return letters;
}

string encrypt_text(const string &text, unsigned long long n, unsigned long long e) {
    int letters_per_block = block_size(n);
    string cleaned = "";
    int text_length = text.length();

    // Step 1: change lower-case letters to upper case and keep only A-Z.
    for (int i = 0; i < text_length; i = i + 1) {
        char character = text[i];
        if (character >= 'a' && character <= 'z') {
            character = character - 'a' + 'A';
        }
        if (character >= 'A' && character <= 'Z') {
            cleaned = cleaned + character;
        }
    }

    // Step 2: finish the last group with X if needed.
    while (cleaned.length() % letters_per_block != 0) {
        cleaned = cleaned + 'X';
    }

    string ciphertext = "";
    string modulus_text = to_string(n);
    int cleaned_length = cleaned.length();

    for (int i = 0; i < cleaned_length; i = i + letters_per_block) {
        // Step 3: A=00, B=01, ... Z=25. For example ST becomes 1819.
        unsigned long long message_number = 0;
        for (int j = 0; j < letters_per_block; j = j + 1) {
            int letter_number = cleaned[i + j] - 'A';
            message_number = message_number * 100 + letter_number;
        }

        // Step 4: encrypt this one number.
        unsigned long long cipher_number = encrypt(message_number, n, e);
        string block = to_string(cipher_number);

        // Step 5: add leading zeroes to make every block equally wide.
        while (block.length() < modulus_text.length()) {
            block = '0' + block;
        }

        // Step 6: separate the encrypted blocks with spaces.
        if (ciphertext != "") {
            ciphertext = ciphertext + ' ';
        }
        ciphertext = ciphertext + block;
    }
    return ciphertext;
}

string decrypt_text(const string &blocks, unsigned long long n, unsigned long long d) {
    int letters_per_block = block_size(n);
    int text_length = blocks.length();
    unsigned long long number = 0;
    string plaintext = "";
    bool reading_number = false;

    // Go one extra step to process the last number, even without a final space.
    for (int i = 0; i <= text_length; i = i + 1) {
        char character = ' ';
        if (i < text_length) {
            character = blocks[i];
        }

        if (character == ' ') {
            if (reading_number == true) {
                unsigned long long message_number = decrypt(number, n, d);
                string group = "";

                // Read the last two digits first, so put each letter at the front.
                for (int j = 0; j < letters_per_block; j = j + 1) {
                    unsigned long long letter_number = message_number % 100;
                    if (letter_number > 25) {
                        throw invalid_argument("This number does not decode to a letter.");
                    }
                    char letter = 'A' + letter_number;
                    group = letter + group;
                    message_number = message_number / 100;
                }
                if (message_number != 0) {
                    throw invalid_argument("The decoded number is too large for this block.");
                }
                plaintext = plaintext + group;
                number = 0;
                reading_number = false;
            }
        } else {
            if (character < '0' || character > '9') {
                throw invalid_argument("Ciphertext must contain digits and spaces only.");
            }

            // Check before multiplying so a very long input cannot overflow.
            if (number > n / 10) {
                throw invalid_argument("The ciphertext number must be smaller than n.");
            }
            int digit = character - '0';
            number = number * 10 + digit;
            if (number >= n) {
                throw invalid_argument("The ciphertext number must be smaller than n.");
            }
            reading_number = true;
        }
    }
    return plaintext;  // Keep padding X letters, as required by the project.
}
