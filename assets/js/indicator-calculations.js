(() => {
  const library = window.SSIndicators;
  const parabolicSar = library?.getIndicatorDefinition('ParabolicSar');

  function catalogPoints(definition, bars, parameters) {
    // The stored candles represent closed intervals.
    const runtime = new library.IndicatorRuntime({ definition, parameters });
    return runtime.resetStreaming(bars.map(bar => ({ time: bar.time, value: bar })));
  }

  function linePoints(kind, bars, parameters) {
    return catalogPoints(library.getIndicatorDefinition(kind), bars, parameters);
  }

  function period(id, name, defaultValue, min = 2) {
    return { id, name, defaultValue, min, max: 200, step: 1 };
  }

  function oscillator(id, name, parameters, levels, compute) {
    return { id, parameters, naturalPane: 'separate', levels, outputs: [{ id: 'line', name }], compute };
  }

  function chaikin(bars, { shortMaLength, longMaLength }) {
    const flow = linePoints('AccumulationDistributionLine', bars)
      .map(({ time, value }) => ({ time, close: value }));
    const fast = new Map(linePoints('ExponentialMovingAverage', flow, { length: shortMaLength })
      .map(({ time, value }) => [time, value]));
    return linePoints('ExponentialMovingAverage', flow, { length: longMaLength })
      .filter(({ time }) => fast.has(time))
      .map(({ time, value }) => ({ time, value: fast.get(time) - value }));
  }

  function chaikinMoneyFlow(bars, { length }) {
    const flow = linePoints('AccumulationDistributionLine', bars);
    let volume = 0;
    let nonzeroVolumes = 0;
    return bars.flatMap((bar, end) => {
      const previous = bars[end - length]?.volume ?? 0;
      volume += bar.volume - previous;
      nonzeroVolumes += Number(bar.volume > 0) - Number(previous > 0);
      if (!nonzeroVolumes) volume = 0;
      if (end + 1 < length || volume <= 0) return [];

      const beginning = flow[end - length]?.value ?? 0;
      return [{ time: bar.time, value: (flow[end].value - beginning) / volume }];
    });
  }

  function upCandleVolume(bars, { length }) {
    const volumes = bars.map(bar => bar.close > bar.open ? bar.volume : 0);
    let total = 0;
    return bars.flatMap(({ time }, index) => {
      total += volumes[index] - (volumes[index - length] ?? 0);
      return index + 1 >= length ? [{ time, outputId: 'upCandleVolume', value: Math.max(0, total) }] : [];
    });
  }

  function volumeSmaOscillator(bars, { shortMaLength, longMaLength }) {
    const volume = bars.map(({ time, volume }) => ({ time, close: volume }));
    const short = new Map(linePoints('SimpleMovingAverage', volume, { length: shortMaLength })
      .map(({ time, value }) => [time, value]));
    return linePoints('SimpleMovingAverage', volume, { length: longMaLength }).flatMap(({ time, value }) =>
      value > 0 && short.has(time) ? [{ time, outputId: 'volumeOscillatorValue', value: 100 * (short.get(time) / value - 1) }] : []);
  }

  function ultimateOscillator(bars, { shortMaLength, middlePeriod, longMaLength }) {
    const periods = [shortMaLength, middlePeriod, longMaLength];
    const first = Math.max(...periods);
    const movements = bars.slice(1).map(({ high, low, close }, index) => {
      const previousClose = bars[index].close;
      const trueLow = Math.min(low, previousClose);
      return [close - trueLow, Math.max(high, previousClose) - trueLow];
    });

    return bars.slice(first).flatMap(({ time }, index) => {
      const end = index + first;
      const [shortRatio, middleRatio, longRatio] = periods.map(length => {
        let buyingPressure = 0;
        let trueRange = 0;
        for (let candle = end - length; candle < end; candle++) {
          buyingPressure += movements[candle][0];
          trueRange += movements[candle][1];
        }
        return buyingPressure / trueRange;
      });
      const value = 100 * (4 * shortRatio + 2 * middleRatio + longRatio) / 7;
      return Number.isFinite(value) ? [{ time, value }] : [];
    });
  }

  function macdWithSignal(bars, { shortMaLength, longMaLength, signalMaLength }) {
    const fast = new Map(linePoints('ExponentialMovingAverage', bars, { length: shortMaLength })
      .map(({ time, value }) => [time, value]));
    const macd = linePoints('ExponentialMovingAverage', bars, { length: longMaLength }).flatMap(({ time, value }) =>
      fast.has(time) ? [{ time, value: fast.get(time) - value, outputId: 'macd' }] : []);
    const byTime = new Map(macd.map(({ time, value }) => [time, value]));
    const signal = linePoints('ExponentialMovingAverage', macd.map(({ time, value }) => ({ time, close: value })),
      { length: signalMaLength });
    return [
      ...macd,
      ...signal.flatMap(({ time, value }) => [
        { time, value, outputId: 'signal' },
        { time, value: byTime.get(time) - value, outputId: 'histogram' }
      ])
    ];
  }

  function klingerOscillator(bars, { shortMaLength, longMaLength, signalMaLength }) {
    if (bars.length < 2) return [];

    const fastWeight = 2 / (shortMaLength + 1);
    const slowWeight = 2 / (longMaLength + 1);
    const signalWeight = 2 / (signalMaLength + 1);
    const points = [];
    let trend = 0;
    let previousRange = bars[0].high - bars[0].low;
    let cumulativeRange = previousRange;
    let fast;
    let slow;
    let signal = 0;
    for (let index = 1; index < bars.length; index++) {
      const { high, low, close, time, volume } = bars[index];
      const previous = bars[index - 1];
      const direction = Math.sign((high + low + close) - (previous.high + previous.low + previous.close)) || trend;
      const range = high - low;
      cumulativeRange = range + (direction === trend ? cumulativeRange : previousRange);
      const force = cumulativeRange > 0 ? 100 * volume * Math.abs(2 * range / cumulativeRange - 1) * direction : 0;
      fast = fast === undefined ? force : fast + fastWeight * (force - fast);
      slow = slow === undefined ? force : slow + slowWeight * (force - slow);
      const value = fast - slow;
      signal += signalWeight * (value - signal);
      points.push({ time, outputId: 'klingerValue', value }, { time, outputId: 'klingerSignal', value: signal });
      trend = direction;
      previousRange = range;
    }
    return points;
  }

  function anchoredVwap(bars, { anchorDate }) {
    if (!Number.isFinite(anchorDate)) return [];

    return volumeWeightedPrice(bars.filter(bar => bar.time >= anchorDate), 'anchoredAveragePrice');
  }

  function sessionVwap(bars, { vwapSessionHour }) {
    const offset = 3600 * vwapSessionHour;
    return volumeWeightedPrice(bars, 'sessionAveragePrice', time => Math.floor((time - offset) / 86400));
  }

  function volumeWeightedPrice(bars, outputId, sessionOf) {
    let weightedPrice = 0;
    let volume = 0;
    let session;
    const points = [];
    for (const bar of bars) {
      const current = sessionOf?.(bar.time);
      if (current !== session) {
        session = current;
        weightedPrice = 0;
        volume = 0;
      }
      const typicalPrice = (bar.high + bar.low + bar.close) / 3;
      weightedPrice += typicalPrice * bar.volume;
      volume += bar.volume;
      if (volume > 0) points.push({ time: bar.time, outputId, value: weightedPrice / volume });
    }
    return points;
  }

  function detrendedPriceOscillator(bars, { length }) {
    const offset = Math.floor(length / 2) + 1;
    const average = linePoints('SimpleMovingAverage', bars, { length });
    return average.flatMap(({ sourceIndex, value }) => {
      const price = bars[sourceIndex - offset];
      return price ? [{ time: price.time, value: price.close - value }] : [];
    });
  }

  function laggedSimpleMovingAverage(bars, parameters) {
    return linePoints('SimpleMovingAverage', bars.slice(0, -1), parameters)
      .map(({ sourceIndex, value }) => ({ time: bars[sourceIndex + 1].time, value }));
  }

  function averageSeries(kind, bars, length) {
    return linePoints(kind, bars, { length }).map(({ time, value }) => ({ time, close: value }));
  }

  function triangularMovingAverage(bars, { length }) {
    const kind = 'SimpleMovingAverage';
    return linePoints(kind, averageSeries(kind, bars, length), { length });
  }

  function aroon(bars, { length }, differenceOnly = false) {
    const points = [];
    for (let end = length; end < bars.length; end++) {
      let highest = end;
      let lowest = end;
      for (let index = end - 1; index >= end - length; index--) {
        if (bars[index].high > bars[highest].high) highest = index;
        if (bars[index].low < bars[lowest].low) lowest = index;
      }
      const time = bars[end].time;
      const up = 100 * (length - (end - highest)) / length;
      const down = 100 * (length - (end - lowest)) / length;
      if (differenceOnly) {
        points.push({ time, value: up - down });
      } else {
        points.push({ time, outputId: 'up', value: up }, { time, outputId: 'down', value: down });
      }
    }
    return points;
  }

  function cumulativeVolumeIndex(bars, { volumeIndexInitial }, direction) {
    let value = volumeIndexInitial;
    return bars.map((bar, index) => {
      const previous = bars[index - 1];
      if (previous?.close > 0) {
        const priceChange = (bar.close - previous.close) / previous.close;
        if (direction === 0) {
          value += bar.volume * priceChange;
        } else if (direction * (bar.volume - previous.volume) > 0) {
          value += value * priceChange;
        }
      }
      return { time: bar.time, value };
    });
  }

  function relativeVigor(bars, { averageLength }) {
    const weighted = (values, end) => (values[end] + 2 * values[end - 1] + 2 * values[end - 2] + values[end - 3]) / 6;
    const smoothed = values => averageSeries('SimpleMovingAverage', bars.slice(3).map(({ time }, index) => ({
      time,
      close: weighted(values, index + 3)
    })), averageLength);
    const body = smoothed(bars.map(bar => bar.close - bar.open));
    const range = smoothed(bars.map(bar => bar.high - bar.low));
    const ratio = body.map((bar, index) => range[index].close > 0 ? bar.close / range[index].close : NaN);
    const points = [];
    ratio.forEach((value, index) => {
      const time = body[index].time;
      if (Number.isFinite(value)) points.push({ time, outputId: 'rvi', value });
      const signal = weighted(ratio, index);
      if (Number.isFinite(signal)) points.push({ time, outputId: 'signal', value: signal });
    });
    return points;
  }

  function trueStrength(bars, { firstLength, secondLength, signalLength }) {
    const changes = bars.slice(1).map(({ time, close }, index) => ({ time, close: close - bars[index].close }));
    const ema = (series, length) => averageSeries('ExponentialMovingAverage', series, length);
    const doubleEma = series => ema(ema(series, firstLength), secondLength);
    const momentum = doubleEma(changes);
    const magnitude = doubleEma(changes.map(({ time, close }) => ({ time, close: Math.abs(close) })));
    const strength = momentum.map(({ time, close }, index) => ({
      time,
      close: magnitude[index].close > 0 ? 100 * close / magnitude[index].close : 0
    }));
    return [
      ...strength.map(({ time, close }) => ({ time, outputId: 'tsi', value: close })),
      ...ema(strength, signalLength).map(({ time, close }) => ({ time, outputId: 'signal', value: close }))
    ];
  }

  function hodrickPrescottOverlay(bars, { hpSmoothing }) {
    const trend = window.AlgopediaCharts.hodrickPrescottTrend(bars.map(bar => bar.close), hpSmoothing);
    return trend.map((value, index) => ({ time: bars[index].time, outputId: 'hpFitted', value }));
  }

  function tripleSmoothedRateOfChange(bars, { length, rocLength }) {
    let averages = bars;
    for (let pass = 0; pass < 3; pass++) {
      averages = averageSeries('ExponentialMovingAverage', averages, length);
    }
    return averages.slice(rocLength).map(({ time, close }, index) => {
      const previous = averages[index].close;
      return { time, value: previous ? 100 * (close / previous - 1) : 0 };
    });
  }

  function directionalMovement(bars, { length }) {
    let range = 0;
    let positive = 0;
    let negative = 0;
    let dx = 0;
    const points = [];
    for (let index = 1; index < bars.length; index++) {
      const { time, high, low } = bars[index];
      const previous = bars[index - 1];
      const up = high - previous.high;
      const down = previous.low - low;
      const retention = index < length ? 1 : 1 - 1 / length;
      range = retention * range + Math.max(high - low, Math.abs(high - previous.close), Math.abs(low - previous.close));
      positive = retention * positive + (up > Math.max(0, down) ? up : 0);
      negative = retention * negative + (down > Math.max(0, up) ? down : 0);
      if (index < length) continue;

      const plus = range > 0 ? 100 * positive / range : 0;
      const minus = range > 0 ? 100 * negative / range : 0;
      if (plus + minus > 0) dx = 100 * Math.abs(plus - minus) / (plus + minus);
      points.push({ time, outputId: 'plusDI', value: plus },
        { time, outputId: 'minusDI', value: minus }, { time, outputId: 'dx', value: dx });
    }
    return points;
  }

  function averageDirectionalMovement(bars, parameters) {
    const dx = directionalMovement(bars, parameters).filter(point => point.outputId === 'dx');
    const adx = linePoints('SmoothedMovingAverage', dx.map(({ time, value }) => ({ time, close: value })), parameters);
    return [...dx, ...adx.map(point => ({ ...point, outputId: 'adx' }))];
  }

  function moneyFlowWindows(bars, length, calculate) {
    const typical = bars.map(({ high, low, close }) => (high + low + close) / 3);
    const flows = bars.slice(1).map(({ time, volume }, index) => {
      const price = typical[index + 1];
      const raw = price * volume;
      return { time, raw, flow: Math.sign(price - typical[index]) * raw };
    });
    const points = [];
    for (let end = length - 1; end < flows.length; end++) {
      let positive = 0;
      let negative = 0;
      for (let index = end - length + 1; index <= end; index++) {
        const { flow } = flows[index];
        positive += Math.max(0, flow);
        negative += Math.max(0, -flow);
      }
      points.push(...calculate(flows[end], positive, negative));
    }
    return points;
  }

  function moneyFlowIndex(bars, { length }) {
    return moneyFlowWindows(bars, length, ({ time }, positive, negative) => {
      const total = positive + negative;
      return [{ time, value: total > 0 ? 100 * (positive / total) : 0 }];
    });
  }

  function moneyFlowTotals(bars, { length }) {
    return moneyFlowWindows(bars, length, ({ time, raw }, positive, negative) => [
      { time, value: raw, outputId: 'rawMoneyFlow' },
      { time, value: positive, outputId: 'positiveMoneyFlow' },
      { time, value: negative, outputId: 'negativeMoneyFlow' }
    ]);
  }

  function moneyFlowRatio(bars, { length }) {
    return moneyFlowWindows(bars, length, ({ time }, positive, negative) =>
      negative > 0 ? [{ time, value: positive / negative, outputId: 'moneyFlowRatioValue' }] : []);
  }

  function stochasticRsi(bars, { rsiLength, lookbackLength }) {
    const rsi = linePoints('RelativeStrengthIndex', bars, { length: rsiLength });
    const values = [];
    for (let end = lookbackLength - 1; end < rsi.length; end++) {
      const window = rsi.slice(end - lookbackLength + 1, end + 1).map(point => point.value);
      const low = Math.min(...window);
      const high = Math.max(...window);
      if (high > low) values.push({ time: rsi[end].time, value: (rsi[end].value - low) / (high - low) });
    }
    return values;
  }

  function rsiSmoothingComparison(bars, { length }) {
    const wilder = linePoints('RelativeStrengthIndex', bars, { length })
      .map(point => ({ ...point, outputId: 'wilder' }));
    const changes = bars.slice(1).map(({ close }, index) => close - bars[index].close);
    const cutler = [];
    for (let end = length; end < bars.length; end++) {
      let gains = 0;
      let losses = 0;
      for (const change of changes.slice(end - length, end)) {
        gains += Math.max(change, 0);
        losses += Math.max(-change, 0);
      }
      const total = gains + losses;
      cutler.push({ time: bars[end].time, value: total ? 100 * gains / total : 50, outputId: 'cutler' });
    }
    return [...wilder, ...cutler];
  }

  function volumeRateOfChange(bars, { length }) {
    return bars.slice(length).flatMap(({ time, volume }, index) => {
      const previousVolume = bars[index].volume;
      return previousVolume > 0 && Number.isFinite(volume)
        ? [{ time, value: 100 * (volume - previousVolume) / previousVolume }]
        : [];
    });
  }

  function closeReturns(bars, { lookbackLength }) {
    return bars.slice(lookbackLength).flatMap(({ time, close }, index) => {
      const relative = close / bars[index].close;
      return [
        { time, outputId: 'simpleReturn', value: 100 * (relative - 1) },
        { time, outputId: 'logReturn', value: 100 * Math.log(relative) }
      ];
    });
  }

  function priceFiniteDifferences(bars, { differenceStep }) {
    const width = differenceStep * 86400;
    return bars.flatMap(({ time, close }, index) => {
      const previous = bars[index - differenceStep];
      const next = bars[index + differenceStep];
      const hasPrevious = previous && time - previous.time === width;
      const hasNext = next && next.time - time === width;
      const points = [];
      if (hasPrevious) points.push({ time, value: (close - previous.close) / differenceStep, outputId: 'priceBackwardSlope' });
      if (hasNext) points.push({ time, value: (next.close - close) / differenceStep, outputId: 'priceForwardSlope' });
      if (hasPrevious && hasNext) {
        points.push({ time, value: (next.close - previous.close) / (2 * differenceStep), outputId: 'priceCenteredSlope' });
      }
      return points;
    });
  }

  function medianPriceFilter(bars, { medianRadius }) {
    const width = 2 * medianRadius + 1;
    if (!(Number.isSafeInteger(medianRadius) && medianRadius >= 0 && medianRadius <= 100)) return [];

    const points = [];
    for (let index = width - 1; index < bars.length; index++) {
      const closes = bars.slice(index - width + 1, index + 1).map(bar => bar.close).sort((a, b) => a - b);
      const value = closes[medianRadius];
      points.push({ time: bars[index].time, value, outputId: 'trailingMedianPrice' });
      points.push({ time: bars[index - medianRadius].time, value, outputId: 'centeredMedianPrice' });
    }
    return points;
  }

  function kalmanPriceStates(bars, { accelerationDeviation, measurementDeviation }) {
    if (!bars.length) return [];

    const processVariance = accelerationDeviation ** 2;
    const measurementVariance = measurementDeviation ** 2;
    let price = bars[0].close;
    let velocity = 0;
    let priceVariance = measurementVariance;
    let crossCovariance = 0;
    let velocityVariance = measurementVariance;
    const states = [{ time: bars[0].time, price, velocity, priceVariance, crossCovariance, velocityVariance }];

    for (const { time, close } of bars.slice(1)) {
      const prediction = price + velocity;
      const predictedVelocity = velocity;
      const predictedPriceVariance = priceVariance + 2 * crossCovariance + velocityVariance + processVariance / 4;
      const predictedCrossCovariance = crossCovariance + velocityVariance + processVariance / 2;
      const predictedVelocityVariance = velocityVariance + processVariance;
      const innovationVariance = predictedPriceVariance + measurementVariance;
      const priceGain = predictedPriceVariance / innovationVariance;
      const velocityGain = predictedCrossCovariance / innovationVariance;
      const innovation = close - prediction;
      price = prediction + priceGain * innovation;
      velocity = predictedVelocity + velocityGain * innovation;

      const retainedVariance = measurementVariance / innovationVariance;
      priceVariance = retainedVariance * predictedPriceVariance;
      crossCovariance = retainedVariance * predictedCrossCovariance;
      velocityVariance = predictedVelocityVariance - velocityGain * predictedCrossCovariance;

      states.push({ time, price, velocity, priceVariance, crossCovariance, velocityVariance, prediction,
        predictedVelocity, predictedPriceVariance, predictedCrossCovariance, predictedVelocityVariance });
    }
    return states;
  }

  function kalmanPrice(bars, parameters) {
    return kalmanPriceStates(bars, parameters).flatMap(({ time, price, prediction }) => {
      const filtered = { time, outputId: 'filteredPrice', value: price };
      return prediction === undefined ? [filtered] : [{ time, outputId: 'predictedPrice', value: prediction }, filtered];
    });
  }

  function kalmanSmoothedPrice(bars, parameters) {
    const states = kalmanPriceStates(bars, parameters);
    if (!states.length) return [];

    const smoothed = states.slice();
    for (let index = states.length - 2; index >= 0; index--) {
      const { time, price, velocity, priceVariance, crossCovariance, velocityVariance } = states[index];
      const { prediction, predictedVelocity, predictedPriceVariance, predictedCrossCovariance,
        predictedVelocityVariance } = states[index + 1];
      const next = smoothed[index + 1];
      const determinant = predictedPriceVariance * predictedVelocityVariance - predictedCrossCovariance ** 2;
      if (!(determinant > 0)) return [];

      const priceCross = priceVariance + crossCovariance;
      const velocityCross = crossCovariance + velocityVariance;
      const j00 = (priceCross * predictedVelocityVariance - crossCovariance * predictedCrossCovariance) / determinant;
      const j01 = (crossCovariance * predictedPriceVariance - priceCross * predictedCrossCovariance) / determinant;
      const j10 = (velocityCross * predictedVelocityVariance - velocityVariance * predictedCrossCovariance) / determinant;
      const j11 = (velocityVariance * predictedPriceVariance - velocityCross * predictedCrossCovariance) / determinant;
      const priceCorrection = next.price - prediction;
      const velocityCorrection = next.velocity - predictedVelocity;
      const d00 = next.priceVariance - predictedPriceVariance;
      const d01 = next.crossCovariance - predictedCrossCovariance;
      const d11 = next.velocityVariance - predictedVelocityVariance;
      smoothed[index] = {
        time,
        price: price + j00 * priceCorrection + j01 * velocityCorrection,
        velocity: velocity + j10 * priceCorrection + j11 * velocityCorrection,
        priceVariance: priceVariance + j00 ** 2 * d00 + 2 * j00 * j01 * d01 + j01 ** 2 * d11,
        crossCovariance: crossCovariance + j00 * j10 * d00 + (j00 * j11 + j01 * j10) * d01 + j01 * j11 * d11,
        velocityVariance: velocityVariance + j10 ** 2 * d00 + 2 * j10 * j11 * d01 + j11 ** 2 * d11
      };
    }

    return smoothed.flatMap(({ time, price, priceVariance }, index) => {
      const halfWidth = 1.959963984540054 * Math.sqrt(Math.max(0, priceVariance));
      return [
        { time, outputId: 'filteredPrice', value: states[index].price },
        { time, outputId: 'smoothedPrice', value: price },
        { time, outputId: 'smoothedPriceLower', value: price - halfWidth },
        { time, outputId: 'smoothedPriceUpper', value: price + halfWidth }
      ];
    });
  }

  function exponentialSmoothing(bars, { forecastHorizon, levelSmoothing, trendSmoothing = 0 }, withTrend = false) {
    const firstOrigin = withTrend ? 1 : 0;
    if (firstOrigin >= bars.length) return [];

    let level = bars[firstOrigin].close;
    let trend = withTrend ? level - bars[0].close : 0;
    const points = [];
    for (let index = firstOrigin; index < bars.length; index++) {
      const { time, close } = bars[index];
      if (index > firstOrigin) {
        const nextLevel = levelSmoothing * close + (1 - levelSmoothing) * (level + trend);
        trend = trendSmoothing * (nextLevel - level) + (1 - trendSmoothing) * trend;
        level = nextLevel;
      }

      points.push({ time, outputId: 'smoothingLevel', value: level });
      const target = bars[index + forecastHorizon];
      if (target) points.push({ time: target.time, outputId: 'seasonalForecast', value: level + forecastHorizon * trend });
    }
    return points;
  }

  function holtWinters(bars, { seasonLength, forecastHorizon, levelSmoothing, trendSmoothing, seasonalSmoothing }, additive = false) {
    const length = seasonLength;
    const firstOrigin = 2 * length - 1;
    if (firstOrigin >= bars.length) return [];

    const firstCycle = bars.slice(0, length);
    const secondCycle = bars.slice(length, 2 * length);
    const cycleMean = cycle => cycle.reduce((total, bar) => total + bar.close, 0) / length;
    const firstMean = cycleMean(firstCycle);
    const secondMean = cycleMean(secondCycle);
    let trend = (secondMean - firstMean) / length;
    const midpoint = (length - 1) / 2;
    let level = secondMean + trend * midpoint;
    const seasons = firstCycle.map(({ close }, phase) => {
      const second = secondCycle[phase].close;
      return additive ? ((close - firstMean) + (second - secondMean)) / 2 - trend * (phase - midpoint)
        : (close / firstMean + second / secondMean) / 2;
    });
    const points = [];

    for (let index = firstOrigin; index < bars.length; index++) {
      const { time, close } = bars[index];
      if (index > firstOrigin) {
        const phase = index % length;
        const trendLevel = level + trend;
        const adjusted = additive ? levelSmoothing * (close - seasons[phase]) : levelSmoothing * close / seasons[phase];
        const nextLevel = adjusted + (1 - levelSmoothing) * trendLevel;
        if (!Number.isFinite(nextLevel) || (!additive && nextLevel <= 0)) break;

        trend = trendSmoothing * (nextLevel - level) + (1 - trendSmoothing) * trend;
        level = nextLevel;
        const seasonal = additive ? seasonalSmoothing * (close - level) : seasonalSmoothing * close / level;
        seasons[phase] = seasonal + (1 - seasonalSmoothing) * seasons[phase];
      }

      points.push({ time, outputId: 'seasonalLevel', value: level });
      const ahead = index + forecastHorizon;
      const trendForecast = level + forecastHorizon * trend;
      const season = seasons[ahead % length];
      const forecast = additive ? trendForecast + season : trendForecast * season;
      if (ahead < bars.length && (additive || forecast > 0) && Number.isFinite(forecast)) {
        points.push({ time: bars[ahead].time, outputId: 'seasonalForecast', value: forecast });
      }
    }
    return points;
  }

  function rollingReturnStats(bars, returns, length, output) {
    const values = [];
    for (let end = length - 1; end < returns.length; end++) {
      const sample = returns.slice(end - length + 1, end + 1);
      const { mean, variance } = window.AlgopediaCharts.sampleMoments(sample);
      const value = output(mean, Math.sqrt(variance), sample);
      if (Number.isFinite(value)) values.push({ time: bars[end + 1].time, value });
    }
    return values;
  }

  function rollingSharpe(bars, { length, annualRiskFree }) {
    const dailyRiskFree = Math.expm1(Math.log1p(annualRiskFree / 100) / 365);
    const returns = dailySimpleReturns(bars).map(value => value - dailyRiskFree);
    return rollingReturnStats(bars, returns, length, (mean, deviation) => mean / deviation);
  }

  function rollingSortino(bars, { length, annualTargetReturn }) {
    const threshold = Math.expm1(Math.log1p(annualTargetReturn / 100) / 365);
    const { downsideDeviation } = window.AlgopediaCharts;
    return rollingReturnStats(bars, dailySimpleReturns(bars), length,
      (mean, _deviation, sample) => (mean - threshold) / downsideDeviation(sample, threshold));
  }

  function rollingUnitRootTests(bars, { length, rootTestLags }, kind) {
    const { calculateUnitRootTest } = window.AlgopediaCharts;
    const prices = bars.map(bar => Math.log(bar.close));
    const results = [];
    let start = 0;
    for (let index = 0; index < bars.length; index++) {
      const time = bars[index].time;
      if (index > 0 && time - bars[index - 1].time !== 86400) start = index;
      if (index - start + 1 < length) continue;

      const values = prices.slice(index - length + 1, index + 1);
      const test = calculateUnitRootTest(values, rootTestLags, 'rootIntercept', kind);
      if (Number.isFinite(test.statistic)) {
        results.push({ time, outputId: 'rootTestStatistic', value: test.statistic },
          { time, outputId: 'rootCritical5', value: test.criticalValues[1] });
      }
    }
    return results;
  }

  function unitRootIndicator(id, kind, label) {
    const usesDifferenceLags = kind === 'adf';
    return {
      id, naturalPane: 'separate',
      parameters: [
        { ...period('length', 'Test window in days', 90, 20), max: 240 },
        { id: 'rootTestLags', name: usesDifferenceLags ? 'Lagged differences' : 'Long-run variance lags',
          defaultValue: usesDifferenceLags ? 1 : 5, min: 0, max: 12, step: 1 }
      ],
      outputs: [{ id: 'rootTestStatistic', name: label },
        { id: 'rootCritical5', name: '5% critical value' }],
      compute: (bars, parameters) => rollingUnitRootTests(bars, parameters, kind)
    };
  }

  function dailyLogReturns(bars) {
    return bars.slice(1).map((bar, index) => Math.log(bar.close / bars[index].close));
  }

  function priceDifferences(bars, { seasonalPeriod }) {
    const points = [];
    let start = 0;
    for (let index = 1; index < bars.length; index++) {
      const { time, close } = bars[index];
      if (time - bars[index - 1].time !== 86400) start = index;
      const previous = bars[index - 1].close;
      if (index > start) points.push({ time, value: close - previous, outputId: 'firstPriceDifference' });
      if (index - start >= 2) points.push({ time, value: close - 2 * previous + bars[index - 2].close, outputId: 'secondPriceDifference' });
      if (index - start >= seasonalPeriod) {
        points.push({ time, value: close - bars[index - seasonalPeriod].close, outputId: 'seasonalPriceDifference' });
      }
    }
    return points;
  }

  function stableLagCoefficients(values) {
    if (values.length > 8 || !values.every(Number.isFinite)) return false;

    // Reduce the lag polynomial one order at a time using its reflection coefficient.
    for (let coefficients = values; coefficients.length; ) {
      const last = coefficients.at(-1);
      if (!(Math.abs(last) < 1)) return false;

      coefficients = coefficients.slice(0, -1).map((coefficient, index) =>
        (coefficient + last * coefficients[coefficients.length - 2 - index]) / (1 - last ** 2));
    }
    return true;
  }

  function lagTerms(coefficients, spacing = 1) {
    return [[0, 1], ...coefficients.flatMap((value, index) => value ? [[(index + 1) * spacing, value]] : [])];
  }

  function multiplyLagTerms(left, right) {
    const terms = new Map();
    for (const [leftLag, leftWeight] of left) {
      for (const [rightLag, rightWeight] of right) {
        const lag = leftLag + rightLag;
        terms.set(lag, (terms.get(lag) ?? 0) + leftWeight * rightWeight);
      }
    }
    return [...terms].filter(([, weight]) => weight !== 0).sort(([first], [second]) => first - second);
  }

  function arimaForecast(bars, {
    autoregressiveCoefficients = [], movingAverageCoefficients = [], differenceOrder = 0, forecastIntercept,
    seasonalPeriod = 7, seasonalDifferenceOrder = 0, seasonalArCoefficients = [], seasonalMaCoefficients = []
  }) {
    if (!Number.isFinite(forecastIntercept) || !Number.isInteger(differenceOrder) || differenceOrder < 0 || differenceOrder > 2 ||
        !Number.isInteger(seasonalDifferenceOrder) || seasonalDifferenceOrder < 0 || seasonalDifferenceOrder > 1 ||
        !Number.isInteger(seasonalPeriod) || seasonalPeriod < 2 || seasonalPeriod > 90) return [];

    const ordinaryMA = movingAverageCoefficients.map(value => -value);
    const seasonalMA = seasonalMaCoefficients.map(value => -value);
    if (![autoregressiveCoefficients, seasonalArCoefficients, ordinaryMA, seasonalMA].every(stableLagCoefficients)) return [];

    const difference = multiplyLagTerms(lagTerms([[], [-1], [-2, 1]][differenceOrder]),
      lagTerms(seasonalDifferenceOrder ? [-1] : [], seasonalPeriod));
    const ar = multiplyLagTerms(lagTerms(autoregressiveCoefficients.map(value => -value)),
      lagTerms(seasonalArCoefficients.map(value => -value), seasonalPeriod));
    const ma = multiplyLagTerms(lagTerms(movingAverageCoefficients), lagTerms(seasonalMaCoefficients, seasonalPeriod));
    const warmup = difference.at(-1)[0];
    const arWarmup = ar.at(-1)[0];
    const differenceLags = difference.slice(1);
    const arLags = ar.slice(1);
    const maLags = ma.slice(1);
    const closes = bars.map(bar => bar.close);
    const differenced = [];
    const innovations = [];
    const points = [];
    let start = 0;
    for (let index = 0; index < bars.length; index++) {
      const { time, close } = bars[index];
      if (index > 0 && time - bars[index - 1].time !== 86400) start = index;
      if (index - start < warmup) continue;

      const pastPrices = differenceLags.reduce((sum, [lag, weight]) => sum + weight * closes[index - lag], 0);
      differenced[index] = close + pastPrices;
      const firstForecast = start + warmup + arWarmup;
      if (index < firstForecast) continue;

      const fromPrices = arLags.reduce((sum, [lag, weight]) => sum - weight * differenced[index - lag], 0);
      const fromErrors = maLags.reduce((sum, [lag, weight]) =>
        index - lag < firstForecast ? sum : sum + weight * innovations[index - lag], 0);
      const expected = forecastIntercept + fromPrices + fromErrors;
      const forecast = expected - pastPrices;
      if (!Number.isFinite(forecast)) return [];

      innovations[index] = differenced[index] - expected;
      points.push({ time, value: forecast, outputId: 'forecastClose' });
    }
    return points;
  }

  const forecastIntercept = { id: 'forecastIntercept', name: 'Intercept (c)', type: 'number', defaultValue: 0 };
  const arLagsControl = { id: 'autoregressiveCoefficients', name: 'AR coefficients (one per line)', type: 'series', defaultValue: '0.35' };
  const maLagsControl = { id: 'movingAverageCoefficients', name: 'MA coefficients (one per line)', type: 'series', defaultValue: '0.2' };
  const differenceControl = { id: 'differenceOrder', name: 'Ordinary differences (d)', defaultValue: 1, min: 0, max: 2 };
  const seasonalPeriodControl = { id: 'seasonalPeriod', name: 'Seasonal period in days', defaultValue: 7, min: 2, max: 90 };

  function arimaIndicator(id, parameters) {
    return {
      id, parameters, naturalPane: 'overlay',
      outputs: [{ id: 'forecastClose', name: 'One-day-ahead close forecast' }],
      compute: arimaForecast
    };
  }

  function rollingAutocorrelation(bars, { length, returnLag }, paired) {
    if (returnLag >= length - (paired ? 1 : 0)) return [];

    const returns = dailyLogReturns(bars).map((value, index) =>
      bars[index + 1].time - bars[index].time === 86400 ? value : NaN);
    const points = [];
    for (let end = length - 1; end < returns.length; end++) {
      const sample = returns.slice(end - length + 1, end + 1);
      const value = window.AlgopediaCharts.autocorrelation(sample, returnLag, paired);
      if (Number.isFinite(value)) points.push({ time: bars[end + 1].time, outputId: 'autocorrelationValue', value });
    }
    return points;
  }

  function rollingCorrelationIndicator(id, paired) {
    return {
      id,
      parameters: [
        period('length', 'Lookback period', 60, 3),
        { id: 'returnLag', name: 'Lag in daily returns', defaultValue: 1, min: 0, max: 90, step: 1 }
      ],
      naturalPane: 'separate',
      levels: [0],
      outputs: [{ id: 'autocorrelationValue', name: 'Autocorrelation' }],
      compute: (bars, values) => rollingAutocorrelation(bars, values, paired)
    };
  }

  const varianceScale = {
    fromVariance: variance => variance,
    toVolatility: Math.sqrt,
    shock: (residual, _volatility, alpha, gamma) => (alpha + (residual < 0 ? gamma : 0)) * residual ** 2
  };
  const logVarianceScale = {
    fromVariance: Math.log,
    toVolatility: state => Math.exp(state / 2),
    shock(residual, volatility, alpha, gamma) {
      const standardized = residual / volatility;
      return alpha * (Math.abs(standardized) - Math.sqrt(2 / Math.PI)) + gamma * standardized;
    }
  };
  const powerScale = {
    fromVariance: (variance, power) => variance ** (power / 2),
    toVolatility: (state, power) => state ** (1 / power),
    shock: (residual, _volatility, alpha, gamma, power) => alpha * (Math.abs(residual) - gamma * residual) ** power
  };

  function conditionalVolatility(bars, parameters, scale) {
    const {
      returnMean, varianceIntercept, shockWeights, volatilityWeights = [],
      asymmetryWeights = shockWeights.map(() => 0), variancePower, varianceRiskPremium = 0
    } = parameters;
    const validWeights = (weights, minimum) => weights.length <= 10 &&
      weights.every(weight => Number.isFinite(weight) && weight >= minimum && weight <= 1);
    const logarithmic = scale === logVarianceScale;
    const minimum = logarithmic ? -1 : 0;
    if (!shockWeights.length || !validWeights(shockWeights, minimum) || !validWeights(volatilityWeights, minimum) ||
        !validWeights(asymmetryWeights, -1) || shockWeights.length !== asymmetryWeights.length) return [];
    if (scale === varianceScale && shockWeights.some((alpha, index) => alpha + asymmetryWeights[index] < 0)) return [];

    const warmup = 30;
    if (bars.length <= warmup + 1) return [];
    const returns = dailyLogReturns(bars).map(rate => 100 * rate);
    const seedVariance = returns.slice(0, warmup).reduce((sum, value) => sum + (value - returnMean) ** 2, 0) / warmup;
    const state = Array(warmup).fill(scale.fromVariance(seedVariance, variancePower));
    const volatility = Array(warmup).fill(Math.sqrt(seedVariance));
    const residuals = returns.slice(0, warmup).map(value => value - returnMean - varianceRiskPremium * seedVariance);
    const points = [];

    for (let day = warmup; day < returns.length; day++) {
      let next = varianceIntercept;
      shockWeights.forEach((alpha, index) => {
        const previous = day - index - 1;
        next += scale.shock(residuals[previous], volatility[previous], alpha, asymmetryWeights[index], variancePower);
      });
      volatilityWeights.forEach((beta, index) => { next += beta * state[day - index - 1]; });
      const sigma = scale.toVolatility(next, variancePower);
      const mean = returnMean + varianceRiskPremium * sigma ** 2;
      if (!Number.isFinite(sigma) || !Number.isFinite(mean) || (logarithmic && sigma === 0)) break;

      state.push(next);
      volatility.push(sigma);
      residuals.push(returns[day] - mean);
      const time = bars[day + 1].time;
      points.push({ time, outputId: 'conditionalVolatility', value: sigma });
      if (parameters.varianceRiskPremium !== undefined) points.push({ time, outputId: 'conditionalMean', value: mean });
    }
    return points;
  }

  const dailyReturnMean = { id: 'returnMean', name: 'Daily mean return (%)', defaultValue: 0, min: -1, max: 1, step: 0.01 };
  const varianceIntercept = { id: 'varianceIntercept', name: 'Variance intercept (ω)', defaultValue: 0.45, min: 0.01, max: 5, step: 0.01 };
  const shockCoefficients = { id: 'shockWeights', name: 'Shock coefficients (α)', type: 'series', defaultValue: '0.12' };
  const volatilityCoefficients = { id: 'volatilityWeights', name: 'Volatility coefficients (β)', type: 'series', defaultValue: '0.83' };
  const asymmetricCoefficients = { id: 'asymmetryWeights', name: 'Asymmetry coefficients (γ)', type: 'series', defaultValue: '0.08' };
  const variancePremium = { id: 'varianceRiskPremium', name: 'Conditional variance coefficient (λ)', defaultValue: 0.01, min: -0.1, max: 0.1, step: 0.001 };

  function volatilityIndicator(id, parameters, scale = varianceScale) {
    const outputs = [{ id: 'conditionalVolatility', name: 'Conditional daily volatility (%)' }];
    if (parameters.includes(variancePremium)) outputs.push({ id: 'conditionalMean', name: 'Conditional daily mean (%)' });
    return {
      id,
      parameters: [dailyReturnMean, ...parameters],
      naturalPane: 'separate',
      levels: [0],
      outputs,
      compute: (bars, values) => conditionalVolatility(bars, values, scale)
    };
  }

  function autoregressiveRange(bars, { rangeIntercept, rangeResponse, rangePersistence }) {
    const warmup = 30;
    if (bars.length <= warmup) return [];

    const ranges = bars.map(({ high, low }) => 100 * Math.log(high / low));
    let forecast = ranges.slice(0, warmup).reduce((sum, value) => sum + value, 0) / warmup;
    return bars.slice(warmup).flatMap(({ time }, offset) => {
      const day = offset + warmup;
      forecast = rangeIntercept + rangeResponse * ranges[day - 1] + rangePersistence * forecast;
      return [
        { time, outputId: 'observedRange', value: ranges[day] },
        { time, outputId: 'expectedRange', value: forecast }
      ];
    });
  }

  function dailySimpleReturns(bars) {
    return bars.slice(1).map(({ time, close }, index) => {
      const previous = bars[index];
      return time - previous.time === 86400 ? (close - previous.close) / previous.close : NaN;
    });
  }

  function historicalMarkovProbabilities(bars, { markovTransitionCount, markovReturnThreshold, markovPriorCount }) {
    const threshold = markovReturnThreshold / 100;
    const states = dailySimpleReturns(bars).map(value => !Number.isFinite(value) ? undefined
      : value >= threshold ? 0 : value <= -threshold ? 1 : 2);
    const counts = [[0, 0, 0], [0, 0, 0], [0, 0, 0]];
    const outputs = ['markovUpChance', 'markovDownChance', 'markovFlatChance'];
    const points = [];
    let segmentStart = 0;
    for (let index = 1; index < states.length; index++) {
      const previous = states[index - 1];
      const current = states[index];
      if (previous === undefined || current === undefined) {
        counts.forEach(row => row.fill(0));
        segmentStart = index;
        continue;
      }

      counts[previous][current]++;
      const age = index - segmentStart;
      if (age > markovTransitionCount) {
        const oldest = index - markovTransitionCount;
        counts[states[oldest - 1]][states[oldest]]--;
      }
      const targetTime = bars[index + 2]?.time;
      if (age < markovTransitionCount || targetTime - bars[index + 1].time !== 86400) continue;

      const row = counts[current];
      const total = row.reduce((sum, value) => sum + value, 3 * markovPriorCount);
      if (total > 0) {
        row.forEach((value, state) => points.push({
          time: targetTime, outputId: outputs[state], value: 100 * (value + markovPriorCount) / total
        }));
      }
    }
    return points;
  }

  function rollingFibonacciLevels(bars, { fibLookback, fibRetracementRatio, fibExtensionRatio }) {
    const { swingPriceLevel } = window.AlgopediaCharts;
    const points = [];
    for (let index = fibLookback; index < bars.length; index++) {
      const first = index - fibLookback;
      let highIndex = first;
      let lowIndex = first;
      for (let candle = first + 1; candle < index; candle++) {
        if (bars[candle].high >= bars[highIndex].high) highIndex = candle;
        if (bars[candle].low <= bars[lowIndex].low) lowIndex = candle;
      }
      if (highIndex === lowIndex) continue;

      const high = bars[highIndex].high;
      const low = bars[lowIndex].low;
      const rising = highIndex > lowIndex;
      const start = rising ? low : high;
      const end = rising ? high : low;
      const time = bars[index].time;
      points.push(
        { time, outputId: 'fibSwingStart', value: start },
        { time, outputId: 'fibSwingEnd', value: end },
        { time, outputId: 'fibRetracementLevel', value: swingPriceLevel(end, start, end, fibRetracementRatio / 100) },
        { time, outputId: 'fibExtensionLevel', value: swingPriceLevel(start, end, start, fibExtensionRatio / 100) }
      );
    }
    return points;
  }

  function rollingQuantileForecast(bars, { length, regressionQuantile }) {
    const { fitQuantileLine } = window.AlgopediaCharts;
    const quantile = regressionQuantile / 100;
    const points = [];
    for (let target = length; target < bars.length; target++) {
      const sample = bars.slice(target - length, target).map(({ close }, index) => [index, close]);
      const fit = fitQuantileLine(sample, quantile);
      if (fit) points.push({ time: bars[target].time, outputId: 'priceQuantileForecast', value: fit.predict(length) });
    }
    return points;
  }

  function rollingShapeStatistic(bars, { length }, statistic, outputId) {
    const changes = dailySimpleReturns(bars);
    const points = [];
    for (let end = length - 1; end < changes.length; end++) {
      const sample = changes.slice(end - length + 1, end + 1);
      const value = window.AlgopediaCharts.shapeMoments(sample)[statistic];
      if (Number.isFinite(value)) points.push({ time: bars[end + 1].time, outputId, value });
    }
    return points;
  }

  function rollingShapeIndicator(id, outputId, name, statistic, minimum) {
    return {
      id, parameters: [period('length', 'Lookback period', 30, minimum)], naturalPane: 'separate',
      levels: [0], outputs: [{ id: outputId, name }],
      compute: (bars, parameters) => rollingShapeStatistic(bars, parameters, statistic, outputId)
    };
  }

  function historicalTailRisk(bars, { length, confidence }) {
    const losses = bars.slice(1).map(({ time, close }, index) => {
      const previous = bars[index];
      return time - previous.time === 86400 ? 100 * (1 - close / previous.close) : NaN;
    });
    const output = [];
    for (let end = length - 1; end < losses.length; end++) {
      const sample = losses.slice(end - length + 1, end + 1);
      const risk = window.AlgopediaCharts.empiricalTailRisk(sample, confidence);
      if (!risk) continue;

      const time = bars[end + 1].time;
      output.push(
        { time, outputId: 'historicalVar', value: risk.valueAtRisk },
        { time, outputId: 'historicalShortfall', value: risk.expectedShortfall }
      );
    }
    return output;
  }

  function historicalVolatility(bars, { length, periodsPerYear }) {
    const scale = 100 * Math.sqrt(periodsPerYear);
    return rollingReturnStats(bars, dailyLogReturns(bars), length, (_, deviation) => scale * deviation);
  }

  function dailySimpleVolatility(bars, { length }) {
    return rollingReturnStats(bars, dailySimpleReturns(bars), length, (_, deviation) => 100 * deviation);
  }

  function rollingReturnSigmaBands(bars, { length, sigmaDistance }) {
    const returns = dailySimpleReturns(bars);
    return bars.slice(length + 1).flatMap(({ time }, index) => {
      const previous = returns.slice(index, index + length);
      const { mean, variance } = window.AlgopediaCharts.sampleMoments(previous);
      const observed = returns[index + length];
      if (!Number.isFinite(variance) || !Number.isFinite(observed)) return [];

      const offset = sigmaDistance * Math.sqrt(variance);
      return [
        { time, outputId: 'sigmaReturn', value: 100 * observed },
        { time, outputId: 'sigmaMean', value: 100 * mean },
        { time, outputId: 'sigmaLower', value: 100 * (mean - offset) },
        { time, outputId: 'sigmaUpper', value: 100 * (mean + offset) }
      ];
    });
  }

  function rollingPriceZScore(bars, { length, zDegrees }) {
    return bars.slice(length - 1).flatMap(({ time, close }, index) => {
      const closes = bars.slice(index, index + length).map(bar => bar.close);
      const { mean, variance } = window.AlgopediaCharts.sampleMoments(closes);
      const deviation = Math.sqrt(variance * (length - 1) / (length - zDegrees));
      return deviation > 0 ? [{ time, value: (close - mean) / deviation }] : [];
    });
  }

  function realizedVolatility(bars, { length, periodsPerYear }) {
    const returns = dailyLogReturns(bars);
    const ranges = bars.slice(1).map(({ high, low }) => Math.log(high / low) ** 2);
    const scale = 100 * Math.sqrt(periodsPerYear);
    const results = rollingReturnStats(bars, returns, length, (_, deviation) => scale * deviation)
      .map(point => ({ ...point, outputId: 'sampleVolatility' }));

    for (let end = length - 1; end < returns.length; end++) {
      const start = end - length + 1;
      let squares = 0;
      let squaredRanges = 0;
      let products = 0;
      for (let index = start; index <= end; index++) {
        squares += returns[index] ** 2;
        squaredRanges += ranges[index];
        if (index > start) products += Math.abs(returns[index - 1] * returns[index]);
      }
      const time = bars[end + 1].time;
      results.push(
        { time, outputId: 'closeVolatility', value: scale * Math.sqrt(squares / length) },
        { time, outputId: 'rangeVolatility', value: scale * Math.sqrt(squaredRanges / (4 * Math.LN2 * length)) },
        { time, outputId: 'bipowerVolatility', value: scale * Math.sqrt(Math.PI * products / (2 * (length - 1))) }
      );
    }
    return results;
  }

  function varianceWindows(bars, interval, length, evaluate) {
    const { priceLogReturn } = window.AlgopediaCharts;
    const values = bars.slice(1).map(({ time, close }, index) => time - bars[index].time === interval
      ? priceLogReturn(close, bars[index].close) : NaN);
    const results = [];
    for (let end = length - 1; end < values.length; end++) {
      const window = values.slice(end - length + 1, end + 1);
      const time = bars[end + 1].time;
      if (window.every(Number.isFinite)) results.push(...evaluate(window, time));
    }
    return results;
  }

  function rescaledRange(sample) {
    const { mean, variance } = window.AlgopediaCharts.sampleMoments(sample);
    const deviation = Math.sqrt(variance * (sample.length - 1) / sample.length);
    if (!(deviation > 0)) return;

    let cumulative = 0;
    let low = 0;
    let high = 0;
    for (const value of sample) {
      cumulative += value - mean;
      low = Math.min(low, cumulative);
      high = Math.max(high, cumulative);
    }
    return (high - low) / deviation;
  }

  function rollingHurstExponent(bars, { length, hurstBlockLength }) {
    if (!Number.isSafeInteger(hurstBlockLength) || hurstBlockLength < 2) return [];

    const scales = [];
    for (let size = hurstBlockLength; 2 * size <= length; size *= 2) scales.push(size);
    if (scales.length < 2) return [];

    return varianceWindows(bars, 86400, length, (sample, time) => {
      const fit = [];
      for (const size of scales) {
        let count = 0;
        let sum = 0;
        for (let start = sample.length % size; start < sample.length; start += size) {
          const ratio = rescaledRange(sample.slice(start, start + size));
          if (!(ratio > 0)) continue;

          count++;
          sum += ratio;
        }
        if (count > 0) fit.push([Math.log(size), Math.log(sum / count)]);
      }
      if (fit.length < 2) return [];

      const { cross, firstSquares } = window.AlgopediaCharts.pairedMoments(fit);
      return [{ time, value: cross / firstSquares, outputId: 'hurstRescaledSlope' }];
    });
  }

  function compensatedMovingAverage(bars, { length, averageLead }) {
    const averages = linePoints('SimpleMovingAverage', bars, { length });
    return averages.flatMap(({ time, value }, index) => {
      const average = { time, value, outputId: 'uncompensatedAverage' };
      return index === 0 ? [average] : [average,
        { time, value: value + averageLead * (value - averages[index - 1].value), outputId: 'compensatedAverage' }];
    });
  }

  function realizedVarianceWindows(bars, { length, rvStride, rvBandwidth }) {
    const { realizedVarianceEstimates } = window.AlgopediaCharts;
    return varianceWindows(bars, 14400, length, (sample, time) => {
      const { realized, twoScale, kernel } = realizedVarianceEstimates(sample, rvStride, rvBandwidth);
      return [
        { time, outputId: 'rvIntegratedVariance', value: realized * 1e4 },
        { time, outputId: 'rvTwoScaleVariance', value: twoScale * 1e4 },
        { time, outputId: 'rvKernelVariance', value: kernel * 1e4 }
      ].filter(point => Number.isFinite(point.value));
    });
  }

  function realizedPreaveraging(bars, { length, rvPreaverageLength }) {
    const steps = rvPreaverageLength;
    if (steps > length + 1) return [];

    const weights = Array.from({ length: steps + 1 }, (_, index) => Math.min(index / steps, 1 - index / steps));
    const interior = weights.slice(1, -1);
    const varianceNormalizer = interior.reduce((sum, weight) => sum + weight ** 2, 0);
    const noiseNormalizer = weights.slice(1).reduce((sum, weight, index) => sum + (weight - weights[index]) ** 2, 0);
    return varianceWindows(bars, 14400, length, (sample, time) => {
      const windows = sample.length - interior.length + 1;
      let energy = 0;
      for (let start = 0; start < windows; start++) {
        const average = interior.reduce((sum, weight, index) => sum + weight * sample[start + index], 0);
        energy += average ** 2;
      }
      const raw = sample.reduce((sum, value) => sum + value ** 2, 0);
      const adjustment = noiseNormalizer * windows * raw / (2 * sample.length);
      return [
        { time, outputId: 'rvIntegratedVariance', value: 1e4 * raw },
        { time, outputId: 'rvPreaverageVariance', value: 1e4 * (energy - adjustment) / varianceNormalizer }
      ];
    });
  }

  function realizedVarianceForecast(bars, parameters, har) {
    const measures = varianceWindows(bars, 14400, 6, (sample, time) => time % 86400 === 72000
      ? [{ time, value: sample.reduce((sum, value) => sum + (100 * value) ** 2, 0) }] : []);
    const results = [];
    const { rvWeekLength, rvMonthLength, rvForecastIntercept, rvDailyWeight, rvWeekWeight,
      rvMonthWeight, rvPersistence, rvRealizedWeight } = parameters;
    let segmentStart = 0;
    let forecast;
    for (let index = 0; index < measures.length; index++) {
      const { time, value } = measures[index];
      results.push({ time, outputId: 'rvIntegratedVariance', value });
      const previous = measures[index - 1];
      if (!previous || time - previous.time !== 86400) {
        segmentStart = index;
        forecast = value;
        continue;
      }

      if (har) {
        const minimum = Math.max(rvWeekLength, rvMonthLength);
        if (index - segmentStart < minimum) continue;

        const average = length => measures.slice(index - length, index).reduce((sum, item) => sum + item.value / length, 0);
        forecast = rvForecastIntercept + rvDailyWeight * previous.value +
          rvWeekWeight * average(rvWeekLength) + rvMonthWeight * average(rvMonthLength);
      } else {
        forecast = rvForecastIntercept + rvPersistence * forecast + rvRealizedWeight * previous.value;
      }
      results.push({ time, outputId: 'rvForecastVariance', value: forecast });
    }
    return results;
  }

  function varianceForecastIndicator(id, har) {
    const intercept = { id: 'rvForecastIntercept', name: 'Variance intercept (pp²)', defaultValue: 0.03, min: 0, max: 5, step: 0.01 };
    const weight = (id, name, defaultValue) => ({ id, name, defaultValue, min: 0, max: 1, step: 0.01 });
    const parameters = har ? [
      intercept, period('rvWeekLength', 'Short average (days)', 7, 2), period('rvMonthLength', 'Long average (days)', 30, 2),
      weight('rvDailyWeight', 'Previous day weight', 0.35), weight('rvWeekWeight', 'Short average weight', 0.35),
      weight('rvMonthWeight', 'Long average weight', 0.2)
    ] : [intercept, weight('rvPersistence', 'Previous forecast weight', 0.7), weight('rvRealizedWeight', 'Previous variance weight', 0.2)];
    return {
      id, parameters, naturalPane: 'separate',
      outputs: [{ id: 'rvIntegratedVariance', name: 'Observed variance (pp²)' }, { id: 'rvForecastVariance', name: 'One-day forecast (pp²)' }],
      compute: (bars, parameters) => realizedVarianceForecast(bars, parameters, har)
    };
  }

  function rollingDrawdown(bars, { lookbackLength }) {
    return bars.flatMap((bar, end) => {
      const first = Math.max(0, end - lookbackLength + 1);
      const peak = Math.max(...bars.slice(first, end + 1).map(candle => candle.close));
      return peak > 0 ? [{ time: bar.time, value: 100 * (1 - bar.close / peak) }] : [];
    });
  }

  function rollingMaximumDrawdown(bars, { lookbackLength }) {
    return bars.slice(lookbackLength - 1).map(({ time }, first) => {
      let peak = bars[first].close;
      let maximum = 0;
      for (let i = first + 1; i < first + lookbackLength; i++) {
        peak = Math.max(peak, bars[i].close);
        maximum = Math.max(maximum, 1 - bars[i].close / peak);
      }
      return { time, value: maximum * 100, outputId: 'maximumDrawdown' };
    });
  }

  function pathPayoffs(bars, { lookbackLength, pathStrike }, calculate) {
    return bars.slice(lookbackLength - 1).flatMap(({ time }, first) => {
      const closes = bars.slice(first, first + lookbackLength).map(bar => bar.close);
      return Object.entries(calculate(closes, pathStrike)).map(([outputId, value]) => ({ time, value, outputId }));
    });
  }

  const pathPayoffParameters = [
    period('lookbackLength', 'Observation window', 30, 1),
    { id: 'pathStrike', name: 'Fixed strike (USD)', type: 'number', defaultValue: 50000, min: 0 }
  ];

  function floorPivotLevels(pivot, high, low) {
    const range = high - low;
    return { pp: pivot, r1: 2 * pivot - low, s1: 2 * pivot - high, r2: pivot + range, s2: pivot - range };
  }

  function pivotBands(center, range, ratios) {
    return Object.fromEntries(ratios.flatMap((ratio, index) => [
      ['r' + (index + 1), center + range * ratio], ['s' + (index + 1), center - range * ratio]
    ]));
  }

  function historicalPivots(id, levels, calculate) {
    return {
      id, parameters: [], naturalPane: 'overlay',
      outputs: levels.map(id => ({ id, name: id === 'pp' ? 'P' : id.toUpperCase() })),
      compute: bars => bars.slice(1).flatMap((bar, index) =>
        Object.entries(calculate(bars[index], bar)).map(([outputId, value]) => ({ time: bar.time, outputId, value })))
    };
  }

  function pairedDailyReturns(bars, benchmarkBars) {
    const benchmarkCloses = new Map(benchmarkBars.map(({ time, close }) => [time, close]));
    return bars.slice(1).map(({ time, close }, index) => {
      const previous = bars[index];
      const benchmarkClose = benchmarkCloses.get(time);
      const previousBenchmark = benchmarkCloses.get(previous.time);
      if (time - previous.time !== 86400 || !(previous.close > 0) ||
          !(previousBenchmark > 0) || !(benchmarkClose > 0)) return null;

      return [100 * (close / previous.close - 1), 100 * (benchmarkClose / previousBenchmark - 1)];
    });
  }

  function errorCorrectionForecast(bars, parameters, benchmarkBars) {
    const { ecmAdjustment, ecmHedgeRatio, ecmEquilibriumIntercept, ecmDrift, ecmLagY, ecmLagX } = parameters;
    if (![ecmAdjustment, ecmHedgeRatio, ecmEquilibriumIntercept, ecmDrift].every(Number.isFinite) ||
        ![ecmLagY, ecmLagX].every(lags => lags.length <= 32 && lags.every(Number.isFinite))) return [];

    const day = 86400;
    const dependent = new Map(bars.map(({ time, close }) => [time, close]));
    const explanatory = new Map(benchmarkBars.map(({ time, close }) => [time, close]));
    const laggedChange = (values, time, coefficients) => coefficients.reduce((sum, coefficient, index) => {
      if (coefficient === 0) return sum;

      const lag = (index + 1) * day;
      return sum + coefficient * (values.get(time - lag) - values.get(time - lag - day));
    }, 0);
    return bars.flatMap(({ time }) => {
      const previous = dependent.get(time - day);
      const equilibrium = ecmEquilibriumIntercept + ecmHedgeRatio * explanatory.get(time - day);
      const forecast = previous + ecmDrift + ecmAdjustment * (previous - equilibrium) +
        laggedChange(dependent, time, ecmLagY) + laggedChange(explanatory, time, ecmLagX);
      if (!Number.isFinite(forecast)) return [];

      return [{ time, value: forecast, outputId: 'ecmPredictedClose' },
        { time, value: equilibrium, outputId: 'ecmEquilibriumClose' }];
    });
  }

  function* pairedReturnWindows(bars, benchmarkBars, length) {
    const returns = pairedDailyReturns(bars, benchmarkBars);
    for (let end = length - 1; end < returns.length; end++) {
      const pairs = returns.slice(end - length + 1, end + 1);
      if (!pairs.includes(null)) yield { time: bars[end + 1].time, pairs };
    }
  }

  function rollingVectorAutoregression(bars, { varLagLength, varFitLength, varForecastHorizon }, benchmarkBars) {
    const { fitVectorAutoregression, vectorAutoregressionForecast } = window.AlgopediaCharts;
    const returns = pairedDailyReturns(bars, benchmarkBars);
    const points = [];
    const trainingRows = varFitLength + varLagLength;
    let first = 0;
    for (let index = 0; index < returns.length; index++) {
      const observed = returns[index];
      if (!observed) {
        first = index + 1;
        continue;
      }
      const time = bars[index + 1].time;
      points.push(
        { time, outputId: 'varBtcObserved', value: observed[0] },
        { time, outputId: 'varEthObserved', value: observed[1] }
      );
      const target = bars[index + 1 + varForecastHorizon]?.time;
      if (index - first + 1 < trainingRows || target - time !== varForecastHorizon * 86400) continue;

      const sample = returns.slice(index + 1 - trainingRows, index + 1);
      const coefficients = fitVectorAutoregression(sample, varLagLength);
      if (!coefficients) continue;

      const forecast = vectorAutoregressionForecast(sample, coefficients, varForecastHorizon).at(-1);
      if (forecast.every(Number.isFinite)) {
        points.push(
          { time: target, outputId: 'varBtcForecast', value: forecast[0] },
          { time: target, outputId: 'varEthForecast', value: forecast[1] }
        );
      }
    }
    return points;
  }

  function rollingPairedReturns(bars, benchmarkBars, length, statistic) {
    const points = [];
    for (const { time, pairs } of pairedReturnWindows(bars, benchmarkBars, length)) {
      const value = statistic(pairs);
      if (Number.isFinite(value)) points.push({ time, value });
    }
    return points;
  }

  function dynamicConditionalCorrelation(bars, { dccTrainingLength, dccShockWeight, dccPersistence }, benchmarkBars) {
    const targetWeight = 1 - (dccShockWeight + dccPersistence);
    if (!(targetWeight > 0)) return [];

    const returns = pairedDailyReturns(bars, benchmarkBars);
    const { pairedMoments } = window.AlgopediaCharts;
    const volatilityShock = 0.06;
    const volatilityPersistence = 0.92;
    const results = [];
    let start = 0;
    let state;
    for (let index = 0; index < returns.length; index++) {
      const current = returns[index];
      if (!current) {
        start = index + 1;
        state = undefined;
        continue;
      }
      if (index - start < dccTrainingLength) continue;

      if (!state) {
        const { firstMean, secondMean, correlation, firstSquares, secondSquares } =
          pairedMoments(returns.slice(index - dccTrainingLength, index));
        if (!Number.isFinite(correlation)) continue;

        const baselineVariances = [firstSquares / dccTrainingLength, secondSquares / dccTrainingLength];
        state = { means: [firstMean, secondMean], baselineVariances, variances: baselineVariances,
          target: correlation, q11: 1, q22: 1, q12: correlation };
      }

      const time = bars[index + 1].time;
      const { means, baselineVariances, variances, target, q11, q22, q12 } = state;
      results.push({ time, outputId: 'dccCorrelation', value: Math.max(-1, Math.min(1, q12 / Math.sqrt(q11 * q22))) });
      const errors = current.map((value, index) => value - means[index]);
      const [first, second] = errors.map((value, index) => value / Math.sqrt(variances[index]));
      state.q11 = targetWeight + dccShockWeight * first ** 2 + dccPersistence * q11;
      state.q22 = targetWeight + dccShockWeight * second ** 2 + dccPersistence * q22;
      state.q12 = targetWeight * target + dccShockWeight * first * second + dccPersistence * q12;
      state.variances = errors.map((value, index) => (1 - volatilityShock - volatilityPersistence) * baselineVariances[index] +
        volatilityShock * value ** 2 + volatilityPersistence * variances[index]);
    }
    return results;
  }

  function rollingReturnEntropy(bars, { length, entropyBtcThreshold, entropyEthThreshold }, benchmarkBars) {
    const points = [];
    for (const { time, pairs } of pairedReturnWindows(bars, benchmarkBars, length)) {
      const table = [[0, 0], [0, 0]];
      for (const [btc, eth] of pairs) table[Number(btc >= entropyBtcThreshold)][Number(eth >= entropyEthThreshold)]++;
      const { entropyJoint, mutualInformation } = window.AlgopediaCharts.jointDiscreteEntropy(table);
      points.push({ time, outputId: 'entropyJoint', value: entropyJoint },
        { time, outputId: 'mutualInformation', value: mutualInformation });
    }
    return points;
  }

  function pairedIndicator(id, outputId, name, statistic) {
    return {
      id,
      naturalPane: 'separate',
      levels: [0],
      outputs: [{ id: outputId, name }],
      parameters: [period('length', 'Period in candles', 30)],
      compute: (bars, { length }, benchmarkBars) => rollingPairedReturns(bars, benchmarkBars, length, statistic)
        .map(point => ({ ...point, outputId }))
    };
  }

  function betaForPairs(pairs) {
    if (pairs.length < 2) return;

    const { cross, secondSquares } = window.AlgopediaCharts.pairedMoments(pairs);
    return secondSquares > 0 ? cross / secondSquares : undefined;
  }

  function rollingTailDependence(bars, { length, tailShare }, benchmarkBars) {
    if (!(tailShare > 0 && tailShare < 50)) return [];

    const points = [];
    for (const { time, pairs } of pairedReturnWindows(bars, benchmarkBars, length)) {
      const sorted = [0, 1].map(column => pairs.map(row => row[column]).sort((a, b) => a - b));
      for (const { percentile, test, outputId } of [
        { percentile: tailShare, test: (value, bound) => value <= bound, outputId: 'empiricalLowerTail' },
        { percentile: 100 - tailShare, test: (value, bound) => value > bound, outputId: 'empiricalUpperTail' }
      ]) {
        const index = Math.ceil(percentile * pairs.length / 100) - 1;
        let conditioning = 0;
        let joint = 0;
        for (const [first, second] of pairs) {
          if (!test(second, sorted[1][index])) continue;

          conditioning++;
          joint += Number(test(first, sorted[0][index]));
        }
        if (conditioning) points.push({ time, value: 100 * joint / conditioning, outputId });
      }
    }
    return points;
  }

  const kalmanNoiseParameters = [
    { id: 'accelerationDeviation', name: 'Process noise', defaultValue: 200, min: 5, max: 5000, step: 5 },
    { id: 'measurementDeviation', name: 'Measurement noise', defaultValue: 1000, min: 10, max: 10000, step: 10 }
  ];

  const smoothingHorizon = { id: 'forecastHorizon', name: 'Forecast horizon in candles', defaultValue: 1, min: 1, max: 28, step: 1 };
  const smoothingLevel = { id: 'levelSmoothing', name: 'Level smoothing (α)', defaultValue: 0.25, min: 0, max: 1, step: 0.01 };
  const smoothingTrend = { id: 'trendSmoothing', name: 'Trend smoothing (β)', defaultValue: 0.1, min: 0, max: 1, step: 0.01 };
  const nonseasonalOutputs = [
    { id: 'smoothingLevel', name: 'Smoothed level' }, { id: 'seasonalForecast', name: 'Forecast' }
  ];
  const seasonalOutputs = [
    { id: 'seasonalLevel', name: 'Deseasonalized level' }, { id: 'seasonalForecast', name: 'Forecast' }
  ];
  const seasonalParameters = [
    { id: 'seasonLength', name: 'Candles in a season', defaultValue: 7, min: 2, max: 90, step: 1 },
    smoothingHorizon, smoothingLevel, smoothingTrend,
    { id: 'seasonalSmoothing', name: 'Seasonal smoothing (γ)', defaultValue: 0.15, min: 0, max: 1, step: 0.01 }
  ];

  const examples = new Map([
    ['SmaEmaComparison', {
      id: 'SmaEmaComparison',
      naturalPane: 'price',
      parameters: [period('length', 'Period in candles', 20)],
      outputs: [{ id: 'sma', name: 'SMA' }, { id: 'ema', name: 'EMA' }],
      compute(bars, parameters) {
        return [
          ...linePoints('SimpleMovingAverage', bars, parameters).map(point => ({ ...point, outputId: 'sma' })),
          ...linePoints('ExponentialMovingAverage', bars, parameters).map(point => ({ ...point, outputId: 'ema' }))
        ];
      }
    }],
    ['RsiSmoothingComparison', {
      id: 'RsiSmoothingComparison',
      naturalPane: 'separate',
      parameters: [period('length', 'Period in candles', 14)],
      levels: [30, 70],
      outputs: [{ id: 'wilder', name: 'Wilder RSI' }, { id: 'cutler', name: 'Cutler RSI' }],
      compute: rsiSmoothingComparison
    }],
    ['ParabolicSar', {
      ...parabolicSar,
      parameters: parabolicSar?.parameters.map(parameter => ({ ...parameter, step: 'any' }))
    }],
    ['Aroon', {
      ...library?.getIndicatorDefinition('Aroon'), compute: (bars, parameters) => aroon(bars, parameters)
    }],
    ['AroonOscillator', {
      ...library?.getIndicatorDefinition('AroonOscillator'), compute: (bars, parameters) => aroon(bars, parameters, true)
    }],
    ...[
      ['PriceVolumeTrend', 0, 0],
      ['NegativeVolumeIndex', -1, 1000],
      ['PositiveVolumeIndex', 1, 1000]
    ].map(([id, direction, defaultValue]) => [id, {
      ...library?.getIndicatorDefinition(id),
      showTimeframe: true,
      parameters: [{
        id: 'volumeIndexInitial', name: 'Starting value', type: 'number', defaultValue,
        min: direction === 0 ? -1000000 : 1, max: 1000000, step: 1
      }],
      compute: (bars, parameters) => cumulativeVolumeIndex(bars, parameters, direction)
    }]),
    ['RelativeVigorIndex', {
      ...library?.getIndicatorDefinition('RelativeVigorIndex'),
      parameters: [period('averageLength', 'Period in candles', 10, 1)],
      compute: relativeVigor
    }],
    ['TrueStrengthIndex', {
      ...library?.getIndicatorDefinition('TrueStrengthIndex'), compute: trueStrength
    }],
    ['TriangularMovingAverage', {
      id: 'TriangularMovingAverage',
      naturalPane: 'price',
      parameters: [period('length', 'Period per averaging pass', 20, 1)],
      outputs: [{ id: 'line', name: 'TMA' }],
      compute: triangularMovingAverage
    }],
    ['ChaikinMoneyFlow', oscillator('ChaikinMoneyFlow', 'CMF', [
      { ...period('length', 'Period in candles', 20, 1), max: 500 }
    ], [0], chaikinMoneyFlow)],
    ['AccumulationDistributionLine', {
      ...library?.getIndicatorDefinition('AccumulationDistributionLine'), naturalPane: 'separate'
    }],
    ['UpCandleVolume', {
      id: 'UpCandleVolume',
      naturalPane: 'separate',
      parameters: [period('length', 'Period in candles', 14, 1)],
      outputs: [{ id: 'upCandleVolume', name: 'Up-candle volume' }],
      compute: upCandleVolume
    }],
    ['ChaikinOscillator', oscillator('ChaikinOscillator', 'CHO', [
      period('shortMaLength', 'Fast period', 3),
      period('longMaLength', 'Slow period', 10)
    ], [0], chaikin)],
    ['StochasticRSI', oscillator('StochasticRSI', 'StochRSI', [
      period('rsiLength', 'RSI period', 14),
      period('lookbackLength', 'Lookback period', 14)
    ], [0.2, 0.8], stochasticRsi)],
    ['MovingAverageDisparity', {
      id: 'MovingAverageDisparity',
      parameters: [period('length', 'Period in candles', 14, 1)],
      naturalPane: 'separate', levels: [0],
      outputs: [{ id: 'movingAverageDisparityValue', name: 'Disparity (%)' }],
      compute(bars, parameters) {
        const closes = new Map(bars.map(({ time, close }) => [time, close]));
        return linePoints('SimpleMovingAverage', bars, parameters).flatMap(({ time, value }) =>
          value > 0 ? [{ time, value: 100 * (closes.get(time) - value) / value,
            outputId: 'movingAverageDisparityValue' }] : []);
      }
    }],
    ['VolumeRateOfChange', oscillator('VolumeRateOfChange', 'VROC', [
      period('length', 'Period in candles', 14, 1)
    ], [0], volumeRateOfChange)],
    ['ErrorCorrectionForecast', {
      id: 'ErrorCorrectionForecast',
      parameters: [
        { id: 'ecmAdjustment', name: 'Error correction coefficient', type: 'number', defaultValue: -0.15 },
        { id: 'ecmHedgeRatio', name: 'Long-run coefficient', type: 'number', defaultValue: 18 },
        { id: 'ecmEquilibriumIntercept', name: 'Long-run intercept', type: 'number', defaultValue: 0 },
        { id: 'ecmDrift', name: 'Intercept of the change equation', type: 'number', defaultValue: 0 },
        { id: 'ecmLagY', name: 'BTC difference coefficients', type: 'series', defaultValue: '0.2' },
        { id: 'ecmLagX', name: 'ETH difference coefficients', type: 'series', defaultValue: '0.1' }
      ],
      naturalPane: 'overlay',
      outputs: [
        { id: 'ecmPredictedClose', name: 'One-step forecast' },
        { id: 'ecmEquilibriumClose', name: 'Equilibrium from previous ETH close' }
      ],
      compute: errorCorrectionForecast
    }],
    ['MedianPriceFilter', {
      id: 'MedianPriceFilter',
      parameters: [{ id: 'medianRadius', name: 'Candles on either side', defaultValue: 3, min: 0, max: 100 }],
      naturalPane: 'overlay',
      outputs: [
        { id: 'trailingMedianPrice', name: 'Trailing median' },
        { id: 'centeredMedianPrice', name: 'Centered median' }
      ],
      compute: medianPriceFilter
    }],
    ['CompensatedMovingAverage', {
      id: 'CompensatedMovingAverage',
      parameters: [period('length', 'Period in candles', 14, 1),
        { id: 'averageLead', name: 'Slope multiplier', type: 'number', defaultValue: 1, min: 0 }],
      naturalPane: 'overlay',
      outputs: [
        { id: 'uncompensatedAverage', name: 'Simple moving average' },
        { id: 'compensatedAverage', name: 'Slope-compensated average' }
      ],
      compute: compensatedMovingAverage
    }],
    ['RollingHurstExponent', {
      id: 'RollingHurstExponent',
      parameters: [period('length', 'Return window', 128, 32),
        { id: 'hurstBlockLength', name: 'Shortest block', defaultValue: 8, min: 2, max: 32, step: 1 }],
      naturalPane: 'separate', levels: [0.5],
      outputs: [{ id: 'hurstRescaledSlope', name: 'Hurst slope from rescaled ranges' }],
      compute: rollingHurstExponent
    }],
    ['LogClose', {
      id: 'LogClose',
      parameters: [],
      naturalPane: 'separate',
      outputs: [{ id: 'logClosingPrice', name: 'Log close' }],
      compute: bars => bars.filter(({ close }) => close > 0)
        .map(({ time, close }) => ({ time, value: Math.log(close), outputId: 'logClosingPrice' }))
    }],
    ['PriceFiniteDifferences', {
      id: 'PriceFiniteDifferences',
      parameters: [period('differenceStep', 'Step in days', 5, 1)],
      naturalPane: 'separate', levels: [0],
      outputs: [
        { id: 'priceBackwardSlope', name: 'Backward difference' },
        { id: 'priceForwardSlope', name: 'Forward difference' },
        { id: 'priceCenteredSlope', name: 'Centered difference' }
      ],
      compute: priceFiniteDifferences
    }],
    ['CloseReturns', {
      id: 'CloseReturns',
      parameters: [period('lookbackLength', 'Lookback period', 1, 1)],
      naturalPane: 'separate',
      levels: [0],
      outputs: [
        { id: 'simpleReturn', name: 'Simple return (%)' },
        { id: 'logReturn', name: 'Log return (%)' }
      ],
      compute: closeReturns
    }],
    ['KalmanPrice', {
      id: 'KalmanPrice',
      parameters: kalmanNoiseParameters,
      naturalPane: 'overlay',
      outputs: [
        { id: 'predictedPrice', name: 'Predicted close' },
        { id: 'filteredPrice', name: 'Filtered close' }
      ],
      compute: kalmanPrice
    }],
    ['KalmanSmoothedPrice', {
      id: 'KalmanSmoothedPrice',
      parameters: kalmanNoiseParameters,
      naturalPane: 'overlay',
      outputs: [
        { id: 'filteredPrice', name: 'Filtered close' },
        { id: 'smoothedPrice', name: 'Smoothed close' },
        { id: 'smoothedPriceLower', name: 'Lower 95% bound' },
        { id: 'smoothedPriceUpper', name: 'Upper 95% bound' }
      ],
      compute: kalmanSmoothedPrice
    }],
    ['RollingVectorAutoregression', {
      id: 'RollingVectorAutoregression',
      parameters: [
        { id: 'varLagLength', name: 'Lag order', defaultValue: 1, min: 1, max: 4, step: 1 },
        { id: 'varFitLength', name: 'Training observations', defaultValue: 90, min: 30, max: 180, step: 1 },
        { id: 'varForecastHorizon', name: 'Forecast horizon in days', defaultValue: 1, min: 1, max: 14, step: 1 }
      ],
      naturalPane: 'separate',
      levels: [0],
      outputs: [
        { id: 'varBtcObserved', name: 'BTC/USD daily return (%)' },
        { id: 'varEthObserved', name: 'ETH/USD daily return (%)' },
        { id: 'varBtcForecast', name: 'BTC/USD return forecast (%)' },
        { id: 'varEthForecast', name: 'ETH/USD return forecast (%)' }
      ],
      compute: rollingVectorAutoregression
    }],
    ['RollingMarkovProbabilities', {
      id: 'RollingMarkovProbabilities',
      parameters: [
        { id: 'markovTransitionCount', name: 'Training transitions', defaultValue: 90, min: 10, max: 250, step: 1 },
        { id: 'markovReturnThreshold', name: 'Daily return threshold (%)', defaultValue: 1, min: 0.1, max: 10, step: 0.1 },
        { id: 'markovPriorCount', name: 'Added count per destination', defaultValue: 1, min: 0, max: 10, step: 0.5 }
      ],
      naturalPane: 'separate',
      outputs: [
        { id: 'markovUpChance', name: 'Rising state probability (%)' },
        { id: 'markovDownChance', name: 'Falling state probability (%)' },
        { id: 'markovFlatChance', name: 'Stable state probability (%)' }
      ],
      compute: historicalMarkovProbabilities
    }],
    ['RollingFibonacciLevels', {
      id: 'RollingFibonacciLevels',
      parameters: [
        period('fibLookback', 'Swing lookback in candles', 30),
        { id: 'fibRetracementRatio', name: 'Retracement (%)', defaultValue: 61.8, min: 0, max: 100, step: 0.1 },
        { id: 'fibExtensionRatio', name: 'Extension (%)', defaultValue: 161.8, min: 100, max: 423.6, step: 0.1 }
      ],
      naturalPane: 'overlay',
      outputs: [
        { id: 'fibSwingStart', name: 'Swing start' }, { id: 'fibSwingEnd', name: 'Swing end' },
        { id: 'fibRetracementLevel', name: 'Retracement level' }, { id: 'fibExtensionLevel', name: 'Extension level' }
      ],
      compute: rollingFibonacciLevels
    }],
    ['RollingQuantileForecast', {
      id: 'RollingQuantileForecast',
      parameters: [
        { ...period('length', 'Training candles', 20, 3), max: 64 },
        { id: 'regressionQuantile', name: 'Conditional quantile (%)', defaultValue: 20, min: 1, max: 99, step: 1 }
      ],
      naturalPane: 'overlay',
      outputs: [{ id: 'priceQuantileForecast', name: 'Forecast price quantile' }],
      compute: rollingQuantileForecast
    }],
    ['HoltWinters', {
      id: 'HoltWinters', parameters: seasonalParameters, naturalPane: 'overlay', outputs: seasonalOutputs,
      compute: (bars, parameters) => holtWinters(bars, parameters)
    }],
    ['HoltWintersAdditive', {
      id: 'HoltWintersAdditive', parameters: seasonalParameters, naturalPane: 'overlay', outputs: seasonalOutputs,
      compute: (bars, parameters) => holtWinters(bars, parameters, true)
    }],
    ['HoltLinearTrend', {
      id: 'HoltLinearTrend', parameters: [smoothingHorizon, smoothingLevel, smoothingTrend],
      naturalPane: 'overlay', outputs: nonseasonalOutputs,
      compute: (bars, parameters) => exponentialSmoothing(bars, parameters, true)
    }],
    ['SimpleExponentialSmoothing', {
      id: 'SimpleExponentialSmoothing', parameters: [smoothingHorizon, smoothingLevel],
      naturalPane: 'overlay', outputs: nonseasonalOutputs,
      compute: (bars, parameters) => exponentialSmoothing(bars, parameters)
    }],
    ['AnchoredVwap', {
      id: 'AnchoredVwap',
      parameters: [{ id: 'anchorDate', type: 'history-date', name: 'Anchor date (UTC)' }],
      naturalPane: 'overlay',
      outputs: [{ id: 'anchoredAveragePrice', name: 'Anchored VWAP' }],
      compute: anchoredVwap
    }],
    ['SessionVwap', {
      id: 'SessionVwap', naturalPane: 'overlay',
      parameters: [{ id: 'vwapSessionHour', name: 'Session start (UTC hour)', defaultValue: 0, min: 0, max: 20, step: 4 }],
      outputs: [{ id: 'sessionAveragePrice', name: 'Session VWAP' }], compute: sessionVwap
    }],
    ['DetrendedPriceOscillator', {
      ...library?.getIndicatorDefinition('DetrendedPriceOscillator'), levels: [0], compute: detrendedPriceOscillator
    }],
    ['LaggedSimpleMovingAverage', {
      id: 'LaggedSimpleMovingAverage', naturalPane: 'overlay',
      parameters: [period('length', 'Period in candles', 20, 1)],
      outputs: [{ id: 'line', name: 'Prior-close SMA' }], compute: laggedSimpleMovingAverage
    }],
    ['HodrickPrescottTrend', {
      id: 'HodrickPrescottTrend', naturalPane: 'overlay',
      parameters: [{ id: 'hpSmoothing', name: 'Smoothing penalty (λ)', type: 'number', defaultValue: 1600, min: 0 }],
      outputs: [{ id: 'hpFitted', name: 'HP trend' }], compute: hodrickPrescottOverlay
    }],
    ['Trix', {
      ...library?.getIndicatorDefinition('Trix'), levels: [0], compute: tripleSmoothedRateOfChange
    }],
    ['DirectionalIndex', {
      ...library?.getIndicatorDefinition('DirectionalIndex'), compute: directionalMovement
    }],
    ['AverageDirectionalIndex', {
      ...library?.getIndicatorDefinition('AverageDirectionalIndex'), compute: averageDirectionalMovement
    }],
    ['MoneyFlowIndex', {
      ...library?.getIndicatorDefinition('MoneyFlowIndex'), levels: [20, 80], compute: moneyFlowIndex
    }],
    ['MoneyFlowTotals', {
      id: 'MoneyFlowTotals',
      parameters: [period('length', 'Period in candles', 14, 1)],
      naturalPane: 'separate',
      outputs: [
        { id: 'rawMoneyFlow', name: 'Raw money flow (USD)' },
        { id: 'positiveMoneyFlow', name: 'Positive money flow (USD)' },
        { id: 'negativeMoneyFlow', name: 'Negative money flow (USD)' }
      ],
      compute: moneyFlowTotals
    }],
    ['MoneyFlowRatio', {
      id: 'MoneyFlowRatio',
      parameters: [period('length', 'Period in candles', 14, 1)],
      naturalPane: 'separate',
      outputs: [{ id: 'moneyFlowRatioValue', name: 'Money flow ratio' }],
      compute: moneyFlowRatio
    }],
    ['RollingAdfTest', unitRootIndicator('RollingAdfTest', 'adf', 'ADF statistic')],
    ['RollingKpssTest', unitRootIndicator('RollingKpssTest', 'kpss', 'KPSS statistic')],
    ['RollingPpTest', unitRootIndicator('RollingPpTest', 'pp', 'PP statistic')],
    ['RollingBeta', pairedIndicator('RollingBeta', 'returnBeta', 'BTC beta to ETH', betaForPairs)],
    ['RollingUpsideBeta', pairedIndicator('RollingUpsideBeta', 'returnUpsideBeta', 'BTC upside beta to ETH',
      pairs => betaForPairs(pairs.filter(([, market]) => market > 0)))],
    ['RollingGainLossRatio', {
      id: 'RollingGainLossRatio', naturalPane: 'separate', levels: [1],
      parameters: [period('length', 'Period in candles', 30)],
      outputs: [{ id: 'returnGainLossRatio', name: 'Gain-loss ratio' }],
      compute: (bars, { length }) => rollingReturnStats(bars, dailySimpleReturns(bars), length, (_mean, _deviation, sample) => {
        let gains = 0;
        let losses = 0;
        for (const value of sample) {
          gains += Math.max(value, 0);
          losses += Math.max(-value, 0);
        }
        return losses > 0 ? gains / losses : undefined;
      }).map(point => ({ ...point, outputId: 'returnGainLossRatio' }))
    }],
    ['RollingReturnCorrelation', pairedIndicator('RollingReturnCorrelation', 'returnCorrelation', 'Pearson correlation',
      pairs => window.AlgopediaCharts.pairedMoments(pairs).correlation)],
    ['RollingReturnCovariance', pairedIndicator('RollingReturnCovariance', 'returnCovariance', 'Sample covariance (pp²)',
      pairs => window.AlgopediaCharts.pairedMoments(pairs).cross / (pairs.length - 1))],
    ['RollingTrackingError', pairedIndicator('RollingTrackingError', 'activeTrackingError', 'Tracking error (pp)',
      pairs => window.AlgopediaCharts.activeReturnStatistics(pairs).trackingError)],
    ['RollingTailDependence', {
      id: 'RollingTailDependence', naturalPane: 'separate',
      parameters: [period('length', 'Matched return window', 90, 20),
        { id: 'tailShare', name: 'Share per tail (%)', defaultValue: 10, min: 1, max: 30, step: 1 }],
      outputs: [
        { id: 'empiricalLowerTail', name: 'Conditional lower-tail frequency (%)' },
        { id: 'empiricalUpperTail', name: 'Conditional upper-tail frequency (%)' }
      ],
      compute: rollingTailDependence
    }],
    ['RollingInformationRatio', pairedIndicator('RollingInformationRatio', 'activeInformationRatio', 'Information ratio',
      pairs => window.AlgopediaCharts.activeReturnStatistics(pairs).informationRatio)],
    ['DynamicConditionalCorrelation', {
      id: 'DynamicConditionalCorrelation', naturalPane: 'separate', levels: [0],
      parameters: [
        { ...period('dccTrainingLength', 'Training days', 40, 10), max: 200 },
        { id: 'dccShockWeight', name: 'Correlation shock weight', defaultValue: 0.05, min: 0, max: 0.99, step: 0.01 },
        { id: 'dccPersistence', name: 'Correlation persistence', defaultValue: 0.9, min: 0, max: 0.99, step: 0.01 }
      ],
      outputs: [{ id: 'dccCorrelation', name: 'Conditional correlation' }],
      compute: dynamicConditionalCorrelation
    }],
    ['RollingReturnSpearman', pairedIndicator('RollingReturnSpearman', 'returnSpearman', 'Spearman rank correlation',
      pairs => window.AlgopediaCharts.spearmanCorrelation(pairs))],
    ['RollingJointEntropy', {
      id: 'RollingJointEntropy', naturalPane: 'separate',
      parameters: [
        period('length', 'Lookback period', 30),
        { id: 'entropyBtcThreshold', name: 'BTC return threshold (%)', defaultValue: 0, min: -5, max: 5, step: 0.1 },
        { id: 'entropyEthThreshold', name: 'ETH return threshold (%)', defaultValue: 0, min: -5, max: 5, step: 0.1 }
      ],
      outputs: [{ id: 'entropyJoint', name: 'Joint entropy (bits)' }, { id: 'mutualInformation', name: 'Mutual information (bits)' }],
      compute: rollingReturnEntropy
    }],
    ['RollingAutocorrelation', rollingCorrelationIndicator('RollingAutocorrelation', false)],
    ['RollingLagPearson', rollingCorrelationIndicator('RollingLagPearson', true)],
    ['QStick', oscillator('QStick', 'QStick', [
      { ...period('length', 'Period in candles', 15, 1), max: 500 }
    ], [0], (bars, { length }) =>
      linePoints('SimpleMovingAverage', bars.map(({ time, open, close }) => ({ time, close: close - open })), { length }))],
    ['MovingAverageConvergenceDivergenceHistogram', {
      ...library?.getIndicatorDefinition('MovingAverageConvergenceDivergenceHistogram'), compute: macdWithSignal
    }],
    ['VolumeSmaOscillator', {
      id: 'VolumeSmaOscillator', naturalPane: 'separate', levels: [0],
      parameters: [period('shortMaLength', 'Fast period', 14, 1), period('longMaLength', 'Slow period', 28, 1)],
      outputs: [{ id: 'volumeOscillatorValue', name: 'Volume oscillator (%)' }],
      compute: volumeSmaOscillator
    }],
    ['KlingerRangeVolume', {
      id: 'KlingerRangeVolume', naturalPane: 'separate', levels: [0],
      parameters: [
        period('shortMaLength', 'Fast period', 34, 1),
        period('longMaLength', 'Slow period', 55, 1),
        period('signalMaLength', 'Signal period', 13, 1)
      ],
      outputs: [{ id: 'klingerValue', name: 'Klinger oscillator' }, { id: 'klingerSignal', name: 'Signal line' }],
      compute: klingerOscillator
    }],
    ['AutoregressiveForecast', arimaIndicator('AutoregressiveForecast', [
      { ...forecastIntercept, defaultValue: 500 }, { ...arLagsControl, defaultValue: '0.99' }
    ])],
    ['ArimaForecast', arimaIndicator('ArimaForecast', [forecastIntercept, arLagsControl, maLagsControl, differenceControl])],
    ['SeasonalArimaForecast', arimaIndicator('SeasonalArimaForecast', [
      forecastIntercept, arLagsControl, maLagsControl, differenceControl, seasonalPeriodControl,
      { id: 'seasonalDifferenceOrder', name: 'Seasonal differences (D)', defaultValue: 1, min: 0, max: 1 },
      { id: 'seasonalArCoefficients', name: 'Seasonal AR coefficients (one per line)', type: 'series', defaultValue: '0.25' },
      { id: 'seasonalMaCoefficients', name: 'Seasonal MA coefficients (one per line)', type: 'series', defaultValue: '-0.2' }
    ])],
    ['PriceDifferences', {
      id: 'PriceDifferences', parameters: [seasonalPeriodControl], naturalPane: 'separate', levels: [0],
      outputs: [
        { id: 'firstPriceDifference', name: 'First difference' },
        { id: 'secondPriceDifference', name: 'Second difference' },
        { id: 'seasonalPriceDifference', name: 'Seasonal difference' }
      ],
      compute: priceDifferences
    }],
    ['HistoricalTailRisk', {
      id: 'HistoricalTailRisk',
      parameters: [
        period('length', 'Lookback period', 100),
        { id: 'confidence', name: 'Confidence level (%)', defaultValue: 95, min: 80, max: 99.9, step: 0.1 }
      ],
      naturalPane: 'separate',
      levels: [0],
      outputs: [
        { id: 'historicalVar', name: 'Historical VaR (%)' },
        { id: 'historicalShortfall', name: 'Historical expected shortfall (%)' }
      ],
      compute: historicalTailRisk
    }],
    ['RollingSampleSkewness', rollingShapeIndicator('RollingSampleSkewness', 'sampleReturnSkewness',
      'Adjusted sample skewness', 'adjustedSkewness', 3)],
    ['RollingSampleKurtosis', rollingShapeIndicator('RollingSampleKurtosis', 'sampleReturnKurtosis',
      'Adjusted sample excess kurtosis', 'adjustedExcess', 4)],
    ['RollingSharpeRatio', oscillator('RollingSharpeRatio', 'Sharpe', [
      period('length', 'Period in candles', 30),
      { id: 'annualRiskFree', name: 'Annual risk-free rate (%)', defaultValue: 0, min: -10, max: 30, step: 0.25 }
    ], [0], rollingSharpe)],
    ['RollingSortinoRatio', oscillator('RollingSortinoRatio', 'Sortino', [
      period('length', 'Period in candles', 30),
      { id: 'annualTargetReturn', name: 'Annual target return (%)', defaultValue: 0, min: -20, max: 50, step: 0.25 }
    ], [0], rollingSortino)],
    ['UltimateOscillator', oscillator('UltimateOscillator', 'Ultimate Oscillator', [
      period('shortMaLength', 'Short period', 7, 1),
      period('middlePeriod', 'Middle period', 14, 1),
      period('longMaLength', 'Long period', 28, 1)
    ], [], ultimateOscillator)],
    ['HistoricalVolatility', oscillator('HistoricalVolatility', 'σ (%)', [
      period('length', 'Period in candles', 30),
      { id: 'periodsPerYear', name: 'Periods per year', defaultValue: 365, min: 1, max: 365, step: 1 }
    ], [0], historicalVolatility)],
    ['ArchVolatility', volatilityIndicator('ArchVolatility', [varianceIntercept, shockCoefficients])],
    ['GarchVolatility', volatilityIndicator('GarchVolatility', [varianceIntercept, shockCoefficients, volatilityCoefficients])],
    ['GarchInMean', volatilityIndicator('GarchInMean', [varianceIntercept, shockCoefficients, volatilityCoefficients, variancePremium])],
    ['GjrGarchVolatility', volatilityIndicator('GjrGarchVolatility',
      [varianceIntercept, shockCoefficients, volatilityCoefficients, asymmetricCoefficients])],
    ['EgarchVolatility', volatilityIndicator('EgarchVolatility', [
      { ...varianceIntercept, name: 'Log variance intercept (ω)', defaultValue: 0.1, min: -2, max: 2 },
      shockCoefficients, volatilityCoefficients, { ...asymmetricCoefficients, defaultValue: '-0.08' }
    ], logVarianceScale)],
    ['AparchVolatility', volatilityIndicator('AparchVolatility', [
      varianceIntercept, shockCoefficients, volatilityCoefficients, asymmetricCoefficients,
      { id: 'variancePower', name: 'Power (δ)', defaultValue: 1.5, min: 0.25, max: 4, step: 0.05 }
    ], powerScale)],
    ['EwmaVolatility', {
      ...volatilityIndicator('EwmaVolatility', [
        { id: 'decay', name: 'Variance decay factor (λ)', defaultValue: 0.94, min: 0, max: 1, step: 0.005 }
      ]),
      compute: (bars, { returnMean, decay }) => conditionalVolatility(bars, {
        returnMean, varianceIntercept: 0, shockWeights: [1 - decay], volatilityWeights: [decay]
      }, varianceScale)
    }],
    ['ConditionalRange', {
      id: 'ConditionalRange',
      parameters: [
        { id: 'rangeIntercept', name: 'Range intercept (ω)', defaultValue: 0.3, min: 0, max: 5, step: 0.01 },
        { id: 'rangeResponse', name: 'Prior range weight (α)', defaultValue: 0.15, min: 0, max: 1, step: 0.01 },
        { id: 'rangePersistence', name: 'Prior forecast weight (β)', defaultValue: 0.75, min: 0, max: 1, step: 0.01 }
      ],
      naturalPane: 'separate',
      levels: [0],
      outputs: [
        { id: 'observedRange', name: 'Observed log range (%)' },
        { id: 'expectedRange', name: 'Expected log range (%)' }
      ],
      compute: autoregressiveRange
    }],
    ['DailySimpleVolatility', oscillator('DailySimpleVolatility', 'σ (%)', [
      period('length', 'Daily returns in window', 20)
    ], [0], dailySimpleVolatility)],
    ['RollingReturnSigmaBands', {
      id: 'RollingReturnSigmaBands',
      naturalPane: 'separate',
      parameters: [
        period('length', 'Prior daily returns in window', 20),
        { id: 'sigmaDistance', name: 'Standard deviations', defaultValue: 3, min: 0, max: 6, step: 0.05 }
      ],
      outputs: [
        { id: 'sigmaReturn', name: 'Observed daily return (%)' },
        { id: 'sigmaMean', name: 'Historical mean (%)' },
        { id: 'sigmaLower', name: 'Lower band (%)' },
        { id: 'sigmaUpper', name: 'Upper band (%)' }
      ],
      compute: rollingReturnSigmaBands
    }],
    ['RollingPriceZScore', oscillator('RollingPriceZScore', 'Z-score', [
      period('length', 'Period in candles', 20),
      { id: 'zDegrees', name: 'Variance correction', defaultValue: 0, min: 0, max: 1, step: 1 }
    ], [-2, 0, 2], rollingPriceZScore)],
    ['RealizedVolatilityMeasures', {
      id: 'RealizedVolatilityMeasures',
      parameters: [
        period('length', 'Period in candles', 30),
        { id: 'periodsPerYear', name: 'Periods per year', defaultValue: 365, min: 1, max: 365, step: 1 }
      ],
      naturalPane: 'separate',
      outputs: [
        { id: 'sampleVolatility', name: 'Sample volatility (%)' },
        { id: 'closeVolatility', name: 'Realized volatility (%)' },
        { id: 'rangeVolatility', name: 'Parkinson volatility (%)' },
        { id: 'bipowerVolatility', name: 'Bipower volatility (%)' }
      ],
      compute: realizedVolatility
    }],
    ['RealizedVarianceWindows', {
      id: 'RealizedVarianceWindows', naturalPane: 'separate',
      parameters: [
        { ...period('length', 'Number of four-hour returns', 6, 2), max: 100 },
        { id: 'rvStride', name: 'Coarse spacing', defaultValue: 2, min: 2, max: 20, step: 1 },
        { id: 'rvBandwidth', name: 'Parzen bandwidth', defaultValue: 3, min: 1, max: 30, step: 1 }
      ],
      outputs: [{ id: 'rvIntegratedVariance', name: 'Realized variance (pp²)' },
        { id: 'rvTwoScaleVariance', name: 'Two-scale estimate (pp²)' }, { id: 'rvKernelVariance', name: 'Parzen estimate (pp²)' }],
      compute: realizedVarianceWindows
    }],
    ['RealizedPreaveraging', {
      id: 'RealizedPreaveraging', naturalPane: 'separate',
      parameters: [
        { ...period('length', 'Number of four-hour returns', 24, 2), max: 100 },
        { id: 'rvPreaverageLength', name: 'Pre-averaging length', defaultValue: 4, min: 3, max: 30, step: 1 }
      ],
      outputs: [{ id: 'rvIntegratedVariance', name: 'Realized variance (pp²)' },
        { id: 'rvPreaverageVariance', name: 'Pre-averaging estimate (pp²)' }],
      compute: realizedPreaveraging
    }],
    ['RealizedGarchForecast', varianceForecastIndicator('RealizedGarchForecast', false)],
    ['RealizedHarForecast', varianceForecastIndicator('RealizedHarForecast', true)],
    ['RollingVarianceSwap', {
      id: 'RollingVarianceSwap', naturalPane: 'separate', levels: [0],
      parameters: [
        { ...period('length', 'Number of daily returns', 30, 2), max: 365 },
        { id: 'swapAnnualPeriods', name: 'Observations per year', defaultValue: 365, min: 1, max: 366, step: 1 },
        { id: 'swapVolatilityStrike', name: 'Strike volatility (%)', defaultValue: 65, min: 0, max: 200, step: 0.5 },
        { id: 'swapVarianceNotional', name: 'Variance notional', type: 'number', defaultValue: 10000, min: 0, max: 100000000 }
      ],
      outputs: [{ id: 'swapSettlement', name: 'Payoff at the end of the rolling window' }],
      compute(bars, { length, swapAnnualPeriods, swapVolatilityStrike, swapVarianceNotional }) {
        const { varianceSettlement } = window.AlgopediaCharts;
        return varianceWindows(bars, 86400, length, (sample, time) => [{
          time, outputId: 'swapSettlement',
          value: varianceSettlement(sample, swapAnnualPeriods, swapVolatilityStrike, swapVarianceNotional).payout
        }]);
      }
    }],
    ['RollingDrawdown', oscillator('RollingDrawdown', 'DD (%)', [
      period('lookbackLength', 'Lookback period', 90)
    ], [0], rollingDrawdown)],
    ['RollingMaximumDrawdown', {
      id: 'RollingMaximumDrawdown',
      parameters: [period('lookbackLength', 'Lookback period', 90)],
      naturalPane: 'separate', levels: [0],
      outputs: [{ id: 'maximumDrawdown', name: 'Maximum drawdown (%)' }],
      compute: rollingMaximumDrawdown
    }],
    ['AsianCallPayoffs', {
      id: 'AsianCallPayoffs', parameters: pathPayoffParameters, naturalPane: 'separate',
      outputs: [
        { id: 'arithmeticAsianCall', name: 'Arithmetic-average call payoff (USD)' },
        { id: 'geometricAsianCall', name: 'Geometric-average call payoff (USD)' }
      ],
      compute: (bars, parameters) => pathPayoffs(bars, parameters, (closes, strike) => {
        const arithmetic = closes.reduce((sum, close) => sum + close, 0) / closes.length;
        const logMean = closes.reduce((sum, close) => sum + Math.log(close), 0) / closes.length;
        return {
          arithmeticAsianCall: Math.max(arithmetic - strike, 0),
          geometricAsianCall: Math.max(Math.exp(logMean) - strike, 0)
        };
      })
    }],
    ['LookbackCallPayoffs', {
      id: 'LookbackCallPayoffs', parameters: pathPayoffParameters, naturalPane: 'separate',
      outputs: [
        { id: 'fixedLookbackCall', name: 'Fixed-strike call payoff (USD)' },
        { id: 'floatingLookbackCall', name: 'Floating-strike call payoff (USD)' }
      ],
      compute: (bars, parameters) => pathPayoffs(bars, parameters, (closes, strike) => ({
        fixedLookbackCall: Math.max(Math.max(...closes) - strike, 0),
        floatingLookbackCall: closes.at(-1) - Math.min(...closes)
      }))
    }],
    ['PivotPoints', historicalPivots('PivotPoints', ['pp', 'r1', 's1', 'r2', 's2', 'r3', 's3'], ({ high, low, close }) => {
      const pivot = (high + low + close) / 3;
      return { ...floorPivotLevels(pivot, high, low), r3: high + 2 * (pivot - low), s3: low - 2 * (high - pivot) };
    })],
    ['FibonacciPivotPoints', historicalPivots('FibonacciPivotPoints', ['pp', 'r1', 's1', 'r2', 's2', 'r3', 's3'], ({ high, low, close }) => {
      const pivot = (high + low + close) / 3;
      return { pp: pivot, ...pivotBands(pivot, high - low, [0.382, 0.618, 1]) };
    })],
    ['WoodiePivotPoints', historicalPivots('WoodiePivotPoints', ['pp', 'r1', 's1', 'r2', 's2'], ({ high, low }, current) =>
      floorPivotLevels((high + low + 2 * current.open) / 4, high, low))],
    ['CamarillaPivotPoints', historicalPivots('CamarillaPivotPoints', ['r1', 's1', 'r2', 's2', 'r3', 's3', 'r4', 's4'], ({ high, low, close }) =>
      pivotBands(close, 1.1 * (high - low), [1 / 12, 1 / 6, 1 / 4, 1 / 2]))],
    ['DeMarkPivotPoints', historicalPivots('DeMarkPivotPoints', ['pp', 'r1', 's1'], ({ high, low, open, close }) => {
      const x = high + low + close + (close < open ? low : close > open ? high : close);
      return { pp: x / 4, r1: x / 2 - low, s1: x / 2 - high };
    })]
  ]);

  window.AlgopediaIndicatorCalculations = {
    definition: id => examples.get(id) ?? library?.getIndicatorDefinition(id),
    points: (definition, bars, parameters, benchmarkBars = []) => definition.compute
      ? definition.compute(bars, parameters, benchmarkBars).map(point => ({ outputId: 'line', ...point }))
      : catalogPoints(definition, bars, parameters)
  };
})();
