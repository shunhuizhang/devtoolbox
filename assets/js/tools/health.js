(function () {
  'use strict';

  var ui = DTB.ui;

  var ACTIVITY = {
    '1.2': '久坐（几乎不运动）',
    '1.375': '轻度活动（每周 1–3 次）',
    '1.55': '中度活动（每周 3–5 次）',
    '1.725': '高强度（每周 6–7 次）',
    '1.9': '运动员 / 体力劳动'
  };

  DTB.registerTool({
    id: 'health',
    name: '健康指标',
    desc: '根据身高体重计算 BMI 与体重区间，用 Mifflin-St Jeor 公式估算基础代谢与每日消耗，适合体测与健康管理。',
    keywords: ['BMI', '体重', '身高', '基础代谢', '热量', '健康', '体脂', 'health', 'bmi', 'calorie'],
    render: function (root) {
      root.innerHTML = '' +
        '<div class="split">' +
          '<section class="pane">' +
            '<div class="pane-head"><span class="pane-label">身体数据</span></div>' +
            '<div class="pane-body">' +
              '<label class="field-inline">性别' +
                '<select class="input" id="healthSex"><option value="male">男</option><option value="female">女</option></select>' +
              '</label>' +
              '<label class="field-inline" style="margin-top:10px">年龄<input class="input code" id="healthAge" type="number" value="20" style="width:80px"></label>' +
              '<label class="field-inline" style="margin-top:10px">身高（cm）<input class="input code" id="healthHeight" type="number" value="175"></label>' +
              '<label class="field-inline" style="margin-top:10px">体重（kg）<input class="input code" id="healthWeight" type="number" step="0.1" value="65"></label>' +
              '<label class="field-inline" style="margin-top:10px">活动水平' +
                '<select class="input" id="healthActivity">' +
                  Object.keys(ACTIVITY).map(function (key) {
                    return '<option value="' + key + '"' + (key === '1.55' ? ' selected' : '') + '>' + ACTIVITY[key] + '</option>';
                  }).join('') +
                '</select>' +
              '</label>' +
              '<p class="hint">仅作健康参考，不构成医学建议；运动员或孕期人群请咨询专业人士。</p>' +
            '</div>' +
          '</section>' +
          '<section class="pane">' +
            '<div class="pane-head"><span class="pane-label">评估结果</span></div>' +
            '<div class="pane-body">' +
              '<div class="stat-grid" id="healthStats"></div>' +
              '<p class="status-note" id="healthNote"></p>' +
            '</div>' +
          '</section>' +
        '</div>';

      var sex = root.querySelector('#healthSex');
      var age = root.querySelector('#healthAge');
      var height = root.querySelector('#healthHeight');
      var weight = root.querySelector('#healthWeight');
      var activity = root.querySelector('#healthActivity');
      var stats = root.querySelector('#healthStats');
      var note = root.querySelector('#healthNote');

      function bmiLabel(bmi) {
        if (bmi < 18.5) return { text: '偏瘦', kind: 'is-err' };
        if (bmi < 24) return { text: '正常', kind: 'is-ok' };
        if (bmi < 28) return { text: '超重', kind: 'is-err' };
        return { text: '肥胖', kind: 'is-err' };
      }

      function calc() {
        var h = Number(height.value) / 100;
        var w = Number(weight.value);
        var a = Number(age.value);
        if (!h || !w || !a) {
          stats.innerHTML = '';
          note.textContent = '请填写完整的身高、体重和年龄。';
          note.className = 'status-note is-err';
          return;
        }

        var bmi = w / (h * h);
        var label = bmiLabel(bmi);
        var bmr = 10 * w + 6.25 * Number(height.value) - 5 * a + (sex.value === 'male' ? 5 : -161);
        var tdee = bmr * Number(activity.value);
        var low = 18.5 * h * h;
        var high = 23.9 * h * h;

        stats.innerHTML = [
          { value: bmi.toFixed(1), label: 'BMI · ' + label.text },
          { value: Math.round(bmr) + ' kcal', label: '基础代谢' },
          { value: Math.round(tdee) + ' kcal', label: '每日消耗' },
          { value: low.toFixed(1) + '–' + high.toFixed(1) + ' kg', label: '健康体重区间' }
        ].map(function (item) {
          return '<div class="stat-cell"><b>' + ui.escape(item.value) + '</b><span>' + item.label + '</span></div>';
        }).join('');

        note.className = 'status-note ' + label.kind;
        if (bmi < 18.5) {
          note.textContent = 'BMI 低于正常范围，可适当增加优质蛋白与力量训练，必要时咨询营养师。';
        } else if (bmi < 24) {
          note.textContent = 'BMI 处于中国成人正常范围，保持规律饮食与每周 3 次以上运动即可。';
        } else if (bmi < 28) {
          note.textContent = 'BMI 偏高，建议控制精制碳水与含糖饮料，每周累计 150 分钟中等强度运动。';
        } else {
          note.textContent = 'BMI 达到肥胖范围，建议制定渐进式减重计划，并咨询医生或营养师。';
        }
      }

      Array.prototype.forEach.call(root.querySelectorAll('input, select'), function (node) {
        node.addEventListener('input', calc);
        node.addEventListener('change', calc);
      });

      calc();
    }
  });
})();
