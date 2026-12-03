(function () {
  'use strict';

  var ui = DTB.ui;

  var GROUPS = [
    {
      title: '1xx 信息',
      items: [
        [100, 'Continue', '继续发送请求的剩余部分'],
        [101, 'Switching Protocols', '按请求切换协议'],
        [102, 'Processing', '请求已收到，正在处理'],
        [103, 'Early Hints', '提前返回部分响应头']
      ]
    },
    {
      title: '2xx 成功',
      items: [
        [200, 'OK', '请求成功'],
        [201, 'Created', '资源创建成功'],
        [202, 'Accepted', '请求已接受，稍后处理'],
        [204, 'No Content', '成功但没有响应体'],
        [206, 'Partial Content', '返回部分内容（断点续传）']
      ]
    },
    {
      title: '3xx 重定向',
      items: [
        [301, 'Moved Permanently', '资源永久重定向'],
        [302, 'Found', '资源临时重定向'],
        [303, 'See Other', '用 GET 访问另一个地址'],
        [304, 'Not Modified', '资源未修改，使用缓存'],
        [307, 'Temporary Redirect', '临时重定向并保持请求方法'],
        [308, 'Permanent Redirect', '永久重定向并保持请求方法']
      ]
    },
    {
      title: '4xx 客户端错误',
      items: [
        [400, 'Bad Request', '请求参数或格式有误'],
        [401, 'Unauthorized', '未认证或凭证无效'],
        [403, 'Forbidden', '没有访问权限'],
        [404, 'Not Found', '资源不存在'],
        [405, 'Method Not Allowed', '请求方法不被允许'],
        [406, 'Not Acceptable', '无法满足请求头要求'],
        [408, 'Request Timeout', '请求超时'],
        [409, 'Conflict', '资源状态冲突'],
        [410, 'Gone', '资源已永久移除'],
        [413, 'Payload Too Large', '请求体过大'],
        [414, 'URI Too Long', '请求 URI 过长'],
        [415, 'Unsupported Media Type', '请求媒体类型不支持'],
        [418, "I'm a teapot", '彩蛋状态码'],
        [422, 'Unprocessable Entity', '语义校验失败'],
        [429, 'Too Many Requests', '请求过于频繁，被限流'],
        [431, 'Request Header Fields Too Large', '请求头字段过大']
      ]
    },
    {
      title: '5xx 服务端错误',
      items: [
        [500, 'Internal Server Error', '服务器内部错误'],
        [501, 'Not Implemented', '服务器不支持该功能'],
        [502, 'Bad Gateway', '网关收到无效响应'],
        [503, 'Service Unavailable', '服务暂时不可用'],
        [504, 'Gateway Timeout', '网关等待上游超时'],
        [505, 'HTTP Version Not Supported', 'HTTP 版本不支持'],
        [507, 'Insufficient Storage', '存储空间不足'],
        [508, 'Loop Detected', '检测到请求循环'],
        [510, 'Not Extended', '需要扩展才能完成请求'],
        [511, 'Network Authentication Required', '需要网络认证']
      ]
    }
  ];

  DTB.registerTool({
    id: 'http',
    name: 'HTTP 状态码',
    desc: '常用 HTTP 状态码速查，支持按编号或含义筛选。',
    keywords: ['http', '状态码', 'status', '404', '500', '302', '接口', '响应'],
    render: function (root) {
      root.innerHTML = '' +
        '<section class="pane">' +
          '<div class="pane-head"><span class="pane-label">状态码速查</span>' +
            '<div class="pane-actions"><span class="status-note" id="httpCount"></span></div>' +
          '</div>' +
          '<div class="pane-body">' +
            '<input class="input" id="httpFilter" type="search" placeholder="输入状态码或关键词，例如 404、超时、重定向" autocomplete="off">' +
            '<div class="http-list" id="httpList"></div>' +
            '<p class="hint" id="httpEmpty" hidden>没有匹配的状态码。</p>' +
          '</div>' +
        '</section>';

      var filter = root.querySelector('#httpFilter');
      var list = root.querySelector('#httpList');
      var empty = root.querySelector('#httpEmpty');
      var count = root.querySelector('#httpCount');

      function render(query) {
        var q = (query || '').trim().toLowerCase();
        var total = 0;
        var html = '';

        GROUPS.forEach(function (group) {
          var rows = group.items.filter(function (item) {
            var text = (item[0] + ' ' + item[1] + ' ' + item[2]).toLowerCase();
            return !q || text.indexOf(q) > -1;
          });
          if (!rows.length) return;

          total += rows.length;
          html += '<section class="http-group"><h3>' + group.title + '</h3>' +
            '<table class="data-table"><thead><tr><th>状态码</th><th>英文</th><th>说明</th></tr></thead><tbody>' +
            rows.map(function (item) {
              return '<tr><td class="mono http-code">' + item[0] + '</td>' +
                '<td>' + ui.escape(item[1]) + '</td>' +
                '<td>' + ui.escape(item[2]) + '<button class="copy-inline" type="button" data-copyval="' + item[0] + '">复制</button></td></tr>';
            }).join('') +
            '</tbody></table></section>';
        });

        list.innerHTML = html;
        empty.hidden = total > 0;
        count.textContent = total + ' / ' + GROUPS.reduce(function (sum, group) { return sum + group.items.length; }, 0) + ' 条';
      }

      render('');
      filter.addEventListener('input', function () { render(filter.value); });

      root.addEventListener('click', function (event) {
        var copyTarget = event.target.closest('[data-copyval]');
        if (copyTarget) {
          ui.copy(copyTarget.getAttribute('data-copyval'), '状态码已复制');
        }
      });
    }
  });
})();
