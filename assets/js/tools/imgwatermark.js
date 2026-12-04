(function () {
  'use strict';

  var ui = DTB.ui;

  var POSITIONS = [
    { value: 'se', label: '右下角' },
    { value: 'sw', label: '左下角' },
    { value: 'ne', label: '右上角' },
    { value: 'nw', label: '左上角' },
    { value: 'center', label: '居中' },
    { value: 'tile', label: '平铺满图' }
  ];

  function clamp(value, min, max) {
    return Math.min(max, Math.max(min, value));
  }

  DTB.registerTool({
    id: 'imgwatermark',
    name: '图片加水印',
    desc: '给图片添加文字水印，可调字号、颜色、透明度与位置，支持四角、居中和平铺，实时预览。',
    keywords: ['水印', '图片水印', '加水印', 'watermark', 'image', '文字水印', '版权', '平铺'],
    render: function (root) {
      root.innerHTML = '' +
        '<div class="split">' +
          '<section class="pane">' +
            '<div class="pane-head"><span class="pane-label">效果预览</span>' +
              '<div class="pane-actions"><button class="btn btn-ghost btn-sm" type="button" data-act="pick" hidden>重新选择</button></div>' +
            '</div>' +
            '<div class="pane-body">' +
              '<label class="drop-zone" id="wmDrop">' +
                '<input id="wmFile" type="file" accept="image/*" hidden>' +
                '<span>点击选择图片，或把图片拖到这里<br><span class="hint">水印在浏览器本地绘制，图片不会上传</span></span>' +
              '</label>' +
              '<div class="wm-stage" id="wmStage" hidden><canvas id="wmCanvas"></canvas></div>' +
              '<p class="hint" id="wmMeta"></p>' +
            '</div>' +
          '</section>' +
          '<section class="pane">' +
            '<div class="pane-head"><span class="pane-label">水印设置</span></div>' +
            '<div class="pane-body">' +
              '<input class="input" id="wmText" type="text" value="DevToolbox" maxlength="40" placeholder="水印文字">' +
              '<label class="range-row">字号' +
                '<input id="wmSize" type="range" min="12" max="120" step="2" value="36">' +
                '<b id="wmSizeVal">36</b>' +
              '</label>' +
              '<label class="range-row">透明度' +
                '<input id="wmOpacity" type="range" min="5" max="100" step="5" value="65">' +
                '<b id="wmOpacityVal">65%</b>' +
              '</label>' +
              '<div class="input-row">' +
                '<label class="field-inline">颜色 <input id="wmColor" type="color" value="#ffffff"></label>' +
                '<label class="field-inline">位置' +
                  '<select class="input" id="wmPosition">' +
                    POSITIONS.map(function (item) {
                      return '<option value="' + item.value + '"' + (item.value === 'se' ? ' selected' : '') + '>' + item.label + '</option>';
                    }).join('') +
                  '</select>' +
                '</label>' +
              '</div>' +
              '<label class="range-row">边距' +
                '<input id="wmMargin" type="range" min="0" max="160" step="4" value="24">' +
                '<b id="wmMarginVal">24</b>' +
              '</label>' +
              '<div class="input-row">' +
                '<label class="field-inline">输出格式' +
                  '<select class="input" id="wmFormat">' +
                    '<option value="image/png">PNG</option>' +
                    '<option value="image/jpeg">JPG</option>' +
                  '</select>' +
                '</label>' +
              '</div>' +
              '<div class="toolbar-row">' +
                '<button class="btn btn-primary" type="button" id="wmSave" disabled>下载带水印图片</button>' +
              '</div>' +
              '<p class="hint">平铺模式会自动旋转 -20° 并铺满整张图片；导出按原图分辨率绘制。</p>' +
            '</div>' +
          '</section>' +
        '</div>';

      var input = root.querySelector('#wmFile');
      var drop = root.querySelector('#wmDrop');
      var stage = root.querySelector('#wmStage');
      var canvas = root.querySelector('#wmCanvas');
      var meta = root.querySelector('#wmMeta');
      var textInput = root.querySelector('#wmText');
      var sizeInput = root.querySelector('#wmSize');
      var sizeVal = root.querySelector('#wmSizeVal');
      var opacityInput = root.querySelector('#wmOpacity');
      var opacityVal = root.querySelector('#wmOpacityVal');
      var colorInput = root.querySelector('#wmColor');
      var positionSelect = root.querySelector('#wmPosition');
      var marginInput = root.querySelector('#wmMargin');
      var marginVal = root.querySelector('#wmMarginVal');
      var formatSelect = root.querySelector('#wmFormat');
      var saveBtn = root.querySelector('#wmSave');
      var pickBtn = root.querySelector('[data-act="pick"]');

      var state = { img: null, name: 'image' };
      var timer = null;

      function paint(ctx, width, height, scale) {
        var size = Math.max(8, Number(sizeInput.value) || 36) * scale;
        var margin = Math.max(0, Number(marginInput.value) || 0) * scale;
        var alpha = clamp(Number(opacityInput.value) || 65, 5, 100) / 100;
        var text = textInput.value || '水印';
        var position = positionSelect.value;

        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.fillStyle = colorInput.value;
        ctx.font = '600 ' + size + 'px "PingFang SC", "Microsoft YaHei", "Segoe UI", sans-serif';

        if (position === 'tile') {
          ctx.translate(width / 2, height / 2);
          ctx.rotate(-Math.PI / 9);
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          var textWidth = ctx.measureText(text).width;
          var stepX = Math.max(textWidth + size * 2.4, size * 4);
          var stepY = size * 3.4;
          var cols = Math.ceil(width * 1.6 / stepX) + 1;
          var rows = Math.ceil(height * 1.6 / stepY) + 1;
          var i;
          var j;
          for (i = -rows; i <= rows; i += 1) {
            for (j = -cols; j <= cols; j += 1) {
              ctx.fillText(text, j * stepX, i * stepY);
            }
          }
        } else {
          var x;
          var y;
          var align = 'left';
          var baseline = 'top';
          if (position === 'nw' || position === 'sw') {
            align = 'left';
            x = margin;
          } else if (position === 'ne' || position === 'se') {
            align = 'right';
            x = width - margin;
          } else {
            align = 'center';
            x = width / 2;
          }
          if (position === 'nw' || position === 'ne') {
            baseline = 'top';
            y = margin;
          } else if (position === 'sw' || position === 'se') {
            baseline = 'bottom';
            y = height - margin;
          } else {
            baseline = 'middle';
            y = height / 2;
          }
          ctx.textAlign = align;
          ctx.textBaseline = baseline;
          ctx.fillText(text, x, y);
        }
        ctx.restore();
      }

      function draw() {
        if (!state.img) return;
        var nw = state.img.naturalWidth;
        var nh = state.img.naturalHeight;
        var scale = Math.min(1, 1000 / nw);
        var cw = Math.max(1, Math.round(nw * scale));
        var ch = Math.max(1, Math.round(nh * scale));
        if (canvas.width !== cw || canvas.height !== ch) {
          canvas.width = cw;
          canvas.height = ch;
        }
        var ctx = canvas.getContext('2d');
        if (!ctx) return;
        ctx.clearRect(0, 0, cw, ch);
        ctx.drawImage(state.img, 0, 0, cw, ch);
        paint(ctx, cw, ch, scale);
      }

      function schedule() {
        window.clearTimeout(timer);
        timer = window.setTimeout(draw, 90);
      }

      function loadFile(file) {
        if (!file) return;
        if (!/^image\//.test(file.type)) {
          ui.toast('请选择图片文件', 'err');
          return;
        }
        if (file.size > 20 * 1024 * 1024) {
          ui.toast('图片超过 20 MB，请先换一张', 'err');
          return;
        }

        var reader = new FileReader();
        reader.onload = function () {
          var dataUrl = String(reader.result);
          var image = new Image();
          image.onload = function () {
            state.img = image;
            state.name = file.name.replace(/\.[^.]+$/, '') || 'image';
            stage.hidden = false;
            pickBtn.hidden = false;
            saveBtn.disabled = false;
            meta.textContent = file.name + ' · ' + ui.formatBytes(file.size) + ' · ' +
              image.naturalWidth + ' × ' + image.naturalHeight + ' px';
            draw();
          };
          image.onerror = function () {
            ui.toast('图片解析失败，请换一张', 'err');
          };
          image.src = dataUrl;
        };
        reader.onerror = function () {
          ui.toast('读取图片失败', 'err');
        };
        reader.readAsDataURL(file);
      }

      input.addEventListener('change', function () {
        loadFile(input.files && input.files[0]);
        input.value = '';
      });

      drop.addEventListener('dragover', function (event) {
        event.preventDefault();
        drop.classList.add('is-over');
      });

      drop.addEventListener('dragleave', function () {
        drop.classList.remove('is-over');
      });

      drop.addEventListener('drop', function (event) {
        event.preventDefault();
        drop.classList.remove('is-over');
        loadFile(event.dataTransfer && event.dataTransfer.files[0]);
      });

      pickBtn.addEventListener('click', function () {
        input.click();
      });

      textInput.addEventListener('input', schedule);
      sizeInput.addEventListener('input', function () {
        sizeVal.textContent = sizeInput.value;
        schedule();
      });
      opacityInput.addEventListener('input', function () {
        opacityVal.textContent = opacityInput.value + '%';
        schedule();
      });
      marginInput.addEventListener('input', function () {
        marginVal.textContent = marginInput.value;
        schedule();
      });
      colorInput.addEventListener('input', schedule);
      positionSelect.addEventListener('change', schedule);

      saveBtn.addEventListener('click', function () {
        if (!state.img) {
          ui.toast('请先选择图片', 'err');
          return;
        }
        var nw = state.img.naturalWidth;
        var nh = state.img.naturalHeight;
        var mime = formatSelect.value;
        var out = document.createElement('canvas');
        out.width = nw;
        out.height = nh;
        var ctx = out.getContext('2d');
        if (!ctx) {
          ui.toast('当前浏览器不支持画布处理', 'err');
          return;
        }
        if (mime === 'image/jpeg') {
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, nw, nh);
        }
        ctx.drawImage(state.img, 0, 0);
        paint(ctx, nw, nh, 1);

        out.toBlob(function (blob) {
          if (!blob) {
            ui.toast('导出失败，请重试', 'err');
            return;
          }
          var ext = mime === 'image/jpeg' ? 'jpg' : 'png';
          ui.download(state.name + '-wm.' + ext, blob, mime);
        }, mime, 0.92);
      });
    }
  });
})();
