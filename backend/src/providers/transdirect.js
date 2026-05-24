import axios from "axios";

export async function getTransdirectQuote(payload) {
  try {
    const hasDimensions =
      payload.dimensions_cm &&
      payload.dimensions_cm.length &&
      payload.dimensions_cm.width &&
      payload.dimensions_cm.height;

    const requestBody = {
      declared_value: 500,
      referrer: process.env.TRANSDIRECT_REFERRER || "api",
      requesting_site: process.env.TRANSDIRECT_REQUESTING_SITE || "Test",
      tailgate_pickup: false,
      tailgate_delivery: false,
      items: [
        {
          weight: Number(payload.weight_kg),
          height: hasDimensions ? Number(payload.dimensions_cm.height) : 10,
          width: hasDimensions ? Number(payload.dimensions_cm.width) : 10,
          length: hasDimensions ? Number(payload.dimensions_cm.length) : 10,
          quantity: 1,
          description: "Parcel"
        }
      ],
      sender: {
        postcode: String(payload.origin_postcode).trim(),
        suburb: String(payload.origin_suburb).trim().toUpperCase(),
        type: "business",
        country: "AU"
      },
      receiver: {
        postcode: String(payload.destination_postcode).trim(),
        suburb: String(payload.destination_suburb).trim().toUpperCase(),
        type: "residential",
        country: "AU"
      }
    };

    const response = await axios.post(
      "https://www.transdirect.com.au/api/bookings/v4",
      requestBody,
      {
        headers: {
          "Content-Type": "application/json",
          "Api-Key": process.env.TRANSDIRECT_API_KEY
        }
      }
    );

    return {
      provider: "Transdirect",
      raw: response.data
    };
  } catch (error) {
    console.error(
      "Transdirect quote error:",
      error.response?.data || error.message
    );
    throw new Error("Transdirect quote failed");
  }
}