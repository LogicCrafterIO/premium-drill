import { makePuzzle, grade, mentalEstimate } from './pricing.mjs';

const byId = id => document.getElementById(id);
const usd = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });
const money = amount => usd.format(amount);
const percent = value => `${Math.round(value * 100)}%`;
const form = byId('guess-form');
const input = byId('guess');
const check = byId('check');
const error = byId('error');
const hint = byId('hint');
const hintButton = byId('hint-button');
const next = byId('next');
const feedback = byId('feedback');
const underlying = byId('underlying');
const difficulty = byId('difficulty');
let puzzle;
let started;
let hits = 0;
let attempts = 0;
let streak = 0;

function showPuzzle() {
  const previous = JSON.stringify(puzzle);
  for (let attempt = 0; attempt < 8; attempt++) {
    puzzle = makePuzzle(underlying.value, difficulty.value);
    if (JSON.stringify(puzzle) !== previous) break;
  }
  byId('contract').textContent = `${puzzle.ticker} · ${puzzle.name}`;
  byId('kind').textContent = puzzle.kind;
  const fields = [['Spot', money(puzzle.spot)], ['Strike', money(puzzle.strike)], ['Expiry', `${puzzle.days} days`], ['Annual IV', percent(puzzle.iv)]];
  byId('market').innerHTML = fields.map(([label, value]) => `<div><dt>${label}</dt><dd>${value}</dd></div>`).join('');
  const timeFactor = Math.sqrt(puzzle.days / 365);
  hint.textContent = puzzle.spot === puzzle.strike
    ? `This option is at the money. Take about 40% of spot × IV × ${timeFactor.toFixed(2)}.`
    : `Start with spot × IV × ${timeFactor.toFixed(2)}. Compare the strike gap with that move, then add any intrinsic value.`;
  hint.hidden = true;
  hintButton.setAttribute('aria-expanded', 'false');
  hintButton.textContent = 'Show hint';
  feedback.hidden = true;
  error.hidden = true;
  input.removeAttribute('aria-invalid');
  input.disabled = false;
  check.disabled = false;
  input.value = '';
  next.textContent = 'Skip puzzle';
  started = performance.now();
}

function coaching(direction, guess, drill) {
  if (direction === 'within') return 'Use the same shortcut to check your mental math.';
  if (guess < drill.intrinsicValue) return 'Start with intrinsic value and add time value.';
  if (direction === 'low') return 'Check that you used the square root of the time fraction and left room for time value.';
  if (drill.distance >= 0.3) return 'Cut the time-value estimate as the strike moves away from spot.';
  return 'Use about 40% of the expected move for a single at-the-money option.';
}

form.addEventListener('submit', event => {
  event.preventDefault();
  if (check.disabled) return;
  const value = input.value.trim().replace(',', '.');
  if (!/^(?:\d+(?:\.\d{0,2})?|\.\d{1,2})$/.test(value)) {
    error.textContent = 'Enter a nonnegative premium with up to two decimal places.';
    error.hidden = false;
    input.setAttribute('aria-invalid', 'true');
    input.focus();
    return;
  }
  const guess = Number(value);
  const result = grade(puzzle, guess);
  const drill = mentalEstimate(puzzle);
  const hit = result.direction === 'within';
  attempts++;
  hits += Number(hit);
  streak = hit ? streak + 1 : 0;
  byId('hits').textContent = `${hits} / ${attempts}`;
  byId('streak').textContent = streak;
  byId('speed').textContent = `${((performance.now() - started) / 1000).toFixed(1)}s`;
  const title = hit ? 'Within range' : result.direction === 'low' ? 'Too low' : 'Too high';
  feedback.innerHTML = `<h3>${title} · ${money(result.answer)}</h3>
    <p>You guessed <strong>${money(guess)}</strong>. Accepted range ${money(result.low)}–${money(result.high)}.</p>
    <p>${coaching(result.direction, guess, drill)} Spot × IV × √(days ÷ 365) gives a ${money(drill.move)} expected move. The strike is ${drill.distance.toFixed(2)} moves from spot. Take about ${percent(drill.fraction)} of the move and add ${money(drill.intrinsicValue)} intrinsic value for a mental estimate of <strong>${money(drill.estimate)}</strong>.</p>`;
  feedback.classList.toggle('miss', !hit);
  feedback.hidden = false;
  error.hidden = true;
  input.removeAttribute('aria-invalid');
  input.disabled = true;
  check.disabled = true;
  next.textContent = 'Next puzzle';
  feedback.focus();
});

input.addEventListener('input', () => {
  error.hidden = true;
  input.removeAttribute('aria-invalid');
});
for (const select of [underlying, difficulty]) select.addEventListener('change', showPuzzle);
next.addEventListener('click', () => {
  showPuzzle();
  byId('contract').setAttribute('tabindex', '-1');
  byId('contract').focus();
});
hintButton.addEventListener('click', () => {
  hint.hidden = !hint.hidden;
  hintButton.textContent = hint.hidden ? 'Show hint' : 'Hide hint';
  hintButton.setAttribute('aria-expanded', String(!hint.hidden));
});
byId('learn-button').addEventListener('click', () => byId('learn').showModal());
showPuzzle();
