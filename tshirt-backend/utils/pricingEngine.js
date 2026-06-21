/**
 * ─── Pricing Engine ───────────────────────────────────────────────────────────
 * Base Price   : ₹499
 * Text Element : +₹20 per text layer
 * Logo Upload  : +₹50 per logo
 * Extra Color  : +₹10 per unique color beyond the shirt color
 * Large Logo   : +₹30 if any logo width/height > 120px
 * ─────────────────────────────────────────────────────────────────────────────
 */

const BASE_PRICE = 499;

const PRICING_RULES = {
  TEXT_ELEMENT:   20,   // per text layer
  LOGO_UPLOAD:    50,   // per logo
  EXTRA_COLOR:    10,   // per unique text color beyond shirt color
  LARGE_LOGO:     30,   // if any logo is large (> 120 px)
  MAX_COMPLEXITY: 300,  // cap on complexity surcharge
};

/**
 * Calculate design complexity score (0–100+).
 * Used for admin analytics; does NOT directly affect price.
 */
function calculateComplexityScore(design) {
  let score = 0;

  // Text contributions
  (design.texts || []).forEach((t) => {
    score += Math.min((t.content || "").length * 0.5, 10);
    score += (t.fontSize || 24) > 28 ? 3 : 1;
    score += t.bold   ? 1 : 0;
    score += t.italic ? 1 : 0;
  });

  // Logo contributions
  (design.logos || []).forEach((l) => {
    const area = ((l.width || 80) * (l.height || 80)) / 10000;
    score += Math.min(area * 5, 15);
  });

  // Color variety
  const uniqueColors = new Set([
    design.shirtColor,
    ...(design.texts || []).map((t) => t.color),
  ]);
  score += uniqueColors.size * 2;

  return Math.round(score);
}

/**
 * Calculate price breakdown for a design.
 * Returns { basePrice, textCharge, logoCharge, colorCharge, largeLogoCharge,
 *           extraCharges, finalPrice, complexityScore, breakdown }
 */
function calculatePrice(design) {
  const texts  = design.texts  || [];
  const logos  = design.logos  || [];

  // ── Per-element charges ──────────────────────────────────────────────────
  const textCharge  = texts.length * PRICING_RULES.TEXT_ELEMENT;
  const logoCharge  = logos.length * PRICING_RULES.LOGO_UPLOAD;

  // Extra colors: unique text colors that differ from shirt color
  const shirtColor  = (design.shirtColor || "#FFFFFF").toLowerCase();
  const extraColors = new Set(
    texts.map((t) => (t.color || "").toLowerCase()).filter((c) => c && c !== shirtColor)
  );
  const colorCharge = extraColors.size * PRICING_RULES.EXTRA_COLOR;

  // Large-logo surcharge (once, if ANY logo is large)
  const hasLargeLogo   = logos.some((l) => (l.width || 0) > 120 || (l.height || 0) > 120);
  const largeLogoCharge = hasLargeLogo ? PRICING_RULES.LARGE_LOGO : 0;

  const extraCharges = textCharge + logoCharge + colorCharge + largeLogoCharge;
  const finalPrice   = +(BASE_PRICE + Math.min(extraCharges, PRICING_RULES.MAX_COMPLEXITY)).toFixed(2);
  const complexityScore = calculateComplexityScore(design);

  return {
    basePrice:        BASE_PRICE,
    textCharge,
    logoCharge,
    colorCharge,
    largeLogoCharge,
    extraCharges:     +extraCharges.toFixed(2),
    finalPrice,
    complexityScore,
    breakdown: {
      base:          `₹${BASE_PRICE} (base)`,
      texts:         `₹${textCharge} (${texts.length} text × ₹${PRICING_RULES.TEXT_ELEMENT})`,
      logos:         `₹${logoCharge} (${logos.length} logo × ₹${PRICING_RULES.LOGO_UPLOAD})`,
      extraColors:   `₹${colorCharge} (${extraColors.size} extra color × ₹${PRICING_RULES.EXTRA_COLOR})`,
      largeLogo:     hasLargeLogo ? `₹${largeLogoCharge} (large logo surcharge)` : "₹0",
      total:         `₹${finalPrice}`,
    },
  };
}

module.exports = { calculatePrice, calculateComplexityScore, BASE_PRICE, PRICING_RULES };
