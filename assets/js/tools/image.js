(function () {
  'use strict';

  var ui = DTB.ui;

  DTB.registerTool({
    id: 'image',
    name: '图片转 Base64',
    desc: '把本地图片转换为 Data URI，可直接用于内联样式或接口请求。',
    keywords: ['图片', 'base64', 'data uri', 'image', '编码', '内联', '上传'],
    render: function (root) {
      root.innerHTML = '' +
        '<div class="split">' +
          '<section class="pane">' +
            '<div class="pane-head"><span class="pane-label">选择图片</span></div>' +
            '<div class="pane-body">' +
              '<label class="drop-zone" id="imgDrop">' +
                '<input id="imgFile" type="file" accept="image/*" hidden>' +
                '<span>点击选择图片，或把图片拖到这里<br><span class="hint">支持 PNG、JPG、SVG、WebP 等常见格式</span></span>' +
              '</label>' +
              '<div class="image-preview" id="imgPreview" hidden><img id="imgPreviewEl" alt="图片预览"></div>' +
            '</div>' +
          '</section>' +
          '<section class="pane">' +
            '<div class="pane-head"><span class="pane-label">Data URI</span>' +
              '<div class="pane-actions"><button class="btn btn-ghost btn-sm" type="button" data-act="copy">复制</button></div>' +
            '</div>' +
            '<div class="pane-body">' +
              '<textarea class="codearea" id="imgOut" spellcheck="false" readonly placeholder="选择图片后生成 Base64 Data URI"></textarea>' +
              '<p class="hint" id="imgMeta"></p>' +
            '</div>' +
          '</section>' +
        '</div>';

      var input = root.querySelector('#imgFile');
      var zone = root.querySelector('#imgDrop');
      var preview = root.querySelector('#imgPreview');
      var previewImg = root.querySelector('#imgPreviewEl');
      var output = root.querySelector('#imgOut');
      var meta = root.querySelector('#imgMeta');

      function handleFile(file) {
        if (!file) return;
        if (!/^image\//.test(file.type)) {
          ui.toast('请选择图片文件', 'err');
          return;
        }
        if (file.size > 8 * 1024 * 1024) {
          ui.toast('图片超过 8 MB，请先压缩', 'err');
          return;
        }

        var reader = new FileReader();
        reader.onload = function () {
          output.value = String(reader.result);
          previewImg.src = String(reader.result);
          preview.hidden = false;
          meta.textContent = file.name + ' · 原始 ' + ui.formatBytes(file.size) +
            ' · Base64 约 ' + ui.formatBytes(Math.round(String(reader.result).length * 0.75));
          ui.toast('已转换为 Base64');
        };
        reader.onerror = function () {
          ui.toast('读取图片失败', 'err');
        };
        reader.readAsDataURL(file);
      }

      input.addEventListener('change', function () {
        handleFile(input.files && input.files[0]);
      });

      zone.addEventListener('dragover', function (event) {
        event.preventDefault();
        zone.classList.add('is-over');
      });

      zone.addEventListener('dragleave', function () {
        zone.classList.remove('is-over');
      });

      zone.addEventListener('drop', function (event) {
        event.preventDefault();
        zone.classList.remove('is-over');
        var file = event.dataTransfer && event.dataTransfer.files[0];
        handleFile(file);
      });

      root.addEventListener('click', function (event) {
        var button = event.target.closest('[data-act]');
        if (!button) return;
        if (button.getAttribute('data-act') === 'copy') {
          if (!output.value) {
            ui.toast('还没有可复制的内容', 'err');
            return;
          }
          ui.copy(output.value, 'Data URI 已复制');
        }
      });
    }
  });
})();
