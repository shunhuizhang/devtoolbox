(function () {
  'use strict';

  var ui = DTB.ui;

  var MASSES = {
    H: 1.008, He: 4.0026, Li: 6.94, Be: 9.0122, B: 10.81, C: 12.011, N: 14.007, O: 15.999,
    F: 18.998, Ne: 20.18, Na: 22.99, Mg: 24.305, Al: 26.982, Si: 28.085, P: 30.974, S: 32.06,
    Cl: 35.45, Ar: 39.948, K: 39.098, Ca: 40.078, Sc: 44.956, Ti: 47.867, V: 50.942, Cr: 51.996,
    Mn: 54.938, Fe: 55.845, Co: 58.933, Ni: 58.693, Cu: 63.546, Zn: 65.38, Ga: 69.723, Ge: 72.63,
    As: 74.922, Se: 78.971, Br: 79.904, Kr: 83.798, Rb: 85.468, Sr: 87.62, Y: 88.906, Zr: 91.224,
    Nb: 92.906, Mo: 95.95, Tc: 98, Ru: 101.07, Rh: 102.91, Pd: 106.42, Ag: 107.87, Cd: 112.41,
    In: 114.82, Sn: 118.71, Sb: 121.76, Te: 127.6, I: 126.9, Xe: 131.29, Cs: 132.91, Ba: 137.33,
    La: 138.91, Ce: 140.12, Pr: 140.91, Nd: 144.24, Pm: 145, Sm: 150.36, Eu: 151.96, Gd: 157.25,
    Tb: 158.93, Dy: 162.5, Ho: 164.93, Er: 167.26, Tm: 168.93, Yb: 173.05, Lu: 174.97, Hf: 178.49,
    Ta: 180.95, W: 183.84, Re: 186.21, Os: 190.23, Ir: 192.22, Pt: 195.08, Au: 196.97, Hg: 200.59,
    Tl: 204.38, Pb: 207.2, Bi: 208.98, Po: 209, At: 210, Rn: 222, Fr: 223, Ra: 226, Ac: 227,
    Th: 232.04, Pa: 231.04, U: 238.03
  };

  function parseSegment(text) {
    var index = 0;

    function readNumber() {
      var digits = '';
      while (/[0-9]/.test(text[index] || '')) {
        digits += text[index];
        index += 1;
      }
      return digits ? Number(digits) : 0;
    }

    function parseGroup(endChar) {
      var counts = {};
      while (index < text.length) {
        var ch = text[index];
        if (ch === endChar) {
          index += 1;
          return counts;
        }
        if (ch === '(') {
          index += 1;
          var inner = parseGroup(')');
          var factor = readNumber() || 1;
          Object.keys(inner).forEach(function (symbol) {
            counts[symbol] = (counts[symbol] || 0) + inner[symbol] * factor;
          });
          continue;
        }
        if (/[A-Z]/.test(ch)) {
          var symbol = ch;
          index += 1;
          if (/[a-z]/.test(text[index] || '')) {
            symbol += text[index];
            index += 1;
          }
          var count = readNumber() || 1;
          counts[symbol] = (counts[symbol] || 0) + count;
          continue;
        }
        index += 1;
      }
      return counts;
    }

    return parseGroup(null);
  }

  function parseFormula(formula) {
    var parts = formula.split(/[·*.]/);
    var counts = {};
    var unknown = [];

    parts.forEach(function (part) {
      part = part.trim();
      if (!part) return;
      var prefix = part.match(/^(\d+)/);
      var factor = prefix ? Number(prefix[1]) : 1;
      if (prefix) part = part.slice(prefix[0].length);

      var parsed = parseSegment(part);
      Object.keys(parsed).forEach(function (symbol) {
        if (!MASSES[symbol]) {
          if (unknown.indexOf(symbol) < 0) unknown.push(symbol);
          return;
        }
        counts[symbol] = (counts[symbol] || 0) + parsed[symbol] * factor;
      });
    });

    return { counts: counts, unknown: unknown };
  }

  DTB.registerTool({
    id: 'chem',
    name: '摩尔质量计算',
    desc: '输入化学式自动计算摩尔质量，支持括号与结晶水，并列出各元素的质量贡献，适合化学与药学基础课。',
    keywords: ['化学', '分子量', '摩尔质量', '元素', '化学式', '结晶水', 'chem', 'molar', 'mass'],
    render: function (root) {
      root.innerHTML = '' +
        '<div class="split">' +
          '<section class="pane">' +
            '<div class="pane-head"><span class="pane-label">化学式</span></div>' +
            '<div class="pane-body">' +
              '<input class="input code" id="chemInput" type="text" value="CuSO4·5H2O" spellcheck="false" aria-label="化学式">' +
              '<div class="toolbar-row" style="margin-top:14px">' +
                '<button class="btn btn-primary" type="button" data-act="calc">计算摩尔质量</button>' +
              '</div>' +
              '<p class="hint">支持括号（如 Ca(OH)2）与结晶水（用 · 或 * 分隔，如 CuSO4·5H2O）。数值取常见相对原子质量。</p>' +
              '<div class="chem-examples">' +
                ['H2O', 'CO2', 'NaCl', 'Ca(OH)2', 'C6H12O6', 'CuSO4·5H2O'].map(function (sample) {
                  return '<button class="btn btn-ghost btn-sm" type="button" data-sample="' + sample + '">' + sample + '</button>';
                }).join('') +
              '</div>' +
            '</div>' +
          '</section>' +
          '<section class="pane">' +
            '<div class="pane-head"><span class="pane-label">计算结果</span>' +
              '<div class="pane-actions"><button class="btn btn-ghost btn-sm" type="button" data-act="copy">复制</button></div>' +
            '</div>' +
            '<div class="pane-body">' +
              '<div class="calc-result" id="chemResult">—</div>' +
              '<div class="calc-list" id="chemList"></div>' +
            '</div>' +
            '<div class="pane-foot"><span id="chemMeta"></span></div>' +
          '</section>' +
        '</div>';

      var input = root.querySelector('#chemInput');
      var result = root.querySelector('#chemResult');
      var list = root.querySelector('#chemList');
      var meta = root.querySelector('#chemMeta');

      function calculate() {
        var formula = input.value.trim();
        if (!formula) {
          result.textContent = '请输入化学式';
          list.innerHTML = '';
          meta.textContent = '';
          return;
        }

        var parsed = parseFormula(formula);
        if (parsed.unknown.length) {
          result.textContent = '无法识别元素：' + parsed.unknown.join('、');
          list.innerHTML = '';
          meta.textContent = '请检查大小写，例如 Na、Cl、Ca。';
          return;
        }

        var symbols = Object.keys(parsed.counts);
        if (!symbols.length) {
          result.textContent = '化学式格式不正确';
          list.innerHTML = '';
          meta.textContent = '';
          return;
        }

        var total = 0;
        symbols.forEach(function (symbol) {
          total += MASSES[symbol] * parsed.counts[symbol];
        });

        result.textContent = formula + ' = ' + total.toFixed(3) + ' g/mol';
        list.innerHTML = symbols.map(function (symbol) {
          var count = parsed.counts[symbol];
          var mass = MASSES[symbol] * count;
          var percent = total ? (mass / total * 100).toFixed(2) : '0';
          return '<div class="calc-row"><span>' + symbol + ' × ' + count + '</span><b>' + mass.toFixed(3) + ' g/mol · ' + percent + '%</b></div>';
        }).join('');
        meta.textContent = symbols.length + ' 种元素 · 总摩尔质量 ' + total.toFixed(3) + ' g/mol';
      }

      input.addEventListener('input', calculate);
      input.addEventListener('keydown', function (event) {
        if (event.key === 'Enter') calculate();
      });

      root.addEventListener('click', function (event) {
        var sample = event.target.closest('[data-sample]');
        if (sample) {
          input.value = sample.getAttribute('data-sample');
          calculate();
          return;
        }
        var button = event.target.closest('[data-act]');
        if (!button) return;
        if (button.getAttribute('data-act') === 'calc') calculate();
        else if (button.getAttribute('data-act') === 'copy') ui.copy(result.textContent);
      });

      calculate();
    }
  });
})();
