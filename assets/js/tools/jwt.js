(function () {
  'use strict';

  var ui = DTB.ui;

  function base64Url(value) {
    var json = JSON.stringify(value);
    var bytes = new TextEncoder().encode(json);
    var binary = '';
    Array.prototype.forEach.call(bytes, function (byte) {
      binary += String.fromCharCode(byte);
    });
    return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
  }

  function decodePart(part) {
    var text = part.replace(/-/g, '+').replace(/_/g, '/');
    while (text.length % 4) text += '=';
    var binary = atob(text);
    var bytes = Uint8Array.from(binary, function (char) {
      return char.charCodeAt(0);
    });
    return JSON.parse(new TextDecoder().decode(bytes));
  }

  function sampleToken() {
    var header = base64Url({ alg: 'HS256', typ: 'JWT' });
    var now = Math.floor(Date.now() / 1000);
    var payload = base64Url({
      sub: '1234567890',
      name: 'DevToolbox',
      role: 'developer',
      iat: now,
      exp: now + 86400
    });
    return header + '.' + payload + '.SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c';
  }

  function timeText(seconds) {
    if (!seconds && seconds !== 0) return '—';
    return new Date(seconds * 1000).toLocaleString('zh-CN', { hour12: false });
  }

  DTB.registerTool({
    id: 'jwt',
    name: 'JWT 解码',
    desc: '解析 JWT 的 Header 与 Payload，检查过期时间与签发时间。',
    keywords: ['jwt', 'token', 'json web token', '解码', 'payload', 'header', '过期', '登录'],
    render: function (root) {
      root.innerHTML = '' +
        '<div class="split">' +
          '<section class="pane">' +
            '<div class="pane-head"><span class="pane-label">JWT</span>' +
              '<div class="pane-actions">' +
                '<button class="btn btn-ghost btn-sm" type="button" data-act="sample">示例</button>' +
                '<button class="btn btn-ghost btn-sm" type="button" data-act="clear">清空</button>' +
              '</div>' +
            '</div>' +
            '<div class="pane-body">' +
              '<textarea class="codearea" id="jwtInput" spellcheck="false" placeholder="粘贴 JWT，例如 eyJhbGciOi..."></textarea>' +
              '<p class="hint" id="jwtStatus">仅解码内容，不校验签名。</p>' +
            '</div>' +
          '</section>' +
          '<section class="pane">' +
            '<div class="pane-head"><span class="pane-label">解析结果</span>' +
              '<div class="pane-actions"><button class="btn btn-ghost btn-sm" type="button" data-act="copy">复制 Payload</button></div>' +
            '</div>' +
            '<div class="pane-body">' +
              '<div class="jwt-block"><h3>HEADER</h3><pre class="output compact" id="jwtHeader"><span class="placeholder">等待输入</span></pre></div>' +
              '<div class="jwt-block"><h3>PAYLOAD</h3><pre class="output compact" id="jwtPayload"><span class="placeholder">等待输入</span></pre></div>' +
              '<div class="jwt-block"><h3>SIGNATURE</h3><pre class="output compact" id="jwtSignature"><span class="placeholder">—</span></pre></div>' +
            '</div>' +
          '</section>' +
        '</div>';

      var input = root.querySelector('#jwtInput');
      var status = root.querySelector('#jwtStatus');
      var headerOut = root.querySelector('#jwtHeader');
      var payloadOut = root.querySelector('#jwtPayload');
      var signatureOut = root.querySelector('#jwtSignature');
      var payloadText = '';

      function reset() {
        headerOut.innerHTML = '<span class="placeholder">等待输入</span>';
        payloadOut.innerHTML = '<span class="placeholder">等待输入</span>';
        signatureOut.innerHTML = '<span class="placeholder">—</span>';
        status.textContent = '仅解码内容，不校验签名。';
        status.className = 'hint';
        payloadText = '';
      }

      function decode() {
        var token = input.value.trim();
        if (!token) {
          reset();
          return;
        }

        var parts = token.split('.');
        if (parts.length < 2) {
          reset();
          status.textContent = 'JWT 至少需要 Header 和 Payload 两段。';
          status.className = 'hint is-err';
          return;
        }

        try {
          var header = decodePart(parts[0]);
          var payload = decodePart(parts[1]);
          headerOut.textContent = JSON.stringify(header, null, 2);
          payloadText = JSON.stringify(payload, null, 2);
          payloadOut.textContent = payloadText;
          signatureOut.textContent = parts[2] || '—';

          var messages = [];
          if (header.alg) messages.push('算法 ' + header.alg);
          if (payload.exp) {
            var expired = Date.now() > payload.exp * 1000;
            messages.push((expired ? '已过期 · ' : '有效至 ') + timeText(payload.exp));
          }
          if (payload.iat) messages.push('签发于 ' + timeText(payload.iat));
          status.textContent = messages.length ? messages.join(' · ') : '解码成功';
          status.className = 'hint is-ok';
        } catch (e) {
          reset();
          status.textContent = '解码失败：不是有效的 JWT 或 Base64URL 内容。';
          status.className = 'hint is-err';
        }
      }

      var saved = ui.bindDraft(input, 'jwt', decode);
      if (!saved) input.value = sampleToken();
      decode();

      root.addEventListener('click', function (event) {
        var button = event.target.closest('[data-act]');
        if (!button) return;
        var action = button.getAttribute('data-act');

        if (action === 'sample') {
          input.value = sampleToken();
          DTB.store.setDraft('jwt', input.value);
          decode();
        } else if (action === 'clear') {
          input.value = '';
          DTB.store.clearDraft('jwt');
          decode();
          input.focus();
        } else if (action === 'copy') {
          if (!payloadText) {
            ui.toast('还没有可复制的 Payload', 'err');
            return;
          }
          ui.copy(payloadText, 'Payload 已复制');
        }
      });
    }
  });
})();
