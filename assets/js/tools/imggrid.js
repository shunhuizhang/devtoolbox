(function () {
  'use strict';

  var ui = DTB.ui;

  var LAYOUTS = [
    { label: '3 × 3 九宫格', rows: 3, cols: 3 },
    { label: '2 × 2', rows: 2, cols: 2 },
    { label: '3 × 1 横切', rows: 1, cols: 3 },
    { label: '1 × 3 竖切', rows: 3, cols: 1 },
    { label: '2 × 3', rows: 2, cols: 3 },
    { label: '3 × 2', rows: 3, cols: 2 },
    { label: '4 × 4', rows: 4, cols: 4 }
  ];

  DTB.registerTool({
    id: 'imggrid',
    name: '九宫格切图',
    desc: '把一张图片切成多块，支持 3×3 九宫格、2×2、横竖切分与 4×4，适合发朋友圈和排版。',
    keywords: ['九宫格', '切图', '图片切割', 'grid', 'image', '朋友圈', '拼图', '切片'],
    render: function (root) {
      root.innerHTML = '' +
        '<div class="split">' +
          '<section class="pane">' +
            '<div class="pane-head"><span class="pane-label">原图与切分预览</span>' +
              '<div class="pane-actions"><button class="btn btn-ghost btn-sm" type="button" data-act="pick" hidden>重新选择</button></div>' +
            '</div>' +
            '<div class="pane-body">' +
              '<label class="drop-zone" id="gridDrop">' +
                '<input id="gridFile" type="file" accept="image/*" hidden>' +
                '<span>点击选择图片，或把图片拖到这里<br><span class="hint">支持 JPG、PNG、WebP 等格式</span></span>' +
              '</label>' +
              '<div class="grid-stage" id="gridStage" hidden>' +
                '<img id="gridImg" alt="待切分的图片" draggable="false">' +
                '<div class="grid-lines" id="gridLines"></div>' +
              '</div>' +
              '<p class="hint" id="gridMeta"></p>' +
            '</div>' +
          '</section>' +
          '<section class="pane">' +
            '<div class="pane-head"><span class="pane-label">切分设置</span></div>' +
            '<div class="pane-body">' +
              '<label class="field-inline">切分方式' +
                '<select class="input" id="gridLayout">' +
                  LAYOUTS.map(function (item, index) {
                    return '<option value="' + index + '"' + (index === 0 ? ' selected' : '') + '>' + item.label + '</option>';
                  }).join('') +
                '</select>' +
              '</label>' +
              '<p class="hint">按原图像素等分，余数分配到最后一列 / 最后一行，导出为 PNG。</p>' +
              '<div class="toolbar-row">' +
                '<button class="btn btn-primary" type="button" id="gridRun" disabled>生成切片</button>' +
              '</div>' +
            '</div>' +
          '</section>' +
        '</div>' +
        '<section class="pane" id="gridResultPane" hidden>' +
          '<div class="pane-head"><span class="pane-label" id="gridResultLabel">切片结果</span>' +
            '<div class="pane-actions"><button class="btn btn-ghost btn-sm" type="button" id="gridSaveAll">全部下载</button></div>' +
          '</div>' +
          '<div class="pane-body"><div class="slice-grid" id="gridSlices"></div></div>' +
        '</section>';

      var input = root.querySelector('#gridFile');
      var drop = root.querySelector('#gridDrop');
      var stage = root.querySelector('#gridStage');
      var img = root.querySelector('#gridImg');
      var lines = root.querySelector('#gridLines');
      var meta = root.querySelector('#gridMeta');
      var layoutSelect = root.querySelector('#gridLayout');
      var runBtn = root.querySelector('#gridRun');
      var resultPane = root.querySelector('#gridResultPane');
      var resultLabel = root.querySelector('#gridResultLabel');
      var slicesBox = root.querySelector('#gridSlices');
      var saveAllBtn = root.querySelector('#gridSaveAll');
      var pickBtn = root.querySelector('[data-act="pick"]');

      var state = { img: null, name: 'image', slices: [] };

      function layout() {
        return LAYOUTS[Number(layoutSelect.value) || 0];
      }

      function drawLines() {
        var item = layout();
        var html = '';
        var c;
        var r;
        for (c = 1; c < item.cols; c += 1) {
          html += '<span class="grid-line grid-line-v" style="left:' + (c / item.cols * 100) + '%"></span>';
        }
        for (r = 1; r < item.rows; r += 1) {
          html += '<span class="grid-line grid-line-h" style="top:' + (r / item.rows * 100) + '%"></span>';
        }
        lines.innerHTML = html;
        if (state.img) {
          var nw = state.img.naturalWidth;
          var nh = state.img.naturalHeight;
          meta.textContent = state.img.naturalWidth + ' × ' + state.img.naturalHeight + ' px · ' +
            '每片约 ' + Math.round(nw / item.cols) + ' × ' + Math.round(nh / item.rows) + ' px';
        }
      }

      function boundaries(total, count) {
        var list = [0];
        var i;
        for (i = 1; i < count; i += 1) list.push(Math.round(total * i / count));
        list.push(total);
        return list;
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
            state.slices = [];
            img.src = dataUrl;
            stage.hidden = false;
            pickBtn.hidden = false;
            runBtn.disabled = false;
            resultPane.hidden = true;
            slicesBox.innerHTML = '';
            drawLines();
            meta.textContent = file.name + ' · ' + ui.formatBytes(file.size) + ' · ' +
              image.naturalWidth + ' × ' + image.naturalHeight + ' px';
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

      function generate() {
        if (!state.img) {
          ui.toast('请先选择图片', 'err');
          return;
        }
        var item = layout();
        var nw = state.img.naturalWidth;
        var nh = state.img.naturalHeight;
        if (nw < item.cols || nh < item.rows) {
          ui.toast('图片太小，无法切分成这么多块', 'err');
          return;
        }

        var xs = boundaries(nw, item.cols);
        var ys = boundaries(nh, item.rows);
        state.slices = [];
        slicesBox.innerHTML = '';

        var r;
        var c;
        for (r = 0; r < item.rows; r += 1) {
          for (c = 0; c < item.cols; c += 1) {
            var x = xs[c];
            var y = ys[r];
            var w = xs[c + 1] - x;
            var h = ys[r + 1] - y;
            if (w <= 0 || h <= 0) continue;

            var canvas = document.createElement('canvas');
            canvas.width = w;
            canvas.height = h;
            var ctx = canvas.getContext('2d');
            if (!ctx) {
              ui.toast('当前浏览器不支持画布处理', 'err');
              return;
            }
            ctx.drawImage(state.img, x, y, w, h, 0, 0, w, h);
            var url = canvas.toDataURL('image/png');
            var name = state.name + '-r' + (r + 1) + 'c' + (c + 1) + '.png';
            state.slices.push({ name: name, url: url });

            var card = document.createElement('div');
            card.className = 'slice-item';
            card.innerHTML =
              '<img src="' + url + '" alt="第 ' + (r + 1) + ' 行第 ' + (c + 1) + ' 列">' +
              '<span class="slice-name"><b>第 ' + (r + 1) + ' 行 · 第 ' + (c + 1) + ' 列</b><br>' + w + ' × ' + h + ' px</span>' +
              '<button class="btn btn-ghost btn-sm" type="button">下载</button>';
            card.querySelector('button').addEventListener('click', function (slice) {
              return function () { save(slice); };
            }(state.slices[state.slices.length - 1]));
            slicesBox.appendChild(card);
          }
        }

        resultLabel.textContent = '切片结果 · ' + state.slices.length + ' 张';
        resultPane.hidden = state.slices.length === 0;
        saveAllBtn.disabled = state.slices.length === 0;
        if (!state.slices.length) {
          ui.toast('没有生成切片，请换一张图片', 'err');
          return;
        }
        ui.toast('已生成 ' + state.slices.length + ' 张切片');
      }

      function save(slice) {
        var link = document.createElement('a');
        link.href = slice.url;
        link.download = slice.name;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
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

      layoutSelect.addEventListener('change', drawLines);
      runBtn.addEventListener('click', generate);

      saveAllBtn.addEventListener('click', function () {
        if (!state.slices.length) return;
        state.slices.forEach(function (slice, index) {
          window.setTimeout(function () { save(slice); }, index * 260);
        });
        ui.toast('开始下载 ' + state.slices.length + ' 张切片');
      });
    }
  });
})();
