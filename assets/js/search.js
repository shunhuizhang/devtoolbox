(function () {
  'use strict';

  function lower(value) {
    return String(value == null ? '' : value).toLowerCase();
  }

  function toolScore(tool, q) {
    var name = lower(tool.name);
    var desc = lower(tool.desc);
    var keywords = (tool.keywords || []).map(lower);
    if (name.indexOf(q) === 0) return 0;
    if (name.indexOf(q) > -1) return 1;
    if (keywords.some(function (k) { return k.indexOf(q) === 0; })) return 2;
    if (keywords.some(function (k) { return k.indexOf(q) > -1; })) return 3;
    if (desc.indexOf(q) > -1) return 4;
    return -1;
  }

  function snippetScore(snippet, q) {
    var title = lower(snippet.title);
    var content = lower(snippet.content);
    var tags = (snippet.tags || []).map(lower);
    if (title.indexOf(q) === 0) return 1;
    if (title.indexOf(q) > -1) return 2;
    if (tags.some(function (t) { return t.indexOf(q) > -1; })) return 3;
    if (content.indexOf(q) > -1) return 4;
    return -1;
  }

  function query(raw) {
    var q = lower(raw).trim();
    if (!q) return [];
    var results = [];

    DTB.tools.forEach(function (tool) {
      var score = toolScore(tool, q);
      if (score > -1) results.push({ type: 'tool', score: score, tool: tool });
    });

    DTB.store.snippets().forEach(function (snippet) {
      var score = snippetScore(snippet, q);
      if (score > -1) results.push({ type: 'snippet', score: score + 0.5, snippet: snippet });
    });

    results.sort(function (a, b) { return a.score - b.score; });
    return results.slice(0, 10);
  }

  DTB.search = { query: query };
})();
