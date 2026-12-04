(function () {
  'use strict';

  var ui = DTB.ui;

  var COMMON_SIZES = [
    { name: 'A4 纸', mmW: 210, mmH: 297 },
    { name: 'A5 纸', mmW: 148, mmH: 210 },
    { name: 'A3 纸', mmW: 297, mmH: 420 },
    { name: '一寸照片', mmW: 25, mmH: 35 },
    { name: '二寸照片', mmW: 35, mmH: 49 },
    { name: '小二寸照片', mmW: 35, mmH: 45 },
    { name: '港澳通行证', mmW: 33, mmH: 48 },
    { name: '5 寸照片', mmW: 89, mmH: 127 },
    { name: '6 寸照片', mmW: 102, mmH: 152 },
    { name: '名片', mmW: 90, mmH: 54 },
    { name: '身份证', mmW: 26, mmH: 32 }
  ];

  function fmt(value, digits) {
    if (!isFinite(value)) return '—';
    var text = value.toFixed(digits == null ? 2 : digits);
    if (text.indexOf('.') !== -1) {
      text = text.replace(/0+$/, '').replace(/\.$/, '');
    }
    return text;
  }

  function row(label, value) {
    return '<div class="calc-row"><span>' + ui.escape(label) + '</span><b>' + ui.escape(value) + '</b></div>';
  }

  DTB.registerTool({
    id: 'pixel',
    name: '像素尺寸换算',
    desc: '在 px、cm、mm、inch 之间按 DPI 双向换算，并查看 A4、一寸、二寸等常见尺寸对应的像素。',
    keywords: ['像素', 'px', '厘米', '毫米', '英寸', 'dpi', '分辨率', '尺寸换算', '证件照尺寸', '打印尺寸'],
    render: function (root) {
      root.innerHTML = '' +
        '<div class="split">' +
          '<section class="pane">' +
            '<div class="pane-head"><span class="pane-label">尺寸与像素换算</span></div>' +
            '<div class="pane-body">' +
              '<div class="input-row">' +
                '<input class="input" id="pxValue" type="number" step="any" value="300">' +
                '<select class="input" id="pxUnit">' +
                  '<option value="px">px</option>' +
                  '<option value="cm">cm</option>' +
                  '<option value="mm">mm</option>' +
                  '<option value="inch">inch</option>' +
                '</select>' +
                '<span class="hint">DPI</span>' +
                '<input class="input" id="pxDpi" type="number" min="1" step="1" value="300">' +
              '</div>' +
              '<div class="calc" id="pxResults"></div>' +
              '<p class="hint">换算公式：像素 = 物理尺寸（英寸）× DPI。印刷与证件照常用 300 DPI。</p>' +
            '</div>' +
          '</section>' +
          '<section class="pane">' +
            '<div class="pane-head"><span class="pane-label">像素转物理尺寸</span></div>' +
            '<div class="pane-body">' +
              '<div class="input-row">' +
                '<input class="input" id="pxImgW" type="number" min="1" value="1920" placeholder="宽 px">' +
                '<span class="hint">×</span>' +
                '<input class="input" id="pxImgH" type="number" min="1" value="1080" placeholder="高 px">' +
                '<span class="hint">px</span>' +
              '</div>' +
              '<div class="calc" id="pxImgResults"></div>' +
              '<p class="hint">用于查看一张图片在指定 DPI 下打印出来的实际大小。</p>' +
            '</div>' +
          '</section>' +
        '</div>' +
        '<section class="pane px-table-pane">' +
          '<div class="pane-head"><span class="pane-label">常见尺寸对照（按上方 DPI）</span></div>' +
          '<div class="pane-body"><div class="calc" id="pxTable"></div></div>' +
        '</section>';

      var valueInput = root.querySelector('#pxValue');
      var unitSelect = root.querySelector('#pxUnit');
      var dpiInput = root.querySelector('#pxDpi');
      var results = root.querySelector('#pxResults');
      var imgW = root.querySelector('#pxImgW');
      var imgH = root.querySelector('#pxImgH');
      var imgResults = root.querySelector('#pxImgResults');
      var table = root.querySelector('#pxTable');

      var UNIT_INCH = { cm: 1 / 2.54, mm: 1 / 25.4, inch: 1 };

      function dpi() {
        return Math.max(1, Number(dpiInput.value) || 300);
      }

      function updateConverter() {
        var value = Number(valueInput.value);
        var unit = unitSelect.value;
        if (!isFinite(value)) {
          results.innerHTML = '';
          return;
        }
        var inches;
        if (unit === 'px') {
          inches = value / dpi();
        } else {
          inches = value * UNIT_INCH[unit];
        }
        results.innerHTML =
          row('像素 px', fmt(inches * dpi(), 0) + ' px') +
          row('厘米 cm', fmt(inches * 2.54, 3) + ' cm') +
          row('毫米 mm', fmt(inches * 25.4, 2) + ' mm') +
          row('英寸 inch', fmt(inches, 3) + ' in');
      }

      function updateImageSize() {
        var w = Number(imgW.value);
        var h = Number(imgH.value);
        if (!(w > 0) || !(h > 0)) {
          imgResults.innerHTML = '';
          return;
        }
        var d = dpi();
        imgResults.innerHTML =
          row('宽度', fmt(w / d * 2.54, 2) + ' cm · ' + fmt(w / d * 25.4, 1) + ' mm') +
          row('高度', fmt(h / d * 2.54, 2) + ' cm · ' + fmt(h / d * 25.4, 1) + ' mm') +
          row('英寸', fmt(w / d, 2) + ' × ' + fmt(h / d, 2) + ' in');
      }

      function updateTable() {
        var d = dpi();
        table.innerHTML = COMMON_SIZES.map(function (item) {
          var pw = Math.round(item.mmW / 25.4 * d);
          var ph = Math.round(item.mmH / 25.4 * d);
          return row(item.name, item.mmW + ' × ' + item.mmH + ' mm · ' + pw + ' × ' + ph + ' px');
        }).join('');
      }

      function updateAll() {
        updateConverter();
        updateImageSize();
        updateTable();
      }

      valueInput.addEventListener('input', updateConverter);
      unitSelect.addEventListener('change', updateConverter);
      imgW.addEventListener('input', updateImageSize);
      imgH.addEventListener('input', updateImageSize);
      dpiInput.addEventListener('input', updateAll);

      updateAll();
    }
  });
})();
