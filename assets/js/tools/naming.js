(function () {
  'use strict';

  var ui = DTB.ui;

  function splitWords(text) {
    return text
      .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
      .replace(/([A-Z]+)([A-Z][a-z])/g, '$1 $2')
      .split(/[^A-Za-z0-9]+/)
      .filter(Boolean)
      .map(function (word) { return word.toLowerCase(); });
  }

  function capitalize(word) {
    return word.charAt(0).toUpperCase() + word.slice(1);
  }

  DTB.registerTool({
    id: 'naming',
    name: '命名转换',
    desc: '在 camelCase、snake_case、kebab-case 等命名风格之间互转。',
    keywords: ['命名', 'camel', 'snake', 'kebab', 'pascal', '常量', '大小写', '变量名', 'naming'],
    render: function (root) {
      root.innerHTML = '' +
        '<section class="pane">' +
          '<div class="pane-head"><span class="pane-label">输入</span></div>' +
          '<div class="pane-body">' +
            '<input class="input code" id="namingInput" spellcheck="false" placeholder="例如 dev toolbox local">' +
            '<p class="hint">支持空格、短横线、下划线、点号分隔，也会识别 camelCase 边界。</p>' +
          '</div>' +
        '</section>' +
        '<section class="pane" style="margin-top:16px">' +
          '<div class="pane-head"><span class="pane-label">转换结果</span></div>' +
          '<div class="pane-body"><dl class="kv" id="namingOut"></dl></div>' +
        '</section>';

      var input = root.querySelector('#namingInput');
      var output = root.querySelector('#namingOut');

      function row(label, value) {
        return '<dt>' + label + '</dt><dd><span class="mono">' + ui.escape(value || '—') + '</span>' +
          (value ? '<button class="copy-inline" type="button" data-copyval="' + ui.escape(value) + '">复制</button>' : '') +
          '</dd>';
      }

      function update() {
        var words = splitWords(input.value);
        if (!words.length) {
          output.innerHTML = row('camelCase', '') + row('PascalCase', '') + row('snake_case', '') +
            row('kebab-case', '') + row('CONSTANT_CASE', '') + row('Title Case', '') + row('dot.case', '');
          return;
        }

        var camel = words[0] + words.slice(1).map(capitalize).join('');
        var pascal = words.map(capitalize).join('');
        var snake = words.join('_');
        var kebab = words.join('-');
        var constant = words.join('_').toUpperCase();
        var title = words.map(capitalize).join(' ');
        var dot = words.join('.');

        output.innerHTML =
          row('camelCase', camel) +
          row('PascalCase', pascal) +
          row('snake_case', snake) +
          row('kebab-case', kebab) +
          row('CONSTANT_CASE', constant) +
          row('Title Case', title) +
          row('dot.case', dot);
      }

      var saved = ui.bindDraft(input, 'naming', update);
      if (!saved) input.value = 'dev toolbox local';
      update();

      root.addEventListener('input', function (event) {
        if (event.target === input) update();
      });

      root.addEventListener('click', function (event) {
        var copyTarget = event.target.closest('[data-copyval]');
        if (copyTarget) ui.copy(copyTarget.getAttribute('data-copyval'));
      });
    }
  });
})();
