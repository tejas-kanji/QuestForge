// Package argon2 implements ports.PasswordHasher with argon2id.
package argon2

// TODO(auth): needs golang.org/x/crypto (go get golang.org/x/crypto).
// Parameters (ADR 0008 §3): m=64*1024 KiB, t=3, p=4, salt 16 bytes, key 32 bytes.
// Store as PHC: $argon2id$v=19$m=65536,t=3,p=4$<b64 salt>$<b64 hash>
// TODO: Hash: crypto/rand salt, argon2.IDKey, encode PHC.
// TODO: Verify: parse PHC, recompute with the stored params, subtle.ConstantTimeCompare;
//       needsRehash = stored params differ from the current ones.
// TODO: limit concurrent hashes with a semaphore (chan struct{} of size 4) so logins cannot exhaust memory.
// TODO: hasher_test.go: round trip, wrong password, tampered PHC, needsRehash. Benchmark to 100-300ms.
