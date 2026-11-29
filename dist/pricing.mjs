import { indexPools } from './index-pools.mjs';

const profiles = {
  SPY: { name: 'S&P 500 ETF', spot: 680, step: 5, vols: [14, 18, 23] },
  QQQ: { name: 'Nasdaq-100 ETF', spot: 625, step: 5, vols: [19, 24, 31] },
  AAPL: { name: 'Apple', spot: 350, step: 5, vols: [23, 30, 38] },
  AMD: { name: 'Advanced Micro Devices', spot: 420, step: 5, vols: [35, 47, 62] },
  CORZ: { name: 'Core Scientific', spot: 12, step: 0.5, vols: [55, 75, 95] },
};

const sample = items => items[Math.floor(Math.random() * items.length)];

export function expectedMove({ spot, iv, days }) {
  return spot * iv * Math.sqrt(days / 365);
}

export function intrinsic({ spot, strike, kind }) {
  return Math.max(0, kind === 'Call' ? spot - strike : strike - spot);
}

function cdf(x) {
  const t = 1 / (1 + 0.2316419 * Math.abs(x));
  const tail = 0.3989422804014327 * Math.exp(-x * x / 2) * t *
    (0.319381530 + t * (-0.356563782 + t * (1.781477937 + t * (-1.821255978 + t * 1.330274429))));
  return x < 0 ? tail : 1 - tail;
}

export function premium(puzzle) {
  const { spot, strike, iv, days, kind } = puzzle;
  const width = iv * Math.sqrt(days / 365);
  const d1 = Math.log(spot / strike) / width + width / 2;
  const d2 = d1 - width;
  return kind === 'Call'
    ? spot * cdf(d1) - strike * cdf(d2)
    : strike * cdf(-d2) - spot * cdf(-d1);
}

export function makePuzzle(filter, difficulty) {
  const pool = indexPools[filter];
  const member = pool && sample(pool);
  const ticker = member ? member[0] : filter === 'mix' ? sample(Object.keys(profiles)) : filter;
  const profile = profiles[ticker] ?? {
    name: member[1],
    spot: sample([25, 50, 75, 100, 125, 150, 200, 250, 300]),
    step: 2.5,
    vols: [20, 30, 40, 50],
  };
  const { name, spot, step, vols } = profile;
  const puzzle = { ticker, name, spot, iv: sample(vols) / 100, days: sample([7, 14, 30, 45, 60]), kind: sample(['Call', 'Put']) };
  if (difficulty === 'atm') return { ...puzzle, strike: spot };
  const distance = expectedMove(puzzle) * sample([-1, -0.5, 0, 0.5, 1]);
  return { ...puzzle, strike: spot + Math.round(distance / step) * step };
}

export function mentalEstimate(puzzle) {
  const move = expectedMove(puzzle);
  const distance = Math.abs(puzzle.spot - puzzle.strike) / move;
  const anchors = [0.4, 0.2, 0.08, 0.03, 0.01];
  const index = Math.min(Math.floor(distance * 2), anchors.length - 2);
  const weight = Math.min(1, distance * 2 - index);
  const fraction = anchors[index] * (1 - weight) + anchors[index + 1] * weight;
  return { move, distance, fraction, intrinsicValue: intrinsic(puzzle), estimate: intrinsic(puzzle) + move * fraction };
}

export function grade(puzzle, guess) {
  const answer = Math.round(premium(puzzle) * 100) / 100;
  const cents = Math.round(answer * 100);
  const tolerance = Math.max(cents * 0.2, 10);
  const low = Math.max(0, Math.ceil(cents - tolerance)) / 100;
  const high = Math.floor(cents + tolerance) / 100;
  const direction = guess < low ? 'low' : guess > high ? 'high' : 'within';
  return { answer, low, high, direction };
}
