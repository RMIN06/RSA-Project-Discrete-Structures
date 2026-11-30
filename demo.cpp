#include "rsa.h"

#include <cctype>
#include <iostream>
#include <limits>

int main() {
    uint64 n;
    uint64 d;
    uint64 e;
    int k;
    while (true) {
        std::cout << "Enter p q e: ";
        uint64 p;
        uint64 q;
        if (!(std::cin >> p >> q >> e)) {
            if (std::cin.eof()) {
                return 0;
            }
            std::cin.clear();
            std::cin.ignore(std::numeric_limits<std::streamsize>::max(), '\n');
            std::cout << "Enter three integers.\n";
            continue;
        }
        std::cin.ignore(std::numeric_limits<std::streamsize>::max(), '\n');

        try {
            generate_keys(p, q, e, n, d);
            k = block_size(n);
            break;
        } catch (const std::invalid_argument &ex) {
            std::cout << ex.what() << '\n';
        }
    }

    std::cout << "Public key: n = " << n << ", e = " << e << '\n';
    std::cout << "Private key: d = " << d << '\n';
    std::cout << "Block size: " << k << " letters\n";

    std::cout << "Message: ";
    std::string message;
    if (!std::getline(std::cin, message)) {
        return 0;
    }

    std::string cleaned;
    for (unsigned char character : message) {
        if (std::isalpha(character)) {
            cleaned += static_cast<char>(std::toupper(character));
        }
    }
    std::cout << "Cleaned: " << cleaned << '\n';
    while (cleaned.size() % k != 0) {
        cleaned += 'X';
    }

    std::cout << "Plaintext blocks:";
    for (std::string::size_type i = 0; i < cleaned.size(); i += k) {
        uint64 M = 0;
        for (int j = 0; j < k; ++j) {
            M = M * 100 + (cleaned[i + j] - 'A');
        }
        std::cout << ' ' << M;
    }
    std::cout << '\n';

    std::string ciphertext = encrypt_text(message, n, e);
    std::cout << "Ciphertext: " << ciphertext << '\n';
    std::cout << "Decrypted: " << decrypt_text(ciphertext, n, d) << '\n';
}
