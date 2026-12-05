/* Gambling Loss Deduction Calculator — 2026 rules
   Federal: gambling loss deduction = lesser of (90% of losses) or (winnings). Pre-2026 it was 100%.
   Losses are an itemized deduction (Schedule A). No itemizing = no benefit. */
(function () {
  'use strict';

  function money(n) {
    var neg = n < 0;
    var v = Math.abs(Math.round(n));
    return (neg ? '-$' : '$') + v.toLocaleString('en-US');
  }
  function pct(n) { return (Math.round(n * 1000) / 10) + '%'; }

  // 2026 approximate standard deduction amounts (federal)
  var STD = { single: 15000, mfj: 30000, hoh: 22500 };

  function compute(s) {
    var W = Math.max(0, s.winnings);
    var L = Math.max(0, s.losses);
    var rate = s.rate / 100;
    var itemize = s.itemize === 'yes';

    // 2026 rule: deductible = min(90% of losses, winnings)
    var ded2026 = itemize ? Math.min(0.90 * L, W) : 0;
    var net2026 = W - ded2026;
    var tax2026 = net2026 * rate;

    // Pre-2026 rule (100%): deductible = min(losses, winnings)
    var dedOld = itemize ? Math.min(L, W) : 0;
    var netOld = W - dedOld;
    var taxOld = netOld * rate;

    var extraTax = tax2026 - taxOld;          // what the 90% rule costs you
    var haircut = itemize ? Math.max(0, L - ded2026) : L; // losses you cannot deduct

    return {
      W: W, L: L, rate: rate, itemize: itemize,
      ded2026: ded2026, net2026: net2026, tax2026: tax2026,
      dedOld: dedOld, netOld: netOld, taxOld: taxOld,
      extraTax: extraTax, haircut: haircut,
      std: STD[s.status] || STD.single
    };
  }

  function verdict(r) {
    if (r.W === 0 && r.L === 0) {
      return { tone: 'muted', head: 'Enter your winnings and losses',
        body: 'Put in your total gambling winnings and your documented losses for the year.' };
    }
    if (!r.itemize) {
      return { tone: 'warn', head: 'You take the standard deduction — losses give you $0',
        body: 'Gambling losses are an itemized deduction (Schedule A). On the standard deduction you cannot deduct them at all, so you owe tax on the full ' + money(r.W) + ' of winnings. Itemize only if your total itemized deductions beat the standard deduction (about ' + money(r.std) + ' for your filing status).' };
    }
    if (r.extraTax <= 0.5) {
      return { tone: 'ok', head: 'The 90% rule costs you nothing here',
        body: 'Your losses are well below your winnings, so the 90% cap does not bite. Your deduction is capped at your winnings, which is the same as before.' };
    }
    if (r.net2026 > 0 && r.W <= r.L) {
      return { tone: 'warn', head: 'You lost money overall and still owe tax',
        body: 'You won ' + money(r.W) + ' and lost ' + money(r.L) + ', so you are down ' + money(r.L - r.W) + '. Under the old 100% rule you would have owed nothing. Under the 2026 rule only 90% of losses count, so ' + money(r.net2026) + ' is still taxable and you owe about ' + money(r.tax2026) + '. This is the trap most people miss.' };
    }
    return { tone: 'warn', head: 'The 2026 rule costs you ' + money(r.extraTax),
      body: 'Your deductible losses are capped at 90%, so ' + money(r.haircut) + ' of your losses give you no tax benefit. You owe about ' + money(r.tax2026) + ' instead of the ' + money(r.taxOld) + ' you would have owed under the old rule.' };
  }

  function render(root) {
    var q = function (id) { return root.querySelector('#' + id); };
    var W = q('gt-winnings'), L = q('gt-losses'), st = q('gt-status'),
        br = q('gt-bracket'), it = q('gt-itemize'), out = q('gt-out');
    var touched = false; // only write the hash after the user actually edits a field

    function run() {
      var s = {
        winnings: parseFloat(W.value) || 0,
        losses: parseFloat(L.value) || 0,
        status: st.value,
        rate: parseFloat(br.value) || 22,
        itemize: it.value
      };
      var r = compute(s);
      var v = verdict(r);
      var toneColor = { warn: '#f97316', ok: '#22c55e', muted: '#64748b' }[v.tone];

      var rows = '';
      if (r.itemize) {
        rows += '<tr><td>Deductible losses (2026: 90% cap)</td><td class="num">' + money(r.ded2026) + '</td></tr>';
        rows += '<tr><td>Losses you cannot deduct</td><td class="num">' + money(r.haircut) + '</td></tr>';
      } else {
        rows += '<tr><td>Deductible losses</td><td class="num">$0 (standard deduction)</td></tr>';
      }
      rows += '<tr><td>Taxable gambling income</td><td class="num">' + money(r.net2026) + '</td></tr>';
      rows += '<tr class="strong"><td>Federal tax at ' + pct(r.rate) + '</td><td class="num">' + money(r.tax2026) + '</td></tr>';
      rows += '<tr><td>What the old 100% rule would have cost</td><td class="num">' + money(r.taxOld) + '</td></tr>';
      rows += '<tr class="strong"><td>Extra cost of the 2026 rule</td><td class="num">' + money(r.extraTax) + '</td></tr>';

      out.innerHTML =
        '<div class="gt-verdict" style="border-left-color:' + toneColor + '">' +
          '<div class="gt-vhead">' + v.head + '</div>' +
          '<p>' + v.body + '</p>' +
        '</div>' +
        '<table class="gt-table"><tbody>' + rows + '</tbody></table>' +
        '<p class="gt-note">Federal only, at your marginal bracket. State rules differ — several states do not let you deduct gambling losses at all. This is an estimate, not tax advice.</p>';

      if (touched) {
        try {
          history.replaceState(null, '', '#w=' + s.winnings + '&l=' + s.losses +
            '&s=' + s.status + '&r=' + s.rate + '&i=' + s.itemize);
        } catch (e) {}
      }
    }

    function readHash() {
      var h = location.hash.replace(/^#/, '');
      if (!h) return;
      var p = new URLSearchParams(h);
      if (p.has('w')) W.value = p.get('w');
      if (p.has('l')) L.value = p.get('l');
      if (p.has('s')) st.value = p.get('s');
      if (p.has('r')) br.value = p.get('r');
      if (p.has('i')) it.value = p.get('i');
    }

    readHash();
    [W, L, st, br, it].forEach(function (el) {
      el.addEventListener('input', function () { touched = true; run(); });
      el.addEventListener('change', function () { touched = true; run(); });
    });
    run();
  }

  document.addEventListener('DOMContentLoaded', function () {
    document.querySelectorAll('[data-gambling-calc]').forEach(render);
  });
})();
