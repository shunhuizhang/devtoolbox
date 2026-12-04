(function () {
  'use strict';

  var ui = DTB.ui;

  var ITEMS = [
    { id: 'glucose', name: '血糖（葡萄糖）', a: 'mg/dL', b: 'mmol/L', factor: 0.0555 },
    { id: 'cholesterol', name: '总胆固醇', a: 'mg/dL', b: 'mmol/L', factor: 0.02586 },
    { id: 'triglyceride', name: '甘油三酯', a: 'mg/dL', b: 'mmol/L', factor: 0.01129 },
    { id: 'creatinine', name: '肌酐', a: 'mg/dL', b: 'µmol/L', factor: 88.4 },
    { id: 'uric', name: '尿酸', a: 'mg/dL', b: 'µmol/L', factor: 59.48 },
    { id: 'bilirubin', name: '总胆红素', a: 'mg/dL', b: 'µmol/L', factor: 17.1 },
    { id: 'hemoglobin', name: '血红蛋白', a: 'g/dL', b: 'g/L', factor: 10 }
  ];

  function round(value) {
    return String(parseFloat(value.toPrecision(6)));
  }

  DTB.registerTool({
    id: 'medical',
    name: '医学单位换算',
    desc: '血糖、血脂、肌酐、尿酸、胆红素与血红蛋白的常用单位互转，适合医学、护理与检验专业。',
    keywords: ['医学', '检验', '血糖', '血脂', '肌酐', '尿酸', '胆红素', '血红蛋白', '单位', 'medical', 'lab'],
    render: function (root) {
      root.innerHTML = '' +
        '<div class="split">' +
          '<section class="pane">' +
            '<div class="pane-head"><span class="pane-label">检验项目</span></div>' +
            '<div class="pane-body">' +
              '<label class="field-inline">项目<select class="input" id="medItem">' +
                ITEMS.map(function (item) {
                  return '<option value="' + item.id + '">' + item.name + '</option>';
                }).join('') +
              '</select></label>' +
              '<label class="field-inline" style="margin-top:10px">数值<input class="input code" id="medValue" type="number" step="any" value="100"></label>' +
              '<label class="field-inline" style="margin-top:10px">方向<select class="input" id="medDir">' +
                '<option value="ab">mg/dL 类单位 → 国际单位</option>' +
                '<option value="ba">国际单位 → mg/dL 类单位</option>' +
              '</select></label>' +
              '<div class="toolbar-row" style="margin-top:14px">' +
                '<button class="btn" type="button" data-act="swap">' + ui.icon('swap') + '切换方向</button>' +
              '</div>' +
              '<p class="hint">换算系数来自常用临床检验换算表，仅供学习与核对，不用于诊断。</p>' +
            '</div>' +
          '</section>' +
          '<section class="pane">' +
            '<div class="pane-head"><span class="pane-label">换算结果</span>' +
              '<div class="pane-actions"><button class="btn btn-ghost btn-sm" type="button" data-act="copy">复制</button></div>' +
            '</div>' +
            '<div class="pane-body">' +
              '<div class="calc-result" id="medResult">—</div>' +
              '<div class="calc-list" id="medList"></div>' +
            '</div>' +
            '<div class="pane-foot"><span id="medMeta"></span></div>' +
          '</section>' +
        '</div>';

      var itemSelect = root.querySelector('#medItem');
      var value = root.querySelector('#medValue');
      var dir = root.querySelector('#medDir');
      var result = root.querySelector('#medResult');
      var list = root.querySelector('#medList');
      var meta = root.querySelector('#medMeta');

      function currentItem() {
        return ITEMS.filter(function (item) {
          return item.id === itemSelect.value;
        })[0];
      }

      function render() {
        var item = currentItem();
        var input = Number(value.value);
        var fromUnit = dir.value === 'ab' ? item.a : item.b;
        var toUnit = dir.value === 'ab' ? item.b : item.a;

        if (!isFinite(input) || value.value === '') {
          result.textContent = '请输入数值';
          list.innerHTML = '';
          meta.textContent = '';
          return;
        }

        var output = dir.value === 'ab' ? input * item.factor : input / item.factor;

        result.textContent = round(input) + ' ' + fromUnit + ' = ' + round(output) + ' ' + toUnit;
        list.innerHTML = '<div class="calc-row"><span>项目</span><b>' + item.name + '</b></div>' +
          '<div class="calc-row"><span>换算系数</span><b>' + item.factor + '</b></div>' +
          '<div class="calc-row"><span>原始单位</span><b>' + fromUnit + '</b></div>' +
          '<div class="calc-row"><span>目标单位</span><b>' + toUnit + '</b></div>';
        meta.textContent = '结果为数值换算，参考区间请以检验报告与临床指南为准。';
      }

      itemSelect.addEventListener('change', function () {
        value.value = itemSelect.value === 'hemoglobin' ? '14' : itemSelect.value === 'creatinine' ? '1' : itemSelect.value === 'uric' ? '6' : '100';
        render();
      });
      value.addEventListener('input', render);
      dir.addEventListener('change', render);

      root.addEventListener('click', function (event) {
        var button = event.target.closest('[data-act]');
        if (!button) return;
        var action = button.getAttribute('data-act');
        if (action === 'swap') {
          dir.value = dir.value === 'ab' ? 'ba' : 'ab';
          render();
        } else if (action === 'copy') {
          ui.copy(result.textContent);
        }
      });

      render();
    }
  });
})();
