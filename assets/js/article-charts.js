(() => {
  const pageLabels = {};

  function chartLabels(name) {
    pageLabels[name] ??= JSON.parse(document.getElementById('article-chart-labels').dataset[name]);
    return pageLabels[name];
  }

  function themeOptions(block) {
    const { backgroundColor, borderTopColor, color, colorScheme, fontFamily } = getComputedStyle(block);
    const crosshairColor = colorScheme === 'dark' ? '#8293ac' : '#65748d';
    return {
      layout: { background: { type: 'solid', color: backgroundColor }, textColor: color, fontFamily },
      grid: { vertLines: { color: borderTopColor }, horzLines: { color: borderTopColor } },
      timeScale: { borderColor: borderTopColor },
      rightPriceScale: { borderColor: borderTopColor },
      crosshair: { vertLine: { color: crosshairColor }, horzLine: { color: crosshairColor } }
    };
  }

  function watchTheme(block, chart, updateSeries = () => {}) {
    const update = () => {
      chart.applyOptions(themeOptions(block));
      updateSeries();
    };
    new MutationObserver(update).observe(document.documentElement, {
      attributes: true, attributeFilter: ['data-theme']
    });
    matchMedia('(prefers-color-scheme: dark)').addEventListener('change', update);
  }

  function makeLabel(container, text) {
    const label = document.createElement('label');
    const caption = document.createElement('span');
    caption.textContent = text;
    label.append(caption);
    container.append(label);
    return { label, caption };
  }

  function rangeControl(container, field, text, locale) {
    const { label, caption } = makeLabel(container, text);
    const input = document.createElement('input');
    input.name = field.id;
    input.type = 'range';
    input.min = field.min;
    input.max = field.max;
    input.step = field.step ?? 1;
    input.value = field.value;

    const readout = document.createElement('strong');
    readout.dataset.chartParamValue = '';
    readout.setAttribute('aria-hidden', 'true');
    caption.append(' ', readout);
    label.append(input);
    const numbers = new Intl.NumberFormat(locale, {
      maximumFractionDigits: Math.max(2, String(input.step).split('.')[1]?.length ?? 0)
    });
    return {
      id: field.id,
      input,
      read() {
        readout.textContent = numbers.format(input.valueAsNumber);
        return input.valueAsNumber;
      }
    };
  }

  function numberControl(container, field, text) {
    const { label } = makeLabel(container, text);
    const input = document.createElement('input');
    input.name = field.id;
    input.type = 'number';
    input.step = field.step ?? 'any';
    input.value = field.value;
    if (field.min !== undefined) input.min = field.min;
    if (field.max !== undefined) input.max = field.max;
    label.append(input);
    return { id: field.id, input, read: () => input.validity.valid ? input.valueAsNumber : NaN };
  }

  function seriesControl(container, field, text) {
    const { label } = makeLabel(container, text);
    const input = document.createElement('textarea');
    input.name = field.id;
    input.rows = 5;
    input.value = Array.isArray(field.value)
      ? field.value.map(row => Array.isArray(row) ? row.join(' ') : row).join('\n')
      : field.value;
    label.append(input);
    return {
      id: field.id,
      input,
      read() {
        const contents = input.value.trim();
        if (!contents) return [];

        const readNumber = line => {
          const value = line.trim().replace(',', '.').replace('−', '-');
          return /^[+-]?(?:\d+(?:\.\d+)?|\.\d+)(?:e[+-]?\d+)?$/i.test(value) ? Number(value) : NaN;
        };
        const lines = contents.split(/\r?\n/);
        return field.type === 'matrix' ? lines.map(line => line.trim().split(/\s+/).map(readNumber)) : lines.map(readNumber);
      }
    };
  }

  function empiricalTailRisk(losses, confidence) {
    const certainty = Math.round(confidence * 10);
    if (!losses.length || !losses.every(Number.isFinite) || !(certainty > 0 && certainty < 1000)) return;

    const sorted = losses.slice().sort((left, right) => left - right);
    const count = sorted.length;
    const rank = Math.ceil(count * certainty / 1000);
    const tail = count * (1000 - certainty) / 1000;
    const whole = Math.floor(tail);
    const maximum = sorted[count - 1];
    let shortfall = (tail - whole) * (maximum - sorted[count - whole - 1]);
    for (let index = count - whole; index < count; index++) shortfall += maximum - sorted[index];
    return { rank, valueAtRisk: sorted[rank - 1], expectedShortfall: maximum - shortfall / tail };
  }

  function shapeMoments(observations) {
    const count = observations.length;
    if (count < 2 || !observations.every(Number.isFinite)) return {};

    const scale = Math.max(...observations.map(Math.abs));
    if (!scale) return {};

    const origin = observations[0] / scale;
    const centered = observations.map(value => value / scale - origin);
    const mean = centered.reduce((total, value) => total + value, 0) / count;
    let squares = 0;
    let cubes = 0;
    let fourthPowers = 0;
    for (const value of centered) {
      const deviation = value - mean;
      squares += deviation ** 2;
      cubes += deviation ** 3;
      fourthPowers += deviation ** 4;
    }
    if (!(squares > 0)) return {};

    const skewness = Math.sqrt(count) * cubes / squares ** 1.5;
    const kurtosis = count * fourthPowers / squares ** 2;
    const excess = kurtosis - 3;
    const adjustedSkewness = count >= 3 ? Math.sqrt(count * (count - 1)) / (count - 2) * skewness : undefined;
    const adjustedExcess = count >= 4 ? (count - 1) * ((count + 1) * excess + 6) / ((count - 2) * (count - 3)) : undefined;
    return { skewness, kurtosis, excess, adjustedSkewness, adjustedExcess };
  }

  function jointDiscreteEntropy(weights, firstMultiplier = 1) {
    const width = weights[0]?.length ?? 0;
    if (!width || width > 12 || weights.length > 12 || !(firstMultiplier >= 0 && firstMultiplier <= 4) ||
        !weights.every(row => row.length === width && row.every(weight => Number.isFinite(weight) && weight >= 0))) return {};

    const scale = Math.max(...weights.flat());
    if (scale === 0) return {};

    const table = weights.map(row => row.map(weight => weight / scale));
    table[0][0] *= firstMultiplier;
    const rows = table.map(row => row.reduce((sum, weight) => sum + weight, 0));
    const total = rows.reduce((sum, weight) => sum + weight, 0);
    if (total === 0) return {};

    const columns = table[0].map((_, column) => table.reduce((sum, row) => sum + row[column], 0));
    const entropy = weights => weights.reduce((sum, weight) => {
      const probability = weight / total;
      return probability > 0 ? sum - probability * Math.log2(probability) : sum;
    }, 0);
    const entropyX = entropy(rows);
    const entropyY = entropy(columns);
    const entropyJoint = entropy(table.flat());
    return {
      entropyX, entropyY, entropyJoint,
      entropyXGivenY: Math.max(0, entropyJoint - entropyY),
      entropyYGivenX: Math.max(0, entropyJoint - entropyX),
      mutualInformation: Math.max(0, entropyX + entropyY - entropyJoint)
    };
  }

  function autocorrelation(observations, lag, paired = false) {
    const count = observations.length;
    const pairs = count - lag;
    if (!Number.isSafeInteger(lag) || lag < 0 || count < 2 || pairs < (paired ? 2 : 1) ||
        !observations.every(Number.isFinite)) return;

    const scale = Math.max(...observations.map(Math.abs));
    if (!scale) return;

    const origin = observations[0] / scale;
    const values = observations.map(value => value / scale - origin);
    const mean = values.reduce((total, value) => total + value, 0) / count;
    let firstMean = mean;
    let secondMean = mean;
    if (paired) {
      firstMean = values.slice(0, pairs).reduce((total, value) => total + value, 0) / pairs;
      secondMean = values.slice(lag).reduce((total, value) => total + value, 0) / pairs;
    }

    let cross = 0;
    let firstSquares = 0;
    let secondSquares = 0;
    for (let index = 0; index < pairs; index++) {
      const first = values[index] - firstMean;
      const second = values[index + lag] - secondMean;
      cross += first * second;
      firstSquares += first ** 2;
      secondSquares += second ** 2;
    }
    const denominator = paired ? Math.sqrt(firstSquares * secondSquares)
      : values.reduce((total, value) => total + (value - mean) ** 2, 0);
    if (denominator > 0) return Math.max(-1, Math.min(1, cross / denominator));
  }

  function sampleMoments(values) {
    let mean = 0;
    let sumOfSquares = 0;
    values.forEach((value, index) => {
      const difference = value - mean;
      mean += difference / (index + 1);
      sumOfSquares += difference * (value - mean);
    });
    return { mean, variance: sumOfSquares / (values.length - 1) };
  }

  function pairedMoments(pairs) {
    const count = pairs.length;
    const [firstOrigin, secondOrigin] = pairs[0] ?? [0, 0];
    let firstOffset = 0;
    let secondOffset = 0;
    for (const [first, second] of pairs) {
      firstOffset += (first - firstOrigin) / count;
      secondOffset += (second - secondOrigin) / count;
    }
    let cross = 0;
    let firstSquares = 0;
    let secondSquares = 0;
    for (const [first, second] of pairs) {
      const firstDeviation = (first - firstOrigin) - firstOffset;
      const secondDeviation = (second - secondOrigin) - secondOffset;
      cross += firstDeviation * secondDeviation;
      firstSquares += firstDeviation ** 2;
      secondSquares += secondDeviation ** 2;
    }
    const denominator = Math.sqrt(firstSquares) * Math.sqrt(secondSquares);
    const correlation = denominator > 0 ? Math.max(-1, Math.min(1, cross / denominator)) : undefined;
    return { count, cross, firstSquares, secondSquares, correlation,
      firstMean: firstOrigin + firstOffset, secondMean: secondOrigin + secondOffset };
  }

  function activeReturnStatistics(pairs) {
    const { mean, variance } = sampleMoments(pairs.map(([asset, benchmark]) => asset - benchmark));
    const trackingError = Math.sqrt(Math.max(0, variance));
    return { mean, trackingError, informationRatio: trackingError > 0 ? mean / trackingError : undefined };
  }

  function priceLogReturn(current, previous) {
    if (!(current > 0 && previous > 0)) return NaN;

    const relativeChange = (current - previous) / previous;
    return Math.abs(relativeChange) < 0.5 ? Math.log1p(relativeChange) : Math.log(current) - Math.log(previous);
  }

  function realizedVarianceEstimates(returns, stride = 0, bandwidth = 0) {
    const count = returns.length;
    if (!count || !returns.every(Number.isFinite)) return {};

    const realized = returns.reduce((sum, value) => sum + value ** 2, 0);
    let twoScale;
    if (stride >= 2 && stride <= count) {
      let coarse = 0;
      let windowSum = 0;
      for (let index = 0; index < count; index++) {
        windowSum += returns[index] - (returns[index - stride] ?? 0);
        if (index + 1 >= stride) coarse += windowSum ** 2 / stride;
      }
      const ratio = (count - stride + 1) / (stride * count);
      twoScale = (coarse - ratio * realized) / (1 - ratio);
    }

    let kernel = realized;
    for (let lag = 1; lag < Math.min(bandwidth, count); lag++) {
      const scaledLag = lag / bandwidth;
      const weight = scaledLag <= 0.5 ? 1 - 6 * scaledLag ** 2 + 6 * scaledLag ** 3 : 2 * (1 - scaledLag) ** 3;
      let autocovariance = 0;
      for (let index = lag; index < count; index++) autocovariance += returns[index] * returns[index - lag];
      kernel += 2 * weight * autocovariance;
    }
    return { realized, twoScale, kernel: Math.max(0, kernel) };
  }

  function varianceSettlement(returns, annualPeriods, strikeVolatility, notional) {
    const { realized } = realizedVarianceEstimates(returns);
    if (!Number.isFinite(realized) || !(annualPeriods > 0 && strikeVolatility >= 0 && notional >= 0)) return {};

    const annualizedVariance = (annualPeriods / returns.length) * realized;
    const varianceStrike = (strikeVolatility / 100) ** 2;
    return { annualizedVariance, varianceStrike, realizedVolatility: 100 * Math.sqrt(annualizedVariance),
      payout: notional * (annualizedVariance - varianceStrike) };
  }

  function downsideDeviation(values, target) {
    return values.length ? Math.hypot(...values.map(value => Math.min(0, value - target))) / Math.sqrt(values.length) : undefined;
  }

  function hodrickPrescottTrend(values, smoothing) {
    if (!Number.isFinite(smoothing) || smoothing < 0 || !values.every(Number.isFinite)) return [];
    if (smoothing === 0 || values.length < 3) return values.slice();

    // Solve (D Dᵀ + I / smoothing) u = D values, then recover the trend as values − Dᵀu.
    // For small penalties, multiply both sides by smoothing to keep the coefficients bounded.
    const count = values.length - 2;
    const weight = Math.min(1, smoothing);
    const diagonalValue = weight / smoothing + 6 * weight;
    const diagonal = new Float64Array(count);
    const firstBand = new Float64Array(count);
    const secondBand = new Float64Array(count);
    const solution = new Array(count);
    for (let index = 0; index < count; index++) {
      secondBand[index] = index >= 2 ? weight / diagonal[index - 2] : 0;
      if (index >= 1) {
        firstBand[index] = (-4 * weight - secondBand[index] * firstBand[index - 1]) / diagonal[index - 1];
      }
      diagonal[index] = Math.sqrt(diagonalValue - firstBand[index] ** 2 - secondBand[index] ** 2);
      const curvature = (values[index + 2] - values[index + 1]) - (values[index + 1] - values[index]);
      solution[index] = (weight * curvature - firstBand[index] * (solution[index - 1] ?? 0) -
        secondBand[index] * (solution[index - 2] ?? 0)) / diagonal[index];
    }
    for (let index = count - 1; index >= 0; index--) {
      solution[index] = (solution[index] - (firstBand[index + 1] ?? 0) * (solution[index + 1] ?? 0) -
        (secondBand[index + 2] ?? 0) * (solution[index + 2] ?? 0)) / diagonal[index];
    }
    return values.map((value, index) => value - ((solution[index] ?? 0) -
      2 * (solution[index - 1] ?? 0) + (solution[index - 2] ?? 0)));
  }

  function averageRanks(values) {
    const order = values.map((_, index) => index).sort((first, second) => values[first] - values[second]);
    const ranks = [];
    for (let first = 0; first < order.length; ) {
      let after = first + 1;
      while (after < order.length && values[order[after]] === values[order[first]]) after++;
      const rank = (first + after + 1) / 2;
      for (let index = first; index < after; index++) ranks[order[index]] = rank;
      first = after;
    }
    return ranks;
  }

  function spearmanCorrelation(pairs) {
    if (pairs.length < 2 || !pairs.every(pair => Array.isArray(pair) && pair.length === 2 && pair.every(Number.isFinite))) return;

    const first = averageRanks(pairs.map(pair => pair[0]));
    const second = averageRanks(pairs.map(pair => pair[1]));
    const center = (pairs.length + 1) / 2;
    let cross = 0;
    let firstSquares = 0;
    let secondSquares = 0;
    for (let index = 0; index < pairs.length; index++) {
      const a = first[index] - center;
      const b = second[index] - center;
      cross += a * b;
      firstSquares += a ** 2;
      secondSquares += b ** 2;
    }
    const denominator = Math.sqrt(firstSquares * secondSquares);
    if (denominator > 0) return Math.max(-1, Math.min(1, cross / denominator));
  }

  function leastSquaresCoefficients(matrix, columns) {
    const width = matrix[0].length;
    for (let column = 0; column < columns; column++) {
      const direction = matrix.slice(column).map(row => row[column]);
      const norm = Math.hypot(...direction);
      if (!(norm > 1e-12)) return;

      direction[0] += direction[0] >= 0 ? norm : -norm;
      const length = Math.hypot(...direction);
      const reflector = direction.map(value => value / length);
      for (let target = column; target < width; target++) {
        const projection = 2 * reflector.reduce((sum, value, index) => sum + value * matrix[column + index][target], 0);
        reflector.forEach((value, index) => { matrix[column + index][target] -= projection * value; });
      }
    }

    return Array.from({ length: width - columns }, (_, target) => {
      const solution = Array(columns).fill(0);
      for (let column = columns - 1; column >= 0; column--) {
        const row = matrix[column];
        const priorTerms = solution.reduce((sum, value, index) => sum + value * row[index], 0);
        solution[column] = (row[columns + target] - priorTerms) / row[column];
      }
      return solution;
    });
  }

  const dickeyFullerCriticalCurves = {
    rootNoDeterministic: [[-2.56574, -2.2358, -3.627, 0], [-1.941, -0.2686, -3.365, 31.223], [-1.61682, 0.2656, -2.714, 25.364]],
    rootIntercept: [[-3.43035, -6.5393, -16.786, -79.433], [-2.86154, -2.8903, -4.234, -40.04], [-2.56677, -1.5384, -2.809, 0]],
    rootTrend: [[-3.95877, -9.0531, -28.428, -134.155], [-3.41049, -4.3904, -9.036, -45.374], [-3.12705, -2.5856, -3.925, -22.38]]
  };

  function dickeyFullerCriticalValues(mode, count) {
    // MacKinnon (2010), the N = 1 response surfaces at 1%, 5% and 10%.
    return dickeyFullerCriticalCurves[mode].map(curve =>
      curve.reduceRight((value, coefficient) => coefficient + value / count, 0));
  }

  function unitRootRegression(values, lags, deterministic, additionalControls, collectResiduals = false) {
    if (!Number.isSafeInteger(lags) || lags < 0 || !dickeyFullerCriticalCurves[deterministic] ||
        !values.every(Number.isFinite)) return {};

    const intercept = deterministic !== 'rootNoDeterministic';
    const trend = deterministic === 'rootTrend';
    const observations = values.length - lags - 1;
    const columnsBeforeLags = Number(intercept) + Number(trend) + (additionalControls?.(lags + 2).length ?? 0);
    const width = 1 + lags + columnsBeforeLags;
    if (observations <= width) return {};

    const origin = intercept ? values[0] : 0;
    const centered = values.map(value => value - origin);
    const scale = Math.max(...centered.map(Math.abs));
    if (!(scale > 0 && Number.isFinite(scale))) return {};

    const differences = values.slice(1).map((value, index) => (value - values[index]) / scale);
    const design = Array.from({ length: observations }, (_, index) => {
      const time = index + lags;
      return [
        ...(intercept ? [1] : []),
        ...(trend ? [(index + 1) / observations] : []),
        ...(additionalControls?.(time + 2) ?? []),
        ...Array.from({ length: lags }, (_, lag) => differences[time - 1 - lag]),
        centered[time] / scale,
        differences[time]
      ];
    });
    for (let index = Number(intercept) + Number(trend); index < width - 1; index++) {
      const amplitude = Math.max(...design.map(row => Math.abs(row[index])));
      if (!(amplitude > 0 && Number.isFinite(amplitude))) return {};
      design.forEach(row => { row[index] /= amplitude; });
    }

    const original = collectResiduals ? design.map(row => row.slice()) : undefined;
    const coefficients = leastSquaresCoefficients(design, width)?.[0];
    if (!coefficients) return {};

    const differenceError = Math.hypot(...design.slice(width).map(row => row[width])) / Math.sqrt(observations - width);
    // The lagged level is the last predictor, so its variance uses the last QR diagonal.
    const levelError = differenceError / Math.abs(design[width - 1][width - 1]);
    const levelCoefficient = coefficients.at(-1);
    const statistic = levelError > 0 ? levelCoefficient / levelError : undefined;
    const residuals = original?.map(row => coefficients.reduce((error, coefficient, index) => error - coefficient * row[index], row[width]));
    return { statistic, observations, levelCoefficient, levelError, differenceError, residuals, scale };
  }

  function augmentedDickeyFuller(values, lags, deterministic) {
    const regression = unitRootRegression(values, lags, deterministic);
    return regression.observations ? { ...regression,
      criticalValues: dickeyFullerCriticalValues(deterministic, regression.observations) } : {};
  }

  function bartlettVariance(residuals, lags) {
    const count = residuals.length;
    let sum = residuals.reduce((total, value) => total + value ** 2, 0);
    for (let lag = 1; lag <= lags; lag++) {
      let cross = 0;
      for (let index = lag; index < count; index++) cross += residuals[index] * residuals[index - lag];
      sum += 2 * (1 - lag / (lags + 1)) * cross;
    }
    return sum / count;
  }

  function phillipsPerron(values, lags, deterministic) {
    const fit = unitRootRegression(values, 0, deterministic, undefined, true);
    const { observations, levelError, differenceError, residuals, scale } = fit;
    if (!(levelError > 0 && Number.isSafeInteger(lags) && lags >= 0 && lags < observations)) return {};

    const longRun = bartlettVariance(residuals, lags);
    if (!(longRun > 0)) return {};

    const shortRun = bartlettVariance(residuals, 0);
    const longDeviation = Math.sqrt(longRun);
    const statistic = Math.sqrt(shortRun / longRun) * fit.statistic -
      (longRun - shortRun) / (2 * longDeviation) * (observations * levelError / differenceError);
    return { ...fit, statistic, uncorrectedStatistic: fit.statistic,
      shortRunVariance: shortRun * scale ** 2, longRunVariance: longRun * scale ** 2,
      criticalValues: dickeyFullerCriticalValues(deterministic, observations) };
  }

  function kpssStatistic(values, lags, trend) {
    const count = values.length;
    if (count < 3 || !Number.isSafeInteger(lags) || lags < 0 || lags >= count || !values.every(Number.isFinite)) return {};

    const centered = values.map(value => value - values[0]);
    const scale = Math.max(...centered.map(Math.abs));
    if (!(scale > 0 && Number.isFinite(scale))) return {};

    const sample = centered.map(value => value / scale);
    const mean = sample.reduce((sum, value) => sum + value / count, 0);
    const center = (count - 1) / 2;
    const timeSquares = count * (count ** 2 - 1) / 12;
    const slope = trend ? sample.reduce((sum, value, index) => sum + (index - center) * (value - mean), 0) / timeSquares : 0;
    const residuals = sample.map((value, index) => value - mean - slope * (index - center));
    let cumulative = 0;
    let cumulativeSquares = 0;
    for (const residual of residuals) {
      cumulative += residual;
      cumulativeSquares += cumulative ** 2;
    }
    const variance = bartlettVariance(residuals, lags);
    const statistic = variance > 1e-25 / count ? cumulativeSquares / (count ** 2 * variance) : undefined;
    return { statistic, longRunVariance: variance * scale ** 2,
      criticalValues: trend ? [0.216, 0.146, 0.119] : [0.739, 0.463, 0.347] };
  }

  function calculateUnitRootTest(values, lags, deterministic, kind) {
    if (kind === 'kpss') return kpssStatistic(values, lags, deterministic === 'rootTrend');
    if (kind === 'pp') return phillipsPerron(values, lags, deterministic);
    return augmentedDickeyFuller(values, lags, deterministic);
  }

  // Simulated Zivot–Andrews critical values for a 15% trim, as tabulated in statsmodels.
  const breakCriticalValues = {
    rootLevelBreak: [-5.27644, -4.81067, -4.56618],
    rootTrendBreak: [-5.03421, -4.4058, -4.13678],
    rootBothBreaks: [-5.57556, -5.07332, -4.82668]
  };

  function zivotAndrews(values, lags, mode) {
    const trim = Math.floor(0.15 * values.length);
    // Express all three statsmodels break models using the last unshifted observation.
    const trendOnly = mode === 'rootTrendBreak';
    const start = trim + Number(!trendOnly);
    const end = values.length - trim - Number(trendOnly);
    const criticalValues = breakCriticalValues[mode];
    const firstResponse = lags + 2;
    const earliestBreak = mode === 'rootLevelBreak' ? firstResponse : firstResponse + 1;
    if (trim < 2 || !Number.isSafeInteger(lags) || lags < 0 || start < earliestBreak || !criticalValues) return {};

    const statistics = [];
    let statistic = Infinity;
    let breakPosition;
    for (let position = start; position <= end; position++) {
      const fit = unitRootRegression(values, lags, 'rootTrend', time => [
        ...(trendOnly ? [] : [Number(time > position)]),
        ...(mode === 'rootLevelBreak' ? [] : [Math.max(0, time - position)])
      ]);
      statistics.push(fit.statistic);
      if (Number.isFinite(fit.statistic) && fit.statistic < statistic) {
        statistic = fit.statistic;
        breakPosition = position;
      }
    }
    return breakPosition ? { start, end, statistics, statistic, breakPosition, criticalValues } : {};
  }

  function pinballLoss(residual, quantile) {
    return residual >= 0 ? quantile * residual : (quantile - 1) * residual;
  }

  function fitQuantileLine(rows, quantile) {
    if (rows.length < 2 || rows.length > 64 || !(quantile > 0 && quantile < 1) ||
        !rows.every(row => row.length === 2 && row.every(Number.isFinite))) return;

    const predictors = rows.map(([x]) => x);
    const origin = Math.min(...predictors);
    const scale = Math.max(...predictors) - origin || 1;
    const center = rows[0][1];
    const x = predictors.map(value => (value - origin) / scale);
    const y = rows.map(([, value]) => value - center);
    const responses = y.slice().sort((a, b) => a - b);
    const lossOf = (intercept, slope, cutoff = Infinity) => {
      let total = 0;
      for (let index = 0; index < x.length; index++) {
        total += pinballLoss(y[index] - intercept - slope * x[index], quantile);
        if (total >= cutoff) break;
      }
      return total;
    };

    let bestIntercept = responses[Math.ceil(quantile * responses.length) - 1];
    let bestSlope = 0;
    let loss = lossOf(bestIntercept, bestSlope);

    // With two coefficients an optimal vertex fits a pair with distinct predictors.
    for (let first = 0; first < x.length; first++) {
      for (let second = first + 1; second < x.length; second++) {
        const width = x[second] - x[first];
        if (width === 0) continue;

        const slope = (y[second] - y[first]) / width;
        const intercept = y[first] - slope * x[first];
        const candidate = lossOf(intercept, slope, loss);
        if (candidate < loss) {
          bestIntercept = intercept;
          bestSlope = slope;
          loss = candidate;
        }
      }
    }
    if (!Number.isFinite(loss)) return;

    const predictor = x => center + bestIntercept + bestSlope * ((x - origin) / scale);
    return { predict: predictor, intercept: predictor(0), slope: bestSlope / scale, loss };
  }

  function vectorLagTerms(series, pastCount, lagCount) {
    const terms = [1];
    for (let lag = 1; lag <= lagCount; lag++) terms.push(...series[pastCount - lag]);
    return terms;
  }

  function fitVectorAutoregression(series, lagCount, firstResponse = lagCount) {
    const columns = 1 + 2 * lagCount;
    if (series.length - firstResponse <= columns || firstResponse < lagCount) return;

    const design = series.slice(firstResponse).map((response, index) =>
      [...vectorLagTerms(series, firstResponse + index, lagCount), ...response]);
    return leastSquaresCoefficients(design, columns);
  }

  function vectorAutoregressionPrediction(series, pastCount, coefficients) {
    const terms = vectorLagTerms(series, pastCount, (coefficients[0].length - 1) / 2);
    return coefficients.map(row => row.reduce((sum, coefficient, index) => sum + coefficient * terms[index], 0));
  }

  function vectorAutoregressionForecast(series, coefficients, steps) {
    const history = series.slice(-(coefficients[0].length - 1) / 2);
    return Array.from({ length: steps }, () => {
      const estimate = vectorAutoregressionPrediction(history, history.length, coefficients);
      history.push(estimate);
      return estimate;
    });
  }

  function swingPriceLevel(start, end, base, fraction) {
    return base + fraction * (end - start);
  }

  window.AlgopediaCharts = {
    chartLabels, themeOptions, watchTheme, makeLabel, rangeControl, numberControl, seriesControl,
    empiricalTailRisk, shapeMoments, sampleMoments, pairedMoments, activeReturnStatistics, priceLogReturn, realizedVarianceEstimates, varianceSettlement, downsideDeviation,
    hodrickPrescottTrend, jointDiscreteEntropy, autocorrelation, spearmanCorrelation,
    leastSquaresCoefficients, augmentedDickeyFuller, kpssStatistic, calculateUnitRootTest, zivotAndrews,
    pinballLoss, fitQuantileLine, fitVectorAutoregression, vectorAutoregressionPrediction,
    vectorAutoregressionForecast, swingPriceLevel
  };
})();
