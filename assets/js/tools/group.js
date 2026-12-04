(function () {
  'use strict';

  var ui = DTB.ui;

  function shuffle(list) {
    var array = list.slice();
    for (var i = array.length - 1; i > 0; i--) {
      var buffer = new Uint32Array(1);
      crypto.getRandomValues(buffer);
      var j = buffer[0] % (i + 1);
      var temp = array[i];
      array[i] = array[j];
      array[j] = temp;
    }
    return array;
  }

  DTB.registerTool({
    id: 'group',
    name: '随机分组',
    desc: '把名单随机打乱并按组数或每组人数分组，适合课堂讨论、小组作业与活动抽签。',
    keywords: ['随机', '分组', '抽签', '团队', '小组', '课堂', 'group', 'random', 'team'],
    render: function (root) {
      root.innerHTML = '' +
        '<div class="split">' +
          '<section class="pane">' +
            '<div class="pane-head"><span class="pane-label">名单与规则</span>' +
              '<div class="pane-actions"><button class="btn btn-ghost btn-sm" type="button" data-act="clear">清空</button></div>' +
            '</div>' +
            '<div class="pane-body">' +
              '<textarea class="codearea" id="groupNames" rows="11" spellcheck="false" placeholder="每行一个名字"></textarea>' +
              '<div class="toolbar-row" style="margin-top:12px">' +
                '<label class="field-inline">方式' +
                  '<select class="input" id="groupMode">' +
                    '<option value="count">按组数</option>' +
                    '<option value="size">按每组人数</option>' +
                  '</select>' +
                '</label>' +
                '<label class="field-inline"><span id="groupCountLabel">组数</span>' +
                  '<input class="input code" id="groupCount" type="number" min="1" max="50" value="4" style="width:70px">' +
                '</label>' +
              '</div>' +
              '<div class="toolbar-row" style="margin-top:12px">' +
                '<button class="btn btn-primary" type="button" data-act="run">' + ui.icon('shuffle') + '随机分组</button>' +
              '</div>' +
              '<p class="hint">名字可用换行、逗号或顿号分隔；每次点击都会重新打乱。</p>' +
            '</div>' +
          '</section>' +
          '<section class="pane">' +
            '<div class="pane-head"><span class="pane-label">分组结果</span>' +
              '<div class="pane-actions"><button class="btn btn-ghost btn-sm" type="button" data-act="copy">复制结果</button></div>' +
            '</div>' +
            '<div class="pane-body"><div class="group-result" id="groupResult"></div></div>' +
            '<div class="pane-foot"><span id="groupMeta"></span></div>' +
          '</section>' +
        '</div>';

      var names = root.querySelector('#groupNames');
      var mode = root.querySelector('#groupMode');
      var count = root.querySelector('#groupCount');
      var countLabel = root.querySelector('#groupCountLabel');
      var result = root.querySelector('#groupResult');
      var meta = root.querySelector('#groupMeta');
      var groups = [];

      names.value = '张伟\n王芳\n李娜\n刘洋\n陈晨\n杨帆\n赵敏\n周杰\n吴桐\n徐蕾\n孙浩\n马欣';

      function parseNames() {
        return names.value.split(/[\n,，;；、]+/).map(function (name) {
          return name.trim();
        }).filter(Boolean);
      }

      function split(list) {
        var n = Math.max(1, Number(count.value) || 1);
        var groups = [];

        if (mode.value === 'count') {
          var groupCount = Math.min(n, list.length);
          for (var i = 0; i < groupCount; i++) groups.push([]);
          list.forEach(function (name, index) {
            groups[index % groupCount].push(name);
          });
        } else {
          for (var j = 0; j < list.length; j += n) {
            groups.push(list.slice(j, j + n));
          }
        }
        return groups;
      }

      function paint(list) {
        if (!list.length) {
          result.innerHTML = '<p class="hint">添加名单后点击「随机分组」。</p>';
          meta.textContent = '';
          return;
        }
        result.innerHTML = list.map(function (members, index) {
          return '<div class="group-card">' +
            '<h3>第 ' + (index + 1) + ' 组<span>' + members.length + ' 人</span></h3>' +
            '<div class="group-members">' + members.map(function (name) {
              return '<span>' + ui.escape(name) + '</span>';
            }).join('') + '</div>' +
          '</div>';
        }).join('');
        meta.textContent = list.length + ' 组 · ' + parseNames().length + ' 人';
      }

      function run() {
        var list = parseNames();
        if (!list.length) {
          ui.toast('请先输入名单', 'err');
          return;
        }
        groups = split(shuffle(list));
        paint(groups);
      }

      mode.addEventListener('change', function () {
        countLabel.textContent = mode.value === 'count' ? '组数' : '每组人数';
      });

      root.addEventListener('click', function (event) {
        var button = event.target.closest('[data-act]');
        if (!button) return;
        var action = button.getAttribute('data-act');
        if (action === 'run') run();
        else if (action === 'clear') {
          names.value = '';
          groups = [];
          paint([]);
          names.focus();
        } else if (action === 'copy') {
          if (!groups.length) {
            ui.toast('还没有分组结果');
            return;
          }
          ui.copy(groups.map(function (members, index) {
            return '第 ' + (index + 1) + ' 组：' + members.join('、');
          }).join('\n'), '分组结果已复制');
        }
      });

      run();
    }
  });
})();
