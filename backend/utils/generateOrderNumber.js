const generateOrderNumber = () => {
  const timestamp = Date.now();
  const randomDigits = Math.floor(1000 + Math.random() * 9000);
  return `FD-${timestamp}${randomDigits}`;
};

module.exports = generateOrderNumber;
