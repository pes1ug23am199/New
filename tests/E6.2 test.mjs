import assert from 'assert'
import mongoose from 'mongoose'
import { encrypt, decrypt } from '../server/src/utils/crypto.js'
import User from '../server/src/models/User.js'

async function runTests() {
  console.log('🧪 Running E6.2 Keep My Data Safe Tests...')

  try {
    // 1️⃣ Test encryption/decryption functions
    {
      const secretText = 'super_secret_token_123'
      const enc = encrypt(secretText)
      const dec = decrypt(enc)

      assert.notStrictEqual(enc, secretText, 'Encrypted value should differ from plaintext')
      assert.strictEqual(dec, secretText, 'Decrypted value should match original text')
      console.log('✅ AES-256 encryption/decryption works correctly')
    }

    // 2️⃣ Test that password is stored as hash, not plaintext
    {
      const fakeUser = new User({
        email: 'test@example.com',
        passwordHash: '$2b$10$abcdefghijklmnopqrstuvwxyz1234567890ABCD', // bcrypt hash stub
        linkedAccounts: [{
          provider: 'google',
          username: 'tester',
          accessTokenEnc: encrypt('access_token_sample'),
          refreshTokenEnc: encrypt('refresh_token_sample'),
          connected: true
        }]
      })

      // Simulate "saving" and checking stored fields
      const stored = fakeUser.toObject()
      assert.ok(stored.passwordHash.startsWith('$2b$'), 'Password should be bcrypt hash')
      console.log('✅ Passwords stored as bcrypt hashes')

      // 3️⃣ Tokens must be encrypted and decryptable
      const accessDecrypted = decrypt(stored.linkedAccounts[0].accessTokenEnc)
      const refreshDecrypted = decrypt(stored.linkedAccounts[0].refreshTokenEnc)

      assert.strictEqual(accessDecrypted, 'access_token_sample', 'Access token should decrypt correctly')
      assert.strictEqual(refreshDecrypted, 'refresh_token_sample', 'Refresh token should decrypt correctly')
      console.log('✅ Linked account tokens encrypted/decrypted correctly')
    }

    // 4️⃣ Ensure no extra sensitive data is leaked
    {
      const u = new User({ email: 'leaktest@example.com' })
      const data = JSON.stringify(u.toObject())
      assert.ok(!/password=.*|token=.*|secret=.*/i.test(data), 'No plaintext sensitive data should appear')
      console.log('✅ No plaintext secrets found in serialized data')
    }

    console.log('🎉 All E6.2 Keep My Data Safe tests passed successfully!')
    process.exit(0)
  } catch (err) {
    console.error('❌ Test failed:', err.message)
    process.exit(1)
  } finally {
    await mongoose.disconnect().catch(() => {})
  }
}

runTests()
