# Premium Drill

A mobile-friendly mental-math game for pricing options. Pick an underlying and difficulty, estimate a premium in USD per share, and get a worked explanation.

Choose **Random S&P 500** or **Random Nasdaq-100** to give each ticker in that pool an equal chance on each draw. The bundled snapshots come from [SPY equity holdings as of November 25, 2026](https://www.ssga.com/us/en/intermediary/etfs/state-street-spdr-sp-500-etf-trust-spy) and [Nasdaq's constituent list retrieved November 29, 2026](https://www.nasdaq.com/articles/global-indexes/nasdaq-100-index). The lists are bundled with the app and do not refresh automatically.

Run locally with Python 3. The launcher sets up `.venv` and installs yfinance on the first run.

```sh
./run.sh
```

Open http://127.0.0.1:8080. Set `HOST` or `PORT` to override the defaults. For Vercel, import the repository at its root. Vercel serves the frontend from `dist/` and runs `api/quote.py` as a Python function. No API key is required.

Every underlying uses the latest available unadjusted one-minute close reported by Yahoo Finance through yfinance, including extended hours when available. The puzzle displays the bar time in Eastern Time and offers a retry when the price is unavailable.

Strike, call/put, annualized IV and expiry are generated for practice using the conventions from Option Ladder, including ACT/365 calendar time. All puzzles use European Black–Scholes with zero rates and dividends so players can isolate the effect of moneyness, IV and time. The reference answer is rounded to cents before applying the wider of ±20% and ±10¢. Visible band endpoints are rounded inward to valid cent amounts. Session statistics count submitted guesses and reset on reload.
