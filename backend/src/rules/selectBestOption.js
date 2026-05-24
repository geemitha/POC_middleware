function calculateScore(option) {
  const costScore = option.cost;
  const speedScore = option.estimated_days * 2;
  return costScore + speedScore;
}

export function selectBestOption(options, strategy = "lowest_cost") {
  if (!options.length) return null;

  if (strategy === "fastest_delivery") {
    const sorted = [...options].sort((a, b) => {
      if (a.estimated_days !== b.estimated_days) {
        return a.estimated_days - b.estimated_days;
      }
      return a.cost - b.cost;
    });

    return {
      ...sorted[0],
      label: "Fastest"
    };
  }

  if (strategy === "best_score") {
    const scored = options.map((option) => ({
      ...option,
      score: Number(calculateScore(option).toFixed(2))
    }));

    scored.sort((a, b) => a.score - b.score);

    return {
      ...scored[0],
      label: "Best Score"
    };
  }

  const sorted = [...options].sort((a, b) => {
    if (a.cost !== b.cost) {
      return a.cost - b.cost;
    }
    return a.estimated_days - b.estimated_days;
  });

  return {
    ...sorted[0],
    label: "Best Price"
  };
}