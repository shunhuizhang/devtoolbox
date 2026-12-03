(function () {
  'use strict';

  var ui = DTB.ui;
  var store = DTB.store;

  function pad(n) {
    return String(n).padStart(2, '0');
  }

  function localText(date) {
    return date.getFullYear() + '-' + pad(date.getMonth() + 1) + '-' + pad(date.getDate()) +
      ' ' + pad(date.getHours()) + ':' + pad(date.getMinutes()) + ':' + pad(date.getSeconds());
  }

  function utcText(date) {
    return date.getUTCFullYear() + '-' + pad(date.getUTCMonth() + 1) + '-' + pad(date.getUTCDate()) +
      ' ' + pad(date.getUTCHours()) + ':' + pad(date.getUTCMinutes()) + ':' + pad(date.getUTCSeconds()) + ' UTC';
  }

  function relativeText(timestamp) {
    var diff = timestamp - Date.now();
    var abs = Math.abs(diff);
    var text;

    if (abs < 10000) text = '几秒';
    else if (abs < 60000) text = Math.round(abs / 1000) + ' 秒';
    else if (abs < 3600000) text = Math.round(abs / 60000) + ' 分钟';
    else if (abs < 86400000) text = Math.round(abs / 3600000) + ' 小时';
    else if (abs < 2592000000) text = Math.round(abs / 86400000) + ' 天';
    else text = (abs / 2592000000).toFixed(1) + ' 个月';

    return diff >= 0 ? text + '后' : text + '前';
  }

  function localInputValue(date) {
    var offset = date.getTimezoneOffset() * 60000;
    return new Date(date.getTime() - offset).toISOString().slice(0, 16);
  }

  function row(label, value) {
    return '<dt>' + label + '</dt><dd><span>' + ui.escape(value) + '</span>' +
      '<button class="copy-inline" type="button" data-copyval="' + ui.escape(value) + '">复制</button></dd>';
  }

  DTB.registerTool({
    id: 'timestamp',
    name: '时间戳',
    desc: '时间戳与日期互相转换，附带本地、UTC、ISO 与相对时间。',
    keywords: ['timestamp', '时间戳', '日期', '时间', 'unix', 'iso', 'utc'],
    render: function (root) {
      root.innerHTML = '' +
        '<div class="ts-now">' +
          '<div>' +
            '<span class="ts-label">当前时间戳 · 秒</span>' +
            '<strong class="ts-value" id="tsNow">—</strong>' +
            '<span class="ts-sub" id="tsNowMs">毫秒 —</span>' +
          '</div>' +
          '<div class="ts-actions">' +
            '<button class="btn" type="button" data-act="copy-now-s">复制秒</button>' +
            '<button class="btn" type="button" data-act="copy-now-ms">复制毫秒</button>' +
          '</div>' +
        '</div>' +
        '<div class="split">' +
          '<section class="pane">' +
            '<div class="pane-head"><span class="pane-label">时间戳 → 日期</span>' +
              '<div class="pane-actions"><button class="btn btn-ghost btn-sm" type="button" data-act="use-now">填入现在</button></div>' +
            '</div>' +
            '<div class="pane-body">' +
              '<div class="input-row">' +
                '<input class="input code" id="tsInput" inputmode="numeric" autocomplete="off" placeholder="10 位或 13 位时间戳">' +
                '<select class="input" id="tsUnit" aria-label="时间戳单位">' +
                  '<option value="auto">自动</option>' +
                  '<option value="s">秒</option>' +
                  '<option value="ms">毫秒</option>' +
                '</select>' +
                '<button class="btn btn-primary" type="button" data-primary data-act="to-date">转换</button>' +
              '</div>' +
              '<dl class="kv" id="tsResult"><dt>本地时间</dt><dd><span class="hint">输入后点击转换，或按 Ctrl Enter</span></dd></dl>' +
            '</div>' +
          '</section>' +
          '<section class="pane">' +
            '<div class="pane-head"><span class="pane-label">日期 → 时间戳</span>' +
              '<div class="pane-actions"><button class="btn btn-ghost btn-sm" type="button" data-act="fill-now">填入现在</button></div>' +
            '</div>' +
            '<div class="pane-body">' +
              '<input type="datetime-local" class="input code" id="dtInput" aria-label="选择日期时间">' +
              '<div class="input-row">' +
                '<button class="btn btn-primary" type="button" data-act="to-ts">转换</button>' +
              '</div>' +
              '<dl class="kv" id="dtResult"><dt>秒</dt><dd><span class="hint">选择一个日期时间</span></dd></dl>' +
            '</div>' +
          '</section>' +
        '</div>';

      var nowValue = root.querySelector('#tsNow');
      var nowMs = root.querySelector('#tsNowMs');
      var tsInput = root.querySelector('#tsInput');
      var tsUnit = root.querySelector('#tsUnit');
      var tsResult = root.querySelector('#tsResult');
      var dtInput = root.querySelector('#dtInput');
      var dtResult = root.querySelector('#dtResult');

      var saved = ui.bindDraft(tsInput, 'timestamp');
      if (!saved) tsInput.value = String(Math.floor(Date.now() / 1000));

      dtInput.value = localInputValue(new Date());
      toTimestamp();

      var ticker = window.setInterval(function () {
        var now = Date.now();
        nowValue.textContent = String(Math.floor(now / 1000));
        nowMs.textContent = '毫秒 ' + now;
      }, 1000);
      nowValue.textContent = String(Math.floor(Date.now() / 1000));
      nowMs.textContent = '毫秒 ' + Date.now();

      function toDate() {
        var raw = tsInput.value.trim();
        if (!/^-?\d+$/.test(raw)) {
          tsResult.innerHTML = '<dt>错误</dt><dd><span class="status-note is-err">请输入纯数字时间戳</span></dd>';
          return;
        }
        var value = Number(raw);
        var unit = tsUnit.value;
        var ms = unit === 'ms' ? value : unit === 's' ? value * 1000 : (raw.replace('-', '').length <= 10 ? value * 1000 : value);
        var date = new Date(ms);
        if (isNaN(date.getTime())) {
          tsResult.innerHTML = '<dt>错误</dt><dd><span class="status-note is-err">无法识别的日期</span></dd>';
          return;
        }
        tsResult.innerHTML =
          row('本地时间', localText(date)) +
          row('UTC', utcText(date)) +
          row('ISO 8601', date.toISOString()) +
          row('相对时间', relativeText(ms));
      }

      function toTimestamp() {
        if (!dtInput.value) {
          ui.toast('先选择一个日期时间', 'err');
          return;
        }
        var date = new Date(dtInput.value);
        if (isNaN(date.getTime())) {
          ui.toast('日期格式无法识别', 'err');
          return;
        }
        var ms = date.getTime();
        var seconds = Math.floor(ms / 1000);
        dtResult.innerHTML =
          row('秒', String(seconds)) +
          row('毫秒', String(ms)) +
          row('ISO 8601', date.toISOString());
      }

      root.addEventListener('click', function (event) {
        var copyTarget = event.target.closest('[data-copyval]');
        if (copyTarget) {
          ui.copy(copyTarget.getAttribute('data-copyval'));
          return;
        }

        var button = event.target.closest('[data-act]');
        if (!button) return;
        var action = button.getAttribute('data-act');

        if (action === 'to-date') {
          toDate();
          store.setDraft('timestamp', tsInput.value);
        } else if (action === 'to-ts') {
          toTimestamp();
        } else if (action === 'use-now') {
          tsInput.value = String(Math.floor(Date.now() / 1000));
          tsUnit.value = 's';
          store.setDraft('timestamp', tsInput.value);
          toDate();
        } else if (action === 'fill-now') {
          dtInput.value = localInputValue(new Date());
          toTimestamp();
        } else if (action === 'copy-now-s') {
          ui.copy(String(Math.floor(Date.now() / 1000)), '秒级时间戳已复制');
        } else if (action === 'copy-now-ms') {
          ui.copy(String(Date.now()), '毫秒级时间戳已复制');
        }
      });

      toDate();

      return function () { window.clearInterval(ticker); };
    }
  });
})();
