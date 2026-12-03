(function () {
  'use strict';

  var ui = DTB.ui;

  function defaultValue(value) {
    return value ? value : '—';
  }

  DTB.registerTool({
    id: 'url',
    name: 'URL 解析',
    desc: '拆解协议、域名、端口、路径、锚点与全部查询参数。',
    keywords: ['url', 'urlparse', '解析', '查询参数', 'query', '域名', '链接', 'params'],
    render: function (root) {
      root.innerHTML = '' +
        '<div class="split">' +
          '<section class="pane">' +
            '<div class="pane-head"><span class="pane-label">URL</span>' +
              '<div class="pane-actions">' +
                '<button class="btn btn-ghost btn-sm" type="button" data-act="sample">示例</button>' +
                '<button class="btn btn-ghost btn-sm" type="button" data-act="clear">清空</button>' +
              '</div>' +
            '</div>' +
            '<div class="pane-body">' +
              '<input class="input code" id="urlInput" spellcheck="false" placeholder="https://example.com/path?name=dev&page=2#top">' +
              '<p class="hint" id="urlStatus">没有协议时会自动按 https:// 解析。</p>' +
            '</div>' +
          '</section>' +
          '<section class="pane">' +
            '<div class="pane-head"><span class="pane-label">解析结果</span></div>' +
            '<div class="pane-body">' +
              '<dl class="kv" id="urlParts"></dl>' +
              '<div class="url-params" id="urlParams"></div>' +
            '</div>' +
          '</section>' +
        '</div>';

      var input = root.querySelector('#urlInput');
      var status = root.querySelector('#urlStatus');
      var parts = root.querySelector('#urlParts');
      var params = root.querySelector('#urlParams');

      function row(label, value) {
        return '<dt>' + label + '</dt><dd><span class="mono">' + ui.escape(value) + '</span>' +
          (value && value !== '—' ? '<button class="copy-inline" type="button" data-copyval="' + ui.escape(value) + '">复制</button>' : '') +
          '</dd>';
      }

      function parse() {
        var raw = input.value.trim();
        if (!raw) {
          parts.innerHTML = '<dt>提示</dt><dd><span class="hint">输入一个 URL 开始解析</span></dd>';
          params.innerHTML = '';
          status.textContent = '没有协议时会自动按 https:// 解析。';
          status.className = 'hint';
          return;
        }

        var candidate = /^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(raw) ? raw : 'https://' + raw;
        var url;
        try {
          url = new URL(candidate);
        } catch (e) {
          parts.innerHTML = '<dt>提示</dt><dd><span class="hint">无法解析这个 URL</span></dd>';
          params.innerHTML = '';
          status.textContent = 'URL 格式不正确，请检查后重试。';
          status.className = 'hint is-err';
          return;
        }

        status.textContent = '已解析 · ' + url.origin;
        status.className = 'hint';
        parts.innerHTML =
          row('协议', url.protocol.replace(':', '')) +
          row('主机名', url.hostname) +
          row('端口', defaultValue(url.port)) +
          row('路径', defaultValue(url.pathname)) +
          row('查询串', defaultValue(url.search.replace(/^\?/, ''))) +
          row('锚点', defaultValue(url.hash.replace(/^#/, '')));

        var entries = Array.from(url.searchParams.entries());
        if (!entries.length) {
          params.innerHTML = '<h3>查询参数</h3><p class="hint">这个 URL 没有查询参数。</p>';
        } else {
          params.innerHTML = '<h3>查询参数 · ' + entries.length + '</h3>' +
            '<table class="data-table"><thead><tr><th>名称</th><th>值</th></tr></thead><tbody>' +
            entries.map(function (entry) {
              return '<tr><td class="mono">' + ui.escape(entry[0]) + '</td>' +
                '<td class="mono">' + (entry[1] ? ui.escape(entry[1]) : '<span class="hint">空</span>') + '</td></tr>';
            }).join('') +
            '</tbody></table>';
        }
      }

      var saved = ui.bindDraft(input, 'url', parse);
      if (!saved) input.value = 'https://example.com/path?name=dev&page=2&tags=a,b#top';
      parse();

      root.addEventListener('input', function (event) {
        if (event.target === input) parse();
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
          input.value = 'https://example.com/path?name=dev&page=2&tags=a,b#top';
          DTB.store.setDraft('url', input.value);
          parse();
        } else if (button.getAttribute('data-act') === 'clear') {
          input.value = '';
          DTB.store.clearDraft('url');
          parse();
          input.focus();
        }
      });
    }
  });
})();
