(function () {
  'use strict';

  var ui = DTB.ui;
  var store = DTB.store;

  var QUICK = [
    { label: '邮箱', pattern: '[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\\.[A-Za-z]{2,}', flags: 'g' },
    { label: '手机号', pattern: '1[3-9]\\d{9}', flags: 'g' },
    { label: 'URL', pattern: 'https?:\\/\\/[^\\s"\'<>]+', flags: 'g' },
    { label: 'IPv4', pattern: '\\b(?:\\d{1,3}\\.){3}\\d{1,3}\\b', flags: 'g' },
    { label: '日期', pattern: '\\d{4}-\\d{2}-\\d{2}', flags: 'g' },
    { label: '中文字符', pattern: '[\\u4e00-\\u9fa5]+', flags: 'g' },
    { label: '十六进制色值', pattern: '#[0-9a-fA-F]{3,8}', flags: 'g' }
  ];

  function esc(value) {
    return ui.escape(value);
  }

  DTB.registerTool({
    id: 'regex',
    name: '正则测试',
    desc: '实时高亮匹配、查看捕获分组，并预览替换结果。',
    keywords: ['regex', '正则', '匹配', '替换', '校验', 'pattern', '测试'],
    render: function (root) {
      var chips = QUICK.map(function (item, index) {
        return '<button class="chip" type="button" data-quick="' + index + '">' + esc(item.label) + '</button>';
      }).join('');

      root.innerHTML = '' +
        '<div class="split">' +
          '<section class="pane">' +
            '<div class="pane-head"><span class="pane-label">表达式</span>' +
              '<div class="pane-actions"><button class="btn btn-ghost btn-sm" type="button" data-act="copy-code">复制代码</button></div>' +
            '</div>' +
            '<div class="pane-body">' +
              '<div class="pattern-row">' +
                '<span class="regex-slash" aria-hidden="true">/</span>' +
                '<input class="input code" id="rePattern" autocomplete="off" spellcheck="false" placeholder="输入正则表达式" aria-label="正则表达式">' +
                '<span class="regex-slash" aria-hidden="true">/</span>' +
                '<input class="input code flags" id="reFlags" autocomplete="off" spellcheck="false" value="gi" aria-label="修饰符">' +
              '</div>' +
              '<textarea class="codearea" id="reText" spellcheck="false" placeholder="粘贴用于测试的文本"></textarea>' +
              '<div class="quick-list" id="reQuick">' + chips + '</div>' +
            '</div>' +
          '</section>' +
          '<section class="pane">' +
            '<div class="pane-head"><span class="pane-label">匹配结果</span><span class="pane-label" id="reCount"></span></div>' +
            '<div class="pane-body">' +
              '<div class="regex-preview" id="rePreview"><span class="hint">输入正则表达式后开始实时匹配</span></div>' +
              '<div class="match-list" id="reMatches"></div>' +
              '<div class="input-row">' +
                '<input class="input code" id="reReplacement" autocomplete="off" spellcheck="false" placeholder="替换为…，支持 $1">' +
                '<button class="btn" type="button" data-act="replace">替换预览</button>' +
              '</div>' +
              '<pre class="output compact" id="reReplaceOut" hidden></pre>' +
            '</div>' +
          '</section>' +
        '</div>';

      var patternInput = root.querySelector('#rePattern');
      var flagsInput = root.querySelector('#reFlags');
      var textInput = root.querySelector('#reText');
      var preview = root.querySelector('#rePreview');
      var matchesEl = root.querySelector('#reMatches');
      var count = root.querySelector('#reCount');
      var replacement = root.querySelector('#reReplacement');
      var replaceOut = root.querySelector('#reReplaceOut');

      patternInput.value = store.draft('regexPattern');
      ui.bindDraft(textInput, 'regex');

      function safeEscape(value) {
        return esc(value);
      }

      function showError(message) {
        preview.classList.add('is-error');
        preview.innerHTML = '<span>' + safeEscape(message) + '</span>';
        matchesEl.innerHTML = '<div class="match-empty">正则有误，暂无法匹配。</div>';
        count.textContent = '—';
      }

      function highlight(text, matches) {
        var html = '';
        var cursor = 0;
        matches.forEach(function (match) {
          var start = match.index;
          var end = start + match[0].length;
          html += safeEscape(text.slice(cursor, start));
          html += '<mark>' + safeEscape(match[0] || '∅') + '</mark>';
          cursor = end;
        });
        html += safeEscape(text.slice(cursor));
        return html;
      }

      function renderMatches(matches) {
        if (!matches.length) {
          matchesEl.innerHTML = '<div class="match-empty">没有匹配。</div>';
          return;
        }
        matchesEl.innerHTML = matches.slice(0, 100).map(function (match, index) {
          var groups = match.slice(1).map(function (group, groupIndex) {
            if (group == null) return '';
            return '<span class="group">$' + (groupIndex + 1) + ' = ' + safeEscape(group) + '</span>';
          }).join('');
          return '<div class="match-item">' +
            '<span class="idx">' + String(index + 1).padStart(2, '0') + '</span>' +
            '<span class="txt">' + safeEscape(match[0] || '∅') +
              '<span class="group">@ ' + match.index + '</span>' + groups +
            '</span>' +
          '</div>';
        }).join('');
      }

      function run() {
        var pattern = patternInput.value;
        var flags = flagsInput.value.trim();

        replaceOut.hidden = true;

        if (!pattern) {
          preview.classList.remove('is-error');
          preview.innerHTML = '<span class="hint">输入正则表达式后开始实时匹配</span>';
          matchesEl.innerHTML = '';
          count.textContent = '';
          return;
        }

        if (!/^[gimsuyd]*$/.test(flags)) {
          showError('修饰符只能包含 g i m s u y d');
          return;
        }

        try {
          new RegExp(pattern, flags);
        } catch (error) {
          showError('正则错误：' + (error.message || '语法不正确'));
          return;
        }

        preview.classList.remove('is-error');

        var text = textInput.value;
        if (!text) {
          preview.innerHTML = '<span class="hint">再输入一段测试文本</span>';
          matchesEl.innerHTML = '';
          count.textContent = '';
          return;
        }

        var global = new RegExp(pattern, flags.indexOf('g') > -1 ? flags : flags + 'g');
        var matches = [];
        var match;
        var guard = 0;
        global.lastIndex = 0;

        while ((match = global.exec(text)) !== null) {
          matches.push(match);
          guard += 1;
          if (guard >= 500) break;
          if (match[0] === '') global.lastIndex += 1;
        }

        preview.innerHTML = highlight(text, matches);
        renderMatches(matches);
        count.textContent = matches.length + (guard >= 500 ? '+' : '') + ' 处匹配';

        if (matches.length && replacement.value) {
          try {
            replaceOut.hidden = false;
            replaceOut.textContent = text.replace(new RegExp(pattern, flags.indexOf('g') > -1 ? flags : flags + 'g'), replacement.value);
          } catch (error) {
            replaceOut.hidden = true;
          }
        }
      }

      var liveRun = ui.debounce(run, 120);

      patternInput.addEventListener('input', function () {
        store.setDraft('regexPattern', patternInput.value);
        liveRun();
      });
      flagsInput.addEventListener('input', liveRun);
      textInput.addEventListener('input', liveRun);

      root.addEventListener('click', function (event) {
        var chip = event.target.closest('[data-quick]');
        if (chip) {
          var item = QUICK[Number(chip.getAttribute('data-quick'))];
          patternInput.value = item.pattern;
          flagsInput.value = item.flags;
          store.setDraft('regexPattern', item.pattern);
          run();
          return;
        }

        var button = event.target.closest('[data-act]');
        if (!button) return;
        var action = button.getAttribute('data-act');

        if (action === 'replace') {
          if (!patternInput.value) {
            ui.toast('先输入正则表达式', 'err');
            return;
          }
          if (!textInput.value) {
            ui.toast('先输入测试文本', 'err');
            return;
          }
          try {
            var flags = flagsInput.value.trim();
            var re = new RegExp(patternInput.value, flags.indexOf('g') > -1 ? flags : flags + 'g');
            replaceOut.hidden = false;
            replaceOut.textContent = textInput.value.replace(re, replacement.value);
          } catch (error) {
            replaceOut.hidden = true;
            ui.toast(error.message || '替换失败', 'err');
          }
        } else if (action === 'copy-code') {
          if (!patternInput.value) {
            ui.toast('先输入正则表达式', 'err');
            return;
          }
          ui.copy('new RegExp(' + JSON.stringify(patternInput.value) + ', ' + JSON.stringify(flagsInput.value.trim()) + ')', '正则代码已复制');
        }
      });

      run();
    }
  });
})();
