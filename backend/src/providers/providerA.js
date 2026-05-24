function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function getChargeableWeight(payload) {
  const actualWeight = Number(payload.weight_kg);

  if (!payload.dimensions_cm) {
    return actualWeight;
  }

  const { length, width, height } = payload.dimensions_cm;
  const volumetricWeight = (length * width * height) / 5000;

  return Math.max(actualWeight, volumetricWeight);
}

export async function getProviderAQuote(payload) {
  await delay(500);

  const chargeableWeight = getChargeableWeight(payload);
  const hasDimensions = Boolean(payload.dimensions_cm);

  return {
    provider: "Provider_A",
    services: [
      {
        name: "Standard",
        total_price: Number((10 + chargeableWeight * 0.5).toFixed(2)),
        eta_days: hasDimensions ? 4 : 3
      },
      {
        name: "Express",
        total_price: Number((14 + chargeableWeight * 0.7).toFixed(2)),
        eta_days: hasDimensions ? 2 : 1
      }
    ]
  };
}