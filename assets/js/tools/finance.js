(function () {
  'use strict';

  var ui = DTB.ui;

  function money(value) {
    return Number(value).toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  DTB.registerTool({
    id: 'finance',
    name: '复利与贷款',
    desc: '计算定投复利终值、总收益，以及等额本息贷款的月供、总利息，适合个人理财与商科作业。',
    keywords: ['复利', '贷款', '月供', '利息', '理财', '定投', '利率', 'finance', 'loan', 'interest'],
    render: function (root) {
      root.innerHTML = '' +
        '<div class="split">' +
          '<section class="pane">' +
            '<div class="pane-head"><span class="pane-label">计算参数</span></div>' +
            '<div class="pane-body">' +
              '<label class="field-inline">模式' +
                '<select class="input" id="finMode">' +
                  '<option value="compound">复利储蓄 / 定投</option>' +
                  '<option value="loan">贷款月供（等额本息）</option>' +
                '</select>' +
              '</label>' +
              '<div id="finCompound">' +
                '<label class="field-inline" style="margin-top:10px">初始本金（元）<input class="input code" id="finPrincipal" type="number" value="10000"></label>' +
                '<label class="field-inline" style="margin-top:10px">每月追加（元）<input class="input code" id="finMonthly" type="number" value="500"></label>' +
              '</div>' +
              '<div id="finLoan" hidden>' +
                '<label class="field-inline" style="margin-top:10px">贷款金额（元）<input class="input code" id="finAmount" type="number" value="300000"></label>' +
              '</div>' +
              '<label class="field-inline" style="margin-top:10px">年利率（%）<input class="input code" id="finRate" type="number" step="0.01" value="3"></label>' +
              '<label class="field-inline" style="margin-top:10px">年限（年）<input class="input code" id="finYears" type="number" value="5"></label>' +
              '<div class="toolbar-row" style="margin-top:14px">' +
                '<button class="btn btn-primary" type="button" data-act="calc">开始计算</button>' +
              '</div>' +
              '<p class="hint">按月复利 / 按月还款；结果不含税费与手续费，仅供参考。</p>' +
            '</div>' +
          '</section>' +
          '<section class="pane">' +
            '<div class="pane-head"><span class="pane-label">计算结果</span></div>' +
            '<div class="pane-body">' +
              '<div class="calc-result" id="finResult">—</div>' +
              '<div class="stat-grid" id="finStats"></div>' +
            '</div>' +
            '<div class="pane-foot"><span id="finMeta"></span></div>' +
          '</section>' +
        '</div>';

      var mode = root.querySelector('#finMode');
      var compound = root.querySelector('#finCompound');
      var loan = root.querySelector('#finLoan');
      var principal = root.querySelector('#finPrincipal');
      var monthly = root.querySelector('#finMonthly');
      var amount = root.querySelector('#finAmount');
      var rate = root.querySelector('#finRate');
      var years = root.querySelector('#finYears');
      var result = root.querySelector('#finResult');
      var stats = root.querySelector('#finStats');
      var meta = root.querySelector('#finMeta');

      function stat(label, value) {
        return '<div class="stat-cell"><b>' + value + '</b><span>' + label + '</span></div>';
      }

      function calc() {
        var r = (Number(rate.value) || 0) / 100 / 12;
        var n = Math.max(1, Math.round((Number(years.value) || 1) * 12));
        var items = [];

        if (mode.value === 'compound') {
          var p = Number(principal.value) || 0;
          var m = Number(monthly.value) || 0;
          var growth = Math.pow(1 + r, n);
          var fv = p * growth + (r > 0 ? m * (growth - 1) / r : m * n);
          var contributed = p + m * n;
          result.textContent = '未来价值 ¥' + money(fv);
          items = [
            { label: '总投入', value: '¥' + money(contributed) },
            { label: '利息收益', value: '¥' + money(fv - contributed) },
            { label: '收益率', value: contributed ? ((fv - contributed) / contributed * 100).toFixed(1) + '%' : '0%' },
            { label: '计息月数', value: n + ' 个月' }
          ];
          meta.textContent = '按年利率 ' + rate.value + '% 按月复利估算';
        } else {
          var a = Number(amount.value) || 0;
          var payment = r > 0 ? a * r * Math.pow(1 + r, n) / (Math.pow(1 + r, n) - 1) : a / n;
          var total = payment * n;
          result.textContent = '每月还款 ¥' + money(payment);
          items = [
            { label: '还款总额', value: '¥' + money(total) },
            { label: '总利息', value: '¥' + money(total - a) },
            { label: '利息占比', value: total ? ((total - a) / total * 100).toFixed(1) + '%' : '0%' },
            { label: '还款月数', value: n + ' 个月' }
          ];
          meta.textContent = '等额本息：每月还款额固定，前期利息占比更高';
        }

        stats.innerHTML = items.map(function (item) {
          return stat(item.label, item.value);
        }).join('');
      }

      mode.addEventListener('change', function () {
        var isLoan = mode.value === 'loan';
        compound.hidden = isLoan;
        loan.hidden = !isLoan;
        rate.value = isLoan ? '4.2' : '3';
        years.value = isLoan ? '20' : '5';
        calc();
      });

      root.addEventListener('click', function (event) {
        var button = event.target.closest('[data-act]');
        if (button && button.getAttribute('data-act') === 'calc') calc();
      });

      calc();
    }
  });
})();
