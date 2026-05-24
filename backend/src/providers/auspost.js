import axios from "axios";

export async function getAusPostQuote(payload) {
  try {
    const hasDimensions =
      payload.dimensions_cm &&
      payload.dimensions_cm.length &&
      payload.dimensions_cm.width &&
      payload.dimensions_cm.height;

    if (!hasDimensions) {
      throw new Error(
        "Australia Post requires parcel dimensions (length, width, height)"
      );
    }

    const serviceCode =
      payload.auspost_service_code || process.env.AUSPOST_SERVICE_CODE;

    if (!serviceCode) {
      throw new Error(
        "Australia Post requires service_code. Set AUSPOST_SERVICE_CODE in .env or send auspost_service_code in the request."
      );
    }

    const params = {
      from_postcode: String(payload.origin_postcode).trim(),
      to_postcode: String(payload.destination_postcode).trim(),
      length: Number(payload.dimensions_cm.length),
      width: Number(payload.dimensions_cm.width),
      height: Number(payload.dimensions_cm.height),
      weight: Number(payload.weight_kg),
      service_code: serviceCode
    };

    const response = await axios.get(
      "https://digitalapi.auspost.com.au/postage/parcel/domestic/calculate.json",
      {
        headers: {
          "auth-key": process.env.AUSPOST_API_KEY,
          Accept: "application/json"
        },
        params
      }
    );

    return {
      provider: "Australia Post",
      raw: response.data
    };
  } catch (error) {
    console.error(
      "AusPost quote error:",
      error.response?.data || error.message
    );
    throw new Error("Australia Post quote failed");
  }
}