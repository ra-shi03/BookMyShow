const SEAT_PRICES = {
  A: 150,
  B: 180,
  C: 200,
};

function getSeatCategory(seatNumber) {
  if (seatNumber >= 1 && seatNumber <= 10) return 'A';
  if (seatNumber >= 11 && seatNumber <= 20) return 'B';
  if (seatNumber >= 21 && seatNumber <= 30) return 'C';
  return null;
}

function getSeatPrice(seatNumber) {
  const category = getSeatCategory(seatNumber);
  if (!category) return null;
  return SEAT_PRICES[category];
}

function calculateTotalPrice(seatNumbers) {
  return seatNumbers.reduce((sum, num) => sum + (getSeatPrice(num) || 0), 0);
}

function getPriceBreakdown(seatNumbers) {
  return seatNumbers.map((seatNumber) => {
    const category = getSeatCategory(seatNumber);
    return {
      seatNumber,
      category: category === 'A' ? 'Standard' : category === 'B' ? 'Premium' : 'VIP',
      row: `Row ${category}`,
      price: getSeatPrice(seatNumber),
    };
  });
}

module.exports = {
  SEAT_PRICES,
  getSeatCategory,
  getSeatPrice,
  calculateTotalPrice,
  getPriceBreakdown,
};
