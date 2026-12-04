(function () {
  'use strict';

  var ui = DTB.ui;

  function parseNumbers(text) {
    return text.split(/[\s,;，；、]+/).map(function (part) {
      return Number(part);
    }).filter(function (num) {
      return isFinite(num);
    });
  }

  function quantile(sorted, ratio) {
    if (!sorted.length) return 0;
    var pos = (sorted.length - 1) * ratio;
    var base = Math.floor(pos);
    var rest = pos - base;
    if (sorted[base + 1] !== undefined) {
      return sorted[base] + rest * (sorted[base + 1] - sorted[base]);
    }
    return sorted[base];
  }

  function fixed(value) {
    if (!isFinite(value)) return '—';
    return String(parseFloat(value.toPrecision(8)));
  }

  DTB.registerTool({
    id: 'statcalc',
    name: '数值统计',
    desc: '粘贴一组数据，快速得到平均值、中位数、四分位数、标准差、方差与极值，适合实验与问卷分析。',
    keywords: ['统计', '平均', '中位数', '标准差', '方差', '四分位', '极值', '实验', '问卷', 'statistics', 'mean', 'median'],
    render: function (root) {
      root.innerHTML = '' +
        '<div class="split">' +
          '<section class="pane">' +
            '<div class="pane-head"><span class="pane-label">数据输入</span>' +
              '<div class="pane-actions"><button class="btn btn-ghost btn-sm" type="button" data-act="clear">清空</button></div>' +
            '</div>' +
            '<div class="pane-body">' +
              '<textarea class="codearea" id="statInput" rows="14" spellcheck="false" placeholder="每行一个数字，或用空格、逗号分隔"></textarea>' +
              '<p class="hint">支持空格、逗号、分号、换行分隔；自动忽略非数字内容。</p>' +
            '</div>' +
            '<div class="pane-foot"><span id="statMeta"></span></div>' +
          '</section>' +
          '<section class="pane">' +
            '<div class="pane-head"><span class="pane-label">统计结果</span></div>' +
            '<div class="pane-body">' +
              '<div class="stat-grid" id="statGrid"></div>' +
            '</div>' +
          '</section>' +
        '</div>';

      var input = root.querySelector('#statInput');
      var meta = root.querySelector('#statMeta');
      var grid = root.querySelector('#statGrid');

      input.value = '78 85 92 66 88 95 73 90';

      function render() {
        var values = parseNumbers(input.value);
        meta.textContent = values.length + ' 个有效数字';

        if (!values.length) {
          grid.innerHTML = '<p class="hint" style="grid-column:1/-1">输入数据后自动计算。</p>';
          return;
        }

        var sorted = values.slice().sort(function (a, b) { return a - b; });
        var sum = values.reduce(function (acc, num) { return acc + num; }, 0);
        var mean = sum / values.length;
        var variance = values.length > 1
          ? values.reduce(function (acc, num) { return acc + (num - mean) * (num - mean); }, 0) / (values.length - 1)
          : 0;
        var std = Math.sqrt(variance);
        var median = quantile(sorted, 0.5);

        var items = [
          { label: '平均值', value: fixed(mean) },
          { label: '中位数', value: fixed(median) },
          { label: '标准差', value: fixed(std) },
          { label: '方差', value: fixed(variance) },
          { label: '最小值', value: fixed(sorted[0]) },
          { label: '最大值', value: fixed(sorted[sorted.length - 1]) },
          { label: '下四分位 Q1', value: fixed(quantile(sorted, 0.25)) },
          { label: '上四分位 Q3', value: fixed(quantile(sorted, 0.75)) },
          { label: '极差', value: fixed(sorted[sorted.length - 1] - sorted[0]) },
          { label: '数据个数', value: String(values.length) },
          { label: '总和', value: fixed(sum) },
          { label: '标准误', value: fixed(std / Math.sqrt(values.length)) }
        ];

        grid.innerHTML = items.map(function (item) {
          return '<div class="stat-cell"><b>' + ui.escape(item.value) + '</b><span>' + item.label + '</span></div>';
        }).join('');
      }

      input.addEventListener('input', render);

      root.addEventListener('click', function (event) {
        var button = event.target.closest('[data-act]');
        if (!button) return;
        if (button.getAttribute('data-act') === 'clear') {
          input.value = '';
          render();
          input.focus();
        }
      });

      render();
    }
  });
})();
