#include "rsa.h"

int main() {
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
            getline(cin, rest_of_line);
            cout << "Enter three integers.\n";
            continue;
        }
        getline(cin, rest_of_line);

        try {
            generate_keys(p, q, e, n, d);
            k = block_size(n);
            break;
        } catch (const invalid_argument &ex) {
            cout << ex.what() << '\n';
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

    string cleaned;
    for (char character : message) {
        if (character >= 'A' && character <= 'Z') {
            cleaned += character;
        } else if (character >= 'a' && character <= 'z') {
            cleaned += static_cast<char>('A' + (character - 'a'));
        }
    }
    cout << "Cleaned: " << cleaned << '\n';
    while (cleaned.size() % k != 0) {
        cleaned += 'X';
    }

    cout << "Plaintext blocks:";
    for (string::size_type i = 0; i < cleaned.size(); i += k) {
        unsigned long long M = 0;
        for (int j = 0; j < k; ++j) {
            M = M * 100 + (cleaned[i + j] - 'A');
        }
        cout << ' ' << M;
    }
    cout << '\n';

    string ciphertext = encrypt_text(message, n, e);
    cout << "Ciphertext: " << ciphertext << '\n';
    cout << "Decrypted: " << decrypt_text(ciphertext, n, d) << '\n';
}
