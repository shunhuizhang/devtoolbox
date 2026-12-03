(function () {
  'use strict';

  var ui = DTB.ui;

  function options(selected) {
    var html = '';
    for (var base = 2; base <= 36; base += 1) {
      html += '<option value="' + base + '"' + (base === selected ? ' selected' : '') + '>' + base + ' 进制</option>';
    }
    return html;
  }

  function parseValue(text, base) {
    var raw = text.trim().toLowerCase().replace(/[\s,_]/g, '');
    if (!raw) return null;

    var negative = raw.charAt(0) === '-';
    if (negative) raw = raw.slice(1);
    if (!raw) throw new Error('请输入数字');

    var value = 0n;
    for (var i = 0; i < raw.length; i += 1) {
      var digit = parseInt(raw.charAt(i), 36);
      if (Number.isNaN(digit) || digit >= base) {
        throw new Error('字符「' + raw.charAt(i) + '」不属于 ' + base + ' 进制');
      }
      value = value * BigInt(base) + BigInt(digit);
    }
    return negative ? -value : value;
  }

  function format(value, base) {
    return value.toString(base).toUpperCase();
  }

  DTB.registerTool({
    id: 'base',
    name: '进制转换',
    desc: '2–36 进制互转，支持大整数，附带常用进制对照。',
    keywords: ['进制', '二进制', '八进制', '十六进制', 'decimal', 'hex', 'binary', 'base', '转换'],
    render: function (root) {
      root.innerHTML = '' +
        '<div class="split">' +
          '<section class="pane">' +
            '<div class="pane-head"><span class="pane-label">输入</span>' +
              '<div class="pane-actions"><button class="btn btn-ghost btn-sm" type="button" data-act="sample">示例</button></div>' +
            '</div>' +
            '<div class="pane-body">' +
              '<label class="field-inline">来源进制' +
                '<select class="input" id="baseFrom">' + options(10) + '</select>' +
              '</label>' +
              '<input class="input code" id="baseInput" style="margin-top:12px" spellcheck="false" placeholder="例如 255 或 ff">' +
              '<p class="hint" id="baseError"></p>' +
            '</div>' +
          '</section>' +
          '<section class="pane">' +
            '<div class="pane-head"><span class="pane-label">转换结果</span>' +
              '<div class="pane-actions"><button class="btn btn-ghost btn-sm" type="button" data-act="copy">复制</button></div>' +
            '</div>' +
            '<div class="pane-body">' +
              '<label class="field-inline">目标进制' +
                '<select class="input" id="baseTo">' + options(16) + '</select>' +
              '</label>' +
              '<pre class="output" id="baseOut" style="margin-top:12px"><span class="placeholder">输入数字后实时转换</span></pre>' +
              '<dl class="kv" id="baseTable" style="margin-top:16px"></dl>' +
            '</div>' +
          '</section>' +
        '</div>';

      var input = root.querySelector('#baseInput');
      var from = root.querySelector('#baseFrom');
      var to = root.querySelector('#baseTo');
      var out = root.querySelector('#baseOut');
      var table = root.querySelector('#baseTable');
      var error = root.querySelector('#baseError');

      function convert() {
        var fromBase = Number(from.value);
        var toBase = Number(to.value);
        var value;

        try {
          value = parseValue(input.value, fromBase);
        } catch (e) {
          error.textContent = e.message;
          out.innerHTML = '<span class="placeholder">无法转换</span>';
          table.innerHTML = '';
          return;
        }

        error.textContent = '';
        if (value === null) {
          out.innerHTML = '<span class="placeholder">输入数字后实时转换</span>';
          table.innerHTML = '';
          return;
        }

        out.textContent = format(value, toBase);
        var bases = [2, 8, 10, 16];
        table.innerHTML = bases.map(function (base) {
          return '<dt>' + base + ' 进制</dt><dd><span class="mono">' + format(value, base) + '</span>' +
            '<button class="copy-inline" type="button" data-copyval="' + format(value, base) + '">复制</button></dd>';
        }).join('');
      }

      var saved = ui.bindDraft(input, 'base', convert);
      if (!saved) input.value = '255';
      convert();

      root.addEventListener('input', function (event) {
        if (event.target === input || event.target === from || event.target === to) convert();
      });

      root.addEventListener('click', function (event) {
        var copyTarget = event.target.closest('[data-copyval]');
        if (copyTarget) {
          ui.copy(copyTarget.getAttribute('data-copyval'));
          return;
        }

        var button = event.target.closest('[data-act]');
        if (!button) return;

        if (button.getAttribute('data-act') === 'sample') {
          input.value = '255';
          from.value = '10';
          to.value = '16';
          DTB.store.setDraft('base', input.value);
          convert();
        } else if (button.getAttribute('data-act') === 'copy') {
          if (!out.textContent || out.querySelector('.placeholder')) {
            ui.toast('还没有可复制的结果', 'err');
            return;
          }
          ui.copy(out.textContent, '结果已复制');
        }
      });
    }
  });
})();
