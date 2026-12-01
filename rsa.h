#pragma once

#include <iostream>

using namespace std;

// These unsigned integers hold the large positive numbers required by RSA.

unsigned long long mul_mod(unsigned long long a, unsigned long long b, unsigned long long m);
unsigned long long mod_exp(unsigned long long b, unsigned long long n, unsigned long long m);
unsigned long long gcd(unsigned long long a, unsigned long long b);
long long extended_gcd(long long a, long long b, long long &s, long long &t);
unsigned long long mod_inverse(unsigned long long a, unsigned long long m);
bool is_prime(unsigned long long n);
void generate_keys(unsigned long long p, unsigned long long q, unsigned long long e, unsigned long long &n, unsigned long long &d);
unsigned long long encrypt(unsigned long long M, unsigned long long n, unsigned long long e);
unsigned long long decrypt(unsigned long long C, unsigned long long n, unsigned long long d);
int block_size(unsigned long long n);
string encrypt_text(const string &text, unsigned long long n, unsigned long long e);
string decrypt_text(const string &blocks, unsigned long long n, unsigned long long d);
