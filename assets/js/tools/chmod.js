(function () {
  'use strict';

  var ui = DTB.ui;

  var SCOPES = ['所有者', '用户组', '其他人'];
  var BITS = [
    { key: 'r', value: 4, label: '读' },
    { key: 'w', value: 2, label: '写' },
    { key: 'x', value: 1, label: '执行' }
  ];

  function scopeHtml(index) {
    return '<div class="chmod-row"><span>' + SCOPES[index] + '</span>' +
      BITS.map(function (bit) {
        return '<label><input type="checkbox" data-scope="' + index + '" data-bit="' + bit.value + '"> ' +
          bit.key + '<span class="hint">' + bit.label + '</span></label>';
      }).join('') +
      '</div>';
  }

  DTB.registerTool({
    id: 'chmod',
    name: 'chmod 权限',
    desc: 'rwx 勾选与八进制权限互转，生成符号表示法。',
    keywords: ['chmod', '权限', 'linux', '755', '644', 'rwx', 'octal', '文件'],
    render: function (root) {
      root.innerHTML = '' +
        '<div class="split">' +
          '<section class="pane">' +
            '<div class="pane-head"><span class="pane-label">权限勾选</span></div>' +
            '<div class="pane-body">' +
              '<div class="chmod-grid" id="chmodGrid">' +
                scopeHtml(0) + scopeHtml(1) + scopeHtml(2) +
              '</div>' +
              '<div class="toolbar-row" style="margin-top:18px">' +
                '<label class="field-inline">八进制' +
                  '<input class="input code" id="chmodOctal" value="755" maxlength="3" style="width:84px">' +
                '</label>' +
                '<button class="btn" type="button" data-act="apply">应用</button>' +
              '</div>' +
            '</div>' +
          '</section>' +
          '<section class="pane">' +
            '<div class="pane-head"><span class="pane-label">结果</span></div>' +
            '<div class="pane-body">' +
              '<dl class="kv" id="chmodResult"></dl>' +
              '<p class="hint">八进制每位范围 0–7，例如 755 表示所有者可读写执行，其他人可读可执行。</p>' +
            '</div>' +
          '</section>' +
        '</div>';

      var grid = root.querySelector('#chmodGrid');
      var octalInput = root.querySelector('#chmodOctal');
      var result = root.querySelector('#chmodResult');

      function boxes() {
        return grid.querySelectorAll('input[type="checkbox"]');
      }

      function setFromOctal(value) {
        var text = String(value).replace(/\D/g, '').slice(-3).padStart(3, '0');
        if (!/^[0-7]{3}$/.test(text)) return;
        Array.prototype.forEach.call(boxes(), function (box) {
          var scope = Number(box.getAttribute('data-scope'));
          var bit = Number(box.getAttribute('data-bit'));
          var digit = Number(text.charAt(scope));
          box.checked = (digit & bit) === bit;
        });
        update();
      }

      function update() {
        var digits = [0, 0, 0];
        var symbol = '-';

        Array.prototype.forEach.call(boxes(), function (box) {
          if (!box.checked) return;
          var scope = Number(box.getAttribute('data-scope'));
          digits[scope] += Number(box.getAttribute('data-bit'));
        });

        for (var scope = 0; scope < 3; scope += 1) {
          symbol += (digits[scope] & 4) ? 'r' : '-';
          symbol += (digits[scope] & 2) ? 'w' : '-';
          symbol += (digits[scope] & 1) ? 'x' : '-';
        }

        var octal = digits.join('');
        octalInput.value = octal;

        result.innerHTML =
          '<dt>八进制</dt><dd><span class="mono chmod-octal">' + octal + '</span>' +
            '<button class="copy-inline" type="button" data-copyval="' + octal + '">复制</button></dd>' +
          '<dt>符号</dt><dd><span class="mono">' + symbol + '</span>' +
            '<button class="copy-inline" type="button" data-copyval="' + symbol + '">复制</button></dd>' +
          '<dt>所有者</dt><dd><span>' + digits[0] + '</span></dd>' +
          '<dt>用户组</dt><dd><span>' + digits[1] + '</span></dd>' +
          '<dt>其他人</dt><dd><span>' + digits[2] + '</span></dd>';
      }

      grid.addEventListener('change', update);

      root.addEventListener('click', function (event) {
        var copyTarget = event.target.closest('[data-copyval]');
        if (copyTarget) {
          ui.copy(copyTarget.getAttribute('data-copyval'));
          return;
        }
        var button = event.target.closest('[data-act]');
        if (button && button.getAttribute('data-act') === 'apply') {
          var value = octalInput.value.trim();
          if (!/^[0-7]{1,3}$/.test(value)) {
            ui.toast('请输入 1–3 位八进制数字', 'err');
            return;
          }
          setFromOctal(value.padStart(3, '0'));
        }
      });

      setFromOctal('755');
    }
  });
})();
