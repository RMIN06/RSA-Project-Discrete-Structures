#include "rsa.h"

int main() {
    // First, ask for two primes and the public exponent.
    unsigned long long n;
    unsigned long long d;
    unsigned long long e;
    int k;
    string rest_of_line;
    while (true) {
        cout << "Enter p q e: ";
        unsigned long long p;
        unsigned long long q;
        if (!(cin >> p >> q >> e)) {
            if (cin.eof()) {
                return 0;
            }
            cin.clear();
            // Remove the invalid input before asking again.
            getline(cin, rest_of_line);
            cout << "Enter three integers.\n";
            continue;
        }
        getline(cin, rest_of_line);

        try {
            generate_keys(p, q, e, n, d);
            k = block_size(n);
            break;
        } catch (const invalid_argument &error) {
            // Show the reason the key was rejected.
            cout << error.what() << '\n';
        }
    }

    cout << "Public key: n = " << n << ", e = " << e << '\n';
    cout << "Private key: d = " << d << '\n';
    cout << "Block size: " << k << " letters\n";

    cout << "Message: ";
    string message;
    if (!getline(cin, message)) {
        return 0;
    }

    // Keep letters only and change them to upper case.
    string cleaned = "";
    int message_length = message.length();
    for (int i = 0; i < message_length; i = i + 1) {
        char character = message[i];
        if (character >= 'a' && character <= 'z') {
            character = character - 'a' + 'A';
        }
        if (character >= 'A' && character <= 'Z') {
            cleaned = cleaned + character;
        }
    }
    cout << "Cleaned: " << cleaned << '\n';
    while (cleaned.size() % k != 0) {
        cleaned = cleaned + 'X';
    }

    cout << "Plaintext blocks:";
    int cleaned_length = cleaned.length();
    for (int i = 0; i < cleaned_length; i = i + k) {
        unsigned long long M = 0;
        for (int j = 0; j < k; j = j + 1) {
            int letter_number = cleaned[i + j] - 'A';
            M = M * 100 + letter_number;
        }
        cout << ' ' << M;
    }
    cout << '\n';

    string ciphertext = encrypt_text(message, n, e);
    string recovered_message = decrypt_text(ciphertext, n, d);
    cout << "Ciphertext: " << ciphertext << '\n';
    cout << "Decrypted: " << recovered_message << '\n';
    return 0;
}
