(() => {
  function normalDensity(value) {
    return Math.exp(-(value ** 2) / 2) / Math.sqrt(2 * Math.PI);
  }

  function normalCdf(value) {
    const magnitude = Math.abs(value);
    if (magnitude <= 6) return (1 + Math.sign(value) * normalCentralProbability(magnitude)) / 2;

    // Abramowitz and Stegun 26.2.17 gives the tail directly, avoiding subtraction near one.
    const t = 1 / (1 + 0.2316419 * magnitude);
    const tail = normalDensity(magnitude) * t
      * (0.319381530 + t * (-0.356563782 + t * (1.781477937 + t * (-1.821255978 + t * 1.330274429))));
    return value < 0 ? tail : 1 - tail;
  }

  function normalLogCdf(value) {
    if (value > 0) return Math.log1p(-Math.exp(normalLogCdf(-value)));
    if (value >= -4) return Math.log(normalCdf(value));

    // Evaluate the normal tail's Mills ratio directly in log space.
    let ratio = 0;
    for (let order = 24; order > 0; order--) ratio = order / (-value + ratio);
    return -(value ** 2) / 2 - Math.log(2 * Math.PI) / 2 - Math.log(-value + ratio);
  }

  function normalCentralProbability(radius) {
    // Positive series for the central normal probability (Marsaglia, 2004).
    let term = radius;
    let sum = term;
    for (let divisor = 3; divisor <= 241; divisor += 2) {
      term *= radius ** 2 / divisor;
      const next = sum + term;
      if (next === sum) break;
      sum = next;
    }
    return Math.min(1, 2 * normalDensity(radius) * sum);
  }

  function bivariateNormalCdf(x, y, correlation) {
    const first = normalCdf(x);
    const second = normalCdf(y);
    if (correlation === 0 || !Number.isFinite(x) || !Number.isFinite(y)) return first * second;

    // Integrate Plackett's correlation derivative after substituting correlation = sin(angle).
    const intervals = 512;
    const step = Math.asin(correlation) / intervals;
    let integral = 0;
    for (let index = 0; index <= intervals; index++) {
      const angle = index * step;
      const standardized = (x - Math.sin(angle) * y) / Math.cos(angle);
      const weight = index === 0 || index === intervals ? 1 : index % 2 === 1 ? 4 : 2;
      integral += weight * Math.exp(-(y ** 2 + standardized ** 2) / 2);
    }
    const probability = first * second + integral * step / (6 * Math.PI);
    return Math.max(0, first + second - 1, Math.min(first, second, probability));
  }

  function bivariateNormalModel(cumulative) {
    const fields = [
      { id: 'jointMeanX', type: 'number', value: 0 },
      { id: 'jointMeanY', type: 'number', value: 0 },
      { id: 'jointScaleX', type: 'number', value: 1, min: 0.000001 },
      { id: 'jointScaleY', type: 'number', value: 1, min: 0.000001 },
      { id: 'jointCorrelation', value: 0.6, min: -0.99, max: 0.99, step: 0.01 },
      { id: 'jointX', type: 'number', value: 0 },
      { id: 'jointY', type: 'number', value: 0.75 }
    ];
    if (cumulative) {
      fields.push({ id: 'jointLowerX', type: 'number', value: -1 }, { id: 'jointLowerY', type: 'number', value: -1 });
    }

    return {
      fields,
      horizontal: 'jointX',
      outputs: cumulative ? ['jointCumulative', 'jointConditionalCdf', 'jointRectangleProbability']
        : ['jointMarginalDensityX', 'jointConditionalDensityX', 'jointDensity'],
      separateOutputs: cumulative ? [] : ['jointDensity'],
      readouts: cumulative ? ['jointMarginalCdfX', 'jointMarginalCdfY']
        : ['jointMarginalDensityY', 'jointConditionalDensityY', 'jointCovariance', 'jointExpectationProduct', 'gaussianCopulaDensity'],
      breakpoints: cumulative ? ({ jointLowerX }) => [jointLowerX] : undefined,
      domain({ jointMeanX, jointScaleX, jointX, jointLowerX }) {
        return [Math.min(jointMeanX - 4 * jointScaleX, jointX, jointLowerX ?? Infinity),
          Math.max(jointMeanX + 4 * jointScaleX, jointX), 100];
      },
      calculate({ jointMeanX, jointMeanY, jointScaleX, jointScaleY, jointCorrelation,
        jointX, jointY, jointLowerX, jointLowerY }) {
        const rho = jointCorrelation;
        if (!(jointScaleX > 0 && jointScaleY > 0 && Math.abs(rho) < 1)) return {};

        const x = (jointX - jointMeanX) / jointScaleX;
        const y = (jointY - jointMeanY) / jointScaleY;
        const scale = Math.sqrt((1 - rho) * (1 + rho));
        const conditionalX = (x - rho * y) / scale;
        if (cumulative) {
          const lowerX = (jointLowerX - jointMeanX) / jointScaleX;
          const lowerY = (jointLowerY - jointMeanY) / jointScaleY;
          const upper = bivariateNormalCdf(x, y, rho);
          const rectangle = x >= lowerX && y >= lowerY
            ? upper - bivariateNormalCdf(lowerX, y, rho) - bivariateNormalCdf(x, lowerY, rho)
              + bivariateNormalCdf(lowerX, lowerY, rho)
            : undefined;
          return {
            jointCumulative: upper, jointConditionalCdf: normalCdf(conditionalX),
            jointRectangleProbability: rectangle === undefined ? undefined : Math.max(0, Math.min(1, rectangle)),
            jointMarginalCdfX: normalCdf(x), jointMarginalCdfY: normalCdf(y)
          };
        }

        const jointMarginalDensityY = normalDensity(y) / jointScaleY;
        const jointConditionalDensityX = normalDensity(conditionalX) / (scale * jointScaleX);
        const jointCovariance = rho * jointScaleX * jointScaleY;
        return {
          jointMarginalDensityX: normalDensity(x) / jointScaleX, jointMarginalDensityY,
          jointConditionalDensityX, jointConditionalDensityY: normalDensity((y - rho * x) / scale) / (scale * jointScaleY),
          jointDensity: jointMarginalDensityY * jointConditionalDensityX,
          gaussianCopulaDensity: Math.exp((x ** 2 - conditionalX ** 2) / 2) / scale,
          jointCovariance, jointExpectationProduct: jointMeanX * jointMeanY + jointCovariance
        };
      },
      outputNumberOptions: { maximumFractionDigits: cumulative ? 6 : 8 }
    };
  }

  function optionTerms({ spot, strike, volatility, years, interest }) {
    const rate = interest / 100;
    const sigma = volatility / 100;
    const standardDeviation = sigma * Math.sqrt(years);
    const d1 = (Math.log(spot / strike) + (rate + sigma * sigma / 2) * years) / standardDeviation;
    return { rate, sigma, d1, d2: d1 - standardDeviation };
  }

  function blackScholes(parameters) {
    const { spot, strike, volatility, years, interest } = parameters;
    const discount = strike * Math.exp(-interest / 100 * years);
    if (years === 0 || volatility === 0 || spot === 0) {
      return { call: Math.max(0, spot - discount), put: Math.max(0, discount - spot) };
    }
    const { d1, d2 } = optionTerms(parameters);
    return {
      call: Math.max(0, spot * normalCdf(d1) - discount * normalCdf(d2)),
      put: Math.max(0, discount * normalCdf(-d2) - spot * normalCdf(-d1)),
      optionD1: d1, optionD2: d2
    };
  }

  function priceForwardOptions({ forwardPrice, forwardStrike, volatility, forwardNormalVolatility, years, forwardDiscount, forwardPayoffScale }, normal) {
    if (!(Number.isFinite(forwardPrice) && Number.isFinite(forwardStrike) && years >= 0 &&
          forwardDiscount > 0 && forwardPayoffScale >= 0)) return {};

    const scale = forwardDiscount * forwardPayoffScale;
    if (!normal) {
      if (!(forwardPrice >= 0 && forwardStrike > 0 && volatility >= 0)) return {};

      const { call, put, optionD1, optionD2 } =
        blackScholes({ spot: forwardPrice, strike: forwardStrike, volatility, years, interest: 0 });
      return { call: scale * call, put: scale * put, optionD1, optionD2 };
    }
    if (!(forwardNormalVolatility >= 0)) return {};

    const difference = forwardPrice - forwardStrike;
    const deviation = forwardNormalVolatility * Math.sqrt(years);
    if (deviation === 0) return { call: scale * Math.max(0, difference), put: scale * Math.max(0, -difference) };

    const forwardNormalMoneyness = difference / deviation;
    const densityTerm = deviation * normalDensity(forwardNormalMoneyness);
    return {
      call: scale * Math.max(0, difference * normalCdf(forwardNormalMoneyness) + densityTerm),
      put: scale * Math.max(0, -difference * normalCdf(-forwardNormalMoneyness) + densityTerm),
      forwardNormalMoneyness
    };
  }

  function quantoOptionPrice(parameters) {
    const { spot, strike, years, volatility, interest, quantoForeignRate,
      optionDividendYield, quantoFxVolatility, quantoCorrelation, quantoConversion } = parameters;
    if (!(spot >= 0 && strike > 0 && years >= 0 && volatility >= 0 &&
          quantoFxVolatility >= 0 && Math.abs(quantoCorrelation) <= 1 && quantoConversion > 0)) return {};

    const quantoAdjustment = -quantoCorrelation * volatility * quantoFxVolatility / 100;
    const carry = (quantoForeignRate - optionDividendYield + quantoAdjustment) / 100;
    const quantoForward = spot * Math.exp(carry * years);
    const { call, put, optionD1, optionD2 } =
      blackScholes({ spot: quantoForward, strike, volatility, years, interest: 0 });
    const scale = quantoConversion * Math.exp(-interest / 100 * years);
    return { call: scale * call, put: scale * put, quantoForward, quantoAdjustment, optionD1, optionD2 };
  }

  function dupireConstantVolatility({ spot, strike, years, volatility, interest, optionDividendYield }) {
    if (!(spot > 0 && strike > 0 && years > 0 && volatility > 0)) return {};

    const rate = interest / 100;
    const yieldRate = optionDividendYield / 100;
    const { sigma, d1, d2 } = optionTerms({ spot, strike, years, volatility, interest: interest - optionDividendYield });
    const discountedSpot = spot * Math.exp(-yieldRate * years);
    const discount = Math.exp(-rate * years);
    const stockLeg = discountedSpot * normalCdf(d1);
    const strikeLeg = strike * discount * normalCdf(d2);
    const call = Math.max(0, stockLeg - strikeLeg);
    const dupireStrikeSlope = -discount * normalCdf(d2);
    const dupireStrikeCurvature = discount * normalDensity(d2) / (strike * sigma * Math.sqrt(years));
    const diffusionTerm = discountedSpot * normalDensity(d1) * sigma / (2 * Math.sqrt(years));
    const dupireMaturitySlope = diffusionTerm + rate * strikeLeg - yieldRate * stockLeg;
    // On this known surface the carry terms cancel analytically, including deep in the wings.
    const variance = 2 * diffusionTerm / (strike * (strike * dupireStrikeCurvature));
    return { call, dupireRecoveredVolatility: Number.isFinite(variance) ? 100 * Math.sqrt(variance) : undefined,
      dupireStrikeSlope, dupireStrikeCurvature, dupireMaturitySlope };
  }

  function mertonCredit(parameters) {
    const { spot, strike, volatility, years, interest, assetDrift } = parameters;
    if (!(spot >= 0 && strike > 0 && volatility >= 0 && years >= 0) ||
        !Number.isFinite(interest) || !Number.isFinite(assetDrift)) return {};

    const risklessDebt = strike * Math.exp(-interest / 100 * years);
    const deterministic = years === 0 || volatility === 0 || spot === 0;
    const { d1, d2 } = deterministic ? {} : optionTerms(parameters);
    const physicalD2 = deterministic ? undefined : optionTerms({ ...parameters, interest: assetDrift }).d2;
    const equity = deterministic ? Math.max(0, spot - risklessDebt) : blackScholes(parameters).call;
    const debt = deterministic ? Math.min(spot, risklessDebt)
      : Math.min(spot, risklessDebt, spot * normalCdf(-d1) + risklessDebt * normalCdf(d2));
    const riskNeutralDefault = deterministic ? Number(spot < risklessDebt) : normalCdf(-d2);
    const physicalDefault = deterministic ? Number(spot < strike * Math.exp(-assetDrift / 100 * years)) : normalCdf(-physicalD2);
    return {
      mertonEquityValue: equity,
      mertonDebtValue: debt,
      mertonRiskNeutralDefault: 100 * riskNeutralDefault,
      mertonPhysicalDefault: 100 * physicalDefault,
      mertonD1: d1,
      mertonD2: d2,
      mertonPhysicalDistance: physicalD2,
      mertonCreditSpread: debt > 0 && years > 0 ? -100 * Math.log(debt / risklessDebt) / years : undefined
    };
  }

  function blackScholesPde(parameters) {
    const { spot, strike, years, volatility } = parameters;
    if (spot === 0 || years === 0 || volatility === 0) return {};

    const { rate, sigma, d1, d2 } = optionTerms(parameters);
    const delta = normalCdf(d1);
    const discountedStrike = strike * Math.exp(-rate * years) * normalCdf(d2);
    const diffusionTerm = spot * sigma * normalDensity(d1) / (2 * Math.sqrt(years));
    const timeTerm = -diffusionTerm - rate * discountedStrike;
    const driftTerm = rate * spot * delta;
    const discountTerm = -rate * (spot * delta - discountedStrike);
    const residual = timeTerm + diffusionTerm + driftTerm + discountTerm;
    return {
      timeTerm, diffusionTerm, driftTerm, discountTerm,
      pdeResidual: Math.abs(residual) < 1e-12 ? 0 : residual
    };
  }

  function optionGreeks(parameters) {
    const { spot, strike, years, volatility } = parameters;
    if (spot === 0 || years === 0 || volatility === 0) return {};

    const { rate, sigma, d1, d2 } = optionTerms(parameters);
    const density = normalDensity(d1);
    const rootYears = Math.sqrt(years);
    const discountedStrike = strike * Math.exp(-rate * years);
    const diffusionDecay = -spot * density * sigma / (2 * rootYears);
    const vega = spot * density * rootYears / 100;
    const gamma = density / (spot * sigma * rootYears);
    return {
      callDelta: normalCdf(d1),
      putDelta: -normalCdf(-d1),
      gamma,
      vega,
      vomma: vega * (d1 * d2 / sigma) / 100,
      zomma: gamma * ((d1 * d2 - 1) / sigma) / 100,
      callTheta: diffusionDecay - rate * discountedStrike * normalCdf(d2),
      putTheta: diffusionDecay + rate * discountedStrike * normalCdf(-d2),
      callRho: years * discountedStrike * normalCdf(d2) / 100,
      putRho: -years * discountedStrike * normalCdf(-d2) / 100
    };
  }

  function optionPortfolioGreeks({ optionBook, optionStockShares, spot, volatility, interest }) {
    if (!(spot > 0 && volatility > 0) || !optionBook.length || optionBook.length > 64 ||
        !optionBook.every(row => vectorMatches(row, 5) && (row[0] === 1 || row[0] === -1) &&
          row[1] > 0 && row[2] > 0 && row[4] > 0)) return {};

    let optionBookDelta = 0;
    let optionBookGamma = 0;
    for (const [kind, strike, years, contracts, multiplier] of optionBook) {
      if (contracts === 0) continue;

      const { callDelta, putDelta, gamma } = optionGreeks({ spot, strike, years, volatility, interest });
      const units = contracts * multiplier;
      optionBookDelta += units * (kind === 1 ? callDelta : putDelta);
      optionBookGamma += units * gamma;
    }
    const optionTotalDelta = optionStockShares + optionBookDelta;
    return { optionBookDelta, optionBookGamma, optionTotalDelta,
      optionNeutralizingShares: -optionTotalDelta, optionGammaDollars: 0.01 * spot * spot * optionBookGamma };
  }

  function optionGammaEstimate(parameters) {
    const { spot, optionSpotBump } = parameters;
    const greeks = optionGreeks(parameters);
    if (!(optionSpotBump > 0 && optionSpotBump < spot)) return greeks;

    const smaller = optionGreeks({ ...parameters, spot: spot - optionSpotBump }).callDelta;
    const larger = optionGreeks({ ...parameters, spot: spot + optionSpotBump }).callDelta;
    return { ...greeks, estimatedOptionGamma: (larger - smaller) / (2 * optionSpotBump) };
  }

  function optionPriceApproximation(parameters) {
    const { spot, optionReferenceSpot } = parameters;
    const reference = { ...parameters, spot: optionReferenceSpot };
    const { call: referenceCall } = blackScholes(reference);
    const { callDelta, gamma } = optionGreeks(reference);
    const difference = spot - optionReferenceSpot;
    const optionLinearApproximation = referenceCall + callDelta * difference;
    return { call: blackScholes(parameters).call, optionLinearApproximation,
      optionQuadraticApproximation: optionLinearApproximation + gamma * difference ** 2 / 2 };
  }

  function optionLattice({ spot, strike, volatility, years, interest, timeSteps, optionDividendYield = 0 }, span) {
    if (!(spot >= 0 && strike > 0 && years >= 0 && volatility >= 0 && Number.isSafeInteger(timeSteps) && timeSteps >= 1 && timeSteps <= 100)) return {};

    const rate = interest / 100;
    const yieldRate = optionDividendYield / 100;
    const duration = years / timeSteps;
    if (volatility === 0 || years === 0) {
      const exercisePayoffs = Array.from({ length: timeSteps + 1 }, (_, step) => {
        const time = step * duration;
        return spot * Math.exp(-yieldRate * time) - strike * Math.exp(-rate * time);
      });
      return {
        europeanCall: Math.max(0, exercisePayoffs.at(-1)), europeanPut: Math.max(0, -exercisePayoffs.at(-1)),
        americanCall: Math.max(0, ...exercisePayoffs), americanPut: Math.max(0, -Math.min(...exercisePayoffs)),
        latticeTimeStep: duration, latticeUpFactor: 1, latticeDownFactor: 1
      };
    }

    const substep = duration / span;
    const stepMove = volatility / 100 * Math.sqrt(substep);
    const probability = Math.expm1((rate - yieldRate) * substep + stepMove) / Math.expm1(2 * stepMove);
    if (!(probability > 0 && probability < 1)) return {};

    const lower = 1 - probability;
    const weights = span === 1 ? [lower, probability] : [lower ** 2, 2 * lower * probability, probability ** 2];
    const discount = Math.exp(-rate * duration);
    const premiums = direction => {
      const payoff = (step, node) => {
        const stock = spot * Math.exp((2 * node - step * span) * stepMove);
        return Math.max(0, direction * (stock - strike));
      };
      const european = Array.from({ length: timeSteps * span + 1 }, (_, node) => payoff(timeSteps, node));
      const american = european.slice();
      const continuation = (values, node) =>
        discount * weights.reduce((value, weight, branch) => value + weight * values[node + branch], 0);
      for (let step = timeSteps - 1; step >= 0; step--) {
        for (let node = 0; node <= step * span; node++) {
          european[node] = continuation(european, node);
          american[node] = Math.max(continuation(american, node), payoff(step, node));
        }
      }
      return [european[0], american[0]];
    };
    const [europeanCall, americanCall] = premiums(1);
    const [europeanPut, americanPut] = premiums(-1);
    return {
      europeanCall, europeanPut, americanCall, americanPut,
      latticeTimeStep: duration, latticeUpFactor: Math.exp(stepMove * span), latticeDownFactor: Math.exp(-stepMove * span),
      latticeUpProbability: weights.at(-1), latticeDownProbability: weights[0],
      latticeMiddleFactor: span === 2 ? 1 : undefined, latticeMiddleProbability: span === 2 ? weights[1] : undefined,
      latticeSubstepProbability: span === 2 ? probability : undefined
    };
  }

  const optionFields = [
    { id: 'spot', value: 100, min: 0, max: 300, step: 1 },
    { id: 'strike', value: 100, min: 1, max: 300, step: 1 },
    { id: 'volatility', label: 'annualVolatility', value: 20, min: 0, max: 150, step: 1 },
    { id: 'years', value: 1, min: 0, max: 5, step: 0.05 },
    { id: 'interest', value: 5, min: -10, max: 25, step: 0.25 }
  ];
  const optionDomain = ({ spot, strike }) => [0, 2 * Math.max(spot, strike)];
  const optionDividendYieldField = { id: 'optionDividendYield', value: 0, min: 0, max: 30, step: 0.25 };
  const timeStepsField = { id: 'timeSteps', value: 3, min: 1, max: 100 };
  const latticeOptionChart = {
    outputs: ['europeanCall', 'europeanPut', 'americanCall', 'americanPut'],
    readouts: ['latticeTimeStep', 'latticeUpFactor', 'latticeDownFactor', 'latticeUpProbability', 'latticeDownProbability'],
    horizontal: 'spot',
    domain: optionDomain,
    steps: 100,
    numberOptions: { maximumFractionDigits: 4 },
    outputNumberOptions: { maximumSignificantDigits: 8 }
  };

  function bearCallPayoff({ expirySpot, bearShortStrike, bearLongStrike, bearShortPremium, bearLongPremium, contractUnits }) {
    const credit = bearShortPremium - bearLongPremium;
    const width = bearLongStrike - bearShortStrike;
    if (!(expirySpot >= 0 && bearShortStrike > 0 && width > 0 && bearLongPremium >= 0 &&
          credit >= 0 && credit <= width && contractUnits > 0)) return {};

    return {
      bearCallPnl: contractUnits * (credit - Math.min(width, Math.max(0, expirySpot - bearShortStrike))),
      bearCallGain: contractUnits * credit, bearCallLoss: contractUnits * (width - credit),
      bearCallBreakEven: bearShortStrike + credit
    };
  }
  const europeanOptions = {
    fields: optionFields, horizontal: 'spot', domain: optionDomain,
    readouts: ['optionD1', 'optionD2'], calculate: blackScholes
  };
  const europeanGreeks = { ...europeanOptions, readouts: [], numberOptions: { maximumFractionDigits: 4 }, calculate: optionGreeks };

  function forwardOptionModel(normal) {
    const minimum = normal ? {} : { min: 0 };
    return {
      fields: [
        { id: 'forwardPrice', type: 'number', value: 100, ...minimum },
        { id: 'forwardStrike', type: 'number', value: 100, ...minimum },
        normal ? { id: 'forwardNormalVolatility', type: 'number', value: 20, min: 0 } : optionFields[2],
        optionFields[3],
        { id: 'forwardDiscount', type: 'number', value: 0.95, min: 0 },
        { id: 'forwardPayoffScale', type: 'number', value: 1, min: 0 }
      ],
      horizontal: 'forwardPrice',
      domain: ({ forwardPrice, forwardStrike }) => {
        const span = Math.max(Math.abs(forwardPrice - forwardStrike), Math.abs(forwardStrike) / 2, 0.01);
        const left = Math.min(forwardPrice, forwardStrike - span);
        return [normal ? left : Math.max(0, left), Math.max(forwardPrice, forwardStrike + span), 120];
      },
      breakpoints: ({ forwardStrike }) => [forwardStrike],
      outputs: ['call', 'put'],
      readouts: normal ? ['forwardNormalMoneyness'] : ['optionD1', 'optionD2'],
      calculate: parameters => priceForwardOptions(parameters, normal),
      outputNumberOptions: { maximumSignificantDigits: 8 }
    };
  }

  const growthExample = [10000, 11000, 12100, 13310, 14641, 16105.10];

  function compoundRate(initial, final, years) {
    if (!(initial > 0) || !(final >= 0) || !(years > 0)) return NaN;

    return Math.expm1((Math.log(final) - Math.log(initial)) / years);
  }

  function periodicLogGrowth(rate, compoundsPerYear) {
    return compoundsPerYear * Math.log1p(rate / compoundsPerYear);
  }

  function annualGrowth(parameters) {
    const { period } = parameters;
    const values = growthExample.slice(0, period + 1).map((_, year) => parameters['value' + year]);
    const returns = values.slice(1).map((current, index) => values[index] > 0 ? current / values[index] - 1 : NaN);
    if (returns.some(rate => !Number.isFinite(rate))) return {};

    const average = returns.reduce((total, rate) => total + rate, 0) / period;
    const compound = compoundRate(values[0], values[period], period);
    return { annualGrowth: 100 * returns.at(-1), aagr: 100 * average, cagr: 100 * compound };
  }

  function adjustedPresentValue(parameters) {
    const { period, cashFlow, cashGrowth, unleveredRate, debtPrincipal, debtRate, corporateTax, financingEffects } = parameters;
    if (!Object.values(parameters).every(Number.isFinite)) return {};

    const operatingDiscount = 1 + unleveredRate / 100;
    const debtDiscount = 1 + debtRate / 100;
    const annualShield = debtPrincipal * debtRate / 100 * corporateTax / 100;
    let baseValue = 0;
    let taxShieldValue = 0;
    let presentOperatingCashFlow = 0;
    let presentTaxShield = 0;
    for (let year = 1; year <= period; year++) {
      presentOperatingCashFlow = cashFlow * (1 + cashGrowth / 100) ** (year - 1) / operatingDiscount ** year;
      presentTaxShield = annualShield / debtDiscount ** year;
      baseValue += presentOperatingCashFlow;
      taxShieldValue += presentTaxShield;
    }
    return {
      baseValue, taxShieldValue, adjustedPresentValue: baseValue + taxShieldValue + financingEffects,
      presentOperatingCashFlow, presentTaxShield, annualShield
    };
  }

  function cashFlowBond({ bondCashFlows, bondPaymentsPerYear, bondYield }) {
    if (!bondCashFlows.length || bondCashFlows.length > 360 ||
        !bondCashFlows.every(flow => Number.isFinite(flow) && flow >= 0) ||
        !Number.isSafeInteger(bondPaymentsPerYear) || bondPaymentsPerYear < 1) return {};

    const periodicYield = bondYield / (100 * bondPaymentsPerYear);
    if (!(Number.isFinite(periodicYield) && periodicYield > -1)) return {};

    const logDiscount = -Math.log1p(periodicYield);
    const presentValues = bondCashFlows.map((flow, index) =>
      flow > 0 ? flow * Math.exp(logDiscount * (index + 1)) : 0);
    const bondPrice = presentValues.reduce((sum, value) => sum + value, 0);
    if (!(Number.isFinite(bondPrice) && bondPrice > 0)) return {};

    let weightedTime = 0;
    let weightedCurvature = 0;
    let bondPriceDropBp = 0;
    const denominator = bondPaymentsPerYear * (1 + periodicYield);
    const basisPointShift = Math.log1p(0.0001 / denominator);
    presentValues.forEach((value, index) => {
      const payment = index + 1;
      const weight = value / bondPrice;
      weightedTime += payment * weight;
      weightedCurvature += payment * (payment + 1) * weight;
      bondPriceDropBp -= value * Math.expm1(-basisPointShift * payment);
    });
    const bondMacaulayDuration = weightedTime / bondPaymentsPerYear;
    const bondModifiedDuration = weightedTime / denominator;
    const bondAnalyticConvexity = weightedCurvature / denominator ** 2;
    const bondDollarDuration = bondModifiedDuration * bondPrice / 100;
    return {
      bondPrice, bondMacaulayDuration, bondModifiedDuration, bondAnalyticConvexity,
      bondDollarDuration, bondDv01: bondDollarDuration / 100, bondPriceDropBp
    };
  }

  function normalizedBondRisk(lower, upper, shift) {
    return {
      bondEffectiveDuration: (lower - upper) / (2 * shift),
      bondEffectiveConvexity: (lower + upper) / shift ** 2
    };
  }

  function effectiveBondRisk({ bondBasePrice, bondLowerYieldPrice, bondHigherYieldPrice, bondYieldShock }) {
    const shift = bondYieldShock / 10000;
    if (!(bondBasePrice > 0 && bondLowerYieldPrice >= 0 && bondHigherYieldPrice >= 0 && shift > 0)) return {};

    const lower = (bondLowerYieldPrice - bondBasePrice) / bondBasePrice;
    const upper = (bondHigherYieldPrice - bondBasePrice) / bondBasePrice;
    return normalizedBondRisk(lower, upper, shift);
  }

  const fxParityFields = [
    { id: 'fxSpotRate', type: 'number', value: 1.2, min: 0 },
    { id: 'fxQuoteRate', value: 2, min: -10, max: 50, step: 0.05 },
    { id: 'fxBaseRate', value: 1, min: -10, max: 50, step: 0.05 },
    { id: 'fxYears', value: 1, min: 0, max: 5, step: 0.05 }
  ];

  function simpleFxForward({ fxSpotRate, fxQuoteRate, fxBaseRate, fxYears }) {
    const baseGrowth = 1 + fxBaseRate * fxYears / 100;
    const quoteGrowth = 1 + fxQuoteRate * fxYears / 100;
    if (!(fxSpotRate > 0 && fxYears >= 0 && baseGrowth > 0 && quoteGrowth > 0)) return {};

    return { fxForwardSimple: fxSpotRate * quoteGrowth / baseGrowth, baseGrowth };
  }

  function fxForwardPrices(parameters) {
    const { fxSpotRate, fxQuoteRate, fxBaseRate, fxYears } = parameters;
    const { fxForwardSimple } = simpleFxForward(parameters);
    if (!(fxSpotRate > 0 && fxYears >= 0 && fxQuoteRate > -100 && fxBaseRate > -100)) return {};

    const annualDifference = Math.log1p(fxQuoteRate / 100) - Math.log1p(fxBaseRate / 100);
    return {
      fxForwardSimple,
      fxForwardAnnual: fxSpotRate * Math.exp(annualDifference * fxYears),
      fxForwardContinuous: fxSpotRate * Math.exp((fxQuoteRate - fxBaseRate) * fxYears / 100),
      fxForwardPoints: fxForwardSimple - fxSpotRate
    };
  }

  function coveredFxArbitrage(parameters) {
    const { fxForwardSimple, baseGrowth } = simpleFxForward(parameters);
    const { fxObservedForward, fxQuoteNotional, fxSpotRate } = parameters;
    if (!(fxForwardSimple > 0 && fxObservedForward > 0 && fxQuoteNotional >= 0)) return {};

    const quoteBorrowingProfit = fxQuoteNotional / fxSpotRate * baseGrowth * (fxObservedForward - fxForwardSimple);
    return { fxForwardSimple, quoteBorrowingProfit, baseBorrowingProfit: -quoteBorrowingProfit };
  }

  function impliedForwardRate({ nearSpotRate, farSpotRate, nearMaturity, farMaturity }) {
    if (!(nearMaturity >= 0 && farMaturity > nearMaturity && nearSpotRate > -100 && farSpotRate > -100)) return {};

    const farGrowth = Math.log1p(farSpotRate / 100);
    const nearGrowth = Math.log1p(nearSpotRate / 100);
    const forwardLogRate = farGrowth + nearMaturity * (farGrowth - nearGrowth) / (farMaturity - nearMaturity);
    return { forwardRate: 100 * Math.expm1(forwardLogRate) };
  }

  function fraSettlement({ fraPrincipal, fraResetRate, fraContractRate, fraDays, fraBasis }) {
    if (!(fraPrincipal >= 0 && fraDays > 0 && (fraBasis === 360 || fraBasis === 365))) return {};

    const fraction = fraDays / fraBasis;
    const reset = fraResetRate / 100;
    const factor = 1 + reset * fraction;
    if (!(factor > 0)) return {};

    const fraEndPayment = fraPrincipal * (reset - fraContractRate / 100) * fraction;
    return { fraEndPayment, fraStartPayment: fraEndPayment / factor };
  }

  const processDays = 365;
  const normalP95 = 1.6448536269514722;
  const processChart = {
    horizontal: 'processDay',
    domain: () => [0, processDays],
    outputs: ['processMean', 'processLowerPercentile', 'processUpperPercentile']
  };
  const processDay = { id: 'processDay', value: processDays, min: 0, max: processDays };
  const priceProcessFields = [
    { id: 'initialValue', type: 'number', value: 100, min: 0 },
    { id: 'driftRate', value: 5, min: -80, max: 80, step: 0.25 },
    { id: 'volatility', label: 'annualVolatility', value: 20, min: 0, max: 150 }
  ];
  const logJumpFields = [
    { id: 'jumpArrivalRate', value: 3, min: 0, max: 12, step: 0.25 },
    { id: 'jumpLogMean', value: -12, min: -50, max: 50 },
    { id: 'jumpLogDeviation', value: 18, min: 0, max: 50 }
  ];

  function geometricBrownianMotion({ initialValue, driftRate, volatility, processDay }) {
    const years = processDay / processDays;
    const drift = driftRate / 100;
    const diffusion = volatility / 100;
    const logMedian = (drift - diffusion ** 2 / 2) * years;
    const margin = normalP95 * diffusion * Math.sqrt(years);
    return {
      processMean: initialValue * Math.exp(drift * years),
      processLowerPercentile: initialValue * Math.exp(logMedian - margin),
      processUpperPercentile: initialValue * Math.exp(logMedian + margin)
    };
  }

  function mertonJumpDiffusion(parameters) {
    const { initialValue, driftRate, volatility, processDay, jumpArrivalRate, jumpLogMean, jumpLogDeviation } = parameters;
    if (jumpArrivalRate === 0 || processDay === 0 || (jumpLogMean === 0 && jumpLogDeviation === 0)) {
      return geometricBrownianMotion(parameters);
    }

    const years = processDay / processDays;
    const diffusion = volatility / 100;
    const jumpMean = jumpLogMean / 100;
    const jumpDeviation = jumpLogDeviation / 100;
    const expectedJump = Math.expm1(jumpMean + jumpDeviation ** 2 / 2);
    const poissonMean = jumpArrivalRate * years;
    const baseMean = (driftRate / 100 - jumpArrivalRate * expectedJump - diffusion ** 2 / 2) * years;
    const baseVariance = diffusion ** 2 * years;
    let weight = Math.exp(-poissonMean);
    let mass = 0;
    const components = [];
    for (let count = 0; count < 80; count++) {
      const mean = baseMean + count * jumpMean;
      const deviation = Math.sqrt(baseVariance + count * jumpDeviation ** 2);
      components.push({ weight, mean, deviation });
      mass += weight;
      if (count >= poissonMean && mass >= 1 - 1e-13) break;
      weight *= poissonMean / (count + 1);
    }

    const lower = Math.min(...components.map(({ mean, deviation }) => mean - 10 * deviation));
    const upper = Math.max(...components.map(({ mean, deviation }) => mean + 10 * deviation));
    const percentile = probability => {
      let low = lower;
      let high = upper;
      for (let step = 0; step < 42; step++) {
        const mid = (low + high) / 2;
        const cumulative = components.reduce((sum, { weight, mean, deviation }) => {
          const portion = deviation > 0 ? normalCdf((mid - mean) / deviation) : Number(mid >= mean);
          return sum + weight * portion;
        }, 0);
        if (cumulative >= probability) high = mid;
        else low = mid;
      }
      return initialValue * Math.exp(high);
    };
    return {
      processMean: initialValue * Math.exp(driftRate / 100 * years),
      processLowerPercentile: percentile(0.05),
      processUpperPercentile: percentile(0.95)
    };
  }

  function jumpOptionPrices({ spot, strike, years, interest, volatility, optionDividendYield,
    jumpArrivalRate, jumpLogMean, jumpLogDeviation }) {
    if (!(spot >= 0 && strike > 0 && years >= 0 && years <= 5 && volatility >= 0 &&
        jumpArrivalRate >= 0 && jumpArrivalRate <= 12 && Math.abs(jumpLogMean) <= 50 &&
        jumpLogDeviation >= 0 && jumpLogDeviation <= 50)) return {};

    const rate = interest / 100;
    const yieldRate = optionDividendYield / 100;
    const diffusionVariance = (volatility / 100) ** 2;
    const jumpMean = jumpLogMean / 100;
    const jumpVariance = (jumpLogDeviation / 100) ** 2;
    const meanJumpMultiplier = Math.exp(jumpMean + jumpVariance / 2);
    const jumpPremium = Math.expm1(jumpMean + jumpVariance / 2);
    const compensatedDrift = rate - yieldRate - jumpArrivalRate * jumpPremium;
    const countMean = jumpArrivalRate * years;
    const tiltedMean = countMean * meanJumpMultiplier;
    const largestMean = Math.max(countMean, tiltedMean);
    // Cover both Poisson tails, including the stock-weighted terms for positive jumps.
    const lastCount = Math.ceil(largestMean + 12 * Math.sqrt(largestMean + 1) + 16);
    const discountedSpot = spot * Math.exp(-yieldRate * years);
    const discountedStrike = strike * Math.exp(-rate * years);
    const base = Math.log(spot) - Math.log(strike) + (compensatedDrift - diffusionVariance / 2) * years;
    let probability = Math.exp(-countMean);
    let tiltedProbability = Math.exp(-tiltedMean);
    let call = 0;
    let put = 0;
    for (let count = 0; count <= lastCount; count++) {
      const variance = diffusionVariance * years + count * jumpVariance;
      const logMoneyness = base + count * jumpMean;
      const d2 = logMoneyness / Math.sqrt(variance);
      const d1 = d2 + Math.sqrt(variance);
      const callStock = variance > 0 ? normalCdf(d1) : Number(logMoneyness >= 0);
      const callStrike = variance > 0 ? normalCdf(d2) : callStock;
      const putStock = variance > 0 ? normalCdf(-d1) : 1 - callStock;
      const putStrike = variance > 0 ? normalCdf(-d2) : 1 - callStrike;
      const stockTerm = tiltedProbability * discountedSpot;
      const strikeTerm = probability * discountedStrike;
      call += stockTerm * callStock - strikeTerm * callStrike;
      put += strikeTerm * putStrike - stockTerm * putStock;
      probability *= countMean / (count + 1);
      tiltedProbability *= tiltedMean / (count + 1);
    }
    return { call: Math.max(0, call), put: Math.max(0, put), jumpCountMean: countMean,
      jumpMeanRelativeMove: 100 * jumpPremium, jumpCompensatedDrift: 100 * compensatedDrift };
  }

  const squareRootReversion = { id: 'squareRootReversion', value: 2, min: 0, max: 15, step: 0.05 };
  const pathSeed = { id: 'pathSeed', value: 42, min: 1, max: 1024 };

  function seededUniform(seed) {
    let state = seed;
    return () => {
      state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
      return (state + 0.5) / 4294967296;
    };
  }

  function normalPairs(uniform) {
    return () => {
      const radius = Math.sqrt(-2 * Math.log(uniform()));
      const angle = 2 * Math.PI * uniform();
      return [radius * Math.cos(angle), radius * Math.sin(angle)];
    };
  }

  const sdeGridSizes = { sde4: 4, sde8: 8, sde16: 16, sde32: 32, sde64: 64, sde128: 128, sde256: 256 };
  const brownianGridSize = 256;

  function prepareGeometricSde(parameters) {
    const { initialValue, driftRate, volatility, years, sdeGrid, pathSeed } = parameters;
    const steps = sdeGridSizes[sdeGrid];
    if (!(initialValue >= 0 && Number.isFinite(driftRate) && volatility >= 0 && years >= 0 &&
          steps && Number.isSafeInteger(pathSeed))) return parameters;

    const timeStep = years / steps;
    const drift = driftRate / 100;
    const diffusion = volatility / 100;
    const logDrift = drift - diffusion ** 2 / 2;
    const normals = normalPairs(seededUniform(pathSeed));
    const fineDeviation = Math.sqrt(years / brownianGridSize);
    const brownianPath = [0];
    for (let pair = 0; pair < brownianGridSize / 2; pair++) {
      for (const value of normals()) brownianPath.push(brownianPath.at(-1) + fineDeviation * value);
    }

    const stride = brownianGridSize / steps;
    let euler = initialValue;
    let milstein = initialValue;
    const sdeRows = [{ sdeEuler: euler, sdeMilstein: milstein, sdeExact: initialValue, sdeBrownian: 0, sdeElapsedYears: 0 }];
    for (let step = 1; step <= steps; step++) {
      const sdeBrownian = brownianPath[step * stride];
      const sdeIncrement = sdeBrownian - brownianPath[(step - 1) * stride];
      const sdeElapsedYears = step * timeStep;
      const multiplier = 1 + drift * timeStep + diffusion * sdeIncrement;
      euler *= multiplier;
      milstein *= multiplier + diffusion ** 2 / 2 * (sdeIncrement ** 2 - timeStep);
      const exact = initialValue * Math.exp(logDrift * sdeElapsedYears + diffusion * sdeBrownian);
      sdeRows.push({ sdeEuler: euler, sdeMilstein: milstein, sdeExact: exact, sdeBrownian, sdeIncrement, sdeElapsedYears });
    }
    return { ...parameters, sdeRows, sdeStepDeviation: Math.sqrt(timeStep), sdeLogDrift: 100 * logDrift };
  }

  function squareRootStep(state, target, speed, noise, shock) {
    const positive = Math.max(0, state);
    return state + speed * (target - positive) / processDays + noise * Math.sqrt(positive / processDays) * shock;
  }

  function hestonPath({ initialValue, driftRate, initialVolatility, longRunVolatility, squareRootReversion,
    varianceNoise, priceVarianceCorrelation, pathSeed }) {
    const normals = normalPairs(seededUniform(pathSeed));
    const targetVariance = (longRunVolatility / 100) ** 2;
    const correlation = priceVarianceCorrelation / 100;
    const independentWeight = Math.sqrt(1 - correlation ** 2);
    const drift = driftRate / 100;
    let state = (initialVolatility / 100) ** 2;
    let logPrice = Math.log(initialValue);
    const path = [{ simulatedPrice: initialValue, simulatedVolatility: initialVolatility }];

    for (let day = 1; day <= processDays; day++) {
      const [varianceShock, independentShock] = normals();
      const priceShock = correlation * varianceShock + independentWeight * independentShock;
      const variance = Math.max(0, state);
      logPrice += (drift - variance / 2) / processDays + Math.sqrt(variance / processDays) * priceShock;
      state = squareRootStep(state, targetVariance, squareRootReversion, varianceNoise, varianceShock);
      path.push({ simulatedPrice: Math.exp(logPrice), simulatedVolatility: 100 * Math.sqrt(Math.max(0, state)) });
    }
    return path;
  }

  const squareRootRateFields = [
    { id: 'currentShortRate', value: 5, min: 0, max: 30, step: 0.05 },
    { id: 'longRunShortRate', label: 'squareRootLongRunRate', value: 4, min: 0, max: 30, step: 0.05 },
    squareRootReversion,
    { id: 'squareRootRateNoise', value: 0.1, min: 0, max: 0.6, step: 0.005 }
  ];

  function squareRootRatePath({ currentShortRate, longRunShortRate, squareRootReversion, squareRootRateNoise, pathSeed }) {
    const normals = normalPairs(seededUniform(pathSeed));
    const rate = currentShortRate / 100;
    const target = longRunShortRate / 100;
    let state = rate;
    const path = [{ simulatedShortRate: currentShortRate, expectedShortRate: currentShortRate }];
    for (let day = 1; day <= processDays; day++) {
      state = squareRootStep(state, target, squareRootReversion, squareRootRateNoise, normals()[0]);
      const expected = rate + (target - rate) * -Math.expm1(-squareRootReversion * day / processDays);
      path.push({ simulatedShortRate: 100 * Math.max(0, state), expectedShortRate: 100 * expected });
    }
    return path;
  }

  function pathOverTime(fields, outputs, simulate) {
    return {
      ...processChart,
      fields: [...fields, pathSeed, processDay],
      outputs,
      prepareParameters: parameters => ({ ...parameters, path: simulate(parameters) }),
      calculate: parameters => (parameters.path ?? simulate(parameters))[Math.round(parameters.processDay)] ?? {}
    };
  }

  function poissonIncrement(mean, uniform) {
    const threshold = Math.exp(-mean);
    let chance = uniform();
    let count = 0;
    while (chance > threshold) {
      chance *= uniform();
      count++;
    }
    return count;
  }

  function compoundPoissonPath({ jumpArrivalRate, jumpLogMean, jumpLogDeviation, pathSeed }) {
    if (!(jumpArrivalRate >= 0 && jumpArrivalRate <= 12 && jumpLogDeviation >= 0)) return [];
    const uniform = seededUniform(pathSeed);
    const normals = normalPairs(uniform);
    let processLogValue = 0;
    let processJumpCount = 0;
    return Array.from({ length: processDays + 1 }, (_, day) => {
      if (day > 0) {
        const count = poissonIncrement(jumpArrivalRate / processDays, uniform);
        processJumpCount += count;
        if (count > 0) processLogValue += count * jumpLogMean + Math.sqrt(count) * jumpLogDeviation * normals()[0];
      }
      const expectedJumps = jumpArrivalRate * day / processDays;
      return { processLogValue, processLogMean: expectedJumps * jumpLogMean, processJumpCount,
        processLogVariance: expectedJumps * (jumpLogMean ** 2 + jumpLogDeviation ** 2) };
    });
  }

  function gammaVariate(shape, uniform, normals) {
    // Marsaglia and Tsang, with the power transform for shape below one.
    const adjusted = shape < 1 ? shape + 1 : shape;
    const center = adjusted - 1 / 3;
    const scale = 1 / Math.sqrt(9 * center);
    while (true) {
      const normal = normals()[0];
      const root = 1 + scale * normal;
      if (root <= 0) continue;

      const value = root ** 3;
      const draw = uniform();
      if (draw < 1 - 0.0331 * normal ** 4 ||
          Math.log(draw) < normal ** 2 / 2 + center * (1 - value + Math.log(value))) {
        return center * value * (shape < 1 ? uniform() ** (1 / shape) : 1);
      }
    }
  }

  function varianceGammaPath({ vgDrift, volatility, vgTimeVariance, pathSeed }) {
    if (!(vgTimeVariance >= 0.01 && vgTimeVariance <= 1 && volatility >= 0)) return [];
    const uniform = seededUniform(pathSeed);
    const normals = normalPairs(uniform);
    const shape = 1 / (processDays * vgTimeVariance);
    let processLogValue = 0;
    let vgOperationalTime = 0;
    return Array.from({ length: processDays + 1 }, (_, day) => {
      if (day > 0) {
        const increment = vgTimeVariance * gammaVariate(shape, uniform, normals);
        vgOperationalTime += increment;
        processLogValue += vgDrift * increment + volatility * Math.sqrt(increment) * normals()[0];
      }
      const time = day / processDays;
      return { processLogValue, processLogMean: vgDrift * time, vgOperationalTime,
        processLogVariance: (volatility ** 2 + vgDrift ** 2 * vgTimeVariance) * time };
    });
  }

  const varianceGammaFields = [
    { id: 'vgDrift', value: -8, min: -80, max: 80, step: 0.25 },
    priceProcessFields[2],
    { id: 'vgTimeVariance', value: 0.2, min: 0.01, max: 1, step: 0.01 }
  ];

  function varianceGammaPricePath(parameters) {
    const { initialValue, interest, vgDrift, volatility, vgTimeVariance } = parameters;
    const diffusion = volatility / 100;
    const adjustment = -vgTimeVariance * (vgDrift / 100 + diffusion ** 2 / 2);
    if (!(initialValue >= 0 && adjustment > -1)) return [];

    const vgMartingaleCorrection = Math.log1p(adjustment) / vgTimeVariance;
    return varianceGammaPath(parameters).map(({ processLogValue, vgOperationalTime }, day) => {
      const years = day / processDays;
      const growth = interest / 100 * years;
      return {
        simulatedPrice: initialValue * Math.exp(growth + vgMartingaleCorrection * years + processLogValue / 100),
        processMean: initialValue * Math.exp(growth), vgOperationalTime,
        vgMartingaleCorrection: 100 * vgMartingaleCorrection
      };
    });
  }

  function squareRootBondPrice({ currentShortRate, longRunShortRate, squareRootReversion, squareRootRateNoise, bondMaturity }) {
    const rate = currentShortRate / 100;
    const target = longRunShortRate / 100;
    const speed = squareRootReversion;
    const noise = squareRootRateNoise;
    const time = bondMaturity;
    if (noise === 0) {
      const exposure = speed === 0 ? time : -Math.expm1(-speed * time) / speed;
      return { cirBondPrice: 100 * Math.exp(-rate * exposure - target * (time - exposure)) };
    }

    const gamma = Math.hypot(speed, Math.SQRT2 * noise);
    const difference = 2 * noise ** 2 / (gamma + speed);
    const decay = -Math.expm1(-gamma * time);
    const fraction = -difference * decay / (2 * gamma);
    const exposure = decay / (gamma * (1 + fraction));
    const logIntercept = 2 * speed * target / noise ** 2 * (-difference * time / 2 - Math.log1p(fraction));
    return { cirBondPrice: 100 * Math.exp(logIntercept - exposure * rate) };
  }

  function ornsteinUhlenbeck({ initialValue, longRunLevel, meanReversion, noiseScale, processDay }) {
    const years = processDay / processDays;
    const movement = -Math.expm1(-meanReversion * years);
    const mean = initialValue + (longRunLevel - initialValue) * movement;
    const varianceFactor = meanReversion === 0 ? years : -Math.expm1(-2 * meanReversion * years) / (2 * meanReversion);
    const margin = normalP95 * noiseScale * Math.sqrt(varianceFactor);
    return {
      processMean: mean,
      processLowerPercentile: mean - margin,
      processUpperPercentile: mean + margin
    };
  }

  function vasicekBondPrice({ currentShortRate, longRunShortRate, meanReversion, shortRateNoise, bondMaturity }) {
    const rate = currentShortRate / 100;
    const level = longRunShortRate / 100;
    const variance = (shortRateNoise / 100) ** 2;
    const years = bondMaturity;
    if (meanReversion === 0) {
      return { vasicekPrice: 100 * Math.exp(-rate * years + variance * years ** 3 / 6) };
    }

    const duration = -Math.expm1(-meanReversion * years) / meanReversion;
    const longYield = level - variance / (2 * meanReversion ** 2);
    const logDiscount = (duration - years) * longYield - variance * duration ** 2 / (4 * meanReversion) - duration * rate;
    return { vasicekPrice: 100 * Math.exp(logDiscount) };
  }

  function shortRateExposure(speed, time) {
    return speed === 0 ? time : -Math.expm1(-speed * time) / speed;
  }

  function integratedShortRateWeights(speed, time, exposure) {
    const scaled = speed * time;
    if (scaled < 0.01) {
      // Taylor expansions keep the two integrals defined at zero mean reversion.
      const meanWeight = time ** 2 * (1 / 2 - scaled / 6 + scaled ** 2 / 24 - scaled ** 3 / 120 + scaled ** 4 / 720);
      const varianceWeight = time ** 3 * (1 / 3 - scaled / 4 + 7 * scaled ** 2 / 60 - scaled ** 3 / 24 + 31 * scaled ** 4 / 2520);
      return { meanWeight, varianceWeight };
    }
    return {
      meanWeight: (time - exposure) / speed,
      varianceWeight: (time - 2 * exposure + shortRateExposure(2 * speed, time)) / speed ** 2
    };
  }

  function hullWhiteState({ currentShortRate, meanReversion, hwTheta, hwVolatility, hwYears }) {
    if (!(Number.isFinite(currentShortRate) && Number.isFinite(meanReversion) && meanReversion >= 0 &&
        hwYears >= 0 && hwYears <= 30) || !validSample(hwTheta) || !validSample(hwVolatility) ||
        hwVolatility.some(noise => noise < 0)) return {};

    let rateMean = currentShortRate / 100;
    let rateVariance = 0;
    let accumulatedMean = 0;
    let accumulatedVariance = 0;
    let covariance = 0;
    for (let year = 0; year < hwYears; year++) {
      const length = Math.min(1, hwYears - year);
      const theta = hwTheta[Math.min(year, hwTheta.length - 1)] / 100;
      const noiseVariance = (hwVolatility[Math.min(year, hwVolatility.length - 1)] / 100) ** 2;
      const decay = Math.exp(-meanReversion * length);
      const exposure = shortRateExposure(meanReversion, length);
      const { meanWeight, varianceWeight } = integratedShortRateWeights(meanReversion, length, exposure);

      // Propagate the short rate and its accumulated integral with their shared Brownian shocks.
      accumulatedMean += exposure * rateMean + theta * meanWeight;
      accumulatedVariance += 2 * exposure * covariance + exposure ** 2 * rateVariance + noiseVariance * varianceWeight;
      covariance = decay * (covariance + exposure * rateVariance) + noiseVariance * exposure ** 2 / 2;
      rateMean = decay * rateMean + theta * exposure;
      rateVariance = decay ** 2 * rateVariance + noiseVariance * shortRateExposure(2 * meanReversion, length);
    }
    const standardDeviation = Math.sqrt(rateVariance);
    const hwExposure = shortRateExposure(meanReversion, hwYears);
    const logDiscount = -accumulatedMean + accumulatedVariance / 2;
    return {
      processMean: 100 * rateMean,
      processLowerPercentile: 100 * (rateMean - normalP95 * standardDeviation),
      processUpperPercentile: 100 * (rateMean + normalP95 * standardDeviation),
      hwDeviation: 100 * standardDeviation,
      hwBondPrice: 100 * Math.exp(logDiscount),
      hwIntercept: Math.exp(logDiscount + hwExposure * currentShortRate / 100),
      hwExposure
    };
  }

  const hullWhiteModel = {
    fields: [
      { id: 'currentShortRate', type: 'number', value: 3 },
      { id: 'meanReversion', label: 'hwSpeed', type: 'number', value: 0.4, min: 0, max: 20 },
      { id: 'hwTheta', type: 'series', value: '1.4\n1.8\n1.2' },
      { id: 'hwVolatility', type: 'series', value: '0.8\n1.2\n1' },
      { id: 'hwYears', value: 5, min: 0, max: 30, step: 0.25 }
    ],
    horizontal: 'hwYears',
    domain: () => [0, 30, 120],
    calculate: hullWhiteState,
    outputNumberOptions: { maximumFractionDigits: 6 }
  };

  function hjmForwardRate({ initialForwardRate, meanReversion, hjmVolatility, hjmMaturity, hjmYears }) {
    if (!(Number.isFinite(initialForwardRate) && meanReversion >= 0 && hjmVolatility >= 0 &&
        hjmYears >= 0 && hjmYears <= hjmMaturity)) return {};

    const variance = (hjmVolatility / 100) ** 2;
    const remaining = hjmMaturity - hjmYears;
    const decay = Math.exp(-meanReversion * remaining);
    const exposure = shortRateExposure(meanReversion, remaining);
    const initialExposure = shortRateExposure(meanReversion, hjmMaturity);
    const integratedDrift = variance * decay * shortRateExposure(meanReversion, hjmYears) * (exposure + initialExposure) / 2;
    const deviation = Math.sqrt(variance * shortRateExposure(2 * meanReversion, hjmYears)) * decay;
    const mean = initialForwardRate + 100 * integratedDrift;
    const margin = 100 * normalP95 * deviation;
    return {
      processMean: mean,
      processLowerPercentile: mean - margin,
      processUpperPercentile: mean + margin,
      hjmDrift: 100 * variance * decay * exposure,
      hjmInstantVolatility: hjmVolatility * decay
    };
  }

  function marketForwardRate({ initialForwardRate, marketForwardDrift, marketForwardLoadings, marketForwardYears }) {
    if (!(initialForwardRate > 0 && Number.isFinite(marketForwardDrift) && marketForwardYears >= 0) ||
        !validSample(marketForwardLoadings)) return {};

    const marketForwardVolatility = Math.hypot(...marketForwardLoadings);
    return {
      marketForwardVolatility,
      ...geometricBrownianMotion({
        initialValue: initialForwardRate,
        driftRate: marketForwardDrift,
        volatility: marketForwardVolatility,
        processDay: marketForwardYears * processDays
      })
    };
  }

  function covarianceFactor(matrix, size) {
    if (matrix.length !== size ||
        matrix.some((row, index) => row.length !== size || row[index] < 0 || !row.every(Number.isFinite))) return;

    const scale = Math.max(...matrix.flat().map(Math.abs));
    const tolerance = scale * 1e-10;
    const lower = matrix.map(row => row.map(() => 0));
    for (let i = 0; i < size; i++) {
      for (let j = 0; j <= i; j++) {
        if (Math.abs(matrix[i][j] - matrix[j][i]) > tolerance) return;

        let residual = matrix[i][j];
        for (let k = 0; k < j; k++) residual -= lower[i][k] * lower[j][k];

        if (i === j) {
          if (residual < -tolerance) return;
          lower[i][j] = Math.sqrt(Math.max(0, residual));
        } else if (lower[j][j] > 0) {
          lower[i][j] = residual / lower[j][j];
        } else if (Math.abs(residual) > tolerance) {
          return;
        }
      }
    }
    return lower;
  }

  function validCovariance(matrix, size) {
    return Boolean(covarianceFactor(matrix, size));
  }

  function transposeMatrix(matrix) {
    return matrix[0].map((_, index) => matrix.map(row => row[index]));
  }

  function multiplyMatrices(left, right) {
    const columns = transposeMatrix(right);
    return left.map(row => columns.map(column => row.reduce((sum, entry, index) => sum + entry * column[index], 0)));
  }

  function combineMatrices(first, second, sign = 1) {
    return first.map((row, i) => row.map((value, j) => value + sign * second[i][j]));
  }

  function covarianceProduct(matrix, covariance) {
    return multiplyMatrices(multiplyMatrices(matrix, covariance), transposeMatrix(matrix));
  }

  function solveCovariance(factor, values) {
    const size = values.length;
    const result = values.slice();
    for (let row = 0; row < size; row++) {
      for (let col = 0; col < row; col++) result[row] -= factor[row][col] * result[col];
      result[row] /= factor[row][row];
    }
    for (let row = size - 1; row >= 0; row--) {
      for (let col = row + 1; col < size; col++) result[row] -= factor[col][row] * result[col];
      result[row] /= factor[row][row];
    }
    return result;
  }

  function vectorMatches(values, size) {
    return values.length === size && values.every(Number.isFinite);
  }

  function matrixMatches(values, rows, columns) {
    return values.length === rows && values.every(row => vectorMatches(row, columns));
  }

  function stateSpaceStep({ kalmanState, kalmanTransition, kalmanControl, kalmanObservation,
    stateSpaceProcessNoise, stateSpaceObservationNoise, stateSpaceNoiseScale }) {
    const states = kalmanState.length;
    const observations = kalmanObservation.length;
    if (!(states >= 1 && states <= 4 && observations >= 1 && observations <= 4) ||
        !kalmanState.every(Number.isFinite) || !vectorMatches(kalmanControl, states) ||
        !matrixMatches(kalmanTransition, states, states) || !matrixMatches(kalmanObservation, observations, states) ||
        !vectorMatches(stateSpaceProcessNoise, states) || !vectorMatches(stateSpaceObservationNoise, observations)) return {};

    const estimate = multiplyMatrices(kalmanTransition, kalmanState.map(value => [value]));
    const stateSpaceState = estimate.map(([value], index) =>
      [value + kalmanControl[index] + stateSpaceNoiseScale * stateSpaceProcessNoise[index]]);
    const stateSpaceObservations = multiplyMatrices(kalmanObservation, stateSpaceState).map(([value], index) =>
      [value + stateSpaceNoiseScale * stateSpaceObservationNoise[index]]);
    return {
      stateSpaceFirstState: stateSpaceState[0][0],
      stateSpaceFirstObservation: stateSpaceObservations[0][0],
      stateSpaceState, stateSpaceObservations
    };
  }

  function matrixReadouts(ids) {
    return Object.fromEntries(ids.map(id => [
      id, ({ result, numbers }) => result[id]?.map(row =>
        '[' + row.map(value => Number.isFinite(value) ? numbers.format(value) : '—').join('  ') + ']').join('  ') ?? '—'
    ]));
  }

  function probabilityVector(values) {
    return values.every(value => Number.isFinite(value) && value >= 0 && value <= 1) &&
      Math.abs(values.reduce((sum, value) => sum + value, 0) - 1) <= 1e-9;
  }

  function probabilityMatrix(values, rows, columns) {
    return values.length === rows && values.every(row => row.length === columns && probabilityVector(row));
  }

  function normalizeProbability(values) {
    const total = values.reduce((sum, value) => sum + value, 0);
    return values.map(value => value / total);
  }

  function validMarkovChain(transition, initial) {
    const size = initial.length;
    return size >= 2 && size <= 6 && probabilityVector(initial) &&
      probabilityMatrix(transition, size, size);
  }

  function prepareMarkovChain(parameters) {
    const { markovTransitions, markovInitial } = parameters;
    if (!validMarkovChain(markovTransitions, markovInitial)) return parameters;

    const transitions = markovTransitions.map(normalizeProbability);
    const markovHistory = [normalizeProbability(markovInitial)];
    for (let step = 1; step <= 60; step++) {
      markovHistory.push(multiplyMatrices([markovHistory.at(-1)], transitions)[0]);
    }
    return { ...parameters, markovHistory };
  }

  function prepareHiddenMarkov(parameters) {
    const { markovTransitions, markovInitial, hmmEmissions, hmmObservations } = parameters;
    const symbols = hmmEmissions[0]?.length;
    if (!validMarkovChain(markovTransitions, markovInitial) || !(symbols >= 2 && symbols <= 8) ||
        !probabilityMatrix(hmmEmissions, markovInitial.length, symbols) ||
        !hmmObservations.length || hmmObservations.length > 128 ||
        !hmmObservations.every(value => Number.isInteger(value) && value >= 1 && value <= symbols)) return parameters;

    const transitions = markovTransitions.map(normalizeProbability);
    const emissions = hmmEmissions.map(normalizeProbability);
    const hmmHistory = [];
    let prior = normalizeProbability(markovInitial);
    let likelihood = 0;
    for (const observation of hmmObservations) {
      const weights = prior.map((probability, state) => Math.log(probability) + Math.log(emissions[state][observation - 1]));
      const peak = Math.max(...weights);
      if (!Number.isFinite(peak)) break;

      const scaled = weights.map(weight => Math.exp(weight - peak));
      const mass = scaled.reduce((sum, weight) => sum + weight, 0);
      const posterior = scaled.map(weight => weight / mass);
      likelihood += peak + Math.log(mass);
      hmmHistory.push({ prior, posterior, likelihood });
      prior = multiplyMatrices([posterior], transitions)[0];
    }
    return { ...parameters, hmmHistory };
  }

  function decisionActionValues(values, transitions, rewards, discount) {
    return rewards.map((reward, state) => reward.map((cash, action) => cash + discount *
      transitions[action][state].reduce((sum, probability, nextState) => sum + probability * values[nextState], 0)));
  }

  function prepareDecisionProcess(parameters) {
    const { mdpFirstTransitions, mdpSecondTransitions, mdpRewards, mdpPolicy, mdpDiscount } = parameters;
    const states = mdpRewards.length;
    if (!(states >= 2 && states <= 6 && mdpDiscount >= 0 && mdpDiscount < 1) ||
        !matrixMatches(mdpRewards, states, 2) || !probabilityMatrix(mdpPolicy, states, 2) ||
        !probabilityMatrix(mdpFirstTransitions, states, states) || !probabilityMatrix(mdpSecondTransitions, states, states)) return parameters;

    const transitions = [mdpFirstTransitions.map(normalizeProbability), mdpSecondTransitions.map(normalizeProbability)];
    const policy = mdpPolicy.map(normalizeProbability);
    const underPolicy = (values, state) => policy[state][0] * values[0] + policy[state][1] * values[1];
    const system = policy.map((_, state) => {
      const row = policy.map((_, nextState) => Number(state === nextState) - mdpDiscount * underPolicy([
        transitions[0][state][nextState], transitions[1][state][nextState]
      ], state));
      return [...row, underPolicy(mdpRewards[state], state)];
    });
    const { leastSquaresCoefficients } = window.AlgopediaCharts;
    const mdpPolicyValues = leastSquaresCoefficients(system, states)?.[0];
    if (!mdpPolicyValues) return parameters;

    const mdpActionValues = decisionActionValues(mdpPolicyValues, transitions, mdpRewards, mdpDiscount);
    const mdpGreedyActions = mdpActionValues.map(([first, second]) => second > first ? 2 : 1);
    const zero = policy.map(() => 0);
    const mdpHistory = [{ policy: zero, optimal: zero }];
    for (let step = 1; step <= 100; step++) {
      const past = mdpHistory.at(-1);
      const policyStep = decisionActionValues(past.policy, transitions, mdpRewards, mdpDiscount).map(underPolicy);
      const optimalStep = decisionActionValues(past.optimal, transitions, mdpRewards, mdpDiscount).map(row => Math.max(...row));
      mdpHistory.push({ policy: policyStep, optimal: optimalStep });
    }
    return { ...parameters, mdpHistory, mdpPolicyValues, mdpActionValues, mdpGreedyActions };
  }

  function temporalDifferenceUpdates({ tdCurrentValue, tdNextValue, tdCurrentActionValue, tdNextActionValues,
    tdNextAction, tdReward, mdpDiscount, tdLearningRate }) {
    if (!validSample(tdNextActionValues) || !Number.isInteger(tdNextAction) ||
        tdNextAction < 1 || tdNextAction > tdNextActionValues.length) return {};

    const tdValueTarget = tdReward + mdpDiscount * tdNextValue;
    const tdSarsaTarget = tdReward + mdpDiscount * tdNextActionValues[tdNextAction - 1];
    const tdQLearningTarget = tdReward + mdpDiscount * Math.max(...tdNextActionValues);
    const update = (previous, target) => previous + tdLearningRate * (target - previous);
    return {
      tdUpdatedValue: update(tdCurrentValue, tdValueTarget),
      tdUpdatedSarsa: update(tdCurrentActionValue, tdSarsaTarget),
      tdUpdatedQLearning: update(tdCurrentActionValue, tdQLearningTarget),
      tdValueTarget, tdSarsaTarget, tdQLearningTarget
    };
  }

  function prepareGradientOptimization(parameters) {
    const { optimizerMethod, optimizerObservations, optimizerInitial, optimizerRate, optimizerBatchSize,
      optimizerDecay, optimizerSecondDecay } = parameters;
    if (!validSample(optimizerObservations) || !Number.isFinite(optimizerInitial)) return parameters;

    const count = optimizerObservations.length;
    const optimum = optimizerObservations.reduce((total, value) => total + value / count, 0);
    const loss = estimate => optimizerObservations.reduce((total, value) => total + (estimate - value) ** 2 / (2 * count), 0);
    const batchSize = optimizerMethod === 'optimizerFullGradient' ? count
      : optimizerMethod === 'optimizerStochastic' ? 1 : Math.min(count, optimizerBatchSize);
    let seed = 78;
    const batchMean = () => {
      if (batchSize === count) return optimum;

      const sample = optimizerObservations.slice();
      let sum = 0;
      for (let index = 0; index < batchSize; index++) {
        seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
        const selected = index + Math.floor(seed / 4294967296 * (count - index));
        [sample[index], sample[selected]] = [sample[selected], sample[index]];
        sum += sample[index] / batchSize;
      }
      return sum;
    };
    const epsilon = 1e-8;
    let estimate = optimizerInitial;
    let velocity = 0;
    let moment = 0;
    let square = 0;
    const training = [{ optimizerEstimate: estimate, optimizerLoss: loss(estimate) }];
    for (let step = 1; step <= 120; step++) {
      const extrapolated = optimizerMethod === 'optimizerNesterov' ? estimate - optimizerDecay * velocity : estimate;
      const gradient = extrapolated - batchMean();
      let update = optimizerRate * gradient;
      switch (optimizerMethod) {
        case 'optimizerMomentum':
        case 'optimizerNesterov':
          velocity = optimizerDecay * velocity + update;
          update = velocity;
          break;
        case 'optimizerAdaGrad':
          square += gradient ** 2;
          update /= Math.sqrt(square + epsilon);
          break;
        case 'optimizerRmsProp':
          square = optimizerDecay * square + (1 - optimizerDecay) * gradient ** 2;
          update /= Math.sqrt(square + epsilon);
          break;
        case 'optimizerAdam': {
          moment = optimizerDecay * moment + (1 - optimizerDecay) * gradient;
          square = optimizerSecondDecay * square + (1 - optimizerSecondDecay) * gradient ** 2;
          const correctedMoment = moment / (1 - optimizerDecay ** step);
          const correctedSquare = square / (1 - optimizerSecondDecay ** step);
          update = optimizerRate * correctedMoment / (Math.sqrt(correctedSquare) + epsilon);
          break;
        }
      }
      estimate -= update;
      training.push({ optimizerEstimate: estimate, optimizerLoss: loss(estimate), optimizerGradient: gradient });
    }
    return { ...parameters, training, optimizerOptimum: optimum };
  }

  function preparePositionLoss(parameters) {
    const { positionScenarioReturns } = parameters;
    if (!validSample(positionScenarioReturns)) return parameters;

    const positionExpectedReturn = positionScenarioReturns.reduce((total, outcome) =>
      total + outcome / positionScenarioReturns.length, 0);
    return { ...parameters, positionExpectedReturn };
  }

  function penalizedPositionLoss({ positionScenarioReturns, positionExpectedReturn, lossScenario, positionSize, positionPenalty }) {
    if (!Number.isFinite(positionExpectedReturn)) return {};

    const outcome = positionScenarioReturns[Math.min(lossScenario, positionScenarioReturns.length) - 1];
    const penalty = positionPenalty * positionSize ** 2;
    return {
      positionScenarioLoss: penalty - outcome * positionSize,
      positionExpectedLoss: penalty - positionExpectedReturn * positionSize
    };
  }

  function fibonacciPriceModel(extension) {
    const limit = extension ? 423.6 : 100;
    const fields = [
      { id: 'fibStartPrice', type: 'number', value: 75 },
      { id: 'fibEndPrice', type: 'number', value: 100 }
    ];
    if (extension) fields.push({ id: 'fibProjectionBase', type: 'number', value: 75 });
    fields.push({ id: 'fibSelectedRatio', value: extension ? 161.8 : 61.8, min: 0, max: limit, step: 0.1 });
    const output = extension ? 'fibExtensionPrice' : 'fibRetracementPrice';
    return {
      fields,
      horizontal: 'fibSelectedRatio',
      domain: () => [0, limit, 120],
      outputs: [output],
      calculate({ fibStartPrice, fibEndPrice, fibProjectionBase, fibSelectedRatio }) {
        const { swingPriceLevel } = window.AlgopediaCharts;
        const fraction = fibSelectedRatio / 100;
        const price = extension ? swingPriceLevel(fibStartPrice, fibEndPrice, fibProjectionBase, fraction)
          : swingPriceLevel(fibEndPrice, fibStartPrice, fibEndPrice, fraction);
        return { [output]: price };
      },
      outputNumberOptions: { maximumFractionDigits: 8 }
    };
  }

  function prepareFibonacciSequence(parameters) {
    const { fibonacciFirst, fibonacciSecond } = parameters;
    if (!Number.isFinite(fibonacciFirst) || !Number.isFinite(fibonacciSecond)) return parameters;

    const sequence = [fibonacciFirst, fibonacciSecond];
    for (let index = 2; index <= 60; index++) sequence.push(sequence[index - 1] + sequence[index - 2]);
    return { ...parameters, sequence };
  }

  function kaufmanAverageStep({ kaufmanCloses, kaufmanPrevious, fastSCPeriod, slowSCPeriod }) {
    if (kaufmanCloses.length < 2 || !validSample(kaufmanCloses) || !Number.isFinite(kaufmanPrevious)) return {};

    const latest = kaufmanCloses.at(-1);
    const path = kaufmanCloses.slice(1).reduce((total, close, index) => total + Math.abs(close - kaufmanCloses[index]), 0);
    const kamaEfficiency = path > 0 ? Math.abs(latest - kaufmanCloses[0]) / path : 0;
    const kamaFastWeight = 2 / (fastSCPeriod + 1);
    const kamaSlowWeight = 2 / (slowSCPeriod + 1);
    const kamaSmoothing = (kamaSlowWeight + kamaEfficiency * (kamaFastWeight - kamaSlowWeight)) ** 2;
    return { kamaEfficiency, kamaFastWeight, kamaSlowWeight, kamaSmoothing,
      kamaUpdatedAverage: kaufmanPrevious + kamaSmoothing * (latest - kaufmanPrevious) };
  }

  function orderedCurveNodes(nodes, maximum) {
    return nodes.length > 0 && nodes.length <= maximum && nodes.every((row, index) =>
      vectorMatches(row, 2) && row[0] > 0 && (index === 0 || row[0] > nodes[index - 1][0]));
  }

  function curveInterval(nodes, maturity) {
    const upper = nodes.findIndex(([year]) => year >= maturity);
    return upper === -1 ? nodes.length - 1 : Math.max(1, upper);
  }

  function interpolatedRate(nodes, maturity) {
    if (maturity <= nodes[0][0]) return nodes[0][1];
    if (maturity >= nodes.at(-1)[0]) return nodes.at(-1)[1];

    const index = curveInterval(nodes, maturity);
    const [left, low] = nodes[index - 1];
    const [right, high] = nodes[index];
    return low + (high - low) * (maturity - left) / (right - left);
  }

  function discountFactor(rate, years, convention) {
    if (years === 0) return 1;

    const fraction = rate / 100;
    return Math.exp(-years * (convention === 'curveContinuous' ? fraction : Math.log1p(fraction)));
  }

  const spotCurveFields = [
    { id: 'curveNodes', type: 'matrix', value: '1 2.5\n2 3\n5 3.7\n10 4.1' },
    { id: 'curveCashFlows', type: 'matrix', value: '1 40\n2 40\n3 1040' },
    { id: 'curveCompounding', type: 'select', value: 'curveAnnual', choices: ['curveAnnual', 'curveContinuous'] }
  ];

  function prepareSpotCurve(parameters) {
    const { curveNodes, curveCashFlows, curveCompounding } = parameters;
    if (!orderedCurveNodes(curveNodes, 64) || !curveCashFlows.length || curveCashFlows.length > 64 ||
        !curveCashFlows.every(row => vectorMatches(row, 2) && row[0] >= 0) ||
        (curveCompounding === 'curveAnnual' && curveNodes.some(([, rate]) => rate <= -100))) return parameters;

    const curvePaymentValues = curveCashFlows.map(([years, payment]) =>
      [years, payment * discountFactor(interpolatedRate(curveNodes, years), years, curveCompounding)]);
    const curvePresentValue = curvePaymentValues.reduce((sum, [, value]) => sum + value, 0);
    return { ...parameters, curvePaymentValues, curvePresentValue };
  }

  function zSpreadPrice(payments, spread) {
    return payments.reduce((total, [years, payment, spot]) =>
      total + payment * discountFactor(spot + spread / 100, years, 'curveAnnual'), 0);
  }

  function prepareZSpread(parameters) {
    const { curveNodes, curveCashFlows, curveMarketPrice } = parameters;
    if (!orderedCurveNodes(curveNodes, 64) || curveNodes.some(([, rate]) => rate <= -100) ||
        !curveCashFlows.length || curveCashFlows.length > 64 ||
        !curveCashFlows.every(row => vectorMatches(row, 2) && row[0] > 0 && row[1] >= 0)) return parameters;

    const zSpreadPayments = curveCashFlows.filter(([, payment]) => payment > 0)
      .map(([years, payment]) => [years, payment, interpolatedRate(curveNodes, years)]);
    if (!zSpreadPayments.length) return parameters;

    const minimumRate = Math.min(...zSpreadPayments.map(([, , rate]) => rate));
    const boundary = -100 * (100 + minimumRate);
    const zSpreadLimit = boundary + Math.max(1e-9, 8 * Number.EPSILON * Math.abs(boundary));
    let lower = zSpreadLimit;
    let upper = 500;
    let zSpreadEstimate;
    if (curveMarketPrice > 0 && zSpreadPrice(zSpreadPayments, lower) >= curveMarketPrice) {
      for (let i = 0; i < 100 && zSpreadPrice(zSpreadPayments, upper) > curveMarketPrice; i++) upper *= 2;
      if (zSpreadPrice(zSpreadPayments, upper) <= curveMarketPrice) {
        for (let i = 0; i < 96; i++) {
          const middle = (lower + upper) / 2;
          if (zSpreadPrice(zSpreadPayments, middle) > curveMarketPrice) lower = middle;
          else upper = middle;
        }
        zSpreadEstimate = (lower + upper) / 2;
      }
    }
    return { ...parameters, zSpreadPayments, zSpreadLimit, zSpreadEstimate };
  }

  function prepareCurveSensitivity(parameters) {
    const prepared = prepareSpotCurve(parameters);
    const { curveNodes, curveCompounding, curvePaymentValues, curvePresentValue, bondYieldShock } = prepared;
    if (!(curvePresentValue > 0 && Number.isFinite(curvePresentValue) && bondYieldShock > 0)) return prepared;

    const annual = curveCompounding === 'curveAnnual';
    let curveWeightedTime = 0;
    let curveParallelDuration = 0;
    let curveParallelConvexity = 0;
    const payments = curvePaymentValues.map(([years, presentValue]) => {
      const weight = presentValue / curvePresentValue;
      const base = annual ? 1 + interpolatedRate(curveNodes, years) / 100 : 1;
      curveWeightedTime += weight * years;
      curveParallelDuration += weight * years / base;
      curveParallelConvexity += weight * years * (years + Number(annual)) / base ** 2;
      return { years, weight, base };
    });

    const shift = bondYieldShock / 10000;
    const curveRiskRows = curveNodes.map(([curveRiskMaturity, rate], index) => {
      if (annual && rate / 100 - shift <= -1) return { curveRiskMaturity };

      const unitBump = curveNodes.map(([time], knot) => [time, Number(knot === index)]);
      let lower = 0;
      let upper = 0;
      for (const { years, weight, base } of payments) {
        if (years === 0) continue;

        // Discount-factor changes avoid subtracting two nearly equal bond prices.
        const step = shift * interpolatedRate(unitBump, years) / base;
        lower += weight * Math.expm1(annual ? -years * Math.log1p(-step) : years * step);
        upper += weight * Math.expm1(annual ? -years * Math.log1p(step) : -years * step);
      }
      const curveRiskLowerPrice = curvePresentValue * (1 + lower);
      const curveRiskHigherPrice = curvePresentValue * (1 + upper);
      const risk = normalizedBondRisk(lower, upper, shift);
      return { curveRiskMaturity, curveRiskLowerPrice, curveRiskHigherPrice,
        curveRiskDuration: risk.bondEffectiveDuration, curveRiskConvexity: risk.bondEffectiveConvexity };
    });
    return { ...prepared, curveRiskRows, curveWeightedTime, curveParallelDuration, curveParallelConvexity };
  }

  function prepareYieldBootstrap(parameters) {
    const { bootstrapQuotes, bootstrapFrequency } = parameters;
    if (!bootstrapQuotes.length || bootstrapQuotes.length > 64 ||
        !bootstrapQuotes.every(row => vectorMatches(row, 3) && row[0] > 0 && row[1] >= 0 && row[2] > 0)) return parameters;

    const bootstrapCurve = [];
    let earlierDiscounts = 0;
    for (const [face, annualCoupon, dirtyPrice] of bootstrapQuotes) {
      const coupon = face * annualCoupon / (100 * bootstrapFrequency);
      const bootstrapDiscount = (dirtyPrice - coupon * earlierDiscounts) / (face + coupon);
      if (!(bootstrapDiscount > 0 && Number.isFinite(bootstrapDiscount))) break;

      const bootstrapYears = (bootstrapCurve.length + 1) / bootstrapFrequency;
      const continuous = -Math.log(bootstrapDiscount) / bootstrapYears;
      const bootstrapAnnualRate = 100 * Math.expm1(continuous);
      bootstrapCurve.push({ bootstrapYears, bootstrapDiscount, bootstrapAnnualRate, bootstrapContinuousRate: 100 * continuous });
      earlierDiscounts += bootstrapDiscount;
    }
    return { ...parameters, bootstrapCurve };
  }

  function splineDerivatives(nodes) {
    const diagonal = nodes.map(() => 0);
    const derivatives = nodes.map(() => 0);
    for (let index = 1; index < nodes.length - 1; index++) {
      const [beforeX, beforeY] = nodes[index - 1];
      const [x, y] = nodes[index];
      const [afterX, afterY] = nodes[index + 1];
      const left = x - beforeX;
      const right = afterX - x;
      const pivot = 2 * (left + right) - left * diagonal[index - 1];
      diagonal[index] = right / pivot;
      const slopeChange = (afterY - y) / right - (y - beforeY) / left;
      derivatives[index] = (6 * slopeChange - left * derivatives[index - 1]) / pivot;
    }
    for (let index = nodes.length - 2; index > 0; index--) {
      derivatives[index] -= diagonal[index] * derivatives[index + 1];
    }
    return derivatives;
  }

  function prepareRateInterpolation(parameters) {
    const { curveNodes } = parameters;
    if (!orderedCurveNodes(curveNodes, 12) || curveNodes.length < 2) return parameters;

    const origin = curveNodes[0][0];
    const span = curveNodes.at(-1)[0] - origin;
    const nodes = curveNodes.map(([year, rate]) => [(year - origin) / span, rate]);
    const weights = nodes.map(([x], index) =>
      1 / nodes.reduce((product, [other], j) => index === j ? product : product * (x - other), 1));
    return { ...parameters, curveInterpolation: { nodes, weights, origin, span, derivatives: splineDerivatives(nodes) } };
  }

  function interpolatedYieldCurve({ curveMaturity, curveInterpolation }) {
    if (!curveInterpolation) return {};

    const { nodes, weights, origin, span, derivatives } = curveInterpolation;
    const x = (curveMaturity - origin) / span;
    if (!(x >= 0 && x <= 1)) return {};

    const exact = nodes.find(([knot]) => knot === x);
    if (exact) return { curveLinearYield: exact[1], curveSplineYield: exact[1], curvePolynomialYield: exact[1] };

    const right = curveInterval(nodes, x);
    const [leftX, leftY] = nodes[right - 1];
    const [rightX, rightY] = nodes[right];
    const width = rightX - leftX;
    const b = (x - leftX) / width;
    const a = 1 - b;
    const curveLinearYield = a * leftY + b * rightY;
    const curveSplineYield = curveLinearYield +
      ((a ** 3 - a) * derivatives[right - 1] + (b ** 3 - b) * derivatives[right]) * width ** 2 / 6;
    const distances = nodes.map(([knot]) => x - knot);
    const nearest = Math.min(...distances.map(Math.abs));
    const shares = weights.map((weight, index) => weight * (nearest / distances[index]));
    const mass = shares.reduce((sum, share) => sum + share, 0);
    const numerator = shares.reduce((sum, share, index) => sum + share * nodes[index][1], 0);
    return { curveLinearYield, curveSplineYield, curvePolynomialYield: numerator / mass };
  }

  function prepareVectorAutoregression(parameters) {
    const { varObservations, varSampleLag, varShockSeries, varShockSize } = parameters;
    if (!Number.isInteger(varSampleLag) || varSampleLag < 1 || varSampleLag > 4 ||
        varObservations.length > 128 || !varObservations.every(row => vectorMatches(row, 2))) return parameters;

    const { fitVectorAutoregression, vectorAutoregressionPrediction, vectorAutoregressionForecast } = window.AlgopediaCharts;
    const firstResponse = 4;
    const coefs = fitVectorAutoregression(varObservations, varSampleLag, firstResponse);
    if (!coefs) return parameters;

    const residuals = varObservations.slice(firstResponse).map((row, index) => {
      const estimate = vectorAutoregressionPrediction(varObservations, firstResponse + index, coefs);
      return row.map((value, column) => value - estimate[column]);
    });
    const sampleCount = residuals.length;
    const mean = [0, 1].map(column => residuals.reduce((sum, row) => sum + row[column] / sampleCount, 0));
    const covariance = mean.map((_, first) => mean.map((_, second) =>
      residuals.reduce((sum, row) => sum + row[first] * row[second] / sampleCount, 0)));
    const factor = covarianceFactor(covariance, 2);
    let logLikelihood;
    if (factor && factor.every((row, index) => row[index] > 0)) {
      const logDet = 2 * factor.reduce((sum, row, index) => sum + Math.log(row[index]), 0);
      logLikelihood = -sampleCount / 2 * (2 * (1 + Math.log(2 * Math.PI)) + logDet);
    }

    // Each lag adds four coefficients, alongside two intercepts and three covariance entries.
    const parametersCount = 4 * varSampleLag + 5;
    const shock = [0, 0];
    shock[varShockSeries - 1] = varShockSize;
    const initialResponses = Array.from({ length: varSampleLag - 1 }, () => [0, 0]).concat([shock]);
    const responseCoefficients = coefs.map(([, ...lags]) => [0, ...lags]);
    const forecast = [varObservations.at(-1), ...vectorAutoregressionForecast(varObservations, coefs, 14)];
    const response = [shock, ...vectorAutoregressionForecast(initialResponses, responseCoefficients, 14)];
    const criteria = informationCriteria(logLikelihood, parametersCount, sampleCount);
    return {
      ...parameters,
      vectorFit: {
        forecast, response, varCoefficientMatrix: coefs, varResidualMeans: [mean], varInnovationCovariance: covariance,
        varLogLikelihood: logLikelihood, varResponseCount: sampleCount, varParameterCount: parametersCount,
        varAic: criteria.aic, varBic: criteria.bic,
        varHq: -2 * logLikelihood + 2 * parametersCount * Math.log(Math.log(sampleCount))
      }
    };
  }

  function prepareKalmanStep(parameters) {
    const { kalmanState, kalmanTransition, kalmanControl, kalmanStateCovariance,
      kalmanProcessCovariance, kalmanObservation, kalmanMeasurements, kalmanMeasurementCovariance } = parameters;
    const states = kalmanState.length;
    const measurements = kalmanMeasurements.length;
    if (!(states >= 1 && states <= 4 && measurements >= 1 && measurements <= 4) ||
        !kalmanState.every(Number.isFinite) || !kalmanMeasurements.every(Number.isFinite) ||
        !vectorMatches(kalmanControl, states) || !matrixMatches(kalmanTransition, states, states) ||
        !matrixMatches(kalmanObservation, measurements, states) || !validCovariance(kalmanStateCovariance, states) ||
        !validCovariance(kalmanProcessCovariance, states) || !validCovariance(kalmanMeasurementCovariance, measurements)) return parameters;

    const estimate = multiplyMatrices(kalmanTransition, kalmanState.map(value => [value]));
    const kalmanPriorState = estimate.map(([value], index) => [value + kalmanControl[index]]);
    const kalmanPriorCovariance = combineMatrices(covarianceProduct(kalmanTransition, kalmanStateCovariance), kalmanProcessCovariance);
    const predictedObservations = multiplyMatrices(kalmanObservation, kalmanPriorState);
    const kalmanInnovation = kalmanMeasurements.map((value, index) => [value - predictedObservations[index][0]]);
    const stateCross = multiplyMatrices(kalmanPriorCovariance, transposeMatrix(kalmanObservation));
    const observationPrior = multiplyMatrices(kalmanObservation, stateCross);
    return { ...parameters, kalmanPriorState, kalmanPriorCovariance, kalmanInnovation, stateCross, observationPrior };
  }

  function kalmanMeasurementStep(parameters) {
    const { kalmanPriorState, kalmanPriorCovariance, kalmanInnovation, stateCross, observationPrior,
      kalmanObservation, kalmanMeasurementCovariance, kalmanNoiseScale } = parameters;
    if (!kalmanPriorState || !(Number.isFinite(kalmanNoiseScale) && kalmanNoiseScale >= 0)) return {};

    const noise = kalmanMeasurementCovariance.map(row => row.map(value => value * kalmanNoiseScale));
    const innovationCovariance = combineMatrices(observationPrior, noise);
    const factor = covarianceFactor(innovationCovariance, innovationCovariance.length);
    if (!factor || factor.some((row, index) => !(row[index] > 0))) return {};

    const kalmanGain = stateCross.map(row => solveCovariance(factor, row));
    const kalmanPosteriorState = combineMatrices(kalmanPriorState, multiplyMatrices(kalmanGain, kalmanInnovation));
    const identity = kalmanPriorCovariance.map((row, i) => row.map((_, j) => Number(i === j)));
    const retention = combineMatrices(identity, multiplyMatrices(kalmanGain, kalmanObservation), -1);
    const kalmanPosteriorCovariance = combineMatrices(covarianceProduct(retention, kalmanPriorCovariance),
      covarianceProduct(kalmanGain, noise));
    return {
      kalmanPrior: kalmanPriorState[0][0], kalmanPosterior: kalmanPosteriorState[0][0],
      kalmanPriorState, kalmanPriorCovariance, kalmanInnovation, kalmanInnovationCovariance: innovationCovariance,
      kalmanGain, kalmanPosteriorState, kalmanPosteriorCovariance
    };
  }

  function portfolioMatrixVariance({ weights, covarianceMatrix, weightShift }) {
    const size = weights.length;
    if (size < 2 || size > 12 || !weights.every(Number.isFinite) ||
        Math.abs(weights.reduce((total, weight) => total + weight, 0) - 1) > 1e-9 ||
        !validCovariance(covarianceMatrix, size)) return {};

    const shifted = weights.slice();
    const shift = weightShift / 100;
    shifted[0] += shift;
    shifted[size - 1] -= shift;
    let variance = 0;
    for (let i = 0; i < size; i++) {
      for (let j = 0; j < size; j++) {
        variance += shifted[i] * covarianceMatrix[i][j] * shifted[j];
      }
    }
    const portfolioVariance = Math.max(0, variance);
    return { portfolioVariance, portfolioDeviationPercent: 100 * Math.sqrt(portfolioVariance) };
  }

  function innerProduct(left, right) {
    return left.reduce((sum, value, index) => sum + value * right[index], 0);
  }

  function portfolioFace(indices, means, riskCoordinates, constrainReturn) {
    const [low, ...rest] = constrainReturn ? indices.slice().sort((a, b) => means[a] - means[b]) : indices;
    const high = rest.at(-1);
    const returnSpread = constrainReturn && high !== undefined ? means[high] - means[low] : 0;
    const reference = means.map((_, index) => Number(index === low));
    const direction = returnSpread > 0 ? means.map((_, index) => Number(index === high) - Number(index === low)) : null;
    const basis = (direction ? rest.slice(0, -1) : rest).map(asset => {
      const highWeight = direction ? (means[asset] - means[low]) / returnSpread : 0;
      return means.map((_, index) => Number(index === asset) - reference[index] - highWeight * (direction?.[index] ?? 0));
    });
    const projected = basis.map(weights => riskCoordinates.map(column => innerProduct(column, weights)));
    const hessian = projected.map(row => projected.map(column => innerProduct(row, column)));
    const factor = covarianceFactor(hessian, basis.length);
    const pivotThreshold = Number.EPSILON * 16 * Math.max(0, ...hessian.map((row, index) => row[index]));

    // A minimizing point on a face with a flat direction also lies on a smaller face.
    if (!factor || factor.some((row, index) => row[index] ** 2 <= pivotThreshold)) return;

    return { reference, direction, basis, projected, factor, lowReturn: means[low], returnSpread };
  }

  function optimizePortfolio(geometry, faces, reward, target) {
    const { means, riskCoordinates, varianceScale } = geometry;
    let best;
    for (const face of faces) {
      const { reference, direction, basis, projected, factor, lowReturn, returnSpread } = face;
      const returnTolerance = 1e-11 * Math.max(Math.abs(target ?? 0), Math.abs(lowReturn), returnSpread, 1e-6);
      if (target !== undefined && (target < lowReturn - returnTolerance || target > lowReturn + returnSpread + returnTolerance)) continue;

      const fraction = direction ? Math.min(1, Math.max(0, (target - lowReturn) / returnSpread)) : 0;
      const initial = direction ? reference.map((weight, index) => weight + fraction * direction[index]) : reference;
      const riskAtInitial = riskCoordinates.map(column => innerProduct(column, initial));
      const coefficients = solveCovariance(factor, projected.map((column, index) =>
        reward / varianceScale * innerProduct(basis[index], means) - innerProduct(column, riskAtInitial)));
      const weights = initial.map((weight, index) => coefficients.reduce((sum, coefficient, row) => sum + coefficient * basis[row][index], weight));
      if (weights.some(weight => !Number.isFinite(weight) || weight < -1e-9)) continue;

      const positiveWeights = weights.map(weight => Math.max(0, weight));
      const weightTotal = positiveWeights.reduce((sum, weight) => sum + weight, 0);
      const normalized = positiveWeights.map(weight => weight / weightTotal);
      const rate = innerProduct(means, normalized);
      const variance = riskCoordinates.reduce((sum, column) => sum + innerProduct(column, normalized) ** 2, 0);
      const objective = varianceScale * variance / 2 - reward * rate;
      const tolerance = 1e-12 * Math.max(varianceScale * variance, Math.abs(reward * rate), Number.MIN_VALUE);
      if (!best || objective < best.objective - tolerance || (Math.abs(objective - best.objective) <= tolerance && rate > best.rate)) {
        best = { weights: normalized, rate, variance: varianceScale * variance, objective };
      }
    }
    return best;
  }

  function portfolioSupports(size) {
    return Array.from({ length: (2 ** size) - 1 }, (_, index) =>
      Array.from({ length: size }, (_, asset) => asset).filter(asset => ((index + 1) & (1 << asset)) !== 0));
  }

  const allocationMeanField = { id: 'allocationMeanReturns', type: 'series', value: '6\n10\n4' };
  const allocationCovarianceField = {
    id: 'covarianceMatrix', type: 'matrix', value: '0.04 0.015 0.006\n0.015 0.09 0.009\n0.006 0.009 0.0225'
  };
  const allocationWeightReadout = ({ result, numbers }) =>
    result.allocationWeights?.map(weight => numbers.format(100 * weight)).join(' / ') ?? '—';

  function preparePortfolioOptimizer(parameters, frontier) {
    const { allocationMeanReturns, covarianceMatrix } = parameters;
    const size = allocationMeanReturns.length;
    if (size < 2 || size > 6 || !vectorMatches(allocationMeanReturns, size) || !matrixMatches(covarianceMatrix, size, size)) return parameters;

    const varianceScale = Math.max(...covarianceMatrix.flat().map(Math.abs)) || 1;
    const scaled = covarianceMatrix.map(row => row.map(value => value / varianceScale));
    const factor = covarianceFactor(scaled, size);
    if (!factor) return parameters;

    const means = allocationMeanReturns.map(rate => rate / 100);
    const riskCoordinates = transposeMatrix(factor);
    const geometry = { means, riskCoordinates, varianceScale };
    const supports = portfolioSupports(size);
    const faces = supports.map(indices => portfolioFace(indices, means, riskCoordinates, false)).filter(Boolean);
    const minimum = optimizePortfolio(geometry, faces, 0);
    const targetFaces = frontier ? supports.map(indices => portfolioFace(indices, means, riskCoordinates, true)).filter(Boolean) : [];
    return { ...parameters, portfolioOptimizer: { geometry, faces, minimum, targetFaces } };
  }

  function portfolioOptimizerModel(frontier) {
    const horizontal = frontier ? 'allocationTargetReturn' : 'allocationReturnReward';
    return {
      fields: [
        allocationMeanField, allocationCovarianceField,
        frontier ? { id: horizontal, type: 'number', value: 8 }
          : { id: horizontal, value: 0.5, min: 0, max: 5, step: 0.01 }
      ],
      horizontal,
      prepareParameters: parameters => preparePortfolioOptimizer(parameters, frontier),
      domain({ portfolioOptimizer, allocationTargetReturn }) {
        if (!frontier) return [0, 5, 100];
        if (!portfolioOptimizer) return [0, 1, 1];

        const { geometry, minimum } = portfolioOptimizer;
        const highest = 100 * Math.max(...geometry.means);
        const start = allocationTargetReturn <= highest ? Math.min(100 * minimum.rate, allocationTargetReturn) : 100 * minimum.rate;
        return [Math.min(start, highest), highest, start < highest ? 72 : 0];
      },
      breakpoints: ({ portfolioOptimizer }) => frontier && portfolioOptimizer
        ? [100 * portfolioOptimizer.minimum.rate, ...portfolioOptimizer.geometry.means.map(rate => 100 * rate)] : [],
      outputs: ['portfolioDeviationPercent', ...(!frontier ? ['allocationSelectedReturn'] : [])],
      readouts: {
        ...(frontier ? { allocationSelectedReturn: ({ result, numbers }) => Number.isFinite(result.allocationSelectedReturn)
          ? numbers.format(result.allocationSelectedReturn) : '—' } : {}),
        allocationWeights: allocationWeightReadout,
        portfolioVariance: ({ result, numbers }) => Number.isFinite(result.portfolioVariance) ? numbers.format(result.portfolioVariance) : '—',
        ...(!frontier ? { allocationObjective: ({ result, numbers }) => Number.isFinite(result.allocationObjective)
          ? numbers.format(result.allocationObjective) : '—' } : {})
      },
      calculate({ portfolioOptimizer, allocationTargetReturn, allocationReturnReward }) {
        if (!portfolioOptimizer || !Number.isFinite(frontier ? allocationTargetReturn : allocationReturnReward)) return {};

        const { geometry, faces, minimum, targetFaces } = portfolioOptimizer;
        const target = allocationTargetReturn / 100;
        const best = frontier
          ? target <= minimum.rate ? minimum : optimizePortfolio(geometry, targetFaces, 0, target)
          : optimizePortfolio(geometry, faces, allocationReturnReward);
        return best ? {
          portfolioDeviationPercent: 100 * Math.sqrt(best.variance), portfolioVariance: best.variance,
          allocationSelectedReturn: 100 * best.rate, allocationWeights: best.weights,
          allocationObjective: frontier ? best.variance : best.objective
        } : {};
      },
      outputNumberOptions: { maximumSignificantDigits: 8 }
    };
  }

  function prepareTangencyPortfolio(parameters) {
    const { allocationMeanReturns, covarianceMatrix } = parameters;
    const size = allocationMeanReturns.length;
    if (size < 2 || size > 6 || !vectorMatches(allocationMeanReturns, size)) return parameters;

    const factor = covarianceFactor(covarianceMatrix, size);
    if (!factor || factor.some((row, index) => !(row[index] > 0))) return parameters;

    const means = allocationMeanReturns.map(value => value / 100);
    const faces = portfolioSupports(size).filter(indices => indices.length > 1).flatMap(indices => {
      const faceFactor = covarianceFactor(indices.map(row => indices.map(col => covarianceMatrix[row][col])), indices.length);
      if (!faceFactor || faceFactor.some((row, index) => !(row[index] > 0))) return [];

      return [{ indices, meanResponse: solveCovariance(faceFactor, indices.map(index => means[index])),
        rateResponse: solveCovariance(faceFactor, indices.map(() => 1)) }];
    });
    return { ...parameters, tangency: { means, faces, riskCoordinates: transposeMatrix(factor) } };
  }

  function tangencyPortfolio({ tangency, allocationRiskFree }) {
    if (!tangency || !Number.isFinite(allocationRiskFree)) return {};

    const { means, faces, riskCoordinates } = tangency;
    const rate = allocationRiskFree / 100;
    let bestRatio = -Infinity;
    let best = {};
    function consider(weights) {
      const variance = riskCoordinates.reduce((sum, column) => sum + innerProduct(column, weights) ** 2, 0);
      const volatility = Math.sqrt(variance);
      const expected = innerProduct(means, weights);
      const ratio = (expected - rate) / volatility;
      if (Number.isFinite(ratio) && ratio > bestRatio) {
        bestRatio = ratio;
        best = { allocationSharpeRatio: ratio, allocationSelectedReturn: 100 * expected,
          portfolioDeviationPercent: 100 * volatility, allocationWeights: weights };
      }
    }
    means.forEach((_, asset) => consider(means.map((_, index) => Number(index === asset))));
    if (!(bestRatio > 0)) return best;

    for (const { indices, meanResponse, rateResponse } of faces) {
      const direction = meanResponse.map((value, index) => value - rate * rateResponse[index]);
      if (direction.some(value => !(value > 0))) continue;

      const total = direction.reduce((sum, value) => sum + value, 0);
      const weights = means.map(() => 0);
      indices.forEach((asset, index) => { weights[asset] = direction[index] / total; });
      consider(weights);
    }
    return best;
  }

  function riskBudgetPortfolio({ covarianceMatrix, allocationRiskBudgets }) {
    const size = allocationRiskBudgets.length;
    if (size < 2 || size > 12 || !allocationRiskBudgets.every(value => Number.isFinite(value) && value > 0) ||
        !matrixMatches(covarianceMatrix, size, size)) return;

    const deviations = covarianceMatrix.map((row, index) => Math.sqrt(row[index]));
    if (deviations.some(value => !(value > 0))) return;

    const correlation = covarianceMatrix.map((row, i) => row.map((value, j) => value / deviations[i] / deviations[j]));
    const factor = covarianceFactor(correlation, size);
    if (!factor || factor.some((row, index) => !(row[index] > 0))) return;

    const largestBudget = Math.max(...allocationRiskBudgets);
    const scaledBudgets = allocationRiskBudgets.map(value => value / largestBudget);
    const budgetTotal = scaledBudgets.reduce((sum, budget) => sum + budget, 0);
    const budgets = scaledBudgets.map(value => value / budgetTotal);
    const objective = (values, exposures) => innerProduct(values, exposures) / 2 - innerProduct(budgets, values.map(Math.log));
    let values = budgets.map(Math.sqrt);
    for (let iteration = 0; iteration < 80; iteration++) {
      const exposures = correlation.map(row => innerProduct(row, values));
      const contributions = values.map((value, index) => value * exposures[index]);
      if (contributions.every((value, index) => Math.abs(value - budgets[index]) < 1e-9)) {
        const assets = values.map((value, index) => value / deviations[index]);
        const total = assets.reduce((sum, asset) => sum + asset, 0);
        const totalRisk = contributions.reduce((sum, value) => sum + value, 0);
        return {
          weights: assets.map(value => 100 * value / total),
          shares: contributions.map(value => 100 * value / totalRisk),
          volatility: 100 * Math.sqrt(totalRisk) / total
        };
      }

      const hessian = correlation.map((row, i) => row.map((value, j) => value + (i === j ? budgets[i] / values[i] ** 2 : 0)));
      const stepFactor = covarianceFactor(hessian, size);
      if (!stepFactor) return;

      const direction = solveCovariance(stepFactor, exposures.map((value, index) => budgets[index] / values[index] - value));
      if (!direction.every(Number.isFinite)) return;

      const cost = objective(values, exposures);
      let step = Math.min(1, ...direction.map((change, index) => change < 0 ? -0.99 * values[index] / change : 1));
      let next = values;
      while (step >= 1e-10) {
        next = values.map((value, index) => value + step * direction[index]);
        const nextCost = objective(next, correlation.map(row => innerProduct(row, next)));
        if (next.every(value => value > 0) && nextCost <= cost + 1e-15 * Math.max(1, Math.abs(cost))) break;
        step /= 2;
      }
      if (step < 1e-10) return;

      values = next;
    }
  }

  function blackLittermanReturns({ covarianceMatrix, allocationBenchmark, allocationRiskAversion, allocationPriorScale,
    allocationViews, allocationViewReturns, allocationViewCovariance }) {
    const assets = allocationBenchmark.length;
    const views = allocationViewReturns.length;
    if (assets < 2 || assets > 12 || views > 8 || !allocationBenchmark.every(weight => Number.isFinite(weight) && weight >= 0) ||
        Math.abs(allocationBenchmark.reduce((sum, value) => sum + value, 0) - 1) > 1e-9 ||
        !(allocationRiskAversion >= 0 && allocationPriorScale >= 0) || !validCovariance(covarianceMatrix, assets) ||
        !vectorMatches(allocationViewReturns, views) || !matrixMatches(allocationViews, views, assets) ||
        !validCovariance(allocationViewCovariance, views)) return;

    const prior = covarianceMatrix.map(row => allocationRiskAversion * innerProduct(row, allocationBenchmark));
    if (views === 0 || allocationPriorScale === 0) return { prior, posterior: prior };

    const assetViewCovariance = multiplyMatrices(covarianceMatrix, transposeMatrix(allocationViews))
      .map(row => row.map(value => allocationPriorScale * value));
    const viewCovariance = combineMatrices(multiplyMatrices(allocationViews, assetViewCovariance), allocationViewCovariance);
    const factor = covarianceFactor(viewCovariance, views);
    if (!factor || factor.some((row, index) => !(row[index] > 0))) return;

    const difference = allocationViews.map((row, index) => allocationViewReturns[index] / 100 - innerProduct(row, prior));
    const adjustment = solveCovariance(factor, difference);
    return { prior, posterior: prior.map((value, index) => value + innerProduct(assetViewCovariance[index], adjustment)) };
  }

  function upperNormalQuantile(probability) {
    let low = 0;
    let high = 8;
    for (let step = 0; step < 32; step++) {
      const midpoint = (low + high) / 2;
      if (normalCdf(midpoint) < probability) low = midpoint;
      else high = midpoint;
    }
    const estimate = (low + high) / 2;
    const cumulative = (1 + normalCentralProbability(estimate)) / 2;
    return estimate + (probability - cumulative) / normalDensity(estimate);
  }

  function normalQuantile(probability) {
    const upperHalf = probability > 0.5;
    const target = Math.log(upperHalf ? 1 - probability : probability);
    let left = -40;
    let right = 0;
    for (let step = 0; step < 54; step++) {
      const middle = (left + right) / 2;
      if (normalLogCdf(middle) < target) left = middle;
      else right = middle;
    }
    return (upperHalf ? -1 : 1) * (left + right) / 2;
  }

  function betaFraction(a, b, x) {
    const nonzero = value => Math.abs(value) < 1e-300 ? (value < 0 ? -1e-300 : 1e-300) : value;
    let current = 1;
    let reciprocal = 1 / nonzero(1 - (a + b) * x / (a + 1));
    let fraction = reciprocal;
    for (let step = 1; step <= 200; step++) {
      const offset = a + 2 * step;
      const coefficients = [
        step * (b - step) * x / ((offset - 1) * offset),
        -(a + step) * (a + b + step) * x / (offset * (offset + 1))
      ];
      let change;
      for (const coefficient of coefficients) {
        reciprocal = 1 / nonzero(1 + coefficient * reciprocal);
        current = nonzero(1 + coefficient / current);
        change = current * reciprocal;
        fraction *= change;
      }
      if (Math.abs(change - 1) < 1e-14) break;
    }
    return fraction;
  }

  function studentNormalization(degrees) {
    // Reciprocal of B(degrees / 2, 1/2), using the beta recurrence in steps of two.
    const first = degrees % 2 === 0 ? 2 : 1;
    let value = first === 2 ? 0.5 : 1 / Math.PI;
    for (let degree = first; degree < degrees; degree += 2) value *= (degree + 1) / degree;
    return value;
  }

  function studentUpperTail(value, degrees, normalization) {
    if (value === 0) return 0.5;

    const squared = value ** 2;
    if (squared === Infinity) return 0;
    const x = degrees / (degrees + squared);
    const complement = squared / (degrees + squared);
    const shape = degrees / 2;
    const weight = normalization * Math.exp(-shape * Math.log1p(squared / degrees)) * Math.sqrt(complement);
    // The regularized beta integral gives twice this upper-tail probability.
    return x < (shape + 1) / (shape + 2.5)
      ? 0.5 * weight * betaFraction(shape, 0.5, x) / shape
      : 0.5 - weight * betaFraction(0.5, shape, complement);
  }

  function upperStudentQuantile(tail, degrees, normalization) {
    let lower = 0;
    let upper = 1;
    while (studentUpperTail(upper, degrees, normalization) > tail) upper *= 2;
    for (let step = 0; step < 48; step++) {
      const midpoint = (lower + upper) / 2;
      if (studentUpperTail(midpoint, degrees, normalization) > tail) lower = midpoint;
      else upper = midpoint;
    }
    return (lower + upper) / 2;
  }

  function meanConfidenceModel(useStudent) {
    const minCount = useStudent ? 2 : 1;
    return {
      fields: [
        { id: 'meanEstimate', type: 'number', value: 1.5 },
        { id: 'meanDeviation', label: useStudent ? 'sampleDeviationInput' : 'populationDeviationInput', type: 'number', value: 2, min: 0 },
        { id: 'meanSampleCount', type: 'number', value: 50, min: minCount, max: 10000, step: 1 },
        { id: 'meanConfidence', value: 95, min: 50, max: 99.9, step: 0.1 }
      ],
      outputs: ['confidenceLower', 'confidenceUpper'],
      readouts: ['confidenceStandardError', 'confidenceCriticalValue', 'confidenceMargin'],
      horizontal: 'meanConfidence',
      domain: () => [50, 99.9, 100],
      outputNumberOptions: { maximumFractionDigits: 8 },
      prepareParameters(parameters) {
        const count = parameters.meanSampleCount;
        if (!Number.isSafeInteger(count) || count < minCount || count > 10000) return parameters;

        const degrees = count - 1;
        return { ...parameters, confidenceScale: useStudent ? studentNormalization(degrees) : 1 };
      },
      calculate({ meanEstimate, meanDeviation, meanSampleCount, meanConfidence, confidenceScale }) {
        if (!(Number.isFinite(meanEstimate) && meanDeviation >= 0 && confidenceScale > 0 &&
            meanConfidence >= 50 && meanConfidence <= 99.9)) return {};

        const tail = (1 - meanConfidence / 100) / 2;
        const critical = useStudent ? upperStudentQuantile(tail, meanSampleCount - 1, confidenceScale) : upperNormalQuantile(1 - tail);
        const standardError = meanDeviation / Math.sqrt(meanSampleCount);
        const margin = critical * standardError;
        return {
          confidenceLower: meanEstimate - margin,
          confidenceUpper: meanEstimate + margin,
          confidenceCriticalValue: critical,
          confidenceStandardError: standardError,
          confidenceMargin: margin
        };
      }
    };
  }

  function normalTailRisk({ meanReturn, returnDeviation, riskConfidence, riskHorizon = 1 }) {
    if (!Number.isSafeInteger(riskHorizon) || riskHorizon < 1) return {};

    const probability = riskConfidence / 100;
    const quantile = upperNormalQuantile(probability);
    const deviation = returnDeviation * Math.sqrt(riskHorizon);
    const expectedReturn = meanReturn * riskHorizon;
    return {
      tailVar: deviation * quantile - expectedReturn,
      tailExpectedShortfall: deviation * normalDensity(quantile) / (1 - probability) - expectedReturn
    };
  }

  const confidenceField = { id: 'riskConfidence', value: 95, min: 80, max: 99.9, step: 0.1 };
  const tailSensitivity = { horizontal: 'riskConfidence', domain: () => [80, 99.9, 199], outputs: ['tailVar', 'tailExpectedShortfall'] };

  function polynomialValue(coefficients, x) {
    return coefficients.reduceRight((value, coefficient) => value * x + coefficient, 0);
  }

  function polynomialUnitRoots(values) {
    const first = values.findIndex(value => value !== 0);
    const last = values.findLastIndex(value => value !== 0);
    if (first < 0 || first === last) return [];

    const terms = values.slice(first, last + 1);
    const scale = Math.max(...terms.map(Math.abs));
    const coefficients = terms.map(value => value / scale);
    let sign = Math.sign(coefficients[0]);
    let changes = 0;
    for (const value of coefficients) {
      if (value !== 0 && Math.sign(value) !== sign) {
        changes++;
        sign = Math.sign(value);
      }
    }
    if (!changes) return [];

    // Consecutive derivative roots bound intervals where the polynomial is monotonic.
    const critical = changes === 1 ? [] : polynomialUnitRoots(
      coefficients.slice(1).map((coefficient, index) => coefficient * (index + 1))
    ).filter(root => root < 1);
    const magnitudes = coefficients.map(Math.abs);
    const roots = [];
    let previous = 0;
    let previousValue = coefficients[0];
    for (const boundary of [...critical, 1]) {
      const value = polynomialValue(coefficients, boundary);
      const zero = Math.abs(value) <= 2 * coefficients.length * Number.EPSILON * polynomialValue(magnitudes, boundary);
      if (zero) {
        roots.push(boundary);
      } else if (previousValue && Math.sign(previousValue) !== Math.sign(value)) {
        let low = previous;
        let high = boundary;
        const sign = Math.sign(previousValue);
        while (true) {
          const mid = low + (high - low) / 2;
          if (mid === low || mid === high) break;

          const residual = polynomialValue(coefficients, mid);
          if (residual === 0) {
            low = high = mid;
            break;
          }
          if (Math.sign(residual) === sign) low = mid;
          else high = mid;
        }
        roots.push(low + (high - low) / 2);
      }
      previous = boundary;
      previousValue = zero ? 0 : value;
    }
    return roots.filter(root => root > 0);
  }

  function validCashFlows(values) {
    return values.length >= 2 && values.length <= 64 && values.every(Number.isFinite);
  }

  function internalRates(values, continuous) {
    if (!validCashFlows(values)) return [];

    // Reciprocal factors cover roots above one without evaluating high polynomial powers.
    const positive = polynomialUnitRoots(values).map(root => -Math.log(root));
    const negative = polynomialUnitRoots(values.slice().reverse()).filter(root => root < 1).map(Math.log);
    return [...positive, ...negative].map(rate => 100 * (continuous ? rate : Math.expm1(rate)))
      .filter(rate => Number.isFinite(rate) && (continuous || rate > -100)).sort((first, second) => first - second);
  }

  const cashFlowField = { id: 'cashFlows', type: 'series', value: '-1000\n200\n300\n500\n700' };

  function irrModel(continuous) {
    const discountRate = {
      id: 'discountRate', type: 'number', value: 15,
      ...(continuous ? {} : { min: -100 })
    };
    const ratesOf = parameters => parameters.rates ?? internalRates(parameters.cashFlows, continuous);
    return {
      fields: [cashFlowField, discountRate],
      horizontal: 'discountRate',
      outputs: ['discountedTotal'],
      numberOptions: { maximumSignificantDigits: 8 },
      prepareParameters: parameters => ({ ...parameters, rates: ratesOf(parameters) }),
      breakpoints: ratesOf,
      domain(parameters) {
        const selected = Number.isFinite(parameters.discountRate) ? parameters.discountRate : 0;
        const rates = ratesOf(parameters);
        const start = Math.min(-20, selected, ...rates) - 5;
        const lower = continuous ? start : Math.max(-100 + 1e-13, start);
        return [lower, Math.max(60, selected, ...rates) + 10, 160];
      },
      calculate({ cashFlows, discountRate }) {
        if (!validCashFlows(cashFlows) || !Number.isFinite(discountRate)) return {};
        if (!continuous && discountRate <= -100) return {};

        const factor = continuous ? Math.exp(-discountRate / 100) : 1 / (1 + discountRate / 100);
        return { discountedTotal: Number.isFinite(factor) ? polynomialValue(cashFlows, factor) : undefined };
      },
      readouts: {
        irrRates({ parameters, labels, numbers }) {
          if (!validCashFlows(parameters.cashFlows)) return '—';
          if (parameters.cashFlows.every(value => value === 0)) return labels.irr_all_rates;

          const rates = ratesOf(parameters);
          return rates.length ? rates.map(rate => numbers.format(rate) + '%').join(' · ') : labels.irr_no_rate;
        }
      }
    };
  }

  function modifiedInternalRate({ cashFlows, financeRate, reinvestmentRate }) {
    if (!validCashFlows(cashFlows) || !(financeRate > -100) || !(reinvestmentRate > -100)) return {};

    const periods = cashFlows.length - 1;
    let futureInflows = 0;
    let presentOutflows = 0;
    cashFlows.forEach((value, period) => {
      if (value < 0) presentOutflows -= value / (1 + financeRate / 100) ** period;
      else futureInflows += value * (1 + reinvestmentRate / 100) ** (periods - period);
    });
    const modifiedRate = futureInflows > 0 && presentOutflows > 0
      ? 100 * Math.expm1((Math.log(futureInflows) - Math.log(presentOutflows)) / periods)
      : undefined;
    return { futureInflows, presentOutflows, modifiedRate };
  }

  function portfolioHoldingReturn({ returnStartValue, returnEndValue, returnIncome, returnYears }) {
    if (!(returnStartValue > 0 && returnEndValue >= 0 && Number.isFinite(returnIncome))) return {};

    const priceChange = returnEndValue - returnStartValue;
    const holdingPriceReturn = priceChange / returnStartValue;
    const totalReturn = (priceChange + returnIncome) / returnStartValue;
    return {
      holdingPriceReturn: 100 * holdingPriceReturn,
      holdingTotalReturn: 100 * totalReturn,
      holdingAnnualizedReturn: totalReturn >= -1 && returnYears > 0 ? 100 * Math.expm1(Math.log1p(totalReturn) / returnYears) : undefined
    };
  }

  function accumulateReturns(factors) {
    let cumulative = 0;
    return factors.map(factor => {
      cumulative += Math.log(factor);
      return { subperiodReturn: 100 * (factor - 1), cumulativeLogReturn: cumulative, chainedReturn: 100 * Math.expm1(cumulative) };
    });
  }

  function portfolioTimeWeightedReturns(start, valuations) {
    if (!(start > 0) || !valuations.length || valuations.length > 64 ||
        !valuations.every(row => vectorMatches(row, 2) && row[0] >= 0)) return [];

    const factors = [];
    let previous = start;
    for (const [endingValue, flow] of valuations) {
      const beforeFlow = endingValue - flow;
      if (!(previous > 0 && beforeFlow >= 0)) break;

      factors.push(beforeFlow / previous);
      previous = endingValue;
    }
    return accumulateReturns(factors);
  }

  function modifiedDietzReturn({ dietzDays, returnStartValue, returnEndValue, dietzFlows }) {
    if (!(dietzDays > 0 && returnStartValue > 0 && returnEndValue >= 0) || dietzFlows.length > 64 ||
        !dietzFlows.every(row => vectorMatches(row, 2) && row[0] >= 0 && row[0] <= dietzDays)) return {};

    let netExternalFlow = 0;
    let weightedExternalFlow = 0;
    const dietzWeights = dietzFlows.map(([day, flow]) => {
      const weight = (dietzDays - day) / dietzDays;
      netExternalFlow += flow;
      weightedExternalFlow += weight * flow;
      return [day, weight, weight * flow];
    });
    const dietzCapital = returnStartValue + weightedExternalFlow;
    const dietzGain = returnEndValue - returnStartValue - netExternalFlow;
    return {
      dietzReturn: dietzCapital > 0 ? 100 * dietzGain / dietzCapital : undefined,
      netExternalFlow, weightedExternalFlow, dietzCapital, dietzGain, dietzWeights
    };
  }

  const datedMinimumRate = -99.99;
  const datedMaximumRate = 10000;

  function discountedDatedSum(flows, logRate) {
    if (!flows.length) return { total: 0, absolute: 0, timeOrigin: 0 };

    const timeOrigin = (logRate < 0 ? flows.at(-1) : flows[0])[0];
    let total = 0;
    let absolute = 0;
    for (const [years, cash] of flows) {
      const term = cash * Math.exp(-logRate * (years - timeOrigin));
      total += term;
      absolute += Math.abs(term);
    }
    return { total, absolute, timeOrigin };
  }

  function datedLogRates(flows, lower, upper) {
    if (flows.length < 2) return [];

    const scale = Math.max(...flows.map(([, cash]) => Math.abs(cash)));
    const terms = flows.map(([time, cash]) => [time, cash / scale]);
    const changes = terms.slice(1).filter(([, cash], index) => Math.sign(cash) !== Math.sign(terms[index][1])).length;
    if (!changes) return [];

    const first = terms[0][0];
    const span = terms.at(-1)[0] - first;
    // Removing a common exponential gives a stationary-point equation with one fewer term.
    const stationary = changes > 1 ? datedLogRates(terms.slice(1).map(([time, cash]) =>
      [time - first, (time - first) / span * cash]), lower, upper).filter(rate => rate > lower && rate < upper) : [];
    const residual = rate => {
      const { total, absolute } = discountedDatedSum(terms, rate);
      return Math.abs(total) <= 2 * terms.length * Number.EPSILON * absolute ? 0 : total;
    };
    const roots = [];
    let previous = lower;
    let previousValue = residual(lower);
    if (previousValue === 0) roots.push(lower);
    for (const boundary of [...stationary, upper]) {
      const value = residual(boundary);
      if (value === 0) {
        roots.push(boundary);
      } else if (previousValue && Math.sign(previousValue) !== Math.sign(value)) {
        let low = previous;
        let high = boundary;
        while (true) {
          const mid = low + (high - low) / 2;
          if (mid === low || mid === high) break;
          const test = discountedDatedSum(terms, mid).total;
          if (test === 0) {
            low = high = mid;
            break;
          }
          if (Math.sign(test) === Math.sign(previousValue)) low = mid;
          else high = mid;
        }
        roots.push(low + (high - low) / 2);
      }
      previous = boundary;
      previousValue = value;
    }
    return roots;
  }

  function prepareDatedFlows(parameters) {
    const { datedCashFlows } = parameters;
    if (datedCashFlows.length < 2 || datedCashFlows.length > 64 ||
        !datedCashFlows.every(row => vectorMatches(row, 2) && row[0] >= 0)) return parameters;

    const scale = Math.max(...datedCashFlows.map(([, cash]) => Math.abs(cash))) || 1;
    const byDay = new Map();
    for (const [day, cash] of datedCashFlows) {
      byDay.set(day, (byDay.get(day) ?? 0) + cash / scale);
    }
    const datedFlows = [...byDay].filter(([, cash]) => cash !== 0).sort(([a], [b]) => a - b)
      .map(([day, cash]) => [day / 365, cash]);
    const lower = Math.log1p(datedMinimumRate / 100);
    const upper = Math.log1p(datedMaximumRate / 100);
    const datedRates = datedLogRates(datedFlows, lower, upper).map(logRate => 100 * Math.expm1(logRate));
    return { ...parameters, datedFlows, cashScale: scale, datedRates };
  }

  const beginningValue = { id: 'returnStartValue', type: 'number', value: 100, min: 0 };
  const endingValue = { id: 'returnEndValue', type: 'number', value: 120, min: 0 };
  const returnDuration = { id: 'returnYears', type: 'number', value: 1, min: 0 };
  const returnSubperiod = { id: 'returnSubperiod', value: 1, min: 1, max: 64 };

  function returnValueDomain({ returnStartValue, returnEndValue }) {
    return [0, Math.max(1, 1.6 * (returnStartValue || 0), returnEndValue || 0), 120];
  }

  function annuityFactor(rate, periods) {
    return rate === 0 ? periods : -Math.expm1(-Math.log1p(rate) * periods) / rate;
  }

  function annualAnnuityModel(costs) {
    return {
      fields: [
        { id: 'annualAnnuityFirstPv', type: 'number', value: costs ? 100000 : 50000 },
        { id: 'annualAnnuityFirstYears', value: 5, min: 1, max: 50 },
        ...(costs ? [{ id: 'annualAnnuityFirstRecurring', type: 'number', value: 10000, min: 0 }] : []),
        { id: 'annualAnnuitySecondPv', type: 'number', value: costs ? 150000 : 60000 },
        { id: 'annualAnnuitySecondYears', value: costs ? 8 : 7, min: 1, max: 50 },
        ...(costs ? [{ id: 'annualAnnuitySecondRecurring', type: 'number', value: 8000, min: 0 }] : []),
        { id: 'discountRate', type: 'number', value: 10, min: -99.9 }
      ],
      horizontal: 'discountRate',
      domain: ({ discountRate }) => [Math.min(-5, discountRate || 0), Math.max(30, discountRate || 0), 120],
      outputs: ['annualAnnuityFirst', 'annualAnnuitySecond'],
      readouts: ['annualAnnuityFirstFactor', 'annualAnnuitySecondFactor'],
      calculate({ annualAnnuityFirstPv, annualAnnuityFirstYears, annualAnnuityFirstRecurring = 0,
        annualAnnuitySecondPv, annualAnnuitySecondYears, annualAnnuitySecondRecurring = 0, discountRate }) {
        if (!(discountRate > -100)) return {};

        const annualAnnuityFirstFactor = annuityFactor(discountRate / 100, annualAnnuityFirstYears);
        const annualAnnuitySecondFactor = annuityFactor(discountRate / 100, annualAnnuitySecondYears);
        return {
          annualAnnuityFirst: annualAnnuityFirstPv / annualAnnuityFirstFactor + annualAnnuityFirstRecurring,
          annualAnnuitySecond: annualAnnuitySecondPv / annualAnnuitySecondFactor + annualAnnuitySecondRecurring,
          annualAnnuityFirstFactor, annualAnnuitySecondFactor
        };
      },
      outputNumberOptions: { maximumFractionDigits: 6 }
    };
  }

  function discountedCashFlowValue({ valuationCashFlows, valuationTerminalValue, discountRate }) {
    if (!validSample(valuationCashFlows) || !(discountRate > -100) || !Number.isFinite(valuationTerminalValue)) return {};

    const discount = discountFactor(discountRate, 1, 'curveAnnual');
    const valuationFlowPv = polynomialValue([0, ...valuationCashFlows], discount);
    const valuationTerminalPv = valuationTerminalValue * discount ** valuationCashFlows.length;
    return { valuationFlowPv, valuationTerminalPv, valuationTotal: valuationFlowPv + valuationTerminalPv };
  }

  function dividendGrowthValue({ dividendLastPaid, dividendInitialGrowth, dividendStableGrowth, dividendHighGrowthYears,
    dividendDiscountRate, dividendValuationMethod }) {
    if (!(dividendLastPaid >= 0 && dividendStableGrowth > -100 && dividendInitialGrowth > -100 &&
        dividendDiscountRate > dividendStableGrowth && Number.isInteger(dividendHighGrowthYears) &&
        dividendHighGrowthYears >= 0 && dividendHighGrowthYears <= 50)) return {};

    const growth = dividendStableGrowth / 100;
    const spread = (dividendDiscountRate - dividendStableGrowth) / 100;
    const earlyGrowth = dividendInitialGrowth / 100;
    if (dividendValuationMethod === 'dividendHModel') {
      if (earlyGrowth < growth) return {};

      const dividendStableComponent = dividendLastPaid * (1 + growth) / spread;
      const dividendGrowthComponent = dividendLastPaid * (dividendHighGrowthYears / 2) * (earlyGrowth - growth) / spread;
      return { dividendStableComponent, dividendGrowthComponent,
        dividendValue: dividendStableComponent + dividendGrowthComponent };
    }

    let dividend = dividendLastPaid;
    const forecasts = Array.from({ length: dividendHighGrowthYears }, () => {
      dividend *= 1 + earlyGrowth;
      return dividend;
    });
    const dividendNext = forecasts[0] ?? dividendLastPaid * (1 + growth);
    const dividendTerminalValue = dividend * (1 + growth) / spread;
    const { valuationTotal, valuationTerminalPv, valuationFlowPv } = dividendHighGrowthYears
      ? discountedCashFlowValue({ valuationCashFlows: forecasts, valuationTerminalValue: dividendTerminalValue, discountRate: dividendDiscountRate })
      : { valuationTotal: dividendTerminalValue, valuationTerminalPv: dividendTerminalValue, valuationFlowPv: 0 };
    return { dividendNext, dividendTerminalValue, dividendValue: valuationTotal,
      dividendStableComponent: valuationTerminalPv, dividendGrowthComponent: valuationFlowPv };
  }

  function cashAndCarryValues({ carrySpot, carryFundingRate, carryYears, carryNetReceipts, carryMarketFutures }) {
    const accrual = carryFundingRate / 100 * carryYears;
    if (!(carrySpot >= 0 && carryYears >= 0 && accrual > -1) ||
        !Number.isFinite(carryNetReceipts) || !Number.isFinite(carryMarketFutures)) return {};

    const carryFinancingCost = carrySpot * accrual;
    const carryFairFutures = carrySpot + carryFinancingCost - carryNetReceipts;
    const carryObservedBasis = carryMarketFutures - carrySpot;
    const carryProfit = carryMarketFutures - carryFairFutures;
    return { carryFairFutures, carryFinancingCost, carryObservedBasis, carryProfit, carryReverseProfit: -carryProfit };
  }

  function discountedBenefitCost({ annualBenefitItems, annualCostItems, benefitInitialCost, benefitYears, benefitDiscountRate }) {
    if (!(benefitInitialCost >= 0 && Number.isInteger(benefitYears) && benefitYears > 0 &&
        benefitDiscountRate > -100 && validSample(annualBenefitItems) && validSample(annualCostItems)) ||
        annualCostItems.some(value => value < 0)) return {};

    const annualBenefits = annualBenefitItems.reduce((total, value) => total + value, 0);
    const recurringCosts = annualCostItems.reduce((total, value) => total + value, 0);
    const payments = annuityFactor(benefitDiscountRate / 100, benefitYears);
    const discountedBenefits = annualBenefits * payments;
    const discountedCosts = benefitInitialCost + recurringCosts * payments;
    return {
      discountedBenefits, discountedCosts, benefitNetValue: discountedBenefits - discountedCosts,
      benefitCostRatio: discountedCosts > 0 ? discountedBenefits / discountedCosts : undefined
    };
  }

  function realGdpGrowth({ previousNominalGdp, currentNominalGdp, previousGdpDeflator, currentGdpDeflator }) {
    if (!(previousNominalGdp > 0 && currentNominalGdp > 0 && previousGdpDeflator > 0 && currentGdpDeflator > 0)) return {};

    const previousRealGdp = previousNominalGdp / previousGdpDeflator * 100;
    const currentRealGdp = currentNominalGdp / currentGdpDeflator * 100;
    return {
      previousRealGdp, currentRealGdp,
      realGdpChange: 100 * (currentRealGdp / previousRealGdp - 1),
      nominalGdpChange: 100 * (currentNominalGdp / previousNominalGdp - 1)
    };
  }

  function loanAmortization({ principal, loanAnnualRate, loanTerm, paymentNumber }) {
    const payment = Math.round(paymentNumber);
    if (payment < 0 || payment > loanTerm || !Number.isFinite(principal)) return {};

    const rate = loanAnnualRate / 1200;
    const monthlyPayment = principal / annuityFactor(rate, loanTerm);
    const loanBalance = monthlyPayment * annuityFactor(rate, loanTerm - payment);
    const loanInterest = payment === 0 ? 0 : rate * monthlyPayment * annuityFactor(rate, loanTerm - payment + 1);
    return {
      loanBalance,
      loanInterest,
      loanPrincipal: payment === 0 ? 0 : monthlyPayment - loanInterest,
      monthlyPayment
    };
  }

  const maximumEventCount = 250;
  const logFactorials = [0];
  for (let index = 1; index <= maximumEventCount; index++) {
    logFactorials.push(logFactorials[index - 1] + Math.log(index));
  }
  const eventCount = { id: 'eventCount', value: 7, min: 0, max: maximumEventCount };

  function logCombination(total, count) {
    return logFactorials[total] - logFactorials[count] - logFactorials[total - count];
  }

  function binomialMass(trials, count, success) {
    if (success === 0 || success === 1) return Number(count === trials * success);
    return Math.exp(logCombination(trials, count)
      + count * Math.log(success) + (trials - count) * Math.log1p(-success));
  }

  function countDistribution(lastCount, massAt) {
    let total = 0;
    return Array.from({ length: lastCount + 1 }, (_, count) => {
      const pointProbability = massAt(count);
      total += pointProbability;
      return { pointProbability, cumulativeProbability: Math.min(1, total) };
    });
  }

  function poissonMean({ meanEvents, eventIntervals }) {
    return meanEvents * eventIntervals;
  }

  function binomialDistribution({ trialCount, trialProbability }) {
    const distribution = countDistribution(trialCount, count => binomialMass(trialCount, count, trialProbability / 100));
    distribution.at(-1).cumulativeProbability = 1;
    return distribution;
  }

  function poissonDistribution(parameters) {
    const mean = poissonMean(parameters);
    if (!(Number.isFinite(mean) && mean >= 0)) return;

    const logMean = Math.log(mean);
    return countDistribution(maximumEventCount, count => count === 0
      ? Math.exp(-mean) : Math.exp(count * logMean - mean - logFactorials[count]));
  }

  function trialsUntilSuccesses(target) {
    const successes = { id: 'targetSuccesses', value: target, min: 1, max: 64 };
    const probability = { id: 'trialProbability', type: 'number', value: 50, min: 0.0001, max: 100 };
    const fields = target === 1 ? [probability, eventCount] : [successes, probability, eventCount];
    const parametersFor = ({ targetSuccesses = target, trialProbability }) => [targetSuccesses, trialProbability / 100];
    return discreteDistribution(fields, parameters => {
      const [count, chance] = parametersFor(parameters);
      const horizon = (count + 5 * Math.sqrt(count * (1 - chance))) / chance;
      return [0, Math.min(maximumEventCount, Math.max(20, Math.ceil(horizon), parameters.eventCount))];
    }, parameters => {
      const [count, chance] = parametersFor(parameters);
      if (!(chance > 0 && chance <= 1 && Number.isSafeInteger(count) && count >= 1 && count <= 64)) return;

      return countDistribution(maximumEventCount, trials => {
        if (trials < count) return 0;
        if (chance === 1) return Number(trials === count);
        return Math.exp(logCombination(trials - 1, count - 1) + count * Math.log(chance) +
          (trials - count) * Math.log1p(-chance));
      });
    });
  }

  function hypergeometricDistribution({ populationSize, populationSuccesses, sampleDraws }) {
    if (![populationSize, populationSuccesses, sampleDraws].every(Number.isSafeInteger) ||
        populationSize < 1 || populationSize > maximumEventCount ||
        populationSuccesses < 0 || populationSuccesses > populationSize || sampleDraws < 0 || sampleDraws > populationSize) return;

    const failures = populationSize - populationSuccesses;
    const first = Math.max(0, sampleDraws - failures);
    const last = Math.min(populationSuccesses, sampleDraws);
    const denominator = logCombination(populationSize, sampleDraws);
    const distribution = countDistribution(last, count => count < first ? 0 : Math.exp(
      logCombination(populationSuccesses, count) + logCombination(failures, sampleDraws - count) - denominator));
    distribution.at(-1).cumulativeProbability = 1;
    return distribution;
  }

  function discreteDistribution(fields, getDomain, distribution) {
    return {
      fields,
      horizontal: 'eventCount',
      domain: getDomain,
      discrete: true,
      outputs: ['pointProbability', 'cumulativeProbability'],
      numberOptions: { maximumSignificantDigits: 8 },
      prepareParameters: parameters => ({ ...parameters, distribution: distribution(parameters) }),
      calculate(parameters) {
        const values = parameters.distribution ?? distribution(parameters);
        if (!values) return {};

        return values[Math.round(parameters.eventCount)] ?? { pointProbability: 0, cumulativeProbability: 1 };
      }
    };
  }

  const distributionValue = { id: 'distributionValue', type: 'number', value: 0 };
  const continuousDistribution = {
    horizontal: 'distributionValue',
    outputs: ['probabilityDensity', 'cumulativeProbability'],
    separateOutputs: ['cumulativeProbability'],
    numberOptions: { maximumSignificantDigits: 7 }
  };

  const gaussianComponentField = { id: 'mixtureComponents', type: 'matrix', value: '0.65 -0.3 0.8\n0.35 2.5 1.1' };

  function gaussianComponents(rows) {
    if (rows.length < 1 || rows.length > 6 || !matrixMatches(rows, rows.length, 3) ||
        rows.some(([weight, _mean, spread]) => weight < 0 || spread <= 0)) return;

    const scale = Math.max(...rows.map(([weight]) => weight));
    if (!(scale > 0)) return;
    const weights = normalizeProbability(rows.map(([weight]) => weight / scale));
    return rows.map(([, mean, spread], index) => [weights[index], mean, spread]);
  }

  function gaussianMixture({ mixture, distributionValue: x }) {
    if (!mixture?.length) return {};
    let probabilityDensity = 0;
    let cumulativeProbability = 0;
    let mixtureMean = 0;
    for (const [weight, mean, spread] of mixture) {
      if (weight === 0) continue;

      const z = (x - mean) / spread;
      probabilityDensity += weight * normalDensity(z) / spread;
      cumulativeProbability += weight * normalCdf(z);
      mixtureMean += weight * mean;
    }
    const mixtureVariance = mixture.reduce((total, [weight, mean, spread]) =>
      weight === 0 ? total : total + weight * (spread ** 2 + (mean - mixtureMean) ** 2), 0);
    return { probabilityDensity, cumulativeProbability, mixtureMean, mixtureVariance };
  }

  function mixturePosterior(components, sample) {
    const statistics = sample.map(value => {
      const logDensities = components.map(([weight, mean, spread]) =>
        Math.log(weight) - Math.log(spread) - Math.log(2 * Math.PI) / 2 - ((value - mean) / spread) ** 2 / 2);
      const largest = Math.max(...logDensities);
      const densities = logDensities.map(term => Math.exp(term - largest));
      const total = densities.reduce((sum, density) => sum + density, 0);
      return { logDensity: largest + Math.log(total), responsibilities: densities.map(density => density / total) };
    });
    const likelihood = statistics.reduce((sum, entry) => sum + entry.logDensity, 0);
    if (!Number.isFinite(likelihood)) return;

    const counts = components.map((_, index) => statistics.reduce((sum, entry) => sum + entry.responsibilities[index], 0));
    return { likelihood, counts, responsibilities: statistics.map(entry => entry.responsibilities) };
  }

  const maximumMixtureIterations = 24;
  function gaussianMixtureHistory(parameters) {
    const { mixtureComponents, mixtureObservations: sample, mixtureMinimumSpread } = parameters;
    const initial = gaussianComponents(mixtureComponents);
    if (!initial || sample.length < 2 || sample.length > 128 || !sample.every(Number.isFinite) || !(mixtureMinimumSpread > 0)) return parameters;

    let components = initial.map(([weight, mean, spread]) => [weight, mean, Math.max(spread, mixtureMinimumSpread)]);
    const mixtureHistory = [];
    for (let iteration = 0; iteration <= maximumMixtureIterations; iteration++) {
      const state = mixturePosterior(components, sample);
      if (!state) break;
      mixtureHistory.push({ ...state, components });
      const { counts, responsibilities } = state;
      components = components.map(([, oldMean, oldSpread], index) => {
        const count = counts[index];
        if (count === 0) return [0, oldMean, oldSpread];

        const mean = sample.reduce((sum, value, i) => sum + (responsibilities[i][index] / count) * value, 0);
        const variance = sample.reduce((sum, value, i) => {
          const weight = responsibilities[i][index] / count;
          return weight === 0 ? sum : sum + weight * (value - mean) ** 2;
        }, 0);
        return [count / sample.length, mean, Math.max(Math.sqrt(variance), mixtureMinimumSpread)];
      });
    }
    return { ...parameters, mixtureHistory };
  }

  function johnsonTransform(score, shape, stretch, location, scale) {
    return location + scale * Math.sinh((score - shape) / stretch);
  }

  function johnsonDistribution({ johnsonShape: shape, johnsonStretch: stretch, johnsonLocation: location,
    johnsonScale: scale, distributionValue: value, johnsonNormalScore: score }) {
    if (!(stretch > 0 && scale > 0)) return {};
    const standardized = (value - location) / scale;
    const normalScore = shape + stretch * Math.asinh(standardized);
    const a = -shape / stretch;
    const spread = Math.exp(1 / stretch ** 2);
    const johnsonMean = location + scale * Math.sqrt(spread) * Math.sinh(a);
    const johnsonVariance = scale ** 2 / 2 * Math.expm1(1 / stretch ** 2) * (spread * Math.cosh(2 * a) + 1);
    return {
      probabilityDensity: stretch * normalDensity(normalScore) / (scale * Math.hypot(1, standardized)),
      cumulativeProbability: normalCdf(normalScore), johnsonMean, johnsonVariance,
      johnsonTransformed: johnsonTransform(score, shape, stretch, location, scale)
    };
  }

  function normalFitSample(parameters) {
    const { fitObservations, distributionCenter, distributionSpread } = parameters;
    const count = fitObservations.length;
    if (count < 2 || count > 128 || !fitObservations.every(Number.isFinite) || !(distributionSpread > 0)) return parameters;

    const sorted = fitObservations.slice().sort((a, b) => a - b);
    const standardized = sorted.map(value => (value - distributionCenter) / distributionSpread);
    let fitKsStatistic = 0;
    let fitAdStatistic = -count;
    const normalFit = standardized.map((value, index) => {
      const cumulativeProbability = normalCdf(value);
      const empiricalAfter = (index + 1) / count;
      const empiricalBefore = index / count;
      fitKsStatistic = Math.max(fitKsStatistic, empiricalAfter - cumulativeProbability, cumulativeProbability - empiricalBefore);
      fitAdStatistic -= (2 * index + 1) / count * (normalLogCdf(value) + normalLogCdf(-standardized[count - 1 - index]));
      return { empiricalBefore, empiricalAfter, cumulativeProbability, fitOrderedValue: sorted[index] };
    });
    return { ...parameters, normalFit, fitKsStatistic, fitAdStatistic: Math.max(0, fitAdStatistic) };
  }

  function informationCriteria(logLikelihood, parameterCount, observations) {
    return { aic: 2 * parameterCount - 2 * logLikelihood, bic: Math.log(observations) * parameterCount - 2 * logLikelihood };
  }

  const fitParameterCountField = { id: 'fitParameterCount', value: 2, min: 0, max: 40 };
  const fitSampleCountField = { id: 'fitSampleCount', value: 100, min: 1, max: 1000 };

  function prepareHansenTest(parameters) {
    const { hansenMoments, hansenCovariance, fitParameterCount } = parameters;
    const size = hansenMoments.length;
    if (size < 2 || size > 8 || fitParameterCount >= size || !Number.isSafeInteger(fitParameterCount) ||
        fitParameterCount < 0 || !vectorMatches(hansenMoments, size)) return parameters;

    const factor = covarianceFactor(hansenCovariance, size);
    if (!factor?.every((row, index) => row[index] > 0)) return parameters;

    const scaledMoments = solveCovariance(factor, hansenMoments);
    return { ...parameters, hansenDistance: innerProduct(hansenMoments, scaledMoments), hansenDegrees: size - fitParameterCount };
  }

  function outcomeDistribution(values, weights) {
    if (values.length < 1 || values.length > 64 || (!weights && new Set(values).size !== values.length) || !values.every(Number.isFinite) ||
        (weights && (weights.length !== values.length || !weights.every(weight => Number.isFinite(weight) && weight >= 0)))) return;

    const massScale = weights ? Math.max(...weights) : 1;
    if (!(massScale > 0)) return;

    const aggregate = new Map();
    values.forEach((value, index) => aggregate.set(value, (aggregate.get(value) ?? 0) + (weights ? weights[index] / massScale : 1)));
    const pairs = [...aggregate].sort(([a], [b]) => a - b).map(([value, weight]) => ({ value, weight }));
    const total = pairs.reduce((sum, row) => sum + row.weight, 0);
    const valueScale = Math.max(...values.map(Math.abs)) || 1;
    const centeredMean = pairs.reduce((sum, { value, weight }) => sum + (value / valueScale) * (weight / total), 0);
    const variance = pairs.reduce((sum, { value, weight }) => sum + (value / valueScale - centeredMean) ** 2 * (weight / total), 0);
    const outcomeDeviation = Math.sqrt(variance) * valueScale;
    const statistics = { outcomeMean: centeredMean * valueScale, outcomeVariance: outcomeDeviation ** 2, outcomeDeviation };
    let cumulative = 0;
    return pairs.map(({ value, weight }, index) => {
      const pointProbability = weight / total;
      cumulative += pointProbability;
      return { outcomeValue: value, pointProbability,
        cumulativeProbability: index === pairs.length - 1 ? 1 : Math.min(1, cumulative), ...statistics };
    });
  }

  function standardPartialMoment(shift, order) {
    if (shift < -1) {
      // M_(n+1) = shift * M_n + n * M_(n-1). Solve the moment ratios backwards in the small tail.
      let ratio = 0;
      let product = 1;
      for (let degree = 256; degree >= 1; degree--) {
        ratio = degree / (ratio - shift);
        if (degree <= order) product *= ratio;
      }
      return normalDensity(shift) * product / (ratio - shift);
    }

    let lower = normalCdf(shift);
    if (order === 0) return lower;

    let moment = shift * lower + normalDensity(shift);
    for (let degree = 2; degree <= order; degree++) {
      [lower, moment] = [moment, shift * moment + (degree - 1) * lower];
    }
    return moment;
  }

  function partialMoments({ partialRows, partialDistribution, partialThreshold, partialOrder, partialNormalMean, partialNormalSpread }) {
    const contribution = difference => difference > 0 ? difference ** partialOrder : 0;
    if (!Number.isFinite(partialThreshold)) return {};

    if (partialDistribution === 'partialNormal') {
      if (!(Number.isFinite(partialNormalMean) && partialNormalSpread >= 0)) return {};

      const gap = partialThreshold - partialNormalMean;
      if (partialNormalSpread === 0) return { lowerPartialMoment: contribution(gap), upperPartialMoment: contribution(-gap) };

      const shift = gap / partialNormalSpread;
      const scale = partialNormalSpread ** partialOrder;
      return { lowerPartialMoment: scale * standardPartialMoment(shift, partialOrder),
        upperPartialMoment: scale * standardPartialMoment(-shift, partialOrder) };
    }
    if (!partialRows) return {};

    return partialRows.reduce((moments, { outcomeValue, pointProbability }) => ({
      lowerPartialMoment: moments.lowerPartialMoment + pointProbability * contribution(partialThreshold - outcomeValue),
      upperPartialMoment: moments.upperPartialMoment + pointProbability * contribution(outcomeValue - partialThreshold)
    }), { lowerPartialMoment: 0, upperPartialMoment: 0 });
  }

  function partialPerformanceRatios(parameters) {
    const { partialOrder, partialDistribution, partialNormalMean, partialRows, partialThreshold } = parameters;
    const first = partialMoments({ ...parameters, partialOrder: 1 });
    const higher = partialOrder === 1 ? first : partialMoments(parameters);
    const expected = partialDistribution === 'partialNormal' ? partialNormalMean : partialRows?.[0]?.outcomeMean;
    const downside = higher.lowerPartialMoment ** (1 / partialOrder);
    return {
      partialOmega: first.lowerPartialMoment > 0 ? first.upperPartialMoment / first.lowerPartialMoment : undefined,
      partialKappa: downside > 0 ? (expected - partialThreshold) / downside : undefined,
      partialExpectedReturn: expected, lowerPartialMoment: higher.lowerPartialMoment, upperPartialMoment: higher.upperPartialMoment
    };
  }

  function partialMomentModel(ratios) {
    return {
      fields: [
        { id: 'partialDistribution', type: 'select', value: 'partialOutcomes', choices: ['partialOutcomes', 'partialNormal'] },
        { id: 'utilityPayoffs', label: 'partialReturns', type: 'series', value: '1\n2\n-1\n-3\n4' },
        { id: 'utilityOutcomeWeights', type: 'series', value: '1\n1\n1\n1\n1' },
        { id: 'partialNormalMean', type: 'number', value: 1 },
        { id: 'partialNormalSpread', type: 'number', value: 2, min: 0 },
        { id: 'partialThreshold', type: 'number', value: 1 },
        { id: 'partialOrder', value: ratios ? 3 : 1, min: ratios ? 1 : 0, max: 6 }
      ],
      horizontal: 'partialThreshold',
      outputs: ratios ? ['partialOmega', 'partialKappa'] : ['lowerPartialMoment', 'upperPartialMoment'],
      readouts: ratios ? ['partialExpectedReturn', 'lowerPartialMoment', 'upperPartialMoment'] : [],
      prepareParameters: parameters => ({
        ...parameters,
        partialRows: parameters.partialDistribution === 'partialOutcomes'
          ? outcomeDistribution(parameters.utilityPayoffs, parameters.utilityOutcomeWeights)?.filter(row => row.pointProbability > 0) : undefined
      }),
      domain({ partialRows, partialNormalMean, partialNormalSpread, partialThreshold }) {
        const values = partialRows?.map(row => row.outcomeValue) ??
          [partialNormalMean - 4 * partialNormalSpread, partialNormalMean + 4 * partialNormalSpread];
        const finite = [...values, partialThreshold].filter(Number.isFinite);
        const low = finite.length ? Math.min(...finite) : -1;
        const high = finite.length ? Math.max(...finite) : 1;
        return low === high ? [low - 1, high + 1, 96] : [low, high, 96];
      },
      breakpoints: ({ partialRows, partialNormalMean }) => partialRows?.map(row => row.outcomeValue) ?? [partialNormalMean],
      calculate: ratios ? partialPerformanceRatios : partialMoments,
      outputNumberOptions: { maximumSignificantDigits: 8 }
    };
  }

  function outcomeDistributionModel(uniform) {
    const fields = [{ id: 'outcomeValues', type: 'series', value: '1\n2\n3\n4\n5\n6' }];
    if (!uniform) fields.push({ id: 'outcomeWeights', type: 'series', value: '1\n2\n5\n5\n2\n1' });
    fields.push({ id: 'outcomePosition', value: 3, min: 1, max: 64 });
    return {
      fields, horizontal: 'outcomePosition', discrete: true,
      domain: ({ outcomes }) => [1, outcomes?.length ?? 1],
      outputs: ['pointProbability', 'cumulativeProbability'],
      readouts: ['outcomeValue', 'outcomeMean', 'outcomeVariance', 'outcomeDeviation'],
      outputNumberOptions: { maximumSignificantDigits: 8 },
      prepareParameters: parameters => ({ ...parameters, outcomes: outcomeDistribution(parameters.outcomeValues, parameters.outcomeWeights) }),
      calculate({ outcomePosition, outcomes }) {
        return outcomes?.[Math.round(outcomePosition) - 1] ?? {};
      }
    };
  }

  const lotteryUtility = {
    utilityLinear: { evaluate: value => value, inverse: value => value },
    utilitySquareRoot: { evaluate: Math.sqrt, inverse: value => value ** 2 },
    utilityLogarithm: { evaluate: Math.log, inverse: Math.exp }
  };

  function prepareExpectedUtility(parameters) {
    const { utilityKind, utilityPayoffs, utilityOutcomeWeights, utilityGuaranteedWealth } = parameters;
    const model = lotteryUtility[utilityKind];
    const distribution = outcomeDistribution(utilityPayoffs, utilityOutcomeWeights)?.filter(row => row.pointProbability > 0);
    if (!model || !distribution?.length) return parameters;

    const outcomes = distribution.map(row => ({ ...row, utilityOfOutcome: model.evaluate(row.outcomeValue) }));
    if (!outcomes.every(row => Number.isFinite(row.utilityOfOutcome))) return parameters;

    const utilityExpectedWealth = outcomes[0].outcomeMean;
    const expectedUtility = utilityKind === 'utilityLinear' ? utilityExpectedWealth
      : outcomes.reduce((sum, row) => sum + row.pointProbability * row.utilityOfOutcome, 0);
    const utilityCertaintyEquivalent = Math.max(outcomes[0].outcomeValue,
      Math.min(outcomes.at(-1).outcomeValue, model.inverse(expectedUtility)));
    return {
      ...parameters, outcomes, expectedUtility, utilityExpectedWealth, utilityCertaintyEquivalent,
      utilityRiskPremium: utilityExpectedWealth - utilityCertaintyEquivalent,
      utilityOfExpectedWealth: model.evaluate(utilityExpectedWealth),
      utilityOfGuaranteedWealth: model.evaluate(utilityGuaranteedWealth)
    };
  }

  const jensenFunctions = {
    jensenSquare: value => value ** 2,
    utilitySquareRoot: lotteryUtility.utilitySquareRoot.evaluate,
    utilityLogarithm: lotteryUtility.utilityLogarithm.evaluate,
    utilityLinear: lotteryUtility.utilityLinear.evaluate,
    jensenCallPayoff: (value, strike) => Math.max(0, value - strike),
    jensenDownsideLoss: (value, target) => Math.max(0, target - value) ** 2
  };

  function prepareJensen(parameters) {
    const { utilityPayoffs, utilityOutcomeWeights, jensenFunction, jensenThreshold } = parameters;
    const evaluate = jensenFunctions[jensenFunction];
    const rows = outcomeDistribution(utilityPayoffs, utilityOutcomeWeights)?.filter(row => row.pointProbability > 0);
    if (!evaluate || !rows?.length) return parameters;

    const transformed = rows.map(row => evaluate(row.outcomeValue, jensenThreshold));
    if (!transformed.every(Number.isFinite)) return parameters;

    const jensenMean = rows[0].outcomeMean;
    const jensenFunctionOfMean = evaluate(jensenMean, jensenThreshold);
    const jensenMeanOfFunction = jensenFunction === 'utilityLinear' ? jensenMean
      : rows.reduce((sum, row, index) => sum + row.pointProbability * transformed[index], 0);
    return {
      ...parameters, jensenRows: rows, jensenMean, jensenFunctionOfMean, jensenMeanOfFunction,
      jensenDifference: jensenMeanOfFunction - jensenFunctionOfMean
    };
  }

  function utilityCurve({ utilityKind, utilityWealth, utilityA, utilityB }) {
    if (!Number.isFinite(utilityWealth)) return {};

    let utilityLevel;
    let utilityMarginal;
    let utilityAbsoluteAversion;
    switch (utilityKind) {
      case 'utilityLinear':
        utilityLevel = utilityA * utilityWealth + utilityB;
        utilityMarginal = utilityA;
        utilityAbsoluteAversion = 0;
        break;
      case 'utilityQuadratic':
        utilityLevel = utilityWealth * (utilityA - utilityB * utilityWealth);
        utilityMarginal = utilityA - 2 * utilityB * utilityWealth;
        utilityAbsoluteAversion = 2 * utilityB / utilityMarginal;
        break;
      case 'utilityExponential': {
        const exponent = -utilityA * utilityWealth;
        utilityLevel = -Math.expm1(exponent);
        utilityMarginal = utilityA * Math.exp(exponent);
        utilityAbsoluteAversion = utilityA;
        break;
      }
      case 'utilitySquareRoot':
        utilityLevel = Math.sqrt(utilityWealth);
        utilityMarginal = 0.5 / utilityLevel;
        utilityAbsoluteAversion = 0.5 / utilityWealth;
        break;
      case 'utilityLogarithm':
      case 'utilityCrra': {
        const coefficient = utilityKind === 'utilityLogarithm' ? 1 : utilityA;
        const log = Math.log(utilityWealth);
        if (!Number.isFinite(log)) return {};

        const power = 1 - coefficient;
        utilityLevel = power === 0 ? log : Math.expm1(power * log) / power;
        utilityMarginal = Math.exp(-coefficient * log);
        utilityAbsoluteAversion = coefficient / utilityWealth;
        break;
      }
    }

    const increasing = utilityKind === 'utilityExponential' ? utilityA > 0
      : utilityMarginal > 0 && Number.isFinite(utilityMarginal);
    const utilityRelativeAversion = increasing ? utilityWealth * utilityAbsoluteAversion : undefined;
    return { utilityLevel, utilityMarginal, utilityAbsoluteAversion: increasing ? utilityAbsoluteAversion : undefined, utilityRelativeAversion };
  }

  function penalizedCoefficients(matrix, scales, absolutePenalty, squaredPenalty) {
    const columns = scales.length;
    const differences = matrix.map(row => row[columns]);
    const tolerance = 1e-10 * Math.max(1, Math.hypot(...differences));
    const coefficients = Array(columns).fill(0);
    const basis = scales.map((_, column) => matrix.map(row => row[column]));
    const normsSquared = basis.map(column => column.reduce((sum, value) => sum + value ** 2, 0));
    const thresholds = scales.map(scale => absolutePenalty / (2 * scale));
    const ridgeWeights = scales.map(scale => squaredPenalty === 0 ? 0 : (Math.sqrt(squaredPenalty) / scale) ** 2);
    const dotResidual = column => column.reduce((total, entry, index) => total + entry * differences[index], 0);

    for (let pass = 0; pass < 4000; pass++) {
      let largestStep = 0;
      basis.forEach((column, index) => {
        const norm = normsSquared[index];
        if (!norm) return;

        const product = dotResidual(column) + norm * coefficients[index];
        const next = Math.sign(product) * Math.max(0, Math.abs(product) - thresholds[index]) / (norm + ridgeWeights[index]);
        const change = next - coefficients[index];
        coefficients[index] = next;
        largestStep = Math.max(largestStep, Math.abs(change));
        column.forEach((value, row) => { differences[row] -= value * change; });
      });
      if (largestStep > tolerance) continue;

      const optimal = basis.every((column, index) => {
        const product = dotResidual(column) - ridgeWeights[index] * coefficients[index];
        const allowed = thresholds[index];
        const coefficient = coefficients[index];
        return coefficient === 0 ? Math.abs(product) <= allowed + tolerance
          : Math.abs(product - Math.sign(coefficient) * allowed) <= tolerance;
      });
      if (optimal) return coefficients;
    }
  }

  function fitRegression(predictors, observations, inputWeights, { absolutePenalty = 0, squaredPenalty = 0 } = {}) {
    const count = observations.length;
    const columns = predictors[0]?.length;
    if (!(columns >= 1 && columns <= 8 && count >= 2 && count <= 64 && count === predictors.length)) return;
    const penalized = absolutePenalty > 0 || squaredPenalty > 0;
    if (!penalized && count <= columns) return;
    if (!observations.every(Number.isFinite) ||
        !predictors.every(row => row.length === columns && row.every(Number.isFinite))) return;

    const provided = inputWeights ?? observations.map(() => 1);
    if (provided.length !== count || !provided.every(weight => Number.isFinite(weight) && weight >= 0)) return;
    const largestWeight = Math.max(...provided);
    if (largestWeight === 0) return;

    const weights = provided.map(weight => weight / largestWeight);
    const weightSum = weights.reduce((sum, weight) => sum + weight, 0);
    const firstObserved = weights.findIndex(weight => weight > 0);
    const weightedMean = values => {
      const origin = values[firstObserved];
      const offset = values.reduce((sum, value, index) => sum + (weights[index] ? (value - origin) * (weights[index] / weightSum) : 0), 0);
      return origin + offset;
    };
    const meanResponse = weightedMean(observations);
    const meanPredictors = predictors[0].map((_, column) => weightedMean(predictors.map(row => row[column])));
    const centered = predictors.map(row => row.map((value, column) => value - meanPredictors[column]));
    const scales = meanPredictors.map((_, column) => {
      const largest = Math.max(...centered.map((row, index) => weights[index] ? Math.abs(row[column]) : 0));
      return largest || (penalized ? 1 : 0);
    });
    if (scales.some(scale => !(scale > 0 && Number.isFinite(scale)))) return;

    // Orthogonalize weighted, centered predictors. Keep the response in the last column.
    const matrix = centered.map((row, index) => {
      const weight = Math.sqrt(weights[index]);
      return [...row.map((value, column) => value / scales[column] * weight), (observations[index] - meanResponse) * weight];
    });
    if (absolutePenalty === 0 && squaredPenalty > 0) {
      for (let column = 0; column < columns; column++) {
        const row = Array(columns + 1).fill(0);
        row[column] = Math.sqrt(squaredPenalty) / scales[column];
        matrix.push(row);
      }
    }
    const coefficients = absolutePenalty > 0
      ? penalizedCoefficients(matrix, scales, absolutePenalty, squaredPenalty)
      : window.AlgopediaCharts.leastSquaresCoefficients(matrix, columns)?.[0];
    if (!coefficients) return;
    const slopes = coefficients.map((value, column) => value / scales[column]);
    const intercept = slopes.reduce((value, slope, column) => value - slope * meanPredictors[column], meanResponse);
    const fitted = centered.map(row => row.reduce((value, input, column) => value + input * slopes[column], meanResponse));
    const squares = values => values.reduce((total, value, index) => total + weights[index] * value ** 2, 0);
    const errorSquares = squares(observations.map((value, index) => value - fitted[index]));
    const totalSquares = squares(observations.map(value => value - meanResponse));
    const residualSum = errorSquares * largestWeight;
    const penaltyCost = penalized ? slopes.reduce((sum, value) =>
      sum + absolutePenalty * Math.abs(value) + squaredPenalty * value ** 2, 0) : 0;
    return {
      fitted, intercept, slopes, meanPredictors, meanResponse,
      residualSum,
      penalizedResidualSum: residualSum + penaltyCost,
      meanSquaredResidual: errorSquares / weightSum,
      fitDetermination: totalSquares > 0 ? Math.max(0, Math.min(1, 1 - errorSquares / totalSquares)) : undefined
    };
  }

  function linearFitModel({ multiple = false, weighted = false, regularization } = {}) {
    const observation = { id: 'observationNumber', value: 1, min: 1, max: 64 };
    const fields = [
      { id: 'regressionPredictors', type: multiple ? 'matrix' : 'series',
        value: multiple ? '1 2\n2 1\n3 1\n4 4\n5 3' : '1\n2\n3\n4\n5' },
      { id: 'regressionObservations', type: 'series', value: '2\n4.5\n5\n8.5\n10' },
      ...(weighted ? [{ id: 'regressionWeights', type: 'series', value: '1\n1\n2\n2\n1' }] : []),
      ...(regularization ? [{ id: 'penaltyStrength', value: 1, min: 0, max: 50, step: 0.1 }] : []),
      ...(regularization === 'elastic' ? [{ id: 'penaltyMix', value: 50, min: 0, max: 100 }] : []),
      observation
    ];
    const fit = parameters => {
      const strength = parameters.penaltyStrength ?? 0;
      const mix = (parameters.penaltyMix ?? 50) / 100;
      const absolutePenalty = regularization === 'lasso' ? strength : regularization === 'elastic' ? strength * mix : 0;
      const squaredPenalty = regularization === 'ridge' ? strength : regularization === 'elastic' ? strength * (1 - mix) / 2 : 0;
      return fitRegression(
        multiple ? parameters.regressionPredictors : parameters.regressionPredictors.map(value => [value]),
        parameters.regressionObservations, parameters.regressionWeights, { absolutePenalty, squaredPenalty }
      );
    };
    const formatNumber = value => ({ parameters, numbers }) => Number.isFinite(parameters.fit?.[value])
      ? numbers.format(parameters.fit[value]) : '—';
    return {
      fields,
      horizontal: observation.id,
      domain: ({ regressionObservations }) => [1, Math.max(1, Math.min(64, regressionObservations.length))],
      outputs: ['observedResponse', 'fittedResponse'],
      numberOptions: { maximumSignificantDigits: 8 },
      prepareParameters: parameters => ({ ...parameters, fit: fit(parameters) }),
      calculate(parameters) {
        const result = Object.hasOwn(parameters, 'fit') ? parameters.fit : fit(parameters);
        const index = Math.round(parameters.observationNumber) - 1;
        const observedResponse = parameters.regressionObservations[index];
        const fittedResponse = result?.fitted[index];
        return { observedResponse, fittedResponse, selectedResidual: observedResponse - fittedResponse };
      },
      readouts: {
        fitIntercept: formatNumber('intercept'),
        fitSlopes: ({ parameters, numbers }) => parameters.fit?.slopes.map(numbers.format).join(' · ') ?? '—',
        ...(!multiple ? {
          fitMeanPredictor: ({ parameters, numbers }) => parameters.fit ? numbers.format(parameters.fit.meanPredictors[0]) : '—',
          fitMeanResponse: formatNumber('meanResponse')
        } : {}),
        residualSum: formatNumber('residualSum'),
        meanSquaredResidual: formatNumber('meanSquaredResidual'),
        fitDetermination: formatNumber('fitDetermination'),
        selectedResidual: ({ result, numbers }) => Number.isFinite(result.selectedResidual) ? numbers.format(result.selectedResidual) : '—',
        ...(regularization ? { penalizedResidualSum: formatNumber('penalizedResidualSum') } : {}),
        ...(multiple && !weighted && !regularization ? {
          adjustedDetermination({ parameters, numbers }) {
            const count = parameters.regressionObservations.length;
            const predictors = parameters.fit?.slopes.length;
            const rSquared = parameters.fit?.fitDetermination;
            return Number.isFinite(rSquared) && count > predictors + 1
              ? numbers.format(1 - (1 - rSquared) * (count - 1) / (count - predictors - 1))
              : '—';
          }
        } : {})
      }
    };
  }

  const regressionQuantileField = { id: 'regressionQuantile', value: 50, min: 1, max: 99, step: 1 };

  const quantileRegressionModel = {
    fields: [
      { id: 'quantilePairs', type: 'matrix', value: '1 0.8\n1 1.6\n2 2\n3 2.3\n3 3.8\n4 4.4\n5 4.7\n5 8.2' },
      regressionQuantileField,
      { id: 'quantilePredictionX', type: 'number', value: 4 },
      { id: 'observationNumber', value: 1, min: 1, max: 64 }
    ],
    horizontal: 'observationNumber',
    domain: ({ quantilePairs }) => [1, Math.max(1, Math.min(64, quantilePairs.length))],
    outputs: ['observedResponse', 'fittedResponse'],
    readouts: ['quantileIntercept', 'quantileSlope', 'quantileTotalLoss', 'quantileAtX'],
    prepareParameters(parameters) {
      const { fitQuantileLine } = window.AlgopediaCharts;
      const quantileFit = fitQuantileLine(parameters.quantilePairs, parameters.regressionQuantile / 100);
      return { ...parameters, quantileFit };
    },
    calculate({ quantileFit, quantilePairs, observationNumber, quantilePredictionX }) {
      if (!quantileFit) return {};

      const row = quantilePairs[Math.round(observationNumber) - 1];
      return {
        observedResponse: row?.[1], fittedResponse: row ? quantileFit.predict(row[0]) : undefined,
        quantileIntercept: quantileFit.intercept, quantileSlope: quantileFit.slope,
        quantileTotalLoss: quantileFit.loss, quantileAtX: quantileFit.predict(quantilePredictionX)
      };
    },
    outputNumberOptions: { maximumFractionDigits: 8 }
  };

  function supportVectorLine(rows, penalty, fitIntercept) {
    const origin = rows[0][0];
    const sample = rows.map(([x, y]) => [x - origin, y]);
    const evaluate = slope => {
      const { intercept, loss } = fitIntercept(sample, slope);
      return {
        slope, intercept: intercept - slope * origin, loss,
        objective: slope * slope / 2 + penalty * loss,
        predict: x => intercept + slope * (x - origin)
      };
    };
    let best = evaluate(0);
    // A candidate with objective at most the zero-slope fit cannot exceed this norm.
    const bound = Math.sqrt(2 * best.objective);
    if (!Number.isFinite(bound)) return;

    let left = -bound;
    let right = bound;
    for (let step = 0; step < 88 && right > left; step++) {
      const third = (right - left) / 3;
      const low = evaluate(left + third);
      const high = evaluate(right - third);
      if (low.objective < best.objective) best = low;
      if (high.objective < best.objective) best = high;
      if (low.objective <= high.objective) right -= third;
      else left += third;
    }
    return best;
  }

  function fitLinearSvc(rows, penalty, hardMargin) {
    if (rows.length < 2 || rows.length > 64 || (!hardMargin && !(penalty >= 0)) ||
        !rows.every(row => vectorMatches(row, 2) && Math.abs(row[1]) === 1)) return;

    const positive = rows.filter(([, label]) => label > 0).map(([x]) => x);
    const negative = rows.filter(([, label]) => label < 0).map(([x]) => x);
    if (!(positive.length && negative.length)) return;

    if (hardMargin) {
      const rightGap = Math.min(...positive) - Math.max(...negative);
      const leftGap = Math.min(...negative) - Math.max(...positive);
      const width = Math.max(rightGap, leftGap);
      if (!(width > 0)) return;

      const slope = (rightGap > 0 ? 2 : -2) / width;
      const boundary = rightGap > 0 ? Math.max(...negative) + width / 2 : Math.max(...positive) + width / 2;
      return { slope, intercept: -slope * boundary, loss: 0, objective: slope * slope / 2, predict: x => slope * (x - boundary) };
    }

    return supportVectorLine(rows, penalty, (sample, slope) => {
      // The hinge loss is minimized between the two adjacent margin breakpoints for the intercept.
      const thresholds = sample.map(([x, label]) => label - slope * x).sort((a, b) => a - b);
      const intercept = (thresholds[positive.length - 1] + thresholds[positive.length]) / 2;
      const loss = sample.reduce((total, [x, label]) => total + Math.max(0, 1 - label * (slope * x + intercept)), 0);
      return { intercept, loss };
    });
  }

  function fitLinearSvr(rows, penalty, epsilon) {
    if (rows.length < 2 || rows.length > 64 || !(penalty >= 0 && epsilon >= 0) ||
        !rows.every(row => vectorMatches(row, 2))) return;

    return supportVectorLine(rows, penalty, (sample, slope) => {
      const limits = sample.flatMap(([x, value]) => [value - slope * x - epsilon, value - slope * x + epsilon])
        .sort((a, b) => a - b);
      const intercept = (limits[sample.length - 1] + limits[sample.length]) / 2;
      const loss = sample.reduce((total, [x, observed]) => total + Math.max(0, Math.abs(observed - slope * x - intercept) - epsilon), 0);
      return { intercept, loss };
    });
  }

  const supportPenalty = { id: 'svmPenalty', type: 'number', value: 1, min: 0 };
  const supportPredictor = { id: 'svmPredictionX', type: 'number', value: 0.5 };

  function supportPredictorDomain({ svmRows, svmPredictionX }) {
    const selected = Number.isFinite(svmPredictionX) ? svmPredictionX : 0;
    const sample = svmRows.slice(0, 64).map(row => row[0]).filter(Number.isFinite);
    const left = Math.min(-1, selected, ...sample);
    const right = Math.max(1, selected, ...sample);
    return [left, right, 120];
  }

  const optimizationDirection = { id: 'optimizationDirection', type: 'select',
    choices: ['maximizeObjective', 'minimizeObjective'], value: 'maximizeObjective' };
  const linearTolerance = 64 * Number.EPSILON;

  function linearVerticalSlice(constraints, x) {
    let lower = 0;
    let upper = Infinity;
    for (const [a, b, limit] of constraints) {
      const remainder = limit - a * x;
      if (b > 0) upper = Math.min(upper, remainder / b);
      else if (b < 0) lower = Math.max(lower, remainder / b);
      else if (remainder < -linearTolerance * Math.max(Math.abs(limit), Math.abs(a * x))) return;
    }
    if (!Number.isFinite(lower) || upper === -Infinity ||
        lower > upper + linearTolerance * Math.max(1, Math.abs(lower), Math.abs(upper))) return;

    return { lpLowerBoundary: lower, lpUpperBoundary: Math.max(lower, upper) };
  }

  function linearImprovingRay(constraints, xWeight, yWeight) {
    let low = 0;
    let high = 1;
    // Rescale a recession direction to d = (t, 1 - t) in the nonnegative quadrant.
    for (const [a, b] of constraints) {
      if (a > b) high = Math.min(high, -b / (a - b));
      else if (a < b) low = Math.max(low, -b / (a - b));
      else if (b > 0) return false;
    }
    if (low > high + linearTolerance) return false;

    const position = xWeight >= yWeight ? high : low;
    const gain = position * xWeight + (1 - position) * yWeight;
    return gain > linearTolerance * Math.max(Math.abs(xWeight), Math.abs(yWeight));
  }

  function prepareLinearProgram(parameters) {
    const { lpConstraints, lpObjectiveX, lpObjectiveY, optimizationDirection } = parameters;
    if (lpConstraints.length > 64 || !lpConstraints.every(row => vectorMatches(row, 3)) ||
        !Number.isFinite(lpObjectiveX) || !Number.isFinite(lpObjectiveY)) return parameters;

    const constraints = lpConstraints.map(([a, b, limit]) => {
      const scale = Math.max(Math.abs(a), Math.abs(b)) || Math.abs(limit) || 1;
      return [a / scale, b / scale, limit / scale];
    });
    if (!constraints.every(row => row.every(Number.isFinite))) return parameters;

    const halfPlanes = [...constraints, [-1, 0, 0], [0, -1, 0]];
    const vertices = [];
    const direction = optimizationDirection === 'minimizeObjective' ? -1 : 1;
    let optimum;
    for (let first = 0; first < halfPlanes.length; first++) {
      const [a, b, c] = halfPlanes[first];
      for (let second = first + 1; second < halfPlanes.length; second++) {
        const [d, e, f] = halfPlanes[second];
        const determinant = a * e - b * d;
        if (determinant === 0) continue;

        const x = (c * e - b * f) / determinant;
        const y = (a * f - c * d) / determinant;
        if (!Number.isFinite(x) || !Number.isFinite(y) || !halfPlanes.every(([p, q, limit]) => {
          const aTerm = p * x;
          const bTerm = q * y;
          const tolerance = linearTolerance * Math.max(1, Math.abs(limit), Math.abs(aTerm) + Math.abs(bTerm));
          return aTerm + bTerm <= limit + tolerance;
        })) continue;

        const point = [Math.max(0, x), Math.max(0, y)];
        const value = lpObjectiveX * point[0] + lpObjectiveY * point[1];
        vertices.push(point);
        if (!optimum || direction * (value - optimum.value) > 0) optimum = { point, value };
      }
    }
    const status = !vertices.length ? 'lpInfeasible'
      : linearImprovingRay(constraints, direction * lpObjectiveX, direction * lpObjectiveY) ? 'lpUnbounded' : 'lpOptimal';
    return { ...parameters, lpSolution: { constraints, vertices, status, optimum: status === 'lpOptimal' ? optimum : undefined } };
  }

  function prepareBinaryProgram(parameters) {
    const { binaryItems, binaryExposureLimit, optimizationDirection } = parameters;
    if (!binaryItems.length || binaryItems.length > 16 || !(binaryExposureLimit >= 0) ||
        !binaryItems.every(row => vectorMatches(row, 3) && row[1] >= 0 && row[2] >= 0)) return parameters;

    const possibilities = [{ value: 0, cost: 0, exposure: 0, mask: 0 }];
    binaryItems.forEach(([value, cost, exposure], item) => {
      const count = possibilities.length;
      for (let index = 0; index < count; index++) {
        const previous = possibilities[index];
        const risk = previous.exposure + exposure;
        if (risk <= binaryExposureLimit + linearTolerance * binaryExposureLimit) {
          possibilities.push({ value: previous.value + value, cost: previous.cost + cost,
            exposure: risk, mask: previous.mask | (1 << item) });
        }
      }
    });

    const direction = optimizationDirection === 'minimizeObjective' ? -1 : 1;
    possibilities.sort((a, b) => a.cost - b.cost || direction * (b.value - a.value));
    const frontier = [];
    for (const candidate of possibilities) {
      if (!frontier.length || direction * (candidate.value - frontier.at(-1).value) > 0) frontier.push(candidate);
    }
    return { ...parameters, binaryFrontier: frontier };
  }

  function binarySelectionAtBudget(frontier, budget) {
    const limit = budget + linearTolerance * budget;
    let left = 0;
    let right = frontier.length;
    while (left < right) {
      const middle = Math.floor((left + right) / 2);
      if (frontier[middle].cost <= limit) left = middle + 1;
      else right = middle;
    }
    return left ? frontier[left - 1] : undefined;
  }

  function durbinWatson({ orderedResiduals, residualCount }) {
    const count = Math.round(residualCount);
    if (orderedResiduals.length > 64 || count < 2 || count > orderedResiduals.length) return {};

    const residuals = orderedResiduals.slice(0, count);
    if (!residuals.every(Number.isFinite)) return {};

    const scale = Math.max(...residuals.map(Math.abs));
    if (!scale) return {};

    const values = residuals.map(value => value / scale);
    const sumSquares = values.reduce((sum, value) => sum + value ** 2, 0);
    const successiveDifferences = values.slice(1).reduce((sum, value, index) => sum + (value - values[index]) ** 2, 0);
    return { dwStatistic: successiveDifferences / sumSquares };
  }

  function yieldCurveLoadings(maturity, decayTime) {
    const x = maturity / decayTime;
    const exponential = Math.exp(-x);
    const slope = x === 0 ? 1 : -Math.expm1(-x) / x;
    // The series avoids cancellation in the curvature loading at short horizons.
    const curvature = x < 1e-4 ? x * (1 / 2 - x / 3 + x ** 2 / 8 - x ** 3 / 30) : slope - exponential;
    return { slope, curvature, exponential, forwardCurvature: Number.isFinite(x) ? x * exponential : 0 };
  }

  function yieldCurveModel(svensson) {
    // Federal Reserve nominal curve parameters for 1979-10-05 and 2005-05-24.
    const fields = [
      { id: 'curveLevel', type: 'number', value: svensson ? 1.21302955437476e-13 : 9.08199747280864 },
      { id: 'curveSlope', type: 'number', value: svensson ? 2.72767426598343 : 1.84221310100258 },
      { id: 'curveCurvature', type: 'number', value: svensson ? 4.19513289233681 : 4.04491136232318 },
      { id: 'curveDecayTime', type: 'number', min: 0.000001, value: svensson ? 1.31157694909246 : 0.289285860687268 }
    ];
    if (svensson) fields.push(
      { id: 'curveSecondCurvature', type: 'number', value: 13.80032259274 },
      { id: 'curveSecondDecayTime', type: 'number', min: 0.000001, value: 13.082649282188 }
    );
    fields.push({ id: 'curveMaturity', value: 10, min: 0, max: 30, step: 0.25 });
    return {
      fields, horizontal: 'curveMaturity', outputs: ['curveSpotRate', 'curveForwardRate'],
      domain: () => [0, 30, 120], outputNumberOptions: { maximumFractionDigits: 5 },
      calculate({ curveLevel, curveSlope, curveCurvature, curveDecayTime,
        curveSecondCurvature = 0, curveSecondDecayTime = 1, curveMaturity }) {
        if (!(curveMaturity >= 0 && curveDecayTime > 0 && curveSecondDecayTime > 0)) return {};

        const first = yieldCurveLoadings(curveMaturity, curveDecayTime);
        const second = yieldCurveLoadings(curveMaturity, curveSecondDecayTime);
        return {
          curveSpotRate: curveLevel + curveSlope * first.slope +
            curveCurvature * first.curvature + curveSecondCurvature * second.curvature,
          curveForwardRate: curveLevel + curveSlope * first.exponential +
            curveCurvature * first.forwardCurvature + curveSecondCurvature * second.forwardCurvature
        };
      }
    };
  }

  const sampleInput = { id: 'sampleObservations', type: 'series', value: '10\n12\n8\n16\n14' };
  const sampleCount = { id: 'sampleCount', value: 5, min: 1, max: 64 };
  const sampleDomain = ({ sampleObservations }) => [1, Math.max(1, Math.min(64, sampleObservations.length))];

  function validSample(values) {
    return values.length > 0 && values.length <= 64 && values.every(Number.isFinite);
  }

  function samplePrefix(values, count) {
    const length = Math.round(count);
    if (!validSample(values) || !Number.isSafeInteger(length) || length < 1 || length > values.length) return [];
    return values.slice(0, length);
  }

  function sigmaBounds({ distributionCenter, distributionSpread, sigmaDistance }) {
    if (!(Number.isFinite(distributionCenter) && distributionSpread >= 0 && sigmaDistance >= 0)) return {};

    const offset = sigmaDistance * distributionSpread;
    return {
      sigmaLower: distributionCenter - offset,
      sigmaUpper: distributionCenter + offset,
      sigmaMean: distributionCenter,
      sigmaDeviation: distributionSpread
    };
  }

  const sigmaDistance = { id: 'sigmaDistance', value: 3, min: 0, max: 6, step: 0.05 };
  const sigmaRange = {
    horizontal: 'sigmaDistance',
    domain: () => [0, 6, 120],
    calculate: sigmaBounds,
    outputNumberOptions: { maximumFractionDigits: 6 }
  };

  function annualReturnSequence({ sampleObservations, annualReturnsCount, initialValue }) {
    const values = samplePrefix(sampleObservations, annualReturnsCount);
    if (!values.length || values.some(value => value < -100) || !(Number.isFinite(initialValue) && initialValue >= 0)) return {};

    let arithmetic = 0;
    let logGrowth = 0;
    for (const value of values) {
      arithmetic += value / values.length;
      logGrowth += Math.log1p(value / 100);
    }
    return {
      aagr: arithmetic,
      cagr: 100 * Math.expm1(logGrowth / values.length),
      cumulativeReturn: 100 * Math.expm1(logGrowth),
      endingValue: initialValue === 0 ? 0 : initialValue * Math.exp(logGrowth)
    };
  }

  function positionExposure({ exposurePositions, sampleCount, exposureNav }) {
    const values = samplePrefix(exposurePositions, sampleCount);
    if (!values.length) return {};

    let exposureLong = 0;
    let exposureShort = 0;
    for (const value of values) {
      exposureLong += Math.max(0, value);
      exposureShort += Math.max(0, -value);
    }
    const exposureGross = exposureLong + exposureShort;
    const exposureNet = exposureLong - exposureShort;
    return { exposureLong, exposureShort, exposureGross, exposureNet,
      exposureGrossShare: exposureNav > 0 ? 100 * (exposureGross / exposureNav) : undefined,
      exposureNetShare: exposureNav > 0 ? 100 * (exposureNet / exposureNav) : undefined };
  }

  function valueWeightedHoldings(duration) {
    return {
      fields: [
        { id: 'valuationHoldings', label: duration ? 'durationHoldings' : 'marketCapHoldings',
          type: duration ? 'matrix' : 'series',
          value: duration ? '100000 5\n200000 3\n300000 7' : '120\n210\n350\n80' },
        { id: 'valuationHolding', value: 2, min: 1, max: 64 }
      ],
      horizontal: 'valuationHolding',
      domain: ({ valuationHoldings }) => [1, Math.max(1, Math.min(64, valuationHoldings.length))],
      outputs: duration ? ['valuationWeight', 'durationContribution'] : ['valuationWeight'],
      separateOutputs: duration ? ['durationContribution'] : [],
      readouts: duration ? ['totalMarketValue', 'portfolioWeightedDuration'] : ['totalMarketValue'],
      prepareParameters(parameters) {
        const { valuationHoldings } = parameters;
        if (!valuationHoldings.length || valuationHoldings.length > 64 ||
            (duration && !valuationHoldings.every(row => vectorMatches(row, 2)))) return parameters;

        const values = duration ? valuationHoldings.map(([value]) => value) : valuationHoldings;
        const totalMarketValue = values.reduce((sum, value) => sum + value, 0);
        if (!(totalMarketValue > 0 && Number.isFinite(totalMarketValue)) ||
            !values.every(value => Number.isFinite(value) && value >= 0)) return parameters;

        const weights = normalizeProbability(values);
        const contributions = duration ? weights.map((weight, index) => weight * valuationHoldings[index][1]) : [];
        return { ...parameters, valuationWeights: weights, contributions, totalMarketValue,
          portfolioWeightedDuration: contributions.reduce((sum, value) => sum + value, 0) };
      },
      calculate({ valuationWeights, valuationHolding, contributions, totalMarketValue, portfolioWeightedDuration }) {
        const index = valuationHolding - 1;
        return { valuationWeight: 100 * valuationWeights?.[index], durationContribution: contributions?.[index],
          totalMarketValue, portfolioWeightedDuration };
      },
      outputNumberOptions: { maximumSignificantDigits: 8 }
    };
  }

  function prepareStatePrices(parameters) {
    const { statePricingRows } = parameters;
    if (!statePricingRows.length || statePricingRows.length > 64 ||
        !statePricingRows.every(row => vectorMatches(row, 3) && row[0] >= 0 && row[1] > 0)) return parameters;

    const weights = statePricingRows.map(([weight]) => weight);
    const total = weights.reduce((sum, value) => sum + value, 0);
    if (!(total > 0 && Number.isFinite(total))) return parameters;

    const probabilities = normalizeProbability(weights);
    const stateValues = statePricingRows.map(([, discount, payoff], index) => {
      const statePrice = probabilities[index] * discount;
      return { statePrice, statePayoffContribution: statePrice * payoff };
    });
    return { ...parameters, stateValues,
      stateAssetValue: stateValues.reduce((sum, state) => sum + state.statePayoffContribution, 0),
      stateRisklessDiscount: stateValues.reduce((sum, state) => sum + state.statePrice, 0) };
  }

  const statePricingIndex = { id: 'statePricingIndex', value: 1, min: 1, max: 64 };
  const statePricingChart = {
    horizontal: 'statePricingIndex',
    domain: ({ stateValues }) => [1, stateValues?.length ?? 1],
    outputs: ['statePayoffContribution', 'statePrice'],
    separateOutputs: ['statePrice'],
    readouts: ['stateAssetValue', 'stateRisklessDiscount'],
    calculate({ stateValues, statePricingIndex, stateAssetValue, stateRisklessDiscount }) {
      return { ...stateValues?.[statePricingIndex - 1], stateAssetValue, stateRisklessDiscount };
    },
    outputNumberOptions: { maximumSignificantDigits: 8 }
  };

  function prepareConsumptionStatePrices(parameters) {
    const { stateConsumptionRows, stateTimePreference, stateRiskAversion } = parameters;
    if (!(stateTimePreference > 0 && stateTimePreference <= 1 && stateRiskAversion >= 0) ||
        !stateConsumptionRows.every(row => vectorMatches(row, 3) && row[1] > 0)) return parameters;

    const statePricingRows = stateConsumptionRows.map(([weight, growth, payoff]) =>
      [weight, stateTimePreference * growth ** (-stateRiskAversion), payoff]);
    return prepareStatePrices({ ...parameters, statePricingRows });
  }

  function lorenzDistribution(parameters) {
    const { sampleObservations } = parameters;
    if (!validSample(sampleObservations) || sampleObservations.some(value => value < 0)) return parameters;

    const sorted = [...sampleObservations].sort((first, second) => first - second);
    const scale = sorted.at(-1);
    if (!(scale > 0)) return parameters;

    const cumulative = [0];
    for (const value of sorted) cumulative.push(cumulative.at(-1) + value / scale);
    const total = cumulative.at(-1);
    const lorenzCumulative = cumulative.map(value => value / total);
    const lorenzArea = (0.5 + lorenzCumulative.slice(1, -1).reduce((sum, value) => sum + value, 0)) / sorted.length;
    return { ...parameters, lorenzCumulative, lorenzArea };
  }

  function lorenzShares({ lorenzCumulative, lorenzPopulationShare, lorenzArea }) {
    if (!lorenzCumulative || !(lorenzPopulationShare >= 0 && lorenzPopulationShare <= 100)) return {};

    const count = lorenzCumulative.length - 1;
    const position = lorenzPopulationShare * count / 100;
    const lower = Math.floor(position);
    const fraction = position - lower;
    const left = lorenzCumulative[lower];
    const right = lorenzCumulative[Math.min(count, lower + 1)];
    return {
      lorenzShare: 100 * (left + fraction * (right - left)),
      equalityShare: lorenzPopulationShare,
      lorenzArea,
      lorenzGap: 0.5 - lorenzArea,
      giniCoefficient: Math.max(0, Math.min(1 - 1 / count, 1 - 2 * lorenzArea))
    };
  }

  function marketConcentration(parameters) {
    const { sampleObservations } = parameters;
    if (!validSample(sampleObservations) || sampleObservations.some(value => value < 0)) return parameters;

    const scale = Math.max(...sampleObservations);
    if (!(scale > 0)) return parameters;

    const weights = sampleObservations.map(value => value / scale);
    const total = weights.reduce((sum, weight) => sum + weight, 0);
    return { ...parameters, marketShares: weights.map(weight => 100 * weight / total) };
  }

  function concentrationAfterTransfer({ marketShares, marketTransfer }) {
    if (!marketShares || !(marketTransfer >= 0 && marketTransfer <= 100)) return {};

    const [buyer, seller = 0] = marketShares;
    const transferredShare = seller * marketTransfer / 100;
    const marketHHI = marketShares.reduce((sum, share) => sum + share ** 2, 0);
    const hhiChange = 2 * transferredShare * (buyer - seller + transferredShare);
    return { marketHHI, futureHHI: marketHHI + hhiChange, hhiChange };
  }

  function interpolateOrderStatistic(sorted, position) {
    const lower = Math.floor(position);
    const fraction = position - lower;
    return fraction === 0 ? sorted[lower] : (1 - fraction) * sorted[lower] + fraction * sorted[lower + 1];
  }

  function sampleQuantile(sorted, probability) {
    return interpolateOrderStatistic(sorted, (sorted.length - 1) * probability);
  }

  function orderStatisticRank(size, probability, method) {
    return method === 'weibullQuantile' ? (size + 1) * probability : 1 + (size - 1) * probability;
  }

  function interpolatedSampleQuantile({ sortedQuantileSample, selectedPercentile, quantileMethod }) {
    if (!sortedQuantileSample || !(selectedPercentile >= 0 && selectedPercentile <= 100)) return {};

    const size = sortedQuantileSample.length;
    const quantileRawRank = orderStatisticRank(size, selectedPercentile / 100, quantileMethod);
    const position = Math.min(size - 1, Math.max(0, quantileRawRank - 1));
    const lower = Math.floor(position);
    return {
      summaryQuantile: interpolateOrderStatistic(sortedQuantileSample, position), quantileRawRank,
      quantileLowerValue: sortedQuantileSample[lower], quantileUpperValue: sortedQuantileSample[Math.ceil(position)],
      quantileFraction: position - lower
    };
  }

  function samplePerformanceRatios({ sampleObservations, sampleCount, performanceRiskFree, performanceTarget }) {
    const returns = samplePrefix(sampleObservations, sampleCount);
    if (!returns.length) return {};

    const { sampleMoments, downsideDeviation } = window.AlgopediaCharts;
    const { mean, variance } = sampleMoments(returns);
    const performanceStandardDeviation = Math.sqrt(variance);
    const performanceDownsideDeviation = downsideDeviation(returns, performanceTarget);
    const performanceMeanExcess = mean - performanceRiskFree;
    return {
      performanceMeanReturn: mean, performanceMeanExcess, performanceLastExcess: returns.at(-1) - performanceRiskFree,
      performanceStandardDeviation, performanceDownsideDeviation,
      performanceSharpeRatio: performanceStandardDeviation > 0 ? performanceMeanExcess / performanceStandardDeviation : undefined,
      performanceSortinoRatio: performanceDownsideDeviation > 0 ? (mean - performanceTarget) / performanceDownsideDeviation : undefined
    };
  }

  const pairedField = { id: 'pairedObservations', type: 'matrix', value: '1.5 1\n3 2\n-2 -1\n4 5\n2 1' };
  const pairCountField = { id: 'pairedSampleCount', value: 5, min: 2, max: 64 };
  const pairDomain = ({ pairedObservations }) => [2, Math.max(2, Math.min(64, pairedObservations.length))];

  function preparePairSample(parameters) {
    const { pairedObservations } = parameters;
    const count = pairedObservations.length;
    return { ...parameters, validPairs: count >= 2 && count <= 64 && matrixMatches(pairedObservations, count, 2) };
  }

  function pairSample({ pairedObservations, pairedSampleCount, validPairs }) {
    if (!(validPairs && Number.isInteger(pairedSampleCount) && pairedSampleCount >= 2 && pairedSampleCount <= pairedObservations.length)) return;
    return pairedObservations.slice(0, pairedSampleCount);
  }

  function pairedSampleStatistics(parameters) {
    const pairs = pairSample(parameters);
    if (!pairs) return {};

    const { count, cross, firstSquares, secondSquares, firstMean, secondMean, correlation } = window.AlgopediaCharts.pairedMoments(pairs);
    const divisor = count - Number(parameters.pairVarianceConvention === 'pairSampleVariance');
    return {
      pairPearson: correlation, pairCovariance: cross / divisor,
      pairFirstMean: firstMean, pairSecondMean: secondMean,
      pairFirstDeviation: Math.sqrt(firstSquares / divisor), pairSecondDeviation: Math.sqrt(secondSquares / divisor)
    };
  }

  function prepareCovarianceTable(parameters) {
    const { pairedObservations, pairVarianceConvention } = parameters;
    const rows = pairedObservations.length;
    const columns = pairedObservations[0]?.length;
    if (!(rows >= 2 && rows <= 64 && columns >= 2 && columns <= 8) || !matrixMatches(pairedObservations, rows, columns)) return parameters;

    const divisor = rows - Number(pairVarianceConvention === 'pairSampleVariance');
    const covariance = Array.from({ length: columns }, () => Array(columns).fill(0));
    const correlation = Array.from({ length: columns }, () => Array(columns).fill(NaN));
    for (let first = 0; first < columns; first++) {
      for (let second = first; second < columns; second++) {
        const data = pairedObservations.map(row => [row[first], row[second]]);
        const { cross, correlation: coefficient } = window.AlgopediaCharts.pairedMoments(data);
        covariance[first][second] = covariance[second][first] = cross / divisor;
        correlation[first][second] = correlation[second][first] = coefficient ?? NaN;
      }
    }
    return { ...parameters, pairCovarianceMatrix: covariance, pairCorrelationMatrix: correlation };
  }

  function covarianceComponents(covariance) {
    const scale = Math.max(...covariance.flat().map(Math.abs));
    const diagonal = covariance.map(row => row.map(value => scale === 0 ? 0 : value / scale));
    const axes = diagonal.map((row, i) => row.map((_, j) => Number(i === j)));
    const size = diagonal.length;

    // Jacobi rotations diagonalize the symmetric covariance while accumulating its eigenvectors.
    for (let step = 0; step < 40 * size * size; step++) {
      let row = 0;
      let column = 1;
      for (let i = 0; i < size; i++) {
        for (let j = i + 1; j < size; j++) {
          if (Math.abs(diagonal[i][j]) > Math.abs(diagonal[row][column])) [row, column] = [i, j];
        }
      }
      const offDiagonal = diagonal[row][column];
      if (Math.abs(offDiagonal) <= 2 * Number.EPSILON) break;

      const ratio = (diagonal[column][column] - diagonal[row][row]) / (2 * offDiagonal);
      const tangent = Math.sign(ratio || 1) / (Math.abs(ratio) + Math.hypot(1, ratio));
      const cosine = 1 / Math.hypot(1, tangent);
      const sine = tangent * cosine;
      diagonal[row][row] -= tangent * offDiagonal;
      diagonal[column][column] += tangent * offDiagonal;
      diagonal[row][column] = diagonal[column][row] = 0;
      for (let k = 0; k < size; k++) {
        const [a, b] = [axes[k][row], axes[k][column]];
        axes[k][row] = cosine * a - sine * b;
        axes[k][column] = sine * a + cosine * b;
        if (k === row || k === column) continue;

        const [first, second] = [diagonal[k][row], diagonal[k][column]];
        diagonal[k][row] = diagonal[row][k] = cosine * first - sine * second;
        diagonal[k][column] = diagonal[column][k] = sine * first + cosine * second;
      }
    }

    return transposeMatrix(axes).map((axis, index) => {
      const largest = axis.reduce((best, value) => Math.abs(value) > Math.abs(best) ? value : best, 0);
      return { axis: largest < 0 ? axis.map(value => -value) : axis, variance: scale * Math.max(0, diagonal[index][index]) };
    }).sort((first, second) => second.variance - first.variance);
  }

  function preparePrincipalComponents(parameters) {
    const { pairedObservations, pairCovarianceMatrix, pairCorrelationMatrix } =
      prepareCovarianceTable({ ...parameters, pairVarianceConvention: 'pairSampleVariance' });
    const standardized = parameters.pcaScaling === 'pcaCorrelationScaling';
    const pcaAnalysisMatrix = standardized ? pairCorrelationMatrix : pairCovarianceMatrix;
    if (!pcaAnalysisMatrix?.every(row => row.every(Number.isFinite))) return parameters;

    const axes = covarianceComponents(pcaAnalysisMatrix);
    const means = pcaAnalysisMatrix.map((_, column) =>
      pairedObservations.reduce((sum, row) => sum + row[column] / pairedObservations.length, 0));
    const deviations = means.map((_, column) => standardized ? Math.sqrt(pairCovarianceMatrix[column][column]) : 1);
    const pcaLoadings = axes.map(component => component.axis);
    const pcaVariances = axes.map(component => component.variance);
    const pcaScores = pairedObservations.map(row => {
      const centered = row.map((value, index) => (value - means[index]) / deviations[index]);
      return pcaLoadings.map(axis => innerProduct(centered, axis));
    });
    const maximum = pcaVariances[0];
    const total = maximum > 0 ? pcaVariances.reduce((sum, value) => sum + value / maximum, 0) : 0;
    return { ...parameters, pcaAnalysisMatrix, pcaScores, pcaLoadings, pcaVariances,
      pcaShares: pcaVariances.map(value => total > 0 ? 100 * (value / maximum) / total : undefined) };
  }

  function captureRatios(parameters) {
    const pairs = pairSample(parameters);
    if (!pairs) return {};

    const geometric = parameters.captureMethod === 'captureGeometric';
    if (geometric && pairs.some(row => row.some(value => value < -100))) return {};

    function capture(selected) {
      if (!selected.length) return;

      const average = column => geometric
        ? Math.expm1(selected.reduce((sum, row) => sum + Math.log1p(row[column] / 100) / selected.length, 0))
        : selected.reduce((sum, row) => sum + row[column] / selected.length, 0);
      const benchmark = average(1);
      return benchmark === 0 ? undefined : 100 * average(0) / benchmark;
    }
    const up = pairs.filter(([, benchmark]) => benchmark > 0);
    const down = pairs.filter(([, benchmark]) => benchmark < 0);
    return { upsideCapture: capture(up), downsideCapture: capture(down), captureUpCount: up.length, captureDownCount: down.length };
  }

  function partialCorrelation({ pairCorrelationXY: xy, pairCorrelationXZ: xz, pairCorrelationYZ: yz }) {
    if (!(Math.abs(xy) <= 1 && Math.abs(xz) < 1 && Math.abs(yz) < 1)) return {};

    const denominator = Math.sqrt((1 - xz) * (1 + xz) * (1 - yz) * (1 + yz));
    const coefficient = (xy - xz * yz) / denominator;
    return Math.abs(coefficient) <= 1 + 1e-10 ? { pairPartialCorrelation: Math.max(-1, Math.min(1, coefficient)) } : {};
  }

  const unitRootSample = {
    id: 'rootSample', type: 'series',
    value: '10\n11.2\n9.1\n10.4\n8.8\n9.9\n11.4\n10.9\n9.5\n9.4\n10.7\n12.2\n11.1\n9.2\n8.6\n10.2\n11.7\n10.3\n9.7\n10.6\n11.8\n10.9\n9.5\n10.1\n11.2\n9.8\n10.8\n10.4\n9.1\n10.9'
  };
  const rootSampleCount = { id: 'rootSampleCount', value: 30, min: 5, max: 128 };
  const rootTestLags = { id: 'rootTestLags', value: 1, min: 0, max: 12 };
  const rootDeterministicField = { id: 'rootDeterministic', type: 'select', value: 'rootIntercept' };
  const unitRootDispersion = {
    rootNoDeterministic: [-19.04, Infinity, -1.04, [0.6344, 1.2378, 0.032496], [0.4797, 0.93557, -0.06999, 0.033066]],
    rootIntercept: [-18.83, 2.74, -1.61, [2.1659, 1.4412, 0.038269], [1.7339, 0.93202, -0.12745, -0.010368]],
    rootTrend: [-16.18, 0.7, -2.89, [3.2512, 1.6047, 0.049588], [2.5261, 0.61654, -0.37956, -0.060285]]
  };

  function dickeyFullerPValue(statistic, deterministic) {
    if (!Number.isFinite(statistic)) return;

    // MacKinnon’s simulated response surfaces approximate the nonstandard null distribution.
    const [minimum, maximum, cutoff, smallTail, central] = unitRootDispersion[deterministic];
    if (statistic < minimum) return 0;
    if (statistic > maximum) return 1;
    return normalCdf(polynomialValue(statistic <= cutoff ? smallTail : central, statistic));
  }

  function unitRootTestModel(kind) {
    const kpss = kind === 'kpss';
    const pp = kind === 'pp';
    return {
      fields: [
        unitRootSample, rootSampleCount, { ...rootTestLags, label: kpss || pp ? 'rootKpssLags' : 'rootTestLags' },
        { ...rootDeterministicField, choices: kpss ? ['rootIntercept', 'rootTrend'] : ['rootNoDeterministic', 'rootIntercept', 'rootTrend'] }
      ],
      horizontal: 'rootSampleCount',
      domain: ({ rootSample }) => [5, Math.max(5, Math.min(128, rootSample.length))],
      outputs: ['rootTestStatistic', 'rootCritical5'],
      readouts: ['rootCritical1', 'rootCritical10',
        ...(pp ? ['rootUncorrectedStatistic', 'rootShortRunVariance', 'rootLongRunVariance'] : []),
        ...(kpss ? ['rootLongRunVariance'] : ['rootAdfPValue', 'rootLevelCoefficient', 'rootLevelError', 'rootRegressionObservations'])],
      prepareParameters: parameters => ({
        ...parameters,
        validRootSeries: parameters.rootSample.length <= 128 && parameters.rootSample.every(Number.isFinite)
      }),
      calculate({ rootSample, rootSampleCount, rootTestLags, rootDeterministic, validRootSeries }) {
        if (!validRootSeries || rootSampleCount > rootSample.length || rootSampleCount < 5) return {};

        const values = rootSample.slice(0, rootSampleCount);
        const test = window.AlgopediaCharts.calculateUnitRootTest(values, rootTestLags, rootDeterministic, kind);
        const [rootCritical1, rootCritical5, rootCritical10] = test.criticalValues ?? [];
        return {
          rootTestStatistic: test.statistic, rootCritical1, rootCritical5, rootCritical10,
          rootLevelCoefficient: test.levelCoefficient, rootLevelError: test.levelError,
          rootAdfPValue: kpss ? undefined : dickeyFullerPValue(test.statistic, rootDeterministic),
          rootRegressionObservations: test.observations, rootLongRunVariance: test.longRunVariance,
          rootUncorrectedStatistic: test.uncorrectedStatistic, rootShortRunVariance: test.shortRunVariance
        };
      },
      outputNumberOptions: { maximumSignificantDigits: 9 }
    };
  }

  function engleGrangerSample(parameters) {
    const { pairedObservations, rootTestLags } = parameters;
    if (pairedObservations.length < 8 || pairedObservations.length > 64 || !matrixMatches(pairedObservations, pairedObservations.length, 2)) return parameters;

    const series = pairedObservations.map(([first]) => first);
    const regression = fitRegression(pairedObservations.map(([, second]) => [second]), series);
    if (!regression) return parameters;

    const residuals = series.map((value, index) => value - regression.fitted[index]);
    const { statistic } = window.AlgopediaCharts.augmentedDickeyFuller(residuals, rootTestLags, 'rootNoDeterministic');
    // MacKinnon (2010), two series and an intercept in the cointegrating regression.
    const inverseCount = 1 / (series.length - 1);
    const curve = coefficients => polynomialValue(coefficients, inverseCount);
    return { ...parameters, rootEngleGranger: {
      residuals, rootHedgeRatio: regression.slopes[0], rootHedgeIntercept: regression.intercept, rootTestStatistic: statistic,
      rootCritical1: curve([-3.89644, -10.9519, -33.527]), rootCritical5: curve([-3.33613, -6.1101, -6.823]),
      rootCritical10: curve([-3.04445, -4.2412, -2.72])
    } };
  }

  function sampleStatistics({ sampleObservations, sampleCount }) {
    const values = samplePrefix(sampleObservations, sampleCount);
    if (!values.length) return {};

    const count = values.length;
    const { mean, variance } = window.AlgopediaCharts.sampleMoments(values);
    const sorted = values.sort((first, second) => first - second);
    const populationVariance = count === 1 ? 0 : variance * ((count - 1) / count);
    const frequencies = new Map();
    for (const value of sorted) frequencies.set(value, (frequencies.get(value) ?? 0) + 1);
    const maximumFrequency = Math.max(...frequencies.values());
    const modes = maximumFrequency > 1
      ? [...frequencies].filter(([, frequency]) => frequency === maximumFrequency).map(([value]) => value)
      : [];
    return {
      summaryMean: mean, summaryMedian: sampleQuantile(sorted, 0.5),
      summaryDeviation: Math.sqrt(variance), summaryVariance: variance,
      summaryPopulationVariance: populationVariance, summaryPopulationDeviation: Math.sqrt(populationVariance),
      summaryRange: sorted.at(-1) - sorted[0],
      summaryMeanAbsoluteDeviation: values.reduce((sum, value) => sum + Math.abs(value - mean) / count, 0),
      summaryModes: modes
    };
  }

  const sampleReadouts = Object.fromEntries(['summaryVariance', 'summaryPopulationVariance', 'summaryRange', 'summaryMeanAbsoluteDeviation']
    .map(id => [id, ({ result, numbers }) => Number.isFinite(result[id]) ? numbers.format(result[id]) : '—']));

  function sampleQuantiles({ sampleObservations, selectedPercentile }) {
    if (!validSample(sampleObservations) || !(selectedPercentile >= 0 && selectedPercentile <= 100)) return {};
    const sorted = [...sampleObservations].sort((first, second) => first - second);
    const lower = sampleQuantile(sorted, 0.25);
    const median = sampleQuantile(sorted, 0.5);
    const upper = sampleQuantile(sorted, 0.75);
    const distances = sorted.map(value => Math.abs(value - median)).sort((first, second) => first - second);
    return {
      summaryQuantile: sampleQuantile(sorted, selectedPercentile / 100),
      summaryLowerQuartile: lower, summaryMedian: median, summaryUpperQuartile: upper,
      summaryInterquartileRange: upper - lower, summaryMedianDeviation: sampleQuantile(distances, 0.5)
    };
  }

  function zScoreSampleModel() {
    return {
      fields: [
        { id: 'sampleObservations', type: 'series', value: '101\n102\n103\n100\n98\n105\n107\n95\n96\n99' },
        { id: 'zDegrees', value: 0, min: 0, max: 1 },
        { id: 'zObservation', value: 7, min: 1, max: 64 }
      ],
      horizontal: 'zObservation', outputs: ['zStandardScore'], readouts: ['zObservedValue', 'summaryMean', 'zDeviation'],
      domain: sampleDomain,
      prepareParameters(parameters) {
        const { sampleObservations: values, zDegrees } = parameters;
        const valid = validSample(values) && values.length >= 2 && (zDegrees === 0 || zDegrees === 1);
        return { ...parameters, zMoments: valid ? window.AlgopediaCharts.sampleMoments(values) : null };
      },
      calculate({ sampleObservations, zDegrees, zObservation, zMoments }) {
        if (!zMoments) return {};

        const zObservedValue = sampleObservations[Math.round(zObservation) - 1];
        const n = sampleObservations.length;
        const { mean, variance } = zMoments;
        const zDeviation = Math.sqrt(variance * (n - 1) / (n - zDegrees));
        return {
          zObservedValue, summaryMean: mean, zDeviation,
          zStandardScore: zDeviation > 0 ? (zObservedValue - mean) / zDeviation : undefined
        };
      }, outputNumberOptions: { maximumFractionDigits: 8 }
    };
  }

  function hodrickPrescottModel(outputGap) {
    const difference = outputGap ? 'hpGap' : 'hpCycle';
    return {
      fields: [
        { id: 'hpObservations', type: 'series', value: '98\n103\n101\n104\n110\n106\n112\n115\n113\n118\n115\n122' },
        { id: 'hpSmoothing', type: 'number', value: 1600, min: 0 },
        { id: 'hpPeriod', value: 12, min: 1, max: 64 }
      ],
      horizontal: 'hpPeriod', outputs: ['hpObserved', 'hpFitted', difference], separateOutputs: [difference],
      domain: ({ hpObservations }) => [1, Math.max(1, Math.min(64, hpObservations.length))],
      prepareParameters(parameters) {
        const { hpObservations: values, hpSmoothing } = parameters;
        const usable = validSample(values) && (!outputGap || values.every(value => value > 0));
        return {
          ...parameters,
          hpTrendValues: usable ? window.AlgopediaCharts.hodrickPrescottTrend(values, hpSmoothing) : []
        };
      },
      calculate({ hpPeriod, hpObservations, hpTrendValues }) {
        const index = Math.round(hpPeriod) - 1;
        const hpFitted = hpTrendValues[index];
        if (!Number.isFinite(hpFitted)) return {};

        const hpObserved = hpObservations[index];
        const hpCycle = hpObserved - hpFitted;
        return { hpObserved, hpFitted, hpCycle, hpGap: hpFitted > 0 ? 100 * hpCycle / hpFitted : undefined };
      }, outputNumberOptions: { maximumFractionDigits: 6 }
    };
  }

  function dailyVolatilitySample({ dailyClosingPrices, dailyReturnCount }) {
    const count = Math.round(dailyReturnCount);
    if (!Number.isSafeInteger(count) || count < 2 || count >= dailyClosingPrices.length ||
        dailyClosingPrices.length > 65 || !dailyClosingPrices.every(price => Number.isFinite(price) && price > 0)) return {};

    const returns = dailyClosingPrices.slice(1, count + 1)
      .map((close, index) => (close - dailyClosingPrices[index]) / dailyClosingPrices[index]);
    const { mean, variance } = window.AlgopediaCharts.sampleMoments(returns);
    return {
      dailySampleMean: 100 * mean, dailySampleVolatility: 100 * Math.sqrt(variance),
      dailyLastReturn: 100 * returns[count - 1], dailySampleVariance: variance
    };
  }

  function forecastErrors({ forecastActuals, forecastEstimates, forecastCount }) {
    const count = Math.round(forecastCount);
    if (!Number.isSafeInteger(count) || count < 1 || count > forecastActuals.length ||
        forecastActuals.length > 64 || forecastActuals.length !== forecastEstimates.length ||
        !forecastActuals.every(Number.isFinite) || !forecastEstimates.every(Number.isFinite)) return {};

    let absolute = 0;
    const scaledErrors = [];
    const rootCount = Math.sqrt(count);
    let percentage = 0;
    let percentageDefined = true;
    for (let index = 0; index < count; index++) {
      const actual = forecastActuals[index];
      const error = actual - forecastEstimates[index];
      absolute += Math.abs(error) / count;
      scaledErrors.push(error / rootCount);
      if (actual === 0) percentageDefined = false;
      else percentage += 100 * Math.abs(error / actual) / count;
    }
    const rmse = Math.hypot(...scaledErrors);
    return {
      forecastMae: absolute, forecastMse: rmse ** 2, forecastRmse: rmse,
      forecastMape: percentageDefined ? percentage : undefined
    };
  }

  const forecastComparison = {
    fields: [
      { id: 'forecastActuals', type: 'series', value: '100\n102\n101\n103\n104' },
      { id: 'forecastEstimates', type: 'series', value: '95\n99\n100\n102\n106' },
      { id: 'forecastCount', value: 5, min: 1, max: 64 }
    ],
    horizontal: 'forecastCount',
    domain: ({ forecastActuals, forecastEstimates }) => [1, Math.max(1, Math.min(64, forecastActuals.length, forecastEstimates.length))],
    calculate: forecastErrors,
    outputNumberOptions: { maximumFractionDigits: 5 }
  };

  function jointProbabilities({ probabilityTable, probabilityRow, probabilityColumn }) {
    const height = probabilityTable.length;
    const width = probabilityTable[0]?.length ?? 0;
    const row = Math.round(probabilityRow) - 1;
    const column = Math.round(probabilityColumn) - 1;
    if (!(row >= 0 && row < height && column >= 0 && column < width) || height > 12 || width > 12 ||
        !probabilityTable.every(values => values.length === width && values.every(value => Number.isFinite(value) && value >= 0))) return {};

    const scale = Math.max(...probabilityTable.flat());
    if (!(scale > 0)) return {};

    let total = 0;
    let rowSum = 0;
    let columnSum = 0;
    for (let i = 0; i < height; i++) {
      for (let j = 0; j < width; j++) {
        const weight = probabilityTable[i][j] / scale;
        total += weight;
        if (row === i) rowSum += weight;
        if (column === j) columnSum += weight;
      }
    }
    const joint = probabilityTable[row][column] / scale;
    return {
      jointCellProbability: joint / total,
      rowMarginalProbability: rowSum / total,
      columnMarginalProbability: columnSum / total,
      productOfMarginals: (rowSum / total) * (columnSum / total),
      rowGivenColumn: columnSum > 0 ? joint / columnSum : undefined,
      columnGivenRow: rowSum > 0 ? joint / rowSum : undefined
    };
  }

  function unionProbabilities({ eventsOnlyA, eventsOnlyB, eventsBoth, eventsNeither }) {
    const counts = [eventsOnlyA, eventsOnlyB, eventsBoth, eventsNeither];
    if (!counts.every(count => Number.isFinite(count) && count >= 0)) return {};

    const scale = Math.max(...counts);
    if (scale === 0) return {};

    const [a, b, both, neither] = counts.map(count => count / scale);
    const total = a + b + both + neither;
    return {
      eventProbabilityA: (a + both) / total, eventProbabilityB: (b + both) / total,
      eventUnion: (a + b + both) / total, eventIntersection: both / total, eventExclusive: (a + b) / total,
      eventComplement: neither / total
    };
  }

  const capmParameters = [
    { id: 'riskFreeReturn', value: 3, min: -10, max: 30, step: 0.25 },
    { id: 'marketReturn', value: 8, min: -30, max: 60, step: 0.25 },
    { id: 'beta', value: 1.2, min: -2, max: 3, step: 0.05 }
  ];
  const capmExpected = ({ riskFreeReturn, marketReturn, beta }) =>
    riskFreeReturn + beta * (marketReturn - riskFreeReturn);

  const kellyFields = [
    { id: 'winProbability', value: 60, min: 0, max: 100 },
    { id: 'winMultiple', value: 1.5, min: 0.1, max: 20, step: 0.1 }
  ];

  function binaryKellyFraction(winProbability, winMultiple) {
    return winProbability - (100 - winProbability) / winMultiple;
  }

  function kellyGrowth({ winProbability, winMultiple, wagerFraction, kellyScale, kellyInitialWealth }) {
    const p = winProbability / 100;
    const q = 1 - p;
    const fraction = wagerFraction / 100;
    if (!(p >= 0 && p <= 1 && winMultiple > 0 && fraction >= 0 && fraction <= 1 &&
        kellyInitialWealth > 0 && kellyScale >= 0 && kellyScale <= 100)) return {};

    const winFactor = 1 + fraction * winMultiple;
    const lossFactor = 1 - fraction;
    const growth = p * Math.log1p(fraction * winMultiple) + (q ? q * Math.log1p(-fraction) : 0);
    const slope = p * winMultiple / winFactor - (q ? q / lossFactor : 0);
    const kellyFraction = binaryKellyFraction(winProbability, winMultiple);
    const kellyNonnegative = Math.max(0, kellyFraction);
    return {
      kellyLogGrowth: growth, kellyGrowthDerivative: slope,
      kellyWinWealth: kellyInitialWealth * winFactor, kellyLossWealth: kellyInitialWealth * lossFactor,
      kellyExpectedLogWealth: Math.log(kellyInitialWealth) + growth,
      kellyEdge: p * winMultiple - q, kellyFraction, kellyNonnegative, kellyScaledFraction: kellyNonnegative * kellyScale / 100
    };
  }

  function hamadaBeta({ hamadaAssetBeta, hamadaObservedBeta, hamadaTax, hamadaLeverage }) {
    if (!(hamadaTax >= 0 && hamadaTax <= 100 && hamadaLeverage >= 0)) return {};

    const hamadaMultiplier = 1 + (1 - hamadaTax / 100) * hamadaLeverage;
    return {
      hamadaMultiplier,
      hamadaLeveredBeta: hamadaAssetBeta * hamadaMultiplier,
      hamadaUnleveredBeta: hamadaObservedBeta / hamadaMultiplier
    };
  }

  function factorContribution(rows, count, firstValue = rows[0]?.[1]) {
    if (!Number.isSafeInteger(count) || count < 0 || count > rows.length || rows.length > 64 ||
        !rows.every(row => row.length === 2 && row.every(Number.isFinite))) return NaN;

    let contribution = 0;
    for (let index = 0; index < count; index++) {
      const [coefficient, value] = rows[index];
      contribution += coefficient * (index === 0 ? firstValue : value);
    }
    return contribution;
  }

  function factorModel(returnPercent, includeResidual) {
    const baseField = returnPercent ? 'factorBaseReturn' : 'factorIntercept';
    const pairsField = returnPercent ? 'factorPremia' : 'factorPredictors';
    const fitted = returnPercent ? 'factorFittedReturn' : 'factorFittedValue';
    const observed = returnPercent ? 'factorObservedReturn' : 'factorObservedValue';
    const residual = returnPercent ? 'factorResidualReturn' : 'factorResidualValue';
    const fields = [
      { id: baseField, type: 'number', value: returnPercent ? 3 : 10 },
      { id: pairsField, type: 'matrix', value: returnPercent ? '1.2 5\n0.5 2\n0.3 3' : '1.5 2\n-0.5 4\n2 1' },
      { id: 'factorIncluded', value: 3, min: 0, max: 64 }
    ];
    if (includeResidual) fields.push({ id: residual, type: 'number', value: 0 });
    return {
      fields, horizontal: 'factorIncluded', outputs: includeResidual ? [fitted, observed] : [fitted],
      readouts: [returnPercent ? 'factorContributionReturn' : 'factorContributionValue'],
      domain: parameters => [0, Math.min(64, parameters[pairsField].length)],
      calculate(parameters) {
        const count = Math.round(parameters.factorIncluded);
        const remainder = parameters[residual] ?? 0;
        const contribution = factorContribution(parameters[pairsField], count);
        if (Number.isNaN(contribution)) return {};
        const fittedValue = parameters[baseField] + contribution;
        return {
          [fitted]: fittedValue, [observed]: fittedValue + remainder,
          [returnPercent ? 'factorContributionReturn' : 'factorContributionValue']: contribution
        };
      }, outputNumberOptions: { maximumFractionDigits: 8 }
    };
  }

  const regressionLinkFields = [
    { id: 'factorIntercept', type: 'number', value: -0.4 },
    { id: 'factorPredictors', type: 'matrix', value: '1.2 0.5\n-0.7 -0.3' },
    { id: 'factorIncluded', value: 2, min: 0, max: 64 }
  ];

  function predictorDomain(selected) {
    const center = Number.isFinite(selected) ? selected : 0;
    const magnitude = Math.abs(center);
    const span = Math.min(Math.max(4, magnitude / 2), Number.MAX_VALUE - magnitude);
    return [center - span, center + span, span > 0 ? 120 : 0];
  }

  function binaryResponseModel(link) {
    return {
      fields: regressionLinkFields,
      outputs: ['fittedProbability'],
      readouts: ['linearPredictor'],
      horizontal: 'firstPredictor',
      domain: ({ firstPredictor }) => predictorDomain(firstPredictor),
      prepareParameters(parameters) {
        const value = parameters.factorPredictors[0]?.[1];
        return { ...parameters, firstPredictor: Number.isFinite(value) ? value : 0 };
      },
      calculate({ factorIntercept, factorPredictors, factorIncluded, firstPredictor }) {
        const linearPredictor = factorIntercept + factorContribution(factorPredictors, factorIncluded, firstPredictor);
        return { linearPredictor, fittedProbability: link(linearPredictor) };
      },
      outputNumberOptions: { maximumFractionDigits: 8 }
    };
  }

  function poissonRegression() {
    const model = discreteDistribution([
      ...regressionLinkFields,
      { ...eventCount, value: 3 }
    ], ({ conditionalCountMean, eventCount }) => {
      const last = Number.isFinite(conditionalCountMean)
        ? Math.ceil(conditionalCountMean + 6 * Math.sqrt(conditionalCountMean)) : 5;
      return [0, Math.min(maximumEventCount, Math.max(5, eventCount, last))];
    }, poissonDistribution);
    return {
      ...model,
      readouts: {
        linearPredictor: ({ parameters, numbers }) => Number.isFinite(parameters.linearPredictor)
          ? numbers.format(parameters.linearPredictor) : '—',
        expectedEventCount: ({ parameters, numbers }) => Number.isFinite(parameters.conditionalCountMean)
          ? numbers.format(parameters.conditionalCountMean) : '—',
        eventCountVariance: ({ parameters, numbers }) => Number.isFinite(parameters.conditionalCountMean)
          ? numbers.format(parameters.conditionalCountMean) : '—'
      },
      prepareParameters(parameters) {
        const { factorIntercept, factorPredictors, factorIncluded } = parameters;
        const linearPredictor = factorIntercept + factorContribution(factorPredictors, factorIncluded);
        const conditionalCountMean = Math.exp(linearPredictor);
        return {
          ...model.prepareParameters({ ...parameters, meanEvents: conditionalCountMean, eventIntervals: 1 }),
          linearPredictor, conditionalCountMean
        };
      }
    };
  }

  function linearMarketCrossing({ demandIntercept, demandSlope, supplyIntercept, supplySlope }) {
    const marketEquilibriumPrice = (demandIntercept - supplyIntercept) / (demandSlope + supplySlope);
    const marketEquilibriumQuantity = (demandIntercept * supplySlope + supplyIntercept * demandSlope) / (demandSlope + supplySlope);
    return marketEquilibriumPrice >= 0 && marketEquilibriumQuantity > 0
      ? { marketEquilibriumPrice, marketEquilibriumQuantity } : {};
  }

  function linearMarket(parameters) {
    const { demandIntercept, demandSlope, supplyIntercept, supplySlope, marketPrice } = parameters;
    if (!(demandIntercept > 0 && demandSlope > 0 && supplySlope > 0 && marketPrice >= 0)) return {};
    const marketDemandQuantity = Math.max(0, demandIntercept - demandSlope * marketPrice);
    const marketSupplyQuantity = Math.max(0, supplyIntercept + supplySlope * marketPrice);
    return { marketDemandQuantity, marketSupplyQuantity, marketExcessDemand: marketDemandQuantity - marketSupplyQuantity,
      ...linearMarketCrossing(parameters) };
  }

  function tradedSurplus({ surplusSide, surplusIntercept, surplusSlope, surplusQuantity, marketPrice }) {
    if (!(surplusIntercept >= 0 && marketPrice >= 0 && surplusSlope >= 0 && surplusQuantity >= 0)) return {};
    const consumer = surplusSide === 'surplusConsumer';
    const initialMargin = consumer ? surplusIntercept - marketPrice : marketPrice - surplusIntercept;
    const terminalMargin = initialMargin - surplusSlope * surplusQuantity;
    const surplusBoundaryPrice = surplusIntercept + (consumer ? -1 : 1) * surplusSlope * surplusQuantity;
    return {
      surplusBoundaryPrice, marketPrice,
      surplusAmount: surplusQuantity === 0 ? 0 : terminalMargin >= -1e-12
        ? Math.max(0, (initialMargin + terminalMargin) / 2 * surplusQuantity) : undefined
    };
  }

  const capitalShareField = { id: 'productionCapitalShare', value: 0.4, min: 0.05, max: 1.5, step: 0.05 };
  const laborShareField = { id: 'productionLaborShare', value: 0.6, min: 0.05, max: 1.5, step: 0.05 };
  const productivityField = { id: 'productionProductivity', value: 4, min: 0.05, max: 30, step: 0.05 };
  const laborField = { id: 'productionLabor', value: 20, min: 0.1, max: 200, step: 0.1 };
  const capitalField = { id: 'productionCapital', value: 25, min: 0.1, max: 200, step: 0.1 };

  function cobbDouglasProduction({ productionProductivity: productivity, productionLabor: labor, productionCapital: capital,
    productionCapitalShare: alpha, productionLaborShare: beta }) {
    if (!(productivity > 0 && labor > 0 && capital > 0 && alpha > 0 && beta > 0)) return {};
    const productionOutput = productivity * capital ** alpha * labor ** beta;
    return { productionOutput, productionLaborMarginal: beta * productionOutput / labor,
      productionCapitalMarginal: alpha * productionOutput / capital, productionSubstitution: beta / alpha * capital / labor,
      productionReturnsToScale: alpha + beta };
  }

  function costMinimizingIsoquant({ productionProductivity: productivity, productionLabor: labor,
    productionCapitalShare: alpha, productionLaborShare: beta, productionTarget: target, productionWage: wage, productionRent: rent }) {
    if (!(productivity > 0 && labor > 0 && alpha > 0 && beta > 0 && target > 0 && wage > 0 && rent > 0)) return {};

    const logOutput = Math.log(target / productivity);
    const isoquantCapital = Math.exp((logOutput - beta * Math.log(labor)) / alpha);
    const ratio = alpha / beta * wage / rent;
    const optimalLabor = Math.exp((logOutput - alpha * Math.log(ratio)) / (alpha + beta));
    const optimalCapital = ratio * optimalLabor;
    return { isoquantCapital, isoquantCurrentCost: wage * labor + rent * isoquantCapital,
      isoquantMinimumCost: wage * optimalLabor + rent * optimalCapital,
      isoquantOptimalLabor: optimalLabor, isoquantOptimalCapital: optimalCapital,
      productionSubstitution: beta / alpha * isoquantCapital / labor, isoquantPriceRatio: wage / rent };
  }

  function cobbUtilityProfile(parameters) {
    const { preferenceX: x, preferenceY: y, preferenceAlpha: alpha, preferenceBeta: beta } = parameters;
    return { ...parameters, preferenceLogUtility: alpha * Math.log(x) + beta * Math.log(y) };
  }

  function cobbUtility({ preferenceX: x, preferenceAlpha: alpha, preferenceBeta: beta, preferenceLogUtility,
    preferencePriceX: priceX, preferencePriceY: priceY, preferenceIncome: income }) {
    if (!(x > 0 && alpha > 0 && beta > 0 && priceX > 0 && priceY > 0 && income > 0)) return {};
    const preferenceIndifferenceY = Math.exp((preferenceLogUtility - alpha * Math.log(x)) / beta);
    const utility = Math.exp(preferenceLogUtility);
    const budgetY = (income - priceX * x) / priceY;
    return { preferenceIndifferenceY, preferenceBudgetY: budgetY >= 0 ? budgetY : undefined,
      preferenceUtility: utility, preferenceMarginalX: alpha * utility / x, preferenceMarginalY: beta * utility / preferenceIndifferenceY,
      preferenceMRS: alpha / beta * preferenceIndifferenceY / x, preferencePriceRatio: priceX / priceY,
      preferenceOptimalX: alpha / (alpha + beta) * income / priceX, preferenceOptimalY: beta / (alpha + beta) * income / priceY };
  }

  function incrementalProfit({ initialOutput, nextOutput, initialSales, nextSales, initialCost, nextCost }) {
    const addedOutput = nextOutput - initialOutput;
    if (!(initialOutput >= 0 && addedOutput > 0)) return {};
    const marginalRevenue = (nextSales - initialSales) / addedOutput;
    const marginalCost = (nextCost - initialCost) / addedOutput;
    return { marginalRevenue, marginalCost, marginalProfit: marginalRevenue - marginalCost,
      incrementalProfitChange: (nextSales - nextCost) - (initialSales - initialCost) };
  }

  function laborRevenueProduct(parameters) {
    const { productionOutput: output, productionLaborMarginal } = cobbDouglasProduction(parameters);
    const { revenuePriceIntercept: intercept, revenuePriceSlope: slope, productionWage } = parameters;
    const revenueOutputPrice = intercept - slope * output;
    if (!(revenueOutputPrice >= 0 && slope >= 0 && productionWage >= 0)) return {};
    const marginalRevenue = intercept - 2 * slope * output;
    return { productionOutput: output, productionLaborMarginal, revenueOutputPrice, marginalRevenue, productionWage,
      laborMarginalRevenue: marginalRevenue * productionLaborMarginal };
  }

  function solowInvestment({ solowCapital, solowCapitalElasticity: alpha, solowSavings, solowDepreciation,
    solowPopulationGrowth, solowTechnologyGrowth }) {
    if (!(solowCapital >= 0 && alpha > 0 && alpha < 1 && solowSavings >= 0 && solowSavings <= 100 &&
          solowDepreciation >= 0 && solowPopulationGrowth >= 0 && solowTechnologyGrowth >= 0)) return {};
    const savings = solowSavings / 100;
    const replacementRate = (solowDepreciation + solowPopulationGrowth + solowTechnologyGrowth) / 100;
    const solowOutput = solowCapital ** alpha;
    const solowInvestmentRate = savings * solowOutput;
    const solowReplacement = replacementRate * solowCapital;
    const solowSteadyCapital = replacementRate > 0 ? (savings / replacementRate) ** (1 / (1 - alpha)) : undefined;
    return { solowInvestmentRate, solowReplacement, solowOutput, solowNetInvestment: solowInvestmentRate - solowReplacement,
      solowSteadyCapital, solowSteadyOutput: solowSteadyCapital ** alpha };
  }

  function romerResearch({ romerInitialDesigns, romerResearchLabor, romerResearchEfficiency, romerProductionHumanCapital,
    romerLabor, romerInputPerDesign, romerHumanElasticity: alpha, romerLaborElasticity: beta, growthYears }) {
    if (!(romerInitialDesigns > 0 && romerResearchLabor >= 0 && romerResearchEfficiency >= 0 &&
          romerProductionHumanCapital > 0 && romerLabor > 0 && romerInputPerDesign > 0 &&
          alpha > 0 && beta > 0 && alpha + beta < 1 && growthYears >= 0)) return {};
    const rate = romerResearchEfficiency / 100 * romerResearchLabor;
    const romerDesigns = romerInitialDesigns * Math.exp(rate * growthYears);
    return { romerDesigns, romerDesignsPerYear: rate * romerDesigns, romerDesignGrowth: rate * 100,
      romerOutput: romerDesigns * romerProductionHumanCapital ** alpha * romerLabor ** beta * romerInputPerDesign ** (1 - alpha - beta) };
  }

  function logGamma(value) {
    // Lanczos approximation for positive arguments.
    const coefficients = [676.5203681218851, -1259.1392167224028, 771.3234287776531, -176.6150291621406,
      12.507343278686905, -0.13857109526572012, 9.984369578019572e-6, 1.5056327351493116e-7];
    const shifted = value - 1;
    const sum = coefficients.reduce((total, entry, index) => total + entry / (shifted + index + 1), 0.9999999999998099);
    const base = shifted + 7.5;
    return Math.log(2 * Math.PI) / 2 + (shifted + 0.5) * Math.log(base) - base + Math.log(sum);
  }

  function scaledUpperGamma(shape, lower) {
    if (lower === 0) return Math.exp(logGamma(shape));
    if (lower < shape + 1) {
      const complete = logGamma(shape);
      let term = 1 / shape;
      let sum = term;
      for (let order = 1; order <= 240; order++) {
        term *= lower / (shape + order);
        sum += term;
        if (term <= sum * 1e-15) break;
      }
      const lowerFraction = Math.exp(shape * Math.log(lower) - lower - complete) * sum;
      return Math.exp(complete + lower + Math.log1p(-lowerFraction));
    }

    // The continued fraction evaluates the upper tail without an underflowing exponential.
    let base = lower + 1 - shape;
    let numerator = 1e300;
    let denominator = 1 / base;
    let fraction = denominator;
    for (let order = 1; order <= 240; order++) {
      const coefficient = -order * (order - shape);
      base += 2;
      numerator = base + coefficient / numerator;
      denominator = 1 / (base + coefficient * denominator);
      const update = numerator * denominator;
      fraction *= update;
      if (Math.abs(update - 1) <= 1e-15) break;
    }
    return Math.exp(shape * Math.log(lower)) * fraction;
  }

  function weibullSurvival({ survivalTime, survivalScale, survivalShape, survivalLogHazard }) {
    if (!(survivalTime >= 0 && survivalScale > 0 && survivalShape > 0 && Number.isFinite(survivalLogHazard))) return {};
    const scale = survivalScale * Math.exp(-survivalLogHazard / survivalShape);
    const age = survivalTime / scale;
    const survivalCumulativeHazard = age ** survivalShape;
    const survivalProbability = Math.exp(-survivalCumulativeHazard);
    const survivalHazard = survivalShape / scale * age ** (survivalShape - 1);
    const nextYearHazard = survivalTime === 0
      ? (1 / scale) ** survivalShape
      : survivalCumulativeHazard * Math.expm1(survivalShape * Math.log1p(1 / survivalTime));
    return {
      survivalProbability, survivalHazard, survivalCumulativeHazard,
      survivalDensity: survivalHazard * survivalProbability,
      survivalConditionalYear: Math.exp(-nextYearHazard),
      survivalLifeRemaining: scale / survivalShape * scaledUpperGamma(1 / survivalShape, survivalCumulativeHazard)
    };
  }

  function kaplanMeierSample(parameters) {
    const { survivalObservations } = parameters;
    const count = survivalObservations.length;
    if (count < 1 || count > 128 || !matrixMatches(survivalObservations, count, 2) ||
        survivalObservations.some(([time, event]) => time < 0 || (event !== 0 && event !== 1))) return parameters;

    const counts = new Map();
    for (const [time, event] of survivalObservations) {
      const observation = counts.get(time) ?? { failures: 0, censored: 0 };
      observation.failures += event;
      observation.censored += 1 - event;
      counts.set(time, observation);
    }
    let remaining = count;
    let survivalProbability = 1;
    const kaplanMeierSteps = [...counts].sort(([first], [second]) => first - second).map(([time, { failures, censored }]) => {
      survivalProbability *= 1 - failures / remaining;
      const result = { survivalProbability, survivalTime: time,
        survivalAtRisk: remaining, survivalEvents: failures, survivalCensored: censored };
      remaining -= failures + censored;
      return result;
    });
    return { ...parameters, kaplanMeierSteps };
  }

  function sharedShockSurvival({ sharedFirstRate: first, sharedSecondRate: second, sharedCommonRate: common,
    sharedFirstTime: timeA, sharedSecondTime: timeB }) {
    if (!(first >= 0 && second >= 0 && common >= 0 && timeA >= 0 && timeB >= 0)) return {};
    const hazardA = (first + common) / 100 * timeA;
    const hazardB = (second + common) / 100 * timeB;
    const sharedFirstSurvival = Math.exp(-hazardA);
    const sharedSecondSurvival = Math.exp(-hazardB);
    const sharedJointSurvival = Math.exp(-(first * timeA + second * timeB + common * Math.max(timeA, timeB)) / 100);
    return {
      sharedFirstSurvival, sharedSecondSurvival, sharedJointSurvival,
      sharedBothEvents: Math.max(0, -Math.expm1(-hazardA) - sharedSecondSurvival + sharedJointSurvival),
      sharedFirstEventRate: first + second + common
    };
  }

  const sampleAverageKinds = {
    sampleSimpleAverage: 'SimpleMovingAverage',
    sampleExponentialAverage: 'ExponentialMovingAverage',
    sampleFirstValueEma: null,
    sampleWeightedAverage: 'WeightedMovingAverage',
    sampleWilderAverage: 'WilderMovingAverage'
  };

  function sampleMovingAverage(parameters) {
    const { sampleAveragePrices, sampleAverageLength, sampleAverageKind } = parameters;
    if (!sampleAveragePrices.length || sampleAveragePrices.length > 500 || !sampleAveragePrices.every(Number.isFinite) ||
        !Number.isSafeInteger(sampleAverageLength) || sampleAverageLength < 1 || sampleAverageLength > 500) return parameters;

    const bars = sampleAveragePrices.map((close, index) => ({ close, time: index + 1 }));
    let outputs;
    if (sampleAverageKind === 'sampleFirstValueEma') {
      const alpha = 2 / (sampleAverageLength + 1);
      let previous = sampleAveragePrices[0];
      outputs = bars.map(({ time, close }) => {
        previous += alpha * (close - previous);
        return { time, value: previous };
      });
    } else {
      const calculations = window.AlgopediaIndicatorCalculations;
      const definition = calculations?.definition(sampleAverageKinds[sampleAverageKind]);
      if (!definition) return parameters;

      outputs = calculations.points(definition, bars, { length: sampleAverageLength });
    }
    const sampleAverages = new Map(outputs.map(point => [point.time, point.value]));
    return { ...parameters, sampleAverages, sampleAverageInitial: outputs[0]?.value };
  }

  function prepareMarketBreadth(parameters) {
    const { marketBreadthCounts, breadthFastLength, breadthSlowLength, breadthMode } = parameters;
    if (marketBreadthCounts.length > 64 || !marketBreadthCounts.every(row =>
          vectorMatches(row, 2) && row.every(value => Number.isSafeInteger(value) && value >= 0))) return parameters;

    const series = marketBreadthCounts.map(([advances, declines], index) => {
      const difference = advances - declines;
      const total = advances + declines;
      const close = breadthMode === 'breadthRatio' && total > 0 ? 1000 * (difference / total) : difference;
      return { time: index + 1, close };
    });
    const calculations = window.AlgopediaIndicatorCalculations;
    const definition = calculations?.definition('ExponentialMovingAverage');
    if (!definition || ![breadthFastLength, breadthSlowLength].every(value => Number.isSafeInteger(value) && value >= 1)) return parameters;

    const byTime = length => new Map(calculations.points(definition, series, { length }).map(({ time, value }) => [time, value]));
    const fast = byTime(breadthFastLength);
    const slow = byTime(breadthSlowLength);
    const breadthRows = series.map(({ time, close }) => ({
      breadthValue: close, breadthFastAverage: fast.get(time), breadthSlowAverage: slow.get(time),
      breadthOscillator: fast.has(time) && slow.has(time) ? fast.get(time) - slow.get(time) : undefined
    }));
    return { ...parameters, breadthRows };
  }

  function bookEquityPerShare({ bookParentEquity, bookPreferredEquity, bookRecognizedIntangibles, bookShareCount }) {
    if (!(bookPreferredEquity >= 0 && bookRecognizedIntangibles >= 0 && bookShareCount > 0)) return {};
    const bookCommonEquity = bookParentEquity - bookPreferredEquity;
    const tangibleBookEquity = bookCommonEquity - bookRecognizedIntangibles;
    return { bookCommonEquity, tangibleBookEquity,
      bookValuePerShare: bookCommonEquity / bookShareCount, tangibleBookValuePerShare: tangibleBookEquity / bookShareCount };
  }

  function quarterlyChange({ quarterObservations, quarterPosition, quarterLag }) {
    if (quarterObservations.length > 128 || !quarterObservations.every(Number.isFinite) ||
        !Number.isSafeInteger(quarterLag) || quarterLag < 1) return {};
    const index = Math.round(quarterPosition) - 1;
    const quarterValue = quarterObservations[index];
    const quarterBaseValue = quarterObservations[index - quarterLag];
    const quarterChangeAmount = Number.isFinite(quarterValue) && Number.isFinite(quarterBaseValue)
      ? quarterValue - quarterBaseValue : undefined;
    return { quarterValue, quarterBaseValue, quarterChangeAmount,
      quarterChangeRate: quarterBaseValue && Number.isFinite(quarterChangeAmount)
        ? 100 * (quarterChangeAmount / quarterBaseValue) : undefined };
  }

  function depreciationSchedule(parameters) {
    const { depreciationCost, depreciationResidual, depreciationLife, depreciationMethod } = parameters;
    if (!(depreciationCost >= depreciationResidual && depreciationResidual >= 0 &&
          Number.isSafeInteger(depreciationLife) && depreciationLife >= 1 && depreciationLife <= 100)) return parameters;

    const depreciable = depreciationCost - depreciationResidual;
    const digitSum = depreciationLife * (depreciationLife + 1) / 2;
    const decliningRate = 2 / depreciationLife;
    let depreciationClosingValue = depreciationCost;
    const depreciationRows = [{ depreciationClosingValue, depreciationExpense: 0, depreciationTotal: 0 }];
    for (let year = 1; year <= depreciationLife; year++) {
      const remainingLife = depreciationLife - year + 1;
      const depreciationOpeningValue = depreciationClosingValue;
      const room = depreciationOpeningValue - depreciationResidual;
      const methodExpense = depreciationMethod === 'depreciationDigits'
        ? depreciable * remainingLife / digitSum
        : depreciationOpeningValue * decliningRate;
      const expense = depreciationMethod === 'depreciationDecliningSwitch'
        ? Math.max(methodExpense, room / remainingLife)
        : methodExpense;
      const depreciationExpense = Math.min(room, expense);
      depreciationClosingValue = Math.max(depreciationResidual, depreciationOpeningValue - depreciationExpense);
      depreciationRows.push({ depreciationOpeningValue, depreciationClosingValue, depreciationExpense,
        depreciationTotal: depreciationCost - depreciationClosingValue });
    }
    return { ...parameters, depreciationRows };
  }

  function decimalAmount(value) {
    const [mantissa, power] = value.toExponential().split('e');
    const [whole, fraction = ''] = mantissa.split('.');
    return [BigInt(whole + fraction), Number(power) - fraction.length];
  }

  function marketDiscountThreshold({ discountRedemption, discountAcquisitionBasis, discountFullYears }) {
    if (!(Number.isFinite(discountRedemption) && discountRedemption > 0 &&
          Number.isFinite(discountAcquisitionBasis) && discountAcquisitionBasis >= 0 &&
          Number.isSafeInteger(discountFullYears) && discountFullYears >= 0)) return {};

    const [redemption, redemptionPower] = decimalAmount(discountRedemption);
    const [basis, basisPower] = decimalAmount(discountAcquisitionBasis);
    const power = Math.min(redemptionPower, basisPower);
    const scaledRedemption = redemption * 10n ** BigInt(redemptionPower - power);
    const scaledBasis = basis * 10n ** BigInt(basisPower - power);
    const discountThreshold = (discountFullYears / 400) * discountRedemption;
    const discountActual = Math.max(0, Number(String(scaledRedemption - scaledBasis) + 'e' + power));
    // Compare the decimal amounts at the strict statutory cutoff.
    const qualifies = 400n * scaledBasis <= BigInt(400 - discountFullYears) * scaledRedemption;
    return { discountThreshold, discountActual, discountRuleAmount: qualifies ? discountActual : 0 };
  }

  function prepareNormalization(parameters) {
    const { sampleObservations } = parameters;
    if (!validSample(sampleObservations)) return parameters;

    const ordered = sampleObservations.slice().sort((a, b) => a - b);
    const minimum = ordered[0];
    const median = sampleQuantile(ordered, 0.5);
    const interquartileRange = sampleQuantile(ordered, 0.75) - sampleQuantile(ordered, 0.25);
    const span = ordered.at(-1) - minimum;
    const { mean, variance } = window.AlgopediaCharts.sampleMoments(sampleObservations);
    const deviation = Math.sqrt(variance * (ordered.length - 1) / ordered.length);
    const maximumMagnitude = Math.max(Math.abs(minimum), Math.abs(ordered.at(-1)));
    const decimalExponent = Math.max(0, Number(maximumMagnitude.toExponential().split('e')[1]) + 1);
    return { ...parameters, normalization: { minimum, median, interquartileRange, span, mean, deviation,
      decimalExponent: maximumMagnitude === 0 ? 0 : decimalExponent } };
  }

  function normalizedObservation({ sampleObservations, sampleCount, normalization }) {
    if (!normalization) return {};

    const { minimum, median, interquartileRange, span, mean, deviation, decimalExponent } = normalization;
    const value = sampleObservations[Math.min(sampleCount, sampleObservations.length) - 1];
    return {
      normalizedMinMax: span > 0 ? (value - minimum) / span : undefined,
      normalizedRobust: interquartileRange > 0 ? (value - median) / interquartileRange : undefined,
      normalizedLogarithm: value > -1 ? Math.log1p(value) : undefined,
      normalizedStandardScore: deviation > 0 ? (value - mean) / deviation : undefined,
      normalizedDecimal: value / 10 ** Math.min(308, decimalExponent) / (decimalExponent > 308 ? 10 : 1),
      normalizationValue: value
    };
  }

  function naturalSplineCurvatures(points) {
    const size = points.length - 2;
    if (size === 0) return [0, 0];

    const widths = points.slice(1).map(([x], index) => x - points[index][0]);
    const changes = widths.map((width, index) => (points[index + 1][1] - points[index][1]) / width);
    const system = Array.from({ length: size }, (_, row) => Array.from({ length: size }, (_, column) => {
      if (column === row) return 2 * (widths[row] + widths[row + 1]);
      return Math.abs(column - row) === 1 ? widths[Math.max(row, column)] : 0;
    }));
    const factor = covarianceFactor(system, size);
    return factor ? [0, ...solveCovariance(factor, changes.slice(1).map((change, index) => 6 * (change - changes[index]))), 0]
      : undefined;
  }

  function gaussianRadialBasis(distance, shape) {
    return Math.exp(-((shape * distance) ** 2));
  }

  function orderedSampleNodes(nodes, limit) {
    const size = nodes.length;
    if (size < 2 || size > limit || !matrixMatches(nodes, size, 2)) return;

    const points = nodes.slice().sort(([left], [right]) => left - right);
    const span = points.at(-1)[0] - points[0][0];
    if (Number.isFinite(span) && points.every(([x], index) => index === 0 || x > points[index - 1][0])) return points;
  }

  function prepareInterpolation(parameters) {
    const { interpolationNodes, interpolationShape } = parameters;
    const points = orderedSampleNodes(interpolationNodes, 12);
    if (!points) return parameters;

    const size = points.length;
    const span = points.at(-1)[0] - points[0][0];
    const weights = points.map(([x], index) => 1 / points.reduce((product, [other], node) =>
      node === index ? product : product * ((x - other) / span), 1));
    const curvatures = naturalSplineCurvatures(points);
    const radialMatrix = points.map(([x]) => points.map(([other]) => gaussianRadialBasis(x - other, interpolationShape)));
    const radialFactor = covarianceFactor(radialMatrix, size);
    const radialWeights = radialFactor?.every((row, index) => row[index] > 1e-6)
      ? solveCovariance(radialFactor, points.map(([, y]) => y)) : undefined;
    return { ...parameters, interpolation: { points, weights, curvatures, radialWeights } };
  }

  function interpolateSample({ interpolation, interpolationX: x, interpolationShape }) {
    if (!interpolation || !Number.isFinite(x)) return {};

    const { points, weights, curvatures, radialWeights } = interpolation;
    const index = points.findIndex(([node]) => node >= x);
    if (index < 0 || x < points[0][0]) return {};
    const [right, rightValue] = points[index];
    if (right === x) return {
      interpolationLinear: rightValue, interpolationPolynomial: rightValue,
      interpolationCubic: rightValue, interpolationRadial: radialWeights ? rightValue : undefined
    };

    const [left, leftValue] = points[index - 1];
    const width = right - left;
    const b = (x - left) / width;
    const a = 1 - b;
    const linear = a * leftValue + b * rightValue;
    const interpolationCubic = curvatures ? linear + cubicSplineCorrection(b, width, curvatures, index) : undefined;
    const terms = points.map(([node], position) => weights[position] / (x - node));
    const interpolationPolynomial = points.reduce((sum, [, y], position) => sum + terms[position] * y, 0)
      / terms.reduce((sum, term) => sum + term, 0);
    const interpolationRadial = radialWeights ? points.reduce((sum, [node], position) =>
      sum + radialWeights[position] * gaussianRadialBasis(x - node, interpolationShape), 0) : undefined;
    return { interpolationLinear: linear, interpolationPolynomial, interpolationCubic, interpolationRadial };
  }

  function cubicSplineCorrection(rightWeight, width, curvatures, index) {
    const leftWeight = 1 - rightWeight;
    return width ** 2 / 6 * ((leftWeight ** 3 - leftWeight) * curvatures[index - 1] +
      (rightWeight ** 3 - rightWeight) * curvatures[index]);
  }

  function prepareSmoothingSpline(parameters) {
    const { interpolationNodes, smoothingSplinePenalty } = parameters;
    const nodes = orderedSampleNodes(interpolationNodes, 64);
    if (!nodes || !(smoothingSplinePenalty >= 0)) return parameters;

    const count = nodes.length - 2;
    if (count === 0) {
      return { ...parameters, smoothingSpline: { nodes, fitted: nodes.map(([, y]) => y), curvatures: [0, 0],
        smoothingSplineResidual: 0, smoothingSplineRoughness: 0 } };
    }

    const widths = nodes.slice(1).map(([x], index) => x - nodes[index][0]);
    // The second-difference operator maps knot ordinates to changes in secant slope.
    const differences = Array.from({ length: count }, (_, index) => {
      const row = Array(nodes.length).fill(0);
      row[index] = 1 / widths[index];
      row[index + 2] = 1 / widths[index + 1];
      row[index + 1] = -row[index] - row[index + 2];
      return row;
    });
    const roughness = differences.map((_, row) => differences.map((_, column) => {
      if (column === row) return (widths[row] + widths[row + 1]) / 3;
      return Math.abs(column - row) === 1 ? widths[Math.max(row, column)] / 6 : 0;
    }));
    const scale = Math.max(1, smoothingSplinePenalty);
    const weight = smoothingSplinePenalty / scale;
    const equations = roughness.map((row, i) => row.map((value, j) => value / scale +
      (weight === 0 ? 0 : weight * innerProduct(differences[i], differences[j]))));
    const factor = covarianceFactor(equations, count);
    if (!factor || factor.some((row, index) => !(row[index] > 0))) return parameters;

    const ordinates = nodes.map(([, y]) => y);
    const coefficients = solveCovariance(factor, differences.map(row => innerProduct(row, ordinates)));
    const curvature = coefficients.map(value => value / scale);
    const residuals = nodes.map((_, column) =>
      weight * differences.reduce((sum, row, index) => sum + row[column] * coefficients[index], 0));
    const fitted = ordinates.map((value, index) => value - residuals[index]);
    const curvatures = [0, ...curvature, 0];
    const smoothingSplineResidual = innerProduct(residuals, residuals);
    const smoothingSplineRoughness = innerProduct(curvature, roughness.map(row => innerProduct(row, curvature)));
    return { ...parameters, smoothingSpline: { nodes, fitted, curvatures, smoothingSplineResidual, smoothingSplineRoughness } };
  }

  function evaluateSmoothingSpline({ smoothingSpline, interpolationX, smoothingSplinePenalty }) {
    if (!smoothingSpline) return {};

    const { nodes, fitted, curvatures, smoothingSplineResidual, smoothingSplineRoughness } = smoothingSpline;
    const right = nodes.findIndex(([x]) => x >= interpolationX);
    if (right < 0 || interpolationX < nodes[0][0]) return {};

    let smoothingSplineValue = fitted[right];
    let smoothingSplineObserved;
    if (interpolationX === nodes[right][0]) {
      smoothingSplineObserved = nodes[right][1];
    } else {
      const width = nodes[right][0] - nodes[right - 1][0];
      const weight = (interpolationX - nodes[right - 1][0]) / width;
      smoothingSplineValue = (1 - weight) * fitted[right - 1] + weight * fitted[right] +
        cubicSplineCorrection(weight, width, curvatures, right);
    }
    const smoothingSplineObjective = smoothingSplineResidual + smoothingSplinePenalty * smoothingSplineRoughness;
    return { smoothingSplineValue, smoothingSplineObserved,
      smoothingSplineResidual, smoothingSplineRoughness, smoothingSplineObjective };
  }

  function prepareEquityTrend(parameters) {
    const { equityTrendValues } = parameters;
    if (!validSample(equityTrendValues) || equityTrendValues.length < 3 ||
        equityTrendValues.some(value => value <= 0)) return parameters;

    const equityLogValues = equityTrendValues.map(value => Math.log(value) - Math.log(equityTrendValues[0]));
    const predictors = equityLogValues.map((_, index) => [index]);
    const fit = fitRegression(predictors, equityLogValues);
    if (!fit) return parameters;

    const count = equityLogValues.length;
    const residualScale = Math.sqrt(fit.residualSum / (count - 2));
    const equitySlopeError = residualScale / Math.sqrt(count * (count ** 2 - 1) / 12);
    const equityTrendSlope = fit.slopes[0];
    const roundingNoise = 4 * Number.EPSILON * Math.max(1, ...equityTrendValues.map(value => Math.abs(Math.log(value))));
    const equityRawRatio = residualScale > roundingNoise ? equityTrendSlope / equitySlopeError : undefined;
    return { ...parameters, equityLogValues, equityTrendFit: fit.fitted, equityTrendSlope,
      equitySlopeError, equityResidualScale: residualScale, equityRawRatio };
  }

  function discreteFourier(values) {
    return Array.from({ length: Math.floor(values.length / 2) + 1 }, (_, frequency) => {
      let real = 0;
      let imaginary = 0;
      values.forEach((value, index) => {
        const angle = 2 * Math.PI * ((frequency * index) % values.length) / values.length;
        real += value * Math.cos(angle);
        imaginary -= value * Math.sin(angle);
      });
      return [real, frequency === 0 || frequency * 2 === values.length ? 0 : imaginary];
    });
  }

  function oneSidedWeight(index, length) {
    return index === 0 || index * 2 === length ? 1 : 2;
  }

  function prepareDiscreteSpectrum(parameters) {
    const { sampleObservations } = parameters;
    return validSample(sampleObservations) && sampleObservations.length >= 2
      ? { ...parameters, spectrum: discreteFourier(sampleObservations) } : parameters;
  }

  function spectrumAt({ spectrum, spectrumBin, spectrumInterval, sampleObservations }) {
    if (!spectrum) return {};

    const index = Math.min(spectrumBin, spectrum.length - 1);
    const [spectrumReal, spectrumImaginary] = spectrum[index];
    const length = sampleObservations.length;
    const spectrumMagnitude = Math.hypot(spectrumReal, spectrumImaginary);
    return {
      spectrumReal, spectrumImaginary, spectrumMagnitude,
      spectrumDensity: oneSidedWeight(index, length) * spectrumInterval / length * spectrumMagnitude ** 2,
      spectrumFrequency: (index / length) / spectrumInterval
    };
  }

  function fourierSeriesAt({ spectrum, fourierHarmonics, fourierAngle, sampleObservations }) {
    if (!spectrum) return {};

    const length = sampleObservations.length;
    const included = Math.min(fourierHarmonics, spectrum.length - 1);
    let reconstruction = spectrum[0][0] / length;
    for (let index = 1; index <= included; index++) {
      const [real, imaginary] = spectrum[index];
      const angle = index * fourierAngle;
      reconstruction += oneSidedWeight(index, length) * (real * Math.cos(angle) - imaginary * Math.sin(angle)) / length;
    }
    const [real, imaginary] = spectrum[included];
    const scale = oneSidedWeight(included, length) / length;
    return { fourierReconstruction: reconstruction, fourierCosineCoefficient: scale * real, fourierSineCoefficient: -scale * imaginary };
  }

  function prepareCrossSpectrum(parameters) {
    const { spectrumPairs, spectrumSegment } = parameters;
    const size = spectrumPairs.length;
    if (size < 6 || size > 64 || !matrixMatches(spectrumPairs, size, 2) ||
        !Number.isInteger(spectrumSegment) || spectrumSegment < 4) return parameters;

    const shift = Math.ceil(spectrumSegment / 2);
    if (spectrumSegment + shift > size) return parameters;

    const taper = Array.from({ length: spectrumSegment }, (_, index) => 0.5 - 0.5 * Math.cos(2 * Math.PI * index / spectrumSegment));
    const energy = innerProduct(taper, taper);
    const bins = Array.from({ length: Math.floor(spectrumSegment / 2) + 1 }, () => [0, 0, 0, 0]);
    let count = 0;
    for (let start = 0; start + spectrumSegment <= size; start += shift) {
      const segment = spectrumPairs.slice(start, start + spectrumSegment);
      const transforms = transposeMatrix(segment).map(values => {
        const { mean } = window.AlgopediaCharts.sampleMoments(values);
        return discreteFourier(values.map((value, index) => (value - mean) * taper[index]));
      });
      bins.forEach((bin, index) => {
        const [a, b] = transforms[0][index];
        const [c, d] = transforms[1][index];
        bin[0] += a ** 2 + b ** 2;
        bin[1] += c ** 2 + d ** 2;
        bin[2] += a * c + b * d;
        bin[3] += a * d - b * c;
      });
      count++;
    }
    return { ...parameters, crossSpectrum: bins, spectrumEnergy: energy * count };
  }

  function crossSpectrumAt({ crossSpectrum, spectrumBin, spectrumInterval, spectrumSegment, spectrumEnergy }) {
    if (!crossSpectrum) return {};

    const index = Math.min(spectrumBin, crossSpectrum.length - 1);
    const [first, second, real, imaginary] = crossSpectrum[index];
    const scale = oneSidedWeight(index, spectrumSegment) * spectrumInterval / spectrumEnergy;
    const denominator = Math.sqrt(first) * Math.sqrt(second);
    return {
      spectrumFrequency: (index / spectrumSegment) / spectrumInterval,
      coherence: denominator > 0 ? Math.min(1, (Math.hypot(real, imaginary) / denominator) ** 2) : undefined,
      spectrumCrossPower: scale * Math.hypot(real, imaginary),
      spectrumCrossReal: scale * real, spectrumCrossImaginary: scale * imaginary,
      spectrumPhase: (real === 0 && imaginary === 0) ? undefined : Math.atan2(imaginary, real)
    };
  }

  function prepareMaximumEntropy(parameters) {
    const { entropySupport, entropyTargetMean } = parameters;
    if (!validSample(entropySupport) || new Set(entropySupport).size !== entropySupport.length) return parameters;

    const minimum = Math.min(...entropySupport);
    const maximum = Math.max(...entropySupport);
    if (!(Number.isFinite(maximum - minimum) && entropyTargetMean >= minimum && entropyTargetMean <= maximum)) return parameters;

    if (minimum === maximum || entropyTargetMean === minimum || entropyTargetMean === maximum) {
      const probabilities = entropySupport.map(value => Number(value === entropyTargetMean));
      return { ...parameters, entropyDistribution: { probabilities, mean: entropyTargetMean, entropy: 0 } };
    }
    const scale = maximum - minimum;
    const support = entropySupport.map(value => (value - minimum) / scale);
    const target = (entropyTargetMean - minimum) / scale;
    const distribution = multiplier => {
      const anchor = multiplier > 0 ? 1 : 0;
      const mass = support.map(value => Math.exp(multiplier * (value - anchor)));
      const total = mass.reduce((sum, weight) => sum + weight, 0);
      const probabilities = mass.map(weight => weight / total);
      return { probabilities, mean: innerProduct(support, probabilities) };
    };
    let lower = -1;
    let upper = 1;
    while (distribution(lower).mean > target && lower > -1e15) lower *= 2;
    while (distribution(upper).mean < target && upper < 1e15) upper *= 2;
    for (let iteration = 0; iteration < 80; iteration++) {
      const midpoint = (lower + upper) / 2;
      if (distribution(midpoint).mean < target) lower = midpoint;
      else upper = midpoint;
    }
    const { probabilities, mean } = distribution((lower + upper) / 2);
    const entropy = probabilities.reduce((sum, p) => p > 0 ? sum - p * Math.log(p) : sum, 0);
    return { ...parameters, entropyDistribution: { probabilities, mean: minimum + scale * mean, entropy } };
  }

  function mexicanHatWavelet(offset) {
    const squared = offset ** 2;
    return squared > 1500 ? 0 : 2 / (Math.sqrt(3) * Math.PI ** 0.25) * (1 - squared) * Math.exp(-squared / 2);
  }

  function waveletAt({ sampleObservations, waveletScale, waveletCenter, waveletSample }) {
    if (!validSample(sampleObservations) || !(waveletScale > 0)) return {};

    const kernel = time => mexicanHatWavelet((time - waveletCenter) / waveletScale) / Math.sqrt(waveletScale);
    const waveletContinuousCoefficient = sampleObservations.reduce((sum, value, time) => sum + value * kernel(time), 0);
    return { waveletContinuousCoefficient, waveletBasisValue: kernel(waveletSample) };
  }

  function prepareHaarDecomposition(parameters) {
    const { sampleObservations, waveletLevel } = parameters;
    if (!validSample(sampleObservations) || !Number.isInteger(waveletLevel) ||
        waveletLevel < 1 || waveletLevel > Math.ceil(Math.log2(sampleObservations.length))) return parameters;

    let approximations = sampleObservations;
    let details;
    for (let level = 0; level < waveletLevel; level++) {
      const nextLevel = [];
      details = [];
      for (let index = 0; index < approximations.length; index += 2) {
        const first = approximations[index];
        const second = approximations[index + 1] ?? first;
        nextLevel.push(first * Math.SQRT1_2 + second * Math.SQRT1_2);
        details.push(first * Math.SQRT1_2 - second * Math.SQRT1_2);
      }
      approximations = nextLevel;
    }
    return { ...parameters, waveletApproximations: approximations, waveletDetails: details };
  }

  function sigmoidValue(value) {
    return 1 / (1 + Math.exp(-value));
  }

  function sigmoidSlope(value) {
    const exponent = Math.exp(-Math.abs(value));
    return exponent / (1 + exponent) ** 2;
  }

  function networkSample(inputs, hiddenWeights, outputWeights, crossEntropy) {
    const predictors = [...inputs.slice(0, -1), 1];
    const target = inputs.at(-1);
    const hiddenLogits = hiddenWeights.map(weights => innerProduct(weights, predictors));
    const hiddenActivations = hiddenLogits.map(sigmoidValue);
    const hidden = [...hiddenActivations, 1];
    const logit = innerProduct(outputWeights, hidden);
    const prediction = sigmoidValue(logit);
    const error = (1 - target) * prediction - target * sigmoidValue(-logit);
    const loss = crossEntropy ? Math.max(logit, 0) - target * logit + Math.log1p(Math.exp(-Math.abs(logit))) : error ** 2;
    const outputDelta = crossEntropy ? error : 2 * error * sigmoidSlope(logit);
    const hiddenDeltas = hiddenLogits.map((value, index) => outputDelta * outputWeights[index] * sigmoidSlope(value));
    return { predictors, hidden, hiddenLogits, loss, prediction, outputDelta, hiddenDeltas };
  }

  function prepareBackpropagation(parameters) {
    const { networkSamples, networkHidden, networkOutput, networkLoss } = parameters;
    const units = networkHidden.length;
    const count = networkSamples.length;
    const columns = networkSamples[0]?.length;
    if (!(count >= 1 && count <= 64 && columns >= 2 && columns <= 7 && units >= 1 && units <= 6) ||
        !matrixMatches(networkSamples, count, columns) || !matrixMatches(networkHidden, units, columns) ||
        !vectorMatches(networkOutput, units + 1) || networkSamples.some(row => row.at(-1) < 0 || row.at(-1) > 1)) return parameters;

    const crossEntropy = networkLoss === 'networkCrossEntropy';
    const observed = networkSamples.map(row => networkSample(row, networkHidden, networkOutput, crossEntropy));
    const initialLoss = observed.reduce((sum, row) => sum + row.loss / count, 0);
    const hiddenGradients = networkHidden.map((weights, unit) => weights.map((_, feature) =>
      observed.reduce((sum, row) => sum + (row.hiddenDeltas[unit] / count) * row.predictors[feature], 0)));
    const outputGradients = networkOutput.map((_, unit) => observed.reduce((sum, row) =>
      sum + (row.outputDelta / count) * row.hidden[unit], 0));
    return { ...parameters, networkGradient: { crossEntropy, observed, initialLoss, hiddenGradients, outputGradients } };
  }

  function backpropagationStep({ networkGradient, networkSamples, networkHidden, networkOutput,
    networkLearningRate, networkObservation, networkUnit }) {
    if (!networkGradient) return {};

    const { crossEntropy, observed, initialLoss, hiddenGradients, outputGradients } = networkGradient;
    const hidden = networkHidden.map((weights, unit) =>
      weights.map((weight, feature) => weight - networkLearningRate * hiddenGradients[unit][feature]));
    const output = networkOutput.map((weight, unit) => weight - networkLearningRate * outputGradients[unit]);
    const updated = networkSamples.map(row => networkSample(row, hidden, output, crossEntropy));
    const row = Math.min(networkObservation, observed.length) - 1;
    const unit = Math.min(networkUnit, networkHidden.length) - 1;
    return {
      networkInitialLoss: initialLoss,
      networkUpdatedLoss: updated.reduce((sum, value) => sum + value.loss / updated.length, 0),
      networkHiddenLogit: observed[row].hiddenLogits[unit], networkHiddenActivation: observed[row].hidden[unit],
      networkHiddenDelta: observed[row].hiddenDeltas[unit], networkOutputDelta: observed[row].outputDelta,
      networkWeightGradient: hiddenGradients[unit][0], networkBiasGradient: hiddenGradients[unit].at(-1),
      networkOriginalPrediction: observed[row].prediction, networkUpdatedPrediction: updated[row].prediction
    };
  }

  function breakEvenValues({ breakEvenFixedCosts, breakEvenUnitPrice, breakEvenVariableCost, breakEvenQuantity }) {
    const breakEvenUnitContribution = breakEvenUnitPrice - breakEvenVariableCost;
    const breakEvenRevenue = breakEvenUnitPrice * breakEvenQuantity;
    const breakEvenTotalCost = breakEvenFixedCosts + breakEvenVariableCost * breakEvenQuantity;
    const breakEvenUnits = breakEvenUnitContribution > 0 ? breakEvenFixedCosts / breakEvenUnitContribution : undefined;
    return {
      breakEvenRevenue, breakEvenTotalCost, breakEvenProfit: breakEvenRevenue - breakEvenTotalCost,
      breakEvenUnitContribution, breakEvenUnits,
      breakEvenRevenueTarget: breakEvenUnitPrice * breakEvenUnits,
      breakEvenContributionRatio: breakEvenUnitPrice > 0 ? 100 * breakEvenUnitContribution / breakEvenUnitPrice : undefined
    };
  }

  function profitMargins({ marginRevenue, marginDirectCosts, marginOperatingCosts, marginOtherCosts }) {
    const marginGrossProfit = marginRevenue - marginDirectCosts;
    const marginOperatingProfit = marginGrossProfit - marginOperatingCosts;
    const marginNetProfit = marginOperatingProfit - marginOtherCosts;
    const percent = profit => marginRevenue > 0 ? 100 * (profit / marginRevenue) : undefined;
    return {
      marginGrossProfit, marginOperatingProfit, marginNetProfit,
      marginGrossPercent: percent(marginGrossProfit),
      marginOperatingPercent: percent(marginOperatingProfit),
      marginNetPercent: percent(marginNetProfit)
    };
  }

  function insuranceMargins({ insurancePremium, insuranceClaims, insuranceClaimExpenses,
    insuranceUnderwritingExpenses, insuranceInvestmentIncome }) {
    if (!(insurancePremium > 0)) return {};

    const insuranceLossRatio = 100 * ((insuranceClaims + insuranceClaimExpenses) / insurancePremium);
    const insuranceExpenseRatio = 100 * (insuranceUnderwritingExpenses / insurancePremium);
    const insuranceInvestmentRatio = 100 * (insuranceInvestmentIncome / insurancePremium);
    const insuranceCombinedRatio = insuranceLossRatio + insuranceExpenseRatio;
    return { insuranceLossRatio, insuranceExpenseRatio, insuranceInvestmentRatio, insuranceCombinedRatio,
      insuranceOperatingRatio: insuranceCombinedRatio - insuranceInvestmentRatio };
  }

  function prepareBasketPrice(parameters) {
    const { basketPrices } = parameters;
    const length = basketPrices.length;
    if (length < 1 || length > 64 || !matrixMatches(basketPrices, length, 3) ||
        basketPrices.some(([base, current, units]) => base <= 0 || current < 0 || units < 0)) return parameters;

    let basketBaseCost = 0;
    let basketCurrentCost = 0;
    const basketIndexes = basketPrices.map(([base, current, units]) => {
      basketBaseCost += base * units;
      basketCurrentCost += current * units;
      return 100 * current / base;
    });
    return { ...parameters, basketBaseCost, basketCurrentCost, basketIndexes };
  }

  function prepareOrderBook(parameters) {
    const { orderBookRows } = parameters;
    const length = orderBookRows.length;
    if (length < 1 || length > 32 || !matrixMatches(orderBookRows, length, 4) ||
        orderBookRows.some(([bid, bidSize, ask, askSize], index) => bid <= 0 || ask <= bid || bidSize < 0 || askSize < 0 ||
          (index > 0 && (bid >= orderBookRows[index - 1][0] || ask <= orderBookRows[index - 1][2])))) return parameters;

    const [bid, , ask] = orderBookRows[0];
    const halfSpread = (ask - bid) / 2;
    let bookBidSize = 0;
    let bookAskSize = 0;
    let relativeBid = 0;
    let relativeAsk = 0;
    const orderBookImbalance = orderBookRows.map(([bidPrice, bidSize, askPrice, askSize]) => {
      bookBidSize += bidSize;
      bookAskSize += askSize;
      relativeBid += bidSize * (halfSpread / (halfSpread + (bid - bidPrice)));
      relativeAsk += askSize * (halfSpread / (halfSpread + (askPrice - ask)));
      const sum = bookBidSize + bookAskSize;
      return {
        bookBidSize, bookAskSize, bookRawImbalance: bookBidSize - bookAskSize,
        bookNormalizedImbalance: sum > 0 ? (bookBidSize - bookAskSize) / sum : undefined,
        bookDistanceWeightedImbalance: relativeBid - relativeAsk
      };
    });
    return { ...parameters, orderBookImbalance };
  }

  function preparePortfolioAttribution(parameters) {
    const { attributionGroups } = parameters;
    const length = attributionGroups.length;
    if (length < 1 || length > 64 || !matrixMatches(attributionGroups, length, 4) ||
        attributionGroups.some(([portfolio, benchmark]) => portfolio < 0 || benchmark < 0)) return parameters;

    const [portfolioSizes, benchmarkSizes, portfolioReturns, benchmarkReturns] = transposeMatrix(attributionGroups);
    const largestPortfolio = Math.max(...portfolioSizes);
    const largestBenchmark = Math.max(...benchmarkSizes);
    if (!(largestPortfolio > 0 && largestBenchmark > 0)) return parameters;

    const portfolioWeights = normalizeProbability(portfolioSizes.map(value => value / largestPortfolio));
    const benchmarkWeights = normalizeProbability(benchmarkSizes.map(value => value / largestBenchmark));

    const portfolioReturn = innerProduct(portfolioWeights, portfolioReturns);
    const benchmarkReturn = innerProduct(benchmarkWeights, benchmarkReturns);
    const attributionEffects = attributionGroups.map((_, index) => {
      const weightDifference = portfolioWeights[index] - benchmarkWeights[index];
      const returnDifference = portfolioReturns[index] - benchmarkReturns[index];
      return {
        attributionAllocation: weightDifference * (benchmarkReturns[index] - benchmarkReturn),
        attributionSelection: benchmarkWeights[index] * returnDifference,
        attributionInteraction: weightDifference * returnDifference
      };
    });
    return { ...parameters, attributionEffects, attributionActiveReturn: portfolioReturn - benchmarkReturn };
  }

  function riskNeutralDensity({ initialValue, driftRate, interest, volatility, years, brownianObservation }) {
    if (!(volatility > 0 && years > 0)) return {};

    const riskPremium = (driftRate - interest) / volatility;
    const deviation = Math.sqrt(years);
    const shifted = brownianObservation + riskPremium * years;
    return {
      physicalBrownianDensity: normalDensity(brownianObservation / deviation) / deviation,
      riskNeutralBrownianDensity: normalDensity(shifted / deviation) / deviation,
      equivalentBrownianValue: shifted,
      riskNeutralLikelihood: Math.exp(-riskPremium * brownianObservation - riskPremium ** 2 * years / 2),
      marketPriceOfRisk: riskPremium,
      riskNeutralSpotExpectation: initialValue * Math.exp(interest * years / 100)
    };
  }

  function optionStripVariance(quotes, days, ratePercent) {
    const size = quotes.length;
    if (!(days > 0 && size >= 3 && size <= 64) || !matrixMatches(quotes, size, 3) ||
        quotes.some(([strike, call, put]) => !(strike > 0 && call >= 0 && put >= 0))) return;

    const sorted = quotes.slice().sort(([a], [b]) => a - b);
    if (sorted.some(([strike], index) => index > 0 && strike === sorted[index - 1][0])) return;

    const time = days / 365;
    const compound = Math.exp(ratePercent / 100 * time);
    const atMoney = sorted.reduce((best, row) => Math.abs(row[1] - row[2]) < Math.abs(best[1] - best[2]) ? row : best);
    const forward = atMoney[0] + compound * (atMoney[1] - atMoney[2]);
    const next = sorted.findIndex(([strike]) => strike > forward);
    if (next < 2) return;

    const referenceIndex = next - 1;
    const referenceStrike = sorted[referenceIndex][0];
    const premiumIntegral = sorted.reduce((total, [strike, call, put], index) => {
      const low = sorted[Math.max(0, index - 1)][0];
      const high = sorted[Math.min(size - 1, index + 1)][0];
      const width = low === strike || high === strike ? high - low : (high - low) / 2;
      const midpoint = index < referenceIndex ? put : index > referenceIndex ? call : (call + put) / 2;
      return total + width / strike * (midpoint / strike);
    }, 0);
    const annualVariance = (2 * compound * premiumIntegral - (forward / referenceStrike - 1) ** 2) / time;
    if (annualVariance >= 0 && Number.isFinite(annualVariance)) return { annualVariance, forward, referenceStrike };
  }

  function prepareVolatilityIndex(parameters) {
    const { vixNearQuotes, vixNextQuotes, vixNearDays, vixNextDays, vixNearRate, vixNextRate } = parameters;
    if (!(vixNearDays > 0 && vixNearDays < vixNextDays)) return parameters;

    const near = optionStripVariance(vixNearQuotes, vixNearDays, vixNearRate);
    const next = optionStripVariance(vixNextQuotes, vixNextDays, vixNextRate);
    return { ...parameters, vixNearEstimate: near, vixNextEstimate: next };
  }

  function volatilityIndexEstimate({ vixNearEstimate, vixNextEstimate, vixTargetDays, vixNearDays, vixNextDays }) {
    if (!vixNearEstimate || !vixNextEstimate) return {};

    const weight = (vixNextDays - vixTargetDays) / (vixNextDays - vixNearDays);
    const vixAnnualVariance = weight >= 0 && weight <= 1
      ? (weight * vixNearDays * vixNearEstimate.annualVariance + (1 - weight) * vixNextDays * vixNextEstimate.annualVariance) / vixTargetDays
      : undefined;
    return {
      vixInterpolated: 100 * Math.sqrt(vixAnnualVariance),
      vixNearVolatility: 100 * Math.sqrt(vixNearEstimate.annualVariance),
      vixNextVolatility: 100 * Math.sqrt(vixNextEstimate.annualVariance),
      vixNearForward: vixNearEstimate.forward, vixNextForward: vixNextEstimate.forward,
      vixNearReference: vixNearEstimate.referenceStrike, vixNextReference: vixNextEstimate.referenceStrike
    };
  }

  function exampleOptionStrip(days, interest, volatility) {
    return Array.from({ length: 21 }, (_, index) => {
      const strike = 4500 + index * 50;
      const { call, put } = blackScholes({ spot: 5000, strike, years: days / 365, interest, volatility });
      return [strike, call.toFixed(6), put.toFixed(6)].join(' ');
    }).join('\n');
  }

  function prepareBernoulliLimit(parameters) {
    const { trialCount, trialProbability } = parameters;
    const p = trialProbability / 100;
    if (!(p > 0 && p < 1 && Number.isSafeInteger(trialCount) && trialCount >= 1 && trialCount <= maximumEventCount)) return parameters;

    const mean = trialCount * p;
    const deviation = Math.sqrt(trialCount * p * (1 - p));
    const masses = binomialDistribution(parameters);
    const cltSupport = masses.map(({ cumulativeProbability }, count) => [(count - mean) / deviation, cumulativeProbability]);
    return { ...parameters, cltSupport };
  }

  const bernoulliLimitFields = [
    { id: 'trialCount', value: 20, min: 1, max: 250 },
    { id: 'trialProbability', value: 30, min: 0.1, max: 99.9, step: 0.1 }
  ];

  function bernoulliCharacteristic({ trialCount, trialProbability, cltFrequency }) {
    const p = trialProbability / 100;
    if (!(p > 0 && p < 1 && trialCount >= 1)) return {};

    const angle = cltFrequency / Math.sqrt(trialCount * p * (1 - p));
    const re = 1 - p + p * Math.cos(angle);
    const im = p * Math.sin(angle);
    const magnitude = Math.hypot(re, im) ** trialCount;
    const phase = trialCount * (Math.atan2(im, re) - p * angle);
    return {
      cltCharacteristicReal: magnitude * Math.cos(phase),
      cltCharacteristicImaginary: magnitude * Math.sin(phase),
      cltNormalCharacteristic: Math.exp(-0.5 * cltFrequency ** 2)
    };
  }

  function constrainedQuadratic({ constraintX, constraintCenter, constraintUpper, constraintFixed,
    constraintEquality, constraintInequalityMultiplier, constraintEqualityMultiplier }) {
    const equality = constraintEquality === 'constraintUseEquality';
    const objective = x => (x - constraintCenter) ** 2 / 2;
    const constraintObjective = objective(constraintX);
    const constraintInequality = constraintX - constraintUpper;
    const constraintEqualityResidual = constraintX - constraintFixed;
    const equalityTerm = equality ? constraintEqualityMultiplier * constraintEqualityResidual : 0;
    const feasible = !equality || constraintFixed <= constraintUpper;
    const constraintOptimalX = feasible ? (equality ? constraintFixed : Math.min(constraintCenter, constraintUpper)) : undefined;
    return {
      constraintObjective, constraintInequality, constraintEqualityResidual,
      constraintLagrangian: constraintObjective + constraintInequalityMultiplier * constraintInequality + equalityTerm,
      constraintOptimalX, constraintOptimalObjective: objective(constraintOptimalX)
    };
  }

  function prepareNormalLikelihood(parameters) {
    const { sampleObservations } = parameters;
    if (!validSample(sampleObservations)) return parameters;

    const { mean, variance } = window.AlgopediaCharts.sampleMoments(sampleObservations);
    const size = sampleObservations.length;
    const populationVariance = size > 1 ? variance * (size - 1) / size : 0;
    return { ...parameters, normalLikelihoodSample: { mean, populationVariance, size } };
  }

  function normalLikelihood({ normalLikelihoodSample, distributionCenter, distributionSpread }) {
    if (!normalLikelihoodSample || !(distributionSpread > 0)) return {};

    const { mean, populationVariance, size } = normalLikelihoodSample;
    const standardizedDifference = (mean - distributionCenter) / distributionSpread;
    const relativeDeviation = Math.sqrt(populationVariance) / distributionSpread;
    const logLikelihood = -size * (Math.log(distributionSpread) + Math.log(2 * Math.PI) / 2
      + (relativeDeviation ** 2 + standardizedDifference ** 2) / 2);
    return { fitNormalLogLikelihood: logLikelihood, fitNormalLikelihood: Math.exp(logLikelihood),
      fitNormalMleMean: mean, fitNormalMleDeviation: Math.sqrt(populationVariance) };
  }

  function prepareIndexConstituents(parameters) {
    const { indexConstituents } = parameters;
    const size = indexConstituents.length;
    if (size < 1 || !matrixMatches(indexConstituents, size, 2) ||
        indexConstituents.some(([price, adjustment]) => price < 0 || adjustment < 0)) return parameters;

    const indexAdjustedValues = indexConstituents.map(([price, adjustment]) => price * adjustment);
    return { ...parameters, indexAdjustedValues, indexValueSum: indexAdjustedValues.reduce((sum, value) => sum + value, 0) };
  }

  function prepareVectorMovingAverage(parameters) {
    const { vectorMaInputs, vectorMaCoefficients, vectorMaIntercept } = parameters;
    const length = vectorMaInputs.length;
    const lags = vectorMaCoefficients.length;
    if (!(lags >= 1 && lags <= length && length <= 64) || !vectorMatches(vectorMaIntercept, 2) ||
        !matrixMatches(vectorMaInputs, length, 2) || !matrixMatches(vectorMaCoefficients, lags, 4)) return parameters;

    const vectorMaOutput = vectorMaInputs.slice(lags - 1).map((_, index) => {
      const result = vectorMaIntercept.slice();
      vectorMaCoefficients.forEach(([a, b, c, d], lag) => {
        const [first, second] = vectorMaInputs[index + lags - 1 - lag];
        result[0] += a * first + b * second;
        result[1] += c * first + d * second;
      });
      return result;
    });
    return { ...parameters, vectorMaOutput };
  }

  function prepareLstm(parameters) {
    const { sampleObservations, lstmWeights, lstmInitialCell, lstmInitialHidden } = parameters;
    if (!validSample(sampleObservations) || !matrixMatches(lstmWeights, 4, 3) ||
        ![lstmInitialCell, lstmInitialHidden].every(Number.isFinite)) return parameters;

    let hidden = lstmInitialHidden;
    let cell = lstmInitialCell;
    const lstmStates = sampleObservations.map(input => {
      const [forget, update, proposal, exposure] = lstmWeights.map(row => innerProduct(row, [input, hidden, 1]));
      const lstmForgetGate = sigmoidValue(forget);
      const lstmInputGate = sigmoidValue(update);
      const lstmCandidate = Math.tanh(proposal);
      const lstmOutputGate = sigmoidValue(exposure);
      cell = lstmForgetGate * cell + lstmInputGate * lstmCandidate;
      hidden = lstmOutputGate * Math.tanh(cell);
      return { lstmCell: cell, lstmHidden: hidden, lstmForgetGate, lstmInputGate, lstmCandidate, lstmOutputGate };
    });
    return { ...parameters, lstmStates };
  }

  const intervalFamilies = {
    intervalNormal: {
      density: normalDensity, cdf: normalCdf, tail: value => normalCdf(-value)
    },
    intervalExponential: {
      density: value => value >= 0 ? Math.exp(-value) : 0,
      cdf: value => value >= 0 ? -Math.expm1(-value) : 0,
      tail: value => value >= 0 ? Math.exp(-value) : 1
    },
    intervalCauchy: {
      density: value => 1 / (Math.PI * (1 + value ** 2)),
      cdf: value => Math.atan2(1, -value) / Math.PI,
      tail: value => Math.atan2(1, value) / Math.PI
    }
  };

  function continuousInterval({ intervalFamily, intervalLocation, intervalScale, distributionValue, intervalLower, intervalUpper }) {
    const family = intervalFamilies[intervalFamily];
    if (!family || !(intervalScale > 0)) return {};

    const scaled = value => (value - intervalLocation) / intervalScale;
    const x = scaled(distributionValue);
    const low = scaled(intervalLower);
    const high = scaled(intervalUpper);
    const intervalProbability = intervalLower > intervalUpper ? undefined
      : low >= 0 ? family.tail(low) - family.tail(high) : family.cdf(high) - family.cdf(low);
    return {
      probabilityDensity: family.density(x) / intervalScale,
      cumulativeProbability: family.cdf(x),
      intervalProbability
    };
  }

  function prepareDiscountedPayback(parameters) {
    const { paybackInitialCost, valuationCashFlows, discountRate } = parameters;
    if (!(paybackInitialCost >= 0 && discountRate > -100) || !validSample(valuationCashFlows)) return parameters;

    let balance = -paybackInitialCost;
    const paybackBalances = [balance];
    valuationCashFlows.forEach((cash, index) => {
      balance += cash * discountFactor(discountRate, index + 1, 'curveAnnual');
      paybackBalances.push(balance);
    });
    const crossing = paybackBalances.findIndex(value => value >= 0);
    const paybackFullPeriod = crossing >= 0 ? crossing : undefined;
    const paybackInterpolated = crossing > 0
      ? crossing - paybackBalances[crossing] / (paybackBalances[crossing] - paybackBalances[crossing - 1])
      : paybackFullPeriod;
    return { ...parameters, paybackBalances, paybackFullPeriod, paybackInterpolated };
  }

  function prepareBernoulliFrequency(parameters) {
    const { trialProbability, frequencyTolerance, pathSeed } = parameters;
    if (!(trialProbability >= 0 && trialProbability <= 100 && frequencyTolerance > 0)) return parameters;

    const p = trialProbability / 100;
    const radius = frequencyTolerance / 100;
    const uniform = seededUniform(pathSeed);
    let successes = 0;
    const frequencyHistory = Array.from({ length: maximumEventCount }, (_, index) => {
      const n = index + 1;
      successes += Number(uniform() < p);
      let within = 0;
      const limit = n * frequencyTolerance;
      const tolerance = Number.EPSILON * n * 100;
      for (let k = 0; k <= n; k++) {
        if (Math.abs(100 * k - n * trialProbability) < limit - tolerance) within += binomialMass(n, k, p);
      }
      return {
        frequencyEstimate: 100 * successes / n,
        frequencyWithinBand: 100 * Math.min(1, within),
        frequencyLowerBound: 100 * Math.max(0, 1 - p * (1 - p) / (n * radius ** 2))
      };
    });
    return { ...parameters, frequencyHistory };
  }

  function prepareFisherDiscriminant(parameters) {
    const { fisherObservations, fisherDiagonalPenalty } = parameters;
    const size = fisherObservations.length;
    if (size < 4 || size > 64 || !matrixMatches(fisherObservations, size, 3) ||
        fisherObservations.some(([, , group]) => group !== 1 && group !== 2) || !(fisherDiagonalPenalty >= 0)) return parameters;

    const groups = [1, 2].map(group => fisherObservations.filter(([, , label]) => label === group));
    if (groups.some(group => group.length === 0)) return parameters;

    const { sampleMoments } = window.AlgopediaCharts;
    const means = groups.map(group => [0, 1].map(column => sampleMoments(group.map(row => row[column])).mean));
    const centered = fisherObservations.map(([x, y, group]) => [x - means[group - 1][0], y - means[group - 1][1]]);
    const within = [0, 1].map(first => [0, 1].map(second => centered.reduce((sum, row) => sum + row[first] * row[second], 0)));
    const difference = means[1].map((value, index) => value - means[0][index]);
    const between = difference.map(first => difference.map(second => groups[0].length * (groups[1].length / size) * first * second));
    const adjusted = within.map((row, i) => row.map((value, j) => value + (i === j ? fisherDiagonalPenalty : 0)));
    const factor = covarianceFactor(adjusted, 2);
    if (!factor || factor.some((row, index) => !(row[index] > 0))) return parameters;

    const unscaled = solveCovariance(factor, difference);
    const norm = Math.hypot(...unscaled);
    if (!(norm > 0 && Number.isFinite(norm))) return parameters;

    const direction = unscaled.map(value => value / norm);
    const separation = innerProduct(direction, difference);
    const criterion = groups[0].length * (groups[1].length / size) * separation ** 2 /
      innerProduct(direction, adjusted.map(row => innerProduct(row, direction)));
    const projections = fisherObservations.map(row => innerProduct(row.slice(0, 2), direction));
    return { ...parameters, fisherFit: { means, within, between, direction, projections, criterion,
      classProjections: means.map(mean => innerProduct(mean, direction)) } };
  }

  function preparePartialRegression(parameters) {
    const { partialRegressionRows } = parameters;
    const count = partialRegressionRows.length;
    const columns = partialRegressionRows[0]?.length;
    if (!(columns >= 3 && columns <= 9 && count > columns && count <= 64) ||
        !matrixMatches(partialRegressionRows, count, columns)) return parameters;

    const responses = partialRegressionRows.map(([response]) => response);
    const predictors = partialRegressionRows.map(([, predictor]) => predictor);
    const controls = partialRegressionRows.map(row => row.slice(2));
    const adjustedResponse = fitRegression(controls, responses);
    const adjustedPredictor = fitRegression(controls, predictors);
    const full = fitRegression(partialRegressionRows.map(row => row.slice(1)), responses);
    if (!adjustedResponse || !adjustedPredictor || !full) return parameters;

    const responseResiduals = responses.map((value, index) => value - adjustedResponse.fitted[index]);
    const predictorResiduals = predictors.map((value, index) => value - adjustedPredictor.fitted[index]);
    const partialSlope = innerProduct(responseResiduals, predictorResiduals) / innerProduct(predictorResiduals, predictorResiduals);
    return { ...parameters, partialFit: { responseResiduals, predictorResiduals, partialSlope, partialFullSlope: full.slopes[0] } };
  }

  function preparePredictorInflation(parameters) {
    const { vifPredictors } = parameters;
    const columns = vifPredictors[0]?.length;
    if (!(columns >= 2 && columns <= 8 && vifPredictors.length > columns && vifPredictors.length <= 64) ||
        !matrixMatches(vifPredictors, vifPredictors.length, columns)) return parameters;

    const vifFits = Array.from({ length: columns }, (_, selected) => {
      const response = vifPredictors.map(row => row[selected]);
      const predictors = vifPredictors.map(row => row.filter((_, column) => column !== selected));
      const vifDetermination = fitRegression(predictors, response)?.fitDetermination;
      return { vifDetermination, vifValue: vifDetermination < 1 ? 1 / (1 - vifDetermination) : undefined };
    });
    return { ...parameters, vifFits };
  }

  function prepareExchangeMarket(parameters) {
    const { exchangeEndowments } = parameters;
    const count = exchangeEndowments.length;
    if (!(count >= 1 && count <= 32) || !matrixMatches(exchangeEndowments, count, 3) ||
        exchangeEndowments.some(([first, second, share]) => first < 0 || second < 0 || share <= 0 || share >= 1)) return parameters;

    const supplyFirst = exchangeEndowments.reduce((sum, [first]) => sum + first, 0);
    const supplySecond = exchangeEndowments.reduce((sum, [, second]) => sum + second, 0);
    if (!(supplyFirst > 0 && supplySecond > 0)) return parameters;

    const firstForSecond = exchangeEndowments.reduce((sum, [first, , share]) => sum + first * (1 - share), 0);
    const secondForFirst = exchangeEndowments.reduce((sum, [, second, share]) => sum + second * share, 0);
    const exchangeEquilibrium = secondForFirst / firstForSecond;
    return { ...parameters, exchangeSupply: [supplyFirst, supplySecond], exchangeEquilibrium };
  }

  function exchangeMarket({ exchangeEndowments, exchangeSupply, exchangeEquilibrium, exchangeRelativePrice, exchangeAgent }) {
    if (!exchangeSupply || !(exchangeRelativePrice > 0)) return {};

    const price = exchangeRelativePrice;
    const agents = exchangeEndowments.map(([first, second, share]) => {
      const income = price * first + second;
      return { income, first: share * income / price, second: (1 - share) * income, share };
    });
    const exchangeFirstExcess = agents.reduce((sum, row) => sum + row.first, -exchangeSupply[0]);
    const exchangeSecondExcess = agents.reduce((sum, row) => sum + row.second, -exchangeSupply[1]);
    const selected = agents[Math.min(exchangeAgent, agents.length) - 1];
    return {
      exchangeFirstExcess, exchangeSecondExcess, exchangeEquilibrium,
      exchangeMarketValue: price * exchangeFirstExcess + exchangeSecondExcess,
      exchangeIncome: selected.income, exchangeDemandFirst: selected.first, exchangeDemandSecond: selected.second,
      exchangeUtility: selected.first ** selected.share * selected.second ** (1 - selected.share)
    };
  }

  function isLmEquilibrium({ isLmSpending, isLmPropensity, isLmMoney, isLmInvestmentSensitivity,
    isLmMoneyIncome, isLmMoneyInterest, isLmOutput }) {
    const spendingLeakage = 1 - isLmPropensity / 100;
    const isLmGoodsRate = (isLmSpending - spendingLeakage * isLmOutput) / isLmInvestmentSensitivity;
    const isLmMoneyRate = (isLmMoneyIncome * isLmOutput - isLmMoney) / isLmMoneyInterest;
    const isLmClearingOutput = (isLmMoneyInterest * isLmSpending + isLmInvestmentSensitivity * isLmMoney) /
      (isLmMoneyInterest * spendingLeakage + isLmInvestmentSensitivity * isLmMoneyIncome);
    const isLmClearingRate = (isLmMoneyIncome * isLmClearingOutput - isLmMoney) / isLmMoneyInterest;
    return { isLmGoodsRate, isLmMoneyRate, isLmClearingOutput, isLmClearingRate };
  }

  function lindahlBenefits(valuations, quantity) {
    return valuations.map(([intercept, slope]) => Math.max(0, intercept - slope * quantity));
  }

  function prepareLindahl(parameters) {
    const { lindahlValuations, lindahlCost } = parameters;
    const count = lindahlValuations.length;
    if (!(count >= 1 && count <= 32 && lindahlCost > 0) || !matrixMatches(lindahlValuations, count, 2) ||
        lindahlValuations.some(([intercept, slope]) => intercept < 0 || slope <= 0)) return parameters;

    const lindahlCap = Math.max(...lindahlValuations.map(([intercept, slope]) => intercept / slope));
    let lower = 0;
    let upper = lindahlCap;
    let lindahlEquilibrium = 0;
    if (lindahlValuations.reduce((sum, [intercept]) => sum + intercept, 0) > lindahlCost) {
      for (let i = 0; i < 60; i++) {
        const middle = (lower + upper) / 2;
        const benefit = lindahlBenefits(lindahlValuations, middle).reduce((sum, value) => sum + value, 0);
        if (benefit > lindahlCost) lower = middle;
        else upper = middle;
      }
      lindahlEquilibrium = (lower + upper) / 2;
    }
    return { ...parameters, lindahlCap, lindahlEquilibrium,
      lindahlPrices: lindahlBenefits(lindahlValuations, lindahlEquilibrium) };
  }

  function prepareLeontief(parameters) {
    const { leontiefCoefficients, leontiefFinalDemand } = parameters;
    const count = leontiefFinalDemand.length;
    if (!(count >= 1 && count <= 12) || !matrixMatches(leontiefCoefficients, count, count) ||
        !leontiefFinalDemand.every(value => Number.isFinite(value) && value >= 0) ||
        leontiefCoefficients.some(row => row.some(value => value < 0))) return parameters;

    const system = leontiefCoefficients.map((row, i) => [
      ...row.map((value, j) => Number(i === j) - value), leontiefFinalDemand[i]
    ]);
    const solution = window.AlgopediaCharts.leastSquaresCoefficients(system, count)?.[0];
    if (!solution?.every(Number.isFinite)) return parameters;

    const tolerance = 1e-11 * Math.max(1, ...solution.map(Math.abs));
    if (solution.some(value => value < -tolerance)) return parameters;

    const leontiefOutput = solution.map(value => Math.max(0, value));
    const leontiefIntermediate = leontiefCoefficients.map(row => innerProduct(row, leontiefOutput));
    return { ...parameters, leontiefOutput, leontiefIntermediate };
  }

  function copulaTailModel(gumbel) {
    return {
      fields: [
        { id: 'copulaTailParameter', type: 'number', value: 2, min: gumbel ? 1 : 0.001, max: 100 },
        { id: 'copulaTailPercentile', type: 'number', value: gumbel ? 95 : 5, min: 0.001, max: 99.999 }
      ],
      horizontal: 'copulaTailPercentile',
      domain: () => [0.001, 99.999, 160],
      breakpoints: () => [0.01, 0.1, 99.9, 99.99],
      outputs: ['copulaLowerConditional', 'copulaUpperConditional'],
      readouts: ['copulaLowerLimit', 'copulaUpperLimit'],
      calculate({ copulaTailParameter: shape, copulaTailPercentile }) {
        const u = copulaTailPercentile / 100;
        if (!(u > 0 && u < 1 && (gumbel ? shape >= 1 : shape > 0))) return {};

        const logU = Math.log(u);
        const gumbelPower = gumbel ? Math.exp(Math.LN2 / shape) : undefined;
        const logDiagonal = gumbel ? gumbelPower * logU : logU - Math.log1p(-Math.expm1(shape * logU)) / shape;
        return {
          copulaLowerConditional: Math.exp(logDiagonal - logU),
          copulaUpperConditional: Math.max(0, 2 + Math.expm1(logDiagonal) / (1 - u)),
          copulaLowerLimit: gumbel ? 0 : Math.exp(-Math.LN2 / shape),
          copulaUpperLimit: gumbel ? 2 - gumbelPower : 0
        };
      },
      outputNumberOptions: { maximumSignificantDigits: 8 }
    };
  }

  function prepareSpectralRisk(parameters) {
    const { spectralLosses, spectralRiskAversion } = parameters;
    if (!validSample(spectralLosses) || !(spectralRiskAversion >= 0)) return parameters;

    const orderedLosses = spectralLosses.slice().sort((a, b) => a - b);
    const count = orderedLosses.length;
    const power = 1 + spectralRiskAversion;
    const spectralRiskValue = orderedLosses.reduce((sum, loss, index) =>
      sum + loss * (((index + 1) / count) ** power - (index / count) ** power), 0);
    const spectralMeanLoss = window.AlgopediaCharts.sampleMoments(orderedLosses).mean;
    return { ...parameters, orderedLosses, spectralRiskValue, spectralMeanLoss };
  }

  function constantHazardBond({ curveCashFlows, creditHazardRate, creditRiskFreeRate, creditRecovery, creditYears }) {
    if (!curveCashFlows.length || curveCashFlows.length > 64 ||
        !curveCashFlows.every(row => vectorMatches(row, 2) && row[0] > 0 && row[1] >= 0) ||
        !(creditHazardRate >= 0 && creditRecovery >= 0 && creditYears >= 0)) return {};

    const hazard = creditHazardRate / 100;
    const effectiveRate = creditRiskFreeRate / 100 + hazard;
    const maturity = Math.max(...curveCashFlows.map(([years]) => years));
    const creditSurvivalPayments = curveCashFlows.reduce((sum, [years, payment]) =>
      sum + payment * Math.exp(-effectiveRate * years), 0);
    const discountedTime = effectiveRate === 0 ? maturity : -Math.expm1(-effectiveRate * maturity) / effectiveRate;
    const creditRecoveryValue = creditRecovery * hazard * discountedTime;
    return {
      creditBondPrice: creditSurvivalPayments + creditRecoveryValue,
      creditDefaultProbability: -100 * Math.expm1(-hazard * creditYears),
      creditLocalApproximation: 100 * hazard * creditYears,
      creditSurvivalPayments, creditRecoveryValue
    };
  }

  function prepareHighLowIndex(parameters) {
    const { breadthExtremes, breadthWindow } = parameters;
    const count = breadthExtremes.length;
    if (!(count >= 1 && count <= 64 && Number.isInteger(breadthWindow) && breadthWindow >= 1) ||
        !matrixMatches(breadthExtremes, count, 2) ||
        !breadthExtremes.every(row => row.every(value => Number.isSafeInteger(value) && value >= 0))) return parameters;

    const ratios = breadthExtremes.map(([highs, lows]) => highs + lows > 0 ? 100 * highs / (highs + lows) : undefined);
    const breadthValues = ratios.map((breadthHighRatio, index) => {
      const window = ratios.slice(Math.max(0, index + 1 - breadthWindow), index + 1);
      const breadthHighLowIndex = window.length === breadthWindow && window.every(Number.isFinite)
        ? window.reduce((sum, ratio) => sum + ratio, 0) / breadthWindow : undefined;
      return { breadthHighRatio, breadthHighLowIndex };
    });
    return { ...parameters, breadthValues };
  }

  function preparePartialLeastSquares(parameters) {
    const { plsObservations, plsComponents } = parameters;
    const count = plsObservations.length;
    const width = plsObservations[0]?.length;
    if (!(count >= 2 && count <= 64 && width >= 2 && width <= 17 &&
        Number.isInteger(plsComponents) && plsComponents >= 1) ||
        !matrixMatches(plsObservations, count, width)) return parameters;

    const { sampleMoments } = window.AlgopediaCharts;
    const observed = plsObservations.map(row => row[width - 1]);
    const center = sampleMoments(observed).mean;
    let residual = observed.map(value => value - center);
    let columns = Array.from({ length: width - 1 }, (_, index) => {
      const column = plsObservations.map(row => row[index]);
      const mean = sampleMoments(column).mean;
      return column.map(value => value - mean);
    });
    const responseNorm = Math.hypot(...residual);
    const predictorNorm = Math.hypot(...columns.flat());
    const tolerance = Number.EPSILON * Math.max(count, width);
    let plsUsedComponents = 0;
    while (plsUsedComponents < Math.min(plsComponents, count - 1, width - 1)) {
      const next = columns.map(column => innerProduct(column, residual));
      const norm = Math.hypot(...next);
      if (!(norm > tolerance * predictorNorm * responseNorm)) break;

      const weights = next.map(value => value / norm);
      const scores = residual.map((_, index) => columns.reduce((sum, column, j) => sum + column[index] * weights[j], 0));
      const squares = innerProduct(scores, scores);
      if (!(Math.sqrt(squares) > tolerance * predictorNorm)) break;

      const loading = innerProduct(scores, residual) / squares;
      residual = residual.map((value, index) => value - scores[index] * loading);
      columns = columns.map(column => {
        const coefficient = innerProduct(column, scores) / squares;
        return column.map((value, index) => value - scores[index] * coefficient);
      });
      plsUsedComponents++;
    }
    const plsValues = observed.map((plsObserved, index) =>
      ({ plsObserved, plsFitted: plsObserved - residual[index], plsResidual: residual[index] }));
    const plsRmse = Math.hypot(...residual) / Math.sqrt(count);
    return { ...parameters, plsValues, plsUsedComponents, plsRmse };
  }

  function prepareScenarioReturns(parameters) {
    const { scenarioReturns } = parameters;
    const count = scenarioReturns.length;
    if (!(count > 0 && count <= 64) || !matrixMatches(scenarioReturns, count, 3) ||
        scenarioReturns.some(row => row[2] < 0)) return parameters;

    const largestWeight = Math.max(...scenarioReturns.map(row => row[2]));
    if (largestWeight === 0) return parameters;

    const probabilities = normalizeProbability(scenarioReturns.map(row => row[2] / largestWeight));
    const means = [0, 1].map(column => scenarioReturns.reduce((sum, row, index) => sum + row[column] * probabilities[index], 0));
    const moments = scenarioReturns.reduce(([varianceA, covariance, varianceB], [first, second], index) => {
      const a = first - means[0];
      const b = second - means[1];
      const p = probabilities[index];
      return [varianceA + p * a ** 2, covariance + p * a * b, varianceB + p * b ** 2];
    }, [0, 0, 0]);
    return { ...parameters, scenarioMeans: means, scenarioMoments: moments };
  }

  const nigFields = [
    { id: 'nigShape', type: 'number', value: 1.8, min: 0.05, max: 50 },
    { id: 'nigAsymmetry', type: 'number', value: 0.65, min: -50, max: 50 },
    { id: 'nigScale', type: 'number', value: 1, min: 0.001, max: 20 },
    { id: 'distributionCenter', type: 'number', value: 0 }
  ];

  function prepareNig(parameters) {
    const { nigShape, nigAsymmetry, nigScale, distributionCenter } = parameters;
    if (!(nigShape > Math.abs(nigAsymmetry) && nigScale > 0)) return parameters;

    const tail = Math.sqrt((nigShape - nigAsymmetry) * (nigShape + nigAsymmetry));
    const shapeRatio = nigShape / tail;
    const skewRatio = nigAsymmetry / nigShape;
    return {
      ...parameters, nigTail: tail, nigMean: distributionCenter + nigScale * nigAsymmetry / tail,
      nigVariance: nigScale * shapeRatio ** 2 / tail,
      nigSkewness: 3 * skewRatio / Math.sqrt(nigScale * tail),
      nigExcessKurtosis: 3 * (1 + 4 * skewRatio ** 2) / (nigScale * tail)
    };
  }

  function scaledBesselK1(z) {
    // Integrate the exponentially scaled form so the Bessel factor remains usable in the tails.
    const intervals = 128;
    const step = Math.acosh(1 + 40 / z) / intervals;
    const integrand = t => Math.exp(-2 * z * Math.sinh(t / 2) ** 2) * Math.cosh(t);
    let sum = 1 + integrand(intervals * step);
    for (let index = 1; index < intervals; index++) {
      sum += (index % 2 ? 4 : 2) * integrand(index * step);
    }
    return sum * step / 3;
  }

  function nigDensity({ nigShape, nigAsymmetry, nigScale, distributionCenter, distributionValue,
    nigTail, nigMean, nigVariance, nigSkewness, nigExcessKurtosis }) {
    if (!nigTail) return {};

    const displacement = distributionValue - distributionCenter;
    const radius = Math.hypot(nigScale, displacement);
    const z = nigShape * radius;
    const exponent = nigScale * nigTail + nigAsymmetry * displacement - z;
    const probabilityDensity = nigShape * nigScale * scaledBesselK1(z) * Math.exp(exponent) / (Math.PI * radius);
    return { probabilityDensity, nigMean, nigVariance, nigSkewness, nigExcessKurtosis };
  }

  const queueArrival = { id: 'queueArrivalRate', type: 'number', value: 8, min: 0 };
  const queueService = { id: 'queueServiceRate', type: 'number', value: 5, min: 0.000001 };

  function multiserverQueue({ queueArrivalRate, queueServiceRate, queueServers }) {
    const offered = queueArrivalRate / queueServiceRate;
    const utilization = offered / queueServers;
    if (!(queueServiceRate > 0 && utilization >= 0 && utilization < 1 &&
        Number.isInteger(queueServers) && queueServers >= 1 && queueServers <= 32)) return {};

    let term = 1;
    let denominator = 1;
    for (let k = 1; k < queueServers; k++) {
      term *= offered / k;
      denominator += term;
    }
    const loaded = term * utilization / (1 - utilization);
    const idle = 1 / (denominator + loaded);
    const wait = loaded * idle;
    const queueWaitingTime = wait / (queueServers * queueServiceRate - queueArrivalRate);
    return { queueIdleProbability: 100 * idle, queueWaitProbability: 100 * wait,
      queueMeanCount: offered + queueArrivalRate * queueWaitingTime,
      queueWaitingTime, queueSystemTime: queueWaitingTime + 1 / queueServiceRate };
  }

  function limitedQueue({ queueArrivalRate, queueServiceRate, queueCapacity }) {
    if (!(queueArrivalRate >= 0 && queueServiceRate > 0 && Number.isInteger(queueCapacity) &&
        queueCapacity >= 1 && queueCapacity <= 64)) return {};

    const load = queueArrivalRate / queueServiceRate;
    const weights = Array.from({ length: queueCapacity + 1 }, (_, k) =>
      load > 1 ? load ** (k - queueCapacity) : load ** k);
    const probabilities = normalizeProbability(weights);
    const queueBlocking = 100 * probabilities.at(-1);
    const queueMeanCount = probabilities.reduce((sum, p, k) => sum + k * p, 0);
    return { queueBlocking, queueMeanCount, queueIdleProbability: 100 * probabilities[0] };
  }

  function prepareArma(parameters) {
    const { armaAutoregressive, armaMovingAverage, arPathShocks, arPathInitial, arPathIntercept } = parameters;
    const validLags = lags => lags.length <= 16 && lags.every(Number.isFinite);
    if (!validLags(armaAutoregressive) || !validLags(armaMovingAverage) || !validSample(arPathShocks) ||
        ![arPathInitial, arPathIntercept].every(Number.isFinite)) return parameters;

    const armaPath = [arPathInitial];
    arPathShocks.forEach((innovation, index) => {
      const autoregression = armaAutoregressive.reduce((sum, coefficient, lag) =>
        sum + coefficient * (armaPath[index - lag] ?? arPathInitial), 0);
      const errorTerm = armaMovingAverage.reduce((sum, coefficient, lag) =>
        sum + coefficient * (arPathShocks[index - 1 - lag] ?? 0), innovation);
      armaPath.push(arPathIntercept + autoregression + errorTerm);
    });
    return { ...parameters, armaPath };
  }

  function prepareEventReturns(parameters) {
    const { eventReturns } = parameters;
    if (!(eventReturns.length >= 1 && eventReturns.length <= 64) ||
        !matrixMatches(eventReturns, eventReturns.length, 2)) return parameters;

    let eventCumulativeReturn = 0;
    const eventPath = eventReturns.map(([actual, expected]) => {
      const eventAbnormalReturn = actual - expected;
      eventCumulativeReturn += eventAbnormalReturn;
      return { eventAbnormalReturn, eventCumulativeReturn };
    });
    return { ...parameters, eventPath };
  }

  function prepareRootIterations(parameters) {
    const { goalTarget, goalInitial, goalLearningRate, goalMethod } = parameters;
    if (!(goalTarget > 0 && goalLearningRate > 0) || !Number.isFinite(goalInitial)) return parameters;

    let x = goalInitial;
    const goalPath = [];
    for (let step = 0; step <= 40; step++) {
      const residual = x ** 2 - goalTarget;
      if (!Number.isFinite(residual)) break;

      goalPath.push({ goalCurrentValue: x, goalResidual: residual });
      const derivative = 2 * x;
      if (goalMethod === 'goalNewton' && derivative === 0) break;

      x -= goalMethod === 'goalNewton' ? residual / derivative : goalLearningRate * residual * derivative;
    }
    return { ...parameters, goalPath };
  }

  function prepareBekkCovariance(parameters) {
    const { bekkConstant, bekkShock, bekkPersistence, bekkPreviousCovariance, bekkInnovation } = parameters;
    if (![bekkConstant, bekkShock, bekkPersistence].every(matrix => matrixMatches(matrix, 2, 2)) ||
        !validCovariance(bekkPreviousCovariance, 2) || !vectorMatches(bekkInnovation, 2)) return parameters;

    const constant = multiplyMatrices(transposeMatrix(bekkConstant), bekkConstant);
    const persistence = covarianceProduct(transposeMatrix(bekkPersistence), bekkPreviousCovariance);
    const bekkBase = combineMatrices(constant, persistence);
    const projection = multiplyMatrices(transposeMatrix(bekkShock), bekkInnovation.map(value => [value])).map(([value]) => value);
    const bekkShockCovariance = projection.map(first => projection.map(second => first * second));
    return { ...parameters, bekkBase, bekkShockCovariance };
  }

  function moneyDemand({ liquidityOutput, liquidityNominalMoney, liquidityPrices, liquidityInterest,
    liquidityIncomeSensitivity, liquidityRateSensitivity }) {
    if (!(liquidityOutput >= 0 && liquidityPrices > 0 && liquidityNominalMoney > 0 &&
        liquidityIncomeSensitivity >= 0 && liquidityRateSensitivity > 0)) return {};

    const transactions = liquidityIncomeSensitivity * liquidityOutput;
    const liquidityRealDemand = Math.max(0, transactions - liquidityRateSensitivity * liquidityInterest);
    return { liquidityRealDemand, liquidityMoneyDemand: liquidityPrices * liquidityRealDemand,
      liquidityMoneySupply: liquidityNominalMoney,
      liquidityClearingRate: (transactions - liquidityNominalMoney / liquidityPrices) / liquidityRateSensitivity };
  }

  function mertonConsumption({ mertonInitialWealth, mertonRiskFreeRate, mertonRiskyReturn, volatility,
    mertonRiskAversion, mertonPreferenceRate, mertonBequestWeight, mertonHorizon, mertonElapsed }) {
    if (!(mertonInitialWealth >= 0 && volatility > 0 && mertonRiskAversion > 0 && mertonBequestWeight > 0 &&
        mertonHorizon > 0 && mertonElapsed >= 0 && mertonElapsed <= mertonHorizon)) return {};

    const riskFree = mertonRiskFreeRate / 100;
    const excess = (mertonRiskyReturn - mertonRiskFreeRate) / 100;
    const variance = (volatility / 100) ** 2;
    const riskyWeight = excess / (mertonRiskAversion * variance);
    const growth = riskFree + riskyWeight * excess;
    const growthAdjusted = riskFree + riskyWeight * excess / 2;
    const kappa = (mertonPreferenceRate / 100 - (1 - mertonRiskAversion) * growthAdjusted) / mertonRiskAversion;
    const bequest = mertonBequestWeight ** (1 / mertonRiskAversion);
    const logConsumptionFactor = remaining => {
      const exponent = -kappa * remaining;
      if (kappa < 0) return exponent + Math.log(bequest + Math.expm1(-exponent) / kappa);

      return Math.log(bequest * Math.exp(exponent) + (kappa === 0 ? remaining : -Math.expm1(exponent) / kappa));
    };
    const logFactor = logConsumptionFactor(mertonHorizon - mertonElapsed);
    const logMeanConsumption = Math.log(mertonInitialWealth) - logConsumptionFactor(mertonHorizon) +
      (growth - kappa) * mertonElapsed;
    return {
      mertonMeanConsumption: Math.exp(logMeanConsumption), mertonMeanWealth: Math.exp(logMeanConsumption + logFactor),
      mertonRiskyWeight: 100 * riskyWeight, mertonConsumptionRate: 100 * Math.exp(-logFactor)
    };
  }

  function reverseCondor({ expirySpot, condorPutOuter, condorPutInner, condorCallInner, condorCallOuter,
    condorPutPaid, condorPutReceived, condorCallPaid, condorCallReceived }) {
    const condorDebit = condorPutPaid + condorCallPaid - condorPutReceived - condorCallReceived;
    if (!(expirySpot >= 0 && condorPutOuter > 0 && condorPutOuter < condorPutInner &&
        condorPutInner <= condorCallInner && condorCallInner < condorCallOuter && condorDebit >= 0)) return {};

    const putWidth = condorPutInner - condorPutOuter;
    const callWidth = condorCallOuter - condorCallInner;
    const downPayoff = Math.min(putWidth, Math.max(0, condorPutInner - expirySpot));
    const upPayoff = Math.min(callWidth, Math.max(0, expirySpot - condorCallInner));
    return {
      condorProfit: downPayoff + upPayoff - condorDebit, condorDebit,
      condorMaximumProfit: Math.max(putWidth, callWidth) - condorDebit,
      condorMaximumLoss: condorDebit,
      condorLowerBreakEven: condorDebit <= putWidth ? condorPutInner - condorDebit : undefined,
      condorUpperBreakEven: condorDebit <= callWidth ? condorCallInner + condorDebit : undefined
    };
  }

  function twoFactorShortRate({ shortRateFactors, shortRateCorrelation, shortRateTime }) {
    if (!matrixMatches(shortRateFactors, 2, 4) || !shortRateFactors.every(([, , speed, noise]) => speed >= 0 && noise >= 0) ||
        !(Math.abs(shortRateCorrelation) <= 100 && shortRateTime >= 0)) return {};

    const horizon = speed => speed === 0 ? shortRateTime : -Math.expm1(-speed * shortRateTime) / speed;
    const moments = shortRateFactors.map(([start, target, speed, noise]) =>
      [start + (target - start) * -Math.expm1(-speed * shortRateTime), noise ** 2 * horizon(2 * speed)]);
    const [, , firstSpeed, firstNoise] = shortRateFactors[0];
    const [, , secondSpeed, secondNoise] = shortRateFactors[1];
    const shortRateCovariance = shortRateCorrelation / 100 * firstNoise * secondNoise * horizon(firstSpeed + secondSpeed);
    const processMean = moments[0][0] + moments[1][0];
    const spread = normalP95 * Math.sqrt(Math.max(0, moments[0][1] + moments[1][1] + 2 * shortRateCovariance));
    return { processMean, processLowerPercentile: processMean - spread, processUpperPercentile: processMean + spread,
      shortRateFirstMean: moments[0][0], shortRateSecondMean: moments[1][0], shortRateCovariance };
  }

  function prepareOptimalFraction(parameters) {
    const { tradeUnitResults } = parameters;
    if (!validSample(tradeUnitResults)) return parameters;

    const tradeWorstLoss = -Math.min(...tradeUnitResults);
    if (!(tradeWorstLoss > 0)) return parameters;

    const unitReturns = tradeUnitResults.map(value => value / tradeWorstLoss);
    let lower = 0;
    let upper = 1;
    if (unitReturns.reduce((sum, value) => sum + value, 0) > 0) {
      for (let step = 0; step < 52; step++) {
        const fraction = (lower + upper) / 2;
        const derivative = unitReturns.reduce((sum, value) => sum + value / (1 + fraction * value), 0);
        if (derivative > 0) lower = fraction;
        else upper = fraction;
      }
    } else {
      upper = 0;
    }
    return { ...parameters, unitReturns, tradeWorstLoss, tradeOptimalFraction: 50 * (lower + upper) };
  }

  function prepareBayesianSlope(parameters) {
    const { bayesRegressionRows, bayesSlopePrior, bayesSlopePriorDeviation, bayesObservationDeviation } = parameters;
    const count = bayesRegressionRows.length;
    if (!(count > 0 && count <= 64 && bayesSlopePriorDeviation > 0 && bayesObservationDeviation > 0) ||
        !matrixMatches(bayesRegressionRows, count, 2)) return parameters;

    const priorPrecision = 1 / bayesSlopePriorDeviation ** 2;
    const observationPrecision = 1 / bayesObservationDeviation ** 2;
    let precision = priorPrecision;
    let weightedMean = bayesSlopePrior * priorPrecision;
    for (const [x, y] of bayesRegressionRows) {
      precision += x ** 2 * observationPrecision;
      weightedMean += x * y * observationPrecision;
    }
    return { ...parameters, bayesPosteriorSlope: weightedMean / precision, bayesPosteriorDeviation: 1 / Math.sqrt(precision) };
  }

  function prepareRegretChoices(parameters) {
    const { regretScenarios } = parameters;
    const count = regretScenarios.length;
    if (!(count >= 1 && count <= 64) || !matrixMatches(regretScenarios, count, 3) ||
        !regretScenarios.every(([weight]) => weight >= 0)) return parameters;

    const scale = Math.max(...regretScenarios.map(([weight]) => weight));
    if (!(scale > 0)) return parameters;

    const probabilities = normalizeProbability(regretScenarios.map(([weight]) => weight / scale));
    const means = [0, 0];
    const regrets = [0, 0];
    regretScenarios.forEach(([, a, b], i) => {
      const p = probabilities[i];
      means[0] += p * a;
      means[1] += p * b;
      regrets[0] += p * Math.max(0, b - a);
      regrets[1] += p * Math.max(0, a - b);
    });
    return { ...parameters, regretMeans: means, regretExpected: regrets };
  }

  function prepareSampleStochasticRsi(parameters) {
    const { stochRsiObservations, stochRsiLookback } = parameters;
    if (!validSample(stochRsiObservations) || !stochRsiObservations.every(value => value >= 0 && value <= 100) ||
        !(Number.isInteger(stochRsiLookback) && stochRsiLookback >= 1)) return parameters;

    const stochRsiRows = stochRsiObservations.map((stochRsiCurrent, i) => {
      if (i + 1 < stochRsiLookback) return { stochRsiCurrent };

      const sample = stochRsiObservations.slice(i + 1 - stochRsiLookback, i + 1);
      const stochRsiMinimum = Math.min(...sample);
      const stochRsiMaximum = Math.max(...sample);
      const range = stochRsiMaximum - stochRsiMinimum;
      return { stochRsiCurrent, stochRsiMinimum, stochRsiMaximum,
        stochRsiValue: range > 0 ? (stochRsiCurrent - stochRsiMinimum) / range : undefined };
    });
    return { ...parameters, stochRsiRows };
  }

  function prepareMcclellan(parameters) {
    const { advanceDecline, breadthFast, breadthSlow } = parameters;
    const count = advanceDecline.length;
    if (!(count > 0 && count <= 64 && Number.isInteger(breadthFast) && Number.isInteger(breadthSlow) &&
        breadthFast >= 1 && breadthSlow > breadthFast) || !matrixMatches(advanceDecline, count, 2) ||
        !advanceDecline.every(row => row.every(value => Number.isSafeInteger(value) && value >= 0))) return parameters;

    const [firstAdvances, firstDeclines] = advanceDecline[0];
    let fast = firstAdvances - firstDeclines;
    let slow = fast;
    const fastWeight = 2 / (breadthFast + 1);
    const slowWeight = 2 / (breadthSlow + 1);
    const mcclellanRows = advanceDecline.map(([advances, declines]) => {
      const breadthNet = advances - declines;
      fast += fastWeight * (breadthNet - fast);
      slow += slowWeight * (breadthNet - slow);
      return { breadthNet, mcclellanOscillator: fast - slow };
    });
    return { ...parameters, mcclellanRows };
  }

  const waveletObservations = { ...sampleInput, value: '0\n1\n2\n4\n3\n2\n1\n0\n1\n4\n8\n4\n1\n0\n-1\n0' };
  const spectrumObservations = { ...sampleInput, value: '2\n3\n2\n1\n2\n3\n2\n1\n2\n3\n2\n1\n2\n3\n2\n1' };
  const spectrumBin = { id: 'spectrumBin', value: 4, min: 0, max: 32 };
  const spectrumInterval = { id: 'spectrumInterval', type: 'number', value: 1, min: 0.000001 };
  const spectrumChart = {
    horizontal: 'spectrumBin', discrete: true,
    outputNumberOptions: { maximumSignificantDigits: 8 }
  };

  const models = new Map([
    ['constrained-quadratic', {
      fields: [
        { id: 'constraintX', type: 'number', value: 2 },
        { id: 'constraintCenter', type: 'number', value: 4 },
        { id: 'constraintUpper', type: 'number', value: 2 },
        { id: 'constraintEquality', type: 'select', value: 'constraintIgnoreEquality',
          choices: ['constraintIgnoreEquality', 'constraintUseEquality'] },
        { id: 'constraintFixed', type: 'number', value: 1 },
        { id: 'constraintInequalityMultiplier', type: 'number', value: 2, min: 0 },
        { id: 'constraintEqualityMultiplier', type: 'number', value: 0 }
      ],
      horizontal: 'constraintX',
      domain({ constraintX, constraintCenter, constraintUpper, constraintFixed }) {
        const points = [constraintX, constraintCenter, constraintUpper, constraintFixed];
        return [Math.min(...points) - 2, Math.max(...points) + 2, 128];
      },
      breakpoints: ({ constraintCenter, constraintUpper, constraintFixed }) => [constraintCenter, constraintUpper, constraintFixed],
      outputs: ['constraintObjective', 'constraintLagrangian'],
      readouts: ['constraintInequality', 'constraintEqualityResidual', 'constraintOptimalX', 'constraintOptimalObjective'],
      calculate: constrainedQuadratic, outputNumberOptions: { maximumSignificantDigits: 8 }
    }],
    ['normal-sample-likelihood', {
      fields: [
        { ...sampleInput, value: '-1.5\n-0.4\n0.1\n0.6\n1.2' },
        { id: 'distributionCenter', type: 'number', value: 0 },
        { id: 'distributionSpread', type: 'number', value: 1, min: 0.000001 }
      ],
      horizontal: 'distributionCenter',
      domain({ normalLikelihoodSample, distributionCenter, distributionSpread }) {
        const mean = normalLikelihoodSample?.mean ?? 0;
        const width = 4 * distributionSpread;
        return [Math.min(mean - width, distributionCenter), Math.max(mean + width, distributionCenter), 128];
      },
      breakpoints: ({ normalLikelihoodSample }) => [normalLikelihoodSample?.mean],
      outputs: ['fitNormalLogLikelihood'], readouts: ['fitNormalLikelihood', 'fitNormalMleMean', 'fitNormalMleDeviation'],
      prepareParameters: prepareNormalLikelihood, calculate: normalLikelihood,
      outputNumberOptions: { maximumSignificantDigits: 8 }
    }],
    ['vector-moving-average-sample', {
      fields: [
        { id: 'vectorMaInputs', type: 'matrix', value: '2 1\n1 -2\n-3 2\n1 3\n-1 2\n2 -1' },
        { id: 'vectorMaCoefficients', type: 'matrix', value: '1 0 0 1\n0.3 0.1 -0.1 0.4' },
        { id: 'vectorMaIntercept', type: 'series', value: '0\n0' },
        { id: 'observationNumber', value: 4, min: 1, max: 64 }
      ],
      horizontal: 'observationNumber', discrete: true,
      domain: ({ vectorMaOutput, vectorMaCoefficients }) => vectorMaOutput
        ? [vectorMaCoefficients.length, vectorMaCoefficients.length + vectorMaOutput.length - 1] : [1, 1],
      outputs: ['vectorMaFirst', 'vectorMaSecond'],
      prepareParameters: prepareVectorMovingAverage,
      calculate({ vectorMaOutput, vectorMaCoefficients, observationNumber }) {
        const result = vectorMaOutput?.[observationNumber - vectorMaCoefficients.length];
        return result ? { vectorMaFirst: result[0], vectorMaSecond: result[1] } : {};
      },
      outputNumberOptions: { maximumSignificantDigits: 8 }
    }],
    ['scalar-lstm-cell', {
      fields: [
        { ...sampleInput, value: '0.2\n0.5\n1\n-0.4\n0.5\n-1\n-0.7\n0.3' },
        { id: 'lstmWeights', type: 'matrix', value: '-0.3 0.2 0.8\n0.4 -0.1 0.2\n0.9 0.8 0\n0.2 0.3 0.5' },
        { id: 'lstmInitialCell', type: 'number', value: 0 },
        { id: 'lstmInitialHidden', type: 'number', value: 0 },
        { id: 'observationNumber', value: 3, min: 1, max: 64 }
      ],
      horizontal: 'observationNumber', discrete: true,
      domain: ({ lstmStates }) => [1, lstmStates?.length ?? 1],
      outputs: ['lstmCell', 'lstmHidden'],
      readouts: ['lstmForgetGate', 'lstmInputGate', 'lstmCandidate', 'lstmOutputGate'],
      prepareParameters: prepareLstm,
      calculate: ({ lstmStates, observationNumber }) => lstmStates?.[Math.min(observationNumber, lstmStates.length) - 1] ?? {},
      outputNumberOptions: { maximumSignificantDigits: 8 },
      note: 'scalar-lstm-cell-note'
    }],
    ['continuous-interval-probability', {
      fields: [
        { id: 'intervalFamily', type: 'select', value: 'intervalNormal', choices: Object.keys(intervalFamilies) },
        { id: 'intervalLocation', type: 'number', value: 0 },
        { id: 'intervalScale', type: 'number', value: 1, min: 0.000001 },
        { id: 'intervalLower', type: 'number', value: -1 },
        { id: 'intervalUpper', type: 'number', value: 1 },
        distributionValue
      ],
      horizontal: 'distributionValue',
      domain({ intervalLocation, intervalScale, intervalLower, intervalUpper, distributionValue }) {
        const width = intervalScale * 5;
        const points = [intervalLower, intervalUpper, distributionValue];
        return [Math.min(intervalLocation - width, ...points), Math.max(intervalLocation + width, ...points), 128];
      },
      breakpoints: ({ intervalLocation, intervalLower, intervalUpper }) => [intervalLocation, intervalLower, intervalUpper],
      outputs: ['probabilityDensity', 'cumulativeProbability'],
      separateOutputs: ['cumulativeProbability'], readouts: ['intervalProbability'],
      calculate: continuousInterval, outputNumberOptions: { maximumSignificantDigits: 8 }
    }],
    ['student-t-density', {
      ...continuousDistribution,
      fields: [
        { id: 'studentDegrees', type: 'number', value: 5, min: 0.01, max: 500 },
        distributionValue
      ],
      domain: ({ distributionValue }) => [Math.min(-8, distributionValue), Math.max(8, distributionValue), 160],
      breakpoints: () => [0],
      prepareParameters(parameters) {
        const shape = parameters.studentDegrees / 2;
        const scale = Math.exp(logGamma(shape + 0.5) - logGamma(shape)) / Math.sqrt(Math.PI);
        return { ...parameters, studentScale: scale };
      },
      calculate({ studentDegrees, studentScale, distributionValue }) {
        const tail = studentUpperTail(Math.abs(distributionValue), studentDegrees, studentScale);
        return {
          probabilityDensity: studentScale / Math.sqrt(studentDegrees) *
            Math.exp(-0.5 * (studentDegrees + 1) * Math.log1p(distributionValue ** 2 / studentDegrees)),
          cumulativeProbability: distributionValue < 0 ? tail : 1 - tail
        };
      }
    }],
    ['gaussian-kernel-density', {
      ...continuousDistribution,
      fields: [
        { ...sampleInput, value: '-2\n-1.2\n-0.8\n0.2\n0.7\n1.2\n2.3' },
        { id: 'kernelBandwidth', type: 'number', value: 0.45, min: 0.000001 },
        distributionValue
      ],
      domain({ sampleObservations, kernelBandwidth, distributionValue }) {
        if (!validSample(sampleObservations)) return [-4, 4, 160];

        const margin = 4 * kernelBandwidth;
        return [Math.min(Math.min(...sampleObservations) - margin, distributionValue),
          Math.max(Math.max(...sampleObservations) + margin, distributionValue), 200];
      },
      breakpoints: ({ sampleObservations }) => validSample(sampleObservations) ? sampleObservations : [],
      calculate({ sampleObservations, kernelBandwidth, distributionValue }) {
        if (!validSample(sampleObservations) || !(kernelBandwidth > 0)) return {};

        let density = 0;
        let cumulative = 0;
        for (const value of sampleObservations) {
          const z = (distributionValue - value) / kernelBandwidth;
          density += normalDensity(z);
          cumulative += normalCdf(z);
        }
        return { probabilityDensity: density / sampleObservations.length / kernelBandwidth,
          cumulativeProbability: cumulative / sampleObservations.length };
      }
    }],
    ['sample-trimmed-mean', {
      fields: [
        { ...sampleInput, value: '-0.02\n-0.01\n0\n0.01\n0.05\n0.15\n-0.20\n0.25\n0.30\n-0.03' },
        { id: 'trimShare', type: 'number', value: 20, min: 0, max: 49.999 }
      ],
      horizontal: 'trimShare', domain: () => [0, 49.999, 200],
      outputs: ['trimmedMeanValue', 'summaryMean'], readouts: ['trimmedPerEnd', 'trimmedRemaining'],
      prepareParameters(parameters) {
        const { sampleObservations } = parameters;
        return validSample(sampleObservations) ? {
          ...parameters, trimmedSorted: sampleObservations.slice().sort((a, b) => a - b),
          summaryMean: window.AlgopediaCharts.sampleMoments(sampleObservations).mean
        } : parameters;
      },
      calculate({ trimmedSorted, trimShare, summaryMean }) {
        if (!trimmedSorted || !(trimShare >= 0 && trimShare < 50)) return {};

        const count = trimmedSorted.length;
        const trimmedPerEnd = Math.floor(trimShare * count / 100);
        const values = trimmedSorted.slice(trimmedPerEnd, count - trimmedPerEnd);
        const trimmedMeanValue = window.AlgopediaCharts.sampleMoments(values).mean;
        return { trimmedMeanValue, summaryMean, trimmedPerEnd, trimmedRemaining: values.length };
      },
      outputNumberOptions: { maximumSignificantDigits: 8 }
    }],
    ['smoothing-spline-sample', {
      fields: [
        { id: 'interpolationNodes', type: 'matrix', value: '0 1\n0.8 3\n1.8 1.6\n3 4\n4 3.2\n5 4.5\n7 4' },
        { id: 'interpolationX', type: 'number', value: 1.8 },
        { id: 'smoothingSplinePenalty', type: 'number', value: 0.2, min: 0 }
      ],
      horizontal: 'interpolationX',
      domain: ({ smoothingSpline }) => smoothingSpline
        ? [smoothingSpline.nodes[0][0], smoothingSpline.nodes.at(-1)[0], 160] : [0, 1, 1],
      breakpoints: ({ smoothingSpline }) => smoothingSpline?.nodes.map(([x]) => x) ?? [],
      outputs: ['smoothingSplineValue', 'smoothingSplineObserved'],
      pointOutputs: ['smoothingSplineObserved'],
      readouts: ['smoothingSplineResidual', 'smoothingSplineRoughness', 'smoothingSplineObjective'],
      calculate: evaluateSmoothingSpline, prepareParameters: prepareSmoothingSpline,
      outputNumberOptions: { maximumSignificantDigits: 8 }
    }],
    ['discounted-payback', {
      fields: [
        { id: 'paybackInitialCost', type: 'number', value: 10000, min: 0 },
        { id: 'valuationCashFlows', type: 'series', value: '4000\n3000\n2000\n2000' },
        { id: 'discountRate', type: 'number', value: 10, min: -99 },
        { id: 'paybackPeriod', value: 4, min: 0, max: 64 }
      ],
      horizontal: 'paybackPeriod', domain: ({ paybackBalances }) => [0, (paybackBalances?.length ?? 1) - 1],
      outputs: ['paybackNetBalance'], readouts: ['paybackFullPeriod', 'paybackInterpolated'],
      prepareParameters: prepareDiscountedPayback,
      calculate({ paybackBalances, paybackFullPeriod, paybackInterpolated, paybackPeriod }) {
        return { paybackNetBalance: paybackBalances?.[paybackPeriod], paybackFullPeriod, paybackInterpolated };
      },
      outputNumberOptions: { maximumSignificantDigits: 8 }
    }],
    ['currency-pip-value', {
      fields: [
        { id: 'pipBaseUnits', type: 'number', value: 100000, min: 0 },
        { id: 'pipIncrement', type: 'number', value: 0.0001, min: 0 },
        { id: 'pipCurrencyRate', type: 'number', value: 0.85, min: 0.00000001 }
      ],
      horizontal: 'pipBaseUnits',
      domain: ({ pipBaseUnits }) => [0, Math.max(100000, pipBaseUnits * 1.2), 120],
      outputs: ['pipAccountValue'],
      readouts: ['pipQuoteValue'],
      calculate({ pipBaseUnits, pipIncrement, pipCurrencyRate }) {
        const pipQuoteValue = pipBaseUnits * pipIncrement;
        return { pipQuoteValue, pipAccountValue: pipCurrencyRate > 0 ? pipQuoteValue / pipCurrencyRate : undefined };
      },
      outputNumberOptions: { maximumSignificantDigits: 8 }
    }],
    ['bernoulli-frequency-convergence', {
      fields: [
        { id: 'trialProbability', value: 35, min: 0, max: 100, step: 0.1 },
        { id: 'frequencyTolerance', value: 8, min: 0.1, max: 50, step: 0.1 },
        { id: 'trialCount', value: 50, min: 1, max: maximumEventCount },
        { id: 'pathSeed', type: 'number', value: 42, min: 1, max: 2147483647, step: 1 }
      ],
      horizontal: 'trialCount', domain: () => [1, maximumEventCount],
      outputs: ['frequencyEstimate', 'frequencyWithinBand', 'frequencyLowerBound', 'trialProbability'],
      separateOutputs: ['frequencyWithinBand', 'frequencyLowerBound'],
      prepareParameters: prepareBernoulliFrequency,
      calculate: ({ trialCount, trialProbability, frequencyHistory }) =>
        frequencyHistory ? { ...frequencyHistory[trialCount - 1], trialProbability } : {},
      outputNumberOptions: { maximumSignificantDigits: 7 }
    }],
    ['fisher-discriminant-sample', {
      fields: [
        { id: 'fisherObservations', type: 'matrix', value: '1 1 1\n2 0.8 1\n2.5 1.8 1\n3.1 1.3 1\n3 2 2\n4 3.4 2\n5 1.9 2\n5.4 3.2 2' },
        { id: 'fisherDiagonalPenalty', type: 'number', value: 0, min: 0 },
        { id: 'observationNumber', value: 1, min: 1, max: 64 }
      ],
      horizontal: 'observationNumber', discrete: true,
      domain: ({ fisherFit }) => [1, fisherFit?.projections.length ?? 1],
      outputs: ['fisherScore', 'fisherFirstScore', 'fisherSecondScore'],
      prepareParameters: prepareFisherDiscriminant,
      calculate({ fisherFit, observationNumber }) {
        if (!fisherFit) return {};

        const [fisherFirstScore, fisherSecondScore] = fisherFit.classProjections;
        return { fisherScore: fisherFit.projections[observationNumber - 1], fisherFirstScore, fisherSecondScore };
      },
      readouts: {
        ...Object.fromEntries(Object.entries({
          fisherClassMeans: 'means', fisherWithinScatter: 'within', fisherBetweenScatter: 'between'
        }).map(([id, property]) =>
          [id, ({ parameters, numbers }) => {
            const rows = parameters.fisherFit?.[property];
            return rows?.map(row => '[' + row.map(numbers.format).join(', ') + ']').join(' · ') ?? '—';
          }])),
        fisherDirection: ({ parameters, numbers }) =>
          parameters.fisherFit?.direction.map(numbers.format).join(' · ') ?? '—',
        fisherCriterion: ({ parameters, numbers }) =>
          parameters.fisherFit ? numbers.format(parameters.fisherFit.criterion) : '—'
      },
      outputNumberOptions: { maximumSignificantDigits: 7 }
    }],
    ['partial-regression-fit', {
      fields: [
        { id: 'partialRegressionRows', type: 'matrix', value: '20 2 1 1 4\n28 3 2 3 5\n33 4 3 3 3\n31 3.5 3 2 4\n40 5 4 5 2\n42 5.4 2 5 1\n48 6 5 3 4\n55 8 5 6 3' },
        { id: 'observationNumber', value: 2, min: 1, max: 64 }
      ],
      horizontal: 'observationNumber',
      domain: ({ partialFit }) => [1, partialFit?.responseResiduals.length ?? 1],
      outputs: ['partialResponseResidual', 'partialFittedResidual'], readouts: ['partialPredictorResidual', 'partialSlope', 'partialFullSlope'],
      prepareParameters: preparePartialRegression,
      calculate({ partialFit, observationNumber }) {
        if (!partialFit) return {};

        const { responseResiduals, predictorResiduals, partialSlope, partialFullSlope } = partialFit;
        const index = observationNumber - 1;
        return { partialResponseResidual: responseResiduals[index], partialFittedResidual: partialSlope * predictorResiduals[index],
          partialPredictorResidual: predictorResiduals[index], partialSlope, partialFullSlope };
      },
      outputNumberOptions: { maximumSignificantDigits: 8 }
    }],
    ['predictor-variance-inflation', {
      fields: [
        { id: 'vifPredictors', type: 'matrix', value: '2 1.5 5\n3 2 3\n3.5 3 4\n4 3.5 2\n5 4.8 1\n6 5.2 4\n7 6 2' },
        { id: 'vifVariable', value: 1, min: 1, max: 8 }
      ],
      horizontal: 'vifVariable', discrete: true,
      domain: ({ vifFits }) => [1, vifFits?.length ?? 1],
      outputs: ['vifValue'], readouts: ['vifDetermination'],
      prepareParameters: preparePredictorInflation,
      calculate: ({ vifFits, vifVariable }) => vifFits?.[vifVariable - 1] ?? {},
      outputNumberOptions: { maximumSignificantDigits: 8 }
    }],
    ['two-good-exchange', {
      fields: [
        { id: 'exchangeEndowments', type: 'matrix', value: '8 2 0.65\n2 8 0.35\n3 3 0.5' },
        { id: 'exchangeRelativePrice', type: 'number', value: 1.2, min: 0.000001 },
        { id: 'exchangeAgent', value: 1, min: 1, max: 32 }
      ],
      horizontal: 'exchangeRelativePrice',
      domain({ exchangeRelativePrice, exchangeEquilibrium = 1 }) {
        return [Math.min(exchangeRelativePrice, exchangeEquilibrium / 3),
          Math.max(exchangeRelativePrice, exchangeEquilibrium * 3), 160];
      },
      breakpoints: ({ exchangeEquilibrium }) => [exchangeEquilibrium],
      outputs: ['exchangeFirstExcess', 'exchangeSecondExcess'],
      readouts: ['exchangeEquilibrium', 'exchangeMarketValue', 'exchangeIncome',
        'exchangeDemandFirst', 'exchangeDemandSecond', 'exchangeUtility'],
      calculate: exchangeMarket, prepareParameters: prepareExchangeMarket,
      outputNumberOptions: { maximumSignificantDigits: 8 }
    }],
    ['clayton-tail-probabilities', copulaTailModel(false)],
    ['gumbel-tail-probabilities', copulaTailModel(true)],
    ['sample-spectral-risk', {
      fields: [
        { id: 'spectralLosses', type: 'series', value: '-4\n-2\n-1\n0\n0.1\n0.5\n3\n8\n15' },
        { id: 'spectralRiskAversion', type: 'number', value: 2, min: 0, max: 100 },
        { id: 'spectralPercentile', type: 'number', value: 95, min: 0, max: 100 }
      ],
      horizontal: 'spectralPercentile',
      domain: () => [0, 100, 160],
      breakpoints: ({ orderedLosses }) => orderedLosses?.map((_, index) => 100 * (index + 1) / orderedLosses.length) ?? [],
      outputs: ['spectralLossQuantile', 'spectralWeightDensity'],
      separateOutputs: ['spectralWeightDensity'], readouts: ['spectralRiskValue', 'spectralMeanLoss'],
      prepareParameters: prepareSpectralRisk,
      calculate({ orderedLosses, spectralPercentile, spectralRiskValue, spectralMeanLoss, spectralRiskAversion }) {
        if (!orderedLosses) return {};

        const p = spectralPercentile / 100;
        const index = Math.max(0, Math.ceil(p * orderedLosses.length) - 1);
        return {
          spectralLossQuantile: orderedLosses[index], spectralRiskValue, spectralMeanLoss,
          spectralWeightDensity: (1 + spectralRiskAversion) * p ** spectralRiskAversion
        };
      },
      outputNumberOptions: { maximumSignificantDigits: 8 }
    }],
    ['constant-hazard-bond', {
      fields: [
        spotCurveFields[1],
        { id: 'creditHazardRate', type: 'number', value: 3, min: 0, max: 200 },
        { id: 'creditRiskFreeRate', type: 'number', value: 4, min: -50, max: 100 },
        { id: 'creditRecovery', type: 'number', value: 400, min: 0 },
        { id: 'creditYears', type: 'number', value: 1, min: 0, max: 100 }
      ],
      horizontal: 'creditHazardRate',
      domain: ({ creditHazardRate }) => [0, Math.max(15, creditHazardRate * 1.5), 160],
      outputs: ['creditBondPrice', 'creditDefaultProbability'],
      separateOutputs: ['creditDefaultProbability'],
      readouts: ['creditSurvivalPayments', 'creditRecoveryValue', 'creditLocalApproximation'],
      calculate: constantHazardBond
    }],
    ['high-low-breadth', {
      fields: [
        { id: 'breadthExtremes', type: 'matrix',
          value: '24 73\n27 65\n39 57\n32 51\n43 53\n41 41\n56 27\n61 35\n76 28\n60 39\n73 32\n88 23\n104 27\n98 23\n84 34\n75 37\n69 48\n62 54' },
        { id: 'breadthWindow', value: 10, min: 1, max: 64 },
        { id: 'breadthSession', value: 18, min: 1, max: 64 }
      ],
      horizontal: 'breadthSession', discrete: true,
      domain: ({ breadthValues }) => [1, breadthValues?.length ?? 1],
      outputs: ['breadthHighRatio', 'breadthHighLowIndex'],
      prepareParameters: prepareHighLowIndex,
      calculate: ({ breadthValues, breadthSession }) => breadthValues?.[breadthSession - 1] ?? {}
    }],
    ['partial-least-squares', {
      fields: [
        { id: 'plsObservations', type: 'matrix', value: '1 3 1 3\n2 2 3 4\n3 4 2 3\n4 3 4 6\n5 5 7 8\n6 6 5 7\n7 6 8 8' },
        { id: 'plsComponents', value: 2, min: 1, max: 16 },
        { id: 'plsRow', value: 7, min: 1, max: 64 }
      ],
      horizontal: 'plsRow', discrete: true,
      domain: ({ plsValues }) => [1, plsValues?.length ?? 1],
      outputs: ['plsObserved', 'plsFitted'], readouts: ['plsResidual', 'plsRmse', 'plsUsedComponents'],
      prepareParameters: preparePartialLeastSquares,
      calculate({ plsValues, plsRow, plsRmse, plsUsedComponents }) {
        return { ...plsValues?.[plsRow - 1], plsRmse, plsUsedComponents };
      },
      outputNumberOptions: { maximumSignificantDigits: 8 }
    }],
    ['qualified-mortgage-interest', {
      fields: [
        { id: 'mortgageInterestPaid', type: 'number', value: 30000, min: 0 },
        { id: 'mortgageQualifiedLimit', type: 'number', value: 750000, min: 0 },
        { id: 'mortgageAverageBalance', type: 'number', value: 800000, min: 0.01 }
      ],
      horizontal: 'mortgageAverageBalance',
      domain: ({ mortgageQualifiedLimit, mortgageAverageBalance }) =>
        [0.01, 1.5 * Math.max(1, mortgageAverageBalance, mortgageQualifiedLimit), 160],
      breakpoints: ({ mortgageQualifiedLimit }) => [mortgageQualifiedLimit],
      outputs: ['mortgageDeductibleInterest'], readouts: ['mortgageDeductibleShare'],
      calculate({ mortgageInterestPaid, mortgageQualifiedLimit, mortgageAverageBalance }) {
        if (!(mortgageInterestPaid >= 0 && mortgageQualifiedLimit >= 0 && mortgageAverageBalance > 0)) return {};

        const ratio = Math.min(1, mortgageQualifiedLimit / mortgageAverageBalance);
        const share = Math.round(1000 * ratio) / 1000;
        return { mortgageDeductibleInterest: mortgageInterestPaid * share, mortgageDeductibleShare: 100 * share };
      }
    }],
    ['long-position-margin', {
      fields: [
        { id: 'marginPositionValue', type: 'number', value: 70000, min: 0.01 },
        { id: 'marginDebit', type: 'number', value: 50000, min: 0 },
        { id: 'marginMaintenance', type: 'number', value: 35, min: 0, max: 100 }
      ],
      horizontal: 'marginPositionValue',
      domain: ({ marginPositionValue, marginDebit }) => [0.01, 1.5 * Math.max(1, marginPositionValue, marginDebit), 160],
      breakpoints: ({ marginMaintenance, marginDebit }) => [marginDebit / (1 - marginMaintenance / 100)],
      outputs: ['marginEquity', 'marginRequiredEquity', 'marginRepayment'],
      readouts: ['marginEquityPercent'],
      calculate({ marginPositionValue, marginDebit, marginMaintenance }) {
        if (!(marginPositionValue > 0 && marginDebit >= 0 && marginMaintenance >= 0 && marginMaintenance <= 100)) return {};

        const marginEquity = marginPositionValue - marginDebit;
        const marginRequiredEquity = marginPositionValue * marginMaintenance / 100;
        return { marginEquity, marginRequiredEquity, marginRepayment: Math.max(0, marginRequiredEquity - marginEquity),
          marginEquityPercent: 100 * marginEquity / marginPositionValue };
      }
    }],
    ['incentive-contract', {
      fields: [
        { id: 'incentiveProductivity', type: 'number', value: 8, min: 0 },
        { id: 'incentiveCost', type: 'number', value: 1, min: 0.000001 },
        { id: 'incentiveFixedPayment', type: 'number', value: 3 },
        { id: 'incentiveOutsideUtility', type: 'number', value: 4 },
        { id: 'incentiveShare', type: 'number', value: 40, min: 0, max: 100 }
      ],
      horizontal: 'incentiveShare', domain: () => [0, 100],
      outputs: ['incentiveAgentUtility', 'incentivePrincipalProfit'],
      readouts: ['incentiveEffort', 'incentivePay', 'incentiveParticipationMargin'],
      calculate({ incentiveProductivity, incentiveCost, incentiveFixedPayment, incentiveOutsideUtility, incentiveShare }) {
        if (!(incentiveProductivity >= 0 && incentiveCost > 0 && incentiveShare >= 0 && incentiveShare <= 100)) return {};

        const share = incentiveShare / 100;
        const incentiveEffort = share * incentiveProductivity / incentiveCost;
        const revenue = incentiveProductivity * incentiveEffort;
        const incentivePay = incentiveFixedPayment + share * revenue;
        const incentiveAgentUtility = incentivePay - incentiveCost * incentiveEffort ** 2 / 2;
        return { incentiveAgentUtility, incentivePrincipalProfit: revenue - incentivePay, incentiveEffort, incentivePay,
          incentiveParticipationMargin: incentiveAgentUtility - incentiveOutsideUtility };
      }
    }],
    ['diminishing-marginal-product', {
      fields: [laborField, capitalField, productivityField, capitalShareField, laborShareField],
      horizontal: 'productionLabor',
      domain: ({ productionLabor }) => [0.1, Math.max(40, 1.5 * productionLabor), 140],
      outputs: ['productionLaborMarginal', 'productionLaborCurvature'],
      readouts: ['productionOutput'],
      calculate(parameters) {
        const { productionOutput, productionLaborMarginal } = cobbDouglasProduction(parameters);
        return { productionOutput, productionLaborMarginal, productionLaborCurvature:
          (parameters.productionLaborShare - 1) * productionLaborMarginal / parameters.productionLabor };
      }
    }],
    ['levy-characteristic-function', {
      fields: [
        { id: 'levyJumpMeasure', type: 'matrix', value: '-0.5 2\n0.2 4\n1.1 0.15' },
        { id: 'levyDrift', type: 'number', value: 0.1 },
        { id: 'levyDiffusion', type: 'number', value: 0.25, min: 0 },
        { id: 'levyTime', type: 'number', value: 1, min: 0 },
        { id: 'levyFrequency', type: 'number', value: 2 }
      ],
      horizontal: 'levyFrequency',
      domain: ({ levyFrequency }) => [Math.min(-10, levyFrequency), Math.max(10, levyFrequency), 200],
      outputs: ['levyCharacteristicReal', 'levyCharacteristicImaginary', 'levyCharacteristicModulus'],
      calculate({ levyJumpMeasure, levyDrift, levyDiffusion, levyTime, levyFrequency }) {
        if (levyJumpMeasure.length > 32 || !(levyDiffusion >= 0 && levyTime >= 0) ||
            !levyJumpMeasure.every(row => vectorMatches(row, 2) && row[1] >= 0)) return {};

        let real = -0.5 * (levyDiffusion * levyFrequency) ** 2;
        let imaginary = levyDrift * levyFrequency;
        for (const [jump, intensity] of levyJumpMeasure) {
          const angle = levyFrequency * jump;
          real -= 2 * intensity * Math.sin(angle / 2) ** 2;
          imaginary += intensity * (Math.sin(angle) - (Math.abs(jump) < 1 ? angle : 0));
        }
        const phase = levyTime * imaginary;
        const levyCharacteristicModulus = Math.exp(levyTime * real);
        return { levyCharacteristicModulus, levyCharacteristicReal: levyCharacteristicModulus * Math.cos(phase),
          levyCharacteristicImaginary: levyCharacteristicModulus * Math.sin(phase) };
      },
      outputNumberOptions: { maximumSignificantDigits: 8 }
    }],
    ['qubit-measurement', {
      fields: [
        { id: 'qubitPolarAngle', type: 'number', value: 90, min: 0, max: 180 },
        { id: 'qubitPhase', type: 'number', value: 30, min: -180, max: 180 }
      ],
      horizontal: 'qubitPolarAngle', domain: () => [0, 180, 180],
      outputs: ['qubitZero', 'qubitOne', 'qubitPlus'],
      calculate({ qubitPolarAngle, qubitPhase }) {
        const theta = qubitPolarAngle * Math.PI / 180;
        const phase = qubitPhase * Math.PI / 180;
        return {
          qubitZero: 100 * Math.cos(theta / 2) ** 2,
          qubitOne: 100 * Math.sin(theta / 2) ** 2,
          qubitPlus: 50 * (1 + Math.sin(theta) * Math.cos(phase))
        };
      }
    }],
    ['linear-shrinkage', {
      fields: [
        { id: 'shrinkageEntries', type: 'matrix', value: '-3 3\n2 3\n4 3\n6 3\n9 3' },
        { id: 'shrinkageEntry', value: 1, min: 1, max: 64 },
        { id: 'shrinkageWeight', type: 'number', value: 30, min: 0, max: 100 }
      ],
      horizontal: 'shrinkageWeight', domain: () => [0, 100],
      outputs: ['shrinkageValue', 'shrinkageOriginal', 'shrinkageTarget'],
      calculate({ shrinkageEntries, shrinkageEntry, shrinkageWeight }) {
        const row = shrinkageEntries[shrinkageEntry - 1];
        if (!row || !vectorMatches(row, 2) || !(shrinkageWeight >= 0 && shrinkageWeight <= 100)) return {};

        const [shrinkageOriginal, shrinkageTarget] = row;
        const weight = shrinkageWeight / 100;
        return { shrinkageOriginal, shrinkageTarget, shrinkageValue: (1 - weight) * shrinkageOriginal + weight * shrinkageTarget };
      }
    }],
    ['scenario-return-moments', {
      fields: [
        { id: 'scenarioReturns', type: 'matrix', value: '-18 -12 0.15\n-4 5 0.2\n5 8 0.3\n14 11 0.25\n32 19 0.1' },
        { id: 'firstWeight', value: 40, min: 0, max: 100 }
      ],
      horizontal: 'firstWeight', domain: () => [0, 100],
      outputs: ['scenarioPortfolioMean', 'scenarioPortfolioVariance'],
      separateOutputs: ['scenarioPortfolioVariance'],
      readouts: ['scenarioFirstVariance', 'scenarioSecondVariance', 'scenarioCovariance'],
      calculate({ scenarioMeans, scenarioMoments, firstWeight }) {
        if (!scenarioMoments || !(firstWeight >= 0 && firstWeight <= 100)) return {};

        const [scenarioFirstVariance, scenarioCovariance, scenarioSecondVariance] = scenarioMoments;
        const share = firstWeight / 100;
        const remainder = 1 - share;
        return {
          scenarioFirstVariance, scenarioSecondVariance, scenarioCovariance,
          scenarioPortfolioMean: share * scenarioMeans[0] + remainder * scenarioMeans[1],
          scenarioPortfolioVariance: Math.max(0,
            share ** 2 * scenarioFirstVariance + 2 * share * remainder * scenarioCovariance + remainder ** 2 * scenarioSecondVariance)
        };
      },
      prepareParameters: prepareScenarioReturns,
      outputNumberOptions: { maximumSignificantDigits: 8 }
    }],
    ['nig-density', {
      fields: [...nigFields, { id: 'distributionValue', type: 'number', value: 0 }],
      horizontal: 'distributionValue',
      domain({ distributionCenter, distributionValue, nigMean, nigVariance }) {
        const center = nigMean ?? distributionCenter;
        const radius = 4 * Math.sqrt(nigVariance ?? 1);
        return [Math.min(distributionValue, center - radius), Math.max(distributionValue, center + radius), 200];
      },
      breakpoints: ({ distributionCenter, nigScale }) =>
        [0, -2, -1, -0.5, 0.5, 1, 2].map(offset => distributionCenter + offset * nigScale),
      outputs: ['probabilityDensity'],
      readouts: ['nigMean', 'nigVariance', 'nigSkewness', 'nigExcessKurtosis'],
      calculate: nigDensity, prepareParameters: prepareNig,
      outputNumberOptions: { maximumSignificantDigits: 8 }
    }],
    ['nig-characteristic', {
      fields: [...nigFields, { id: 'levyFrequency', type: 'number', value: 2 }],
      horizontal: 'levyFrequency',
      domain: ({ levyFrequency }) => [Math.min(-10, levyFrequency), Math.max(10, levyFrequency), 200],
      outputs: ['levyCharacteristicReal', 'levyCharacteristicImaginary', 'levyCharacteristicModulus'],
      prepareParameters: prepareNig,
      calculate({ nigTail, nigAsymmetry, nigScale, distributionCenter, levyFrequency }) {
        if (!nigTail) return {};

        const real = nigTail ** 2 + levyFrequency ** 2;
        const imag = -2 * nigAsymmetry * levyFrequency;
        const realRoot = Math.sqrt((real + Math.hypot(real, imag)) / 2);
        const imaginaryRoot = imag / (2 * realRoot);
        const phase = distributionCenter * levyFrequency - nigScale * imaginaryRoot;
        const levyCharacteristicModulus = Math.exp(nigScale * (nigTail - realRoot));
        return { levyCharacteristicModulus, levyCharacteristicReal: levyCharacteristicModulus * Math.cos(phase),
          levyCharacteristicImaginary: levyCharacteristicModulus * Math.sin(phase) };
      },
      outputNumberOptions: { maximumSignificantDigits: 8 }
    }],
    ['multiserver-queue', {
      fields: [queueArrival, queueService, { id: 'queueServers', value: 3, min: 1, max: 32 }],
      horizontal: 'queueArrivalRate',
      domain({ queueArrivalRate, queueServiceRate, queueServers }) {
        const capacity = queueServers * queueServiceRate;
        return [0, Math.max(0.95 * capacity, queueArrivalRate < capacity ? queueArrivalRate : 0), 180];
      },
      outputs: ['queueMeanCount', 'queueSystemTime'], separateOutputs: ['queueSystemTime'],
      readouts: ['queueIdleProbability', 'queueWaitProbability', 'queueWaitingTime'],
      calculate: multiserverQueue
    }],
    ['general-service-queue', {
      fields: [queueArrival, { ...queueService, value: 12 }, { id: 'queueServiceVariance', type: 'number', value: 0.012, min: 0 }],
      horizontal: 'queueArrivalRate',
      domain: ({ queueServiceRate, queueArrivalRate }) =>
        [0, Math.max(0.95 * queueServiceRate, queueArrivalRate < queueServiceRate ? queueArrivalRate : 0), 180],
      outputs: ['queueWaitingTime', 'queueSystemTime'],
      calculate({ queueArrivalRate, queueServiceRate, queueServiceVariance }) {
        if (!(queueServiceRate > 0 && queueArrivalRate >= 0 && queueArrivalRate < queueServiceRate && queueServiceVariance >= 0)) return {};

        const firstMoment = 1 / queueServiceRate;
        const secondMoment = queueServiceVariance + firstMoment ** 2;
        const queueWaitingTime = queueArrivalRate * secondMoment / (2 * (1 - queueArrivalRate * firstMoment));
        return { queueWaitingTime, queueSystemTime: queueWaitingTime + firstMoment };
      }
    }],
    ['limited-queue', {
      fields: [queueArrival, queueService, { id: 'queueCapacity', value: 8, min: 1, max: 64 }],
      horizontal: 'queueArrivalRate',
      domain: ({ queueServiceRate, queueArrivalRate }) => [0, Math.max(3 * queueServiceRate, 1.25 * queueArrivalRate), 160],
      outputs: ['queueBlocking', 'queueMeanCount'], separateOutputs: ['queueMeanCount'],
      readouts: ['queueIdleProbability'],
      calculate: limitedQueue
    }],
    ['arma-sample-path', {
      fields: [
        { id: 'armaAutoregressive', type: 'series', value: '0.55\n-0.2' },
        { id: 'armaMovingAverage', type: 'series', value: '0.4\n0.15' },
        { id: 'arPathShocks', type: 'series', value: '1\n-0.3\n0.8\n-0.7\n0.4\n0.3\n-0.2\n0.9' },
        { id: 'arPathInitial', type: 'number', value: 0 },
        { id: 'arPathIntercept', type: 'number', value: 0 },
        { id: 'arPathTime', value: 8, min: 0, max: 64 }
      ],
      horizontal: 'arPathTime', domain: ({ armaPath }) => [0, (armaPath?.length ?? 1) - 1],
      outputs: ['arPathValue'], readouts: ['armaInnovation'],
      prepareParameters: prepareArma,
      calculate({ armaPath, arPathShocks, arPathTime }) {
        return { arPathValue: armaPath?.[arPathTime], armaInnovation: arPathShocks[arPathTime - 1] };
      }
    }],
    ['cumulative-abnormal-returns', {
      fields: [
        { id: 'eventReturns', type: 'matrix', value: '0.1 0.3\n-0.5 -0.3\n0.7 0.2\n2.7 0.2\n1.1 -0.1\n-0.3 0.2\n0.4 0.3' },
        { id: 'eventDayOffset', value: 3, min: 0, max: 64 },
        { id: 'eventRelativeDay', value: 3, min: -64, max: 63 }
      ],
      horizontal: 'eventRelativeDay',
      domain: ({ eventPath, eventDayOffset }) => [-eventDayOffset, (eventPath?.length ?? 1) - 1 - eventDayOffset],
      outputs: ['eventAbnormalReturn', 'eventCumulativeReturn'],
      prepareParameters: prepareEventReturns,
      calculate: ({ eventPath, eventDayOffset, eventRelativeDay }) => eventPath?.[eventDayOffset + eventRelativeDay] ?? {}
    }],
    ['goal-seeking-iterations', {
      fields: [
        { id: 'goalMethod', type: 'select', value: 'goalNewton', choices: ['goalNewton', 'goalGradient'] },
        { id: 'goalTarget', type: 'number', value: 4, min: 0.000001 },
        { id: 'goalInitial', type: 'number', value: 3.5 },
        { id: 'goalLearningRate', type: 'number', value: 0.035, min: 0.000001 },
        { id: 'goalIteration', value: 8, min: 0, max: 40 }
      ],
      horizontal: 'goalIteration', domain: () => [0, 40],
      outputs: ['goalCurrentValue', 'goalResidual'], separateOutputs: ['goalResidual'],
      prepareParameters: prepareRootIterations,
      calculate: ({ goalPath, goalIteration }) => goalPath?.[goalIteration] ?? {},
      outputNumberOptions: { maximumSignificantDigits: 8 }
    }],
    ['prospect-value', {
      fields: [
        { id: 'prospectOutcome', type: 'number', value: 10 },
        { id: 'prospectReference', type: 'number', value: 0 },
        { id: 'prospectGainCurvature', type: 'number', value: 0.88, min: 0.05, max: 1 },
        { id: 'prospectLossCurvature', type: 'number', value: 0.88, min: 0.05, max: 1 },
        { id: 'prospectLossSensitivity', type: 'number', value: 2.25, min: 0 }
      ],
      horizontal: 'prospectOutcome',
      domain: ({ prospectReference, prospectOutcome }) =>
        [Math.min(prospectOutcome, prospectReference - 30), Math.max(prospectOutcome, prospectReference + 30), 160],
      breakpoints: ({ prospectReference }) => [prospectReference],
      outputs: ['prospectValue'],
      calculate({ prospectOutcome, prospectReference, prospectGainCurvature, prospectLossCurvature, prospectLossSensitivity }) {
        const difference = prospectOutcome - prospectReference;
        return { prospectValue: difference >= 0 ? difference ** prospectGainCurvature
          : -prospectLossSensitivity * Math.abs(difference) ** prospectLossCurvature };
      }
    }],
    ['bekk-covariance-step', {
      fields: [
        { id: 'bekkConstant', type: 'matrix', value: '0.2 0.03\n0 0.25' },
        { id: 'bekkShock', type: 'matrix', value: '0.28 0.08\n0.04 0.3' },
        { id: 'bekkPersistence', type: 'matrix', value: '0.88 0.01\n-0.04 0.9' },
        { id: 'bekkPreviousCovariance', type: 'matrix', value: '4 1.2\n1.2 3' },
        { id: 'bekkInnovation', type: 'series', value: '-1.8\n1.1' },
        { id: 'bekkScale', value: 1, min: 0, max: 4, step: 0.05 }
      ],
      horizontal: 'bekkScale', domain: () => [0, 4, 80],
      outputs: ['bekkFirstVariance', 'bekkSecondVariance', 'bekkCrossCovariance'],
      readouts: matrixReadouts(['bekkConditionalCovariance']),
      prepareParameters: prepareBekkCovariance,
      calculate({ bekkBase, bekkShockCovariance, bekkScale }) {
        if (!bekkBase) return {};

        const bekkConditionalCovariance = bekkBase.map((row, i) => row.map((value, j) =>
          value + bekkScale ** 2 * bekkShockCovariance[i][j]));
        return {
          bekkConditionalCovariance, bekkFirstVariance: bekkConditionalCovariance[0][0],
          bekkSecondVariance: bekkConditionalCovariance[1][1], bekkCrossCovariance: bekkConditionalCovariance[0][1]
        };
      },
      outputNumberOptions: { maximumSignificantDigits: 8 }
    }],
    ['linear-money-demand', {
      fields: [
        { id: 'liquidityOutput', type: 'number', value: 500, min: 0 },
        { id: 'liquidityIncomeSensitivity', type: 'number', value: 0.5, min: 0 },
        { id: 'liquidityRateSensitivity', type: 'number', value: 12, min: 0.000001 },
        { id: 'liquidityPrices', type: 'number', value: 1.2, min: 0.000001 },
        { id: 'liquidityNominalMoney', type: 'number', value: 180, min: 0.000001 },
        { id: 'liquidityInterest', type: 'number', value: 8 }
      ],
      horizontal: 'liquidityInterest',
      domain(parameters) {
        const equilibrium = moneyDemand(parameters).liquidityClearingRate ?? 0;
        return [Math.min(0, parameters.liquidityInterest, equilibrium), Math.max(15, parameters.liquidityInterest, equilibrium), 160];
      },
      breakpoints: parameters => [moneyDemand(parameters).liquidityClearingRate,
        parameters.liquidityIncomeSensitivity * parameters.liquidityOutput / parameters.liquidityRateSensitivity],
      outputs: ['liquidityMoneyDemand', 'liquidityMoneySupply'],
      readouts: ['liquidityRealDemand', 'liquidityClearingRate'],
      calculate: moneyDemand
    }],
    ['merton-consumption-portfolio', {
      fields: [
        { id: 'mertonInitialWealth', type: 'number', value: 100000, min: 0 },
        { id: 'mertonRiskFreeRate', type: 'number', value: 3, min: -10, max: 25 },
        { id: 'mertonRiskyReturn', type: 'number', value: 8, min: -20, max: 40 },
        { ...priceProcessFields[2], min: 1 },
        { id: 'mertonRiskAversion', type: 'number', value: 3, min: 0.2, max: 20 },
        { id: 'mertonPreferenceRate', type: 'number', value: 4, min: 0, max: 30 },
        { id: 'mertonBequestWeight', type: 'number', value: 3, min: 0.001, max: 200 },
        { id: 'mertonHorizon', type: 'number', value: 10, min: 0.1, max: 60 },
        { id: 'mertonElapsed', type: 'number', value: 5, min: 0, max: 60 }
      ],
      horizontal: 'mertonElapsed', domain: ({ mertonHorizon }) => [0, mertonHorizon, 120],
      outputs: ['mertonMeanWealth', 'mertonMeanConsumption'], separateOutputs: ['mertonMeanConsumption'],
      readouts: ['mertonRiskyWeight', 'mertonConsumptionRate'],
      calculate: mertonConsumption,
      outputNumberOptions: { maximumSignificantDigits: 8 }
    }],
    ['reverse-iron-condor', {
      fields: [
        { id: 'expirySpot', type: 'number', value: 100, min: 0 },
        { id: 'condorPutOuter', type: 'number', value: 90, min: 0.000001 },
        { id: 'condorPutInner', type: 'number', value: 95, min: 0.000001 },
        { id: 'condorCallInner', type: 'number', value: 105, min: 0.000001 },
        { id: 'condorCallOuter', type: 'number', value: 110, min: 0.000001 },
        { id: 'condorPutPaid', type: 'number', value: 3, min: 0 },
        { id: 'condorPutReceived', type: 'number', value: 1, min: 0 },
        { id: 'condorCallPaid', type: 'number', value: 2, min: 0 },
        { id: 'condorCallReceived', type: 'number', value: 1, min: 0 }
      ],
      horizontal: 'expirySpot',
      domain: ({ expirySpot, condorPutOuter, condorCallOuter }) => [
        Math.min(expirySpot, 0.85 * condorPutOuter), Math.max(expirySpot, 1.15 * condorCallOuter), 160
      ],
      breakpoints: parameters => [parameters.condorPutOuter, parameters.condorPutInner,
        parameters.condorCallInner, parameters.condorCallOuter],
      outputs: ['condorProfit'], readouts: ['condorDebit', 'condorMaximumProfit', 'condorMaximumLoss',
        'condorLowerBreakEven', 'condorUpperBreakEven'],
      calculate: reverseCondor
    }],
    ['diluted-european-warrant', {
      ...europeanOptions,
      fields: [
        { ...optionFields[0], label: 'warrantEquityPerShare' }, ...optionFields.slice(1),
        { id: 'warrantShareCount', type: 'number', value: 100, min: 0.000001 },
        { id: 'warrantCount', type: 'number', value: 20, min: 0 },
        { id: 'warrantSharesEach', type: 'number', value: 1, min: 0.000001 }
      ],
      outputs: ['warrantValue'], readouts: ['warrantCallBenchmark', 'warrantShareFactor', 'optionD1', 'optionD2'],
      calculate(parameters) {
        const { warrantShareCount, warrantCount, warrantSharesEach } = parameters;
        if (!(warrantShareCount > 0 && warrantCount >= 0 && warrantSharesEach > 0)) return {};

        const { call: warrantCallBenchmark, optionD1, optionD2 } = blackScholes(parameters);
        const warrantShareFactor = warrantSharesEach / (1 + warrantSharesEach * warrantCount / warrantShareCount);
        return { warrantValue: warrantShareFactor * warrantCallBenchmark, warrantCallBenchmark, warrantShareFactor, optionD1, optionD2 };
      }
    }],
    ['weighted-median-sample', {
      fields: [
        { id: 'utilityPayoffs', label: 'weightedMedianValues', type: 'series', value: '3\n5\n5\n7\n9\n10' },
        { id: 'utilityOutcomeWeights', label: 'weightedMedianWeights', type: 'series', value: '1\n1\n2\n1\n2\n1' },
        { id: 'outcomePosition', value: 3, min: 1, max: 64 }
      ],
      horizontal: 'outcomePosition', discrete: true,
      domain: ({ outcomes }) => [1, outcomes?.length ?? 1],
      outputs: ['medianWeightBelow', 'medianWeightAbove'],
      readouts: ['outcomeValue', 'weightedMedian'],
      prepareParameters(parameters) {
        const outcomes = outcomeDistribution(parameters.utilityPayoffs, parameters.utilityOutcomeWeights)
          ?.filter(outcome => outcome.pointProbability > 0);
        return { ...parameters, outcomes, weightedMedian: outcomes?.find(outcome =>
          outcome.cumulativeProbability >= 0.5)?.outcomeValue };
      },
      calculate({ outcomes, weightedMedian, outcomePosition }) {
        const row = outcomes?.[outcomePosition - 1];
        if (!row) return {};

        return { medianWeightBelow: 100 * (outcomes[outcomePosition - 2]?.cumulativeProbability ?? 0),
          medianWeightAbove: 100 * (1 - row.cumulativeProbability), outcomeValue: row.outcomeValue, weightedMedian };
      }
    }],
    ['two-factor-short-rate', {
      fields: [
        { id: 'shortRateFactors', type: 'matrix', value: '2 3 0.6 1\n0.6 0.9 2.4 0.7' },
        { id: 'shortRateCorrelation', type: 'number', value: -40, min: -100, max: 100 },
        { id: 'shortRateTime', type: 'number', value: 3, min: 0, max: 30 }
      ],
      horizontal: 'shortRateTime', domain: () => [0, 30, 150],
      outputs: ['processMean', 'processLowerPercentile', 'processUpperPercentile'],
      readouts: ['shortRateFirstMean', 'shortRateSecondMean', 'shortRateCovariance'],
      calculate: twoFactorShortRate,
      outputNumberOptions: { maximumSignificantDigits: 8 }
    }],
    ['lognormal-volatility-factor', {
      ...processChart,
      fields: [
        { ...priceProcessFields[0], label: 'initialVolatility', value: 20 },
        { ...priceProcessFields[2], label: 'volatilityOfVolatility', value: 50 },
        processDay
      ],
      calculate: parameters => geometricBrownianMotion({ ...parameters, driftRate: 0 }),
      outputNumberOptions: { maximumSignificantDigits: 8 }
    }],
    ['optimal-fraction-sample', {
      fields: [
        { id: 'tradeUnitResults', type: 'series', value: '-100\n120\n200\n-70\n-50\n180' },
        { id: 'tradeFraction', type: 'number', value: 25, min: 0, max: 100 }
      ],
      horizontal: 'tradeFraction', domain: () => [0, 100, 200],
      breakpoints: ({ tradeOptimalFraction }) => [tradeOptimalFraction],
      outputs: ['tradeWealthMultiple'], readouts: ['tradeWorstLoss', 'tradeOptimalFraction', 'tradeAverageGrowth'],
      prepareParameters: prepareOptimalFraction,
      calculate({ unitReturns, tradeWorstLoss, tradeOptimalFraction, tradeFraction }) {
        if (!unitReturns || !(tradeFraction >= 0 && tradeFraction <= 100)) return {};

        const logWealth = unitReturns.reduce((sum, value) => sum + Math.log1p(tradeFraction / 100 * value), 0);
        return { tradeWealthMultiple: Math.exp(logWealth), tradeWorstLoss, tradeOptimalFraction,
          tradeAverageGrowth: 100 * Math.expm1(logWealth / unitReturns.length) };
      },
      outputNumberOptions: { maximumSignificantDigits: 8 }
    }],
    ['bayesian-regression-slope', {
      fields: [
        { id: 'bayesRegressionRows', type: 'matrix', value: '-2 -2.4\n-1 -1.1\n1 1.7\n2 2.5\n3 3.9' },
        { id: 'bayesSlopePrior', type: 'number', value: 0 },
        { id: 'bayesSlopePriorDeviation', type: 'number', value: 1.5, min: 0.000001 },
        { id: 'bayesObservationDeviation', type: 'number', value: 0.5, min: 0.000001 },
        { id: 'bayesTestSlope', type: 'number', value: 1.25 }
      ],
      horizontal: 'bayesTestSlope',
      domain({ bayesTestSlope, bayesSlopePrior, bayesSlopePriorDeviation, bayesPosteriorSlope, bayesPosteriorDeviation }) {
        const points = [bayesTestSlope, bayesSlopePrior - 4 * bayesSlopePriorDeviation, bayesSlopePrior + 4 * bayesSlopePriorDeviation];
        if (Number.isFinite(bayesPosteriorSlope)) {
          points.push(bayesPosteriorSlope - 4 * bayesPosteriorDeviation, bayesPosteriorSlope + 4 * bayesPosteriorDeviation);
        }
        return [Math.min(...points), Math.max(...points), 180];
      },
      breakpoints: ({ bayesSlopePrior, bayesPosteriorSlope, bayesPosteriorDeviation }) =>
        [bayesSlopePrior, ...[-2, -1, 0, 1, 2].map(offset => bayesPosteriorSlope + offset * bayesPosteriorDeviation)],
      outputs: ['bayesPriorDensity', 'bayesPosteriorDensity'],
      readouts: ['bayesPosteriorSlope', 'bayesPosteriorDeviation'],
      prepareParameters: prepareBayesianSlope,
      calculate({ bayesTestSlope, bayesSlopePrior, bayesSlopePriorDeviation, bayesPosteriorSlope, bayesPosteriorDeviation }) {
        if (!(bayesPosteriorDeviation > 0)) return {};

        return {
          bayesPriorDensity: normalDensity((bayesTestSlope - bayesSlopePrior) / bayesSlopePriorDeviation) / bayesSlopePriorDeviation,
          bayesPosteriorDensity: normalDensity((bayesTestSlope - bayesPosteriorSlope) / bayesPosteriorDeviation) / bayesPosteriorDeviation,
          bayesPosteriorSlope, bayesPosteriorDeviation
        };
      },
      outputNumberOptions: { maximumSignificantDigits: 8 }
    }],
    ['regret-adjusted-utility', {
      fields: [
        { id: 'regretScenarios', type: 'matrix', value: '0.25 -8 -2\n0.5 4 5\n0.25 18 8' },
        { id: 'regretPenalty', type: 'number', value: 1.5, min: 0 }
      ],
      horizontal: 'regretPenalty', domain: ({ regretPenalty }) => [0, Math.max(5, regretPenalty), 140],
      outputs: ['regretFirstScore', 'regretSecondScore'],
      readouts: ['regretFirstExpected', 'regretSecondExpected'],
      prepareParameters: prepareRegretChoices,
      calculate({ regretMeans, regretExpected, regretPenalty }) {
        if (!regretMeans) return {};

        return { regretFirstScore: regretMeans[0] - regretPenalty * regretExpected[0],
          regretSecondScore: regretMeans[1] - regretPenalty * regretExpected[1],
          regretFirstExpected: regretExpected[0], regretSecondExpected: regretExpected[1] };
      }
    }],
    ['stochastic-rsi-sample', {
      fields: [
        { id: 'stochRsiObservations', type: 'series', value: '25\n30\n35\n40\n45\n50\n55\n60\n65\n70\n75\n80\n85\n90' },
        { id: 'stochRsiLookback', value: 14, min: 2, max: 64 },
        { id: 'breadthSession', value: 14, min: 1, max: 64 }
      ],
      horizontal: 'breadthSession', discrete: true,
      domain: ({ stochRsiRows }) => [1, stochRsiRows?.length ?? 1],
      outputs: ['stochRsiValue'], readouts: ['stochRsiCurrent', 'stochRsiMinimum', 'stochRsiMaximum'],
      prepareParameters: prepareSampleStochasticRsi,
      calculate: ({ breadthSession, stochRsiRows }) => stochRsiRows?.[breadthSession - 1] ?? {}
    }],
    ['mcclellan-breadth-oscillator', {
      fields: [
        { id: 'advanceDecline', type: 'matrix', value: Array.from({ length: 48 }, (_, i) =>
          [700 + Math.round(180 * Math.sin(i / 3)), 640 + Math.round(150 * Math.cos(i / 4))].join(' ')).join('\n') },
        { id: 'breadthFast', value: 19, min: 1, max: 63 },
        { id: 'breadthSlow', value: 39, min: 2, max: 64 },
        { id: 'breadthSession', value: 48, min: 1, max: 64 }
      ],
      horizontal: 'breadthSession',
      domain: ({ mcclellanRows }) => [1, mcclellanRows?.length ?? 1],
      outputs: ['mcclellanOscillator', 'breadthNet'], separateOutputs: ['breadthNet'],
      prepareParameters: prepareMcclellan,
      calculate: ({ breadthSession, mcclellanRows }) => mcclellanRows?.[breadthSession - 1] ?? {}
    }],
    ['single-layer-autoencoder', {
      fields: [
        { id: 'encoderInputOne', type: 'number', value: 1.5 },
        { id: 'encoderInputTwo', type: 'number', value: 0.7 },
        { id: 'encoderWeights', type: 'series', value: '0.8\n-0.6' },
        { id: 'encoderBias', type: 'number', value: 0.2 },
        { id: 'decoderWeights', type: 'series', value: '3\n-1.4' },
        { id: 'decoderBias', type: 'series', value: '-0.2\n1.6' }
      ],
      horizontal: 'encoderInputOne',
      domain: ({ encoderInputOne }) => [Math.min(-3, encoderInputOne), Math.max(3, encoderInputOne), 160],
      outputs: ['encoderReconstructionOne', 'encoderReconstructionTwo'],
      readouts: ['encoderHidden', 'encoderSquaredError'],
      calculate({ encoderInputOne, encoderInputTwo, encoderWeights, encoderBias, decoderWeights, decoderBias }) {
        if (![encoderWeights, decoderWeights, decoderBias].every(values => vectorMatches(values, 2))) return {};

        const activation = innerProduct(encoderWeights, [encoderInputOne, encoderInputTwo]) + encoderBias;
        const encoderHidden = 1 / (1 + Math.exp(-activation));
        const [encoderReconstructionOne, encoderReconstructionTwo] = decoderWeights.map((value, i) => value * encoderHidden + decoderBias[i]);
        return { encoderReconstructionOne, encoderReconstructionTwo, encoderHidden,
          encoderSquaredError: (encoderInputOne - encoderReconstructionOne) ** 2 + (encoderInputTwo - encoderReconstructionTwo) ** 2 };
      }
    }],
    ['arithmetic-brownian-motion', {
      ...processChart,
      fields: [
        { id: 'brownianStart', type: 'number', value: 2 },
        { id: 'brownianDrift', type: 'number', value: 1 },
        { id: 'brownianDiffusion', type: 'number', value: 1.3, min: 0 },
        processDay
      ],
      calculate({ brownianStart, brownianDrift, brownianDiffusion, processDay }) {
        const time = processDay / processDays;
        const processMean = brownianStart + brownianDrift * time;
        const width = normalP95 * brownianDiffusion * Math.sqrt(time);
        return { processMean, processLowerPercentile: processMean - width, processUpperPercentile: processMean + width };
      }
    }],
    ['ito-log-price', {
      ...processChart,
      fields: [{ ...priceProcessFields[0], min: 0.000001 }, priceProcessFields[1], priceProcessFields[2], processDay],
      calculate({ initialValue, driftRate, volatility, processDay }) {
        if (!(initialValue > 0 && volatility >= 0)) return {};

        const time = processDay / processDays;
        const diffusion = volatility / 100;
        const processMean = Math.log(initialValue) + (driftRate / 100 - diffusion ** 2 / 2) * time;
        const width = normalP95 * diffusion * Math.sqrt(time);
        return { processMean, processLowerPercentile: processMean - width, processUpperPercentile: processMean + width };
      }
    }],
    ['linear-is-lm', {
      fields: [
        { id: 'isLmSpending', type: 'number', value: 115, min: 0 },
        { id: 'isLmPropensity', type: 'number', value: 70, min: 0, max: 99.999 },
        { id: 'isLmMoney', type: 'number', value: 160, min: 0 },
        { id: 'isLmInvestmentSensitivity', type: 'number', value: 15, min: 0.000001 },
        { id: 'isLmMoneyIncome', type: 'number', value: 0.6, min: 0.000001 },
        { id: 'isLmMoneyInterest', type: 'number', value: 20, min: 0.000001 },
        { id: 'isLmOutput', type: 'number', value: 315, min: 0 }
      ],
      horizontal: 'isLmOutput',
      domain(parameters) {
        const { isLmClearingOutput } = isLmEquilibrium(parameters);
        return [0, Math.max(1, parameters.isLmOutput, 1.5 * isLmClearingOutput), 160];
      },
      breakpoints: parameters => [isLmEquilibrium(parameters).isLmClearingOutput],
      outputs: ['isLmGoodsRate', 'isLmMoneyRate'], readouts: ['isLmClearingOutput', 'isLmClearingRate'],
      calculate: isLmEquilibrium, outputNumberOptions: { maximumSignificantDigits: 8 }
    }],
    ['lindahl-public-good', {
      fields: [
        { id: 'lindahlValuations', type: 'matrix', value: '20 1\n14 0.8\n10 0.25' },
        { id: 'lindahlCost', type: 'number', value: 18, min: 0.000001 },
        { id: 'lindahlQuantity', type: 'number', value: 10, min: 0 },
        { id: 'lindahlTestPrice', type: 'number', value: 5, min: 0 },
        { id: 'exchangeAgent', value: 1, min: 1, max: 32 }
      ],
      horizontal: 'lindahlQuantity',
      domain: ({ lindahlCap, lindahlQuantity }) => [0, Math.max(1, lindahlQuantity, lindahlCap ?? 0), 160],
      breakpoints: ({ lindahlEquilibrium, lindahlValuations }) =>
        [lindahlEquilibrium, ...lindahlValuations.map(([intercept, slope]) => intercept / slope)],
      outputs: ['lindahlTotalBenefit', 'lindahlCost', 'lindahlAgentBenefit'],
      readouts: ['lindahlEquilibrium', 'lindahlAgentPrice', 'lindahlAgentDemand'],
      prepareParameters: prepareLindahl,
      calculate({ lindahlPrices, lindahlValuations, lindahlCost, lindahlQuantity, lindahlTestPrice,
        lindahlEquilibrium, exchangeAgent }) {
        if (!lindahlPrices) return {};

        const benefits = lindahlBenefits(lindahlValuations, lindahlQuantity);
        const agent = Math.min(exchangeAgent, benefits.length) - 1;
        const [intercept, slope] = lindahlValuations[agent];
        return { lindahlTotalBenefit: benefits.reduce((sum, value) => sum + value, 0),
          lindahlCost, lindahlAgentBenefit: benefits[agent], lindahlEquilibrium, lindahlAgentPrice: lindahlPrices[agent],
          lindahlAgentDemand: Math.max(0, (intercept - lindahlTestPrice) / slope) };
      },
      outputNumberOptions: { maximumSignificantDigits: 8 }
    }],
    ['exponential-production-decline', {
      fields: [
        { id: 'declineInitialProduction', type: 'number', value: 1000, min: 0 },
        { id: 'declineAnnualRate', type: 'number', value: 10, min: 0 },
        { id: 'declineYears', type: 'number', value: 5, min: 0 }
      ],
      horizontal: 'declineYears', domain: ({ declineYears }) => [0, Math.max(30, declineYears), 160],
      outputs: ['declineProductionRate', 'declineCumulativeProduction'],
      separateOutputs: ['declineCumulativeProduction'], readouts: ['declineUltimateProduction'],
      calculate({ declineInitialProduction, declineAnnualRate, declineYears }) {
        const rate = declineAnnualRate / 100;
        const exponent = -rate * declineYears;
        const annualInitial = 365 * declineInitialProduction;
        return {
          declineProductionRate: declineInitialProduction * Math.exp(exponent),
          declineCumulativeProduction: annualInitial * (rate > 0 ? -Math.expm1(exponent) / rate : declineYears),
          declineUltimateProduction: rate > 0 ? annualInitial / rate : undefined
        };
      },
      outputNumberOptions: { maximumSignificantDigits: 8 }
    }],
    ['leontief-input-output', {
      fields: [
        { id: 'leontiefCoefficients', type: 'matrix', value: '0.15 0.2 0.13\n0.1 0.18 0.07\n0.05 0.1 0.2' },
        { id: 'leontiefFinalDemand', type: 'series', value: '95\n110\n150' },
        { id: 'leontiefSector', value: 1, min: 1, max: 12 }
      ],
      horizontal: 'leontiefSector', discrete: true,
      domain: ({ leontiefOutput }) => [1, leontiefOutput?.length ?? 1],
      outputs: ['leontiefGrossOutput', 'leontiefDomesticInput', 'leontiefSelectedFinalDemand'],
      prepareParameters: prepareLeontief,
      calculate({ leontiefSector, leontiefOutput, leontiefIntermediate, leontiefFinalDemand }) {
        if (!leontiefOutput) return {};

        const i = Math.min(leontiefSector, leontiefOutput.length) - 1;
        return { leontiefGrossOutput: leontiefOutput[i], leontiefDomesticInput: leontiefIntermediate[i],
          leontiefSelectedFinalDemand: leontiefFinalDemand[i] };
      },
      outputNumberOptions: { maximumSignificantDigits: 8 }
    }],
    ['basket-association', {
      fields: [
        { id: 'basketBoth', type: 'number', value: 15, min: 0, step: 1 },
        { id: 'basketOnlyA', type: 'number', value: 15, min: 0, step: 1 },
        { id: 'basketOnlyB', type: 'number', value: 10, min: 0, step: 1 },
        { id: 'basketNeither', type: 'number', value: 60, min: 0, step: 1 }
      ],
      horizontal: 'basketBoth',
      domain: ({ basketBoth }) => [0, Math.max(100, 1.5 * basketBoth), 100],
      outputs: ['basketSupport', 'basketConfidence', 'basketLift'],
      separateOutputs: ['basketLift'], readouts: ['basketSupportA', 'basketSupportB', 'basketTotal'],
      calculate({ basketBoth, basketOnlyA, basketOnlyB, basketNeither }) {
        const countA = basketBoth + basketOnlyA;
        const countB = basketBoth + basketOnlyB;
        const basketTotal = basketBoth + basketOnlyA + basketOnlyB + basketNeither;
        if (!(basketTotal > 0)) return {};

        const basketSupportA = countA / basketTotal;
        const basketSupportB = countB / basketTotal;
        const basketSupport = basketBoth / basketTotal;
        const basketConfidence = countA > 0 ? basketBoth / countA : undefined;
        const basketLift = countB > 0 ? basketConfidence / basketSupportB : undefined;
        return { basketTotal, basketLift,
          basketSupport: 100 * basketSupport, basketConfidence: 100 * basketConfidence,
          basketSupportA: 100 * basketSupportA, basketSupportB: 100 * basketSupportB };
      },
      outputNumberOptions: { maximumSignificantDigits: 8 }
    }],
    ['add-on-loan-payment', {
      fields: [
        { id: 'principal', type: 'number', value: 10000, min: 0 },
        { id: 'loanAddonRate', type: 'number', value: 8, min: 0 },
        { id: 'loanTerm', value: 36, min: 1, max: 480 }
      ],
      horizontal: 'loanTerm',
      domain: () => [1, 480],
      outputs: ['loanAddonInterest', 'loanAddonTotal', 'loanAddonMonthly'],
      separateOutputs: ['loanAddonMonthly'],
      calculate({ principal, loanAddonRate, loanTerm }) {
        const loanAddonInterest = principal * (loanAddonRate / 100) * (loanTerm / 12);
        const loanAddonTotal = principal + loanAddonInterest;
        return { loanAddonInterest, loanAddonTotal, loanAddonMonthly: loanAddonTotal / loanTerm };
      }
    }],
    ['life-cycle-consumption', {
      fields: [
        { id: 'lifeCycleWealth', type: 'number', value: 50000 },
        { id: 'lifeCycleIncome', type: 'series', value: '30000\n30000\n30000\n10000\n10000\n10000' },
        { id: 'discountRate', type: 'number', value: 3, min: -99 }
      ],
      horizontal: 'discountRate',
      domain: ({ discountRate }) => [Math.min(-5, discountRate), Math.max(15, discountRate), 128],
      outputs: ['lifeCycleConsumption'], readouts: ['lifeCycleIncomePv', 'lifeCycleResources', 'lifeCycleAnnuityFactor'],
      calculate({ lifeCycleWealth, lifeCycleIncome, discountRate }) {
        if (!validSample(lifeCycleIncome) || !(discountRate > -100)) return {};

        const discount = discountFactor(discountRate, 1, 'curveAnnual');
        const lifeCycleIncomePv = polynomialValue([0, ...lifeCycleIncome], discount);
        const lifeCycleResources = lifeCycleWealth + lifeCycleIncomePv;
        const lifeCycleAnnuityFactor = annuityFactor(discountRate / 100, lifeCycleIncome.length);
        return { lifeCycleIncomePv, lifeCycleResources, lifeCycleAnnuityFactor,
          lifeCycleConsumption: lifeCycleResources / lifeCycleAnnuityFactor };
      },
      outputNumberOptions: { maximumSignificantDigits: 8 }
    }],
    ['swap-quality-spread', {
      fields: [
        { id: 'swapHigherFixed', type: 'number', value: 4 },
        { id: 'swapLowerFixed', type: 'number', value: 7 },
        { id: 'swapHigherFloating', type: 'number', value: 0.25 },
        { id: 'swapLowerFloating', type: 'number', value: 1.25 }
      ],
      horizontal: 'swapLowerFixed',
      domain: ({ swapHigherFixed, swapLowerFixed }) =>
        [Math.min(0, swapHigherFixed, swapLowerFixed), Math.max(10, swapHigherFixed, swapLowerFixed), 128],
      outputs: ['swapQualityDifferential'], readouts: ['swapFixedCreditSpread', 'swapFloatingCreditSpread'],
      calculate({ swapHigherFixed, swapLowerFixed, swapHigherFloating, swapLowerFloating }) {
        const swapFixedCreditSpread = swapLowerFixed - swapHigherFixed;
        const swapFloatingCreditSpread = swapLowerFloating - swapHigherFloating;
        return { swapFixedCreditSpread, swapFloatingCreditSpread,
          swapQualityDifferential: swapFixedCreditSpread - swapFloatingCreditSpread };
      },
      outputNumberOptions: { maximumSignificantDigits: 8 }
    }],
    ['divisor-weighted-index', {
      fields: [
        { id: 'indexConstituents', type: 'matrix', value: '100 10\n50 30\n25 20' },
        { id: 'indexDivisor', type: 'number', value: 30, min: 0.000000001 },
        { id: 'observationNumber', type: 'number', value: 1, min: 1, step: 1 }
      ],
      horizontal: 'indexDivisor',
      domain: ({ indexDivisor }) => [indexDivisor / 2, indexDivisor * 2, 128],
      outputs: ['indexLevel', 'indexContribution'], readouts: ['indexValueSum'],
      prepareParameters: prepareIndexConstituents,
      calculate({ indexAdjustedValues, indexValueSum, indexDivisor, observationNumber }) {
        if (!indexAdjustedValues || !(indexDivisor > 0) || !Number.isSafeInteger(observationNumber)) return {};

        const selected = indexAdjustedValues[Math.min(observationNumber, indexAdjustedValues.length) - 1];
        return { indexLevel: indexValueSum / indexDivisor, indexContribution: selected / indexDivisor, indexValueSum };
      },
      outputNumberOptions: { maximumSignificantDigits: 8 }
    }],
    ['firm-concentration-ratio', {
      fields: [
        { ...sampleInput, label: 'marketWeights', value: '30\n25\n15\n10\n7\n5\n4\n4' },
        { id: 'concentrationCount', value: 4, min: 1, max: 64 }
      ],
      horizontal: 'concentrationCount', discrete: true,
      domain: ({ marketShares }) => [1, marketShares?.length ?? 1],
      outputs: ['concentrationRatio'], readouts: ['marketHHI', 'concentrationCr4', 'concentrationCr8'],
      prepareParameters(parameters) {
        const prepared = marketConcentration(parameters);
        return { ...prepared, marketShares: prepared.marketShares?.slice().sort((a, b) => b - a) };
      },
      calculate({ marketShares, concentrationCount }) {
        if (!marketShares) return {};

        const topShare = count => Math.min(100, marketShares.slice(0, count).reduce((sum, share) => sum + share, 0));
        return { concentrationRatio: topShare(concentrationCount), concentrationCr4: topShare(4),
          concentrationCr8: topShare(8), marketHHI: marketShares.reduce((sum, share) => sum + share ** 2, 0) };
      },
      outputNumberOptions: { maximumSignificantDigits: 8 }
    }],
    ['bernoulli-central-limit', {
      fields: [...bernoulliLimitFields, { id: 'cltScore', type: 'number', value: 0 }],
      horizontal: 'cltScore', steps: 128,
      domain: ({ cltScore }) => [Math.min(-4, cltScore), Math.max(4, cltScore)],
      breakpoints: ({ cltSupport }) => cltSupport?.flatMap(([value]) => [value - 1e-7, value]) ?? [],
      outputs: ['cltBinomialCdf', 'cltNormalCdf'],
      prepareParameters: prepareBernoulliLimit,
      calculate({ cltSupport, cltScore }) {
        if (!cltSupport) return {};

        const index = cltSupport.findLastIndex(([value]) => value <= cltScore);
        return { cltBinomialCdf: cltSupport[index]?.[1] ?? 0, cltNormalCdf: normalCdf(cltScore) };
      },
      outputNumberOptions: { maximumSignificantDigits: 8 }
    }],
    ['bernoulli-characteristic-limit', {
      fields: [...bernoulliLimitFields, { id: 'cltFrequency', type: 'number', value: 1 }],
      horizontal: 'cltFrequency',
      domain: ({ cltFrequency }) => [Math.min(-6, cltFrequency), Math.max(6, cltFrequency), 128],
      outputs: ['cltCharacteristicReal', 'cltCharacteristicImaginary', 'cltNormalCharacteristic'],
      calculate: bernoulliCharacteristic, outputNumberOptions: { maximumSignificantDigits: 8 }
    }],
    ['normal-sample-mean', {
      fields: [
        { id: 'distributionCenter', type: 'number', value: 0 },
        { id: 'distributionSpread', type: 'number', value: 1, min: 0.000001 },
        { id: 'trialCount', value: 5, min: 1, max: 250 },
        distributionValue
      ],
      horizontal: 'distributionValue', outputs: ['probabilityDensity', 'cumulativeProbability'],
      separateOutputs: ['cumulativeProbability'], readouts: ['meanStandardError'],
      domain({ distributionCenter, distributionSpread, trialCount, distributionValue }) {
        const width = 4 * distributionSpread / Math.sqrt(trialCount);
        return [Math.min(distributionCenter - width, distributionValue),
          Math.max(distributionCenter + width, distributionValue), 128];
      },
      calculate({ distributionCenter, distributionSpread, trialCount, distributionValue }) {
        const meanStandardError = distributionSpread / Math.sqrt(trialCount);
        if (!(meanStandardError > 0)) return {};

        const z = (distributionValue - distributionCenter) / meanStandardError;
        return { probabilityDensity: normalDensity(z) / meanStandardError, cumulativeProbability: normalCdf(z), meanStandardError };
      },
      outputNumberOptions: { maximumSignificantDigits: 8 }
    }],
    ['risk-neutral-measure-example', {
      fields: [
        ...priceProcessFields, { ...optionFields.find(field => field.id === 'interest'), value: 3 },
        { id: 'years', type: 'number', value: 1, min: 0.000001 },
        { id: 'brownianObservation', type: 'number', value: 0 }
      ],
      horizontal: 'brownianObservation', outputs: ['physicalBrownianDensity', 'riskNeutralBrownianDensity'],
      steps: 128,
      readouts: ['marketPriceOfRisk', 'equivalentBrownianValue', 'riskNeutralLikelihood', 'riskNeutralSpotExpectation'],
      domain: ({ driftRate, interest, volatility, years }) => {
        const shift = volatility > 0 ? -(driftRate - interest) / volatility * years : 0;
        const width = 4 * Math.sqrt(years);
        return [Math.min(0, shift) - width, Math.max(0, shift) + width];
      },
      calculate: riskNeutralDensity, outputNumberOptions: { maximumSignificantDigits: 8 }
    }],
    ['risk-neutral-payoff', {
      ...statePricingChart,
      discrete: true,
      fields: [
        { id: 'riskNeutralPayoffRows', type: 'matrix', value: '40 80\n60 120' },
        { id: 'interest', type: 'number', value: 3 },
        { id: 'years', type: 'number', value: 1, min: 0 },
        statePricingIndex
      ],
      prepareParameters(parameters) {
        const { riskNeutralPayoffRows, interest, years } = parameters;
        if (riskNeutralPayoffRows.length > 64 || !matrixMatches(riskNeutralPayoffRows, riskNeutralPayoffRows.length, 2)) return parameters;

        const discount = Math.exp(-interest * years / 100);
        const statePricingRows = riskNeutralPayoffRows.map(([weight, payoff]) => [weight, discount, payoff]);
        return prepareStatePrices({ ...parameters, statePricingRows });
      }
    }],
    ['vix-option-strips', {
      fields: [
        { id: 'vixNearQuotes', type: 'matrix', value: exampleOptionStrip(26, 4, 18) },
        { id: 'vixNextQuotes', type: 'matrix', value: exampleOptionStrip(34, 4, 20) },
        { id: 'vixNearDays', type: 'number', value: 26, min: 0.01 },
        { id: 'vixNextDays', type: 'number', value: 34, min: 0.01 },
        { id: 'vixNearRate', type: 'number', value: 4 },
        { id: 'vixNextRate', type: 'number', value: 4 },
        { id: 'vixTargetDays', type: 'number', value: 30, min: 0.01 }
      ],
      horizontal: 'vixTargetDays',
      steps: 80,
      domain: ({ vixNearDays, vixNextDays }) => vixNearDays < vixNextDays ? [vixNearDays, vixNextDays] : [0, 1],
      outputs: ['vixInterpolated', 'vixNearVolatility', 'vixNextVolatility'],
      readouts: ['vixNearForward', 'vixNextForward', 'vixNearReference', 'vixNextReference'],
      prepareParameters: prepareVolatilityIndex, calculate: volatilityIndexEstimate,
      outputNumberOptions: { maximumSignificantDigits: 8 }, note: 'vix-option-strips-note'
    }],
    ['discrete-spectrum', {
      ...spectrumChart, fields: [spectrumObservations, spectrumInterval, spectrumBin],
      outputs: ['spectrumDensity'],
      readouts: ['spectrumFrequency', 'spectrumReal', 'spectrumImaginary', 'spectrumMagnitude'],
      domain: ({ spectrum }) => [0, Math.max(0, (spectrum?.length ?? 1) - 1)],
      prepareParameters: prepareDiscreteSpectrum, calculate: spectrumAt
    }],
    ['sample-fourier-series', {
      fields: [
        spectrumObservations,
        { id: 'fourierHarmonics', value: 4, min: 0, max: 32 },
        { id: 'fourierAngle', type: 'number', value: 1, min: 0, max: 2 * Math.PI }
      ],
      horizontal: 'fourierAngle', domain: () => [0, 2 * Math.PI, 128],
      outputs: ['fourierReconstruction'],
      readouts: ['fourierCosineCoefficient', 'fourierSineCoefficient'],
      prepareParameters: prepareDiscreteSpectrum, calculate: fourierSeriesAt,
      outputNumberOptions: { maximumSignificantDigits: 8 }
    }],
    ['welch-coherence', {
      ...spectrumChart,
      fields: [
        { id: 'spectrumPairs', type: 'matrix', value: Array.from({ length: 24 }, (_, index) => {
          const angle = 2 * Math.PI * index / 6;
          return (Math.sin(angle) + 0.25 * Math.cos(index * 1.7)).toFixed(6) + ' ' +
            (Math.sin(angle + 0.6) + 0.4 * Math.sin(index * 2.9)).toFixed(6);
        }).join('\n') },
        { id: 'spectrumSegment', value: 8, min: 4, max: 32 },
        spectrumInterval, { ...spectrumBin, value: 1 }
      ],
      outputs: ['coherence'],
      readouts: ['spectrumFrequency', 'spectrumCrossPower', 'spectrumCrossReal', 'spectrumCrossImaginary', 'spectrumPhase'],
      domain: ({ crossSpectrum }) => [0, Math.max(0, (crossSpectrum?.length ?? 1) - 1)],
      prepareParameters: prepareCrossSpectrum, calculate: crossSpectrumAt,
      note: 'welch-coherence-note'
    }],
    ['welch-power-spectrum', {
      ...spectrumChart,
      fields: [spectrumObservations, { id: 'spectrumSegment', value: 8, min: 4, max: 32 },
        spectrumInterval, { ...spectrumBin, value: 1 }],
      outputs: ['spectrumDensity'], readouts: ['spectrumFrequency'],
      domain: ({ crossSpectrum }) => [0, Math.max(0, (crossSpectrum?.length ?? 1) - 1)],
      prepareParameters(parameters) {
        return prepareCrossSpectrum({ ...parameters, spectrumPairs: parameters.sampleObservations.map(value => [value, value]) });
      },
      calculate(parameters) {
        const { spectrumFrequency, spectrumCrossPower } = crossSpectrumAt(parameters);
        return { spectrumFrequency, spectrumDensity: spectrumCrossPower };
      }
    }],
    ['geometric-distribution', trialsUntilSuccesses(1)],
    ['negative-binomial-trials', trialsUntilSuccesses(3)],
    ['continuous-wavelet', {
      fields: [
        waveletObservations,
        { id: 'waveletScale', type: 'number', value: 2, min: 0.01, max: 64 },
        { id: 'waveletCenter', type: 'number', value: 10, min: 0, max: 63 },
        { id: 'waveletSample', value: 10, min: 0, max: 63 }
      ],
      horizontal: 'waveletCenter',
      domain: ({ sampleObservations }) => [0, Math.max(0, Math.min(64, sampleObservations.length) - 1)],
      outputs: ['waveletContinuousCoefficient'], readouts: ['waveletBasisValue'],
      calculate: waveletAt, outputNumberOptions: { maximumSignificantDigits: 8 },
      note: 'continuous-wavelet-note'
    }],
    ['haar-decomposition', {
      fields: [
        waveletObservations, { id: 'waveletLevel', value: 1, min: 1, max: 6 },
        { id: 'observationNumber', value: 2, min: 1, max: 32 }
      ],
      horizontal: 'observationNumber', discrete: true,
      domain: ({ waveletDetails }) => [1, waveletDetails?.length ?? 1],
      outputs: ['waveletApproximation', 'waveletDetail'],
      prepareParameters: prepareHaarDecomposition,
      calculate({ waveletApproximations, waveletDetails, observationNumber }) {
        if (!waveletDetails) return {};

        const index = Math.min(waveletDetails.length, observationNumber) - 1;
        return { waveletApproximation: waveletApproximations[index], waveletDetail: waveletDetails[index] };
      },
      outputNumberOptions: { maximumSignificantDigits: 8 },
      note: 'haar-decomposition-note'
    }],
    ['maximum-entropy-mean', {
      fields: [
        { id: 'entropySupport', type: 'series', value: '-2\n-1\n0\n1\n2' },
        { id: 'entropyTargetMean', type: 'number', value: 0.6 },
        { id: 'observationNumber', value: 3, min: 1, max: 64 }
      ],
      horizontal: 'observationNumber', discrete: true,
      outputs: ['entropySelectedProbability'],
      readouts: ['entropySelectedOutcome', 'entropyExpectedValue', 'entropyNats'],
      domain: ({ entropySupport }) => [1, Math.max(1, Math.min(entropySupport.length, 64))],
      prepareParameters: prepareMaximumEntropy,
      calculate({ entropyDistribution, entropySupport, observationNumber }) {
        if (!entropyDistribution) return {};

        const { probabilities, mean, entropy } = entropyDistribution;
        const index = Math.min(observationNumber, probabilities.length) - 1;
        return { entropySelectedProbability: probabilities[index], entropySelectedOutcome: entropySupport[index],
          entropyExpectedValue: mean, entropyNats: entropy };
      },
      outputNumberOptions: { maximumSignificantDigits: 8 }
    }],
    ['break-even-sales', {
      fields: [
        { id: 'breakEvenFixedCosts', type: 'number', value: 10000, min: 0 },
        { id: 'breakEvenUnitPrice', type: 'number', value: 50, min: 0 },
        { id: 'breakEvenVariableCost', type: 'number', value: 30, min: 0 },
        { id: 'breakEvenQuantity', type: 'number', value: 500, min: 0 }
      ],
      horizontal: 'breakEvenQuantity',
      steps: 120,
      domain: parameters => [0, Math.max(1, parameters.breakEvenQuantity, breakEvenValues(parameters).breakEvenUnits || 0) * 1.5],
      outputs: ['breakEvenRevenue', 'breakEvenTotalCost', 'breakEvenProfit'],
      readouts: ['breakEvenUnitContribution', 'breakEvenContributionRatio', 'breakEvenUnits', 'breakEvenRevenueTarget'],
      calculate: breakEvenValues, outputNumberOptions: { maximumSignificantDigits: 8 }
    }],
    ['profit-margins', {
      fields: [
        { id: 'marginRevenue', type: 'number', value: 1000000, min: 0 },
        { id: 'marginDirectCosts', type: 'number', value: 600000, min: 0 },
        { id: 'marginOperatingCosts', type: 'number', value: 200000, min: 0 },
        { id: 'marginOtherCosts', type: 'number', value: 50000 }
      ],
      horizontal: 'marginRevenue', domain: ({ marginRevenue }) => [Math.max(1, marginRevenue * 0.5), Math.max(2, marginRevenue * 1.5)],
      steps: 120,
      outputs: ['marginGrossPercent', 'marginOperatingPercent', 'marginNetPercent'],
      readouts: ['marginGrossProfit', 'marginOperatingProfit', 'marginNetProfit'],
      calculate: profitMargins, outputNumberOptions: { maximumSignificantDigits: 8 }
    }],
    ['after-tax-real-return', {
      fields: [
        { id: 'afterTaxNominalRate', type: 'number', value: 10, min: -100 },
        { id: 'afterTaxTaxRate', type: 'number', value: 25, min: 0, max: 100 },
        { id: 'afterTaxInflationRate', type: 'number', value: 3, min: -99.9999 }
      ],
      horizontal: 'afterTaxNominalRate',
      domain: ({ afterTaxNominalRate }) => [Math.min(-25, afterTaxNominalRate), Math.max(25, afterTaxNominalRate), 128],
      outputs: ['afterTaxNominal', 'afterTaxReal'],
      calculate({ afterTaxNominalRate, afterTaxTaxRate, afterTaxInflationRate }) {
        const afterTaxNominal = afterTaxNominalRate * (1 - afterTaxTaxRate / 100);
        const afterTaxReal = afterTaxInflationRate > -100
          ? (afterTaxNominal - afterTaxInflationRate) / (1 + afterTaxInflationRate / 100) : undefined;
        return { afterTaxNominal, afterTaxReal };
      },
      outputNumberOptions: { maximumSignificantDigits: 8 }
    }],
    ['insurance-combined-ratio', {
      fields: [
        { id: 'insurancePremium', type: 'number', value: 800000, min: 0 },
        { id: 'insuranceClaims', type: 'number', value: 500000, min: 0 },
        { id: 'insuranceClaimExpenses', type: 'number', value: 100000, min: 0 },
        { id: 'insuranceUnderwritingExpenses', type: 'number', value: 200000, min: 0 },
        { id: 'insuranceInvestmentIncome', type: 'number', value: 50000 }
      ],
      horizontal: 'insurancePremium',
      steps: 120,
      domain: ({ insurancePremium }) => [Math.max(1, insurancePremium * 0.5), Math.max(2, insurancePremium * 1.5)],
      outputs: ['insuranceCombinedRatio', 'insuranceOperatingRatio'],
      readouts: ['insuranceLossRatio', 'insuranceExpenseRatio', 'insuranceInvestmentRatio'],
      calculate: insuranceMargins, outputNumberOptions: { maximumSignificantDigits: 8 }
    }],
    ['simple-accrued-interest', {
      fields: [
        { id: 'principal', type: 'number', value: 1000, min: 0 },
        { id: 'accrualAnnualRate', type: 'number', value: 5 },
        { id: 'accrualDays', value: 90, min: 0, max: 366 },
        { id: 'accrualBasis', type: 'select', value: 'accrual360', choices: ['accrual360', 'accrual365'] }
      ],
      horizontal: 'accrualDays', domain: () => [0, 366, 122],
      outputs: ['accrualInterest'],
      calculate: ({ principal, accrualAnnualRate, accrualDays, accrualBasis }) => ({
        accrualInterest: principal * (accrualAnnualRate / 100) * (accrualDays / (accrualBasis === 'accrual360' ? 360 : 365))
      }),
      outputNumberOptions: { maximumSignificantDigits: 8 }
    }],
    ['fixed-basket-price-index', {
      fields: [
        { id: 'basketPrices', type: 'matrix', value: '10 12 4\n20 21 2\n40 44 1' },
        { id: 'observationNumber', value: 1, min: 1, max: 64 }
      ],
      horizontal: 'observationNumber', discrete: true,
      domain: ({ basketPrices }) => [1, Math.max(1, Math.min(64, basketPrices.length))],
      outputs: ['basketPriceIndex', 'basketItemIndex'], readouts: ['basketBaseCost', 'basketCurrentCost'],
      prepareParameters: prepareBasketPrice,
      calculate({ basketBaseCost, basketCurrentCost, basketIndexes, observationNumber }) {
        if (!(basketBaseCost > 0)) return {};

        return { basketPriceIndex: 100 * (basketCurrentCost / basketBaseCost), basketBaseCost, basketCurrentCost,
          basketItemIndex: basketIndexes[Math.min(observationNumber, basketIndexes.length) - 1] };
      },
      outputNumberOptions: { maximumSignificantDigits: 8 }
    }],
    ['book-imbalance-sample', {
      fields: [
        { id: 'orderBookRows', type: 'matrix', value: '99 100 101 70\n98 80 102 100\n97 50 104 40' },
        { id: 'bookDepth', value: 3, min: 1, max: 32 }
      ],
      horizontal: 'bookDepth', discrete: true,
      domain: ({ orderBookImbalance }) => [1, orderBookImbalance?.length ?? 1],
      outputs: ['bookRawImbalance', 'bookDistanceWeightedImbalance'], readouts: ['bookNormalizedImbalance', 'bookBidSize', 'bookAskSize'],
      prepareParameters: prepareOrderBook,
      calculate: ({ orderBookImbalance, bookDepth }) => orderBookImbalance?.[Math.min(bookDepth, orderBookImbalance.length) - 1] ?? {},
      outputNumberOptions: { maximumSignificantDigits: 8 }
    }],
    ['portfolio-return-attribution', {
      fields: [
        { id: 'attributionGroups', type: 'matrix', value: '45 40 8 6\n35 35 2 3\n20 25 5 4' },
        { id: 'observationNumber', value: 1, min: 1, max: 64 }
      ],
      horizontal: 'observationNumber', discrete: true,
      domain: ({ attributionEffects }) => [1, attributionEffects?.length ?? 1],
      outputs: ['attributionAllocation', 'attributionSelection', 'attributionInteraction'],
      readouts: ['attributionActiveReturn'],
      prepareParameters: preparePortfolioAttribution,
      calculate({ attributionEffects, attributionActiveReturn, observationNumber }) {
        if (!attributionEffects) return {};

        return { ...attributionEffects[Math.min(observationNumber, attributionEffects.length) - 1], attributionActiveReturn };
      },
      outputNumberOptions: { maximumSignificantDigits: 8 }
    }],
    ['neural-network-backpropagation', {
      fields: [
        { id: 'networkSamples', type: 'matrix', value: '0 0 0\n0 1 1\n1 0 1\n1 1 0' },
        { id: 'networkHidden', type: 'matrix', value: '0.2 -0.1 0.1\n-0.3 0.2 -0.1' },
        { id: 'networkOutput', type: 'series', value: '0.4\n-0.2\n0.2' },
        { id: 'networkLoss', type: 'select', value: 'networkMse', choices: ['networkMse', 'networkCrossEntropy'] },
        { id: 'networkObservation', value: 2, min: 1, max: 64 },
        { id: 'networkUnit', value: 1, min: 1, max: 6 },
        { id: 'networkLearningRate', type: 'number', value: 0.8, min: 0 }
      ],
      horizontal: 'networkLearningRate',
      domain: ({ networkLearningRate }) => [0, Math.max(2, networkLearningRate * 1.25), 80],
      outputs: ['networkInitialLoss', 'networkUpdatedLoss'],
      readouts: ['networkHiddenLogit', 'networkHiddenActivation', 'networkHiddenDelta', 'networkOutputDelta',
        'networkWeightGradient', 'networkBiasGradient', 'networkOriginalPrediction', 'networkUpdatedPrediction'],
      prepareParameters: prepareBackpropagation, calculate: backpropagationStep,
      outputNumberOptions: { maximumSignificantDigits: 8 }, note: 'neural-network-backpropagation-note'
    }],
    ['observation-normalization', {
      fields: [{ ...sampleInput, value: '2\n3\n5\n6\n8\n10\n40' }, { ...sampleCount, label: 'observationNumber' }],
      horizontal: 'sampleCount', domain: sampleDomain, discrete: true,
      outputs: ['normalizedMinMax', 'normalizedStandardScore', 'normalizedDecimal', 'normalizedLogarithm', 'normalizedRobust'],
      readouts: ['normalizationValue'],
      prepareParameters: prepareNormalization, calculate: normalizedObservation,
      outputNumberOptions: { maximumSignificantDigits: 8 }
    }],
    ['sample-interpolation', {
      fields: [
        { id: 'interpolationNodes', type: 'matrix', value: '0 2\n1 3\n2 2\n4 5\n5 4' },
        { id: 'interpolationShape', type: 'number', value: 0.8, min: 0.000001 },
        { id: 'interpolationX', type: 'number', value: 2.5 }
      ],
      horizontal: 'interpolationX', note: 'sample-interpolation-note',
      steps: 128,
      outputs: ['interpolationLinear', 'interpolationPolynomial', 'interpolationCubic', 'interpolationRadial'],
      domain: ({ interpolation }) => interpolation ? [interpolation.points[0][0], interpolation.points.at(-1)[0]] : [0, 1],
      breakpoints: ({ interpolation }) => interpolation?.points.map(([x]) => x) ?? [],
      prepareParameters: prepareInterpolation, calculate: interpolateSample,
      outputNumberOptions: { maximumSignificantDigits: 8 }
    }],
    ['equity-trend-ratio', {
      fields: [
        { id: 'equityTrendValues', type: 'series', value: '100\n105\n102\n110\n109\n116\n123\n122' },
        { id: 'observationNumber', value: 4, min: 1, max: 64 },
        { id: 'equityObservationsPerYear', value: 252, min: 1, max: 8760 }
      ],
      horizontal: 'observationNumber', discrete: true,
      outputs: ['equityLogObservation', 'equityLogFitted'],
      readouts: ['equityTrendSlope', 'equitySlopeError', 'equityResidualScale', 'equityRawRatio', 'equityAdjustedRatio'],
      domain: ({ equityTrendValues }) => [1, Math.max(1, Math.min(64, equityTrendValues.length))],
      prepareParameters: prepareEquityTrend,
      calculate({ observationNumber, equityObservationsPerYear, equityLogValues, equityTrendFit, equityTrendSlope,
        equitySlopeError, equityResidualScale, equityRawRatio }) {
        if (!equityTrendFit) return {};

        const index = Math.min(observationNumber, equityTrendFit.length) - 1;
        return {
          equityLogObservation: equityLogValues[index], equityLogFitted: equityTrendFit[index],
          equityTrendSlope, equitySlopeError, equityResidualScale, equityRawRatio,
          equityAdjustedRatio: equityRawRatio * Math.sqrt(equityObservationsPerYear) / equityLogValues.length
        };
      },
      outputNumberOptions: { maximumSignificantDigits: 8 }
    }],
    ['market-breadth-oscillator', {
      fields: [
        { id: 'marketBreadthCounts', type: 'matrix', value: Array.from({ length: 48 }, (_, index) =>
          [120 + Math.round(42 * Math.sin(index / 3) + 13 * Math.cos(index)),
            114 + Math.round(40 * Math.cos(index / 5) - 11 * Math.sin(index / 2))].join(' ')).join('\n') },
        { id: 'breadthDay', value: 48, min: 1, max: 64 },
        { id: 'breadthFastLength', value: 19, min: 1, max: 64 },
        { id: 'breadthSlowLength', value: 39, min: 1, max: 64 },
        { id: 'breadthMode', type: 'select', value: 'breadthDifference', choices: ['breadthDifference', 'breadthRatio'] }
      ],
      horizontal: 'breadthDay',
      domain: ({ breadthRows }) => [1, Math.max(1, breadthRows?.length ?? 0)],
      prepareParameters: prepareMarketBreadth,
      outputs: ['breadthFastAverage', 'breadthSlowAverage', 'breadthOscillator'],
      separateOutputs: ['breadthOscillator'],
      readouts: ['breadthValue'],
      calculate: ({ breadthRows, breadthDay }) => breadthRows?.[breadthDay - 1] ?? {},
      outputNumberOptions: { maximumSignificantDigits: 8 }
    }],
    ['book-equity-per-share', {
      fields: [
        { id: 'bookParentEquity', type: 'number', value: 500 },
        { id: 'bookPreferredEquity', type: 'number', value: 50, min: 0 },
        { id: 'bookRecognizedIntangibles', type: 'number', value: 0, min: 0 },
        { id: 'bookShareCount', type: 'number', value: 20, min: 0 }
      ],
      horizontal: 'bookShareCount',
      domain: ({ bookShareCount }) => [Math.max(0.01, bookShareCount * 0.25), Math.max(1, 2 * bookShareCount), 160],
      outputs: ['bookValuePerShare', 'tangibleBookValuePerShare'],
      readouts: ['bookCommonEquity', 'tangibleBookEquity'],
      outputNumberOptions: { maximumSignificantDigits: 8 },
      calculate: bookEquityPerShare
    }],
    ['quarter-change', {
      fields: [
        { id: 'quarterObservations', type: 'series', value: '5\n6' },
        { id: 'quarterPosition', value: 2, min: 1, max: 128 },
        { id: 'quarterLag', value: 1, min: 1, max: 8 }
      ],
      horizontal: 'quarterPosition',
      domain: ({ quarterObservations }) => [1, Math.max(1, Math.min(128, quarterObservations.length))],
      outputs: ['quarterValue', 'quarterChangeRate'],
      separateOutputs: ['quarterChangeRate'],
      readouts: ['quarterBaseValue', 'quarterChangeAmount'],
      outputNumberOptions: { maximumSignificantDigits: 8 },
      calculate: quarterlyChange
    }],
    ['accelerated-depreciation-schedule', {
      fields: [
        { id: 'depreciationCost', type: 'number', value: 100000, min: 0 },
        { id: 'depreciationResidual', type: 'number', value: 10000, min: 0 },
        { id: 'depreciationLife', value: 5, min: 1, max: 100 },
        { id: 'depreciationYear', value: 3, min: 0, max: 100 },
        { id: 'depreciationMethod', type: 'select', value: 'depreciationDeclining',
          choices: ['depreciationDeclining', 'depreciationDecliningSwitch', 'depreciationDigits'] }
      ],
      horizontal: 'depreciationYear',
      domain: ({ depreciationRows }) => [0, (depreciationRows?.length ?? 1) - 1],
      prepareParameters: depreciationSchedule,
      outputs: ['depreciationExpense', 'depreciationClosingValue'],
      readouts: ['depreciationOpeningValue', 'depreciationTotal'],
      calculate: ({ depreciationRows, depreciationYear }) => depreciationRows?.[Math.round(depreciationYear)] ?? {}
    }],
    ['market-discount-threshold', {
      fields: [
        { id: 'discountRedemption', type: 'number', value: 1000, min: 0 },
        { id: 'discountAcquisitionBasis', type: 'number', value: 970, min: 0 },
        { id: 'discountFullYears', value: 5, min: 0, max: 100 }
      ],
      horizontal: 'discountAcquisitionBasis',
      domain({ discountRedemption, discountAcquisitionBasis, discountFullYears }) {
        const boundary = discountRedemption - (discountFullYears / 400) * discountRedemption;
        const span = Math.max(1, 0.05 * discountRedemption, discountRedemption - boundary);
        return [Math.max(0, Math.min(discountAcquisitionBasis, boundary - span)),
          Math.max(discountAcquisitionBasis, discountRedemption + span), 200];
      },
      outputs: ['discountThreshold', 'discountActual'],
      readouts: ['discountRuleAmount'],
      outputNumberOptions: { maximumSignificantDigits: 9 },
      calculate: marketDiscountThreshold
    }],
    ['moving-average-sample', {
      fields: [
        { id: 'sampleAveragePrices', type: 'series', value: '50\n52\n51\n53\n54\n55\n56\n54\n57\n60\n58\n59' },
        { id: 'sampleAverageKind', type: 'select', value: 'sampleExponentialAverage', choices: Object.keys(sampleAverageKinds) },
        { id: 'sampleAverageLength', value: 4, min: 1, max: 500 },
        { id: 'observationNumber', value: 7, min: 1, max: 500 }
      ],
      horizontal: 'observationNumber',
      domain: ({ sampleAveragePrices }) => [1, Math.max(1, Math.min(500, sampleAveragePrices.length))],
      prepareParameters: sampleMovingAverage,
      outputs: ['sampleAveragePrice', 'sampleAverageValue'],
      readouts: ['sampleAverageInitial', 'sampleAveragePrior', 'sampleSmoothingFactor'],
      calculate({ sampleAveragePrices, sampleAverages, sampleAverageInitial, sampleAverageKind, sampleAverageLength, observationNumber }) {
        const index = Math.round(observationNumber);
        const exponential = ['sampleExponentialAverage', 'sampleFirstValueEma'].includes(sampleAverageKind);
        const sampleSmoothingFactor = exponential ? 2 / (sampleAverageLength + 1)
          : sampleAverageKind === 'sampleWilderAverage' ? 1 / sampleAverageLength : undefined;
        return {
          sampleAveragePrice: sampleAveragePrices[index - 1],
          sampleAverageValue: sampleAverages?.get(index),
          sampleAveragePrior: sampleAverages?.get(index - 1), sampleAverageInitial, sampleSmoothingFactor
        };
      },
      outputNumberOptions: { maximumSignificantDigits: 9 }
    }],
    ['weibull-survival', {
      fields: [
        { id: 'survivalTime', value: 10, min: 0, max: 150, step: 0.25 },
        { id: 'survivalScale', value: 20, min: 0.05, max: 150, step: 0.05 },
        { id: 'survivalShape', value: 1.5, min: 0.25, max: 5, step: 0.05 },
        { id: 'survivalLogHazard', value: 0, min: -3, max: 3, step: 0.05 }
      ],
      horizontal: 'survivalTime',
      domain: ({ survivalTime, survivalScale, survivalShape, survivalLogHazard }) =>
        [0, Math.max(5, survivalTime, 3 * survivalScale * Math.exp(-survivalLogHazard / survivalShape)), 180],
      outputs: ['survivalProbability', 'survivalHazard'],
      separateOutputs: ['survivalHazard'],
      readouts: ['survivalCumulativeHazard', 'survivalDensity', 'survivalConditionalYear', 'survivalLifeRemaining'],
      outputNumberOptions: { maximumSignificantDigits: 8 },
      calculate: weibullSurvival
    }],
    ['kaplan-meier-estimate', {
      fields: [
        { id: 'survivalObservations', type: 'matrix', value: '1 1\n2 0\n2 1\n3.5 1\n4 0\n6 1\n8 0\n9 1\n12 0' },
        { id: 'survivalTimePosition', value: 3, min: 1, max: 128 }
      ],
      horizontal: 'survivalTimePosition',
      domain: ({ kaplanMeierSteps }) => [1, kaplanMeierSteps?.length ?? 1],
      prepareParameters: kaplanMeierSample,
      outputs: ['survivalProbability'],
      readouts: ['survivalTime', 'survivalAtRisk', 'survivalEvents', 'survivalCensored'],
      outputNumberOptions: { maximumSignificantDigits: 9 },
      discrete: true,
      calculate: ({ kaplanMeierSteps, survivalTimePosition }) => kaplanMeierSteps?.[Math.round(survivalTimePosition) - 1] ?? {}
    }],
    ['shared-shock-survival', {
      fields: [
        { id: 'sharedFirstRate', value: 3, min: 0, max: 100, step: 0.05 },
        { id: 'sharedSecondRate', value: 5, min: 0, max: 100, step: 0.05 },
        { id: 'sharedCommonRate', value: 2, min: 0, max: 100, step: 0.05 },
        { id: 'sharedFirstTime', value: 5, min: 0, max: 30, step: 0.1 },
        { id: 'sharedSecondTime', value: 5, min: 0, max: 30, step: 0.1 }
      ],
      horizontal: 'sharedFirstTime',
      domain: () => [0, 30, 150],
      breakpoints: ({ sharedSecondTime }) => [sharedSecondTime],
      outputs: ['sharedFirstSurvival', 'sharedSecondSurvival', 'sharedJointSurvival', 'sharedBothEvents'],
      readouts: ['sharedFirstEventRate'],
      outputNumberOptions: { maximumSignificantDigits: 8 },
      calculate: sharedShockSurvival
    }],
    ['incremental-profit', {
      fields: [
        { id: 'initialOutput', type: 'number', value: 100, min: 0 },
        { id: 'nextOutput', type: 'number', value: 101, min: 0 },
        { id: 'initialSales', type: 'number', value: 1500 },
        { id: 'nextSales', type: 'number', value: 1520 },
        { id: 'initialCost', type: 'number', value: 1000 },
        { id: 'nextCost', type: 'number', value: 1010 }
      ],
      horizontal: 'nextOutput',
      domain({ initialOutput, nextOutput }) {
        const lower = nextOutput > initialOutput ? Math.min(initialOutput + 1, nextOutput) : initialOutput + 1;
        return [lower, Math.max(initialOutput + 20, nextOutput), 100];
      },
      outputs: ['marginalRevenue', 'marginalCost', 'marginalProfit'],
      readouts: ['incrementalProfitChange'],
      calculate: incrementalProfit
    }],
    ['labor-marginal-revenue-product', {
      fields: [
        laborField, capitalField, productivityField, capitalShareField, laborShareField,
        { id: 'revenuePriceIntercept', value: 20, min: 0, max: 100, step: 0.25 },
        { id: 'revenuePriceSlope', value: 0, min: 0, max: 1, step: 0.005 },
        { id: 'productionWage', value: 20, min: 0, max: 150, step: 0.25 }
      ],
      horizontal: 'productionLabor',
      domain: ({ productionLabor }) => [0.1, Math.max(40, 1.5 * productionLabor), 160],
      outputs: ['laborMarginalRevenue', 'productionWage'],
      readouts: ['productionOutput', 'productionLaborMarginal', 'revenueOutputPrice', 'marginalRevenue'],
      calculate: laborRevenueProduct
    }],
    ['solow-steady-state', {
      fields: [
        { id: 'solowCapital', value: 12, min: 0, max: 100, step: 0.1 },
        { id: 'solowCapitalElasticity', value: 0.35, min: 0.05, max: 0.85, step: 0.05 },
        { id: 'solowSavings', value: 25, min: 0, max: 80, step: 0.5 },
        { id: 'solowDepreciation', value: 5, min: 0, max: 25, step: 0.05 },
        { id: 'solowPopulationGrowth', value: 1, min: 0, max: 10, step: 0.05 },
        { id: 'solowTechnologyGrowth', value: 2, min: 0, max: 10, step: 0.05 }
      ],
      horizontal: 'solowCapital',
      domain(parameters) {
        const { solowSteadyCapital } = solowInvestment(parameters);
        return [0, Math.max(15, parameters.solowCapital, 1.6 * (solowSteadyCapital ?? 0)), 140];
      },
      breakpoints: parameters => [solowInvestment(parameters).solowSteadyCapital],
      outputs: ['solowInvestmentRate', 'solowReplacement'],
      readouts: ['solowOutput', 'solowNetInvestment', 'solowSteadyCapital', 'solowSteadyOutput'],
      calculate: solowInvestment
    }],
    ['romer-research-growth', {
      fields: [
        { id: 'romerInitialDesigns', value: 20, min: 1, max: 100, step: 1 },
        { id: 'romerResearchLabor', value: 20, min: 0, max: 50, step: 0.5 },
        { id: 'romerResearchEfficiency', value: 0.2, min: 0, max: 1, step: 0.01 },
        { id: 'romerProductionHumanCapital', value: 30, min: 0.5, max: 100, step: 0.5 },
        { id: 'romerLabor', value: 40, min: 0.5, max: 100, step: 0.5 },
        { id: 'romerInputPerDesign', value: 3, min: 0.1, max: 20, step: 0.1 },
        { id: 'romerHumanElasticity', value: 0.3, min: 0.05, max: 0.9, step: 0.05 },
        { id: 'romerLaborElasticity', value: 0.4, min: 0.05, max: 0.9, step: 0.05 },
        { id: 'growthYears', value: 12, min: 0, max: 50, step: 0.1 }
      ],
      horizontal: 'growthYears',
      domain: () => [0, 50, 180],
      outputs: ['romerDesigns', 'romerOutput'],
      separateOutputs: ['romerOutput'],
      readouts: ['romerDesignsPerYear', 'romerDesignGrowth'],
      calculate: romerResearch
    }],
    ['linear-market-equilibrium', {
      fields: [
        { id: 'marketPrice', value: 20, min: 0, max: 250, step: 0.25 },
        { id: 'demandIntercept', value: 100, min: 1, max: 300 },
        { id: 'demandSlope', value: 2, min: 0.25, max: 12, step: 0.25 },
        { id: 'supplyIntercept', value: -20, min: -200, max: 200 },
        { id: 'supplySlope', value: 4, min: 0.25, max: 12, step: 0.25 }
      ],
      horizontal: 'marketPrice',
      domain: ({ marketPrice, demandIntercept, demandSlope, supplyIntercept, supplySlope }) =>
        [0, Math.max(5, marketPrice, demandIntercept / demandSlope, -supplyIntercept / supplySlope), 140],
      breakpoints(parameters) {
        return [parameters.demandIntercept / parameters.demandSlope, -parameters.supplyIntercept / parameters.supplySlope,
          linearMarketCrossing(parameters).marketEquilibriumPrice];
      },
      outputs: ['marketDemandQuantity', 'marketSupplyQuantity'],
      readouts: ['marketEquilibriumPrice', 'marketEquilibriumQuantity', 'marketExcessDemand'],
      calculate: linearMarket
    }],
    ['linear-market-surplus', {
      fields: [
        { id: 'surplusSide', type: 'select', value: 'surplusConsumer', choices: ['surplusConsumer', 'surplusProducer'] },
        { id: 'surplusIntercept', value: 100, min: 0, max: 300, step: 0.5 },
        { id: 'surplusSlope', value: 1, min: 0, max: 10, step: 0.05 },
        { id: 'marketPrice', value: 50, min: 0, max: 300, step: 0.5 },
        { id: 'surplusQuantity', value: 50, min: 0, max: 500, step: 1 }
      ],
      horizontal: 'surplusQuantity',
      domain({ surplusQuantity, surplusSide, surplusIntercept, marketPrice, surplusSlope }) {
        const margin = (surplusIntercept - marketPrice) * (surplusSide === 'surplusConsumer' ? 1 : -1);
        const boundary = surplusSlope > 0 ? Math.max(0, margin / surplusSlope) : surplusQuantity;
        return [0, Math.max(5, surplusQuantity, Math.min(500, 1.2 * boundary)), 140];
      },
      outputs: ['surplusBoundaryPrice', 'marketPrice', 'surplusAmount'],
      separateOutputs: ['surplusAmount'],
      calculate: tradedSurplus
    }],
    ['cobb-douglas-production', {
      fields: [laborField, capitalField, productivityField, capitalShareField, laborShareField],
      horizontal: 'productionLabor',
      domain: ({ productionLabor }) => [0.1, Math.max(40, 1.5 * productionLabor), 140],
      outputs: ['productionOutput', 'productionSubstitution'],
      separateOutputs: ['productionSubstitution'],
      readouts: ['productionLaborMarginal', 'productionCapitalMarginal', 'productionReturnsToScale'],
      calculate: cobbDouglasProduction
    }],
    ['cobb-douglas-isoquant', {
      fields: [
        laborField, productivityField, capitalShareField, laborShareField,
        { id: 'productionTarget', value: 100, min: 1, max: 500 },
        { id: 'productionWage', value: 4, min: 0.25, max: 25, step: 0.25 },
        { id: 'productionRent', value: 6, min: 0.25, max: 25, step: 0.25 }
      ],
      horizontal: 'productionLabor',
      domain(parameters) {
        const optimum = costMinimizingIsoquant(parameters).isoquantOptimalLabor ?? 20;
        const selected = parameters.productionLabor;
        return [Math.max(0.01, Math.min(0.25 * optimum, selected)), Math.max(selected, 2 * optimum, 5), 160];
      },
      breakpoints: parameters => [costMinimizingIsoquant(parameters).isoquantOptimalLabor],
      outputs: ['isoquantCapital', 'isoquantCurrentCost'],
      separateOutputs: ['isoquantCurrentCost'],
      readouts: ['isoquantMinimumCost', 'isoquantOptimalLabor', 'isoquantOptimalCapital', 'productionSubstitution', 'isoquantPriceRatio'],
      calculate: costMinimizingIsoquant
    }],
    ['fixed-proportions-production', {
      fields: [
        laborField, capitalField,
        { id: 'fixedCapitalProductivity', value: 2, min: 0.1, max: 10, step: 0.1 },
        { id: 'fixedLaborProductivity', value: 3, min: 0.1, max: 10, step: 0.1 }
      ],
      horizontal: 'productionLabor',
      domain: ({ productionLabor, productionCapital, fixedCapitalProductivity, fixedLaborProductivity }) =>
        [0, Math.max(40, productionLabor, Math.min(500, 1.2 * productionCapital * fixedCapitalProductivity / fixedLaborProductivity)), 140],
      outputs: ['productionOutput'],
      calculate: ({ productionLabor, productionCapital, fixedCapitalProductivity, fixedLaborProductivity }) =>
        ({ productionOutput: Math.min(fixedCapitalProductivity * productionCapital, fixedLaborProductivity * productionLabor) })
    }],
    ['cobb-douglas-consumer-choice', {
      fields: [
        { id: 'preferenceX', value: 10, min: 0.1, max: 100, step: 0.1 },
        { id: 'preferenceY', value: 5, min: 0.1, max: 100, step: 0.1 },
        { id: 'preferenceAlpha', value: 0.5, min: 0.05, max: 1.5, step: 0.05 },
        { id: 'preferenceBeta', value: 0.5, min: 0.05, max: 1.5, step: 0.05 },
        { id: 'preferenceIncome', value: 60, min: 1, max: 300 },
        { id: 'preferencePriceX', value: 3, min: 0.25, max: 25, step: 0.25 },
        { id: 'preferencePriceY', value: 6, min: 0.25, max: 25, step: 0.25 }
      ],
      horizontal: 'preferenceX',
      domain: ({ preferenceX, preferenceIncome, preferencePriceX }) =>
        [Math.max(0.01, Math.min(preferenceX * 0.3, preferenceIncome / preferencePriceX / 8)), Math.max(preferenceX, preferenceIncome / preferencePriceX, 2), 160],
      prepareParameters: cobbUtilityProfile,
      outputs: ['preferenceIndifferenceY', 'preferenceBudgetY'],
      readouts: ['preferenceUtility', 'preferenceMarginalX', 'preferenceMarginalY', 'preferenceMRS', 'preferencePriceRatio',
        'preferenceOptimalX', 'preferenceOptimalY'],
      calculate: cobbUtility
    }],
    ['gaussian-mixture-density', {
      ...continuousDistribution,
      fields: [gaussianComponentField, distributionValue],
      prepareParameters: parameters => ({
        ...parameters, mixture: gaussianComponents(parameters.mixtureComponents)?.filter(([weight]) => weight > 0)
      }),
      domain({ mixture, distributionValue: selected }) {
        const lower = mixture?.map(([, mean, spread]) => mean - 4 * spread) ?? [-4];
        const upper = mixture?.map(([, mean, spread]) => mean + 4 * spread) ?? [4];
        return [Math.min(selected, ...lower), Math.max(selected, ...upper), 180];
      },
      readouts: ['mixtureMean', 'mixtureVariance'],
      calculate: gaussianMixture
    }],
    ['gaussian-mixture-em', {
      fields: [
        gaussianComponentField,
        { id: 'mixtureObservations', type: 'series', value: '-1.2\n-0.9\n-0.75\n-0.2\n-0.08\n0.35\n1.7\n2.1\n2.6\n3.3\n3.6' },
        { id: 'mixtureMinimumSpread', value: 0.05, min: 0.001, max: 2, step: 0.001 },
        { id: 'mixtureIteration', value: 1, min: 0, max: maximumMixtureIterations },
        { id: 'observationNumber', value: 4, min: 1, max: 128 }
      ],
      horizontal: 'mixtureIteration',
      domain: ({ mixtureHistory }) => [0, (mixtureHistory?.length ?? 1) - 1],
      prepareParameters: gaussianMixtureHistory,
      outputs: ['mixtureLogLikelihood'],
      readouts: matrixReadouts(['mixtureFittedComponents', 'mixtureResponsibilities', 'mixtureEffectiveCounts']),
      calculate({ mixtureHistory, mixtureIteration, observationNumber }) {
        const row = mixtureHistory?.[mixtureIteration];
        if (!row) return {};

        const posterior = row.responsibilities[observationNumber - 1];
        return { mixtureLogLikelihood: row.likelihood, mixtureFittedComponents: row.components,
          mixtureResponsibilities: posterior && [posterior], mixtureEffectiveCounts: [row.counts] };
      },
      outputNumberOptions: { maximumSignificantDigits: 10 }
    }],
    ['johnson-su-distribution', {
      ...continuousDistribution,
      fields: [
        { id: 'johnsonShape', value: 0.8, min: -3, max: 3, step: 0.1 },
        { id: 'johnsonStretch', value: 1.3, min: 0.3, max: 6, step: 0.05 },
        { id: 'johnsonLocation', value: 0, min: -20, max: 20, step: 0.25 },
        { id: 'johnsonScale', value: 1, min: 0.05, max: 8, step: 0.05 },
        distributionValue,
        { id: 'johnsonNormalScore', value: 0, min: -5, max: 5, step: 0.1 }
      ],
      domain({ johnsonShape, johnsonStretch, johnsonLocation, johnsonScale, distributionValue: point }) {
        const lower = johnsonTransform(-2.6, johnsonShape, johnsonStretch, johnsonLocation, johnsonScale);
        const upper = johnsonTransform(2.6, johnsonShape, johnsonStretch, johnsonLocation, johnsonScale);
        return [Math.min(point, lower), Math.max(point, upper), 180];
      },
      calculate: johnsonDistribution,
      readouts: ['johnsonTransformed', 'johnsonMean', 'johnsonVariance']
    }],
    ['normal-fit-statistics', {
      fields: [
        { id: 'fitObservations', type: 'series', value: '-2.1\n-1.75\n-1.2\n-0.52\n-0.28\n0.0\n0.33\n0.79\n0.82\n1.1\n1.6\n2.6' },
        { id: 'distributionCenter', value: 0, min: -20, max: 20, step: 0.1 },
        { id: 'distributionSpread', value: 1, min: 0.05, max: 20, step: 0.05 },
        { id: 'observationNumber', value: 6, min: 1, max: 128 }
      ],
      horizontal: 'observationNumber',
      domain: ({ normalFit }) => [1, normalFit?.length ?? 1],
      prepareParameters: normalFitSample,
      outputs: ['empiricalBefore', 'empiricalAfter', 'cumulativeProbability'],
      readouts: ['fitKsStatistic', 'fitAdStatistic', 'fitOrderedValue'],
      calculate({ normalFit, observationNumber, fitKsStatistic, fitAdStatistic }) {
        return { ...normalFit?.[observationNumber - 1], fitKsStatistic, fitAdStatistic };
      },
      outputNumberOptions: { maximumSignificantDigits: 9 }
    }],
    ['fit-information-criteria', {
      fields: [{ id: 'fitLogLikelihood', type: 'number', value: -37.2 }, fitParameterCountField, fitSampleCountField],
      horizontal: 'fitParameterCount',
      domain: () => [0, fitParameterCountField.max],
      outputs: ['varAic', 'varBic'],
      calculate({ fitLogLikelihood, fitParameterCount, fitSampleCount }) {
        if (!Number.isSafeInteger(fitParameterCount) || fitParameterCount < 0 || !Number.isSafeInteger(fitSampleCount) || fitSampleCount < 1) return {};
        const { aic, bic } = informationCriteria(fitLogLikelihood, fitParameterCount, fitSampleCount);
        return { varAic: aic, varBic: bic };
      },
      outputNumberOptions: { maximumSignificantDigits: 9 }
    }],
    ['hansen-overidentification-test', {
      fields: [
        { id: 'hansenMoments', type: 'series', value: '0.08\n0.03\n-0.015' },
        { id: 'hansenCovariance', type: 'matrix', value: '0.25 0.01 -0.02\n0.01 0.16 0.03\n-0.02 0.03 0.09' },
        { ...fitParameterCountField, max: 7 }, fitSampleCountField
      ],
      horizontal: 'fitSampleCount',
      domain: ({ fitSampleCount }) => [1, Math.max(200, fitSampleCount)],
      prepareParameters: prepareHansenTest,
      outputs: ['hansenJ'],
      readouts: ['hansenDegrees'],
      calculate({ hansenDistance, hansenDegrees, fitSampleCount }) {
        return { hansenJ: hansenDistance * fitSampleCount, hansenDegrees };
      },
      outputNumberOptions: { maximumSignificantDigits: 9 }
    }],
    ['discrete-uniform', outcomeDistributionModel(true)],
    ['discrete-outcome-distribution', outcomeDistributionModel(false)],
    ['expected-utility-lottery', {
      fields: [
        { id: 'utilityKind', type: 'select', value: 'utilitySquareRoot', choices: Object.keys(lotteryUtility) },
        { id: 'utilityPayoffs', type: 'series', value: '100\n400' },
        { id: 'utilityOutcomeWeights', type: 'series', value: '1\n1' },
        { id: 'utilityGuaranteedWealth', type: 'number', value: 225 },
        { id: 'utilityOutcomeIndex', value: 1, min: 1, max: 64 }
      ],
      prepareParameters: prepareExpectedUtility,
      horizontal: 'utilityOutcomeIndex',
      domain: ({ outcomes }) => [1, outcomes?.length ?? 1],
      outputs: ['utilityOfOutcome', 'expectedUtility', 'utilityOfGuaranteedWealth'],
      readouts: ['utilitySelectedWealth', 'utilitySelectedProbability', 'utilityExpectedWealth',
        'utilityOfExpectedWealth', 'utilityCertaintyEquivalent', 'utilityRiskPremium'],
      calculate({ utilityOutcomeIndex, outcomes, expectedUtility, utilityOfGuaranteedWealth, utilityExpectedWealth,
        utilityOfExpectedWealth, utilityCertaintyEquivalent, utilityRiskPremium }) {
        const row = outcomes?.[Math.min(outcomes.length, Math.round(utilityOutcomeIndex)) - 1];
        if (!row) return {};

        return { utilityOfOutcome: row.utilityOfOutcome, expectedUtility, utilityOfGuaranteedWealth,
          utilitySelectedWealth: row.outcomeValue, utilitySelectedProbability: row.pointProbability,
          utilityExpectedWealth, utilityOfExpectedWealth, utilityCertaintyEquivalent, utilityRiskPremium };
      },
      outputNumberOptions: { maximumSignificantDigits: 10 }
    }],
    ['jensen-expectation', {
      fields: [
        { id: 'jensenFunction', type: 'select', value: 'jensenSquare', choices: Object.keys(jensenFunctions) },
        { id: 'utilityPayoffs', type: 'series', value: '1\n4' },
        { id: 'utilityOutcomeWeights', type: 'series', value: '1\n1' },
        { id: 'jensenX', type: 'number', value: 2.5 },
        { id: 'jensenThreshold', type: 'number', value: 0 }
      ],
      horizontal: 'jensenX',
      domain({ jensenRows, jensenX }) {
        const values = jensenRows?.map(row => row.outcomeValue) ?? [0, 4];
        if (Number.isFinite(jensenX)) values.push(jensenX);
        const low = Math.min(...values);
        const high = Math.max(...values);
        return low === high ? [low - 1, high + 1, 100] : [low, high, 100];
      },
      breakpoints: ({ jensenRows, jensenMean, jensenThreshold }) =>
        [...(jensenRows?.map(row => row.outcomeValue) ?? []), jensenMean, jensenThreshold],
      outputs: ['jensenFunctionValue', 'jensenFunctionOfMean', 'jensenMeanOfFunction'],
      readouts: ['jensenMean', 'jensenDifference'],
      prepareParameters: prepareJensen,
      calculate(parameters) {
        if (!parameters.jensenRows) return {};

        const { jensenX, jensenThreshold, jensenFunction, jensenMean, jensenFunctionOfMean, jensenMeanOfFunction, jensenDifference } = parameters;
        return { jensenFunctionValue: jensenFunctions[jensenFunction](jensenX, jensenThreshold),
          jensenMean, jensenFunctionOfMean, jensenMeanOfFunction, jensenDifference };
      },
      outputNumberOptions: { maximumFractionDigits: 8 }
    }],
    ['partial-moments', partialMomentModel(false)],
    ['partial-performance-ratios', partialMomentModel(true)],
    ['wealth-utility-curve', {
      fields: [
        { id: 'utilityKind', type: 'select', value: 'utilityQuadratic', choices: ['utilityLinear', 'utilityQuadratic',
          'utilityExponential', 'utilitySquareRoot', 'utilityLogarithm', 'utilityCrra'] },
        { id: 'utilityWealth', type: 'number', value: 10 },
        { id: 'utilityA', type: 'number', value: 1, min: 0 },
        { id: 'utilityB', type: 'number', value: 0.02 }
      ],
      horizontal: 'utilityWealth',
      domain({ utilityKind, utilityWealth }) {
        const positive = utilityKind === 'utilityLogarithm' || utilityKind === 'utilityCrra';
        const selected = Number.isFinite(utilityWealth) ? utilityWealth : 10;
        return [
          positive ? Math.min(0.2, selected > 0 ? selected : 0.2)
            : utilityKind === 'utilitySquareRoot' ? 0 : Math.min(0, selected),
          Math.max(20, selected), 120
        ];
      },
      outputs: ['utilityLevel', 'utilityMarginal'],
      separateOutputs: ['utilityMarginal'],
      readouts: ['utilityAbsoluteAversion', 'utilityRelativeAversion'],
      calculate: utilityCurve,
      outputNumberOptions: { maximumSignificantDigits: 8 }
    }],
    ['expectation-properties', {
      fields: [
        { id: 'expectationX', type: 'number', value: 2 },
        { id: 'expectationY', type: 'number', value: 4 },
        { id: 'expectationXCoefficient', value: 2, min: -10, max: 10, step: 0.05 },
        { id: 'expectationYCoefficient', value: 3, min: -10, max: 10, step: 0.05 }
      ],
      horizontal: 'expectationXCoefficient',
      domain: () => [-10, 10, 100],
      outputs: ['expectedLinearCombination', 'expectedSum', 'expectedIndependentProduct'],
      calculate({ expectationX, expectationY, expectationXCoefficient, expectationYCoefficient }) {
        return {
          expectedLinearCombination: expectationXCoefficient * expectationX + expectationYCoefficient * expectationY,
          expectedSum: expectationX + expectationY, expectedIndependentProduct: expectationX * expectationY
        };
      }
    }],
    ['mean-variance-utility', {
      fields: [
        { id: 'utilityMeanReturn', value: 8, min: -30, max: 50, step: 0.1 },
        { id: 'utilityVolatility', value: 20, min: 0, max: 60, step: 0.1 },
        { id: 'utilityVarianceAversion', value: 3, min: 0, max: 20, step: 0.1 }
      ],
      horizontal: 'utilityVarianceAversion',
      domain: () => [0, 20, 100],
      outputs: ['meanVarianceUtility'],
      readouts: ['utilityPenalty'],
      calculate({ utilityMeanReturn, utilityVolatility, utilityVarianceAversion }) {
        const utilityPenalty = utilityVarianceAversion * (utilityVolatility / 100) ** 2 * 50;
        return { meanVarianceUtility: utilityMeanReturn - utilityPenalty, utilityPenalty };
      }
    }],
    ['discounted-benefit-cost', {
      fields: [
        { id: 'annualBenefitItems', type: 'series', value: '50\n20\n10' },
        { id: 'annualCostItems', type: 'series', value: '20\n5' },
        { id: 'benefitInitialCost', type: 'number', value: 100, min: 0 },
        { id: 'benefitYears', value: 10, min: 1, max: 60 },
        { id: 'benefitDiscountRate', value: 0, min: -5, max: 30, step: 0.05 }
      ],
      horizontal: 'benefitDiscountRate',
      domain: () => [-5, 30, 140],
      outputs: ['discountedBenefits', 'discountedCosts', 'benefitCostRatio'],
      separateOutputs: ['benefitCostRatio'],
      readouts: ['benefitNetValue'],
      calculate: discountedBenefitCost,
      outputNumberOptions: { maximumFractionDigits: 6 }
    }],
    ['discounted-cash-flow-value', {
      fields: [
        { id: 'valuationCashFlows', type: 'series', value: '10\n12\n15\n18\n20' },
        { id: 'valuationTerminalValue', type: 'number', value: 0 },
        { id: 'discountRate', type: 'number', value: 10, min: -99.9 }
      ],
      horizontal: 'discountRate',
      domain: ({ discountRate }) => [Math.max(-99.9, Math.min(-10, discountRate || 0)), Math.max(40, discountRate || 0), 120],
      outputs: ['valuationTotal'],
      readouts: ['valuationFlowPv', 'valuationTerminalPv'],
      calculate: discountedCashFlowValue,
      outputNumberOptions: { maximumSignificantDigits: 9 }
    }],
    ['residual-income-valuation', {
      fields: [
        { id: 'residualBookValue', type: 'number', value: 100 },
        { id: 'valuationCashFlows', label: 'residualIncomeFlows', type: 'series', value: '8\n9\n10\n11\n12' },
        { id: 'valuationTerminalValue', label: 'residualIncomeTerminal', type: 'number', value: 0 },
        { id: 'discountRate', type: 'number', value: 10, min: -99.9 }
      ],
      horizontal: 'discountRate',
      domain: ({ discountRate }) => [Math.max(-99.9, Math.min(-5, discountRate)), Math.max(30, discountRate), 120],
      outputs: ['residualEquityValue'],
      readouts: ['valuationFlowPv', 'valuationTerminalPv'],
      calculate(parameters) {
        const { valuationFlowPv, valuationTerminalPv, valuationTotal } = discountedCashFlowValue(parameters);
        return { residualEquityValue: parameters.residualBookValue + valuationTotal, valuationFlowPv, valuationTerminalPv };
      },
      outputNumberOptions: { maximumSignificantDigits: 9 }
    }],
    ['dividend-growth-value', {
      fields: [
        { id: 'dividendValuationMethod', type: 'select', value: 'dividendTwoStage', choices: ['dividendTwoStage', 'dividendHModel'] },
        { id: 'dividendLastPaid', type: 'number', value: 3.16, min: 0 },
        { id: 'dividendInitialGrowth', type: 'number', value: 6, min: -99.9 },
        { id: 'dividendHighGrowthYears', value: 5, min: 0, max: 50 },
        { id: 'dividendStableGrowth', type: 'number', value: 3, min: -99.9 },
        { id: 'dividendDiscountRate', type: 'number', value: 8, min: -99.9 }
      ],
      horizontal: 'dividendDiscountRate',
      domain({ dividendDiscountRate, dividendStableGrowth }) {
        const rate = Number.isFinite(dividendDiscountRate) ? dividendDiscountRate : 8;
        const growth = Number.isFinite(dividendStableGrowth) ? dividendStableGrowth : 3;
        const lower = rate > growth ? Math.min(rate, growth + 0.5) : growth + 0.5;
        return [lower, Math.max(rate, growth + 15), 120];
      },
      outputs: ['dividendValue'],
      readouts: ['dividendNext', 'dividendTerminalValue', 'dividendStableComponent', 'dividendGrowthComponent'],
      calculate: dividendGrowthValue,
      outputNumberOptions: { maximumSignificantDigits: 9 }
    }],
    ['equivalent-annual-annuity', annualAnnuityModel(false)],
    ['equivalent-annual-cost', annualAnnuityModel(true)],
    ['variance-swap-settlement', {
      fields: [
        { id: 'swapObservedPrices', type: 'series', value: '100\n102\n101\n99\n101.5\n100.5' },
        { id: 'swapAnnualPeriods', type: 'number', value: 252, min: 1, max: 10000, step: 1 },
        { id: 'swapVolatilityStrike', value: 25, min: 0, max: 200, step: 0.5 },
        { id: 'swapVarianceNotional', type: 'number', value: 100000, min: 0 }
      ],
      horizontal: 'swapVolatilityStrike',
      domain: () => [0, 200, 100],
      outputs: ['swapSettlement'],
      readouts: ['swapLastLogReturn', 'swapRealizedVariance', 'swapObservedVolatility', 'swapVarianceStrike'],
      prepareParameters(parameters) {
        const { swapObservedPrices } = parameters;
        if (swapObservedPrices.length < 2 || swapObservedPrices.length > 65 ||
            !swapObservedPrices.every(price => Number.isFinite(price) && price > 0)) return parameters;

        const { priceLogReturn } = window.AlgopediaCharts;
        return { ...parameters, swapReturns: swapObservedPrices.slice(1).map((price, index) => priceLogReturn(price, swapObservedPrices[index])) };
      },
      calculate({ swapReturns, swapAnnualPeriods, swapVolatilityStrike, swapVarianceNotional }) {
        if (!swapReturns || !Number.isInteger(swapAnnualPeriods)) return {};

        const { varianceSettlement } = window.AlgopediaCharts;
        const { annualizedVariance, varianceStrike, realizedVolatility, payout } =
          varianceSettlement(swapReturns, swapAnnualPeriods, swapVolatilityStrike, swapVarianceNotional);
        return {
          swapLastLogReturn: 100 * swapReturns.at(-1), swapRealizedVariance: annualizedVariance,
          swapObservedVolatility: realizedVolatility, swapVarianceStrike: varianceStrike, swapSettlement: payout
        };
      },
      outputNumberOptions: { maximumSignificantDigits: 9 }
    }],
    ['variance-swap-fair-strike', {
      fields: [
        { id: 'swapDiffusionVolatility', value: 25, min: 0, max: 150, step: 0.1 },
        { id: 'swapRiskFreeRate', type: 'number', value: 4 },
        { id: 'swapDividendYield', type: 'number', value: 1 },
        { id: 'swapAnnualPeriods', type: 'number', value: 252, min: 1, max: 10000, step: 1 }
      ],
      horizontal: 'swapDiffusionVolatility',
      domain: () => [0, 150, 120],
      outputs: ['swapContinuousVolatility', 'swapDiscreteVolatility'],
      readouts: ['swapContinuousVariance', 'swapDiscreteVariance'],
      calculate({ swapDiffusionVolatility, swapRiskFreeRate, swapDividendYield, swapAnnualPeriods }) {
        if (!(swapDiffusionVolatility >= 0 && swapAnnualPeriods > 0) || !Number.isInteger(swapAnnualPeriods)) return {};

        const swapContinuousVariance = (swapDiffusionVolatility / 100) ** 2;
        const logDrift = (swapRiskFreeRate - swapDividendYield) / 100 - swapContinuousVariance / 2;
        const swapDiscreteVariance = swapContinuousVariance + logDrift ** 2 / swapAnnualPeriods;
        return { swapContinuousVariance, swapDiscreteVariance, swapContinuousVolatility: swapDiffusionVolatility,
          swapDiscreteVolatility: 100 * Math.sqrt(swapDiscreteVariance) };
      },
      outputNumberOptions: { maximumSignificantDigits: 9 }
    }],
    ['aged-receivable-reserve', {
      fields: [
        { id: 'receivableAging', type: 'matrix', value: '50000 1\n30000 5\n20000 10\n10000 25' },
        { id: 'receivableExistingReserve', type: 'number', value: 0 },
        { id: 'receivableGroupCount', value: 4, min: 1, max: 32 }
      ],
      horizontal: 'receivableGroupCount',
      domain: ({ receivableAging }) => [1, Math.max(1, Math.min(32, receivableAging.length))],
      outputs: ['receivableTargetReserve'],
      readouts: ['receivableAdjustment'],
      prepareParameters(parameters) {
        const { receivableAging } = parameters;
        const count = receivableAging.length;
        if (count < 1 || count > 32 || !matrixMatches(receivableAging, count, 2) ||
            receivableAging.some(([amount, rate]) => amount < 0 || rate < 0 || rate > 100)) return parameters;

        return { ...parameters, receivableLosses: receivableAging.map(([amount, rate]) => amount * (rate / 100)) };
      },
      calculate({ receivableLosses, receivableExistingReserve, receivableGroupCount }) {
        if (!receivableLosses || !(receivableGroupCount > 0 && receivableGroupCount <= receivableLosses.length)) return {};

        const receivableTargetReserve = receivableLosses.slice(0, receivableGroupCount).reduce((total, loss) => total + loss, 0);
        return { receivableTargetReserve, receivableAdjustment: receivableTargetReserve - receivableExistingReserve };
      },
      outputNumberOptions: { maximumFractionDigits: 4 }
    }],
    ['real-gdp-growth', {
      fields: [
        { id: 'previousNominalGdp', type: 'number', value: 500, min: 0 },
        { id: 'currentNominalGdp', type: 'number', value: 550, min: 0 },
        { id: 'previousGdpDeflator', type: 'number', value: 100, min: 0 },
        { id: 'currentGdpDeflator', type: 'number', value: 105, min: 0 }
      ],
      horizontal: 'currentGdpDeflator',
      domain({ currentGdpDeflator }) {
        const point = Number.isFinite(currentGdpDeflator) && currentGdpDeflator > 0 ? currentGdpDeflator : 100;
        return [Math.min(60, point), Math.max(200, point), 120];
      },
      outputs: ['currentRealGdp', 'realGdpChange', 'nominalGdpChange'],
      separateOutputs: ['realGdpChange', 'nominalGdpChange'],
      readouts: ['previousRealGdp'],
      calculate: realGdpGrowth,
      outputNumberOptions: { maximumFractionDigits: 6 }
    }],
    ['continuous-uniform', {
      ...continuousDistribution,
      fields: [
        { id: 'uniformLower', type: 'number', value: 0 },
        { id: 'uniformUpper', type: 'number', value: 10 },
        { ...distributionValue, value: 5 }
      ],
      domain({ uniformLower, uniformUpper, distributionValue: point }) {
        const span = uniformUpper - uniformLower;
        if (!Number.isFinite(span) || span <= 0) return [0, 1, 1];

        const selected = Number.isFinite(point) ? point : uniformLower;
        const left = Math.min(uniformLower - span / 4, selected);
        const right = Math.max(uniformUpper + span / 4, selected);
        return Number.isFinite(right - left) ? [left, right, 120] : [uniformLower, uniformUpper, 120];
      },
      breakpoints({ uniformLower, uniformUpper }) {
        const edge = Math.max((uniformUpper - uniformLower) * 1e-10,
          Math.abs(uniformLower) * Number.EPSILON, Math.abs(uniformUpper) * Number.EPSILON);
        return [uniformLower - edge, uniformLower, uniformUpper, uniformUpper + edge];
      },
      readouts: ['outcomeMean', 'outcomeVariance', 'outcomeDeviation'],
      calculate({ uniformLower, uniformUpper, distributionValue: point }) {
        const width = uniformUpper - uniformLower;
        if (!(width > 0 && Number.isFinite(width) && Number.isFinite(point))) return {};

        const position = Math.max(0, Math.min(1, (point - uniformLower) / width));
        const outcomeDeviation = width / Math.sqrt(12);
        return {
          probabilityDensity: point >= uniformLower && point <= uniformUpper ? 1 / width : 0,
          cumulativeProbability: position,
          outcomeMean: uniformLower / 2 + uniformUpper / 2,
          outcomeVariance: outcomeDeviation ** 2, outcomeDeviation
        };
      }
    }],
    ['hypergeometric-distribution', discreteDistribution([
      { id: 'populationSize', value: 50, min: 1, max: maximumEventCount },
      { id: 'populationSuccesses', value: 15, min: 0, max: maximumEventCount },
      { id: 'sampleDraws', value: 10, min: 0, max: maximumEventCount },
      { ...eventCount, value: 3 }
    ], ({ populationSuccesses, sampleDraws, eventCount }) => [0, Math.max(1, Math.min(populationSuccesses, sampleDraws), eventCount)],
    hypergeometricDistribution)],
    ['conditional-counts', {
      fields: [
        { id: 'givenEventCount', type: 'number', value: 400, min: 0, step: 1 },
        { id: 'jointEventCount', type: 'number', value: 200, min: 0, step: 1 }
      ],
      horizontal: 'jointEventCount', outputs: ['conditionalEventProbability'],
      domain: ({ givenEventCount }) => [0, Math.max(1, givenEventCount), 1],
      outputNumberOptions: { maximumFractionDigits: 6 },
      calculate({ givenEventCount, jointEventCount }) {
        return { conditionalEventProbability: Number.isSafeInteger(givenEventCount) && Number.isSafeInteger(jointEventCount) &&
          givenEventCount > 0 && jointEventCount >= 0 && jointEventCount <= givenEventCount
          ? jointEventCount / givenEventCount : undefined };
      }
    }],
    ['joint-probabilities', {
      fields: [
        { id: 'probabilityTable', type: 'matrix', value: '20 10 0\n10 30 10\n0 10 10' },
        { id: 'probabilityRow', value: 1, min: 1, max: 12 },
        { id: 'probabilityColumn', value: 1, min: 1, max: 12 }
      ],
      horizontal: 'probabilityRow',
      domain: ({ probabilityTable }) => [1, Math.max(1, Math.min(12, probabilityTable.length))],
      outputs: ['jointCellProbability', 'rowMarginalProbability', 'rowGivenColumn', 'columnGivenRow'],
      readouts: ['columnMarginalProbability', 'productOfMarginals'],
      discrete: true, outputNumberOptions: { maximumFractionDigits: 6 },
      calculate: jointProbabilities
    }],
    ['event-union', {
      fields: [
        { id: 'eventsOnlyA', type: 'number', value: 12, min: 0 },
        { id: 'eventsOnlyB', type: 'number', value: 3, min: 0 },
        { id: 'eventsBoth', type: 'number', value: 1, min: 0 },
        { id: 'eventsNeither', type: 'number', value: 36, min: 0 }
      ],
      horizontal: 'eventsBoth', outputs: ['eventUnion', 'eventIntersection', 'eventExclusive'],
      readouts: ['eventProbabilityA', 'eventProbabilityB', 'eventComplement'],
      domain: ({ eventsOnlyA, eventsOnlyB, eventsBoth }) =>
        [0, Math.max(1, eventsOnlyA, eventsOnlyB, eventsBoth) * 1.5, 100],
      calculate: unionProbabilities, outputNumberOptions: { maximumFractionDigits: 8 }
    }],
    ['factor-expected-return', factorModel(true, false)],
    ['factor-realized-return', factorModel(true, true)],
    ['factor-linear-prediction', factorModel(false, true)],
    ['logistic-regression', binaryResponseModel(score => {
      const scale = Math.exp(-Math.abs(score));
      return score >= 0 ? 1 / (1 + scale) : scale / (1 + scale);
    })],
    ['probit-regression', binaryResponseModel(normalCdf)],
    ['poisson-regression', poissonRegression()],
    ['polynomial-regression', {
      fields: [
        { id: 'polynomialCoefficients', type: 'series', value: '4\n0.6\n-0.15' },
        { id: 'polynomialDegree', value: 2, min: 0, max: 20 },
        { id: 'polynomialInput', type: 'number', value: 2 },
        { id: 'factorResidualValue', type: 'number', value: 0 }
      ],
      outputs: ['factorFittedValue'],
      readouts: ['factorObservedValue'],
      horizontal: 'polynomialInput',
      domain: ({ polynomialInput }) => predictorDomain(polynomialInput),
      calculate({ polynomialCoefficients, polynomialDegree, polynomialInput, factorResidualValue }) {
        if (!Number.isSafeInteger(polynomialDegree) || polynomialDegree < 0 || polynomialDegree > 20 ||
            !validSample(polynomialCoefficients) || polynomialDegree >= polynomialCoefficients.length ||
            !Number.isFinite(polynomialInput)) return {};

        const fitted = polynomialValue(polynomialCoefficients.slice(0, polynomialDegree + 1), polynomialInput);
        return { factorFittedValue: fitted, factorObservedValue: fitted + factorResidualValue };
      },
      outputNumberOptions: { maximumFractionDigits: 8 }
    }],
    ['joint-entropy', {
      fields: [
        { id: 'entropyWeights', type: 'matrix', value: '20 10\n10 60' },
        { id: 'entropyFirstMultiplier', value: 1, min: 0, max: 4, step: 0.05 }
      ],
      horizontal: 'entropyFirstMultiplier', outputs: ['entropyJoint', 'entropyX', 'entropyY'],
      readouts: ['entropyXGivenY', 'entropyYGivenX', 'mutualInformation'],
      domain: () => [0, 4, 80],
      calculate: ({ entropyWeights, entropyFirstMultiplier }) =>
        window.AlgopediaCharts.jointDiscreteEntropy(entropyWeights, entropyFirstMultiplier),
      outputNumberOptions: { maximumFractionDigits: 8 }
    }],
    ['spearman-rank', {
      fields: [
        { id: 'rankPairs', type: 'matrix', value: '1 4\n2 9\n2 7\n5 2\n8 1' },
        { id: 'rankCount', value: 5, min: 2, max: 64 }
      ],
      horizontal: 'rankCount', outputs: ['returnSpearman'],
      domain: ({ rankPairs }) => [2, Math.max(2, Math.min(64, rankPairs.length))],
      outputNumberOptions: { maximumFractionDigits: 6 },
      calculate({ rankPairs, rankCount }) {
        const count = Math.round(rankCount);
        return { returnSpearman: count >= 2 && count <= rankPairs.length && rankPairs.length <= 64
          ? window.AlgopediaCharts.spearmanCorrelation(rankPairs.slice(0, count))
          : undefined };
      }
    }],
    ['descriptive-statistics', {
      fields: [sampleInput, sampleCount], horizontal: 'sampleCount', domain: sampleDomain,
      outputs: ['summaryMean', 'summaryMedian', 'summaryDeviation', 'summaryPopulationDeviation'],
      readouts: {
        ...sampleReadouts,
        summaryModes: ({ result, numbers }) => result.summaryModes?.map(value => numbers.format(value)).join(' · ') || '—'
      },
      calculate: sampleStatistics, outputNumberOptions: { maximumSignificantDigits: 8 }
    }],
    ['bivariate-normal-density', bivariateNormalModel(false)],
    ['bivariate-normal-cdf', bivariateNormalModel(true)],
    ['gaussian-copula-cdf', {
      fields: [
        { id: 'copulaU', value: 0.6, min: 0, max: 1, step: 0.01 },
        { id: 'copulaV', value: 0.8, min: 0, max: 1, step: 0.01 },
        { id: 'jointCorrelation', value: 0.6, min: -0.99, max: 0.99, step: 0.01 }
      ],
      horizontal: 'copulaU',
      domain: () => [0, 1, 100],
      outputs: ['copulaJointProbability', 'copulaIndependentProbability'],
      calculate({ copulaU: u, copulaV: v, jointCorrelation: correlation }) {
        if (!(u >= 0 && u <= 1 && v >= 0 && v <= 1 && Math.abs(correlation) < 1)) return {};

        const copulaIndependentProbability = u * v;
        const copulaJointProbability = u === 0 || v === 0 || u === 1 || v === 1 || correlation === 0
          ? copulaIndependentProbability
          : bivariateNormalCdf(normalQuantile(u), normalQuantile(v), correlation);
        return { copulaJointProbability, copulaIndependentProbability };
      },
      outputNumberOptions: { maximumFractionDigits: 8 }
    }],
    ['hp-filter', hodrickPrescottModel(false)],
    ['hp-output-gap', hodrickPrescottModel(true)],
    ['vwap-sample', {
      fields: [
        { id: 'vwapTrades', type: 'matrix', value: '100 200\n101 150\n102 300\n103 100\n104 250' },
        { id: 'vwapPeriod', value: 5, min: 1, max: 64 }
      ],
      horizontal: 'vwapPeriod', outputs: ['vwapAverage'], readouts: ['vwapTotalVolume', 'vwapTotalValue'],
      domain: ({ vwapTrades }) => [1, Math.max(1, Math.min(64, vwapTrades.length))],
      calculate({ vwapTrades, vwapPeriod }) {
        const count = Math.round(vwapPeriod);
        if (!Number.isSafeInteger(count) || count < 1 || count > vwapTrades.length || vwapTrades.length > 64 ||
            !vwapTrades.every(row => row.length === 2 && row.every(Number.isFinite) && row[0] > 0 && row[1] >= 0)) return {};

        let vwapTotalVolume = 0;
        let vwapTotalValue = 0;
        for (const [price, volume] of vwapTrades.slice(0, count)) {
          vwapTotalVolume += volume;
          vwapTotalValue += price * volume;
        }
        return {
          vwapTotalVolume, vwapTotalValue, vwapAverage: vwapTotalVolume > 0 ? vwapTotalValue / vwapTotalVolume : undefined
        };
      }, outputNumberOptions: { maximumFractionDigits: 6 }
    }],
    ['quartile-halves', {
      fields: [{ ...sampleInput, value: '6\n47\n49\n15\n48\n16\n51\n22\n5\n18\n17' }, { ...sampleCount, value: 11, min: 2 }],
      horizontal: 'sampleCount', domain: parameters => [2, Math.max(2, sampleDomain(parameters)[1])],
      outputs: ['summaryLowerQuartile', 'summaryMedian', 'summaryUpperQuartile'], readouts: ['summaryInterquartileRange'],
      calculate({ sampleObservations, sampleCount }) {
        const sorted = samplePrefix(sampleObservations, sampleCount).sort((first, second) => first - second);
        const half = Math.floor(sorted.length / 2);
        if (!half) return {};

        const lower = sampleQuantile(sorted.slice(0, half), 0.5);
        const upper = sampleQuantile(sorted.slice(-half), 0.5);
        return {
          summaryLowerQuartile: lower, summaryMedian: sampleQuantile(sorted, 0.5), summaryUpperQuartile: upper,
          summaryInterquartileRange: upper - lower
        };
      }, outputNumberOptions: { maximumSignificantDigits: 8 }
    }],
    ['sample-quantiles', {
      fields: [sampleInput, { id: 'selectedPercentile', value: 50, min: 0, max: 100, step: 0.25 }],
      horizontal: 'selectedPercentile', outputs: ['summaryQuantile'],
      readouts: ['summaryLowerQuartile', 'summaryMedian', 'summaryUpperQuartile', 'summaryInterquartileRange', 'summaryMedianDeviation'],
      domain: () => [0, 100, 100],
      breakpoints: ({ sampleObservations }) => {
        const intervals = Math.min(64, sampleObservations.length) - 1;
        return intervals > 0 ? Array.from({ length: intervals - 1 }, (_, index) => 100 * (index + 1) / intervals) : [];
      },
      calculate: sampleQuantiles, outputNumberOptions: { maximumSignificantDigits: 8 }
    }],
    ['interpolated-order-statistic', {
      fields: [
        { ...sampleInput, value: '2\n7\n15\n22\n27\n33\n38\n41\n45\n50' },
        { id: 'quantileMethod', type: 'select', value: 'weibullQuantile', choices: ['weibullQuantile', 'defaultLinearQuantile'] },
        { id: 'selectedPercentile', value: 10, min: 0, max: 100, step: 0.25 }
      ],
      horizontal: 'selectedPercentile', outputs: ['summaryQuantile'],
      readouts: ['quantileRawRank', 'quantileLowerValue', 'quantileUpperValue', 'quantileFraction'],
      domain: () => [0, 100, 100],
      prepareParameters(parameters) {
        return { ...parameters, sortedQuantileSample: validSample(parameters.sampleObservations)
          ? parameters.sampleObservations.slice().sort((a, b) => a - b) : undefined };
      },
      breakpoints({ sortedQuantileSample, quantileMethod }) {
        const size = sortedQuantileSample?.length ?? 0;
        if (size < 2) return [];

        return quantileMethod === 'weibullQuantile'
          ? Array.from({ length: size }, (_, index) => 100 * (index + 1) / (size + 1))
          : Array.from({ length: size - 2 }, (_, index) => 100 * (index + 1) / (size - 1));
      },
      calculate: interpolatedSampleQuantile,
      outputNumberOptions: { maximumFractionDigits: 8 }
    }],
    ['sample-performance-ratios', {
      fields: [
        { ...sampleInput, label: 'performanceSampleReturns', value: '1.2\n0.8\n1.5\n-0.5\n0.6\n1.3\n1.1\n-0.2\n1.4\n0.9\n1.0\n1.7' },
        { ...sampleCount, value: 12, min: 1 },
        { id: 'performanceRiskFree', type: 'number', value: 100 * Math.expm1(Math.log1p(0.02) / 12) },
        { id: 'performanceTarget', type: 'number', value: 0 }
      ],
      horizontal: 'sampleCount',
      domain: sampleDomain,
      outputs: ['performanceSharpeRatio', 'performanceSortinoRatio'],
      readouts: ['performanceMeanReturn', 'performanceMeanExcess', 'performanceLastExcess',
        'performanceStandardDeviation', 'performanceDownsideDeviation'],
      calculate: samplePerformanceRatios,
      outputNumberOptions: { maximumFractionDigits: 8 }
    }],
    ['paired-sample-statistics', {
      fields: [pairedField, pairCountField,
        { id: 'pairVarianceConvention', type: 'select', value: 'pairSampleVariance', choices: ['pairSampleVariance', 'pairPopulationVariance'] }],
      horizontal: 'pairedSampleCount',
      domain: pairDomain,
      prepareParameters: preparePairSample,
      outputs: ['pairPearson', 'pairCovariance'],
      separateOutputs: ['pairCovariance'],
      readouts: ['pairFirstMean', 'pairSecondMean', 'pairFirstDeviation', 'pairSecondDeviation'],
      calculate: pairedSampleStatistics,
      outputNumberOptions: { maximumSignificantDigits: 9 }
    }],
    ['covariance-transformation', {
      fields: [pairedField,
        { id: 'pairFirstScale', value: 2, min: -5, max: 5, step: 0.05 },
        { id: 'pairSecondScale', type: 'number', value: 3 },
        { id: 'pairFirstShift', type: 'number', value: 4 },
        { id: 'pairSecondShift', type: 'number', value: -2 }],
      horizontal: 'pairFirstScale',
      domain: () => [-5, 5, 100],
      prepareParameters(parameters) {
        const { pairedObservations, validPairs } = preparePairSample(parameters);
        const statistics = validPairs ? window.AlgopediaCharts.pairedMoments(pairedObservations) : null;
        return { ...parameters, originalCovariance: statistics ? statistics.cross / (statistics.count - 1) : undefined };
      },
      outputs: ['pairCovariance', 'pairTransformedCovariance'],
      calculate({ originalCovariance, pairFirstScale, pairSecondScale, pairFirstShift, pairSecondShift }) {
        return Number.isFinite(pairFirstShift) && Number.isFinite(pairSecondShift) ? { pairCovariance: originalCovariance,
          pairTransformedCovariance: originalCovariance * pairFirstScale * pairSecondScale } : {};
      },
      outputNumberOptions: { maximumSignificantDigits: 9 }
    }],
    ['sample-covariance-matrix', {
      fields: [
        { ...pairedField, label: 'pairMatrixObservations', value: '1.5 1 -2\n3 2 4\n-2 -1 1\n4 5 2\n2 1 -1' },
        { id: 'pairVarianceConvention', type: 'select', value: 'pairSampleVariance', choices: ['pairSampleVariance', 'pairPopulationVariance'] },
        { id: 'pairMatrixRow', value: 1, min: 1, max: 8 },
        { id: 'pairMatrixColumn', value: 2, min: 1, max: 8 }
      ],
      horizontal: 'pairMatrixColumn',
      domain: ({ pairCovarianceMatrix }) => [1, pairCovarianceMatrix?.length ?? 1],
      prepareParameters: prepareCovarianceTable,
      outputs: ['pairCovariance', 'pairPearson'],
      separateOutputs: ['pairCovariance'],
      readouts: matrixReadouts(['pairCovarianceMatrix', 'pairCorrelationMatrix']),
      discrete: true,
      calculate({ pairCovarianceMatrix, pairCorrelationMatrix, pairMatrixRow, pairMatrixColumn }) {
        if (!pairCovarianceMatrix) return {};

        const row = Math.min(pairCovarianceMatrix.length, pairMatrixRow) - 1;
        const col = Math.min(pairCovarianceMatrix.length, pairMatrixColumn) - 1;
        return { pairCovariance: pairCovarianceMatrix[row][col], pairPearson: pairCorrelationMatrix[row][col],
          pairCovarianceMatrix, pairCorrelationMatrix };
      },
      outputNumberOptions: { maximumSignificantDigits: 8 }
    }],
    ['principal-components-sample', {
      fields: [
        { ...pairedField, label: 'pcaObservations', value: '1 2 0\n2 3 1\n4 3 -1\n7 6 2\n5 5 0\n-1 0 2' },
        { id: 'pcaObservation', value: 4, min: 1, max: 64 },
        { id: 'pcaComponent', value: 1, min: 1, max: 8 },
        { id: 'pcaScaling', type: 'select', value: 'pcaCovarianceScaling', choices: ['pcaCovarianceScaling', 'pcaCorrelationScaling'] }
      ],
      horizontal: 'pcaObservation',
      domain: ({ pcaScores }) => [1, pcaScores?.length ?? 1],
      prepareParameters: preparePrincipalComponents,
      outputs: ['pcaScore'],
      readouts: {
        ...matrixReadouts(['pcaAnalysisMatrix', 'pcaLoadings', 'pcaEigenvalues']),
        pcaVariance: ({ result, numbers }) => Number.isFinite(result.pcaVariance) ? numbers.format(result.pcaVariance) : '—',
        pcaVarianceShare: ({ result, numbers }) => Number.isFinite(result.pcaVarianceShare) ? numbers.format(result.pcaVarianceShare) : '—'
      },
      calculate({ pcaAnalysisMatrix, pcaScores, pcaLoadings, pcaVariances, pcaShares, pcaObservation, pcaComponent }) {
        if (!pcaScores) return {};

        const index = pcaComponent - 1;
        return { pcaScore: pcaScores[pcaObservation - 1]?.[index], pcaAnalysisMatrix, pcaLoadings, pcaEigenvalues: [pcaVariances],
          pcaVariance: pcaVariances[index], pcaVarianceShare: pcaShares[index] };
      },
      outputNumberOptions: { maximumSignificantDigits: 8 }
    }],
    ['partial-correlation', {
      fields: [
        { id: 'pairCorrelationXY', value: 0.7, min: -1, max: 1, step: 0.01 },
        { id: 'pairCorrelationXZ', value: 0.6, min: -1, max: 1, step: 0.01 },
        { id: 'pairCorrelationYZ', value: 0.5, min: -1, max: 1, step: 0.01 }
      ],
      horizontal: 'pairCorrelationXY',
      domain: () => [-1, 1, 100],
      breakpoints: ({ pairCorrelationXZ: xz, pairCorrelationYZ: yz }) => {
        const width = Math.sqrt((1 - xz ** 2) * (1 - yz ** 2));
        return [xz * yz - width, xz * yz + width];
      },
      outputs: ['pairPartialCorrelation'],
      calculate: partialCorrelation,
      outputNumberOptions: { maximumSignificantDigits: 8 }
    }],
    ['ar1-sample-path', {
      fields: [
        { id: 'arPathInitial', type: 'number', value: 10 },
        { id: 'arPathIntercept', type: 'number', value: 0 },
        { id: 'arPathCoefficient', value: 1, min: -2, max: 2, step: 0.01 },
        { id: 'arPathShocks', type: 'series', value: '1\n-0.3\n0.8\n-0.7\n0.4\n0.3\n-0.2\n0.9' },
        { id: 'arPathTime', value: 5, min: 0, max: 64 }
      ],
      horizontal: 'arPathTime',
      domain: ({ arPathValues }) => [0, arPathValues ? arPathValues.length - 1 : 0],
      prepareParameters(parameters) {
        const { arPathInitial, arPathIntercept, arPathCoefficient, arPathShocks } = parameters;
        if (!Number.isFinite(arPathInitial) || !Number.isFinite(arPathIntercept) || !validSample(arPathShocks)) return parameters;

        const arPathValues = [arPathInitial];
        for (const shock of arPathShocks) arPathValues.push(arPathIntercept + arPathCoefficient * arPathValues.at(-1) + shock);
        return { ...parameters, arPathValues };
      },
      outputs: ['arPathValue'],
      readouts: ['arPathChange', 'arPathLongRunMean'],
      calculate({ arPathValues, arPathTime, arPathCoefficient, arPathIntercept }) {
        if (!arPathValues || arPathTime >= arPathValues.length) return {};

        return { arPathValue: arPathValues[arPathTime], arPathChange: arPathValues[arPathTime] - arPathValues[arPathTime - 1],
          arPathLongRunMean: Math.abs(arPathCoefficient) < 1 ? arPathIntercept / (1 - arPathCoefficient) : undefined };
      },
      outputNumberOptions: { maximumSignificantDigits: 9 }
    }],
    ['adf-unit-root-test', unitRootTestModel('adf')],
    ['kpss-stationarity-test', unitRootTestModel('kpss')],
    ['pp-unit-root-test', unitRootTestModel('pp')],
    ['zivot-andrews-test', {
      fields: [
        unitRootSample, rootTestLags,
        { id: 'rootBreakMode', type: 'select', value: 'rootBothBreaks', choices: ['rootLevelBreak', 'rootTrendBreak', 'rootBothBreaks'] },
        { id: 'rootBreakPosition', value: 15, min: 1, max: 128 }
      ],
      horizontal: 'rootBreakPosition',
      domain: ({ rootBreakTest }) => [rootBreakTest?.start ?? 1, rootBreakTest?.end ?? 1],
      prepareParameters(parameters) {
        const { rootSample, rootTestLags, rootBreakMode } = parameters;
        if (rootSample.length > 128 || !rootSample.every(Number.isFinite)) return parameters;
        return { ...parameters, rootBreakTest: window.AlgopediaCharts.zivotAndrews(rootSample, rootTestLags, rootBreakMode) };
      },
      outputs: ['rootBreakCandidateStatistic', 'rootCritical5'],
      readouts: ['rootTestStatistic', 'rootBestBreak', 'rootCritical1', 'rootCritical10'],
      calculate({ rootBreakTest, rootBreakPosition }) {
        if (!rootBreakTest?.statistics) return {};
        const { statistic, breakPosition, start, statistics, criticalValues } = rootBreakTest;
        const [rootCritical1, rootCritical5, rootCritical10] = criticalValues;
        return { rootBreakCandidateStatistic: statistics[rootBreakPosition - start],
          rootTestStatistic: statistic, rootBestBreak: breakPosition, rootCritical1, rootCritical5, rootCritical10 };
      },
      outputNumberOptions: { maximumSignificantDigits: 9 }
    }],
    ['engle-granger-cointegration', {
      fields: [
        { ...pairedField, value: '9 4\n10.7 5\n13.6 6\n13.7 6\n15.8 7\n19.3 9\n20.3 9\n21.6 10\n19.1 9\n22 10\n24.3 11\n27.1 13\n26.9 13\n29.2 14\n30.4 14\n33.7 16' },
        rootTestLags, { id: 'observationNumber', value: 12, min: 1, max: 64 }
      ],
      horizontal: 'observationNumber',
      domain: ({ rootEngleGranger }) => [1, rootEngleGranger?.residuals.length ?? 1],
      prepareParameters: engleGrangerSample,
      outputs: ['rootCointegrationResidual'],
      readouts: ['rootHedgeRatio', 'rootHedgeIntercept', 'rootTestStatistic', 'rootCritical1', 'rootCritical5', 'rootCritical10'],
      calculate({ rootEngleGranger, observationNumber }) {
        if (!rootEngleGranger) return {};

        return { ...rootEngleGranger, rootCointegrationResidual: rootEngleGranger.residuals[observationNumber - 1] };
      },
      outputNumberOptions: { maximumSignificantDigits: 9 }
    }],
    ['paired-active-returns', {
      fields: [{ ...pairedField, label: 'pairReturnObservations' }, pairCountField],
      horizontal: 'pairedSampleCount',
      domain: pairDomain,
      prepareParameters: preparePairSample,
      outputs: ['activeTrackingError', 'activeInformationRatio'],
      separateOutputs: ['activeInformationRatio'],
      readouts: ['activeAverageReturn'],
      calculate(parameters) {
        const pairs = pairSample(parameters);
        if (!pairs) return {};

        const { mean, trackingError, informationRatio } = window.AlgopediaCharts.activeReturnStatistics(pairs);
        return { activeAverageReturn: mean, activeTrackingError: trackingError, activeInformationRatio: informationRatio };
      },
      outputNumberOptions: { maximumSignificantDigits: 8 }
    }],
    ['market-capture-ratios', {
      fields: [{ ...pairedField, label: 'pairReturnObservations' }, pairCountField,
        { id: 'captureMethod', type: 'select', value: 'captureGeometric', choices: ['captureGeometric', 'captureArithmetic'] }],
      horizontal: 'pairedSampleCount',
      domain: pairDomain,
      prepareParameters: preparePairSample,
      outputs: ['upsideCapture', 'downsideCapture'],
      readouts: ['captureUpCount', 'captureDownCount'],
      calculate: captureRatios,
      outputNumberOptions: { maximumSignificantDigits: 8 }
    }],
    ['portfolio-active-share', {
      fields: [
        { ...pairedField, label: 'pairWeightObservations', value: '40 30\n30 50\n30 20' },
        { id: 'allocationAsset', value: 1, min: 1, max: 64 }
      ],
      horizontal: 'allocationAsset',
      domain: ({ activeContributions }) => [1, activeContributions?.length ?? 1],
      prepareParameters(parameters) {
        const { pairedObservations } = parameters;
        const count = pairedObservations.length;
        if (count < 1 || count > 64 || !matrixMatches(pairedObservations, count, 2) ||
            pairedObservations.some(row => row.some(weight => weight < 0))) return parameters;

        const total = column => pairedObservations.reduce((sum, row) => sum + row[column], 0);
        if ([0, 1].some(column => Math.abs(total(column) - 100) > 1e-8)) return parameters;

        const activeContributions = pairedObservations.map(([portfolio, benchmark]) => Math.abs(portfolio - benchmark) / 2);
        return { ...parameters, activeContributions, activeShare: activeContributions.reduce((sum, weight) => sum + weight, 0) };
      },
      outputs: ['portfolioActiveContribution', 'portfolioActiveShare'],
      discrete: true,
      calculate({ activeShare, activeContributions, allocationAsset }) {
        if (!activeContributions) return {};

        return { portfolioActiveShare: activeShare,
          portfolioActiveContribution: activeContributions[Math.min(allocationAsset, activeContributions.length) - 1] };
      },
      outputNumberOptions: { maximumSignificantDigits: 8 }
    }],
    ['equity-drawdown', {
      fields: [
        { id: 'equityPath', type: 'series', value: '100\n120\n90\n105\n130' },
        { id: 'equityPoint', value: 5, min: 1, max: 64 }
      ],
      outputs: ['equityDrawdown'],
      readouts: ['equityPeak', 'equityMaxDrawdown', 'equityDrawdownAge', 'equityLongestRecovery'],
      horizontal: 'equityPoint',
      domain: ({ equityPath }) => [1, Math.max(1, Math.min(64, equityPath.length))],
      discrete: true,
      calculate({ equityPath, equityPoint }) {
        const path = samplePrefix(equityPath, equityPoint);
        if (!validSample(path) || path[0] <= 0 || path.some(value => value < 0)) return {};
        let peak = path[0];
        let peakIndex = 0;
        let maximumDrawdown = 0;
        let longestRecovery = 0;
        for (let index = 1; index < path.length; index++) {
          const equity = path[index];
          if (equity >= peak) {
            if (path[index - 1] < peak) longestRecovery = Math.max(longestRecovery, index - peakIndex);
            peak = equity;
            peakIndex = index;
          } else {
            maximumDrawdown = Math.max(maximumDrawdown, 100 * (1 - equity / peak));
          }
        }
        return {
          equityDrawdown: 100 * (path.at(-1) / peak - 1),
          equityPeak: peak,
          equityMaxDrawdown: maximumDrawdown,
          equityDrawdownAge: path.length - 1 - peakIndex,
          equityLongestRecovery: longestRecovery
        };
      }
    }],
    ['trade-outcome-summary', {
      fields: [
        { id: 'tradeOutcomes', type: 'series', value: '3\n3\n3\n3\n-1\n-1\n-1\n-1\n-1\n-1' },
        { id: 'tradeOutcomeCount', value: 10, min: 1, max: 64 }
      ],
      outputs: ['tradeWinRate'],
      readouts: ['tradeProfitFactor', 'tradeNetProfit'],
      horizontal: 'tradeOutcomeCount',
      domain: ({ tradeOutcomes }) => [1, Math.max(1, Math.min(64, tradeOutcomes.length))],
      discrete: true,
      calculate({ tradeOutcomes, tradeOutcomeCount }) {
        const results = samplePrefix(tradeOutcomes, tradeOutcomeCount);
        if (!validSample(results)) return {};
        let gains = 0;
        let losses = 0;
        let wins = 0;
        for (const result of results) {
          if (result > 0) {
            gains += result;
            wins++;
          } else {
            losses -= result;
          }
        }
        return {
          tradeWinRate: 100 * wins / results.length,
          tradeProfitFactor: losses ? gains / losses : undefined,
          tradeNetProfit: gains - losses
        };
      }
    }],
    ['execution-cost', {
      fields: [
        { id: 'orderNotional', type: 'number', value: 1000, min: 0, max: 1000000000 },
        { id: 'feeBasisPoints', value: 10, min: 0, max: 100, step: 1 },
        { id: 'executionBasisPoints', value: 5, min: -30, max: 100, step: 1 }
      ],
      outputs: ['orderTotalCost'],
      readouts: ['orderFeeCost', 'orderPriceCost'],
      horizontal: 'feeBasisPoints',
      domain: () => [0, 100],
      calculate({ orderNotional, feeBasisPoints, executionBasisPoints }) {
        const fee = orderNotional * feeBasisPoints / 10000;
        const price = orderNotional * executionBasisPoints / 10000;
        return { orderFeeCost: fee, orderPriceCost: price, orderTotalCost: fee + price };
      }
    }],
    ['z-score-sample', zScoreSampleModel()],
    ['sample-shape', {
      fields: [{ ...sampleInput, value: '1\n2\n2\n3\n9\n4' }, { ...sampleCount, value: 6, min: 2 }],
      horizontal: 'sampleCount', domain: parameters => [2, Math.max(2, sampleDomain(parameters)[1])],
      outputs: ['summarySkewness', 'summaryAdjustedSkewness', 'summaryExcessKurtosis', 'summaryAdjustedExcess'],
      readouts: ['summaryPearsonKurtosis'],
      calculate({ sampleObservations, sampleCount }) {
        const values = samplePrefix(sampleObservations, sampleCount);
        const { skewness, kurtosis, excess, adjustedSkewness, adjustedExcess } = window.AlgopediaCharts.shapeMoments(values);
        return {
          summarySkewness: skewness, summaryAdjustedSkewness: adjustedSkewness, summaryPearsonKurtosis: kurtosis,
          summaryExcessKurtosis: excess, summaryAdjustedExcess: adjustedExcess
        };
      }, outputNumberOptions: { maximumSignificantDigits: 8 }
    }],
    ['daily-volatility-sample', {
      fields: [
        { id: 'dailyClosingPrices', type: 'series', value: '100\n102\n98\n105\n101' },
        { id: 'dailyReturnCount', value: 4, min: 2, max: 64 }
      ],
      horizontal: 'dailyReturnCount', outputs: ['dailySampleMean', 'dailySampleVolatility'],
      readouts: ['dailyLastReturn', 'dailySampleVariance'],
      domain: ({ dailyClosingPrices }) => [2, Math.max(2, Math.min(64, dailyClosingPrices.length - 1))],
      calculate: dailyVolatilitySample, outputNumberOptions: { maximumFractionDigits: 8 }
    }],
    ['forecast-errors', {
      ...forecastComparison, outputs: ['forecastMae', 'forecastRmse', 'forecastMse'], separateOutputs: ['forecastMse']
    }],
    ['forecast-percent-error', { ...forecastComparison, outputs: ['forecastMape'] }],
    ['nelson-siegel', yieldCurveModel(false)],
    ['svensson', yieldCurveModel(true)],
    ['sample-autocorrelation', {
      fields: [
        { id: 'orderedObservations', type: 'series', value: '1\n-1\n2\n-2\n1.5\n-0.5\n0.7\n-1.2' },
        { id: 'returnLag', value: 1, min: 0, max: 63 }
      ],
      horizontal: 'returnLag',
      outputs: ['autocorrelationValue'],
      domain: ({ orderedObservations }) => [0, Math.max(1, Math.min(63, orderedObservations.length - 1))],
      discrete: true,
      calculate: ({ orderedObservations, returnLag }) => ({
        autocorrelationValue: orderedObservations.length <= 64
          ? window.AlgopediaCharts.autocorrelation(orderedObservations, Math.round(returnLag))
          : undefined
      })
    }],
    ['durbin-watson', {
      fields: [
        { id: 'orderedResiduals', type: 'series', value: '1\n-1\n0.5\n-0.5\n-1\n1\n-0.5\n0.5' },
        { id: 'residualCount', value: 8, min: 2, max: 64 }
      ],
      horizontal: 'residualCount',
      outputs: ['dwStatistic'],
      domain: ({ orderedResiduals }) => [2, Math.max(2, Math.min(64, orderedResiduals.length))],
      calculate: durbinWatson
    }],
    ['simple-linear-fit', linearFitModel()],
    ['multiple-linear-fit', linearFitModel({ multiple: true })],
    ['weighted-linear-fit', linearFitModel({ multiple: true, weighted: true })],
    ['ridge-linear-fit', linearFitModel({ multiple: true, regularization: 'ridge' })],
    ['lasso-linear-fit', linearFitModel({ multiple: true, regularization: 'lasso' })],
    ['elastic-net-fit', linearFitModel({ multiple: true, regularization: 'elastic' })],
    ['periodic-irr', irrModel(false)],
    ['continuous-irr', irrModel(true)],
    ['dated-money-weighted-return', {
      fields: [
        { id: 'datedCashFlows', type: 'matrix', value: '0 -10000\n181 -2000\n365 1500\n729 12500' },
        { id: 'datedDiscountRate', type: 'number', value: 10, min: datedMinimumRate, max: datedMaximumRate }
      ],
      horizontal: 'datedDiscountRate',
      prepareParameters: prepareDatedFlows,
      domain({ datedDiscountRate, datedRates = [] }) {
        const selected = Number.isFinite(datedDiscountRate) ? datedDiscountRate : 0;
        return [
          Math.max(datedMinimumRate, Math.min(-20, selected, ...datedRates) - 5),
          Math.min(datedMaximumRate, Math.max(50, selected, ...datedRates) + 5), 160
        ];
      },
      breakpoints: ({ datedRates = [] }) => datedRates,
      outputs: ['discountedTotal'],
      readouts: {
        irrRates({ parameters, labels, numbers }) {
          const { datedFlows, datedRates } = parameters;
          if (!datedFlows) return '—';
          if (!datedFlows.length) return labels.irr_all_rates;
          return datedRates.length ? datedRates.map(rate => numbers.format(rate) + '%').join(' · ') : labels.datedNoRate;
        }
      },
      calculate({ datedFlows, cashScale, datedDiscountRate }) {
        if (!datedFlows || !(datedDiscountRate > -100)) return {};

        const logRate = Math.log1p(datedDiscountRate / 100);
        const { total, timeOrigin } = discountedDatedSum(datedFlows, logRate);
        const discountedTotal = total === 0 ? 0
          : Math.sign(total) * Math.exp(Math.log(Math.abs(total)) + Math.log(cashScale) - logRate * timeOrigin);
        return { discountedTotal };
      },
      outputNumberOptions: { maximumFractionDigits: 8 }
    }],
    ['holding-period-return', {
      fields: [beginningValue, endingValue, { id: 'returnIncome', type: 'number', value: 5 }, returnDuration],
      horizontal: 'returnEndValue',
      domain: returnValueDomain,
      outputs: ['holdingPriceReturn', 'holdingTotalReturn', 'holdingAnnualizedReturn'],
      calculate: portfolioHoldingReturn,
      outputNumberOptions: { maximumFractionDigits: 8 }
    }],
    ['portfolio-time-weighted-return', {
      fields: [
        { ...beginningValue, value: 100000 },
        { id: 'returnValuations', type: 'matrix', value: '105000 0\n110000 -5000\n120000 0\n130000 10000' },
        { ...returnSubperiod, value: 4 }
      ],
      horizontal: 'returnSubperiod',
      domain: ({ portfolioReturns }) => [1, Math.max(1, portfolioReturns.length)],
      prepareParameters(parameters) {
        return { ...parameters, portfolioReturns: portfolioTimeWeightedReturns(parameters.returnStartValue, parameters.returnValuations) };
      },
      outputs: ['subperiodReturn', 'chainedReturn'],
      readouts: ['totalReturnFromStart'],
      calculate({ portfolioReturns, returnValuations, returnSubperiod }) {
        const totalReturnFromStart = portfolioReturns.length === returnValuations.length ? portfolioReturns.at(-1)?.chainedReturn : undefined;
        return { ...portfolioReturns[Math.round(returnSubperiod) - 1], totalReturnFromStart };
      },
      outputNumberOptions: { maximumFractionDigits: 8 }
    }],
    ['linked-subperiod-returns', {
      fields: [
        { id: 'subperiodReturnList', type: 'series', value: '5\n10\n-3' },
        { ...returnDuration, value: 3 },
        { ...returnSubperiod, value: 3 }
      ],
      horizontal: 'returnSubperiod',
      domain: ({ portfolioReturns }) => [1, Math.max(1, portfolioReturns.length)],
      prepareParameters(parameters) {
        const { subperiodReturnList } = parameters;
        const factors = validSample(subperiodReturnList) && subperiodReturnList.every(rate => rate >= -100)
          ? subperiodReturnList.map(rate => 1 + rate / 100) : [];
        return { ...parameters, portfolioReturns: accumulateReturns(factors) };
      },
      outputs: ['subperiodReturn', 'chainedReturn'],
      readouts: ['totalReturnFromStart', 'annualizedChainedReturn'],
      calculate({ portfolioReturns, returnSubperiod, returnYears }) {
        const last = portfolioReturns.at(-1);
        const annualizedChainedReturn = last && returnYears > 0 ? 100 * Math.expm1(last.cumulativeLogReturn / returnYears) : undefined;
        return { ...portfolioReturns[Math.round(returnSubperiod) - 1], totalReturnFromStart: last?.chainedReturn, annualizedChainedReturn };
      },
      outputNumberOptions: { maximumFractionDigits: 8 }
    }],
    ['modified-dietz-return', {
      fields: [
        { ...beginningValue, value: 100000 }, { ...endingValue, value: 120000 },
        { id: 'dietzDays', type: 'number', value: 90, min: 1, step: 1 },
        { id: 'dietzFlows', type: 'matrix', value: '30 10000\n60 -5000' }
      ],
      horizontal: 'returnEndValue',
      domain: returnValueDomain,
      outputs: ['dietzReturn'],
      readouts: {
        ...matrixReadouts(['dietzWeights']),
        ...Object.fromEntries(['dietzGain', 'netExternalFlow', 'weightedExternalFlow', 'dietzCapital'].map(id =>
          [id, ({ result, numbers }) => Number.isFinite(result[id]) ? numbers.format(result[id]) : '—']))
      },
      calculate: modifiedDietzReturn,
      outputNumberOptions: { maximumFractionDigits: 8 }
    }],
    ['modified-irr', {
      fields: [
        { ...cashFlowField, value: '-10000\n3000\n4500\n6500' },
        { id: 'financeRate', value: 8, min: -50, max: 100, step: 0.25 },
        { id: 'reinvestmentRate', value: 10, min: -50, max: 100, step: 0.25 }
      ],
      horizontal: 'reinvestmentRate',
      domain: () => [-50, 100, 150],
      outputs: ['modifiedRate'],
      calculate: modifiedInternalRate,
      readouts: {
        futureInflows: ({ result, numbers }) => Number.isFinite(result.futureInflows) ? numbers.format(result.futureInflows) : '—',
        presentOutflows: ({ result, numbers }) => Number.isFinite(result.presentOutflows) ? numbers.format(result.presentOutflows) : '—'
      }
    }],
    ['loan-amortization', {
      fields: [
        { id: 'principal', type: 'number', value: 200000, min: 0 },
        { id: 'loanAnnualRate', value: 5, min: 0, max: 40, step: 0.05 },
        { id: 'loanTerm', value: 360, min: 1, max: 480 },
        { id: 'paymentNumber', value: 1, min: 0, max: 480 }
      ],
      outputs: ['loanBalance', 'loanInterest', 'loanPrincipal'],
      separateOutputs: ['loanInterest', 'loanPrincipal'],
      horizontal: 'paymentNumber',
      domain: ({ loanTerm }) => [0, loanTerm],
      calculate: loanAmortization,
      readouts: {
        monthlyPayment: ({ result, numbers }) => Number.isFinite(result.monthlyPayment) ? numbers.format(result.monthlyPayment) : '—'
      }
    }],
    ['binomial-distribution', {
      ...discreteDistribution([
        { id: 'trialCount', value: 10, min: 0, max: 120 },
        { id: 'trialProbability', value: 60, min: 0, max: 100, step: 0.1 },
        eventCount
      ], ({ trialCount, eventCount }) => [0, Math.max(1, trialCount, eventCount)], binomialDistribution),
      readouts: {
        binomialChoices({ parameters: { trialCount, eventCount }, numbers }) {
          const choices = eventCount <= trialCount
            ? Math.exp(logFactorials[trialCount] - logFactorials[eventCount] - logFactorials[trialCount - eventCount])
            : 0;
          return numbers.format(choices <= Number.MAX_SAFE_INTEGER ? Math.round(choices) : choices);
        },
        expectedEventCount: ({ parameters, numbers }) => numbers.format(parameters.trialCount * parameters.trialProbability / 100),
        eventCountVariance: ({ parameters, numbers }) => {
          const probability = parameters.trialProbability / 100;
          return numbers.format(parameters.trialCount * probability * (1 - probability));
        }
      }
    }],
    ['poisson-distribution', {
      ...discreteDistribution([
        { id: 'meanEvents', value: 3, min: 0, max: 20, step: 0.1 },
        { id: 'eventIntervals', value: 1, min: 0, max: 8, step: 0.25 },
        { ...eventCount, value: 3 }
      ], parameters => {
        const mean = poissonMean(parameters);
        return [0, Math.max(5, parameters.eventCount, Math.ceil(mean + 6 * Math.sqrt(mean)))];
      }, poissonDistribution),
      readouts: {
        expectedEventCount: ({ parameters, numbers }) => numbers.format(poissonMean(parameters)),
        eventCountVariance: ({ parameters, numbers }) => numbers.format(poissonMean(parameters))
      }
    }],
    ['normal-density', {
      ...continuousDistribution,
      fields: [
        { id: 'distributionCenter', value: 0, min: -10, max: 10, step: 0.1 },
        { id: 'distributionSpread', value: 1, min: 0.05, max: 10, step: 0.05 },
        distributionValue
      ],
      domain({ distributionCenter, distributionSpread, distributionValue }) {
        const lower = distributionCenter - 4 * distributionSpread;
        const upper = distributionCenter + 4 * distributionSpread;
        const selected = Number.isFinite(distributionValue) ? distributionValue : distributionCenter;
        return [Math.min(selected, lower), Math.max(selected, upper), 180];
      },
      calculate({ distributionCenter, distributionSpread, distributionValue }) {
        const standardized = (distributionValue - distributionCenter) / distributionSpread;
        return {
          probabilityDensity: normalDensity(standardized) / distributionSpread,
          cumulativeProbability: normalCdf(standardized)
        };
      }
    }],
    ['normal-expected-value', {
      fields: [
        { id: 'distributionCenter', value: 8, min: -20, max: 30, step: 0.1 },
        { id: 'distributionSpread', value: 5, min: 0.05, max: 20, step: 0.05 },
        { ...distributionValue, value: 8 }
      ],
      horizontal: 'distributionValue',
      domain({ distributionCenter, distributionSpread, distributionValue }) {
        const point = Number.isFinite(distributionValue) ? distributionValue : distributionCenter;
        return [Math.min(point, distributionCenter - 5 * distributionSpread),
          Math.max(point, distributionCenter + 5 * distributionSpread), 180];
      },
      outputs: ['normalExpectationIntegrand', 'probabilityDensity'],
      separateOutputs: ['probabilityDensity'],
      readouts: ['normalExpectedValue'],
      calculate({ distributionCenter, distributionSpread, distributionValue }) {
        const probabilityDensity = normalDensity((distributionValue - distributionCenter) / distributionSpread) / distributionSpread;
        return { probabilityDensity, normalExpectationIntegrand: distributionValue * probabilityDensity, normalExpectedValue: distributionCenter };
      },
      outputNumberOptions: { maximumSignificantDigits: 8 }
    }],
    ['normal-sigma-range', {
      ...sigmaRange,
      fields: [
        { id: 'distributionCenter', type: 'number', value: 70 },
        { id: 'distributionSpread', type: 'number', value: 10, min: 0 },
        sigmaDistance
      ],
      outputs: ['sigmaCoverage'],
      readouts: ['sigmaLower', 'sigmaUpper'],
      calculate(parameters) {
        const { distributionSpread, sigmaDistance } = parameters;
        return {
          ...sigmaBounds(parameters),
          sigmaCoverage: distributionSpread > 0 && sigmaDistance >= 0 && sigmaDistance <= 6
            ? 100 * normalCentralProbability(sigmaDistance) : undefined
        };
      }
    }],
    ['sample-sigma-range', {
      ...sigmaRange,
      fields: [
        { ...sampleInput, value: '0.001\n0.002\n-0.003\n0.004\n-0.002\n0.0015\n-0.0015\n0.0025\n-0.0035\n0.002' },
        sigmaDistance
      ],
      outputs: ['sigmaLower', 'sigmaUpper'],
      readouts: ['sigmaMean', 'sigmaDeviation'],
      prepareParameters(parameters) {
        const { sampleObservations } = parameters;
        if (!validSample(sampleObservations) || sampleObservations.length < 2) return parameters;

        const { mean, variance } = window.AlgopediaCharts.sampleMoments(sampleObservations);
        return { ...parameters, distributionCenter: mean, distributionSpread: Math.sqrt(variance) };
      }
    }],
    ['mean-z-interval', meanConfidenceModel(false)],
    ['mean-t-interval', meanConfidenceModel(true)],
    ['lognormal-density', {
      ...continuousDistribution,
      fields: [
        { id: 'logCenter', value: 0, min: -5, max: 8, step: 0.05 },
        { id: 'logSpread', value: 0.5, min: 0.05, max: 2, step: 0.05 },
        { ...distributionValue, value: 1 }
      ],
      domain({ logCenter, logSpread, distributionValue }) {
        const lower = Math.exp(logCenter - 4 * logSpread);
        const upper = Math.exp(logCenter + 2.5 * logSpread);
        const selected = Number.isFinite(distributionValue) ? distributionValue : Math.exp(logCenter);
        return [Math.min(selected, lower), Math.max(selected, upper), 240];
      },
      breakpoints: ({ logCenter, logSpread }) => [Math.exp(logCenter - logSpread ** 2), Math.exp(logCenter)],
      calculate({ logCenter, logSpread, distributionValue }) {
        if (distributionValue <= 0) return { probabilityDensity: 0, cumulativeProbability: 0 };

        const standardized = (Math.log(distributionValue) - logCenter) / logSpread;
        return {
          probabilityDensity: normalDensity(standardized) / (logSpread * distributionValue),
          cumulativeProbability: normalCdf(standardized)
        };
      }
    }],
    ['exponential-density', {
      ...continuousDistribution,
      fields: [
        { id: 'waitingRate', value: 1, min: 0.05, max: 10, step: 0.05 },
        { ...distributionValue, value: 1 }
      ],
      domain({ waitingRate, distributionValue }) {
        const selected = Number.isFinite(distributionValue) ? distributionValue : 0;
        return [Math.min(0, selected), Math.max(5 / waitingRate, selected), 160];
      },
      calculate({ waitingRate, distributionValue }) {
        if (distributionValue < 0) return { probabilityDensity: 0, cumulativeProbability: 0 };

        const logSurvival = -waitingRate * distributionValue;
        return {
          probabilityDensity: waitingRate * Math.exp(logSurvival),
          cumulativeProbability: -Math.expm1(logSurvival)
        };
      }
    }],
    ['black-scholes', {
      ...europeanOptions,
      outputs: ['call', 'put']
    }],
    ['black-scholes-call', {
      ...europeanOptions,
      outputs: ['call']
    }],
    ['black-scholes-put', {
      ...europeanOptions,
      outputs: ['put']
    }],
    ['bachelier-forward-option', forwardOptionModel(true)],
    ['black-forward-option', forwardOptionModel(false)],
    ['quanto-option', {
      fields: [...optionFields, optionDividendYieldField,
        { id: 'quantoForeignRate', value: 3, min: -10, max: 25, step: 0.25 },
        { id: 'quantoFxVolatility', value: 10, min: 0, max: 100, step: 0.25 },
        { id: 'quantoCorrelation', value: 0.4, min: -1, max: 1, step: 0.01 },
        { id: 'quantoConversion', type: 'number', value: 1, min: 0 }
      ],
      horizontal: 'quantoCorrelation',
      domain: () => [-1, 1, 120],
      outputs: ['call', 'put'],
      readouts: ['quantoForward', 'quantoAdjustment', 'optionD1', 'optionD2'],
      calculate: quantoOptionPrice,
      outputNumberOptions: { maximumSignificantDigits: 8 }
    }],
    ['dupire-local-volatility', {
      fields: [...optionFields, optionDividendYieldField],
      horizontal: 'strike',
      domain: ({ spot, strike }) => [Math.min(spot * 0.65, strike), Math.max(spot * 1.35, strike), 160],
      outputs: ['call', 'dupireRecoveredVolatility'],
      separateOutputs: ['dupireRecoveredVolatility'],
      readouts: ['dupireStrikeSlope', 'dupireStrikeCurvature', 'dupireMaturitySlope'],
      calculate: dupireConstantVolatility,
      outputNumberOptions: { maximumSignificantDigits: 8 }
    }],
    ['merton-credit', {
      fields: [
        { id: 'spot', label: 'mertonAssets', type: 'number', value: 125, min: 0 },
        { id: 'strike', label: 'mertonFace', type: 'number', value: 100, min: 0 },
        ...optionFields.slice(2).map(field => field.id === 'interest' ? { ...field, label: 'mertonRiskFree' } : field),
        { id: 'assetDrift', type: 'number', value: 8 }
      ],
      horizontal: 'spot',
      domain: optionDomain,
      breakpoints: ({ strike, interest, years, assetDrift }) =>
        [strike * Math.exp(-interest / 100 * years), strike * Math.exp(-assetDrift / 100 * years)],
      outputs: ['mertonEquityValue', 'mertonDebtValue', 'mertonRiskNeutralDefault', 'mertonPhysicalDefault'],
      separateOutputs: ['mertonRiskNeutralDefault', 'mertonPhysicalDefault'],
      readouts: ['mertonD1', 'mertonD2', 'mertonPhysicalDistance', 'mertonCreditSpread'],
      calculate: mertonCredit,
      outputNumberOptions: { maximumFractionDigits: 8 }
    }],
    ['put-call-parity', {
      fields: [
        ...optionFields.filter(field => field.id !== 'volatility')
          .map(field => field.id === 'strike' ? { ...field, value: 105 } : field),
        { id: 'parityDividendPv', type: 'number', value: 0, min: 0 },
        { id: 'parityCallQuote', type: 'number', value: 10, min: 0 },
        { id: 'parityPutQuote', type: 'number', value: 9.88, min: 0 }
      ],
      horizontal: 'spot',
      domain: optionDomain,
      outputs: ['paritySpread', 'parityQuoteSpread'],
      readouts: ['parityStrikePv', 'parityCallFromPut', 'parityPutFromCall', 'parityGap'],
      outputNumberOptions: { maximumFractionDigits: 5 },
      calculate({ spot, strike, years, interest, parityDividendPv, parityCallQuote, parityPutQuote }) {
        if (!(parityDividendPv >= 0 && spot >= parityDividendPv && strike > 0 && years >= 0)) return {};

        const parityStrikePv = strike * Math.exp(-interest / 100 * years);
        const paritySpread = spot - parityDividendPv - parityStrikePv;
        const parityQuoteSpread = parityCallQuote - parityPutQuote;
        return {
          paritySpread, parityQuoteSpread, parityStrikePv,
          parityCallFromPut: parityPutQuote + paritySpread,
          parityPutFromCall: parityCallQuote - paritySpread,
          parityGap: parityQuoteSpread - paritySpread
        };
      }
    }],
    ['black-scholes-pde', {
      fields: optionFields,
      outputs: ['timeTerm', 'diffusionTerm', 'driftTerm', 'discountTerm', 'pdeResidual'],
      horizontal: 'spot',
      domain: optionDomain,
      calculate: blackScholesPde
    }],
    ['option-gamma', {
      ...europeanGreeks,
      outputs: ['gamma'],
      numberOptions: { maximumFractionDigits: 6 }
    }],
    ['option-gamma-estimate', {
      ...europeanGreeks,
      fields: [...optionFields, { id: 'optionSpotBump', type: 'number', value: 1, min: 0.000001 }],
      outputs: ['gamma', 'estimatedOptionGamma'],
      numberOptions: { maximumSignificantDigits: 8 },
      calculate: optionGammaEstimate
    }],
    ['option-price-taylor-expansion', {
      ...europeanOptions,
      fields: [...optionFields, { id: 'optionReferenceSpot', type: 'number', value: 100, min: 0.000001 }],
      outputs: ['call', 'optionLinearApproximation', 'optionQuadraticApproximation'],
      readouts: [], calculate: optionPriceApproximation
    }],
    ['option-delta', { ...europeanGreeks, outputs: ['callDelta', 'putDelta'] }],
    ['option-vega', { ...europeanGreeks, outputs: ['vega'] }],
    ['option-vomma', {
      ...europeanGreeks, outputs: ['vomma'], readouts: ['vega'],
      numberOptions: { maximumSignificantDigits: 8 }
    }],
    ['option-zomma', {
      ...europeanGreeks, outputs: ['zomma'], readouts: ['gamma'],
      numberOptions: { maximumSignificantDigits: 8 }
    }],
    ['option-theta', { ...europeanGreeks, outputs: ['callTheta', 'putTheta'] }],
    ['option-rho', { ...europeanGreeks, outputs: ['callRho', 'putRho'] }],
    ['binomial-options', {
      ...latticeOptionChart,
      fields: [
        ...optionFields.map(field => field.id === 'volatility' ? { ...field, value: 30 } : field),
        timeStepsField
      ],
      calculate: parameters => optionLattice(parameters, 1)
    }],
    ['lattice-options', {
      ...latticeOptionChart,
      fields: [
        ...optionFields, optionDividendYieldField, { ...timeStepsField, value: 24 },
        { id: 'latticeScheme', type: 'select', value: 'latticeTrinomial', choices: ['latticeBinomial', 'latticeTrinomial'] }
      ],
      readouts: [...latticeOptionChart.readouts, 'latticeMiddleFactor', 'latticeMiddleProbability', 'latticeSubstepProbability'],
      calculate: parameters => optionLattice(parameters, parameters.latticeScheme === 'latticeBinomial' ? 1 : 2)
    }],
    ['jump-option-prices', {
      fields: [...optionFields, optionDividendYieldField, ...logJumpFields],
      horizontal: 'spot',
      domain: optionDomain,
      outputs: ['call', 'put'],
      readouts: ['jumpCountMean', 'jumpMeanRelativeMove', 'jumpCompensatedDrift'],
      outputNumberOptions: { maximumSignificantDigits: 8 },
      calculate: jumpOptionPrices
    }],
    ['bear-call-spread-payoff', {
      fields: [
        { id: 'expirySpot', value: 56.5, min: 0, max: 250, step: 0.01 },
        { id: 'bearShortStrike', value: 55, min: 1, max: 250, step: 0.5 },
        { id: 'bearLongStrike', value: 60, min: 1, max: 250, step: 0.5 },
        { id: 'bearShortPremium', value: 2.5, min: 0, max: 100, step: 0.01 },
        { id: 'bearLongPremium', value: 1, min: 0, max: 100, step: 0.01 },
        { id: 'contractUnits', value: 100, min: 1, max: 1000 }
      ],
      horizontal: 'expirySpot',
      domain({ expirySpot, bearShortStrike, bearLongStrike }) {
        const span = Math.max(bearLongStrike - bearShortStrike, 5);
        return [Math.max(0, Math.min(expirySpot, bearShortStrike - span)), Math.max(expirySpot, bearLongStrike + span), 120];
      },
      breakpoints: parameters => [parameters.bearShortStrike, bearCallPayoff(parameters).bearCallBreakEven, parameters.bearLongStrike],
      outputs: ['bearCallPnl'],
      readouts: ['bearCallGain', 'bearCallLoss', 'bearCallBreakEven'],
      calculate: bearCallPayoff
    }],
    ['capm', {
      fields: capmParameters,
      outputs: ['expectedAssetReturn'],
      horizontal: 'beta',
      domain: () => [-2, 3],
      calculate: parameters => ({ expectedAssetReturn: capmExpected(parameters) })
    }],
    ['capm-alpha', {
      fields: [...capmParameters, { id: 'actualAssetReturn', value: 12, type: 'number' }],
      horizontal: 'beta', outputs: ['expectedAssetReturn', 'realizedCapmAlpha'], domain: () => [-2, 3],
      calculate(parameters) {
        const expectedAssetReturn = capmExpected(parameters);
        return { expectedAssetReturn, realizedCapmAlpha: parameters.actualAssetReturn - expectedAssetReturn };
      }
    }],
    ['hamada-beta', {
      fields: [
        { id: 'hamadaAssetBeta', type: 'number', value: 1.2 },
        { id: 'hamadaObservedBeta', type: 'number', value: 1.62 },
        { id: 'hamadaTax', value: 30, min: 0, max: 100, step: 1 },
        { id: 'hamadaLeverage', type: 'number', value: 0.5, min: 0 }
      ],
      horizontal: 'hamadaLeverage',
      domain: ({ hamadaLeverage }) => [0, Math.max(2, hamadaLeverage), 120],
      outputs: ['hamadaLeveredBeta', 'hamadaUnleveredBeta'],
      readouts: ['hamadaMultiplier'],
      calculate: hamadaBeta,
      outputNumberOptions: { maximumFractionDigits: 8 }
    }],
    ['kelly-binary', {
      fields: kellyFields,
      outputs: ['kellyFraction', 'kellyNonnegative'],
      horizontal: 'winProbability',
      domain: () => [0, 100],
      calculate({ winProbability, winMultiple }) {
        const fraction = binaryKellyFraction(winProbability, winMultiple);
        return { kellyFraction: fraction, kellyNonnegative: Math.max(0, fraction) };
      }
    }],
    ['kelly-growth', {
      fields: [
        ...kellyFields.map(field => field.id === 'winMultiple' ? { ...field, value: 1 } : field),
        { id: 'wagerFraction', value: 20, min: 0, max: 100, step: 0.1 },
        { id: 'kellyInitialWealth', type: 'number', value: 100, min: 0 },
        { id: 'kellyScale', value: 50, min: 0, max: 100 }
      ],
      horizontal: 'wagerFraction',
      domain: () => [0, 100, 200],
      breakpoints: ({ winProbability, winMultiple, kellyScale }) => {
        const optimum = Math.max(0, binaryKellyFraction(winProbability, winMultiple));
        return [optimum, optimum * kellyScale / 100];
      },
      outputs: ['kellyLogGrowth', 'kellyGrowthDerivative'],
      separateOutputs: ['kellyGrowthDerivative'],
      readouts: ['kellyWinWealth', 'kellyLossWealth', 'kellyExpectedLogWealth', 'kellyEdge',
        'kellyFraction', 'kellyNonnegative', 'kellyScaledFraction'],
      calculate: kellyGrowth,
      outputNumberOptions: { maximumFractionDigits: 8 }
    }],
    ['quantile-regression-line', quantileRegressionModel],
    ['pinball-loss', {
      fields: [regressionQuantileField, { id: 'pinballResidual', type: 'number', value: 2 }],
      horizontal: 'pinballResidual',
      domain({ pinballResidual }) {
        const end = Math.max(6, Math.abs(pinballResidual) || 0);
        return [-end, end, 100];
      },
      breakpoints: () => [0],
      outputs: ['selectedPinballLoss'],
      calculate({ regressionQuantile, pinballResidual }) {
        return { selectedPinballLoss: window.AlgopediaCharts.pinballLoss(pinballResidual, regressionQuantile / 100) };
      }
    }],
    ['linear-svc', {
      fields: [
        { id: 'svmRows', label: 'svcRows', type: 'matrix', value: '-2 -1\n-1 -1\n0.3 -1\n0.6 1\n1 1\n2 1' },
        { id: 'svcMarginType', type: 'select', choices: ['svcSoftMargin', 'svcHardMargin'], value: 'svcSoftMargin' },
        supportPenalty, supportPredictor
      ],
      horizontal: 'svmPredictionX',
      domain: supportPredictorDomain,
      outputs: ['svcDecisionScore', 'svcUpperMargin', 'svcLowerMargin'],
      readouts: ['svmSlope', 'svmIntercept', 'svmObjective', 'svcHingeTotal', 'svcMarginWidth', 'svcDecisionBoundary', 'svcPredictedLabel'],
      prepareParameters(parameters) {
        const svcFit = fitLinearSvc(parameters.svmRows, parameters.svmPenalty, parameters.svcMarginType === 'svcHardMargin');
        return { ...parameters, svcFit };
      },
      calculate({ svcFit, svmPredictionX }) {
        if (!svcFit) return {};

        const { slope, intercept, objective, loss, predict } = svcFit;
        const svcDecisionScore = predict(svmPredictionX);
        return {
          svcDecisionScore, svcUpperMargin: 1, svcLowerMargin: -1,
          svmSlope: slope, svmIntercept: intercept, svmObjective: objective, svcHingeTotal: loss,
          svcMarginWidth: slope === 0 ? undefined : 2 / Math.abs(slope),
          svcDecisionBoundary: slope === 0 ? undefined : -intercept / slope,
          svcPredictedLabel: Math.sign(svcDecisionScore)
        };
      },
      outputNumberOptions: { maximumFractionDigits: 8 }
    }],
    ['linear-epsilon-svr', {
      fields: [
        { id: 'svmRows', label: 'svrRows', type: 'matrix', value: '-2 -3\n-1 -1\n0 0.7\n1 1.2\n2 3.8\n3 4.2' },
        supportPenalty,
        { id: 'svrEpsilon', type: 'number', value: 0.5, min: 0 },
        supportPredictor,
        { id: 'svrQueryY', type: 'number', value: 1.8 }
      ],
      horizontal: 'svmPredictionX',
      domain: supportPredictorDomain,
      outputs: ['svrPrediction', 'svrUpperTube', 'svrLowerTube'],
      readouts: ['svmSlope', 'svmIntercept', 'svmObjective', 'svrLossTotal', 'svrPositiveSlack', 'svrNegativeSlack'],
      prepareParameters(parameters) {
        const svrFit = fitLinearSvr(parameters.svmRows, parameters.svmPenalty, parameters.svrEpsilon);
        return { ...parameters, svrFit };
      },
      calculate({ svrFit, svmPredictionX, svrEpsilon, svrQueryY }) {
        if (!svrFit) return {};

        const { slope, intercept, objective, loss, predict } = svrFit;
        const svrPrediction = predict(svmPredictionX);
        const residual = svrQueryY - svrPrediction;
        return {
          svrPrediction, svrUpperTube: svrPrediction + svrEpsilon, svrLowerTube: svrPrediction - svrEpsilon,
          svmSlope: slope, svmIntercept: intercept, svmObjective: objective, svrLossTotal: loss,
          svrPositiveSlack: Math.max(0, residual - svrEpsilon), svrNegativeSlack: Math.max(0, -residual - svrEpsilon)
        };
      },
      outputNumberOptions: { maximumFractionDigits: 8 }
    }],
    ['svm-kernels', {
      fields: [
        { id: 'kernelFirstX', type: 'number', value: 0.5 }, { id: 'kernelFirstY', type: 'number', value: 0.6 },
        { id: 'kernelSecondX', type: 'number', value: 1 }, { id: 'kernelSecondY', type: 'number', value: 1.2 },
        { id: 'kernelGamma', type: 'number', value: 1, min: 0 }, { id: 'kernelOffset', type: 'number', value: 1 },
        { id: 'kernelDegree', value: 2, min: 1, max: 8, step: 1 }
      ],
      horizontal: 'kernelFirstX',
      domain({ kernelFirstX, kernelSecondX }) {
        const radius = Math.max(3, Math.abs(kernelFirstX) || 0, Math.abs(kernelSecondX) || 0);
        return [-radius, radius, 140];
      },
      outputs: ['kernelLinearValue', 'kernelPolynomialValue', 'kernelRbfValue', 'kernelSigmoidValue'],
      separateOutputs: ['kernelPolynomialValue'],
      calculate({ kernelFirstX: x, kernelFirstY: y, kernelSecondX: a, kernelSecondY: b, kernelGamma, kernelOffset, kernelDegree }) {
        const kernelLinearValue = x * a + y * b;
        const rescaled = kernelGamma * kernelLinearValue + kernelOffset;
        return {
          kernelLinearValue, kernelPolynomialValue: rescaled ** kernelDegree,
          kernelRbfValue: Math.exp(-kernelGamma * ((x - a) ** 2 + (y - b) ** 2)),
          kernelSigmoidValue: Math.tanh(rescaled)
        };
      },
      outputNumberOptions: { maximumFractionDigits: 8 }
    }],
    ['linear-program-two-variables', {
      fields: [
        { id: 'lpConstraints', type: 'matrix', value: '1 1 4\n2 1 6\n0 1 3' },
        { id: 'lpObjectiveX', type: 'number', value: 3 },
        { id: 'lpObjectiveY', type: 'number', value: 2 },
        optimizationDirection,
        { id: 'lpSelectedX', type: 'number', value: 2, min: 0 }
      ],
      horizontal: 'lpSelectedX',
      domain({ lpSolution, lpSelectedX }) {
        return [0, Math.max(5, lpSelectedX || 0, ...(lpSolution?.vertices.map(([x]) => x) ?? [])), 140];
      },
      breakpoints: ({ lpSolution }) => lpSolution?.vertices.map(([x]) => x) ?? [],
      outputs: ['lpLowerBoundary', 'lpUpperBoundary', 'lpObjectiveContour'],
      readouts: {
        lpStatus: ({ parameters, labels }) => labels[parameters.lpSolution?.status] ?? '—',
        lpBestX: ({ result, numbers }) => Number.isFinite(result.lpBestX) ? numbers.format(result.lpBestX) : '—',
        lpBestY: ({ result, numbers }) => Number.isFinite(result.lpBestY) ? numbers.format(result.lpBestY) : '—',
        lpBestValue: ({ result, numbers }) => Number.isFinite(result.lpBestValue) ? numbers.format(result.lpBestValue) : '—'
      },
      prepareParameters: prepareLinearProgram,
      calculate({ lpSolution, lpSelectedX, lpObjectiveX, lpObjectiveY }) {
        if (!lpSolution) return {};

        const slice = lpSolution.status !== 'lpInfeasible' && lpSelectedX >= 0
          ? linearVerticalSlice(lpSolution.constraints, lpSelectedX) : undefined;
        const optimum = lpSolution.optimum;
        const contour = optimum && lpObjectiveY !== 0 ? (optimum.value - lpObjectiveX * lpSelectedX) / lpObjectiveY : undefined;
        return {
          ...slice, lpBestX: optimum?.point[0], lpBestY: optimum?.point[1], lpBestValue: optimum?.value,
          lpObjectiveContour: Number.isFinite(contour) ? contour : undefined
        };
      },
      outputNumberOptions: { maximumFractionDigits: 8 }
    }],
    ['binary-resource-allocation', {
      fields: [
        { id: 'binaryItems', type: 'matrix', value: '15 7 4\n10 4 3\n9 3 2\n6 2 1\n13 6 5' },
        { id: 'binaryBudget', type: 'number', value: 10, min: 0 },
        { id: 'binaryExposureLimit', type: 'number', value: 6, min: 0 },
        optimizationDirection
      ],
      horizontal: 'binaryBudget',
      domain({ binaryBudget, binaryFrontier }) {
        return [0, Math.max(1, binaryBudget || 0, binaryFrontier?.at(-1)?.cost ?? 0), 120];
      },
      breakpoints: ({ binaryFrontier }) => binaryFrontier && binaryFrontier.length <= 128 ? binaryFrontier.map(option => option.cost) : [],
      outputs: ['binaryBestValue'],
      discrete: true,
      readouts: {
        binaryChosenRows({ parameters, result, labels }) {
          if (result.binaryMask === undefined) return '—';
          if (!result.binaryMask) return labels.binaryEmptySelection;

          return parameters.binaryItems.flatMap((_, index) => result.binaryMask & (1 << index) ? [index + 1] : []).join(', ');
        },
        binaryUsedBudget: ({ result, numbers }) => Number.isFinite(result.binaryUsedBudget) ? numbers.format(result.binaryUsedBudget) : '—',
        binaryUsedExposure: ({ result, numbers }) => Number.isFinite(result.binaryUsedExposure) ? numbers.format(result.binaryUsedExposure) : '—'
      },
      prepareParameters: prepareBinaryProgram,
      calculate({ binaryFrontier, binaryBudget }) {
        if (!binaryFrontier || !(binaryBudget >= 0)) return {};

        const option = binarySelectionAtBudget(binaryFrontier, binaryBudget);
        return { binaryBestValue: option?.value, binaryUsedBudget: option?.cost, binaryUsedExposure: option?.exposure, binaryMask: option?.mask };
      },
      outputNumberOptions: { maximumFractionDigits: 8 }
    }],
    ['bayes', {
      fields: [
        { id: 'priorProbability', value: 1, min: 0, max: 100, step: 0.1 },
        { id: 'truePositiveProbability', value: 95, min: 0, max: 100, step: 0.1 },
        { id: 'falsePositiveProbability', value: 5, min: 0, max: 100, step: 0.1 }
      ],
      outputs: ['posteriorProbability'],
      horizontal: 'priorProbability',
      domain: () => [0, 100],
      calculate({ priorProbability, truePositiveProbability, falsePositiveProbability }) {
        const positiveWithEvent = priorProbability * truePositiveProbability;
        const positiveTotal = positiveWithEvent + (100 - priorProbability) * falsePositiveProbability;
        return { posteriorProbability: positiveTotal > 0 ? 100 * positiveWithEvent / positiveTotal : undefined };
      }
    }],
    ['geometric-brownian-motion', {
      ...processChart,
      fields: [...priceProcessFields, processDay],
      calculate: geometricBrownianMotion
    }],
    ['geometric-sde-path', {
      fields: [...priceProcessFields, pathSeed,
        { ...optionFields[3], label: 'sdeHorizon', value: 1 },
        { id: 'sdeGrid', type: 'select', value: 'sde32', choices: Object.keys(sdeGridSizes) },
        { id: 'sdeStep', value: 16, min: 0, max: brownianGridSize }
      ],
      horizontal: 'sdeStep',
      domain: ({ sdeRows }) => [0, (sdeRows?.length ?? 1) - 1],
      prepareParameters: prepareGeometricSde,
      outputs: ['sdeExact', 'sdeEuler', 'sdeMilstein', 'sdeBrownian'],
      separateOutputs: ['sdeBrownian'],
      readouts: ['sdeElapsedYears', 'sdeIncrement', 'sdeStepDeviation', 'sdeLogDrift'],
      calculate({ sdeRows, sdeStep, sdeStepDeviation, sdeLogDrift }) {
        return { ...sdeRows?.[sdeStep], sdeStepDeviation, sdeLogDrift };
      },
      outputNumberOptions: { maximumSignificantDigits: 8 }
    }],
    ['merton-jump-diffusion', {
      ...processChart,
      fields: [...priceProcessFields, ...logJumpFields, processDay],
      domain: () => [0, processDays, 120],
      calculate: mertonJumpDiffusion
    }],
    ['compound-poisson-path', {
      ...pathOverTime(logJumpFields, ['processLogValue', 'processLogMean'], compoundPoissonPath),
      readouts: ['processJumpCount', 'processLogVariance'],
      outputNumberOptions: { maximumSignificantDigits: 8 }
    }],
    ['variance-gamma-path', {
      ...pathOverTime(varianceGammaFields, ['processLogValue', 'processLogMean'], varianceGammaPath),
      readouts: ['vgOperationalTime', 'processLogVariance'],
      outputNumberOptions: { maximumSignificantDigits: 8 }
    }],
    ['variance-gamma-price', {
      ...pathOverTime([priceProcessFields[0], optionFields.find(field => field.id === 'interest'), ...varianceGammaFields],
        ['simulatedPrice', 'processMean'], varianceGammaPricePath),
      readouts: ['vgOperationalTime', 'vgMartingaleCorrection'],
      outputNumberOptions: { maximumSignificantDigits: 8 }
    }],
    ['heston-path', {
      ...pathOverTime([
        ...priceProcessFields.slice(0, 2),
        { id: 'initialVolatility', value: 20, min: 0, max: 100, step: 0.5 },
        { id: 'longRunVolatility', value: 25, min: 0, max: 100, step: 0.5 },
        squareRootReversion,
        { id: 'varianceNoise', value: 0.6, min: 0, max: 1.8, step: 0.01 },
        { id: 'priceVarianceCorrelation', value: -65, min: -100, max: 100 }
      ], ['simulatedPrice', 'simulatedVolatility'], hestonPath),
      separateOutputs: ['simulatedVolatility']
    }],
    ['cir-short-rate', pathOverTime(squareRootRateFields, ['simulatedShortRate', 'expectedShortRate'], squareRootRatePath)],
    ['cir-zero-coupon', {
      fields: [...squareRootRateFields, { id: 'bondMaturity', value: 5, min: 0, max: 30, step: 0.25 }],
      outputs: ['cirBondPrice'],
      horizontal: 'bondMaturity',
      domain: () => [0, 30, 120],
      calculate: squareRootBondPrice
    }],
    ['ornstein-uhlenbeck', {
      ...processChart,
      fields: [
        { id: 'initialValue', type: 'number', value: 110 },
        { id: 'longRunLevel', type: 'number', value: 100 },
        { id: 'meanReversion', value: 2, min: 0, max: 10, step: 0.05 },
        { id: 'noiseScale', value: 10, min: 0, max: 50, step: 0.1 },
        processDay
      ],
      calculate: ornsteinUhlenbeck
    }],
    ['vasicek-bond', {
      fields: [
        { id: 'currentShortRate', value: 5, min: -10, max: 30, step: 0.1 },
        { id: 'longRunShortRate', value: 4, min: -10, max: 30, step: 0.1 },
        { id: 'meanReversion', value: 0.5, min: 0, max: 10, step: 0.05 },
        { id: 'shortRateNoise', value: 1, min: 0, max: 15, step: 0.1 },
        { id: 'bondMaturity', value: 5, min: 0, max: 30, step: 0.25 }
      ],
      outputs: ['vasicekPrice'],
      horizontal: 'bondMaturity',
      domain: () => [0, 30, 120],
      calculate: vasicekBondPrice
    }],
    ['portfolio-covariance', {
      fields: [
        { id: 'weights', type: 'series', value: '0.5\n0.3\n0.2' },
        { id: 'covarianceMatrix', type: 'matrix', value: '0.04 0.015 0.006\n0.015 0.09 0.009\n0.006 0.009 0.0225' },
        { id: 'weightShift', value: 0, min: -100, max: 100 }
      ],
      outputs: ['portfolioVariance'],
      readouts: ['portfolioDeviationPercent'],
      horizontal: 'weightShift',
      domain: () => [-100, 100],
      numberOptions: { maximumSignificantDigits: 8 },
      calculate: portfolioMatrixVariance
    }],
    ['long-only-mean-variance', portfolioOptimizerModel(false)],
    ['long-only-efficient-frontier', portfolioOptimizerModel(true)],
    ['long-only-tangency', {
      fields: [allocationMeanField, allocationCovarianceField,
        { id: 'allocationRiskFree', type: 'number', value: 2 }],
      horizontal: 'allocationRiskFree',
      domain({ allocationMeanReturns, allocationRiskFree }) {
        const values = [...allocationMeanReturns, allocationRiskFree].filter(Number.isFinite);
        return values.length ? [Math.min(...values) - 2, Math.max(...values) + 2, 100] : [-2, 2, 100];
      },
      prepareParameters: prepareTangencyPortfolio,
      outputs: ['allocationSharpeRatio'],
      readouts: {
        allocationWeights: allocationWeightReadout,
        allocationSelectedReturn: ({ result, numbers }) => Number.isFinite(result.allocationSelectedReturn)
          ? numbers.format(result.allocationSelectedReturn) : '—',
        portfolioDeviationPercent: ({ result, numbers }) => Number.isFinite(result.portfolioDeviationPercent)
          ? numbers.format(result.portfolioDeviationPercent) : '—'
      },
      calculate: tangencyPortfolio,
      outputNumberOptions: { maximumSignificantDigits: 8 }
    }],
    ['risk-budget-portfolio', {
      fields: [
        allocationCovarianceField,
        { id: 'allocationRiskBudgets', type: 'series', value: '1\n1\n1' },
        { id: 'allocationAsset', value: 1, min: 1, max: 12 }
      ],
      horizontal: 'allocationAsset',
      domain: ({ allocation }) => [1, allocation?.weights.length ?? 1],
      discrete: true,
      prepareParameters: parameters => ({ ...parameters, allocation: riskBudgetPortfolio(parameters) }),
      outputs: ['allocationAssetWeight', 'allocationAssetRiskShare'],
      readouts: ['portfolioDeviationPercent'],
      calculate({ allocation, allocationAsset }) {
        if (!allocation) return {};

        const index = Math.min(allocationAsset, allocation.weights.length) - 1;
        return { allocationAssetWeight: allocation.weights[index], allocationAssetRiskShare: allocation.shares[index],
          portfolioDeviationPercent: allocation.volatility };
      },
      outputNumberOptions: { maximumSignificantDigits: 8 }
    }],
    ['black-litterman-returns', {
      fields: [
        { id: 'allocationBenchmark', type: 'series', value: '0.5\n0.3\n0.2' },
        allocationCovarianceField,
        { id: 'allocationRiskAversion', type: 'number', value: 2.5, min: 0 },
        { id: 'allocationPriorScale', type: 'number', value: 0.05, min: 0 },
        { id: 'allocationViews', type: 'matrix', value: '1 -1 0\n0 0 1' },
        { id: 'allocationViewReturns', type: 'series', value: '3\n5' },
        { id: 'allocationViewCovariance', type: 'matrix', value: '0.0025 0\n0 0.0004' },
        { id: 'allocationAsset', value: 1, min: 1, max: 12 }
      ],
      horizontal: 'allocationAsset',
      domain: ({ allocation }) => [1, allocation?.prior.length ?? 1],
      discrete: true,
      prepareParameters: parameters => ({ ...parameters, allocation: blackLittermanReturns(parameters) }),
      outputs: ['allocationPriorReturn', 'allocationPosteriorReturn'],
      calculate({ allocation, allocationAsset }) {
        if (!allocation) return {};

        const index = Math.min(allocationAsset, allocation.prior.length) - 1;
        return { allocationPriorReturn: 100 * allocation.prior[index], allocationPosteriorReturn: 100 * allocation.posterior[index] };
      },
      outputNumberOptions: { maximumSignificantDigits: 8 }
    }],
    ['weighted-observations', {
      fields: [
        { id: 'weightedValues', type: 'series', value: '5\n10\n-2' },
        { id: 'weightedMasses', type: 'series', value: '30\n50\n20' },
        { id: 'weightedObservation', value: 1, min: 1, max: 64 }
      ],
      horizontal: 'weightedObservation',
      domain: ({ contributions }) => [1, contributions?.length ?? 1],
      outputs: ['weightedObservationMean', 'weightedObservationContribution'],
      readouts: ['weightedObservationShare', 'weightedTotalMass', 'weightedTotalProduct'],
      discrete: true,
      prepareParameters(parameters) {
        const { weightedValues, weightedMasses } = parameters;
        if (!validSample(weightedValues) || !vectorMatches(weightedMasses, weightedValues.length) || weightedMasses.some(mass => mass < 0)) return parameters;

        const maximum = Math.max(...weightedMasses);
        if (!(maximum > 0)) return parameters;

        const scaled = weightedMasses.map(mass => mass / maximum);
        const total = scaled.reduce((sum, mass) => sum + mass, 0);
        const shares = scaled.map(mass => mass / total);
        const contributions = weightedValues.map((value, index) => value * shares[index]);
        const average = contributions.reduce((sum, contribution) => sum + contribution, 0);
        return { ...parameters, shares, contributions, average, weightedTotalMass: total * maximum,
          weightedTotalProduct: (average * total) * maximum };
      },
      calculate({ weightedObservation, shares, contributions, average, weightedTotalMass, weightedTotalProduct }) {
        if (!contributions) return {};

        const index = Math.min(weightedObservation, contributions.length) - 1;
        return { weightedObservationMean: average, weightedObservationContribution: contributions[index],
          weightedObservationShare: shares[index], weightedTotalMass, weightedTotalProduct };
      },
      outputNumberOptions: { maximumSignificantDigits: 8 }
    }],
    ['weighted-products', {
      fields: [
        { id: 'weightedPairs', type: 'matrix', value: '1000000 0\n500000 100\n300000 50' },
        { id: 'weightedObservation', value: 3, min: 1, max: 64 }
      ],
      horizontal: 'weightedObservation',
      domain: ({ weightedPairs }) => [1, Math.min(weightedPairs.length, 64)],
      outputs: ['weightedTotalProduct', 'weightedObservationProduct'],
      discrete: true,
      prepareParameters(parameters) {
        const { weightedPairs } = parameters;
        if (weightedPairs.length < 1 || weightedPairs.length > 64 || !matrixMatches(weightedPairs, weightedPairs.length, 2) ||
            weightedPairs.some(([amount, percent]) => amount < 0 || percent < 0)) return parameters;

        const products = weightedPairs.map(([amount, percent]) => amount * (percent / 100));
        return { ...parameters, weightedProducts: products };
      },
      calculate({ weightedObservation, weightedProducts }) {
        if (!weightedProducts) return {};

        const index = Math.min(weightedObservation, weightedProducts.length) - 1;
        const total = weightedProducts.slice(0, index + 1).reduce((sum, product) => sum + product, 0);
        return { weightedTotalProduct: total, weightedObservationProduct: weightedProducts[index] };
      },
      outputNumberOptions: { maximumSignificantDigits: 8 }
    }],
    ['covariance-from-correlation', {
      fields: [
        { id: 'firstVolatility', type: 'number', value: 20, min: 0 },
        { id: 'secondVolatility', type: 'number', value: 30, min: 0 },
        { id: 'allocationPairCorrelation', value: 0.5, min: -1, max: 1, step: 0.01 }
      ],
      horizontal: 'allocationPairCorrelation',
      domain: () => [-1, 1, 100],
      outputs: ['returnCovariance'],
      calculate: ({ firstVolatility, secondVolatility, allocationPairCorrelation }) => ({
        returnCovariance: (firstVolatility / 100) * (secondVolatility / 100) * allocationPairCorrelation
      }),
      outputNumberOptions: { maximumSignificantDigits: 8 }
    }],
    ['two-asset-centered-var', {
      fields: [
        { id: 'firstWeight', value: 50, min: 0, max: 100, step: 0.5 },
        { id: 'allocationFirstVar', type: 'number', value: 15, min: 0 },
        { id: 'allocationSecondVar', type: 'number', value: 20, min: 0 },
        { id: 'allocationPairCorrelation', value: 0.5, min: -1, max: 1, step: 0.01 }
      ],
      horizontal: 'firstWeight',
      domain: () => [0, 100, 100],
      outputs: ['allocationPortfolioVar'],
      calculate({ firstWeight, allocationFirstVar, allocationSecondVar, allocationPairCorrelation }) {
        const first = firstWeight / 100 * allocationFirstVar;
        const second = (1 - firstWeight / 100) * allocationSecondVar;
        return { allocationPortfolioVar: Math.sqrt(Math.max(0, first ** 2 + second ** 2 + 2 * first * second * allocationPairCorrelation)) };
      },
      outputNumberOptions: { maximumSignificantDigits: 8 }
    }],
    ['weighted-capital-cost', {
      fields: [
        { id: 'capitalDebtShare', value: 40, min: 0, max: 100, step: 0.5 },
        { id: 'capitalEquityCost', type: 'number', value: 10 },
        { id: 'capitalDebtCost', type: 'number', value: 5 },
        { id: 'corporateTax', type: 'number', value: 25, min: 0, max: 100 }
      ],
      horizontal: 'capitalDebtShare',
      domain: () => [0, 100, 100],
      outputs: ['capitalWeightedCost'],
      readouts: ['capitalAfterTaxDebtCost', 'capitalEquityContribution', 'capitalDebtContribution'],
      calculate({ capitalDebtShare, capitalEquityCost, capitalDebtCost, corporateTax }) {
        const fraction = capitalDebtShare / 100;
        const capitalAfterTaxDebtCost = capitalDebtCost * (1 - corporateTax / 100);
        const capitalEquityContribution = (1 - fraction) * capitalEquityCost;
        const capitalDebtContribution = fraction * capitalAfterTaxDebtCost;
        return { capitalAfterTaxDebtCost, capitalEquityContribution, capitalDebtContribution,
          capitalWeightedCost: capitalEquityContribution + capitalDebtContribution };
      },
      outputNumberOptions: { maximumSignificantDigits: 8 }
    }],
    ['normal-tail-risk', {
      ...tailSensitivity,
      fields: [
        { id: 'meanReturn', value: 0, min: -20, max: 20, step: 0.1 },
        { id: 'returnDeviation', value: 2, min: 0, max: 30, step: 0.1 },
        { id: 'riskHorizon', value: 1, min: 1, max: 365 },
        confidenceField
      ],
      calculate: normalTailRisk
    }],
    ['sample-tail-risk', {
      ...tailSensitivity,
      fields: [
        { id: 'lossObservations', type: 'series', value: '-2\n-1.5\n-1\n-0.5\n0\n0.5\n1\n1.5\n2\n2.5\n3\n3.5\n4\n4.5\n5\n5.5\n6\n6.5\n7\n10' },
        confidenceField
      ],
      calculate({ lossObservations, riskConfidence }) {
        if (lossObservations.length > 250) return {};
        const risk = window.AlgopediaCharts.empiricalTailRisk(lossObservations, riskConfidence);
        return risk ? { tailVar: risk.valueAtRisk, tailExpectedShortfall: risk.expectedShortfall, segment: risk.rank } : {};
      }
    }],
    ['normal-test-p-value', {
      fields: [{ id: 'testStatistic', value: 1.96, min: -6, max: 6, step: 0.01 }],
      outputs: ['upperPValue', 'lowerPValue', 'twoSidedPValue'],
      horizontal: 'testStatistic',
      domain: () => [-6, 6, 240],
      outputNumberOptions: { maximumSignificantDigits: 5 },
      calculate: ({ testStatistic }) => ({
        upperPValue: normalCdf(-testStatistic),
        lowerPValue: normalCdf(testStatistic),
        twoSidedPValue: 2 * normalCdf(-Math.abs(testStatistic))
      })
    }],
    ['sharpe', {
      fields: [
        { id: 'return', value: 15, min: -60, max: 100, step: 1 },
        { id: 'benchmark', value: 5, min: -20, max: 30, step: 0.25 },
        { id: 'volatility', value: 10, min: 0, max: 100, step: 1 }
      ],
      outputs: ['sharpeRatio'],
      horizontal: 'return',
      domain: ({ return: portfolioReturn }) => [Math.min(-25, portfolioReturn - 10), Math.max(50, portfolioReturn + 10)],
      calculate: ({ return: portfolioReturn, benchmark, volatility }) => ({
        sharpeRatio: volatility > 0 ? (portfolioReturn - benchmark) / volatility : undefined
      })
    }],
    ['annual-growth', {
      fields: [
        ...growthExample.map((value, year) => ({ id: 'value' + year, type: 'number', value, min: 0 })),
        { id: 'period', value: 5, min: 1, max: 5 }
      ],
      outputs: ['annualGrowth', 'aagr', 'cagr'],
      horizontal: 'period',
      domain: () => [1, 5],
      calculate: annualGrowth
    }],
    ['compound-growth', {
      fields: [
        { id: 'initialValue', type: 'number', value: 1000, min: 0 },
        { id: 'endingValue', type: 'number', value: 2000, min: 0 },
        { id: 'growthYears', value: 5, min: 0.25, max: 25, step: 0.25 }
      ],
      outputs: ['cagr'],
      horizontal: 'growthYears',
      domain: () => [0.25, 25],
      steps: 99,
      calculate: ({ initialValue, endingValue, growthYears }) => ({
        cagr: 100 * compoundRate(initialValue, endingValue, growthYears)
      })
    }],
    ['annual-return-sequence', {
      fields: [
        { ...sampleInput, label: 'annualReturnsInput', value: '8\n12\n-5\n15\n10' },
        { ...sampleCount, id: 'annualReturnsCount' },
        { id: 'initialValue', type: 'number', value: 1000, min: 0 }
      ],
      outputs: ['aagr', 'cagr'],
      readouts: ['cumulativeReturn', 'endingValue'],
      horizontal: 'annualReturnsCount',
      domain: sampleDomain,
      calculate: annualReturnSequence,
      outputNumberOptions: { maximumFractionDigits: 6 }
    }],
    ['period-return-summary', {
      fields: [
        { ...sampleInput, label: 'periodReturnValues', value: '10\n-5\n15' },
        { ...sampleCount, label: 'periodReturnCount', value: 3 },
        { id: 'initialValue', type: 'number', value: 1000, min: 0 }
      ],
      outputs: ['arithmeticPeriodReturn', 'geometricPeriodReturn'],
      readouts: ['cumulativeReturn', 'endingValue'],
      horizontal: 'sampleCount', domain: sampleDomain,
      calculate(parameters) {
        const { aagr, cagr, cumulativeReturn, endingValue } =
          annualReturnSequence({ ...parameters, annualReturnsCount: parameters.sampleCount });
        return { arithmeticPeriodReturn: aagr, geometricPeriodReturn: cagr, cumulativeReturn, endingValue };
      },
      outputNumberOptions: { maximumFractionDigits: 8 }
    }],
    ['position-exposure', {
      fields: [
        { ...sampleInput, id: 'exposurePositions', value: '50\n30\n-20\n-10' },
        { ...sampleCount, label: 'exposurePositionCount', value: 4 },
        { id: 'exposureNav', type: 'number', value: 100, min: 0 }
      ],
      outputs: ['exposureGross', 'exposureNet'],
      readouts: ['exposureLong', 'exposureShort', 'exposureGrossShare', 'exposureNetShare'],
      horizontal: 'sampleCount',
      domain: ({ exposurePositions }) => sampleDomain({ sampleObservations: exposurePositions }),
      calculate: positionExposure,
      outputNumberOptions: { maximumSignificantDigits: 8 }
    }],
    ['portfolio-weighted-duration', valueWeightedHoldings(true)],
    ['market-cap-weights', valueWeightedHoldings(false)],
    ['state-discounted-payoffs', {
      ...statePricingChart,
      fields: [
        { id: 'statePricingRows', type: 'matrix', value: '40 0.97 120\n60 0.99 80' },
        statePricingIndex
      ],
      prepareParameters: prepareStatePrices
    }],
    ['consumption-discounted-payoffs', {
      ...statePricingChart,
      fields: [
        { id: 'stateConsumptionRows', type: 'matrix', value: '40 0.97 80\n60 1.05 120' },
        { id: 'stateTimePreference', value: 0.98, min: 0.1, max: 1, step: 0.01 },
        { id: 'stateRiskAversion', value: 2, min: 0, max: 20, step: 0.05 },
        statePricingIndex
      ],
      prepareParameters: prepareConsumptionStatePrices
    }],
    ['joint-output', {
      fields: [
        { id: 'jointInputQuantity', type: 'number', value: 100, min: 0 },
        { id: 'jointYieldA', type: 'number', value: 0.7, min: 0 },
        { id: 'jointYieldB', type: 'number', value: 0.2, min: 0 }
      ],
      horizontal: 'jointInputQuantity',
      domain: ({ jointInputQuantity }) => [0, Math.max(1, jointInputQuantity * 1.5), 100],
      outputs: ['jointOutputA', 'jointOutputB'],
      calculate({ jointInputQuantity, jointYieldA, jointYieldB }) {
        if (!(jointInputQuantity >= 0 && jointYieldA >= 0 && jointYieldB >= 0)) return {};
        return { jointOutputA: jointInputQuantity * jointYieldA, jointOutputB: jointInputQuantity * jointYieldB };
      },
      outputNumberOptions: { maximumSignificantDigits: 8 }
    }],
    ['lorenz-curve', {
      fields: [
        { ...sampleInput, label: 'lorenzObservations', value: '10000\n20000\n30000\n40000\n50000' },
        { id: 'lorenzPopulationShare', value: 40, min: 0, max: 100 }
      ],
      outputs: ['lorenzShare', 'equalityShare'],
      readouts: ['giniCoefficient', 'lorenzArea', 'lorenzGap'],
      horizontal: 'lorenzPopulationShare',
      domain: ({ lorenzCumulative }) => [0, 100, lorenzCumulative ? lorenzCumulative.length - 1 : 5],
      prepareParameters: lorenzDistribution,
      calculate: lorenzShares,
      outputNumberOptions: { maximumFractionDigits: 6 }
    }],
    ['market-concentration', {
      fields: [
        { ...sampleInput, label: 'marketWeights', value: '40\n30\n20\n10' },
        { id: 'marketTransfer', value: 0, min: 0, max: 100 }
      ],
      outputs: ['marketHHI', 'futureHHI'],
      readouts: ['hhiChange'],
      horizontal: 'marketTransfer',
      domain: () => [0, 100],
      prepareParameters: marketConcentration,
      calculate: concentrationAfterTransfer
    }],
    ['compound-interest', {
      fields: [
        { id: 'principal', type: 'number', value: 1000, min: 0 },
        { id: 'nominalRate', value: 5, min: -50, max: 50, step: 0.25 },
        { id: 'compoundsPerYear', value: 12, min: 1, max: 365 },
        { id: 'growthYears', value: 3, min: 0, max: 30 }
      ],
      outputs: ['periodicAmount', 'continuousAmount'],
      horizontal: 'growthYears',
      domain: () => [0, 30],
      calculate({ principal, nominalRate, compoundsPerYear, growthYears }) {
        const rate = nominalRate / 100;
        return {
          periodicAmount: principal * Math.exp(periodicLogGrowth(rate, compoundsPerYear) * growthYears),
          continuousAmount: principal * Math.exp(rate * growthYears)
        };
      }
    }],
    ['effective-annual-interest', {
      fields: [
        { id: 'nominalRate', value: 12, min: -50, max: 50, step: 0.25 },
        { id: 'compoundsPerYear', value: 12, min: 1, max: 365 }
      ],
      outputs: ['effectiveAnnualRate'],
      readouts: ['periodicInterestRate', 'effectiveAnnualFactor'],
      horizontal: 'nominalRate',
      domain: () => [-50, 50],
      outputNumberOptions: { maximumFractionDigits: 6 },
      calculate({ nominalRate, compoundsPerYear }) {
        const annualGrowth = periodicLogGrowth(nominalRate / 100, compoundsPerYear);
        return { effectiveAnnualRate: 100 * Math.expm1(annualGrowth),
          periodicInterestRate: nominalRate / compoundsPerYear, effectiveAnnualFactor: Math.exp(annualGrowth) };
      }
    }],
    ['portfolio-variance', {
      fields: [
        { id: 'firstWeight', value: 40, min: 0, max: 100 },
        { id: 'firstVolatility', type: 'number', value: 20, min: 0 },
        { id: 'secondVolatility', type: 'number', value: 30, min: 0 },
        { id: 'returnCovariance', type: 'number', value: 0.02 }
      ],
      outputs: ['portfolioVariance'],
      readouts: ['portfolioDeviationPercent'],
      horizontal: 'firstWeight',
      domain: () => [0, 100],
      numberOptions: { maximumFractionDigits: 6 },
      calculate({ firstWeight, firstVolatility, secondVolatility, returnCovariance }) {
        const weight = firstWeight / 100;
        const sigmaA = firstVolatility / 100;
        const sigmaB = secondVolatility / 100;
        const covarianceLimit = sigmaA * sigmaB;
        if (!(Math.abs(returnCovariance) <= covarianceLimit)) return {};

        const weightedA = weight * sigmaA;
        const weightedB = (1 - weight) * sigmaB;
        const variance = weightedA ** 2 + weightedB ** 2 + 2 * weight * (1 - weight) * returnCovariance;
        const portfolioVariance = Math.max(0, variance);
        return { portfolioVariance, portfolioDeviationPercent: 100 * Math.sqrt(portfolioVariance) };
      }
    }],
    ['adjusted-present-value', {
      fields: [
        { id: 'cashFlow', type: 'number', value: 2000000 },
        { id: 'cashGrowth', type: 'number', value: 10, min: -100 },
        { id: 'unleveredRate', type: 'number', value: 10, min: -99.99 },
        { id: 'debtPrincipal', type: 'number', value: 1000000, min: 0 },
        { id: 'debtRate', type: 'number', value: 5, min: 0 },
        { id: 'corporateTax', type: 'number', value: 30, min: 0, max: 100 },
        { id: 'financingEffects', type: 'number', value: 0 },
        { id: 'period', value: 5, min: 1, max: 15 }
      ],
      outputs: ['baseValue', 'taxShieldValue', 'adjustedPresentValue'],
      readouts: ['presentOperatingCashFlow', 'annualShield', 'presentTaxShield'],
      horizontal: 'period',
      domain: () => [0, 15],
      calculate: adjustedPresentValue
    }],
    ['cash-flow-bond', {
      fields: [
        { id: 'bondCashFlows', type: 'series', value: '5\n5\n5\n5\n105' },
        { id: 'bondPaymentsPerYear', value: 1, min: 1, max: 12 },
        { id: 'bondYield', type: 'number', value: 5, min: -50, max: 50 }
      ],
      outputs: ['bondPrice', 'bondAnalyticConvexity'],
      separateOutputs: ['bondAnalyticConvexity'],
      readouts: ['bondMacaulayDuration', 'bondModifiedDuration', 'bondDollarDuration', 'bondDv01', 'bondPriceDropBp'],
      horizontal: 'bondYield',
      domain: ({ bondYield }) => [Math.min(-5, bondYield), Math.max(15, bondYield), 120],
      calculate: cashFlowBond,
      outputNumberOptions: { maximumFractionDigits: 6 }
    }],
    ['effective-bond-risk', {
      fields: [
        { id: 'bondBasePrice', type: 'number', value: 100, min: 0 },
        { id: 'bondLowerYieldPrice', type: 'number', value: 102, min: 0 },
        { id: 'bondHigherYieldPrice', type: 'number', value: 96, min: 0 },
        { id: 'bondYieldShock', value: 100, min: 0.5, max: 500, step: 0.5 }
      ],
      outputs: ['bondEffectiveDuration', 'bondEffectiveConvexity'],
      separateOutputs: ['bondEffectiveConvexity'],
      horizontal: 'bondHigherYieldPrice',
      domain({ bondBasePrice, bondHigherYieldPrice }) {
        return [Math.max(0, Math.min(bondHigherYieldPrice, 0.8 * bondBasePrice)),
          Math.max(bondHigherYieldPrice, 1.2 * bondBasePrice), 120];
      },
      calculate: effectiveBondRisk,
      outputNumberOptions: { maximumFractionDigits: 6 }
    }],
    ['fx-forward-prices', {
      fields: fxParityFields,
      horizontal: 'fxYears',
      domain: () => [0, 5, 100],
      outputs: ['fxForwardSimple', 'fxForwardAnnual', 'fxForwardContinuous'],
      readouts: ['fxForwardPoints'],
      calculate: fxForwardPrices,
      outputNumberOptions: { maximumFractionDigits: 8 }
    }],
    ['fx-forward-premium', {
      fields: [
        { id: 'fxSpotRate', type: 'number', value: 1.2, min: 0 },
        { id: 'fxObservedForward', type: 'number', value: 1.212, min: 0 },
        { id: 'fxMaturityDays', value: 90, min: 1, max: 730 },
        { id: 'fxDaysPerYear', type: 'select', value: 'fxDayCount360', choices: ['fxDayCount360', 'fxDayCount365'] }
      ],
      horizontal: 'fxObservedForward',
      domain({ fxSpotRate, fxObservedForward }) {
        const spot = fxSpotRate > 0 ? fxSpotRate : 1.2;
        return [Math.min(spot * 0.9, fxObservedForward || spot), Math.max(spot * 1.1, fxObservedForward || spot), 120];
      },
      outputs: ['fxAnnualizedPremium'],
      readouts: ['fxTermPremium', 'fxForwardPoints'],
      calculate({ fxSpotRate, fxObservedForward, fxMaturityDays, fxDaysPerYear }) {
        if (!(fxSpotRate > 0 && fxObservedForward > 0 && fxMaturityDays > 0)) return {};

        const fxForwardPoints = fxObservedForward - fxSpotRate;
        const fxTermPremium = 100 * fxForwardPoints / fxSpotRate;
        const daysInYear = fxDaysPerYear === 'fxDayCount365' ? 365 : 360;
        return { fxForwardPoints, fxTermPremium, fxAnnualizedPremium: fxTermPremium * daysInYear / fxMaturityDays };
      },
      outputNumberOptions: { maximumSignificantDigits: 8 }
    }],
    ['futures-cash-and-carry', {
      fields: [
        { id: 'carrySpot', type: 'number', value: 1000, min: 0 },
        { id: 'carryFundingRate', type: 'number', value: 5 },
        { id: 'carryYears', type: 'number', value: 0.25, min: 0 },
        { id: 'carryNetReceipts', type: 'number', value: 5 },
        { id: 'carryMarketFutures', type: 'number', value: 1015 }
      ],
      horizontal: 'carryMarketFutures',
      domain(parameters) {
        const { carrySpot, carryMarketFutures } = parameters;
        const fair = cashAndCarryValues(parameters).carryFairFutures ?? carrySpot;
        const scale = Math.max(Math.abs(carrySpot || 0) * 0.05, 1);
        const selected = Number.isFinite(carryMarketFutures) ? carryMarketFutures : 0;
        return [Math.min(selected, fair || 0) - scale, Math.max(selected, fair || 0) + scale, 120];
      },
      breakpoints: parameters => [cashAndCarryValues(parameters).carryFairFutures],
      outputs: ['carryProfit', 'carryReverseProfit'],
      readouts: ['carryFairFutures', 'carryObservedBasis', 'carryFinancingCost'],
      calculate: cashAndCarryValues,
      outputNumberOptions: { maximumSignificantDigits: 9 }
    }],
    ['covered-fx-arbitrage', {
      fields: [
        ...fxParityFields,
        { id: 'fxObservedForward', type: 'number', value: 1.15, min: 0 },
        { id: 'fxQuoteNotional', type: 'number', value: 1000000, min: 0 }
      ],
      horizontal: 'fxObservedForward',
      domain(parameters) {
        const fair = simpleFxForward(parameters).fxForwardSimple ?? 1.2;
        const observed = Number.isFinite(parameters.fxObservedForward) ? parameters.fxObservedForward : fair;
        return [Math.min(observed, 0.85 * fair), Math.max(observed, 1.15 * fair), 120];
      },
      outputs: ['quoteBorrowingProfit', 'baseBorrowingProfit'],
      readouts: ['fxForwardSimple'],
      calculate: coveredFxArbitrage,
      outputNumberOptions: { maximumFractionDigits: 6 }
    }],
    ['implied-forward-rate', {
      fields: [
        { id: 'nearSpotRate', value: 3, min: -20, max: 50, step: 0.05 },
        { id: 'farSpotRate', value: 4, min: -20, max: 50, step: 0.05 },
        { id: 'nearMaturity', type: 'number', value: 1, min: 0, max: 50 },
        { id: 'farMaturity', type: 'number', value: 2, min: 0, max: 50 }
      ],
      horizontal: 'farSpotRate',
      domain: ({ farSpotRate }) => [Math.min(-5, farSpotRate), Math.max(20, farSpotRate), 100],
      outputs: ['forwardRate'],
      calculate: impliedForwardRate,
      outputNumberOptions: { maximumFractionDigits: 6 }
    }],
    ['fx-expected-spot', {
      fields: fxParityFields,
      horizontal: 'fxYears',
      domain: () => [0, 5, 100],
      outputs: ['fxExpectedSpot'],
      readouts: ['fxExpectedChange'],
      calculate(parameters) {
        const { fxForwardSimple } = simpleFxForward(parameters);
        return { fxExpectedSpot: fxForwardSimple, fxExpectedChange: 100 * (fxForwardSimple / parameters.fxSpotRate - 1) };
      },
      outputNumberOptions: { maximumFractionDigits: 8 }
    }],
    ['hull-white-rate', {
      ...hullWhiteModel,
      outputs: processChart.outputs,
      readouts: ['hwDeviation']
    }],
    ['hull-white-bond', {
      ...hullWhiteModel,
      outputs: ['hwBondPrice'],
      readouts: ['hwIntercept', 'hwExposure']
    }],
    ['hjm-forward-rate', {
      fields: [
        { id: 'initialForwardRate', type: 'number', value: 3 },
        { id: 'meanReversion', label: 'hwSpeed', type: 'number', value: 0.4, min: 0, max: 20 },
        { id: 'hjmVolatility', value: 1, min: 0, max: 10, step: 0.05 },
        { id: 'hjmMaturity', type: 'number', value: 5, min: 0.01, max: 30 },
        { id: 'hjmYears', type: 'number', value: 1, min: 0, max: 30 }
      ],
      outputs: processChart.outputs,
      readouts: ['hjmDrift', 'hjmInstantVolatility'],
      horizontal: 'hjmYears',
      domain: ({ hjmMaturity }) => [0, Number.isFinite(hjmMaturity) ? hjmMaturity : 5, 120],
      calculate: hjmForwardRate,
      outputNumberOptions: { maximumFractionDigits: 6 }
    }],
    ['forward-market-model', {
      fields: [
        { id: 'initialForwardRate', type: 'number', value: 3, min: 0 },
        { id: 'marketForwardDrift', value: 0, min: -20, max: 20, step: 0.25 },
        { id: 'marketForwardLoadings', type: 'series', value: '15\n8' },
        { id: 'marketForwardYears', value: 1, min: 0, max: 10, step: 0.05 }
      ],
      outputs: processChart.outputs,
      readouts: ['marketForwardVolatility'],
      horizontal: 'marketForwardYears',
      domain: () => [0, 10, 100],
      calculate: marketForwardRate,
      outputNumberOptions: { maximumFractionDigits: 6 }
    }],
    ['markov-state-probability', {
      fields: [
        { id: 'markovTransitions', type: 'matrix', value: '0.7 0.2 0.1\n0.3 0.5 0.2\n0.4 0.3 0.3' },
        { id: 'markovInitial', type: 'series', value: '1\n0\n0' },
        { id: 'markovSelectedState', value: 1, min: 1, max: 6 },
        { id: 'markovStep', value: 1, min: 0, max: 60 }
      ],
      prepareParameters: prepareMarkovChain,
      horizontal: 'markovStep',
      domain: () => [0, 60, 60],
      outputs: ['markovStateProbability'],
      readouts: matrixReadouts(['markovDistribution']),
      calculate({ markovHistory, markovStep, markovSelectedState }) {
        const distribution = markovHistory?.[Math.round(markovStep)];
        if (!distribution) return {};

        return { markovDistribution: [distribution], markovStateProbability: distribution[markovSelectedState - 1] };
      },
      outputNumberOptions: { maximumFractionDigits: 8 }
    }],
    ['hidden-markov-filter', {
      fields: [
        { id: 'markovTransitions', type: 'matrix', value: '0.9 0.1\n0.2 0.8' },
        { id: 'markovInitial', type: 'series', value: '0.5\n0.5' },
        { id: 'hmmEmissions', type: 'matrix', value: '0.7 0.3\n0.2 0.8' },
        { id: 'hmmObservations', type: 'series', value: '1\n1\n2\n2\n1\n2\n1\n1' },
        { id: 'markovSelectedState', value: 1, min: 1, max: 6 },
        { id: 'hmmStep', value: 1, min: 1, max: 128 }
      ],
      prepareParameters: prepareHiddenMarkov,
      horizontal: 'hmmStep',
      domain: ({ hmmObservations }) => [1, Math.min(128, Math.max(1, hmmObservations.length))],
      outputs: ['hmmPriorProbability', 'hmmPosteriorProbability'],
      readouts: {
        ...matrixReadouts(['hmmPosteriorStates']),
        hmmLogLikelihood: ({ result, numbers }) => Number.isFinite(result.hmmLogLikelihood) ? numbers.format(result.hmmLogLikelihood) : '—'
      },
      calculate({ hmmHistory, hmmStep, markovSelectedState }) {
        const state = markovSelectedState - 1;
        const row = hmmHistory?.[Math.round(hmmStep) - 1];
        if (!row) return {};

        return {
          hmmPriorProbability: row.prior[state], hmmPosteriorProbability: row.posterior[state],
          hmmPosteriorStates: [row.posterior], hmmLogLikelihood: row.likelihood
        };
      },
      outputNumberOptions: { maximumFractionDigits: 8 }
    }],
    ['markov-decision-values', {
      fields: [
        { id: 'mdpFirstTransitions', type: 'matrix', value: '0.8 0.2\n0.4 0.6' },
        { id: 'mdpSecondTransitions', type: 'matrix', value: '0.5 0.5\n0.1 0.9' },
        { id: 'mdpRewards', type: 'matrix', value: '2 4\n-1 0.5' },
        { id: 'mdpPolicy', type: 'matrix', value: '0.75 0.25\n0.5 0.5' },
        { id: 'mdpDiscount', value: 0.9, min: 0, max: 0.99, step: 0.01 },
        { id: 'markovSelectedState', value: 1, min: 1, max: 6 },
        { id: 'mdpIteration', value: 10, min: 0, max: 100 }
      ],
      prepareParameters: prepareDecisionProcess,
      horizontal: 'mdpIteration',
      domain: () => [0, 100, 100],
      outputs: ['mdpFinitePolicyValue', 'mdpFiniteOptimalValue'],
      readouts: matrixReadouts(['mdpPolicyValues', 'mdpActionValues', 'mdpGreedyActions']),
      calculate({ mdpHistory, mdpIteration, markovSelectedState, mdpPolicyValues, mdpActionValues, mdpGreedyActions }) {
        const row = mdpHistory?.[Math.round(mdpIteration)];
        if (!row) return {};

        const state = markovSelectedState - 1;
        return {
          mdpFinitePolicyValue: row.policy[state], mdpFiniteOptimalValue: row.optimal[state],
          mdpPolicyValues: [mdpPolicyValues], mdpActionValues, mdpGreedyActions: [mdpGreedyActions]
        };
      },
      outputNumberOptions: { maximumFractionDigits: 7 }
    }],
    ['temporal-difference-updates', {
      fields: [
        { id: 'tdCurrentValue', type: 'number', value: 2 },
        { id: 'tdNextValue', type: 'number', value: 3 },
        { id: 'tdCurrentActionValue', type: 'number', value: 1 },
        { id: 'tdNextActionValues', type: 'series', value: '2\n4' },
        { id: 'tdNextAction', value: 1, min: 1, max: 64 },
        { id: 'tdReward', type: 'number', value: 1 },
        { id: 'mdpDiscount', value: 0.9, min: 0, max: 1, step: 0.01 },
        { id: 'tdLearningRate', value: 0.25, min: 0, max: 1, step: 0.01 }
      ],
      horizontal: 'tdLearningRate',
      domain: () => [0, 1, 100],
      outputs: ['tdUpdatedValue', 'tdUpdatedSarsa', 'tdUpdatedQLearning'],
      readouts: ['tdValueTarget', 'tdSarsaTarget', 'tdQLearningTarget'],
      calculate: temporalDifferenceUpdates,
      outputNumberOptions: { maximumFractionDigits: 7 }
    }],
    ['gradient-optimization', {
      fields: [
        { id: 'optimizerMethod', type: 'select', value: 'optimizerFullGradient', choices: [
          'optimizerFullGradient', 'optimizerStochastic', 'optimizerMiniBatch', 'optimizerMomentum',
          'optimizerNesterov', 'optimizerAdaGrad', 'optimizerRmsProp', 'optimizerAdam'
        ] },
        { id: 'optimizerObservations', type: 'series', value: '1\n3\n6\n8\n9' },
        { id: 'optimizerInitial', type: 'number', value: 0 },
        { id: 'optimizerRate', value: 0.1, min: 0, max: 1.5, step: 0.01 },
        { id: 'optimizerBatchSize', value: 3, min: 1, max: 64 },
        { id: 'optimizerDecay', value: 0.9, min: 0, max: 0.999, step: 0.001 },
        { id: 'optimizerSecondDecay', value: 0.999, min: 0, max: 0.999, step: 0.001 },
        { id: 'optimizerStep', value: 15, min: 0, max: 120 }
      ],
      prepareParameters: prepareGradientOptimization,
      horizontal: 'optimizerStep',
      domain: () => [0, 120, 120],
      outputs: ['optimizerEstimate', 'optimizerLoss'],
      separateOutputs: ['optimizerLoss'],
      readouts: ['optimizerGradient', 'optimizerOptimum'],
      calculate({ training, optimizerStep, optimizerOptimum }) {
        return { ...training?.[Math.round(optimizerStep)], optimizerOptimum };
      },
      outputNumberOptions: { maximumFractionDigits: 8 }
    }],
    ['penalized-position-loss', {
      fields: [
        { id: 'positionScenarioReturns', type: 'series', value: '0.02\n-0.01\n0.03\n0.01' },
        { id: 'positionSize', value: 1, min: -20, max: 20, step: 0.1 },
        { id: 'positionPenalty', value: 0.01, min: 0, max: 0.5, step: 0.005 },
        { id: 'lossScenario', value: 1, min: 1, max: 64 }
      ],
      prepareParameters: preparePositionLoss,
      horizontal: 'positionSize',
      domain: () => [-20, 20, 120],
      outputs: ['positionScenarioLoss', 'positionExpectedLoss'],
      calculate: penalizedPositionLoss,
      outputNumberOptions: { maximumFractionDigits: 8 }
    }],
    ['fibonacci-retracement-level', fibonacciPriceModel(false)],
    ['fibonacci-extension-level', fibonacciPriceModel(true)],
    ['fibonacci-sequence', {
      fields: [
        { id: 'fibonacciFirst', type: 'number', value: 0 },
        { id: 'fibonacciSecond', type: 'number', value: 1 },
        { id: 'fibonacciIndex', value: 10, min: 0, max: 60 }
      ],
      prepareParameters: prepareFibonacciSequence,
      horizontal: 'fibonacciIndex',
      domain: () => [0, 60, 60],
      outputs: ['fibonacciTerm', 'fibonacciTermRatio'],
      separateOutputs: ['fibonacciTermRatio'],
      calculate({ sequence, fibonacciIndex }) {
        const index = Math.round(fibonacciIndex);
        const current = sequence?.[index];
        const previous = sequence?.[index - 1];
        return {
          fibonacciTerm: current,
          fibonacciTermRatio: previous ? current / previous : undefined
        };
      },
      outputNumberOptions: { maximumSignificantDigits: 14 }
    }],
    ['kaufman-average-step', {
      fields: [
        { id: 'kaufmanCloses', type: 'series', value: '100\n102\n101\n104\n106' },
        { id: 'kaufmanPrevious', type: 'number', value: 103 },
        { id: 'fastSCPeriod', value: 2, min: 1, max: 30 },
        { id: 'slowSCPeriod', value: 30, min: 1, max: 100 }
      ],
      horizontal: 'fastSCPeriod',
      domain: () => [1, 30, 29],
      outputs: ['kamaUpdatedAverage', 'kamaSmoothing'],
      separateOutputs: ['kamaSmoothing'],
      readouts: ['kamaEfficiency', 'kamaFastWeight', 'kamaSlowWeight'],
      calculate: kaufmanAverageStep,
      outputNumberOptions: { maximumFractionDigits: 8 }
    }],
    ['spot-curve-discounting', {
      fields: [
        ...spotCurveFields,
        { id: 'curveMaturity', type: 'number', value: 3, min: 0 }
      ],
      prepareParameters: prepareSpotCurve,
      horizontal: 'curveMaturity',
      domain({ curveNodes, curveCashFlows, curveMaturity, curvePaymentValues }) {
        const selected = Number.isFinite(curveMaturity) ? curveMaturity : 0;
        const end = curvePaymentValues ? Math.max(curveNodes.at(-1)[0], ...curveCashFlows.map(row => row[0])) : 10;
        return [0, Math.max(end, selected), 120];
      },
      breakpoints: ({ curveNodes }) => curveNodes.map(row => row[0]),
      outputs: ['curveSpotYield', 'curveDiscountFactor'],
      separateOutputs: ['curveDiscountFactor'],
      readouts: {
        ...matrixReadouts(['curvePaymentValues']),
        curvePresentValue: ({ result, numbers }) => Number.isFinite(result.curvePresentValue) ? numbers.format(result.curvePresentValue) : '—'
      },
      calculate({ curveNodes, curveCompounding, curveMaturity, curvePresentValue, curvePaymentValues }) {
        if (!curvePaymentValues || !(curveMaturity >= 0)) return {};

        const curveSpotYield = interpolatedRate(curveNodes, curveMaturity);
        return {
          curveSpotYield, curveDiscountFactor: discountFactor(curveSpotYield, curveMaturity, curveCompounding),
          curvePresentValue, curvePaymentValues
        };
      },
      outputNumberOptions: { maximumFractionDigits: 8 }
    }],
    ['bond-z-spread', {
      fields: [
        ...spotCurveFields.slice(0, 2),
        { id: 'curveMarketPrice', type: 'number', value: 985, min: 0.000001 },
        { id: 'curveZSpread', type: 'number', value: 100 }
      ],
      horizontal: 'curveZSpread',
      domain({ zSpreadLimit, zSpreadEstimate, curveZSpread }) {
        const selected = Number.isFinite(curveZSpread) ? curveZSpread : 0;
        const estimate = zSpreadEstimate ?? 0;
        return [Math.max(zSpreadLimit ?? -200, Math.min(-200, selected, estimate)),
          Math.max(400, selected, estimate), 160];
      },
      breakpoints: ({ zSpreadEstimate }) => [zSpreadEstimate],
      prepareParameters: prepareZSpread,
      outputs: ['zSpreadModelPrice', 'curveMarketPrice'], readouts: ['zSpreadEstimate'],
      calculate({ zSpreadPayments, zSpreadLimit, zSpreadEstimate, curveMarketPrice, curveZSpread }) {
        if (!zSpreadPayments) return {};

        const zSpreadModelPrice = curveZSpread >= zSpreadLimit ? zSpreadPrice(zSpreadPayments, curveZSpread) : undefined;
        return { zSpreadModelPrice, curveMarketPrice, zSpreadEstimate };
      },
      outputNumberOptions: { maximumSignificantDigits: 8 }
    }],
    ['option-book-greeks', {
      fields: [
        { id: 'optionBook', type: 'matrix', value: '1 100 0.5 2 100\n-1 90 0.5 -1 100' },
        { id: 'optionStockShares', type: 'number', value: 40 },
        { id: 'spot', type: 'number', value: 100, min: 0.000001 },
        { id: 'volatility', label: 'annualVolatility', type: 'number', value: 20, min: 0.000001 },
        { id: 'interest', type: 'number', value: 3 }
      ],
      horizontal: 'spot',
      domain: ({ spot }) => [0.5 * spot, 1.5 * spot, 160],
      outputs: ['optionTotalDelta', 'optionBookGamma'], separateOutputs: ['optionBookGamma'],
      readouts: ['optionBookDelta', 'optionNeutralizingShares', 'optionGammaDollars'],
      calculate: optionPortfolioGreeks,
      outputNumberOptions: { maximumSignificantDigits: 8 }
    }],
    ['curve-rate-sensitivity', {
      fields: [
        ...spotCurveFields,
        { id: 'curveRiskKnot', value: 2, min: 1, max: 64 },
        { id: 'bondYieldShock', value: 25, min: 0.5, max: 500, step: 0.5 }
      ],
      horizontal: 'curveRiskKnot',
      domain: ({ curveRiskRows }) => [1, curveRiskRows?.length ?? 1],
      prepareParameters: prepareCurveSensitivity,
      outputs: ['curveRiskDuration', 'curveRiskConvexity'],
      separateOutputs: ['curveRiskConvexity'],
      readouts: ['curveRiskMaturity', 'curvePresentValue', 'curveRiskLowerPrice', 'curveRiskHigherPrice',
        'curveWeightedTime', 'curveParallelDuration', 'curveParallelConvexity'],
      calculate({ curveRiskKnot, curveRiskRows, curvePresentValue, curveWeightedTime, curveParallelDuration, curveParallelConvexity }) {
        return { ...curveRiskRows?.[curveRiskKnot - 1], curvePresentValue, curveWeightedTime, curveParallelDuration, curveParallelConvexity };
      },
      outputNumberOptions: { maximumSignificantDigits: 8 }
    }],
    ['bootstrapped-spot-rates', {
      fields: [
        { id: 'bootstrapQuotes', type: 'matrix', value: '1000 0 950\n2000 5 1800\n3000 5 2600' },
        { id: 'bootstrapFrequency', value: 1, min: 1, max: 4 },
        { id: 'bootstrapKnot', value: 2, min: 1, max: 64 }
      ],
      prepareParameters: prepareYieldBootstrap,
      horizontal: 'bootstrapKnot',
      domain: ({ bootstrapQuotes }) => [1, Math.min(64, Math.max(1, bootstrapQuotes.length))],
      outputs: ['bootstrapAnnualRate', 'bootstrapContinuousRate', 'bootstrapDiscount'],
      separateOutputs: ['bootstrapDiscount'],
      readouts: ['bootstrapYears'],
      calculate({ bootstrapCurve, bootstrapKnot }) {
        return bootstrapCurve?.[Math.round(bootstrapKnot) - 1] ?? {};
      },
      outputNumberOptions: { maximumFractionDigits: 8 }
    }],
    ['yield-curve-interpolation', {
      fields: [
        { id: 'curveNodes', type: 'matrix', value: '1 3\n2 3.5\n5 4\n10 4.5' },
        { id: 'curveMaturity', type: 'number', value: 3, min: 0 }
      ],
      prepareParameters: prepareRateInterpolation,
      horizontal: 'curveMaturity',
      domain: ({ curveNodes, curveInterpolation }) => curveInterpolation ? [curveNodes[0][0], curveNodes.at(-1)[0], 140] : [0, 10, 140],
      breakpoints: ({ curveNodes }) => curveNodes.map(row => row[0]),
      outputs: ['curveLinearYield', 'curveSplineYield', 'curvePolynomialYield'],
      calculate: interpolatedYieldCurve,
      outputNumberOptions: { maximumFractionDigits: 8 }
    }],
    ['vector-autoregression-fit', {
      fields: [
        { id: 'varObservations', type: 'matrix', value: '2 3\n1 4\n-2 1\n0 -2\n4 -1\n3 2\n1 3\n-3 0\n-2 -1\n1 0\n2 2\n3 1\n-1 3\n0 -2\n2 -1\n4 2\n0 1\n-2 0\n-1 -3\n2 0\n1 3\n3 2\n1 -1\n-1 2' },
        { id: 'varSampleLag', value: 1, min: 1, max: 4 },
        { id: 'varShockSeries', value: 1, min: 1, max: 2 },
        { id: 'varShockSize', value: 1, min: -5, max: 5, step: 0.1 },
        { id: 'varSampleHorizon', value: 1, min: 0, max: 14 }
      ],
      prepareParameters: prepareVectorAutoregression,
      horizontal: 'varSampleHorizon',
      domain: () => [0, 14, 14],
      outputs: ['varFirstForecast', 'varSecondForecast', 'varFirstResponse', 'varSecondResponse'],
      separateOutputs: ['varFirstResponse', 'varSecondResponse'],
      readouts: {
        ...matrixReadouts(['varCoefficientMatrix', 'varResidualMeans', 'varInnovationCovariance']),
        ...Object.fromEntries(['varLogLikelihood', 'varResponseCount', 'varParameterCount', 'varAic', 'varBic', 'varHq']
          .map(id => [id, ({ result, numbers }) => Number.isFinite(result[id]) ? numbers.format(result[id]) : '—']))
      },
      calculate({ vectorFit, varSampleHorizon }) {
        const index = Math.round(varSampleHorizon);
        if (!vectorFit?.forecast[index]) return {};

        const [varFirstForecast, varSecondForecast] = vectorFit.forecast[index];
        const [varFirstResponse, varSecondResponse] = vectorFit.response[index];
        return { ...vectorFit, varFirstForecast, varSecondForecast, varFirstResponse, varSecondResponse };
      },
      outputNumberOptions: { maximumFractionDigits: 5 }
    }],
    ['linear-state-space', {
      fields: [
        { id: 'kalmanState', type: 'series', value: '100\n0.5' },
        { id: 'kalmanTransition', type: 'matrix', value: '1 1\n0 1' },
        { id: 'kalmanControl', type: 'series', value: '0\n0' },
        { id: 'kalmanObservation', type: 'matrix', value: '1 0' },
        { id: 'stateSpaceProcessNoise', type: 'series', value: '0.2\n0.4' },
        { id: 'stateSpaceObservationNoise', type: 'series', value: '2' },
        { id: 'stateSpaceNoiseScale', value: 1, min: -3, max: 3, step: 0.05 }
      ],
      outputs: ['stateSpaceFirstState', 'stateSpaceFirstObservation'],
      readouts: matrixReadouts(['stateSpaceState', 'stateSpaceObservations']),
      horizontal: 'stateSpaceNoiseScale',
      domain: () => [-3, 3, 100],
      calculate: stateSpaceStep,
      outputNumberOptions: { maximumFractionDigits: 6 }
    }],
    ['kalman-measurement-step', {
      fields: [
        { id: 'kalmanState', type: 'series', value: '100\n0.5' },
        { id: 'kalmanTransition', type: 'matrix', value: '1 1\n0 1' },
        { id: 'kalmanControl', type: 'series', value: '0\n0' },
        { id: 'kalmanStateCovariance', type: 'matrix', value: '1 0\n0 1' },
        { id: 'kalmanProcessCovariance', type: 'matrix', value: '0.25 0.5\n0.5 1' },
        { id: 'kalmanObservation', type: 'matrix', value: '1 0' },
        { id: 'kalmanMeasurements', type: 'series', value: '103' },
        { id: 'kalmanMeasurementCovariance', type: 'matrix', value: '4' },
        { id: 'kalmanNoiseScale', value: 1, min: 0, max: 4, step: 0.05 }
      ],
      outputs: ['kalmanPrior', 'kalmanPosterior'],
      readouts: matrixReadouts(['kalmanPriorState', 'kalmanPosteriorState', 'kalmanPriorCovariance',
        'kalmanInnovation', 'kalmanInnovationCovariance', 'kalmanGain', 'kalmanPosteriorCovariance']),
      horizontal: 'kalmanNoiseScale',
      domain: () => [0, 4, 80],
      prepareParameters: prepareKalmanStep,
      calculate: kalmanMeasurementStep,
      outputNumberOptions: { maximumFractionDigits: 6 }
    }],
    ['fra-settlement', {
      fields: [
        { id: 'fraPrincipal', type: 'number', value: 5000000, min: 0 },
        { id: 'fraContractRate', value: 2.5, min: -10, max: 50, step: 0.05 },
        { id: 'fraResetRate', value: 3, min: -10, max: 50, step: 0.05 },
        { id: 'fraDays', value: 180, min: 1, max: 720 },
        { id: 'fraBasis', value: 360, min: 360, max: 365, step: 5 }
      ],
      horizontal: 'fraResetRate',
      domain: ({ fraResetRate }) => [Math.min(-5, fraResetRate), Math.max(12, fraResetRate), 100],
      outputs: ['fraStartPayment', 'fraEndPayment'],
      calculate: fraSettlement
    }]
  ]);

  window.AlgopediaFormulaModels = models;
})();
