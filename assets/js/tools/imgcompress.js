(function () {
  'use strict';

  var ui = DTB.ui;

  function clamp(value, min, max) {
    return Math.min(max, Math.max(min, value));
  }

  DTB.registerTool({
    id: 'imgcompress',
    name: '图片压缩',
    desc: '在本地压缩 JPG / PNG / WebP，可调质量与输出尺寸，图片不会上传服务器。',
    keywords: ['图片压缩', '压缩图片', 'compress', 'image', 'jpg', 'jpeg', 'png', 'webp', '质量', '尺寸', '缩小'],
    render: function (root) {
      root.innerHTML = '' +
        '<div class="split">' +
          '<section class="pane">' +
            '<div class="pane-head"><span class="pane-label">原图</span>' +
              '<div class="pane-actions"><button class="btn btn-ghost btn-sm" type="button" data-act="pick" hidden>重新选择</button></div>' +
            '</div>' +
            '<div class="pane-body">' +
              '<label class="drop-zone" id="cmpDrop">' +
                '<input id="cmpFile" type="file" accept="image/*" hidden>' +
                '<span>点击选择图片，或把图片拖到这里<br><span class="hint">支持 JPG、PNG、WebP 等常见格式</span></span>' +
              '</label>' +
              '<div class="image-preview" id="cmpPreview" hidden><img id="cmpImg" alt="原图预览"></div>' +
              '<p class="hint" id="cmpMeta"></p>' +
            '</div>' +
          '</section>' +
          '<section class="pane">' +
            '<div class="pane-head"><span class="pane-label">压缩设置</span></div>' +
            '<div class="pane-body">' +
              '<label class="field-inline">输出格式' +
                '<select class="input" id="cmpFormat">' +
                  '<option value="image/jpeg">JPG</option>' +
                  '<option value="image/png">PNG</option>' +
                  '<option value="image/webp">WebP</option>' +
                '</select>' +
              '</label>' +
              '<label class="range-row">压缩质量' +
                '<input id="cmpQuality" type="range" min="10" max="100" step="5" value="80">' +
                '<b id="cmpQualityVal">80</b>' +
              '</label>' +
              '<label class="field-inline"><input id="cmpResize" type="checkbox"> 调整输出尺寸</label>' +
              '<div class="input-row" id="cmpSizeRow" hidden>' +
                '<input class="input" id="cmpWidth" type="number" min="1" placeholder="宽">' +
                '<span class="hint">×</span>' +
                '<input class="input" id="cmpHeight" type="number" min="1" placeholder="高">' +
                '<span class="hint">px</span>' +
              '</div>' +
              '<label class="field-inline" id="cmpKeepRow" hidden><input id="cmpKeep" type="checkbox" checked> 保持宽高比</label>' +
              '<div class="calc" id="cmpResult"></div>' +
              '<div class="image-preview" id="cmpOutPreview" hidden><img id="cmpOutImg" alt="压缩结果预览"></div>' +
              '<div class="toolbar-row">' +
                '<button class="btn btn-primary" type="button" id="cmpSave" disabled>下载压缩图片</button>' +
              '</div>' +
              '<p class="hint">压缩在浏览器本地完成，图片不会上传；修改设置会自动重新压缩。</p>' +
            '</div>' +
          '</section>' +
        '</div>';

      var input = root.querySelector('#cmpFile');
      var drop = root.querySelector('#cmpDrop');
      var preview = root.querySelector('#cmpPreview');
      var previewImg = root.querySelector('#cmpImg');
      var meta = root.querySelector('#cmpMeta');
      var format = root.querySelector('#cmpFormat');
      var quality = root.querySelector('#cmpQuality');
      var qualityVal = root.querySelector('#cmpQualityVal');
      var resize = root.querySelector('#cmpResize');
      var sizeRow = root.querySelector('#cmpSizeRow');
      var keepRow = root.querySelector('#cmpKeepRow');
      var keep = root.querySelector('#cmpKeep');
      var widthInput = root.querySelector('#cmpWidth');
      var heightInput = root.querySelector('#cmpHeight');
      var resultBox = root.querySelector('#cmpResult');
      var outPreview = root.querySelector('#cmpOutPreview');
      var outImg = root.querySelector('#cmpOutImg');
      var saveBtn = root.querySelector('#cmpSave');
      var pickBtn = root.querySelector('[data-act="pick"]');

      var imgEl = null;
      var fileRef = null;
      var baseName = 'image';
      var resultBlob = null;
      var jobSeq = 0;
      var timer = null;

      var probe = document.createElement('canvas');
      if (probe.toDataURL('image/webp').indexOf('image/webp') !== 0) {
        var webpOption = format.querySelector('option[value="image/webp"]');
        if (webpOption) webpOption.parentNode.removeChild(webpOption);
      }

      function row(label, value) {
        return '<div class="calc-row"><span>' + ui.escape(label) + '</span><b>' + ui.escape(value) + '</b></div>';
      }

      function clearResult() {
        jobSeq += 1;
        resultBlob = null;
        outPreview.hidden = true;
        outImg.removeAttribute('src');
        resultBox.innerHTML = '';
        saveBtn.disabled = true;
      }

      function schedule() {
        if (!imgEl) return;
        window.clearTimeout(timer);
        timer = window.setTimeout(run, 160);
      }

      function run() {
        if (!imgEl) return;
        var seq = ++jobSeq;
        resultBlob = null;
        saveBtn.disabled = true;
        var mime = format.value;
        var q = clamp(Number(quality.value) || 80, 10, 100) / 100;
        var nw = imgEl.naturalWidth || imgEl.width;
        var nh = imgEl.naturalHeight || imgEl.height;
        var outW = nw;
        var outH = nh;

        if (resize.checked) {
          var w = Math.round(Number(widthInput.value));
          var h = Math.round(Number(heightInput.value));
          if (w > 0) {
            outW = w;
            outH = keep.checked ? Math.max(1, Math.round(w * nh / nw)) : (h > 0 ? h : nh);
          } else if (h > 0) {
            outH = h;
            outW = keep.checked ? Math.max(1, Math.round(h * nw / nh)) : nw;
          }
          outW = clamp(outW, 1, 20000);
          outH = clamp(outH, 1, 20000);
        }

        var canvas = document.createElement('canvas');
        canvas.width = outW;
        canvas.height = outH;
        var ctx = canvas.getContext('2d');
        if (!ctx) {
          ui.toast('当前浏览器不支持画布处理', 'err');
          return;
        }
        if (mime === 'image/jpeg') {
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, outW, outH);
        }
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(imgEl, 0, 0, outW, outH);

        canvas.toBlob(function (blob) {
          if (seq !== jobSeq) return;
          if (!blob) {
            ui.toast('压缩失败，请换一种输出格式', 'err');
            return;
          }
          var reader = new FileReader();
          reader.onload = function () {
            if (seq !== jobSeq) return;
            resultBlob = blob;
            outImg.src = String(reader.result);
            outPreview.hidden = false;
            updateResult(blob, outW, outH);
            saveBtn.disabled = false;
          };
          reader.onerror = function () {
            ui.toast('生成预览失败', 'err');
          };
          reader.readAsDataURL(blob);
        }, mime, q);
      }

      function updateResult(blob, outW, outH) {
        var before = fileRef ? fileRef.size : 0;
        var saved = before - blob.size;
        var pct = before > 0 ? Math.round(saved / before * 100) : 0;
        var saveText = saved > 0
          ? ui.formatBytes(saved) + '（' + pct + '%）'
          : (saved === 0 ? '基本不变' : '反而变大 ' + ui.formatBytes(-saved));
        resultBox.innerHTML =
          row('原文件', ui.formatBytes(before)) +
          row('压缩后', ui.formatBytes(blob.size)) +
          row('节省', saveText) +
          row('输出尺寸', outW + ' × ' + outH + ' px');
      }

      function syncSizeFields() {
        sizeRow.hidden = !resize.checked;
        keepRow.hidden = !resize.checked;
        if (resize.checked && imgEl) {
          if (!Number(widthInput.value)) widthInput.value = imgEl.naturalWidth;
          if (!Number(heightInput.value)) heightInput.value = imgEl.naturalHeight;
        }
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
            imgEl = image;
            fileRef = file;
            baseName = file.name.replace(/\.[^.]+$/, '') || 'image';
            previewImg.src = dataUrl;
            preview.hidden = false;
            pickBtn.hidden = false;
            widthInput.value = image.naturalWidth;
            heightInput.value = image.naturalHeight;
            meta.textContent = file.name + ' · ' + ui.formatBytes(file.size) + ' · ' +
              image.naturalWidth + ' × ' + image.naturalHeight + ' px';
            clearResult();
            syncSizeFields();
            run();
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

      quality.addEventListener('input', function () {
        qualityVal.textContent = quality.value;
        schedule();
      });

      format.addEventListener('change', function () {
        quality.disabled = format.value === 'image/png';
        schedule();
      });

      resize.addEventListener('change', function () {
        syncSizeFields();
        schedule();
      });

      keep.addEventListener('change', schedule);

      widthInput.addEventListener('input', function () {
        if (!imgEl || !keep.checked) return;
        var w = Number(widthInput.value);
        if (w > 0) heightInput.value = Math.max(1, Math.round(w * imgEl.naturalHeight / imgEl.naturalWidth));
      });

      heightInput.addEventListener('input', function () {
        if (!imgEl || !keep.checked) return;
        var h = Number(heightInput.value);
        if (h > 0) widthInput.value = Math.max(1, Math.round(h * imgEl.naturalWidth / imgEl.naturalHeight));
      });

      widthInput.addEventListener('change', schedule);
      heightInput.addEventListener('change', schedule);

      saveBtn.addEventListener('click', function () {
        if (!resultBlob) return;
        var ext = format.value === 'image/png' ? 'png' : format.value === 'image/webp' ? 'webp' : 'jpg';
        ui.download(baseName + '-min.' + ext, resultBlob, format.value);
      });
    }
  });
})();
