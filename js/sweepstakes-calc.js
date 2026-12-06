/* Sweepstakes / social casino tax calculator — federal estimate.
   Two treatments: "no wager" (1099-MISC box 3, other income) and "wager" (W-2G, gambling income).
   The deduction question for the no-wager case is unsettled, so the default is the conservative $0. */
(function () {
  'use strict';

  function money(n) {
    var neg = n < 0, v = Math.abs(Math.round(n));
    return (neg ? '-$' : '$') + v.toLocaleString('en-US');
  }
  function num(id) { var el = document.getElementById(id); return el ? Math.max(0, parseFloat(el.value) || 0) : 0; }
  function val(id) { var el = document.getElementById(id); return el ? el.value : ''; }

  var THRESHOLD_1099 = 2000; // 1099-MISC box 3 threshold, tax years beginning after 2025

  function compute() {
    var W = num('sw-redeemed');
    var L = num('sw-spent');
    var rate = (parseFloat(val('sw-bracket')) || 22) / 100;
    var itemize = val('sw-itemize') === 'yes';
    var treatment = val('sw-treatment');

    var ded = 0, basis = '';
    if (treatment === 'wager') {
      ded = itemize ? Math.min(0.90 * L, W) : 0;
      basis = 'wager';
    } else {
      ded = 0;
      basis = 'nowager';
    }
    var taxable = Math.max(0, W - ded);
    var tax = taxable * rate;
    var forms1099 = W >= THRESHOLD_1099;

    return { W: W, L: L, rate: rate, itemize: itemize, treatment: treatment,
             basis: basis, ded: ded, taxable: taxable, tax: tax, forms1099: forms1099 };
  }

  function render(r) {
    var out = document.getElementById('sw-out');
    if (!out) return;

    if (r.W === 0 && r.L === 0) {
      out.innerHTML = '<div class="callout"><strong>Enter your numbers.</strong> Put in what you redeemed for cash and what you spent on coin bundles for the year.</div>';
      return;
    }

    var verdict;
    if (r.treatment === 'nowager') {
      verdict = '<div class="callout warn"><strong>Treated as prize income, not gambling income.</strong> ' +
        'If the operator reported this on Form 1099-MISC box 3 as "other income" because no wager was involved, the safest reading is that your ' +
        money(r.L) + ' of spending is <em>not</em> deductible under &sect; 165(d), which only covers wagering transactions. ' +
        'You would owe tax on the full ' + money(r.W) + '. This point is genuinely unsettled — some tax preparers deduct it anyway. Ask a professional before you decide.</div>';
    } else if (!r.itemize) {
      verdict = '<div class="callout warn"><strong>You take the standard deduction, so the losses give you $0.</strong> ' +
        'Gambling losses are an itemized deduction. On the standard deduction you owe tax on the full ' + money(r.W) + '.</div>';
    } else if (r.W > 0 && r.W <= r.L) {
      verdict = '<div class="callout warn"><strong>You came out behind and still owe tax.</strong> ' +
        'You redeemed ' + money(r.W) + ' and spent ' + money(r.L) + ', but only 90% of the spending counts in 2026, so ' +
        money(r.taxable) + ' stays taxable — about ' + money(r.tax) + ' at your bracket.</div>';
    } else {
      verdict = '<div class="callout tip"><strong>Treated as wagering income.</strong> ' +
        'Your deduction is the lesser of 90% of what you spent or what you redeemed, so ' + money(r.ded) + ' comes off and ' +
        money(r.taxable) + ' is taxable.</div>';
    }

    var formNote = r.forms1099
      ? 'At ' + money(r.W) + ' you are over the $2,000 reporting threshold, so expect a Form 1099-MISC (or W-2G if a wager was involved).'
      : 'At ' + money(r.W) + ' you are under the $2,000 reporting threshold, so you probably get no form — but the income is still taxable.';

    out.innerHTML =
      verdict +
      '<table class="gt-table"><thead><tr><th>Line</th><th>Amount</th></tr></thead><tbody>' +
      '<tr><td>Redeemed for cash or prizes</td><td>' + money(r.W) + '</td></tr>' +
      '<tr><td>Spent on coin bundles / entries</td><td>' + money(r.L) + '</td></tr>' +
      '<tr><td>Deduction allowed</td><td>' + money(r.ded) + '</td></tr>' +
      '<tr><td>Taxable amount</td><td><strong>' + money(r.taxable) + '</strong></td></tr>' +
      '<tr><td>Estimated federal tax at ' + Math.round(r.rate * 100) + '%</td><td><strong>' + money(r.tax) + '</strong></td></tr>' +
      '</tbody></table>' +
      '<p class="gt-note">' + formNote + ' Federal only — no state tax, no self-employment tax, no estimated-tax penalty.</p>';
  }

  function init() {
    var root = document.querySelector('[data-sweeps-calc]');
    if (!root) return;
    var ids = ['sw-redeemed', 'sw-spent', 'sw-bracket', 'sw-itemize', 'sw-treatment'];
    ids.forEach(function (id) {
      var el = document.getElementById(id);
      if (el) { el.addEventListener('input', function () { render(compute()); }); el.addEventListener('change', function () { render(compute()); }); }
    });
    render(compute());
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
