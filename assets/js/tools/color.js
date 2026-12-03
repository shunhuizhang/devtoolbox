(function () {
  'use strict';

  var ui = DTB.ui;
  var store = DTB.store;

  function clamp(value, min, max) {
    return Math.min(max, Math.max(min, value));
  }

  function hexToRgb(input) {
    var match = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(String(input).trim());
    if (!match) return null;
    var hex = match[1];
    if (hex.length === 3) {
      hex = hex.split('').map(function (char) { return char + char; }).join('');
    }
    return {
      r: parseInt(hex.slice(0, 2), 16),
      g: parseInt(hex.slice(2, 4), 16),
      b: parseInt(hex.slice(4, 6), 16)
    };
  }

  function rgbToHex(r, g, b) {
    return '#' + [r, g, b].map(function (value) {
      return clamp(Math.round(value), 0, 255).toString(16).padStart(2, '0');
    }).join('').toUpperCase();
  }

  function rgbToHsl(r, g, b) {
    r /= 255; g /= 255; b /= 255;
    var max = Math.max(r, g, b);
    var min = Math.min(r, g, b);
    var delta = max - min;
    var h = 0;
    var l = (max + min) / 2;
    var s = 0;

    if (delta !== 0) {
      s = delta / (1 - Math.abs(2 * l - 1));
      if (max === r) h = ((g - b) / delta) % 6;
      else if (max === g) h = (b - r) / delta + 2;
      else h = (r - g) / delta + 4;
      h *= 60;
      if (h < 0) h += 360;
    }

    return { h: Math.round(h), s: Math.round(s * 100), l: Math.round(l * 100) };
  }

  function hslToRgb(h, s, l) {
    s = clamp(s, 0, 100) / 100;
    l = clamp(l, 0, 100) / 100;
    var c = (1 - Math.abs(2 * l - 1)) * s;
    var x = c * (1 - Math.abs((h / 60) % 2 - 1));
    var m = l - c / 2;
    var rgb;

    if (h < 60) rgb = [c, x, 0];
    else if (h < 120) rgb = [x, c, 0];
    else if (h < 180) rgb = [0, c, x];
    else if (h < 240) rgb = [0, x, c];
    else if (h < 300) rgb = [x, 0, c];
    else rgb = [c, 0, x];

    return {
      r: Math.round((rgb[0] + m) * 255),
      g: Math.round((rgb[1] + m) * 255),
      b: Math.round((rgb[2] + m) * 255)
    };
  }

  function rgbToHsv(r, g, b) {
    r /= 255; g /= 255; b /= 255;
    var max = Math.max(r, g, b);
    var min = Math.min(r, g, b);
    var delta = max - min;
    var h = 0;

    if (delta !== 0) {
      if (max === r) h = ((g - b) / delta) % 6;
      else if (max === g) h = (b - r) / delta + 2;
      else h = (r - g) / delta + 4;
      h *= 60;
      if (h < 0) h += 360;
    }

    return {
      h: Math.round(h),
      s: Math.round((max === 0 ? 0 : delta / max) * 100),
      v: Math.round(max * 100)
    };
  }

  function hsvToRgb(h, s, v) {
    s = clamp(s, 0, 100) / 100;
    v = clamp(v, 0, 100) / 100;
    var c = v * s;
    var x = c * (1 - Math.abs((h / 60) % 2 - 1));
    var m = v - c;
    var rgb;

    if (h < 60) rgb = [c, x, 0];
    else if (h < 120) rgb = [x, c, 0];
    else if (h < 180) rgb = [0, c, x];
    else if (h < 240) rgb = [0, x, c];
    else if (h < 300) rgb = [x, 0, c];
    else rgb = [c, 0, x];

    return {
      r: Math.round((rgb[0] + m) * 255),
      g: Math.round((rgb[1] + m) * 255),
      b: Math.round((rgb[2] + m) * 255)
    };
  }

  function luminance(r, g, b) {
    var channels = [r, g, b].map(function (value) {
      value /= 255;
      return value <= 0.03928 ? value / 12.92 : Math.pow((value + 0.055) / 1.055, 2.4);
    });
    return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
  }

  function parseRgb(input) {
    var match = /rgba?\(\s*(\d{1,3})\s*[,\s]\s*(\d{1,3})\s*[,\s]\s*(\d{1,3})/i.exec(input);
    if (!match) return null;
    return {
      r: clamp(Number(match[1]), 0, 255),
      g: clamp(Number(match[2]), 0, 255),
      b: clamp(Number(match[3]), 0, 255)
    };
  }

  function parseHsl(input) {
    var match = /hsla?\(\s*([\d.]+)(?:deg)?\s*[,\s]\s*([\d.]+)%\s*[,\s]\s*([\d.]+)%/i.exec(input);
    if (!match) return null;
    return hslToRgb(Number(match[1]) % 360, Number(match[2]), Number(match[3]));
  }

  function parseHsv(input) {
    var match = /hs[vb]a?\(\s*([\d.]+)(?:deg)?\s*[,\s]\s*([\d.]+)%\s*[,\s]\s*([\d.]+)%/i.exec(input);
    if (!match) return null;
    return hsvToRgb(Number(match[1]) % 360, Number(match[2]), Number(match[3]));
  }

  DTB.registerTool({
    id: 'color',
    name: '颜色互转',
    desc: 'HEX、RGB、HSL、HSV 实时互转，附带透明度与 CSS 变量片段。',
    keywords: ['color', '颜色', 'hex', 'rgb', 'hsl', 'hsv', '调色', 'css'],
    render: function (root) {
      root.innerHTML = '' +
        '<div class="color-layout">' +
          '<section class="pane">' +
            '<div class="pane-head"><span class="pane-label">预览</span></div>' +
            '<div class="pane-body">' +
              '<div class="color-preview" id="colorPreview">' +
                '<strong id="colorPreviewText">#F2B544</strong>' +
                '<span id="colorPreviewSub">rgb(242, 181, 68)</span>' +
              '</div>' +
              '<div class="color-controls">' +
                '<div class="field-row"><span>取色</span><input type="color" id="colorPicker" value="#f2b544" aria-label="选择颜色"></div>' +
                '<div class="field-row"><span>ALPHA</span><input type="range" id="colorAlpha" min="0" max="100" value="100" aria-label="透明度"><span class="mono" id="colorAlphaVal">100%</span></div>' +
              '</div>' +
            '</div>' +
          '</section>' +
          '<section class="pane">' +
            '<div class="pane-head"><span class="pane-label">格式互转</span></div>' +
            '<div class="pane-body">' +
              '<div class="format-list">' +
                '<div class="format-row"><span>HEX</span><input class="input code" id="fmtHex" autocomplete="off" spellcheck="false"><button class="btn btn-ghost btn-sm" type="button" data-copy="hex" aria-label="复制 HEX">' + ui.icon('copy') + '</button></div>' +
                '<div class="format-row"><span>RGB</span><input class="input code" id="fmtRgb" autocomplete="off" spellcheck="false"><button class="btn btn-ghost btn-sm" type="button" data-copy="rgb" aria-label="复制 RGB">' + ui.icon('copy') + '</button></div>' +
                '<div class="format-row"><span>HSL</span><input class="input code" id="fmtHsl" autocomplete="off" spellcheck="false"><button class="btn btn-ghost btn-sm" type="button" data-copy="hsl" aria-label="复制 HSL">' + ui.icon('copy') + '</button></div>' +
                '<div class="format-row"><span>HSV</span><input class="input code" id="fmtHsv" autocomplete="off" spellcheck="false"><button class="btn btn-ghost btn-sm" type="button" data-copy="hsv" aria-label="复制 HSV">' + ui.icon('copy') + '</button></div>' +
              '</div>' +
              '<p class="hint">任意一栏都可以直接输入或粘贴，其他格式会同步换算；HSV 不是 CSS 标准函数，仅用于取色参考。</p>' +
            '</div>' +
          '</section>' +
        '</div>' +
        '<section class="pane">' +
          '<div class="pane-head"><span class="pane-label">CSS 变量</span>' +
            '<div class="pane-actions"><button class="btn btn-ghost btn-sm" type="button" data-copy="css">复制</button></div>' +
          '</div>' +
          '<div class="pane-body"><pre class="output compact" id="colorCss"></pre></div>' +
        '</section>';

      var preview = root.querySelector('#colorPreview');
      var previewText = root.querySelector('#colorPreviewText');
      var previewSub = root.querySelector('#colorPreviewSub');
      var picker = root.querySelector('#colorPicker');
      var alphaRange = root.querySelector('#colorAlpha');
      var alphaValue = root.querySelector('#colorAlphaVal');
      var fields = {
        hex: root.querySelector('#fmtHex'),
        rgb: root.querySelector('#fmtRgb'),
        hsl: root.querySelector('#fmtHsl'),
        hsv: root.querySelector('#fmtHsv')
      };
      var cssOut = root.querySelector('#colorCss');

      var state = { r: 242, g: 181, b: 68, a: 100 };

      function rgbText() {
        if (state.a >= 100) return 'rgb(' + state.r + ', ' + state.g + ', ' + state.b + ')';
        return 'rgba(' + state.r + ', ' + state.g + ', ' + state.b + ', ' + (state.a / 100).toFixed(2) + ')';
      }

      function hslText() {
        var hsl = rgbToHsl(state.r, state.g, state.b);
        if (state.a >= 100) return 'hsl(' + hsl.h + ', ' + hsl.s + '%, ' + hsl.l + '%)';
        return 'hsla(' + hsl.h + ', ' + hsl.s + '%, ' + hsl.l + '%, ' + (state.a / 100).toFixed(2) + ')';
      }

      function hsvText() {
        var hsv = rgbToHsv(state.r, state.g, state.b);
        if (state.a >= 100) return 'hsv(' + hsv.h + ', ' + hsv.s + '%, ' + hsv.v + '%)';
        return 'hsva(' + hsv.h + ', ' + hsv.s + '%, ' + hsv.v + '%, ' + (state.a / 100).toFixed(2) + ')';
      }

      function cssText() {
        var hsl = rgbToHsl(state.r, state.g, state.b);
        var ramp = [
          ['50', 96],
          ['100', 92],
          ['300', 74],
          ['500', hsl.l],
          ['700', Math.max(24, hsl.l - 22)],
          ['900', Math.max(12, hsl.l - 34)]
        ];
        return ':root {\n' + ramp.map(function (step) {
          return '  --color-' + step[0] + ': hsl(' + hsl.h + ', ' + hsl.s + '%, ' + Math.round(step[1]) + '%);';
        }).join('\n') + '\n}';
      }

      function render() {
        var hex = rgbToHex(state.r, state.g, state.b);
        var rgb = rgbText();
        var hsl = hslText();
        var hsv = hsvText();
        var alpha = state.a / 100;

        fields.hex.value = hex;
        fields.rgb.value = rgb;
        fields.hsl.value = hsl;
        fields.hsv.value = hsv;

        preview.style.backgroundColor = 'rgba(' + state.r + ', ' + state.g + ', ' + state.b + ', ' + alpha + ')';
        preview.classList.toggle('has-alpha', state.a < 100);
        preview.style.color = luminance(state.r, state.g, state.b) > 0.45 ? '#111827' : '#ffffff';
        previewText.textContent = hex;
        previewSub.textContent = rgb;
        picker.value = hex.toLowerCase();
        alphaValue.textContent = state.a + '%';
        alphaRange.value = String(state.a);
        cssOut.textContent = cssText();

        Object.keys(fields).forEach(function (key) {
          fields[key].classList.remove('is-invalid');
        });

        store.setColor(hex);
      }

      function setRgb(rgb) {
        state.r = clamp(Math.round(rgb.r), 0, 255);
        state.g = clamp(Math.round(rgb.g), 0, 255);
        state.b = clamp(Math.round(rgb.b), 0, 255);
        render();
      }

      function markInvalid(field) {
        field.classList.add('is-invalid');
        ui.toast('无法识别这个颜色格式', 'err');
      }

      var initial = hexToRgb(store.color()) || { r: 242, g: 181, b: 68 };
      state.r = initial.r;
      state.g = initial.g;
      state.b = initial.b;
      render();

      picker.addEventListener('input', function () {
        var rgb = hexToRgb(picker.value);
        if (rgb) setRgb(rgb);
      });

      alphaRange.addEventListener('input', function () {
        state.a = Number(alphaRange.value);
        render();
      });

      fields.hex.addEventListener('change', function () {
        var rgb = hexToRgb(fields.hex.value);
        if (rgb) setRgb(rgb);
        else markInvalid(fields.hex);
      });

      fields.rgb.addEventListener('change', function () {
        var rgb = parseRgb(fields.rgb.value);
        if (rgb) setRgb(rgb);
        else markInvalid(fields.rgb);
      });

      fields.hsl.addEventListener('change', function () {
        var rgb = parseHsl(fields.hsl.value);
        if (rgb) setRgb(rgb);
        else markInvalid(fields.hsl);
      });

      fields.hsv.addEventListener('change', function () {
        var rgb = parseHsv(fields.hsv.value);
        if (rgb) setRgb(rgb);
        else markInvalid(fields.hsv);
      });

      root.addEventListener('click', function (event) {
        var button = event.target.closest('[data-copy]');
        if (!button) return;
        var type = button.getAttribute('data-copy');
        var text = type === 'hex' ? rgbToHex(state.r, state.g, state.b)
          : type === 'rgb' ? rgbText()
          : type === 'hsl' ? hslText()
          : type === 'hsv' ? hsvText()
          : cssText();
        ui.copy(text, type === 'css' ? 'CSS 变量已复制' : '颜色值已复制');
      });
    }
  });
})();
