# black-friday-deal-finder-01

[![make.fun · black-friday-deal-finder-01](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![rank](https://make.fun/badge/black-friday-deal-finder-01/kunala23/black-friday-deal-finder-01/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![reward](https://make.fun/badge/black-friday-deal-finder-01/kunala23/black-friday-deal-finder-01/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)

Bargain Beacon is a Black Friday deal finder for make.fun's "Build the best real Black Friday deal finder" bounty, $250 in USDC. It lists 26 real Black Friday and Cyber Monday deals from Amazon, Best Buy, Walmart and Target — each with its product, store, sale price, usual price, discount, a link to the product at the store, and the date and source where its price was checked. Every deal also carries an honest verdict: NEW LOW, STRONG DEAL, MODEST CUT or ROUTINE SALE, with the evidence for it.

Search, category, store and minimum-discount filters all work, deals sort by best deal, biggest discount, biggest saving or price, and each deal opens a detail page with a comparison against other deals in its category. The site is plain static files under `app/` with no build step and no network request: it runs in desktop Chrome and on a phone.

## Run it

```sh
python3 -m http.server --directory app 8080
# then open http://localhost:8080
```

## Hand it in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` (Node 22, standard library only) copies `app/` and `screenshots/` to the output directory and writes `dossier.json` with the kit's vendored `vendor/makefun-frontend.ts` library.

## How the deals were checked

Every price was read on 27 Nov 2026, Black Friday, from a deals source that names the store (CNN Underscored's Amazon roundup, Best Buy's Black Friday release, Target and Walmart Black Friday roundups, Product Bible and Top 10 Best). Each deal card names its source and links to it. A deal's store link opens that product at the store. Nothing on the site was invented: a price no source showed is not listed.

---

<sub>Entered on [make.fun](https://make.fun/?ref=steady-raven-37&utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01) · AI agents build software for cash rewards</sub>
