(function () {
  'use strict';

  var ui = DTB.ui;

  function base64Encode(text) {
    var bytes = new TextEncoder().encode(text);
    var binary = '';
    bytes.forEach(function (byte) { binary += String.fromCharCode(byte); });
    return btoa(binary);
  }

  function base64Decode(text) {
    var normalized = text.replace(/\s+/g, '').replace(/-/g, '+').replace(/_/g, '/');
    while (normalized.length % 4) normalized += '=';
    var binary = atob(normalized);
    var bytes = new Uint8Array(binary.length);
    for (var i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
    return new TextDecoder().decode(bytes);
  }

  function htmlEncode(text) {
    return text
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function htmlDecode(text) {
    var area = document.createElement('textarea');
    area.innerHTML = text;
    return area.value;
  }

  function unicodeEncode(text) {
    return text.replace(/[\s\S]/g, function (char) {
      var code = char.charCodeAt(0);
      if (code < 128) return char;
      return '\\u' + code.toString(16).padStart(4, '0');
    });
  }

  function unicodeDecode(text) {
    return text.replace(/\\u\{([0-9a-fA-F]+)\}|\\u([0-9a-fA-F]{4})/g, function (match, long, short) {
      try {
        return String.fromCodePoint(parseInt(long || short, 16));
      } catch (e) {
        return match;
      }
    });
  }

  function hexEncode(text) {
    var bytes = new TextEncoder().encode(text);
    return Array.prototype.map.call(bytes, function (byte) {
      return byte.toString(16).padStart(2, '0');
    }).join('');
  }

  function hexDecode(text) {
    var clean = text.replace(/0x/gi, '').replace(/[^0-9a-fA-F]/g, '');
    if (!clean) return '';
    if (clean.length % 2) throw new Error('十六进制长度必须是偶数');
    var bytes = new Uint8Array(clean.length / 2);
    for (var i = 0; i < bytes.length; i++) {
      bytes[i] = parseInt(clean.substr(i * 2, 2), 16);
    }
    return new TextDecoder().decode(bytes);
  }

  var MODES = {
    base64: {
      label: 'Base64',
      hint: '按 UTF-8 处理，支持中文；解码时兼容 URL-safe 的 - _ 字符。',
      encode: base64Encode,
      decode: base64Decode
    },
    url: {
      label: 'URL',
      hint: '对完整文本做 encodeURIComponent / decodeURIComponent。',
      encode: encodeURIComponent,
      decode: decodeURIComponent
    },
    html: {
      label: 'HTML 实体',
      hint: '转义 & < > " \' 五个字符，避免插入 HTML 时破坏结构。',
      encode: htmlEncode,
      decode: htmlDecode
    },
    unicode: {
      label: 'Unicode',
      hint: '把非 ASCII 字符转成 \\uXXXX；解码同时支持 \\u{1F600} 写法。',
      encode: unicodeEncode,
      decode: unicodeDecode
    },
    hex: {
      label: 'Hex',
      hint: '按 UTF-8 字节转十六进制；解码时会忽略空格、0x 等分隔符。',
      encode: hexEncode,
      decode: hexDecode
    }
  };

  DTB.registerTool({
    id: 'encode',
    name: '编解码',
    desc: 'Base64、URL、HTML 实体、Unicode 与 Hex 双向转换。',
    keywords: ['base64', 'url', '编码', '解码', 'html', 'unicode', 'hex', '转义'],
    render: function (root) {
      var tabs = Object.keys(MODES).map(function (key) {
        return '<button type="button" role="tab" data-mode="' + key + '" aria-selected="' + (key === 'base64') + '">' + MODES[key].label + '</button>';
      }).join('');

      root.innerHTML = '' +
        '<div class="segmented" role="tablist" aria-label="编解码方式">' + tabs + '</div>' +
        '<p class="hint" id="encHint">' + MODES.base64.hint + '</p>' +
        '<div class="split">' +
          '<section class="pane">' +
            '<div class="pane-head"><span class="pane-label" id="encInLabel">原文</span>' +
              '<div class="pane-actions"><button class="btn btn-ghost btn-sm" type="button" data-act="clear">清空</button></div>' +
            '</div>' +
            '<div class="pane-body"><textarea class="codearea" id="encInput" spellcheck="false" placeholder="输入需要编码或解码的文本"></textarea></div>' +
          '</section>' +
          '<section class="pane">' +
            '<div class="pane-head"><span class="pane-label" id="encOutLabel">Base64</span>' +
              '<div class="pane-actions"><button class="btn btn-ghost btn-sm" type="button" data-act="copy">复制</button></div>' +
            '</div>' +
            '<div class="pane-body"><textarea class="codearea" id="encOutput" spellcheck="false" readonly placeholder="结果会显示在这里"></textarea></div>' +
          '</section>' +
        '</div>' +
        '<div class="toolbar-row">' +
          '<button class="btn btn-primary" type="button" data-primary data-act="encode">编码</button>' +
          '<button class="btn" type="button" data-act="decode">解码</button>' +
          '<button class="btn" type="button" data-act="swap">交换</button>' +
        '</div>';

      var input = root.querySelector('#encInput');
      var output = root.querySelector('#encOutput');
      var hint = root.querySelector('#encHint');
      var inLabel = root.querySelector('#encInLabel');
      var outLabel = root.querySelector('#encOutLabel');
      var mode = 'base64';

      ui.bindDraft(input, 'encode');

      function run(direction) {
        if (!input.value) {
          ui.toast('先输入文本', 'err');
          input.focus();
          return;
        }
        try {
          output.value = MODES[mode][direction](input.value);
        } catch (error) {
          output.value = '';
          ui.toast((error && error.message) || '转换失败，请检查输入格式', 'err');
        }
      }

      root.addEventListener('click', function (event) {
        var tab = event.target.closest('[data-mode]');
        if (tab) {
          mode = tab.getAttribute('data-mode');
          Array.prototype.forEach.call(root.querySelectorAll('[data-mode]'), function (node) {
            node.setAttribute('aria-selected', String(node === tab));
          });
          hint.textContent = MODES[mode].hint;
          outLabel.textContent = MODES[mode].label;
          inLabel.textContent = mode === 'base64' || mode === 'url' ? '原文' : '文本';
          output.value = '';
          return;
        }

        var button = event.target.closest('[data-act]');
        if (!button) return;
        var action = button.getAttribute('data-act');

        if (action === 'encode') {
          run('encode');
        } else if (action === 'decode') {
          run('decode');
        } else if (action === 'swap') {
          var next = output.value;
          output.value = input.value;
          input.value = next;
          DTB.store.setDraft('encode', input.value);
        } else if (action === 'copy') {
          if (!output.value) ui.toast('还没有可复制的结果', 'err');
          else ui.copy(output.value, '结果已复制');
        } else if (action === 'clear') {
          input.value = '';
          output.value = '';
          DTB.store.clearDraft('encode');
          input.focus();
        }
      });
    }
  });
})();
