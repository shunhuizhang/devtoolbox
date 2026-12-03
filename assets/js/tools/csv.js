(function () {
  'use strict';

  var ui = DTB.ui;

  function parseCsv(text) {
    var rows = [];
    var row = [];
    var field = '';
    var quoted = false;
    var source = text.charAt(0) === '\ufeff' ? text.slice(1) : text;

    for (var i = 0; i < source.length; i += 1) {
      var char = source.charAt(i);

      if (quoted) {
        if (char === '"') {
          if (source.charAt(i + 1) === '"') {
            field += '"';
            i += 1;
          } else {
            quoted = false;
          }
        } else {
          field += char;
        }
      } else if (char === '"') {
        quoted = true;
      } else if (char === ',') {
        row.push(field);
        field = '';
      } else if (char === '\n') {
        row.push(field);
        rows.push(row);
        row = [];
        field = '';
      } else if (char !== '\r') {
        field += char;
      }
    }

    if (field !== '' || row.length) {
      row.push(field);
      rows.push(row);
    }

    return rows.filter(function (item) {
      return !(item.length === 1 && item[0] === '');
    });
  }

  function csvCell(value) {
    var text = value === null || value === undefined
      ? ''
      : (typeof value === 'object' ? JSON.stringify(value) : String(value));
    if (/[",\n\r]/.test(text)) {
      return '"' + text.replace(/"/g, '""') + '"';
    }
    return text;
  }

  var SAMPLE_CSV = 'name,role,age\n小辉,维护者,28\nAda,Engineer,36\nLinus,Maintainer,55';
  var SAMPLE_JSON = '[\n  { "name": "小辉", "role": "维护者", "age": 28 },\n  { "name": "Ada", "role": "Engineer", "age": 36 }\n]';

  DTB.registerTool({
    id: 'csv',
    name: 'CSV ↔ JSON',
    desc: 'CSV 与 JSON 数组互转，支持引号、逗号与换行。',
    keywords: ['csv', 'json', '表格', '转换', '导入', '导出', '数据'],
    render: function (root) {
      root.innerHTML = '' +
        '<div class="toolbar-row">' +
          '<label class="field-inline">方向' +
            '<select class="input" id="csvMode">' +
              '<option value="c2j">CSV → JSON</option>' +
              '<option value="j2c">JSON → CSV</option>' +
            '</select>' +
          '</label>' +
          '<button class="btn btn-primary" type="button" data-primary data-act="run">转换</button>' +
          '<button class="btn" type="button" data-act="sample">示例</button>' +
          '<button class="btn" type="button" data-act="clear">清空</button>' +
          '<span class="hint" id="csvStatus"></span>' +
        '</div>' +
        '<div class="split" style="margin-top:16px">' +
          '<section class="pane">' +
            '<div class="pane-head"><span class="pane-label" id="csvInLabel">INPUT · CSV</span></div>' +
            '<div class="pane-body"><textarea class="codearea" id="csvInput" spellcheck="false" placeholder="粘贴 CSV，第一行作为表头"></textarea></div>' +
          '</section>' +
          '<section class="pane">' +
            '<div class="pane-head"><span class="pane-label" id="csvOutLabel">OUTPUT · JSON</span>' +
              '<div class="pane-actions">' +
                '<button class="btn btn-ghost btn-sm" type="button" data-act="copy">复制</button>' +
                '<button class="btn btn-ghost btn-sm" type="button" data-act="download">下载</button>' +
              '</div>' +
            '</div>' +
            '<div class="pane-body"><pre class="output" id="csvOut"><span class="placeholder">转换结果会显示在这里</span></pre></div>' +
          '</section>' +
        '</div>';

      var mode = root.querySelector('#csvMode');
      var input = root.querySelector('#csvInput');
      var output = root.querySelector('#csvOut');
      var status = root.querySelector('#csvStatus');
      var inLabel = root.querySelector('#csvInLabel');
      var outLabel = root.querySelector('#csvOutLabel');

      function setStatus(message, kind) {
        status.textContent = message || '';
        status.className = 'hint' + (kind ? ' is-' + kind : '');
      }

      function syncLabels() {
        if (mode.value === 'c2j') {
          inLabel.textContent = 'INPUT · CSV';
          outLabel.textContent = 'OUTPUT · JSON';
        } else {
          inLabel.textContent = 'INPUT · JSON';
          outLabel.textContent = 'OUTPUT · CSV';
        }
      }

      function convert() {
        var raw = input.value.trim();
        if (!raw) {
          ui.toast('先输入需要转换的内容', 'err');
          return;
        }

        try {
          if (mode.value === 'c2j') {
            var rows = parseCsv(input.value);
            if (rows.length < 2) throw new Error('CSV 至少需要表头和一行数据');
            var header = rows[0].map(function (name, index) {
              return (name || '').trim() || 'col' + (index + 1);
            });
            var list = rows.slice(1).map(function (row) {
              var item = {};
              header.forEach(function (name, index) {
                item[name] = row[index] === undefined ? '' : row[index];
              });
              return item;
            });
            output.textContent = JSON.stringify(list, null, 2);
            setStatus('已转换 ' + list.length + ' 行 · ' + header.length + ' 列', 'ok');
          } else {
            var data = JSON.parse(raw);
            if (!Array.isArray(data)) throw new Error('JSON 需要是对象数组，例如 [{ "name": "a" }]');
            var keys = [];
            data.forEach(function (item) {
              Object.keys(item).forEach(function (key) {
                if (keys.indexOf(key) === -1) keys.push(key);
              });
            });
            if (!keys.length) throw new Error('数组里没有可导出的字段');
            var lines = [keys.map(csvCell).join(',')];
            data.forEach(function (item) {
              lines.push(keys.map(function (key) { return csvCell(item[key]); }).join(','));
            });
            output.textContent = lines.join('\n');
            setStatus('已转换 ' + data.length + ' 行 · ' + keys.length + ' 列', 'ok');
          }
        } catch (e) {
          output.innerHTML = '<span class="placeholder">转换失败</span>';
          setStatus(e.message || '转换失败', 'err');
        }
      }

      var saved = ui.bindDraft(input, 'csv', syncLabels);
      if (!saved) input.value = SAMPLE_CSV;
      syncLabels();
      convert();

      mode.addEventListener('change', function () {
        syncLabels();
        output.innerHTML = '<span class="placeholder">转换结果会显示在这里</span>';
        setStatus('');
      });

      root.addEventListener('click', function (event) {
        var button = event.target.closest('[data-act]');
        if (!button) return;
        var action = button.getAttribute('data-act');

        if (action === 'run') {
          convert();
        } else if (action === 'sample') {
          input.value = mode.value === 'c2j' ? SAMPLE_CSV : SAMPLE_JSON;
          DTB.store.setDraft('csv', input.value);
          convert();
        } else if (action === 'clear') {
          input.value = '';
          DTB.store.clearDraft('csv');
          output.innerHTML = '<span class="placeholder">转换结果会显示在这里</span>';
          setStatus('');
          input.focus();
        } else if (action === 'copy') {
          if (output.querySelector('.placeholder') || !output.textContent) {
            ui.toast('还没有可复制的结果', 'err');
            return;
          }
          ui.copy(output.textContent, '结果已复制');
        } else if (action === 'download') {
          if (output.querySelector('.placeholder') || !output.textContent) {
            ui.toast('还没有可下载的结果', 'err');
            return;
          }
          var isJson = mode.value === 'c2j';
          ui.download(isJson ? 'data.json' : 'data.csv', output.textContent,
            isJson ? 'application/json;charset=utf-8' : 'text/csv;charset=utf-8');
        }
      });
    }
  });
})();
