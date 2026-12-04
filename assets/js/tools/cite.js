(function () {
  'use strict';

  var ui = DTB.ui;

  function splitAuthors(raw) {
    return raw.split(/[;；,，]/).map(function (name) {
      return name.trim();
    }).filter(Boolean);
  }

  function isAscii(name) {
    return /^[\x00-\x7F]+$/.test(name);
  }

  function apaAuthor(name) {
    if (!isAscii(name)) return name;
    var parts = name.split(/\s+/);
    if (parts.length === 1) return name;
    var last = parts.pop();
    var initials = parts.map(function (part) {
      return part.charAt(0).toUpperCase() + '.';
    }).join(' ');
    return last + ', ' + initials;
  }

  function mlaAuthor(name) {
    if (!isAscii(name)) return name;
    var parts = name.split(/\s+/);
    if (parts.length === 1) return name;
    var last = parts.pop();
    return last + ', ' + parts.join(' ');
  }

  DTB.registerTool({
    id: 'cite',
    name: '文献引用生成',
    desc: '按 APA 7、MLA 9 与 GB/T 7714 生成期刊、图书和网页引用，写论文时直接复制。',
    keywords: ['论文', '引用', '参考文献', '文献', 'APA', 'MLA', 'GB/T', 'citation', 'reference'],
    render: function (root) {
      root.innerHTML = '' +
        '<div class="split">' +
          '<section class="pane">' +
            '<div class="pane-head"><span class="pane-label">文献信息</span></div>' +
            '<div class="pane-body">' +
              '<label class="field-inline">类型' +
                '<select class="input" id="citeType">' +
                  '<option value="journal">期刊论文</option>' +
                  '<option value="book">图书</option>' +
                  '<option value="web">网页 / 报告</option>' +
                '</select>' +
              '</label>' +
              '<label class="field-inline" style="margin-top:10px">作者（逗号分隔）' +
                '<input class="input" id="citeAuthors" type="text" value="张伟, 李娜">' +
              '</label>' +
              '<label class="field-inline" style="margin-top:10px">标题' +
                '<input class="input" id="citeTitle" type="text" value="大学生学习行为与时间管理研究">' +
              '</label>' +
              '<label class="field-inline" style="margin-top:10px"><span id="citeContainerLabel">期刊</span>' +
                '<input class="input" id="citeContainer" type="text" value="中国教育研究">' +
              '</label>' +
              '<label class="field-inline" style="margin-top:10px">年份' +
                '<input class="input code" id="citeYear" type="number" value="2024" style="width:100px">' +
              '</label>' +
              '<div class="toolbar-row" style="margin-top:10px">' +
                '<label class="field-inline">卷 <input class="input code" id="citeVolume" type="text" value="12" style="width:70px"></label>' +
                '<label class="field-inline">期 <input class="input code" id="citeIssue" type="text" value="3" style="width:60px"></label>' +
                '<label class="field-inline">页码 <input class="input code" id="citePages" type="text" value="45-52" style="width:90px"></label>' +
              '</div>' +
              '<label class="field-inline" style="margin-top:10px">DOI / URL' +
                '<input class="input" id="citeLink" type="text" placeholder="https://doi.org/... 或网页地址">' +
              '</label>' +
              '<p class="hint">英文作者按「姓, 名首字母」处理；中文作者保持原样。输出为通用格式，具体投稿请以期刊要求为准。</p>' +
            '</div>' +
          '</section>' +
          '<section class="pane">' +
            '<div class="pane-head"><span class="pane-label">三种引用格式</span></div>' +
            '<div class="pane-body" id="citeOutput"></div>' +
          '</section>' +
        '</div>';

      var type = root.querySelector('#citeType');
      var authors = root.querySelector('#citeAuthors');
      var title = root.querySelector('#citeTitle');
      var container = root.querySelector('#citeContainer');
      var containerLabel = root.querySelector('#citeContainerLabel');
      var year = root.querySelector('#citeYear');
      var volume = root.querySelector('#citeVolume');
      var issue = root.querySelector('#citeIssue');
      var pages = root.querySelector('#citePages');
      var link = root.querySelector('#citeLink');
      var output = root.querySelector('#citeOutput');

      function build() {
        var mode = type.value;
        var names = splitAuthors(authors.value);
        var t = title.value.trim() || '（未命名）';
        var c = container.value.trim();
        var y = year.value.trim() || 'n.d.';
        var vol = volume.value.trim();
        var no = issue.value.trim();
        var pp = pages.value.trim();
        var url = link.value.trim();

        var apaNames = names.map(apaAuthor);
        var apaAuthors = apaNames.length <= 1
          ? (apaNames[0] || '')
          : apaNames.slice(0, -1).join(', ') + ', & ' + apaNames[apaNames.length - 1];

        var mlaNames = names.map(mlaAuthor);
        var mlaAuthors = mlaNames.length <= 1
          ? (mlaNames[0] || '')
          : mlaNames.length === 2
            ? mlaNames[0] + ', and ' + mlaNames[1]
            : mlaNames.slice(0, -1).join(', ') + ', and ' + mlaNames[mlaNames.length - 1];

        var gbtAuthors = names.join(', ');

        var apa = apaAuthors + ' (' + y + '). ' + t + '. ';
        var mla = mlaAuthors + '. "' + t + '." ';
        var gbt = gbtAuthors + '. ' + t;

        if (mode === 'journal') {
          apa += c + (vol ? ', ' + vol : '') + (no ? '(' + no + ')' : '') + (pp ? ', ' + pp : '') + '.';
          mla += c + (vol ? ', vol. ' + vol : '') + (no ? ', no. ' + no : '') + ', ' + y + (pp ? ', pp. ' + pp : '') + '.';
          gbt += '[J]. ' + c + ', ' + y + (vol ? ', ' + vol : '') + (no ? '(' + no + ')' : '') + (pp ? ': ' + pp : '') + '.';
        } else if (mode === 'book') {
          apa += c + '.';
          mla += c + ', ' + y + '.';
          gbt += '[M]. ' + c + ', ' + y + '.';
        } else {
          apa += c + '. ' + (url || '');
          mla += c + ', ' + y + ', ' + (url || '') + '.';
          gbt += '[EB/OL]. ' + y + '. ' + (url || '') + '.';
        }

        if (url && mode !== 'web') {
          if (/^10\./.test(url)) {
            apa += ' https://doi.org/' + url;
            mla += ' https://doi.org/' + url;
            gbt += ' DOI:' + url + '.';
          } else {
            apa += ' ' + url;
            mla += ' ' + url;
            gbt += ' ' + url;
          }
        }

        return [
          { name: 'APA 7', text: apa.replace(/\s+/g, ' ').trim() },
          { name: 'MLA 9', text: mla.replace(/\s+/g, ' ').trim() },
          { name: 'GB/T 7714', text: gbt.replace(/\s+/g, ' ').trim() }
        ];
      }

      function render() {
        containerLabel.textContent = type.value === 'journal' ? '期刊' : type.value === 'book' ? '出版社' : '网站 / 机构';
        var list = build();
        output.innerHTML = list.map(function (item, index) {
          return '<div class="cite-block">' +
            '<div class="cite-head"><span>' + item.name + '</span>' +
              '<button class="btn btn-ghost btn-sm" type="button" data-copy="' + index + '">复制</button>' +
            '</div>' +
            '<p class="cite-text">' + ui.escape(item.text) + '</p>' +
          '</div>';
        }).join('');
      }

      Array.prototype.forEach.call(root.querySelectorAll('input, select'), function (node) {
        node.addEventListener('input', render);
        node.addEventListener('change', render);
      });

      root.addEventListener('click', function (event) {
        var button = event.target.closest('[data-copy]');
        if (!button) return;
        var list = build();
        var item = list[Number(button.getAttribute('data-copy'))];
        if (item) ui.copy(item.text, item.name + ' 引用已复制');
      });

      render();
    }
  });
})();
