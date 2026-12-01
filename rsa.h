#pragma once
#include <iostream>
using namespace std;

// unsigned long long stores the large positive numbers used by RSA.
// long long also stores negative numbers, needed for s and t.

// B0: multiply two numbers, keeping the result below m.
unsigned long long mul_mod(unsigned long long a, unsigned long long b, unsigned long long m);

// B1: calculate b raised to the power n, then take the remainder modulo m.
unsigned long long mod_exp(unsigned long long b, unsigned long long n, unsigned long long m);

// B2 and B3: Euclid's algorithm and back substitution.
unsigned long long gcd(unsigned long long a, unsigned long long b);
// &s and &t let this function put its answers into the caller's variables.
long long extended_gcd(long long a, long long b, long long &s, long long &t);

// B4 and B5: find an inverse and test whether a number is prime.
unsigned long long mod_inverse(unsigned long long a, unsigned long long m);
bool is_prime(unsigned long long n);

// B6: take p, q and e, then put the answers into n and d.
void generate_keys(unsigned long long p, unsigned long long q, unsigned long long e,
                   unsigned long long &n, unsigned long long &d);

// B7: encrypt or decrypt ONE number.
unsigned long long encrypt(unsigned long long M, unsigned long long n, unsigned long long e);
unsigned long long decrypt(unsigned long long C, unsigned long long n, unsigned long long d);

// B8: work with whole messages.
int block_size(unsigned long long n);
// const string & means read the text without changing it.
string encrypt_text(const string &text, unsigned long long n, unsigned long long e);
string decrypt_text(const string &blocks, unsigned long long n, unsigned long long d);
