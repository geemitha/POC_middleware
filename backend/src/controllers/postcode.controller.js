import { getSuburbsByPostcode } from "../services/postcode.service.js";

export async function searchPostcode(req, res, next) {
  try {
    const { postcode } = req.query;

    if (!postcode) {
      return res.status(400).json({ error: "postcode is required" });
    }

    const suburbs = await getSuburbsByPostcode(postcode);

    res.json({
      postcode,
      suburbs
    });

  } catch (error) {
    next(error);
  }
}