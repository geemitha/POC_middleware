import { env } from "../config/env.js";
import { getSendleQuote } from "../providers/sendle.js";
import { getAusPostQuote } from "../providers/auspost.js";
import { getTransdirectQuote } from "../providers/transdirect.js";
import { normalizeSendle, normalizeAusPost, normalizeTransdirect } from "../utils/normalize.js";
import { selectBestOption } from "../rules/selectBestOption.js";
import { validateQuoteRequest } from "../utils/validateQuoteRequest.js";
import { withTimeout } from "../utils/withTimeout.js";



export async function buildQuote(payload) {
  validateQuoteRequest(payload);

  const strategy = payload.strategy || "lowest_cost";

  const providerResults = await Promise.allSettled([
    withTimeout(getSendleQuote(payload), env.requestTimeoutMs, "Sendle"),
    withTimeout(getAusPostQuote(payload), env.requestTimeoutMs, "Australia Post"),
    withTimeout(getTransdirectQuote(payload), env.requestTimeoutMs, "Transdirect")
  ]);

  const options = [];
  const provider_errors = [];

  for (const result of providerResults) {
    if (result.status === "fulfilled") {
      const raw = result.value;

      if (raw.provider === "Sendle") {
        options.push(...normalizeSendle(raw));
      }

      if (raw.provider === "Australia Post") {
        options.push(...normalizeAusPost(raw));
      }

      if (raw.provider === "Transdirect") {
        options.push(...normalizeTransdirect(raw));
      }
    } else {
      provider_errors.push(result.reason.message);
    }
  }

  if (options.length === 0) {
    const error = new Error(
      `All provider requests failed. Details: ${provider_errors.join(" | ")}`
    );
    error.statusCode = 502;
    throw error;
  }

  const bestOption = selectBestOption(options, strategy);

  return {
    request: payload,
    strategy,
    best_option: bestOption,
    options: [...options].sort((a, b) => a.cost - b.cost),
    provider_errors
  };
}