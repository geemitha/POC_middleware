import axios from "axios";

export async function getSendleQuote(payload) {
  try {
    const params = {
      pickup_suburb: payload.origin_suburb,
      pickup_postcode: payload.origin_postcode,
      pickup_country: "AU",
      delivery_suburb: payload.destination_suburb,
      delivery_postcode: payload.destination_postcode,
      delivery_country: "AU",
      weight_value: String(payload.weight_kg),
      weight_units: "kg",
      first_mile_option: "pickup"
    };

    if (payload.dimensions_cm) {
      const { length, width, height } = payload.dimensions_cm;
      const volumeCm3 = Number(length) * Number(width) * Number(height);
      const volumeLitres = volumeCm3 / 1000;
      params.volume_value = String(volumeLitres.toFixed(3));
      params.volume_units = "l";
    }

    const response = await axios.get("https://sandbox.sendle.com/api/quote", {
      auth: {
        username: process.env.SENDLE_ID,
        password: process.env.SENDLE_API_KEY
      },
      params
    });

    return {
      provider: "Sendle",
      raw: response.data
    };
  } catch (error) {
    console.error("Sendle error:", error.response?.data || error.message);
    throw new Error("Sendle API failed");
  }
}