# gamblingtaxcalc

Free US gambling tax calculator and state-by-state guides, live at
<https://gamblingtaxcalc.com/>

## What it does

- **Calculator** — models the 2026 federal rule that caps the gambling loss
  deduction at the lesser of 90% of losses or total winnings, and shows the
  old-rule vs new-rule difference side by side.
- **2026 rules** — what changed under OBBBA, including the information-reporting
  threshold that rose from $600 to $2,000 for payments made in 2026.
- **State guides** — all 50 states. Nine have no income tax; the rest tax
  winnings but differ sharply on whether losses are deductible.
- **Sweepstakes casinos** — why payouts land on Form 1099-MISC box 3 as prize
  income instead of a W-2G, and what that does to the deduction question.
- **Daily fantasy sports** — the IRS position that entry fees are wagering
  transactions under section 165(d), plus the $2,000 net-earnings 1099 test.
- **Sports betting** — the 2026 W-2G instructions give sports wagering its own
  section; the 300-times-the-wager test, state withholding (including Iowa's
  new 3.8% rule), and why a 51% headline is the sportsbook's tax, not yours.
- **Professional gamblers** — Schedule C vs Schedule 1 plus Schedule A, the
  *Groetzinger* test, and why the 90% cap now reaches Schedule C too.
- **W-2G / how to report / itemize vs standard** — the supporting paperwork.

## Why the 90% cap matters

Win $10,000 and lose $10,000 in the same year and you still owe federal tax.
Under the pre-2026 rule the deduction was 100% of losses, so the same year
produced $0 of taxable gambling income. Under the 2026 rule the deduction is
$9,000, leaving $1,000 taxable.

## The $2,000 threshold

For payments made in calendar year 2026 the minimum information-reporting and
backup-withholding threshold rose from $600 to $2,000, and it is indexed for
inflation from 2027. Most guides online still quote $600. See
[the threshold change page](https://gamblingtaxcalc.com/w2g-threshold-2026.html).

## State coverage

State loss-deduction rules are the messy part. Where we could confirm the rule
from an official source we state it and link the source. Where we could not,
the page says so instead of guessing. See
[which states allow a gambling loss deduction](https://gamblingtaxcalc.com/which-states-allow-gambling-loss-deduction.html).

North Carolina is the most recent change: Session Law 2026-41 added a gambling
loss itemized deduction, retroactive to tax years beginning on or after
January 1, 2025. See
[the NC deduction page](https://gamblingtaxcalc.com/north-carolina-gambling-loss-deduction.html).

## Embed it

The main calculator can be embedded in an iframe:

```html
<iframe src="https://gamblingtaxcalc.com/calculator.html"
        width="100%" height="700" frameborder="0"></iframe>
```

The sweepstakes calculator has its own embed:

```html
<iframe src="https://gamblingtaxcalc.com/sweepstakes-embed.html"
        width="100%" height="760" frameborder="0"></iframe>
```

Both run entirely in the visitor's browser — nothing is sent to us, nothing is
stored. Results are also shareable by URL hash, e.g.
`https://gamblingtaxcalc.com/#w=10000&l=10000&s=single&r=22&i=yes`

## Structure

Static HTML, one stylesheet, three calculator scripts. No build step, no
dependencies.

```
index.html                  calculator + homepage
gambling-tax-2026.html      the 2026 federal rules
w2g-threshold-2026.html     the $600 to $2,000 reporting change
gambling-tax-by-state.html  state index
which-states-allow-gambling-loss-deduction.html
<state>.html                50 state guides

sweepstakes-casino-taxes.html           rules + the wager / no-wager split
sweepstakes-casino-tax-calculator.html  calculator, both treatments
sweepstakes-casino-records.html         getting your records
sweepstakes-embed.html                  embeddable sweepstakes calculator

fantasy-sports-taxes.html               DFS rules + calculator
dfs-tax-forms-and-records.html          1099-MISC, $2,000 net test, forms

sports-betting-taxes.html                     federal rules + the 300x test
sports-betting-withholding-by-state.html      Iowa SF 605, NJ, MD, Ohio
sports-betting-operator-tax-vs-player-tax.html

professional-gambler-taxes.html               Schedule C, Groetzinger, 90% cap
north-carolina-gambling-loss-deduction.html   Session Law 2026-41

calculator.html             embeddable calculator
css/style.css
js/calculator.js
js/sweepstakes-calc.js
js/dfs-calc.js
```

## Sourcing policy

Every rule on this site is either linked to an official source (IRS, state
revenue departments, operator help centers) or explicitly marked as
unconfirmed. Where the IRS and an operator help page disagree, the page says so
rather than picking a side silently.

## Disclaimer

General information, not tax advice. Tax rules change — confirm the current
year with the IRS and your state's revenue department before filing.
