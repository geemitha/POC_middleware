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

export async function getProviderBQuote(payload) {
  await delay(900);

  const chargeableWeight = getChargeableWeight(payload);

  if (chargeableWeight > 20) {
    const error = new Error("Provider_B does not support parcels above 20kg chargeable weight");
    error.statusCode = 502;
    throw error;
  }

  return {
    provider: "Provider_B",
    quote_options: [
      {
        service_label: "Saver",
        amount: Number((9 + chargeableWeight * 0.8).toFixed(2)),
        estimated_days: 4
      },
      {
        service_label: "Express",
        amount: Number((13 + chargeableWeight * 0.9).toFixed(2)),
        estimated_days: 2
      }
    ]
  };
}