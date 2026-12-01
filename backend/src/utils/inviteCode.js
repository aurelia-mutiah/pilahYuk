const crypto = require('node:crypto');

// Tanpa 0, O, 1, I, L agar mudah dibaca dan diketik.
const ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
const CODE_LENGTH = 8;

const generateInviteCode = () => {
  let code = '';
  for (let i = 0; i < CODE_LENGTH; i += 1) {
    code += ALPHABET[crypto.randomInt(ALPHABET.length)];
  }
  return code;
};

module.exports = { generateInviteCode, ALPHABET, CODE_LENGTH };
