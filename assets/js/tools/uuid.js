(function () {
  'use strict';

  var ui = DTB.ui;

  function uuidV4() {
    if (window.crypto && typeof window.crypto.randomUUID === 'function') {
      return window.crypto.randomUUID();
    }

    var bytes = new Uint8Array(16);
    window.crypto.getRandomValues(bytes);
    bytes[6] = (bytes[6] & 0x0f) | 0x40;
    bytes[8] = (bytes[8] & 0x3f) | 0x80;

    var hex = Array.prototype.map.call(bytes, function (byte) {
      return byte.toString(16).padStart(2, '0');
    }).join('');

    return hex.slice(0, 8) + '-' + hex.slice(8, 12) + '-' + hex.slice(12, 16) + '-' +
      hex.slice(16, 20) + '-' + hex.slice(20);
  }

  DTB.registerTool({
    id: 'uuid',
    name: 'UUID 生成',
    desc: '批量生成 v4 UUID，可切换大写与去除连字符。',
    keywords: ['uuid', 'guid', '唯一', '随机', '生成', 'id'],
    render: function (root) {
      root.innerHTML = '' +
        '<div class="split">' +
          '<section class="pane">' +
            '<div class="pane-head"><span class="pane-label">生成设置</span></div>' +
            '<div class="pane-body">' +
              '<label class="field-inline">数量' +
                '<input class="input code" id="uuidCount" type="number" min="1" max="50" value="5" style="width:84px">' +
              '</label>' +
              '<label class="field-inline" style="margin-top:12px"><input id="uuidUpper" type="checkbox"> 大写字母</label>' +
              '<label class="field-inline" style="margin-top:10px"><input id="uuidNoDash" type="checkbox"> 去掉连字符</label>' +
              '<div class="toolbar-row" style="margin-top:16px">' +
                '<button class="btn btn-primary" type="button" data-primary data-act="gen">生成 UUID</button>' +
              '</div>' +
              '<p class="hint">使用浏览器的加密随机数生成 v4 UUID。</p>' +
            '</div>' +
          '</section>' +
          '<section class="pane">' +
            '<div class="pane-head"><span class="pane-label">结果</span>' +
              '<div class="pane-actions"><button class="btn btn-ghost btn-sm" type="button" data-act="copy">复制</button></div>' +
            '</div>' +
            '<div class="pane-body">' +
              '<textarea class="codearea" id="uuidOut" rows="12" readonly spellcheck="false"></textarea>' +
            '</div>' +
            '<div class="pane-foot"><span id="uuidMeta"></span></div>' +
          '</section>' +
        '</div>';

      var count = root.querySelector('#uuidCount');
      var upper = root.querySelector('#uuidUpper');
      var noDash = root.querySelector('#uuidNoDash');
      var out = root.querySelector('#uuidOut');
      var meta = root.querySelector('#uuidMeta');

      function generate() {
        var total = Math.max(1, Math.min(50, Number(count.value) || 1));
        var list = [];
        for (var i = 0; i < total; i += 1) {
          var value = uuidV4();
          if (noDash.checked) value = value.replace(/-/g, '');
          if (upper.checked) value = value.toUpperCase();
          list.push(value);
        }
        out.value = list.join('\n');
        meta.textContent = total + ' 个 UUID · v4';
      }

      generate();

      root.addEventListener('click', function (event) {
        var button = event.target.closest('[data-act]');
        if (!button) return;
        var action = button.getAttribute('data-act');

        if (action === 'gen') {
          generate();
        } else if (action === 'copy') {
          if (!out.value) {
            ui.toast('还没有可复制的内容', 'err');
            return;
          }
          ui.copy(out.value, 'UUID 已复制');
        }
      });
    }
  });
})();
