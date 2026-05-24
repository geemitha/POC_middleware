export function normalizeProviderA(raw) {
  return raw.services.map((item) => ({
    provider: raw.provider,
    service_name: item.name,
    cost: item.total_price,
    estimated_days: item.eta_days,
    currency: "AUD"
  }));
}

export function normalizeProviderB(raw) {
  return raw.quote_options.map((item) => ({
    provider: raw.provider,
    service_name: item.service_label,
    cost: item.amount,
    estimated_days: item.estimated_days,
    currency: "AUD"
  }));
}

// // Australia Post's API returns a nested structure, so we need to extract the relevant data and normalize it into our standard format.
// export function normalizeAusPost(data) {
//   const services = data.raw?.services?.service || [];

//   return services.map((service) => ({
//     provider: "Australia Post",
//     service_name: service.name,
//     cost: Number(service.price || 0),
//     estimated_days: service.delivery_time || 3,
//     currency: "AUD"
//   }));
// }

// Australia Post's API can return either a single service object or an array of services, so we handle both cases here.
export function normalizeAusPost(data) {
  const result = data.raw?.postage_result;

  if (!result) {
    return [];
  }

  return [
    {
      provider: "Australia Post",
      service_name: result.service || "Australia Post",
      cost: Number(result.total_cost || 0),
      estimated_days: null,
      currency: "AUD"
    }
  ];
}

// Sendle's API can return either a single quote object or an array of quotes, so we handle both cases here.
export function normalizeSendle(data) {
  const raw = data.raw;

  if (Array.isArray(raw)) {
    return raw.map((item) => ({
      provider: "Sendle",
      service_name: item.plan_name || "Standard",
      cost: Number(item.quote?.gross?.amount || 0),
      estimated_days: Number(item.eta_days || 2),
      currency: item.quote?.gross?.currency || "AUD"
    }));
  }

  return [
    {
      provider: "Sendle",
      service_name: raw.plan_name || "Standard",
      cost: Number(raw.quote?.gross?.amount || 0),
      estimated_days: Number(raw.eta_days || 2),
      currency: raw.quote?.gross?.currency || "AUD"
    }
  ];
}


// Transdirect's API can return either a single quote object or an array of quotes, so we handle both cases here. The exact field names will depend on Transdirect's API response structure, so you may need to adjust the mappings accordingly.
export function normalizeTransdirect(data) {
  const raw = data.raw;
  const quotes = raw?.quotes;

  if (!quotes) {
    return [];
  }

  // Case 1: quotes is already an array
  if (Array.isArray(quotes)) {
    return quotes.map((quote, index) => ({
      provider: "Transdirect",
      service_name:
        quote.service_name ||
        quote.courier_name ||
        quote.courier ||
        `Quote ${index + 1}`,
      cost: Number(
        quote.total ||
        quote.total_price ||
        quote.price ||
        quote.amount ||
        0
      ),
      estimated_days: Number(
        quote.transit_time ||
        quote.transit_days ||
        quote.estimated_days ||
        0
      ),
      currency: quote.currency || "AUD"
    }));
  }

  // Case 2: quotes is an object keyed by courier/service
  if (typeof quotes === "object") {
    return Object.entries(quotes).map(([key, quote]) => ({
      provider: "Transdirect",
      service_name:
        quote.service_name ||
        quote.courier_name ||
        quote.courier ||
        key,
      cost: Number(
        quote.total ||
        quote.total_price ||
        quote.price ||
        quote.amount ||
        0
      ),
      estimated_days: Number(
        quote.transit_time ||
        quote.transit_days ||
        quote.estimated_days ||
        0
      ),
      currency: quote.currency || "AUD"
    }));
  }

  return [];
}