import axios from "axios";

export async function getSuburbsByPostcode(postcode) {
  try {
    const response = await axios.get(
      "https://digitalapi.auspost.com.au/postcode/search",
      {
        headers: {
          "auth-key": process.env.AUSPOST_API_KEY,
          Accept: "application/json"
        },
        params: {
          q: String(postcode).trim()
        }
      }
    );

    const list = Array.isArray(response.data?.localities?.locality)
      ? response.data.localities.locality
      : [response.data?.localities?.locality].filter(Boolean);

    return list.map((item) => ({
      suburb: item.location,
      state: item.state,
      postcode: item.postcode
    }));
  } catch (error) {
    console.error("AusPost postcode error status:", error.response?.status);
    console.error("AusPost postcode error body:", error.response?.data || error.message);
    throw new Error("Postcode lookup failed");
  }
}