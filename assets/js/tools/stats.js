(function () {
  'use strict';

  var ui = DTB.ui;

  var SAMPLE = 'DevToolbox 是一个开发者工具箱。\n可以在浏览器里完成 JSON 格式化、哈希计算、文本处理等日常任务。\n\n把常用的小工具收在同一个页面里，随用随开。';

  DTB.registerTool({
    id: 'stats',
    name: '文本统计',
    desc: '统计字符、词数、行数、段落、字节与阅读时长。',
    keywords: ['统计', '字数', '字符数', '词数', '行数', '字节', '阅读时间', 'count', 'stats'],
    render: function (root) {
      root.innerHTML = '' +
        '<div class="split">' +
          '<section class="pane">' +
            '<div class="pane-head"><span class="pane-label">文本</span>' +
              '<div class="pane-actions">' +
                '<button class="btn btn-ghost btn-sm" type="button" data-act="sample">示例</button>' +
                '<button class="btn btn-ghost btn-sm" type="button" data-act="clear">清空</button>' +
              '</div>' +
            '</div>' +
            '<div class="pane-body"><textarea class="codearea" id="statsInput" spellcheck="false" placeholder="粘贴需要统计的文本"></textarea></div>' +
          '</section>' +
          '<section class="pane">' +
            '<div class="pane-head"><span class="pane-label">统计</span></div>' +
            '<div class="pane-body"><div class="stat-grid" id="statsGrid"></div></div>' +
          '</section>' +
        '</div>';

      var input = root.querySelector('#statsInput');
      var grid = root.querySelector('#statsGrid');

      function update() {
        var value = input.value;
        var chars = Array.from(value).length;
        var compact = Array.from(value.replace(/\s/g, '')).length;
        var lines = value ? value.split(/\r\n?|\n/).length : 0;
        var paragraphs = value.trim() ? value.trim().split(/\n\s*\n/).filter(function (item) { return item.trim(); }).length : 0;
        var cjk = (value.match(/[\u4e00-\u9fff]/g) || []).length;
        var latinWords = (value.match(/[A-Za-z0-9_'-]+/g) || []).length;
        var words = latinWords + cjk;
        var bytes = new TextEncoder().encode(value).length;
        var minutes = chars ? Math.max(1, Math.ceil(cjk / 300 + latinWords / 200)) : 0;

        var cells = [
          ['字符', chars],
          ['非空白字符', compact],
          ['词', words],
          ['行', lines],
          ['段落', paragraphs],
          ['中文', cjk],
          ['字节', bytes],
          ['阅读时长', minutes ? minutes + ' 分钟' : '0 分钟']
        ];

        grid.innerHTML = cells.map(function (cell) {
          return '<div class="stat-cell"><b>' + cell[1] + '</b><span>' + cell[0] + '</span></div>';
        }).join('');
      }

      var saved = ui.bindDraft(input, 'stats', update);
      if (!saved) input.value = SAMPLE;
      update();

      input.addEventListener('input', update);

      root.addEventListener('click', function (event) {
        var button = event.target.closest('[data-act]');
        if (!button) return;
        var action = button.getAttribute('data-act');
        if (action === 'sample') {
          input.value = SAMPLE;
          DTB.store.setDraft('stats', input.value);
          update();
        } else if (action === 'clear') {
          input.value = '';
          DTB.store.clearDraft('stats');
          update();
          input.focus();
        }
      });
    }
  });
})();
