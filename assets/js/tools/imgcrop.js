(function () {
  'use strict';

  var ui = DTB.ui;

  var RATIOS = [
    { label: '自由比例', value: 0 },
    { label: '1 : 1', value: 1 },
    { label: '3 : 4', value: 3 / 4 },
    { label: '4 : 3', value: 4 / 3 },
    { label: '16 : 9', value: 16 / 9 },
    { label: '9 : 16', value: 9 / 16 }
  ];

  function clamp(value, min, max) {
    return Math.min(max, Math.max(min, value));
  }

  DTB.registerTool({
    id: 'imgcrop',
    name: '图片裁剪',
    desc: '拖动裁剪框与四角手柄，按任意比例裁剪图片，按原图分辨率导出 PNG / JPG。',
    keywords: ['图片裁剪', '裁剪', 'crop', 'image', '裁切', '比例', '1:1', '头像', '切图'],
    render: function (root) {
      root.innerHTML = '' +
        '<div class="split">' +
          '<section class="pane">' +
            '<div class="pane-head"><span class="pane-label">图片与裁剪框</span>' +
              '<div class="pane-actions"><button class="btn btn-ghost btn-sm" type="button" data-act="pick" hidden>重新选择</button></div>' +
            '</div>' +
            '<div class="pane-body">' +
              '<label class="drop-zone" id="cropDrop">' +
                '<input id="cropFile" type="file" accept="image/*" hidden>' +
                '<span>点击选择图片，或把图片拖到这里<br><span class="hint">拖动裁剪框移动，拖四角手柄缩放</span></span>' +
              '</label>' +
              '<div class="crop-stage" id="cropStage" hidden>' +
                '<img id="cropImg" alt="待裁剪的图片" draggable="false">' +
                '<div class="crop-box" id="cropBox">' +
                  '<span class="crop-handle" data-dir="nw"></span>' +
                  '<span class="crop-handle" data-dir="ne"></span>' +
                  '<span class="crop-handle" data-dir="sw"></span>' +
                  '<span class="crop-handle" data-dir="se"></span>' +
                '</div>' +
              '</div>' +
              '<p class="hint" id="cropMeta"></p>' +
            '</div>' +
          '</section>' +
          '<section class="pane">' +
            '<div class="pane-head"><span class="pane-label">导出设置</span></div>' +
            '<div class="pane-body">' +
              '<label class="field-inline">裁剪比例' +
                '<select class="input" id="cropRatio">' +
                  RATIOS.map(function (item) {
                    return '<option value="' + item.value + '">' + item.label + '</option>';
                  }).join('') +
                '</select>' +
              '</label>' +
              '<label class="field-inline">输出格式' +
                '<select class="input" id="cropFormat">' +
                  '<option value="image/png">PNG</option>' +
                  '<option value="image/jpeg">JPG</option>' +
                '</select>' +
              '</label>' +
              '<div class="calc">' +
                '<div class="calc-row"><span>输出尺寸</span><b id="cropOutSize">—</b></div>' +
                '<div class="calc-row"><span>图片原始尺寸</span><b id="cropNaturalSize">—</b></div>' +
              '</div>' +
              '<div class="toolbar-row">' +
                '<button class="btn btn-primary" type="button" id="cropSave" disabled>导出裁剪结果</button>' +
              '</div>' +
              '<p class="hint">导出分辨率跟随原图，不会因预览缩放而损失清晰度。图片全程在本地处理。</p>' +
            '</div>' +
          '</section>' +
        '</div>';

      var input = root.querySelector('#cropFile');
      var drop = root.querySelector('#cropDrop');
      var stage = root.querySelector('#cropStage');
      var img = root.querySelector('#cropImg');
      var box = root.querySelector('#cropBox');
      var ratioSelect = root.querySelector('#cropRatio');
      var formatSelect = root.querySelector('#cropFormat');
      var outSize = root.querySelector('#cropOutSize');
      var naturalSize = root.querySelector('#cropNaturalSize');
      var saveBtn = root.querySelector('#cropSave');
      var pickBtn = root.querySelector('[data-act="pick"]');
      var meta = root.querySelector('#cropMeta');

      var state = {
        img: null,
        name: 'image',
        ratio: 0,
        frac: { x: 0.1, y: 0.1, w: 0.8, h: 0.8 }
      };
      var drag = null;

      function render() {
        if (!state.img) return;
        box.style.left = (state.frac.x * 100) + '%';
        box.style.top = (state.frac.y * 100) + '%';
        box.style.width = (state.frac.w * 100) + '%';
        box.style.height = (state.frac.h * 100) + '%';
        updateOutput();
      }

      function updateOutput() {
        if (!state.img) return;
        var nw = state.img.naturalWidth;
        var nh = state.img.naturalHeight;
        var w = Math.max(1, Math.round(state.frac.w * nw));
        var h = Math.max(1, Math.round(state.frac.h * nh));
        outSize.textContent = w + ' × ' + h + ' px';
      }

      function applyRatioBox() {
        var W = stage.clientWidth;
        var H = stage.clientHeight;
        if (!W || !H || !state.ratio) {
          render();
          return;
        }
        var w = W * 0.8;
        var h = w / state.ratio;
        if (h > H * 0.8) {
          h = H * 0.8;
          w = h * state.ratio;
        }
        state.frac = {
          x: (W - w) / 2 / W,
          y: (H - h) / 2 / H,
          w: w / W,
          h: h / H
        };
        render();
      }

      function resetBox() {
        state.frac = { x: 0.1, y: 0.1, w: 0.8, h: 0.8 };
        if (state.ratio) applyRatioBox();
        else render();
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
            img.src = dataUrl;
            stage.hidden = false;
            pickBtn.hidden = false;
            saveBtn.disabled = false;
            meta.textContent = file.name + ' · ' + ui.formatBytes(file.size);
            naturalSize.textContent = image.naturalWidth + ' × ' + image.naturalHeight + ' px';
            window.requestAnimationFrame(function () {
              resetBox();
            });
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

      ratioSelect.addEventListener('change', function () {
        state.ratio = Number(ratioSelect.value) || 0;
        if (!state.img) return;
        if (state.ratio) applyRatioBox();
        else render();
      });

      stage.addEventListener('pointerdown', function (event) {
        if (!state.img) return;
        var handle = event.target.closest ? event.target.closest('.crop-handle') : null;
        var dir = handle ? handle.getAttribute('data-dir') : (box.contains(event.target) ? 'move' : '');
        if (!dir) return;
        event.preventDefault();
        var W = stage.clientWidth;
        var H = stage.clientHeight;
        drag = {
          dir: dir,
          sx: event.clientX,
          sy: event.clientY,
          W: W,
          H: H,
          rect: {
            x: state.frac.x * W,
            y: state.frac.y * H,
            w: state.frac.w * W,
            h: state.frac.h * H
          }
        };
        try { stage.setPointerCapture(event.pointerId); } catch (e) { /* 忽略 */ }
        box.classList.add('is-dragging');
      });

      stage.addEventListener('pointermove', function (event) {
        if (!drag) return;
        event.preventDefault();
        var dx = event.clientX - drag.sx;
        var dy = event.clientY - drag.sy;
        var W = drag.W;
        var H = drag.H;
        var min = 24;
        var r = drag.rect;
        var l;
        var t;
        var right;
        var bottom;

        if (drag.dir === 'move') {
          l = clamp(r.x + dx, 0, W - r.w);
          t = clamp(r.y + dy, 0, H - r.h);
          state.frac = { x: l / W, y: t / H, w: r.w / W, h: r.h / H };
          render();
          return;
        }

        l = r.x;
        t = r.y;
        right = r.x + r.w;
        bottom = r.y + r.h;
        if (drag.dir.indexOf('w') !== -1) l = clamp(r.x + dx, 0, right - min);
        if (drag.dir.indexOf('e') !== -1) right = clamp(r.x + r.w + dx, l + min, W);
        if (drag.dir.indexOf('n') !== -1) t = clamp(r.y + dy, 0, bottom - min);
        if (drag.dir.indexOf('s') !== -1) bottom = clamp(r.y + r.h + dy, t + min, H);

        var w = right - l;
        var h = bottom - t;

        if (state.ratio) {
          if (Math.abs(dy) > Math.abs(dx)) {
            h = Math.max(min, h);
            w = h * state.ratio;
          } else {
            w = Math.max(min, w);
            h = w / state.ratio;
          }
          if (w > W) { w = W; h = w / state.ratio; }
          if (h > H) { h = H; w = h * state.ratio; }

          l = drag.dir.indexOf('w') !== -1 ? right - w : l;
          t = drag.dir.indexOf('n') !== -1 ? bottom - h : t;
          right = l + w;
          bottom = t + h;

          if (l < 0) { l = 0; right = w; }
          if (right > W) { right = W; l = W - w; }
          if (t < 0) { t = 0; bottom = h; }
          if (bottom > H) { bottom = H; t = H - h; }
        }

        state.frac = {
          x: l / W,
          y: t / H,
          w: (right - l) / W,
          h: (bottom - t) / H
        };
        render();
      });

      function endDrag() {
        drag = null;
        box.classList.remove('is-dragging');
      }

      stage.addEventListener('pointerup', endDrag);
      stage.addEventListener('pointercancel', endDrag);

      saveBtn.addEventListener('click', function () {
        if (!state.img) {
          ui.toast('请先选择图片', 'err');
          return;
        }
        var nw = state.img.naturalWidth;
        var nh = state.img.naturalHeight;
        var sx = Math.round(state.frac.x * nw);
        var sy = Math.round(state.frac.y * nh);
        var sw = Math.max(1, Math.round(state.frac.w * nw));
        var sh = Math.max(1, Math.round(state.frac.h * nh));
        if (sx + sw > nw) sw = nw - sx;
        if (sy + sh > nh) sh = nh - sy;

        var canvas = document.createElement('canvas');
        canvas.width = sw;
        canvas.height = sh;
        var ctx = canvas.getContext('2d');
        if (!ctx) {
          ui.toast('当前浏览器不支持画布处理', 'err');
          return;
        }
        var mime = formatSelect.value;
        if (mime === 'image/jpeg') {
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, sw, sh);
        }
        ctx.drawImage(state.img, sx, sy, sw, sh, 0, 0, sw, sh);

        canvas.toBlob(function (blob) {
          if (!blob) {
            ui.toast('导出失败，请重试', 'err');
            return;
          }
          var ext = mime === 'image/jpeg' ? 'jpg' : 'png';
          ui.download(state.name + '-crop.' + ext, blob, mime);
        }, mime, 0.92);
      });
    }
  });
})();
