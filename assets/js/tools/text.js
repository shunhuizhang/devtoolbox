(function () {
  'use strict';

  var ui = DTB.ui;
  var store = DTB.store;

  function linesOf(text) {
    return text.replace(/\r\n?/g, '\n').split('\n');
  }

  var OPS = {
    trim: {
      label: '去首尾空白',
      run: function (text) { return text.trim(); }
    },
    collapse: {
      label: '合并多余空格',
      run: function (text) {
        return text.replace(/[ \t]+/g, ' ').replace(/ *\n */g, '\n');
      }
    },
    blanklines: {
      label: '删除空行',
      run: function (text) { return text.replace(/\r\n?/g, '\n').replace(/\n{2,}/g, '\n'); }
    },
    dedupe: {
      label: '删除重复行',
      run: function (text) {
        var seen = {};
        return linesOf(text).filter(function (line) {
          if (seen[line]) return false;
          seen[line] = true;
          return true;
        }).join('\n');
      }
    },
    sort: {
      label: '按行排序',
      run: function (text) { return linesOf(text).sort(function (a, b) { return a.localeCompare(b, 'zh'); }).join('\n'); }
    },
    reverse: {
      label: '反转行序',
      run: function (text) { return linesOf(text).reverse().join('\n'); }
    },
    upper: {
      label: '转为大写',
      run: function (text) { return text.toUpperCase(); }
    },
    lower: {
      label: '转为小写',
      run: function (text) { return text.toLowerCase(); }
    },
    stripHtml: {
      label: '去除 HTML 标签',
      run: function (text) { return text.replace(/<[^>]*>/g, ''); }
    },
    toHalf: {
      label: '全角转半角',
      run: function (text) {
        return text.replace(/[\uFF01-\uFF5E]/g, function (char) {
          return String.fromCharCode(char.charCodeAt(0) - 0xFEE0);
        }).replace(/\u3000/g, ' ');
      }
    },
    toFull: {
      label: '半角转全角',
      run: function (text) {
        return text.replace(/[!-~]/g, function (char) {
          return String.fromCharCode(char.charCodeAt(0) + 0xFEE0);
        }).replace(/ /g, '\u3000');
      }
    },
    invisible: {
      label: '去不可见字符',
      run: function (text) {
        return text.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F\u200B-\u200D\u2060\uFEFF]/g, '');
      }
    },
    numberLines: {
      label: '添加行号',
      run: function (text) {
        return linesOf(text).map(function (line, index) {
          return String(index + 1).padStart(2, '0') + '  ' + line;
        }).join('\n');
      }
    },
    stripNumbers: {
      label: '移除行号',
      run: function (text) { return text.replace(/^\s*\d+[.、):：]?\s?/gm, ''); }
    }
  };

  var SAMPLE = '  这里  有   多余的空格\n\n第二行，同样的内容。\n第二行，同样的内容。\n<b>带 HTML 标签的行</b>\nＫＥＥＰ　ＴＨＩＳ　ＬＩＮＥ.\n';

  DTB.registerTool({
    id: 'text',
    name: '文本清洗',
    desc: '去空白、去重、排序、大小写、全半角与去标签，实时统计字符和字节。',
    keywords: ['文本', '清洗', '去重', '排序', '大小写', '全角', '半角', '行号', 'text', 'clean'],
    render: function (root) {
      var buttons = Object.keys(OPS).map(function (key) {
        return '<button class="btn" type="button" data-op="' + key + '">' + OPS[key].label + '</button>';
      }).join('');

      root.innerHTML = '' +
        '<div class="split">' +
          '<section class="pane">' +
            '<div class="pane-head"><span class="pane-label">文本</span>' +
              '<div class="pane-actions">' +
                '<button class="btn btn-ghost btn-sm" type="button" data-act="undo" disabled>撤销</button>' +
                '<button class="btn btn-ghost btn-sm" type="button" data-act="sample">示例</button>' +
                '<button class="btn btn-ghost btn-sm" type="button" data-act="clear">清空</button>' +
              '</div>' +
            '</div>' +
            '<div class="pane-body"><textarea class="codearea" id="textInput" spellcheck="false" placeholder="粘贴需要清洗的文本"></textarea></div>' +
            '<div class="pane-foot"><div class="stats" id="textStats"></div></div>' +
          '</section>' +
          '<section class="pane">' +
            '<div class="pane-head"><span class="pane-label">操作</span></div>' +
            '<div class="pane-body">' +
              '<div class="btn-grid" id="textOps">' + buttons + '</div>' +
              '<p class="hint">所有转换在原地生效，可用「撤销」回退上一步，输入内容会自动保留。</p>' +
            '</div>' +
          '</section>' +
        '</div>';

      var input = root.querySelector('#textInput');
      var stats = root.querySelector('#textStats');
      var undoBtn = root.querySelector('[data-act="undo"]');
      var last = null;

      function updateStats() {
        var value = input.value;
        var chars = Array.from(value).length;
        var compact = value.replace(/\s/g, '').length;
        var lines = value ? value.split(/\r\n?|\n/).length : 0;
        var cjk = (value.match(/[\u4e00-\u9fff]/g) || []).length;
        var words = (value.match(/[A-Za-z0-9_'-]+/g) || []).length + cjk;
        var bytes = new TextEncoder().encode(value).length;

        stats.innerHTML =
          '<span><b>' + chars + '</b> 字符</span>' +
          '<span><b>' + compact + '</b> 非空白</span>' +
          '<span><b>' + lines + '</b> 行</span>' +
          '<span><b>' + words + '</b> 词</span>' +
          '<span><b>' + bytes + '</b> 字节</span>';
      }

      function commit(value) {
        last = input.value;
        input.value = value;
        undoBtn.disabled = last === null;
        store.setDraft('text', input.value);
        updateStats();
      }

      ui.bindDraft(input, 'text', updateStats);
      updateStats();

      root.addEventListener('click', function (event) {
        var opButton = event.target.closest('[data-op]');
        if (opButton) {
          if (!input.value) {
            ui.toast('先输入文本', 'err');
            input.focus();
            return;
          }
          var op = OPS[opButton.getAttribute('data-op')];
          var next = op.run(input.value);
          if (next === input.value) {
            ui.toast('没有可处理的内容');
            return;
          }
          commit(next);
          return;
        }

        var button = event.target.closest('[data-act]');
        if (!button) return;
        var action = button.getAttribute('data-act');

        if (action === 'undo') {
          if (last === null) return;
          input.value = last;
          last = null;
          undoBtn.disabled = true;
          store.setDraft('text', input.value);
          updateStats();
        } else if (action === 'sample') {
          commit(SAMPLE);
        } else if (action === 'clear') {
          if (!input.value) return;
          commit('');
        }
      });
    }
  });
})();
