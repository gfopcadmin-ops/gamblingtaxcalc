/* Daily fantasy sports tax calculator — federal estimate.
   IRS Chief Counsel Advice 202042015 treats a DFS entry fee as a wagering transaction under 165(d),
   so entry fees are wagering losses: deductible up to wagering gains, and capped at 90% for 2026. */
(function () {
  'use strict';

  function money(n) {
    var neg = n < 0, v = Math.abs(Math.round(n));
    return (neg ? '-$' : '$') + v.toLocaleString('en-US');
  }
  function num(id) { var el = document.getElementById(id); return el ? Math.max(0, parseFloat(el.value) || 0) : 0; }
  function val(id) { var el = document.getElementById(id); return el ? el.value : ''; }

  function compute() {
    var P = num('dfs-prizes');
    var F = num('dfs-fees');
    var rate = (parseFloat(val('dfs-bracket')) || 22) / 100;
    var itemize = val('dfs-itemize') === 'yes';

    var ded2026 = itemize ? Math.min(0.90 * F, P) : 0;
    var net2026 = Math.max(0, P - ded2026);
    var tax2026 = net2026 * rate;

    var dedOld = itemize ? Math.min(F, P) : 0;
    var netOld = Math.max(0, P - dedOld);
    var taxOld = netOld * rate;

    return { P: P, F: F, rate: rate, itemize: itemize,
             ded2026: ded2026, net2026: net2026, tax2026: tax2026,
             dedOld: dedOld, netOld: netOld, taxOld: taxOld,
             extra: tax2026 - taxOld };
  }

  function render(r) {
    var out = document.getElementById('dfs-out');
    if (!out) return;

    if (r.P === 0 && r.F === 0) {
      out.innerHTML = '<div class="callout"><strong>Enter your numbers.</strong> Put in the total prizes you won and the total entry fees you paid for the year.</div>';
      return;
    }

    var verdict;
    if (!r.itemize) {
      verdict = '<div class="callout warn"><strong>Standard deduction — the entry fees give you $0.</strong> ' +
        'Even though the IRS treats DFS entry fees as wagering losses, they are an itemized deduction. ' +
        'On the standard deduction you owe tax on the full ' + money(r.P) + ' of prizes.</div>';
    } else if (r.P > 0 && r.P <= r.F) {
      verdict = '<div class="callout warn"><strong>You lost money on DFS and still owe tax.</strong> ' +
        'You won ' + money(r.P) + ' and paid ' + money(r.F) + ' in entry fees, so you are down ' + money(r.F - r.P) +
        '. Only 90% of the fees count in 2026, so ' + money(r.net2026) + ' stays taxable — about ' + money(r.tax2026) + '.</div>';
    } else if (r.extra > 0.5) {
      verdict = '<div class="callout warn"><strong>The 2026 cap costs you about ' + money(r.extra) + '.</strong> ' +
        'Under the old rule your whole fee total offset your prizes. Now only 90% of it does.</div>';
    } else {
      verdict = '<div class="callout tip"><strong>Your fees fully cover your prizes.</strong> ' +
        'The 90% cap does not bite here because your fees are well under your prizes.</div>';
    }

    out.innerHTML =
      verdict +
      '<table class="gt-table"><thead><tr><th>Line</th><th>2026 rule</th><th>Old rule</th></tr></thead><tbody>' +
      '<tr><td>Prizes won</td><td>' + money(r.P) + '</td><td>' + money(r.P) + '</td></tr>' +
      '<tr><td>Entry fees paid</td><td>' + money(r.F) + '</td><td>' + money(r.F) + '</td></tr>' +
      '<tr><td>Deductible fees</td><td>' + money(r.ded2026) + '</td><td>' + money(r.dedOld) + '</td></tr>' +
      '<tr><td>Taxable amount</td><td><strong>' + money(r.net2026) + '</strong></td><td>' + money(r.netOld) + '</td></tr>' +
      '<tr><td>Tax at ' + Math.round(r.rate * 100) + '%</td><td><strong>' + money(r.tax2026) + '</strong></td><td>' + money(r.taxOld) + '</td></tr>' +
      '</tbody></table>' +
      '<p class="gt-note">Federal only. Assumes the IRS position in Chief Counsel Advice 202042015 that DFS entry fees are wagering transactions under &sect; 165(d).</p>';
  }

  function init() {
    var root = document.querySelector('[data-dfs-calc]');
    if (!root) return;
    ['dfs-prizes', 'dfs-fees', 'dfs-bracket', 'dfs-itemize'].forEach(function (id) {
      var el = document.getElementById(id);
      if (el) { el.addEventListener('input', function () { render(compute()); }); el.addEventListener('change', function () { render(compute()); }); }
    });
    render(compute());
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
