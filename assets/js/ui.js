(function () {
  'use strict';

  var PATHS = {
    braces: '<path d="M8 4c-2 0-3 1-3 3v2c0 1-1 1.5-2 1.5v3C4 13.5 5 14 5 15v2c0 2 1 3 3 3"/><path d="M16 4c2 0 3 1 3 3v2c0 1 1 1.5 2 1.5v3c-1 0-2 .5-2 1.5v2c0 2-1 3-3 3"/>',
    shuffle: '<path d="M3 7h3l3 4 3-4h3"/><path d="M3 17h3l3-4 3 4h3"/><path d="M18 4l3 3-3 3"/><path d="M18 14l3 3-3 3"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    type: '<path d="M4 20l7-16 7 16"/><path d="M7.5 13h9"/>',
    asterisk: '<path d="M12 4v16"/><path d="M5 7.5l14 9"/><path d="M19 7.5l-14 9"/>',
    bookmark: '<path d="M6 4h12v17l-6-4-6 4z"/>',
    palette: '<circle cx="12" cy="12" r="9"/><circle cx="8" cy="10" r="1"/><circle cx="12" cy="7.5" r="1"/><circle cx="16" cy="10" r="1"/><path d="M12.5 21c-1.7 0-2.2-1.3-1.4-2.4.7-1 .2-2.1-1.1-2.1"/>',
    star: '<path d="M12 3.6l2.6 5.2 5.8.8-4.2 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.2-4.1 5.8-.8z"/>',
    starFill: '<path d="M12 3.6l2.6 5.2 5.8.8-4.2 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.2-4.1 5.8-.8z" fill="currentColor"/>',
    copy: '<rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h10"/>',
    download: '<path d="M12 3v12"/><path d="M7 10l5 5 5-5"/><path d="M4 20h16"/>',
    trash: '<path d="M4 7h16"/><path d="M9 7V4h6v3"/><path d="M6 7l1 14h10l1-14"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    close: '<path d="M6 6l12 12M18 6L6 18"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/>',
    check: '<path d="M4 12.5l5 5L20 6.5"/>',
    alert: '<path d="M12 4l9 16H3z"/><path d="M12 10v4M12 17h.01"/>',
    arrowRight: '<path d="M4 12h15"/><path d="M13 6l6 6-6 6"/>',
    swap: '<path d="M4 8h13"/><path d="M13 4l4 4-4 4"/><path d="M20 16H7"/><path d="M11 12l-4 4 4 4"/>',
    reset: '<path d="M4 4v6h6"/><path d="M5.5 15a7 7 0 1 0 .6-6.4L4 10"/>',
    play: '<path d="M7 4.5l12 7.5-12 7.5z"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
    moon: '<path d="M21 12.8A8.5 8.5 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>',
    monitor: '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/>',
    chevronRight: '<path d="M9 5l7 7-7 7"/>',
    code: '<path d="M9 6l-6 6 6 6"/><path d="M15 6l6 6-6 6"/>'
  };

  function icon(name, className) {
    var path = PATHS[name] || PATHS.code;
    return '<svg class="' + (className || '') + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + path + '</svg>';
  }

  function escapeHtml(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function toast(message, kind) {
    var region = document.getElementById('toastRegion');
    if (!region) return;
    var node = document.createElement('div');
    node.className = 'toast' + (kind === 'err' ? ' is-err' : '');
    node.textContent = message;
    region.appendChild(node);
    window.setTimeout(function () {
      if (node.parentNode) node.parentNode.removeChild(node);
    }, 2400);
  }

  function fallbackCopy(text) {
    var area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', 'readonly');
    area.style.position = 'fixed';
    area.style.top = '-9999px';
    area.style.opacity = '0';
    document.body.appendChild(area);
    area.select();
    var ok = false;
    try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
    document.body.removeChild(area);
    return ok;
  }

  function copy(text, successMessage) {
    var content = String(text == null ? '' : text);
    return new Promise(function (resolve) {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(content).then(function () {
          toast(successMessage || '已复制到剪贴板');
          resolve(true);
        }).catch(function () {
          if (fallbackCopy(content)) {
            toast(successMessage || '已复制到剪贴板');
            resolve(true);
          } else {
            toast('复制失败，请手动选择文本', 'err');
            resolve(false);
          }
        });
      } else if (fallbackCopy(content)) {
        toast(successMessage || '已复制到剪贴板');
        resolve(true);
      } else {
        toast('复制失败，请手动选择文本', 'err');
        resolve(false);
      }
    });
  }

  function download(filename, content, mime) {
    var blob = new Blob([content], { type: mime || 'text/plain;charset=utf-8' });
    var url = URL.createObjectURL(blob);
    var link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
    toast('已导出 ' + filename);
  }

  function debounce(fn, wait) {
    var timer = null;
    return function () {
      var args = arguments;
      var self = this;
      window.clearTimeout(timer);
      timer = window.setTimeout(function () { fn.apply(self, args); }, wait);
    };
  }

  function formatBytes(bytes) {
    if (!bytes) return '0 B';
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / 1024 / 1024).toFixed(2) + ' MB';
  }

  function emptyState(title, desc) {
    return '<div class="empty"><strong>' + escapeHtml(title) + '</strong>' + escapeHtml(desc) + '</div>';
  }

  function bindDraft(node, toolId, onChange) {
    var saved = DTB.store.draft(toolId);
    if (saved) node.value = saved;
    node.addEventListener('input', debounce(function () {
      DTB.store.setDraft(toolId, node.value);
      if (onChange) onChange();
    }, 220));
    return saved;
  }

  window.DTB = window.DTB || {};
  DTB.ui = {
    icon: icon,
    escape: escapeHtml,
    toast: toast,
    copy: copy,
    download: download,
    debounce: debounce,
    formatBytes: formatBytes,
    emptyState: emptyState,
    bindDraft: bindDraft
  };
})();
