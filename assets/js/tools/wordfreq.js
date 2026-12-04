(function () {
  'use strict';

  var ui = DTB.ui;

  var STOP_WORDS = {};
  'the a an and or but if then than that this these those is are was were be been being to of in on at for with from by as it its as we you they he she i not no so can will would could should do does did have has had into about up out over more most other some such only own same too very just'.split(' ').forEach(function (word) {
    STOP_WORDS[word] = true;
  });
  '的了在是我有和就不人都一一个上也很到说要去你会着没有看好自己这那为与而且但并或中被把对从'.split('').forEach(function (char) {
    STOP_WORDS[char] = true;
  });

  DTB.registerTool({
    id: 'wordfreq',
    name: '词频统计',
    desc: '统计英文单词与中文单字的出现频率，自动忽略常见停用词，适合语言学习与文本分析。',
    keywords: ['词频', '单词', '频率', '文本分析', '英语', '中文', '停用词', 'word', 'frequency'],
    render: function (root) {
      root.innerHTML = '' +
        '<div class="split">' +
          '<section class="pane">' +
            '<div class="pane-head"><span class="pane-label">文本</span></div>' +
            '<div class="pane-body">' +
              '<textarea class="codearea" id="wfInput" rows="15" spellcheck="false" placeholder="粘贴英文或中文文本"></textarea>' +
              '<div class="toolbar-row" style="margin-top:12px">' +
                '<label class="field-inline">显示前 <input class="input code" id="wfTop" type="number" min="5" max="100" value="25" style="width:70px"> 个</label>' +
                '<label class="field-inline"><input id="wfStop" type="checkbox" checked> 忽略常见停用词</label>' +
              '</div>' +
              '<p class="hint">英文按单词切分并忽略大小写；中文暂按单字统计。</p>' +
            '</div>' +
            '<div class="pane-foot"><span id="wfMeta"></span></div>' +
          '</section>' +
          '<section class="pane">' +
            '<div class="pane-head"><span class="pane-label">高频词</span></div>' +
            '<div class="pane-body"><div id="wfTable"></div></div>' +
          '</section>' +
        '</div>';

      var input = root.querySelector('#wfInput');
      var top = root.querySelector('#wfTop');
      var stop = root.querySelector('#wfStop');
      var table = root.querySelector('#wfTable');
      var meta = root.querySelector('#wfMeta');

      input.value = 'Learning a language takes time and practice. Practice every day, and the progress will surprise you.\n学习一门语言需要时间和练习，坚持每天练习，进步会超出你的想象。';

      function render() {
        var text = input.value;
        var tokens = text.match(/[A-Za-z][A-Za-z'-]*|[\u4e00-\u9fa5]/g) || [];
        var limit = Math.max(5, Math.min(100, Number(top.value) || 25));
        var counts = {};
        var total = 0;

        tokens.forEach(function (token) {
          var key = /[A-Za-z]/.test(token) ? token.toLowerCase() : token;
          if (/^[A-Za-z]/.test(token) && key.length < 2) return;
          if (stop.checked && STOP_WORDS[key]) return;
          counts[key] = (counts[key] || 0) + 1;
          total += 1;
        });

        var list = Object.keys(counts).map(function (key) {
          return { word: key, count: counts[key] };
        }).sort(function (a, b) {
          return b.count - a.count || a.word.localeCompare(b.word);
        }).slice(0, limit);

        meta.textContent = total + ' 个词 · ' + Object.keys(counts).length + ' 个不同词';

        if (!list.length) {
          table.innerHTML = '<p class="hint">输入文本后自动统计。</p>';
          return;
        }

        var max = list[0].count;
        table.innerHTML = '<table class="data-table"><thead><tr><th>#</th><th>词</th><th>次数</th><th>占比</th></tr></thead><tbody>' +
          list.map(function (item, index) {
            var percent = total ? (item.count / total * 100).toFixed(1) : '0';
            return '<tr><td class="mono">' + (index + 1) + '</td>' +
              '<td>' + ui.escape(item.word) + '</td>' +
              '<td class="mono">' + item.count + '</td>' +
              '<td><div class="freq-bar"><i style="width:' + Math.max(4, item.count / max * 100) + '%"></i><span>' + percent + '%</span></div></td></tr>';
          }).join('') +
          '</tbody></table>';
      }

      var run = ui.debounce(render, 180);
      input.addEventListener('input', run);
      top.addEventListener('input', run);
      stop.addEventListener('change', render);
      render();
    }
  });
})();
