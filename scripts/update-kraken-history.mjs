import { mkdir, rename, rm, writeFile } from 'node:fs/promises';

const source = 'https://api.kraken.com/0/public/OHLC?pair=XBTUSD&interval=1440';
const destination = new URL('../assets/data/market/kraken/btc-usd/1d.json', import.meta.url);
const response = await fetch(source, { signal: AbortSignal.timeout(20000) });
if (!response.ok) throw new Error('Kraken returned HTTP ' + response.status);

const { error, result } = await response.json();
if (error?.length || !Array.isArray(result?.XXBTZUSD)) {
  throw new Error('Kraken did not return BTC/USD candles: ' + (error ?? []).join(', '));
}

// The last item from Kraken is the active candle.
const bars = result.XXBTZUSD.slice(0, -1).map(([time, open, high, low, close, , volume]) => ({
  time, open: Number(open), high: Number(high), low: Number(low), close: Number(close), volume: Number(volume)
}));
const valid = bars.length > 0 && bars.every((bar, index) =>
  Number.isSafeInteger(bar.time) && bar.time > (bars[index - 1]?.time ?? 0) &&
  [bar.open, bar.high, bar.low, bar.close, bar.volume].every(Number.isFinite) &&
  bar.low > 0 && bar.low <= Math.min(bar.open, bar.close) &&
  bar.high >= Math.max(bar.open, bar.close) && bar.volume >= 0
);
if (!valid) throw new Error('Kraken returned invalid candle data');

const metadata = { venue: 'Kraken', symbol: 'BTC/USD', interval: '1d', timezone: 'UTC', source };
const snapshot = JSON.stringify(metadata, null, 2).slice(0, -2) +
  ',\n  "bars": [\n' + bars.map(bar => '    ' + JSON.stringify(bar)).join(',\n') + '\n  ]\n}\n';

await mkdir(new URL('.', destination), { recursive: true });
const temporary = new URL('1d.' + process.pid + '.json.tmp', destination);
try {
  await writeFile(temporary, snapshot, { flag: 'wx' });
  await rename(temporary, destination);
} finally {
  await rm(temporary, { force: true });
}
console.log('Saved ' + bars.length + ' closed daily BTC/USD candles');
