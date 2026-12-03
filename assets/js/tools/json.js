(function () {
  'use strict';

  var ui = DTB.ui;

  function sortValue(value) {
    if (Array.isArray(value)) return value.map(sortValue);
    if (value && typeof value === 'object') {
      var output = {};
      Object.keys(value).sort().forEach(function (key) {
        output[key] = sortValue(value[key]);
      });
      return output;
    }
    return value;
  }

  function lineColumn(text, position) {
    var before = text.slice(0, position);
    var lines = before.split('\n');
    return { line: lines.length, column: lines[lines.length - 1].length + 1 };
  }

  function errorMessage(text, error) {
    var message = (error && error.message) || 'JSON 语法错误';
    var match = /position\s+(\d+)/i.exec(message);
    if (match) {
      var place = lineColumn(text, Number(match[1]));
      message += '，第 ' + place.line + ' 行第 ' + place.column + ' 列';
    }
    return message;
  }

  function indentOf(value) {
    if (value === 'tab') return '\t';
    return Number(value) || 2;
  }

  DTB.registerTool({
    id: 'json',
    name: 'JSON 格式化',
    desc: '格式化、压缩、校验与键排序，语法错误直接定位到行列。',
    keywords: ['json', '格式化', '校验', '压缩', '排序', '转义', 'format', 'minify'],
    render: function (root) {
      root.innerHTML = '' +
        '<div class="split">' +
          '<section class="pane">' +
            '<div class="pane-head">' +
              '<span class="pane-label">INPUT · JSON</span>' +
              '<div class="pane-actions">' +
                '<button class="btn btn-ghost btn-sm" type="button" data-act="sample">示例</button>' +
                '<button class="btn btn-ghost btn-sm" type="button" data-act="clear">清空</button>' +
              '</div>' +
            '</div>' +
            '<div class="pane-body">' +
              '<textarea class="codearea" id="jsonInput" spellcheck="false" placeholder="粘贴 JSON，例如 {&quot;name&quot;:&quot;DevToolbox&quot;}"></textarea>' +
            '</div>' +
            '<div class="pane-foot"><span id="jsonStat">0 字符 · 0 行</span></div>' +
          '</section>' +
          '<section class="pane">' +
            '<div class="pane-head">' +
              '<span class="pane-label">OUTPUT</span>' +
              '<div class="pane-actions">' +
                '<button class="btn btn-ghost btn-sm" type="button" data-act="copy">复制</button>' +
                '<button class="btn btn-ghost btn-sm" type="button" data-act="download">下载</button>' +
              '</div>' +
            '</div>' +
            '<div class="pane-body">' +
              '<pre class="output" id="jsonOutput" tabindex="0"><span class="placeholder">结果会显示在这里</span></pre>' +
            '</div>' +
            '<div class="pane-foot"><span id="jsonStatus" class="status-note"></span></div>' +
          '</section>' +
        '</div>' +
        '<div class="toolbar-row">' +
          '<label class="field-inline">缩进' +
            '<select class="input" id="jsonIndent">' +
              '<option value="2">2 空格</option>' +
              '<option value="4">4 空格</option>' +
              '<option value="tab">Tab</option>' +
            '</select>' +
          '</label>' +
          '<button class="btn btn-primary" type="button" data-primary data-act="format">格式化</button>' +
          '<button class="btn" type="button" data-act="minify">压缩</button>' +
          '<button class="btn" type="button" data-act="sort">键排序</button>' +
          '<button class="btn" type="button" data-act="escape">转义</button>' +
          '<button class="btn" type="button" data-act="unescape">反转义</button>' +
        '</div>';

      var input = root.querySelector('#jsonInput');
      var output = root.querySelector('#jsonOutput');
      var status = root.querySelector('#jsonStatus');
      var stat = root.querySelector('#jsonStat');
      var indent = root.querySelector('#jsonIndent');

      function updateStat() {
        var value = input.value;
        stat.textContent = value.length + ' 字符 · ' + (value ? value.split('\n').length : 0) + ' 行';
      }

      function setOutput(text) {
        output.textContent = text;
      }

      function setStatus(message, kind) {
        status.textContent = message || '';
        status.className = 'status-note' + (kind ? ' is-' + kind : '');
      }

      function readJson() {
        if (!input.value.trim()) {
          ui.toast('先粘贴或输入 JSON', 'err');
          return null;
        }
        try {
          return JSON.parse(input.value);
        } catch (error) {
          setStatus(errorMessage(input.value, error), 'err');
          setOutput('');
          return null;
        }
      }

      ui.bindDraft(input, 'json', updateStat);
      updateStat();

      root.addEventListener('click', function (event) {
        var button = event.target.closest('[data-act]');
        if (!button) return;
        var action = button.getAttribute('data-act');

        if (action === 'sample') {
          input.value = JSON.stringify({
            name: 'DevToolbox',
            version: '1.0.0',
            local: true,
            tools: ['json', 'encode', 'timestamp', 'regex'],
            owner: { name: '小辉', role: '维护者' }
          });
          setOutput('');
          setStatus('');
          updateStat();
          DTB.store.setDraft('json', input.value);
          input.focus();
        } else if (action === 'clear') {
          input.value = '';
          setOutput('');
          setStatus('');
          updateStat();
          DTB.store.clearDraft('json');
          input.focus();
        } else if (action === 'format' || action === 'minify' || action === 'sort') {
          var value = readJson();
          if (value === null) return;
          var target = action === 'sort' ? sortValue(value) : value;
          var text = action === 'minify'
            ? JSON.stringify(target)
            : JSON.stringify(target, null, indentOf(indent.value));
          setOutput(text);
          setStatus('合法 JSON · ' + (action === 'format' ? '已格式化' : action === 'minify' ? '已压缩' : '键名已排序'), 'ok');
        } else if (action === 'escape') {
          if (!input.value) {
            ui.toast('先输入需要转义的文本', 'err');
            return;
          }
          setOutput(JSON.stringify(input.value));
          setStatus('已转义为 JSON 字符串', 'ok');
        } else if (action === 'unescape') {
          var raw = input.value.trim();
          if (!raw) {
            ui.toast('先输入需要反转义的字符串', 'err');
            return;
          }
          try {
            var restored = raw.charAt(0) === '"' && raw.charAt(raw.length - 1) === '"'
              ? JSON.parse(raw)
              : JSON.parse('"' + raw + '"');
            setOutput(restored);
            setStatus('已还原为普通文本', 'ok');
          } catch (error) {
            setStatus('反转义失败：' + (error.message || '格式不正确'), 'err');
          }
        } else if (action === 'copy') {
          if (!output.textContent || output.querySelector('.placeholder')) {
            ui.toast('还没有可复制的结果', 'err');
          } else {
            ui.copy(output.textContent, '结果已复制');
          }
        } else if (action === 'download') {
          if (!output.textContent || output.querySelector('.placeholder')) {
            ui.toast('还没有可下载的结果', 'err');
          } else {
            ui.download('data.json', output.textContent, 'application/json;charset=utf-8');
          }
        }
      });
    }
  });
})();
