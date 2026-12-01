import { mkdir, rename, rm, writeFile } from 'node:fs/promises';

const intervals = new Map([['1d', 1440], ['4h', 240]]);
const markets = new Map([
  ['btc-usd', { request: 'XBTUSD', result: 'XXBTZUSD', symbol: 'BTC/USD' }],
  ['eth-usd', { request: 'ETHUSD', result: 'XETHZUSD', symbol: 'ETH/USD' }]
]);
const interval = process.argv[2] ?? '1d';
const minutes = intervals.get(interval);
if (!minutes) throw new Error('Choose a candle interval of 1d or 4h.');
const marketId = process.argv[3] ?? 'btc-usd';
const market = markets.get(marketId);
if (!market) throw new Error('Choose a market of btc-usd or eth-usd.');

const source = 'https://api.kraken.com/0/public/OHLC?pair=' + market.request + '&interval=' + minutes;
const destination = new URL('../assets/data/market/kraken/' + marketId + '/' + interval + '.json', import.meta.url);
const response = await fetch(source, { signal: AbortSignal.timeout(20000) });
if (!response.ok) throw new Error('Kraken returned HTTP ' + response.status);

const { error, result } = await response.json();
const candles = result?.[market.result];
if (error?.length || !Array.isArray(candles)) {
  throw new Error('Kraken did not return ' + market.symbol + ' candles: ' + (error ?? []).join(', '));
}

// The last item from Kraken is the active candle.
const bars = candles.slice(0, -1).map(([time, open, high, low, close, , volume]) => ({
  time, open: Number(open), high: Number(high), low: Number(low), close: Number(close), volume: Number(volume)
}));
const valid = bars.length > 0 && bars.every((bar, index) =>
  Number.isSafeInteger(bar.time) && bar.time % (minutes * 60) === 0 && bar.time > (bars[index - 1]?.time ?? 0) &&
  [bar.open, bar.high, bar.low, bar.close, bar.volume].every(Number.isFinite) &&
  bar.low > 0 && bar.low <= Math.min(bar.open, bar.close) &&
  bar.high >= Math.max(bar.open, bar.close) && bar.volume >= 0
);
if (!valid) throw new Error('Kraken returned invalid candle data');

const metadata = { venue: 'Kraken', symbol: market.symbol, interval, timezone: 'UTC', source };
const snapshot = JSON.stringify(metadata, null, 2).slice(0, -2) +
  ',\n  "bars": [\n' + bars.map(bar => '    ' + JSON.stringify(bar)).join(',\n') + '\n  ]\n}\n';

await mkdir(new URL('.', destination), { recursive: true });
const temporary = new URL(interval + '.' + process.pid + '.json.tmp', destination);
try {
  await writeFile(temporary, snapshot, { flag: 'wx' });
  await rename(temporary, destination);
} finally {
  await rm(temporary, { force: true });
}
console.log('Saved ' + bars.length + ' closed ' + interval + ' ' + market.symbol + ' candles');
