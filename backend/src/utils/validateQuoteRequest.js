export function validateQuoteRequest(payload) {
  const {
    origin_suburb,
    origin_postcode,
    destination_suburb,
    destination_postcode,
    weight_kg,
    dimensions_cm,
    strategy
  } = payload;

  if (
    !origin_suburb ||
    !origin_postcode ||
    !destination_suburb ||
    !destination_postcode ||
    weight_kg === undefined
  ) {
    const error = new Error(
      "origin_suburb, origin_postcode, destination_suburb, destination_postcode and weight_kg are required"
    );
    error.statusCode = 400;
    throw error;
  }

  if (!/^\d{4}$/.test(String(origin_postcode))) {
    const error = new Error("origin_postcode must be a 4 digit postcode");
    error.statusCode = 400;
    throw error;
  }

  if (!/^\d{4}$/.test(String(destination_postcode))) {
    const error = new Error("destination_postcode must be a 4 digit postcode");
    error.statusCode = 400;
    throw error;
  }

  if (Number(weight_kg) <= 0) {
    const error = new Error("weight_kg must be greater than 0");
    error.statusCode = 400;
    throw error;
  }

  if (
    strategy &&
    !["lowest_cost", "fastest_delivery", "best_score"].includes(strategy)
  ) {
    const error = new Error(
      "strategy must be one of: lowest_cost, fastest_delivery, best_score"
    );
    error.statusCode = 400;
    throw error;
  }

  if (dimensions_cm !== undefined) {
    const { length, width, height } = dimensions_cm;

    const allProvided =
      length !== undefined &&
      width !== undefined &&
      height !== undefined;

    if (!allProvided) {
      const error = new Error(
        "If dimensions_cm is provided, length, width and height are all required"
      );
      error.statusCode = 400;
      throw error;
    }

    if (
      Number(length) <= 0 ||
      Number(width) <= 0 ||
      Number(height) <= 0
    ) {
      const error = new Error(
        "dimensions_cm length, width and height must be greater than 0"
      );
      error.statusCode = 400;
      throw error;
    }
  }
}