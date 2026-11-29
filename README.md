# Premium Drill

A mobile-friendly mental-math game for pricing options. Pick an underlying and difficulty, estimate a premium in USD per share, and get a worked explanation.

Run `./run.sh` from the project folder and open http://127.0.0.1:8080. Set `HOST` or `PORT` to override the defaults. For Vercel, import the repository at its root. The static output lives in `dist/` and requires no build step or environment variables.

Puzzle inputs are hypothetical and use the spot, strike, call/put, annualized IV and ACT/365 calendar-time conventions from Option Ladder. All puzzles use European Black–Scholes with zero rates and dividends so players can isolate the effect of moneyness, IV and time. The reference answer is rounded to cents before applying the wider of ±20% and ±10¢. Visible band endpoints are rounded inward to valid cent amounts. Session statistics count submitted guesses and reset on reload.
