(function () {
  'use strict';

  var ui = DTB.ui;

  var CATS = {
    length: {
      label: '长度',
      units: { '毫米 mm': 0.001, '厘米 cm': 0.01, '米 m': 1, '千米 km': 1000, '英寸 in': 0.0254, '英尺 ft': 0.3048, '英里 mi': 1609.344, '里': 500 }
    },
    area: {
      label: '面积',
      units: { '平方厘米 cm²': 0.0001, '平方米 m²': 1, '平方千米 km²': 1000000, '公顷 ha': 10000, '亩': 666.6667, '平方英尺 ft²': 0.092903 }
    },
    volume: {
      label: '体积',
      units: { '毫升 mL': 0.001, '升 L': 1, '立方米 m³': 1000, '美制加仑 gal': 3.785412, '立方厘米 cm³': 0.001 }
    },
    mass: {
      label: '质量',
      units: { '克 g': 0.001, '千克 kg': 1, '斤': 0.5, '两': 0.05, '吨 t': 1000, '磅 lb': 0.453592, '盎司 oz': 0.0283495 }
    },
    speed: {
      label: '速度',
      units: { '米/秒 m/s': 1, '千米/时 km/h': 0.277778, '英里/时 mph': 0.44704, '节 kn': 0.514444 }
    },
    pressure: {
      label: '压力',
      units: { '帕 Pa': 0.001, '千帕 kPa': 1, '兆帕 MPa': 1000, '标准大气压 atm': 101.325, '毫米汞柱 mmHg': 0.133322, '磅力/平方英寸 psi': 6.894757 }
    },
    energy: {
      label: '能量',
      units: { '焦 J': 1, '千焦 kJ': 1000, '卡 cal': 4.184, '千卡 kcal': 4184, '千瓦时 kWh': 3600000 }
    },
    data: {
      label: '数据',
      units: { '字节 B': 1, 'KB': 1024, 'MB': 1048576, 'GB': 1073741824, 'TB': 1099511627776 }
    },
    temperature: {
      label: '温度',
      units: { '摄氏度 °C': 'c', '华氏度 °F': 'f', '开尔文 K': 'k' }
    }
  };

  function round(value) {
    if (!isFinite(value)) return '—';
    var abs = Math.abs(value);
    if (abs !== 0 && (abs >= 1e9 || abs < 1e-6)) return value.toExponential(6);
    return String(parseFloat(value.toPrecision(10)));
  }

  function toCelsius(value, unit) {
    if (unit === 'f') return (value - 32) * 5 / 9;
    if (unit === 'k') return value - 273.15;
    return value;
  }

  function fromCelsius(value, unit) {
    if (unit === 'f') return value * 9 / 5 + 32;
    if (unit === 'k') return value + 273.15;
    return value;
  }

  DTB.registerTool({
    id: 'unit',
    name: '单位换算',
    desc: '长度、面积、体积、质量、温度、速度、压力、能量与数据单位互转，并列出同类的全部换算结果。',
    keywords: ['单位', '换算', '长度', '面积', '体积', '质量', '温度', '速度', '压力', '能量', '数据', 'unit', 'convert'],
    render: function (root) {
      root.innerHTML = '' +
        '<div class="split">' +
          '<section class="pane">' +
            '<div class="pane-head"><span class="pane-label">换算设置</span></div>' +
            '<div class="pane-body">' +
              '<label class="field-inline">类别' +
                '<select class="input" id="unitCat">' +
                  Object.keys(CATS).map(function (key) {
                    return '<option value="' + key + '">' + CATS[key].label + '</option>';
                  }).join('') +
                '</select>' +
              '</label>' +
              '<label class="field-inline" style="margin-top:12px">数值' +
                '<input class="input code" id="unitValue" type="number" step="any" value="1">' +
              '</label>' +
              '<label class="field-inline" style="margin-top:12px">从' +
                '<select class="input" id="unitFrom"></select>' +
              '</label>' +
              '<label class="field-inline" style="margin-top:12px">到' +
                '<select class="input" id="unitTo"></select>' +
              '</label>' +
              '<div class="toolbar-row" style="margin-top:16px">' +
                '<button class="btn" type="button" data-act="swap">' + ui.icon('swap') + '交换单位</button>' +
              '</div>' +
              '<p class="hint">温度支持摄氏、华氏与开尔文；数据单位按 1024 进制。</p>' +
            '</div>' +
          '</section>' +
          '<section class="pane">' +
            '<div class="pane-head"><span class="pane-label">换算结果</span>' +
              '<div class="pane-actions"><button class="btn btn-ghost btn-sm" type="button" data-act="copy">复制</button></div>' +
            '</div>' +
            '<div class="pane-body">' +
              '<div class="calc-result" id="unitResult">1 米 = 100 厘米</div>' +
              '<div class="calc-list" id="unitAll"></div>' +
            '</div>' +
          '</section>' +
        '</div>';

      var cat = root.querySelector('#unitCat');
      var value = root.querySelector('#unitValue');
      var from = root.querySelector('#unitFrom');
      var to = root.querySelector('#unitTo');
      var result = root.querySelector('#unitResult');
      var all = root.querySelector('#unitAll');

      function fill() {
        var units = Object.keys(CATS[cat.value].units);
        from.innerHTML = units.map(function (name) { return '<option>' + name + '</option>'; }).join('');
        to.innerHTML = units.map(function (name) { return '<option>' + name + '</option>'; }).join('');
        to.selectedIndex = Math.min(1, units.length - 1);
        render();
      }

      function convert(value, fromName, toName) {
        var units = CATS[cat.value].units;
        var a = units[fromName];
        var b = units[toName];
        if (cat.value === 'temperature') return fromCelsius(toCelsius(value, a), b);
        return value * a / b;
      }

      function render() {
        var units = CATS[cat.value].units;
        var fromName = from.value;
        var toName = to.value;
        var input = Number(value.value);

        if (!isFinite(input)) {
          result.textContent = '请输入有效数字';
          all.innerHTML = '';
          return;
        }

        var output = convert(input, fromName, toName);
        result.textContent = round(input) + ' ' + fromName + ' = ' + round(output) + ' ' + toName;

        all.innerHTML = Object.keys(units).map(function (name) {
          var converted = convert(input, fromName, name);
          return '<div class="calc-row"><span>' + name + '</span><b>' + round(converted) + '</b></div>';
        }).join('');
      }

      cat.addEventListener('change', fill);
      value.addEventListener('input', render);
      from.addEventListener('change', render);
      to.addEventListener('change', render);

      root.addEventListener('click', function (event) {
        var button = event.target.closest('[data-act]');
        if (!button) return;
        var action = button.getAttribute('data-act');
        if (action === 'swap') {
          var oldFrom = from.value;
          from.value = to.value;
          to.value = oldFrom;
          render();
        } else if (action === 'copy') {
          ui.copy(result.textContent);
        }
      });

      fill();
    }
  });
})();
