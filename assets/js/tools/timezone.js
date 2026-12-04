(function () {
  'use strict';

  var ui = DTB.ui;

  var ZONES = [
    { value: 'Asia/Shanghai', label: '北京 / 上海 UTC+8' },
    { value: 'Asia/Hong_Kong', label: '香港 UTC+8' },
    { value: 'Asia/Tokyo', label: '东京 UTC+9' },
    { value: 'Asia/Seoul', label: '首尔 UTC+9' },
    { value: 'Asia/Singapore', label: '新加坡 UTC+8' },
    { value: 'Asia/Bangkok', label: '曼谷 UTC+7' },
    { value: 'Asia/Kolkata', label: '新德里 UTC+5:30' },
    { value: 'Asia/Dubai', label: '迪拜 UTC+4' },
    { value: 'Europe/London', label: '伦敦 UTC+0/+1' },
    { value: 'Europe/Paris', label: '巴黎 UTC+1/+2' },
    { value: 'Europe/Berlin', label: '柏林 UTC+1/+2' },
    { value: 'Europe/Moscow', label: '莫斯科 UTC+3' },
    { value: 'America/New_York', label: '纽约 UTC-5/-4' },
    { value: 'America/Chicago', label: '芝加哥 UTC-6/-5' },
    { value: 'America/Denver', label: '丹佛 UTC-7/-6' },
    { value: 'America/Los_Angeles', label: '洛杉矶 UTC-8/-7' },
    { value: 'America/Sao_Paulo', label: '圣保罗 UTC-3' },
    { value: 'Australia/Sydney', label: '悉尼 UTC+10/+11' },
    { value: 'Pacific/Auckland', label: '奥克兰 UTC+12/+13' },
    { value: 'UTC', label: 'UTC 协调世界时' }
  ];

  function zoneDateParts(date, timeZone) {
    var parts = {};
    new Intl.DateTimeFormat('en-US', {
      timeZone: timeZone,
      hour12: false,
      year: 'numeric', month: '2-digit', day: '2-digit',
      hour: '2-digit', minute: '2-digit', second: '2-digit'
    }).formatToParts(date).forEach(function (part) {
      parts[part.type] = part.value;
    });
    return parts;
  }

  function offsetMs(date, timeZone) {
    var parts = zoneDateParts(date, timeZone);
    var asUtc = Date.UTC(
      Number(parts.year), Number(parts.month) - 1, Number(parts.day),
      Number(parts.hour) % 24, Number(parts.minute), Number(parts.second)
    );
    return asUtc - date.getTime();
  }

  function wallTimeToUtc(value, timeZone) {
    var match = value.match(/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/);
    if (!match) return null;
    var guess = Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3]), Number(match[4]), Number(match[5]));
    var first = offsetMs(new Date(guess), timeZone);
    var utc = guess - first;
    var second = offsetMs(new Date(utc), timeZone);
    return new Date(guess - second);
  }

  function dateKey(date, timeZone) {
    return new Intl.DateTimeFormat('en-CA', {
      timeZone: timeZone, year: 'numeric', month: '2-digit', day: '2-digit'
    }).format(date);
  }

  function formatZone(date, timeZone) {
    return new Intl.DateTimeFormat('zh-CN', {
      timeZone: timeZone,
      year: 'numeric', month: '2-digit', day: '2-digit',
      hour: '2-digit', minute: '2-digit', weekday: 'short', hour12: false
    }).format(date);
  }

  function nowLocalValue() {
    var parts = zoneDateParts(new Date(), 'Asia/Shanghai');
    return parts.year + '-' + parts.month + '-' + parts.day + 'T' + (parts.hour === '24' ? '00' : parts.hour) + ':' + parts.minute;
  }

  DTB.registerTool({
    id: 'timezone',
    name: '时区换算',
    desc: '把某个时区的日期时间换算到另一个时区，自动处理夏令时，适合留学、远程会议与国际协作。',
    keywords: ['时区', '时间', '换算', '夏令时', '留学', '会议', 'timezone', 'UTC', 'meeting'],
    render: function (root) {
      var options = ZONES.map(function (zone) {
        return '<option value="' + zone.value + '">' + zone.label + '</option>';
      }).join('');

      root.innerHTML = '' +
        '<div class="split">' +
          '<section class="pane">' +
            '<div class="pane-head"><span class="pane-label">时间设置</span></div>' +
            '<div class="pane-body">' +
              '<label class="field-inline">日期时间<input class="input code" id="tzValue" type="datetime-local"></label>' +
              '<label class="field-inline" style="margin-top:10px">来源时区<select class="input" id="tzFrom">' + options + '</select></label>' +
              '<label class="field-inline" style="margin-top:10px">目标时区<select class="input" id="tzTo">' + options + '</select></label>' +
              '<div class="toolbar-row" style="margin-top:14px">' +
                '<button class="btn" type="button" data-act="swap">' + ui.icon('swap') + '交换时区</button>' +
                '<button class="btn" type="button" data-act="now">使用当前时间</button>' +
              '</div>' +
              '<p class="hint">基于 IANA 时区数据库与设备时区规则，自动处理夏令时。</p>' +
            '</div>' +
          '</section>' +
          '<section class="pane">' +
            '<div class="pane-head"><span class="pane-label">换算结果</span></div>' +
            '<div class="pane-body">' +
              '<div class="calc-result" id="tzResult">—</div>' +
              '<div class="calc-list" id="tzList"></div>' +
              '<p class="status-note" id="tzNote"></p>' +
            '</div>' +
          '</section>' +
        '</div>';

      var value = root.querySelector('#tzValue');
      var from = root.querySelector('#tzFrom');
      var to = root.querySelector('#tzTo');
      var result = root.querySelector('#tzResult');
      var list = root.querySelector('#tzList');
      var note = root.querySelector('#tzNote');

      from.value = 'Asia/Shanghai';
      to.value = 'America/New_York';
      value.value = nowLocalValue();

      function render() {
        var utc = wallTimeToUtc(value.value, from.value);
        if (!utc) {
          result.textContent = '请选择日期时间';
          list.innerHTML = '';
          note.textContent = '';
          return;
        }

        result.textContent = formatZone(utc, to.value);
        list.innerHTML = [
          { label: '来源时间', value: formatZone(utc, from.value) },
          { label: 'UTC 时间', value: formatZone(utc, 'UTC') },
          { label: '目标时区', value: ZONES.filter(function (zone) { return zone.value === to.value; })[0].label }
        ].map(function (item) {
          return '<div class="calc-row"><span>' + item.label + '</span><b>' + ui.escape(item.value) + '</b></div>';
        }).join('');

        var fromKey = dateKey(utc, from.value);
        var toKey = dateKey(utc, to.value);
        var diff = Math.round((Date.parse(toKey) - Date.parse(fromKey)) / 86400000);
        note.className = 'status-note' + (diff === 0 ? ' is-ok' : '');
        note.textContent = diff === 0
          ? '两地日期相同。'
          : diff > 0
            ? '目标时区比来源日期晚 ' + diff + ' 天。'
            : '目标时区比来源日期早 ' + Math.abs(diff) + ' 天。';
      }

      root.addEventListener('input', render);
      root.addEventListener('change', render);
      root.addEventListener('click', function (event) {
        var button = event.target.closest('[data-act]');
        if (!button) return;
        var action = button.getAttribute('data-act');
        if (action === 'swap') {
          var old = from.value;
          from.value = to.value;
          to.value = old;
          render();
        } else if (action === 'now') {
          value.value = nowLocalValue();
          render();
        }
      });

      render();
    }
  });
})();
