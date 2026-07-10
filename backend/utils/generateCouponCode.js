const crypto = require('crypto');

const generateCouponCode = (length = 10) => {
  return crypto.randomBytes(length).toString('base64').replace(/[+/=]/g, '').toUpperCase().slice(0, length);
};

module.exports = generateCouponCode;
