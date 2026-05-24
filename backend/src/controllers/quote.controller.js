import { buildQuote } from "../services/quote.service.js";

export async function getQuote(req, res, next) {
  try {
    const result = await buildQuote(req.body);
    res.json(result);
  } catch (error) {
    next(error);
  }
}