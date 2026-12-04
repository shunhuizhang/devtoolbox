(function () {
  'use strict';

  var ui = DTB.ui;

  var PRESETS = [
    { id: 'one', name: '一寸 25×35mm', w: 295, h: 413, mm: '25 × 35 mm' },
    { id: 'small-one', name: '小一寸 22×32mm', w: 260, h: 378, mm: '22 × 32 mm' },
    { id: 'big-one', name: '大一寸 33×48mm', w: 390, h: 567, mm: '33 × 48 mm' },
    { id: 'two', name: '二寸 35×49mm', w: 413, h: 579, mm: '35 × 49 mm' },
    { id: 'small-two', name: '小二寸 35×45mm', w: 413, h: 531, mm: '35 × 45 mm' },
    { id: 'hk-macau', name: '港澳通行证 33×48mm', w: 390, h: 567, mm: '33 × 48 mm' },
    { id: 'us-visa', name: '赴美签证 51×51mm', w: 600, h: 600, mm: '51 × 51 mm' },
    { id: 'custom', name: '自定义尺寸', w: 413, h: 579, mm: '' }
  ];

  function clamp(value, min, max) {
    return Math.min(max, Math.max(min, value));
  }

  DTB.registerTool({
    id: 'photo',
    name: '证件照裁剪',
    desc: '按一寸、二寸、签证等标准尺寸裁剪证件照，支持拖动与缩放取景，按 300 DPI 导出 JPG。',
    keywords: ['证件照', '一寸', '二寸', '照片', 'photo', 'id photo', '头像', '签证', '尺寸', '300dpi'],
    render: function (root) {
      root.innerHTML = '' +
        '<div class="split">' +
          '<section class="pane">' +
            '<div class="pane-head"><span class="pane-label">取景预览</span>' +
              '<div class="pane-actions"><button class="btn btn-ghost btn-sm" type="button" data-act="pick" hidden>重新选择</button></div>' +
            '</div>' +
            '<div class="pane-body">' +
              '<label class="drop-zone" id="photoDrop">' +
                '<input id="photoFile" type="file" accept="image/*" hidden>' +
                '<span>点击选择照片，或拖到这里<br><span class="hint">建议使用正面、光线均匀的半身照</span></span>' +
              '</label>' +
              '<div class="photo-stage" id="photoStage" hidden><canvas id="photoCanvas"></canvas></div>' +
              '<p class="hint" id="photoMeta"></p>' +
            '</div>' +
          '</section>' +
          '<section class="pane">' +
            '<div class="pane-head"><span class="pane-label">证件照设置</span></div>' +
            '<div class="pane-body">' +
              '<label class="field-inline">标准尺寸' +
                '<select class="input" id="photoPreset">' +
                  PRESETS.map(function (item) {
                    return '<option value="' + item.id + '">' + item.name + '</option>';
                  }).join('') +
                '</select>' +
              '</label>' +
              '<div class="input-row" id="photoCustomRow" hidden>' +
                '<input class="input" id="photoCustomW" type="number" min="1" value="413" placeholder="宽">' +
                '<span class="hint">×</span>' +
                '<input class="input" id="photoCustomH" type="number" min="1" value="579" placeholder="高">' +
                '<span class="hint">px</span>' +
              '</div>' +
              '<label class="range-row">缩放' +
                '<input id="photoZoom" type="range" min="100" max="300" step="5" value="100">' +
                '<b id="photoZoomVal">100%</b>' +
              '</label>' +
              '<p class="hint">在预览框内拖动照片调整取景位置，用缩放滑杆放大或缩小。</p>' +
              '<div class="calc">' +
                '<div class="calc-row"><span>导出尺寸</span><b id="photoSize">—</b></div>' +
                '<div class="calc-row"><span>物理尺寸</span><b id="photoMm">—</b></div>' +
              '</div>' +
              '<div class="toolbar-row">' +
                '<button class="btn btn-primary" type="button" id="photoSave" disabled>导出证件照 JPG</button>' +
              '</div>' +
            '</div>' +
          '</section>' +
        '</div>';

      var input = root.querySelector('#photoFile');
      var drop = root.querySelector('#photoDrop');
      var stage = root.querySelector('#photoStage');
      var canvas = root.querySelector('#photoCanvas');
      var meta = root.querySelector('#photoMeta');
      var presetSelect = root.querySelector('#photoPreset');
      var customRow = root.querySelector('#photoCustomRow');
      var customW = root.querySelector('#photoCustomW');
      var customH = root.querySelector('#photoCustomH');
      var zoomInput = root.querySelector('#photoZoom');
      var zoomVal = root.querySelector('#photoZoomVal');
      var sizeText = root.querySelector('#photoSize');
      var mmText = root.querySelector('#photoMm');
      var saveBtn = root.querySelector('#photoSave');
      var pickBtn = root.querySelector('[data-act="pick"]');

      var state = {
        img: null,
        name: 'photo',
        zoom: 1,
        dx: 0,
        dy: 0
      };
      var drag = null;

      function preset() {
        var id = presetSelect.value;
        var found = PRESETS[0];
        PRESETS.forEach(function (item) {
          if (item.id === id) found = item;
        });
        return found;
      }

      function targetSize() {
        var item = preset();
        if (item.id === 'custom') {
          return {
            w: Math.max(1, Math.round(Number(customW.value) || 413)),
            h: Math.max(1, Math.round(Number(customH.value) || 579))
          };
        }
        return { w: item.w, h: item.h };
      }

      function updateInfo() {
        var target = targetSize();
        sizeText.textContent = target.w + ' × ' + target.h + ' px';
        var item = preset();
        var mm = item.id === 'custom'
          ? (target.w / 300 * 25.4).toFixed(1) + ' × ' + (target.h / 300 * 25.4).toFixed(1) + ' mm（按 300 DPI）'
          : item.mm + '（300 DPI）';
        mmText.textContent = mm;
      }

      function boxSize() {
        return { w: stage.clientWidth, h: stage.clientHeight };
      }

      function zoomScale(boxW, boxH) {
        if (!state.img) return 1;
        return Math.max(boxW / state.img.naturalWidth, boxH / state.img.naturalHeight) * state.zoom;
      }

      function clampOffsets() {
        if (!state.img) return;
        var box = boxSize();
        if (!box.w || !box.h) return;
        var k = zoomScale(box.w, box.h);
        var maxX = Math.max(0, (state.img.naturalWidth * k - box.w) / 2);
        var maxY = Math.max(0, (state.img.naturalHeight * k - box.h) / 2);
        state.dx = clamp(state.dx, -maxX, maxX);
        state.dy = clamp(state.dy, -maxY, maxY);
      }

      function draw() {
        if (!state.img) return;
        var box = boxSize();
        if (!box.w || !box.h) return;
        var dpr = Math.min(2, window.devicePixelRatio || 1);
        var pw = Math.round(box.w * dpr);
        var ph = Math.round(box.h * dpr);
        if (canvas.width !== pw || canvas.height !== ph) {
          canvas.width = pw;
          canvas.height = ph;
        }
        var ctx = canvas.getContext('2d');
        if (!ctx) return;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, box.w, box.h);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, box.w, box.h);
        var k = zoomScale(box.w, box.h);
        var dw = state.img.naturalWidth * k;
        var dh = state.img.naturalHeight * k;
        var x = (box.w - dw) / 2 + state.dx;
        var y = (box.h - dh) / 2 + state.dy;
        ctx.drawImage(state.img, x, y, dw, dh);
      }

      function applyPreset() {
        var target = targetSize();
        stage.style.aspectRatio = target.w + ' / ' + target.h;
        customRow.hidden = preset().id !== 'custom';
        state.zoom = 1;
        state.dx = 0;
        state.dy = 0;
        zoomInput.value = '100';
        zoomVal.textContent = '100%';
        updateInfo();
        window.requestAnimationFrame(draw);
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
            state.name = file.name.replace(/\.[^.]+$/, '') || 'photo';
            stage.hidden = false;
            pickBtn.hidden = false;
            saveBtn.disabled = false;
            meta.textContent = file.name + ' · ' + image.naturalWidth + ' × ' + image.naturalHeight + ' px';
            applyPreset();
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

      presetSelect.addEventListener('change', applyPreset);
      customW.addEventListener('change', applyPreset);
      customH.addEventListener('change', applyPreset);

      zoomInput.addEventListener('input', function () {
        state.zoom = clamp(Number(zoomInput.value) / 100, 1, 3);
        zoomVal.textContent = zoomInput.value + '%';
        clampOffsets();
        draw();
      });

      stage.addEventListener('pointerdown', function (event) {
        if (!state.img) return;
        event.preventDefault();
        drag = {
          sx: event.clientX,
          sy: event.clientY,
          dx: state.dx,
          dy: state.dy
        };
        try { stage.setPointerCapture(event.pointerId); } catch (e) { /* 忽略 */ }
        stage.classList.add('is-dragging');
      });

      stage.addEventListener('pointermove', function (event) {
        if (!drag) return;
        event.preventDefault();
        state.dx = drag.dx + (event.clientX - drag.sx);
        state.dy = drag.dy + (event.clientY - drag.sy);
        clampOffsets();
        draw();
      });

      function endDrag() {
        drag = null;
        stage.classList.remove('is-dragging');
      }

      stage.addEventListener('pointerup', endDrag);
      stage.addEventListener('pointercancel', endDrag);

      function onResize() {
        if (!state.img) return;
        clampOffsets();
        draw();
      }
      window.addEventListener('resize', onResize);

      saveBtn.addEventListener('click', function () {
        if (!state.img) {
          ui.toast('请先选择照片', 'err');
          return;
        }
        var target = targetSize();
        var box = boxSize();
        if (!box.w || !box.h) return;
        var k = zoomScale(box.w, box.h);
        var x = (box.w - state.img.naturalWidth * k) / 2 + state.dx;
        var y = (box.h - state.img.naturalHeight * k) / 2 + state.dy;
        var sx = -x / k;
        var sy = -y / k;
        var sw = box.w / k;
        var sh = box.h / k;
        var nw = state.img.naturalWidth;
        var nh = state.img.naturalHeight;
        if (sx < 0) { sw += sx; sx = 0; }
        if (sy < 0) { sh += sy; sy = 0; }
        if (sx + sw > nw) sw = nw - sx;
        if (sy + sh > nh) sh = nh - sy;
        sw = Math.max(1, sw);
        sh = Math.max(1, sh);

        var out = document.createElement('canvas');
        out.width = target.w;
        out.height = target.h;
        var ctx = out.getContext('2d');
        if (!ctx) {
          ui.toast('当前浏览器不支持画布处理', 'err');
          return;
        }
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, target.w, target.h);
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(state.img, sx, sy, sw, sh, 0, 0, target.w, target.h);

        out.toBlob(function (blob) {
          if (!blob) {
            ui.toast('导出失败，请重试', 'err');
            return;
          }
          ui.download(state.name + '-idphoto.jpg', blob, 'image/jpeg');
        }, 'image/jpeg', 0.94);
      });

      return function cleanup() {
        window.removeEventListener('resize', onResize);
      };
    }
  });
})();
