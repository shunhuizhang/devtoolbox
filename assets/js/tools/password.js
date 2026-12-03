(function () {
  'use strict';

  var ui = DTB.ui;

  var SETS = {
    upper: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
    lower: 'abcdefghijklmnopqrstuvwxyz',
    digits: '0123456789',
    symbols: '!@#$%^&*()-_=+[]{};:,.?/'
  };
  var AMBIGUOUS = /[Il1O0o]/g;

  function pick(text) {
    var buffer = new Uint32Array(1);
    window.crypto.getRandomValues(buffer);
    return text.charAt(buffer[0] % text.length);
  }

  function shuffle(list) {
    var buffer = new Uint32Array(list.length);
    window.crypto.getRandomValues(buffer);
    for (var i = list.length - 1; i > 0; i -= 1) {
      var j = buffer[i] % (i + 1);
      var tmp = list[i];
      list[i] = list[j];
      list[j] = tmp;
    }
    return list;
  }

  DTB.registerTool({
    id: 'password',
    name: '随机密码',
    desc: '按长度与字符集生成高强度随机密码，显示熵值与强度。',
    keywords: ['密码', '随机', 'password', '生成', '安全', '强度', '字符'],
    render: function (root) {
      root.innerHTML = '' +
        '<div class="split">' +
          '<section class="pane">' +
            '<div class="pane-head"><span class="pane-label">生成设置</span></div>' +
            '<div class="pane-body">' +
              '<label class="field-inline">长度' +
                '<input class="input code" id="pwLength" type="number" min="4" max="64" value="16" style="width:84px">' +
              '</label>' +
              '<div class="pw-options">' +
                '<label class="field-inline"><input type="checkbox" id="pwUpper" checked> 大写 A–Z</label>' +
                '<label class="field-inline"><input type="checkbox" id="pwLower" checked> 小写 a–z</label>' +
                '<label class="field-inline"><input type="checkbox" id="pwDigits" checked> 数字 0–9</label>' +
                '<label class="field-inline"><input type="checkbox" id="pwSymbols" checked> 符号 !@#$</label>' +
                '<label class="field-inline"><input type="checkbox" id="pwNoAmbiguous"> 排除易混淆字符</label>' +
              '</div>' +
              '<div class="toolbar-row" style="margin-top:16px">' +
                '<button class="btn btn-primary" type="button" data-primary data-act="gen">生成密码</button>' +
              '</div>' +
            '</div>' +
          '</section>' +
          '<section class="pane">' +
            '<div class="pane-head"><span class="pane-label">生成结果</span>' +
              '<div class="pane-actions"><button class="btn btn-ghost btn-sm" type="button" data-act="copy">复制</button></div>' +
            '</div>' +
            '<div class="pane-body">' +
              '<input class="input code" id="pwOut" readonly style="font-size:17px;letter-spacing:.02em">' +
              '<div class="pw-meter"><i id="pwBar"></i></div>' +
              '<dl class="kv" id="pwInfo" style="margin-top:16px"></dl>' +
            '</div>' +
          '</section>' +
        '</div>';

      var lengthInput = root.querySelector('#pwLength');
      var boxes = {
        upper: root.querySelector('#pwUpper'),
        lower: root.querySelector('#pwLower'),
        digits: root.querySelector('#pwDigits'),
        symbols: root.querySelector('#pwSymbols')
      };
      var noAmbiguous = root.querySelector('#pwNoAmbiguous');
      var out = root.querySelector('#pwOut');
      var bar = root.querySelector('#pwBar');
      var info = root.querySelector('#pwInfo');

      function activeSets() {
        return Object.keys(SETS).filter(function (key) {
          return boxes[key].checked;
        });
      }

      function generate() {
        var length = Math.max(4, Math.min(64, Number(lengthInput.value) || 16));
        lengthInput.value = length;

        var keys = activeSets();
        if (!keys.length) {
          ui.toast('至少选择一种字符类型', 'err');
          return;
        }

        var pools = keys.map(function (key) {
          var text = SETS[key];
          return noAmbiguous.checked ? text.replace(AMBIGUOUS, '') : text;
        }).filter(Boolean);

        var pool = pools.join('');
        if (!pool) {
          ui.toast('可用字符为空，请调整选项', 'err');
          return;
        }

        var chars = pools.map(pick);
        while (chars.length < length) {
          chars.push(pick(pool));
        }
        chars = shuffle(chars).slice(0, length).join('');

        out.value = chars;

        var entropy = length * Math.log2(pool.length);
        var label = entropy < 40 ? '较弱' : entropy < 70 ? '中等' : entropy < 110 ? '较强' : '很强';
        var percent = Math.min(100, Math.round((entropy / 128) * 100));
        bar.style.width = percent + '%';
        bar.style.background = entropy < 40 ? 'var(--err)' : entropy < 70 ? 'var(--accent)' : 'var(--ok)';

        info.innerHTML =
          '<dt>字符集</dt><dd><span>' + pool.length + ' 个可用字符</span></dd>' +
          '<dt>熵值</dt><dd><span>' + entropy.toFixed(1) + ' bit · ' + label + '</span></dd>' +
          '<dt>长度</dt><dd><span>' + length + ' 位</span></dd>';
      }

      generate();

      root.addEventListener('click', function (event) {
        var button = event.target.closest('[data-act]');
        if (!button) return;
        if (button.getAttribute('data-act') === 'gen') generate();
        else if (button.getAttribute('data-act') === 'copy') {
          if (!out.value) {
            ui.toast('还没有可复制的内容', 'err');
            return;
          }
          ui.copy(out.value, '密码已复制');
        }
      });
    }
  });
})();
