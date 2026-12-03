(function () {
  'use strict';

  var PREFIX = 'dtb:';

  function read(key, fallback) {
    try {
      var raw = localStorage.getItem(PREFIX + key);
      return raw === null ? fallback : JSON.parse(raw);
    } catch (e) {
      return fallback;
    }
  }

  function write(key, value) {
    try {
      localStorage.setItem(PREFIX + key, JSON.stringify(value));
      return true;
    } catch (e) {
      return false;
    }
  }

  function remove(key) {
    try { localStorage.removeItem(PREFIX + key); } catch (e) { /* 忽略 */ }
  }

  function asArray(value) {
    return Array.isArray(value) ? value : [];
  }

  var store = {
    get: read,
    set: write,
    remove: remove,

    favorites: function () {
      return asArray(read('favorites', []));
    },

    isFavorite: function (id) {
      return store.favorites().indexOf(id) !== -1;
    },

    toggleFavorite: function (id) {
      var list = store.favorites();
      var index = list.indexOf(id);
      if (index > -1) list.splice(index, 1);
      else list.push(id);
      write('favorites', list);
      return index === -1;
    },

    recent: function () {
      return asArray(read('recent', [])).filter(function (item) {
        return item && typeof item.id === 'string';
      });
    },

    addRecent: function (id) {
      var list = store.recent().filter(function (item) {
        return item.id !== id;
      });
      list.unshift({ id: id, at: Date.now() });
      write('recent', list.slice(0, 8));
    },

    clearRecent: function () {
      write('recent', []);
    },

    snippets: function () {
      return asArray(read('snippets', [])).filter(function (item) {
        return item && typeof item.content === 'string';
      });
    },

    saveSnippets: function (list) {
      return write('snippets', list);
    },

    theme: function () {
      var value = read('theme', 'system');
      return value === 'light' || value === 'dark' ? value : 'system';
    },

    setTheme: function (value) {
      write('theme', value);
    },

    draft: function (id) {
      var value = read('draft:' + id, '');
      return typeof value === 'string' ? value : '';
    },

    setDraft: function (id, text) {
      write('draft:' + id, text);
    },

    clearDraft: function (id) {
      remove('draft:' + id);
    },

    color: function () {
      var value = read('color', '#F2B544');
      return typeof value === 'string' ? value : '#F2B544';
    },

    setColor: function (value) {
      write('color', value);
    },

    usage: function () {
      var bytes = 0;
      try {
        for (var i = 0; i < localStorage.length; i++) {
          var key = localStorage.key(i);
          if (key && key.indexOf(PREFIX) === 0) {
            bytes += key.length + (localStorage.getItem(key) || '').length;
          }
        }
      } catch (e) { /* 忽略读取失败 */ }
      return bytes * 2;
    }
  };

  window.DTB = window.DTB || {};
  DTB.store = store;
  DTB.tools = DTB.tools || [];
  DTB.registerTool = function (tool) {
    DTB.tools.push(tool);
  };
})();
