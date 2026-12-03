(function () {
  'use strict';

  var ui = DTB.ui;

  function rotl(value, bits) {
    return (value << bits) | (value >>> (32 - bits));
  }

  function wordHex(word) {
    var out = '';
    for (var i = 0; i < 4; i += 1) {
      out += ((word >>> (i * 8)) & 0xff).toString(16).padStart(2, '0');
    }
    return out;
  }

  function md5(text) {
    var bytes = new TextEncoder().encode(text);
    var length = bytes.length;
    var bitLength = length * 8;
    var padLength = ((56 - ((length + 1) % 64)) + 64) % 64;
    var total = length + 1 + padLength + 8;
    var buffer = new Uint8Array(total);

    buffer.set(bytes);
    buffer[length] = 0x80;

    var low = bitLength >>> 0;
    var high = Math.floor(bitLength / 4294967296) >>> 0;
    for (var i = 0; i < 4; i += 1) {
      buffer[total - 8 + i] = (low >>> (i * 8)) & 0xff;
      buffer[total - 4 + i] = (high >>> (i * 8)) & 0xff;
    }

    var shifts = [
      7, 12, 17, 22, 7, 12, 17, 22, 7, 12, 17, 22, 7, 12, 17, 22,
      5, 9, 14, 20, 5, 9, 14, 20, 5, 9, 14, 20, 5, 9, 14, 20,
      4, 11, 16, 23, 4, 11, 16, 23, 4, 11, 16, 23, 4, 11, 16, 23,
      6, 10, 15, 21, 6, 10, 15, 21, 6, 10, 15, 21, 6, 10, 15, 21
    ];
    var table = [];
    for (i = 0; i < 64; i += 1) {
      table[i] = Math.floor(Math.abs(Math.sin(i + 1)) * 4294967296) >>> 0;
    }

    var a0 = 0x67452301;
    var b0 = 0xefcdab89;
    var c0 = 0x98badcfe;
    var d0 = 0x10325476;

    for (var offset = 0; offset < total; offset += 64) {
      var words = new Uint32Array(16);
      for (i = 0; i < 16; i += 1) {
        words[i] = (buffer[offset + i * 4] |
          (buffer[offset + i * 4 + 1] << 8) |
          (buffer[offset + i * 4 + 2] << 16) |
          (buffer[offset + i * 4 + 3] << 24)) >>> 0;
      }

      var a = a0;
      var b = b0;
      var c = c0;
      var d = d0;

      for (i = 0; i < 64; i += 1) {
        var f;
        var g;
        if (i < 16) {
          f = (b & c) | (~b & d);
          g = i;
        } else if (i < 32) {
          f = (d & b) | (~d & c);
          g = (5 * i + 1) % 16;
        } else if (i < 48) {
          f = b ^ c ^ d;
          g = (3 * i + 5) % 16;
        } else {
          f = c ^ (b | ~d);
          g = (7 * i) % 16;
        }

        var sum = (a + f + table[i] + words[g]) | 0;
        var previous = d;
        d = c;
        c = b;
        b = (b + rotl(sum, shifts[i])) | 0;
        a = previous;
      }

      a0 = (a0 + a) | 0;
      b0 = (b0 + b) | 0;
      c0 = (c0 + c) | 0;
      d0 = (d0 + d) | 0;
    }

    return wordHex(a0) + wordHex(b0) + wordHex(c0) + wordHex(d0);
  }

  function bufferToHex(buffer) {
    return Array.prototype.map.call(new Uint8Array(buffer), function (byte) {
      return byte.toString(16).padStart(2, '0');
    }).join('');
  }

  function shaDigest(name, bytes) {
    return window.crypto.subtle.digest(name, bytes).then(bufferToHex);
  }

  DTB.registerTool({
    id: 'hash',
    name: '哈希计算',
    desc: 'MD5、SHA-1、SHA-256、SHA-384、SHA-512 摘要计算，输出十六进制。',
    keywords: ['hash', '哈希', '摘要', 'md5', 'sha', 'sha1', 'sha256', 'sha512', '校验', '加密'],
    render: function (root) {
      root.innerHTML = '' +
        '<div class="split">' +
          '<section class="pane">' +
            '<div class="pane-head"><span class="pane-label">原文 · UTF-8</span>' +
              '<div class="pane-actions">' +
                '<button class="btn btn-ghost btn-sm" type="button" data-act="sample">示例</button>' +
                '<button class="btn btn-ghost btn-sm" type="button" data-act="clear">清空</button>' +
              '</div>' +
            '</div>' +
            '<div class="pane-body">' +
              '<textarea class="codearea" id="hashInput" spellcheck="false" placeholder="输入需要计算摘要的文本"></textarea>' +
            '</div>' +
            '<div class="pane-foot"><span id="hashStat">0 字符 · 0 字节</span></div>' +
          '</section>' +
          '<section class="pane">' +
            '<div class="pane-head"><span class="pane-label">摘要结果</span>' +
              '<div class="pane-actions"><span class="status-note" id="hashStatus"></span></div>' +
            '</div>' +
            '<div class="pane-body">' +
              '<dl class="kv" id="hashResult"><dt>提示</dt><dd><span class="hint">输入文本后点击「计算哈希」</span></dd></dl>' +
            '</div>' +
          '</section>' +
        '</div>' +
        '<div class="toolbar-row">' +
          '<button class="btn btn-primary" type="button" data-primary data-act="run">计算哈希</button>' +
          '<span class="hint">MD5 为纯 JS 实现，SHA 系列调用浏览器 Web Crypto 接口。</span>' +
        '</div>';

      var input = root.querySelector('#hashInput');
      var stat = root.querySelector('#hashStat');
      var result = root.querySelector('#hashResult');
      var status = root.querySelector('#hashStatus');

      function updateStat() {
        var value = input.value;
        stat.textContent = value.length + ' 字符 · ' + new TextEncoder().encode(value).length + ' 字节';
      }

      function rowsHtml(rows) {
        return rows.map(function (row) {
          return '<dt>' + row.label + '</dt><dd><span class="mono">' + row.value + '</span>' +
            '<button class="copy-inline" type="button" data-copyval="' + row.value + '">复制</button></dd>';
        }).join('');
      }

      function run() {
        if (!input.value) {
          ui.toast('先输入需要计算摘要的文本', 'err');
          input.focus();
          return;
        }

        var bytes = new TextEncoder().encode(input.value);
        var rows = [{ label: 'MD5', value: md5(input.value) }];
        result.innerHTML = rowsHtml(rows);
        status.className = 'status-note';
        status.textContent = '计算中…';

        if (!window.crypto || !window.crypto.subtle) {
          status.className = 'status-note is-err';
          status.textContent = '当前环境不支持 SHA，仅输出 MD5';
          return;
        }

        Promise.all([
          shaDigest('SHA-1', bytes),
          shaDigest('SHA-256', bytes),
          shaDigest('SHA-384', bytes),
          shaDigest('SHA-512', bytes)
        ]).then(function (values) {
          [
            { label: 'SHA-1', value: values[0] },
            { label: 'SHA-256', value: values[1] },
            { label: 'SHA-384', value: values[2] },
            { label: 'SHA-512', value: values[3] }
          ].forEach(function (row) { rows.push(row); });
          result.innerHTML = rowsHtml(rows);
          status.className = 'status-note is-ok';
          status.textContent = '已计算 ' + rows.length + ' 种摘要';
        }).catch(function () {
          status.className = 'status-note is-err';
          status.textContent = 'SHA 计算失败，仅输出 MD5';
        });
      }

      var saved = ui.bindDraft(input, 'hash', updateStat);
      if (!saved) input.value = 'DevToolbox · 文本摘要';
      updateStat();
      run();

      root.addEventListener('click', function (event) {
        var copyTarget = event.target.closest('[data-copyval]');
        if (copyTarget) {
          ui.copy(copyTarget.getAttribute('data-copyval'));
          return;
        }

        var button = event.target.closest('[data-act]');
        if (!button) return;
        var action = button.getAttribute('data-act');

        if (action === 'run') {
          run();
        } else if (action === 'sample') {
          input.value = 'DevToolbox · 文本摘要';
          DTB.store.setDraft('hash', input.value);
          updateStat();
          run();
        } else if (action === 'clear') {
          input.value = '';
          DTB.store.clearDraft('hash');
          updateStat();
          result.innerHTML = '<dt>提示</dt><dd><span class="hint">输入文本后点击「计算哈希」</span></dd>';
          status.textContent = '';
          status.className = 'status-note';
          input.focus();
        }
      });
    }
  });
})();
