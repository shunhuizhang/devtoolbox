(function () {
  'use strict';

  var ui = DTB.ui;
  var store = DTB.store;

  function esc(value) {
    return ui.escape(value);
  }

  function genId() {
    return 's' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  }

  function parseTags(value) {
    var seen = {};
    return value.split(/[,，]/).map(function (tag) {
      return tag.trim();
    }).filter(function (tag) {
      if (!tag || seen[tag]) return false;
      seen[tag] = true;
      return true;
    }).slice(0, 5);
  }

  function dateText(timestamp) {
    var date = new Date(timestamp);
    if (isNaN(date.getTime())) return '';
    var pad = function (n) { return String(n).padStart(2, '0'); };
    return date.getFullYear() + '-' + pad(date.getMonth() + 1) + '-' + pad(date.getDate()) +
      ' ' + pad(date.getHours()) + ':' + pad(date.getMinutes());
  }

  DTB.registerTool({
    id: 'snippets',
    name: '片段收藏',
    desc: '保存常用代码、命令和正则，支持标签筛选、搜索与 JSON 备份。',
    keywords: ['snippet', '片段', '收藏', '代码', '命令', 'sql', '备份', '导入', '导出'],
    render: function (root) {
      var query = '';
      var activeTag = '';
      var editingId = null;

      root.innerHTML = '' +
        '<div class="snippet-toolbar">' +
          '<input class="input" id="snSearch" type="search" autocomplete="off" placeholder="搜索标题、内容或标签">' +
          '<div class="tag-filter" id="snTags"></div>' +
          '<span class="push"></span>' +
          '<button class="btn btn-primary" type="button" data-act="new">新建片段</button>' +
          '<button class="btn" type="button" data-act="export">导出</button>' +
          '<button class="btn" type="button" data-act="import">导入</button>' +
          '<input type="file" id="snFile" accept="application/json,.json" hidden>' +
        '</div>' +
        '<form class="snippet-editor" id="snEditor" novalidate hidden>' +
          '<div class="editor-grid">' +
            '<label>标题<input class="input" id="snTitle" maxlength="80" placeholder="例如：手机号校验"></label>' +
            '<label>语言<input class="input code" id="snLang" maxlength="20" placeholder="js / sql / bash"></label>' +
            '<label class="span2">标签<input class="input" id="snTagsInput" placeholder="逗号分隔，最多 5 个"></label>' +
            '<label class="span2">内容<textarea class="codearea" id="snContent" placeholder="粘贴常用片段"></textarea></label>' +
          '</div>' +
          '<div class="toolbar-row">' +
            '<button class="btn btn-primary" type="submit" data-primary>保存片段</button>' +
            '<button class="btn" type="button" data-act="cancel">取消</button>' +
            '<span class="hint" id="snEditorMode"></span>' +
          '</div>' +
        '</form>' +
        '<div class="snippet-list" id="snList"></div>';

      var search = root.querySelector('#snSearch');
      var tagWrap = root.querySelector('#snTags');
      var list = root.querySelector('#snList');
      var editor = root.querySelector('#snEditor');
      var titleInput = root.querySelector('#snTitle');
      var langInput = root.querySelector('#snLang');
      var tagsInput = root.querySelector('#snTagsInput');
      var contentInput = root.querySelector('#snContent');
      var modeText = root.querySelector('#snEditorMode');
      var fileInput = root.querySelector('#snFile');

      function allSnippets() {
        return store.snippets().slice().sort(function (a, b) {
          return (b.updatedAt || 0) - (a.updatedAt || 0);
        });
      }

      function visibleSnippets() {
        var q = query.trim().toLowerCase();
        return allSnippets().filter(function (snippet) {
          if (activeTag && (snippet.tags || []).indexOf(activeTag) === -1) return false;
          if (!q) return true;
          return (snippet.title || '').toLowerCase().indexOf(q) > -1 ||
            (snippet.content || '').toLowerCase().indexOf(q) > -1 ||
            (snippet.lang || '').toLowerCase().indexOf(q) > -1 ||
            (snippet.tags || []).some(function (tag) { return tag.toLowerCase().indexOf(q) > -1; });
        });
      }

      function renderTags() {
        var tags = [];
        allSnippets().forEach(function (snippet) {
          (snippet.tags || []).forEach(function (tag) {
            if (tags.indexOf(tag) === -1) tags.push(tag);
          });
        });
        if (activeTag && tags.indexOf(activeTag) === -1) activeTag = '';

        if (!tags.length) {
          tagWrap.innerHTML = '';
          return;
        }

        tagWrap.innerHTML = '<button class="chip' + (activeTag ? '' : ' is-on') + '" type="button" data-tag="">全部</button>' +
          tags.map(function (tag) {
            return '<button class="chip' + (tag === activeTag ? ' is-on' : '') + '" type="button" data-tag="' + esc(tag) + '">' + esc(tag) + '</button>';
          }).join('');
      }

      function renderList() {
        var items = visibleSnippets();
        var total = store.snippets().length;

        if (!items.length) {
          list.innerHTML = total
            ? ui.emptyState('没有匹配的片段', '换个关键词，或点「全部」清除标签筛选。')
            : ui.emptyState('还没有片段', '把常用的正则、命令或 SQL 存在这里，Ctrl K 也能直接搜到。');
          return;
        }

        list.innerHTML = '';
        items.forEach(function (snippet) {
          var article = document.createElement('article');
          article.className = 'snippet';
          article.setAttribute('data-id', snippet.id);

          var tags = (snippet.tags || []).map(function (tag) {
            return '<span class="tag">#' + esc(tag) + '</span>';
          }).join('');

          article.innerHTML = '<header>' +
            '<div><h3>' + esc(snippet.title || '未命名片段') + '</h3>' +
              '<div class="snippet-meta">' +
                (snippet.lang ? '<span class="badge">' + esc(snippet.lang) + '</span>' : '') +
                tags +
              '</div>' +
            '</div>' +
            '<div class="snippet-actions">' +
              '<button class="btn btn-ghost btn-sm" type="button" data-act="copy" aria-label="复制片段">' + ui.icon('copy') + '</button>' +
              '<button class="btn btn-ghost btn-sm" type="button" data-act="edit" aria-label="编辑片段">' + ui.icon('code') + '</button>' +
              '<button class="btn btn-ghost btn-sm btn-danger" type="button" data-act="delete" aria-label="删除片段">' + ui.icon('trash') + '</button>' +
            '</div>' +
          '</header>' +
          '<pre></pre>' +
          '<footer><span>' + dateText(snippet.updatedAt || snippet.createdAt) + '</span><span>' + snippet.content.length + ' 字符</span></footer>';

          article.querySelector('pre').textContent = snippet.content;
          list.appendChild(article);
        });
      }

      function openEditor(snippet) {
        editingId = snippet ? snippet.id : null;
        titleInput.value = snippet ? snippet.title || '' : '';
        langInput.value = snippet ? snippet.lang || '' : '';
        tagsInput.value = snippet ? (snippet.tags || []).join(', ') : '';
        contentInput.value = snippet ? snippet.content || '' : '';
        modeText.textContent = snippet ? '正在编辑已有片段' : '新片段会保存在浏览器中';
        editor.hidden = false;
        editor.scrollIntoView({
          block: 'nearest',
          behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'
        });
        titleInput.focus();
      }

      function closeEditor() {
        editingId = null;
        editor.hidden = true;
        titleInput.value = '';
        langInput.value = '';
        tagsInput.value = '';
        contentInput.value = '';
      }

      function refresh() {
        renderTags();
        renderList();
      }

      function saveAll(listValue) {
        var ok = store.saveSnippets(listValue);
        if (!ok) {
          ui.toast('保存失败，可能是浏览器存储空间已满', 'err');
          return false;
        }
        refresh();
        if (DTB.refreshChrome) DTB.refreshChrome();
        return true;
      }

      search.addEventListener('input', function () {
        query = search.value;
        renderList();
      });

      editor.addEventListener('submit', function (event) {
        event.preventDefault();
        var title = titleInput.value.trim();
        var content = contentInput.value;
        if (!title) {
          ui.toast('给片段起一个标题', 'err');
          titleInput.focus();
          return;
        }
        if (!content.trim()) {
          ui.toast('片段内容不能为空', 'err');
          contentInput.focus();
          return;
        }

        var listValue = store.snippets().slice();
        var now = Date.now();

        if (editingId) {
          var found = false;
          listValue = listValue.map(function (snippet) {
            if (snippet.id !== editingId) return snippet;
            found = true;
            return {
              id: snippet.id,
              title: title,
              lang: langInput.value.trim(),
              tags: parseTags(tagsInput.value),
              content: content,
              createdAt: snippet.createdAt || now,
              updatedAt: now
            };
          });
          if (!found) {
            ui.toast('原片段已不存在', 'err');
            closeEditor();
            return;
          }
          ui.toast('片段已更新');
        } else {
          listValue.unshift({
            id: genId(),
            title: title,
            lang: langInput.value.trim(),
            tags: parseTags(tagsInput.value),
            content: content,
            createdAt: now,
            updatedAt: now
          });
          ui.toast('片段已保存');
        }

        if (saveAll(listValue)) closeEditor();
      });

      root.addEventListener('click', function (event) {
        var tagButton = event.target.closest('[data-tag]');
        if (tagButton) {
          activeTag = tagButton.getAttribute('data-tag');
          renderTags();
          renderList();
          return;
        }

        var article = event.target.closest('.snippet');
        var actionButton = event.target.closest('[data-act]');

        if (article && actionButton) {
          var action = actionButton.getAttribute('data-act');
          var id = article.getAttribute('data-id');
          var snippet = store.snippets().filter(function (item) { return item.id === id; })[0];
          if (!snippet) return;

          if (action === 'copy') {
            ui.copy(snippet.content, '片段已复制');
          } else if (action === 'edit') {
            openEditor(snippet);
          } else if (action === 'delete') {
            saveAll(store.snippets().filter(function (item) { return item.id !== id; }));
            if (editingId === id) closeEditor();
            ui.toast('片段已删除');
          }
          return;
        }

        if (!actionButton) return;

        if (actionButton.getAttribute('data-act') === 'new') {
          openEditor(null);
        } else if (actionButton.getAttribute('data-act') === 'cancel') {
          closeEditor();
        } else if (actionButton.getAttribute('data-act') === 'export') {
          var all = allSnippets();
          if (!all.length) {
            ui.toast('还没有可导出的片段', 'err');
            return;
          }
          var stamp = new Date().toISOString().slice(0, 10).replace(/-/g, '');
          ui.download('devtoolbox-snippets-' + stamp + '.json', JSON.stringify(all, null, 2), 'application/json;charset=utf-8');
        } else if (actionButton.getAttribute('data-act') === 'import') {
          fileInput.click();
        }
      });

      fileInput.addEventListener('change', function () {
        var file = fileInput.files && fileInput.files[0];
        if (!file) return;

        var reader = new FileReader();
        reader.onload = function () {
          try {
            var data = JSON.parse(String(reader.result));
            if (!Array.isArray(data)) throw new Error('文件内容必须是数组');
            var valid = data.filter(function (item) {
              return item && typeof item.title === 'string' && typeof item.content === 'string';
            });
            if (!valid.length) throw new Error('没有可导入的片段');

            var map = {};
            store.snippets().forEach(function (snippet) { map[snippet.id] = snippet; });
            var now = Date.now();
            valid.forEach(function (item) {
              var id = item.id || genId();
              map[id] = {
                id: id,
                title: item.title.slice(0, 80),
                lang: typeof item.lang === 'string' ? item.lang.slice(0, 20) : '',
                tags: Array.isArray(item.tags) ? item.tags.map(function (tag) { return String(tag); }).slice(0, 5) : [],
                content: item.content,
                createdAt: item.createdAt || now,
                updatedAt: item.updatedAt || now
              };
            });

            var merged = Object.keys(map).map(function (key) { return map[key]; });
            if (saveAll(merged)) ui.toast('已导入 ' + valid.length + ' 个片段');
          } catch (error) {
            ui.toast('导入失败：' + (error.message || '文件格式不正确'), 'err');
          }
          fileInput.value = '';
        };
        reader.readAsText(file);
      });

      refresh();

      if (DTB.pendingSnippet) {
        var pendingId = DTB.pendingSnippet;
        DTB.pendingSnippet = null;
        var target = store.snippets().filter(function (item) { return item.id === pendingId; })[0];
        if (target) {
          search.value = target.title || '';
          query = search.value;
          renderList();
          window.setTimeout(function () {
            var node = list.querySelector('[data-id="' + pendingId + '"]');
            if (node) {
              node.scrollIntoView({ block: 'center', behavior: 'smooth' });
              node.classList.add('is-flash');
            }
          }, 60);
        }
      }
    }
  });
})();
