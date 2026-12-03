(function () {
  'use strict';

  var ui = DTB.ui;

  function toLines(text) {
    return text.replace(/\r\n?/g, '\n').split('\n');
  }

  function buildDiff(left, right) {
    var n = left.length;
    var m = right.length;
    if (n * m > 2500000) throw new Error('文本行数过多，请先精简后再对比');

    var table = new Array(n + 1);
    for (var i = 0; i <= n; i += 1) table[i] = new Uint16Array(m + 1);
    for (i = n - 1; i >= 0; i -= 1) {
      for (var j = m - 1; j >= 0; j -= 1) {
        table[i][j] = left[i] === right[j]
          ? table[i + 1][j + 1] + 1
          : Math.max(table[i + 1][j], table[i][j + 1]);
      }
    }

    var ops = [];
    i = 0;
    j = 0;
    while (i < n && j < m) {
      if (left[i] === right[j]) {
        ops.push({ type: 'same', text: left[i] });
        i += 1;
        j += 1;
      } else if (table[i + 1][j] >= table[i][j + 1]) {
        ops.push({ type: 'del', text: left[i] });
        i += 1;
      } else {
        ops.push({ type: 'add', text: right[j] });
        j += 1;
      }
    }
    while (i < n) {
      ops.push({ type: 'del', text: left[i] });
      i += 1;
    }
    while (j < m) {
      ops.push({ type: 'add', text: right[j] });
      j += 1;
    }
    return ops;
  }

  var SAMPLE_A = 'function greet(name) {\n  console.log("Hello, " + name);\n  return true;\n}\n\nconst version = "1.0.0";';
  var SAMPLE_B = 'function greet(name) {\n  console.log(`Hello, ${name}!`);\n  return true;\n}\n\nconst version = "1.1.0";\nconst local = true;';

  DTB.registerTool({
    id: 'diff',
    name: '文本对比',
    desc: '逐行对比两段文本，高亮新增与删除的内容。',
    keywords: ['diff', '对比', '差异', '比较', '文本', 'compare', '变更'],
    render: function (root) {
      root.innerHTML = '' +
        '<div class="split">' +
          '<section class="pane">' +
            '<div class="pane-head"><span class="pane-label">原文本</span></div>' +
            '<div class="pane-body"><textarea class="codearea" id="diffA" spellcheck="false" placeholder="粘贴原始文本"></textarea></div>' +
          '</section>' +
          '<section class="pane">' +
            '<div class="pane-head"><span class="pane-label">新文本</span></div>' +
            '<div class="pane-body"><textarea class="codearea" id="diffB" spellcheck="false" placeholder="粘贴新文本"></textarea></div>' +
          '</section>' +
        '</div>' +
        '<div class="toolbar-row">' +
          '<button class="btn btn-primary" type="button" data-primary data-act="run">开始对比</button>' +
          '<button class="btn" type="button" data-act="sample">示例</button>' +
          '<span class="hint" id="diffStat">—</span>' +
        '</div>' +
        '<section class="pane" style="margin-top:16px">' +
          '<div class="pane-head"><span class="pane-label">差异结果</span></div>' +
          '<div class="pane-body"><div class="diff-view" id="diffOut"><span class="hint">点击「开始对比」查看差异</span></div></div>' +
        '</section>';

      var leftInput = root.querySelector('#diffA');
      var rightInput = root.querySelector('#diffB');
      var output = root.querySelector('#diffOut');
      var stat = root.querySelector('#diffStat');

      function run() {
        var left = toLines(leftInput.value);
        var right = toLines(rightInput.value);
        var ops;

        try {
          ops = buildDiff(left, right);
        } catch (e) {
          ui.toast(e.message, 'err');
          return;
        }

        var added = 0;
        var removed = 0;
        output.innerHTML = ops.map(function (op) {
          if (op.type === 'add') added += 1;
          else if (op.type === 'del') removed += 1;
          var sign = op.type === 'add' ? '+' : op.type === 'del' ? '-' : ' ';
          var cls = op.type === 'add' ? ' is-add' : op.type === 'del' ? ' is-del' : ' is-same';
          return '<div class="diff-line' + cls + '"><span class="diff-sign">' + sign + '</span>' +
            '<span>' + (ui.escape(op.text) || '&nbsp;') + '</span></div>';
        }).join('');

        stat.textContent = '新增 ' + added + ' 行 · 删除 ' + removed + ' 行 · 共 ' + ops.length + ' 行';
      }

      var savedA = ui.bindDraft(leftInput, 'diffA');
      var savedB = ui.bindDraft(rightInput, 'diffB');
      if (!savedA && !savedB) {
        leftInput.value = SAMPLE_A;
        rightInput.value = SAMPLE_B;
      }
      run();

      root.addEventListener('click', function (event) {
        var button = event.target.closest('[data-act]');
        if (!button) return;
        if (button.getAttribute('data-act') === 'run') {
          run();
        } else if (button.getAttribute('data-act') === 'sample') {
          leftInput.value = SAMPLE_A;
          rightInput.value = SAMPLE_B;
          DTB.store.setDraft('diffA', SAMPLE_A);
          DTB.store.setDraft('diffB', SAMPLE_B);
          run();
        }
      });
    }
  });
})();
