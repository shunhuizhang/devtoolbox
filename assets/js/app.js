(function () {
  'use strict';

  var store = DTB.store;
  var ui = DTB.ui;

  /* 工具编号顺序，保证列表、快捷键与编号一致 */
  var TOOL_ORDER = [
    'json', 'csv', 'base', 'naming',
    'encode', 'hash', 'jwt', 'image',
    'timestamp', 'uuid', 'password', 'timezone',
    'text', 'stats', 'diff', 'regex',
    'color', 'url', 'http', 'chmod', 'snippets',
    'unit', 'statcalc', 'chem',
    'cite', 'wordfreq', 'group',
    'finance', 'health', 'medical',
    'imgcompress', 'imgcrop', 'imggrid', 'imgwatermark', 'photo', 'pixel'
  ];

  var CATEGORIES = [
    { name: '格式化与转换', ids: ['json', 'csv', 'base', 'naming'] },
    { name: '编解码与安全', ids: ['encode', 'hash', 'jwt', 'image'] },
    { name: '时间与生成', ids: ['timestamp', 'uuid', 'password', 'timezone'] },
    { name: '文本处理', ids: ['text', 'stats', 'diff', 'regex'] },
    { name: '开发辅助', ids: ['color', 'url', 'http', 'chmod', 'snippets'] },
    { name: '数学与科学', ids: ['unit', 'statcalc', 'chem'] },
    { name: '学习与写作', ids: ['cite', 'wordfreq', 'group'] },
    { name: '生活与健康', ids: ['finance', 'health', 'medical'] },
    { name: '图片处理', ids: ['imgcompress', 'imgcrop', 'imggrid', 'imgwatermark', 'photo', 'pixel'] }
  ];

  /* 场景入口：按“我要做什么”组织已有工具，不新增工具 */
  var SCENES = [
    { id: 'paper', name: '写论文', desc: '引用格式、词频统计与文本整理', tools: ['cite', 'wordfreq', 'text', 'stats'] },
    { id: 'lab', name: '做实验', desc: '数值统计、单位换算、摩尔质量与进制', tools: ['statcalc', 'unit', 'chem', 'base'] },
    { id: 'exam', name: '备考', desc: '学习计划、番茄钟、随机分组与文本对比', tools: ['group', 'diff'] },
    { id: 'data', name: '处理数据', desc: 'CSV、JSON 与数值统计', tools: ['csv', 'json', 'statcalc'] },
    { id: 'debug', name: '调试代码', desc: 'JSON、正则、哈希与时间戳', tools: ['json', 'regex', 'hash', 'timestamp'] },
    { id: 'medical', name: '医学 / 护理', desc: '医学单位、健康指标与单位换算', tools: ['medical', 'health', 'unit'] }
  ];

  var tools = DTB.tools.slice().sort(function (a, b) {
    return TOOL_ORDER.indexOf(a.id) - TOOL_ORDER.indexOf(b.id);
  });
  var byId = {};

  var aiCategories = DTB.aiCategories || [];
  var aiTotal = aiCategories.reduce(function (sum, category) {
    return sum + category.sites.length;
  }, 0);

  /* 学生专区：常用学习平台入口 */
  var STUDENT_SITES = [
    { name: '学习通', url: 'https://i.chaoxing.com', desc: '课程学习、签到、作业与考试。', icon: 'assets/media/student/chaoxing.png' },
    { name: '智慧职教', url: 'https://www.icve.com.cn', desc: '职业教育资源库与在线课程。', icon: 'assets/media/student/icve.png' },
    { name: '中国大学MOOC', url: 'https://www.icourse163.org', desc: '名校公开课、测验与结课证书。', icon: 'assets/media/student/icourse163.png' },
    { name: '学堂在线', url: 'https://www.xuetangx.com', desc: '清华发起的在线课程平台。', icon: 'assets/media/student/xuetangx.png' },
    { name: '雨课堂', url: 'https://www.yuketang.cn', desc: '课堂互动、课件回放与作业。', icon: 'assets/media/student/yuketang.png' },
    { name: '国家智慧教育平台', url: 'https://www.smartedu.cn', desc: '国家级教育资源聚合入口。', icon: 'assets/media/student/smartedu.png' },
    { name: '百度学术', url: 'https://xueshu.baidu.com', desc: '论文检索、引用与文献管理。', icon: 'assets/media/student/xueshu.png' }
  ];

  /* 学生专区：学习资源（按方向分组，可持续扩充） */
  var STUDY_RESOURCES = [
    {
      name: '计算机与编程',
      links: [
        { name: 'Python 全栈专栏', star: true, url: 'https://blog.csdn.net/zsh_1314520/category_13108073.html', icon: 'assets/media/study/csdn.png', desc: 'Python 全栈学习笔记与实战记录' },
        { name: '廖雪峰官网', url: 'https://liaoxuefeng.com', icon: 'assets/media/study/liaoxuefeng.png', desc: 'Python / Java / Git 系列教程' },
        { name: '阮一峰的网络日志', url: 'https://www.ruanyifeng.com/blog/', icon: 'assets/media/study/ruanyifeng.png', desc: '前端与工程实践优质博客' },
        { name: '小林coding', url: 'https://xiaolincoding.com', icon: 'assets/media/study/xiaolincoding.png', desc: '图解网络、操作系统与 MySQL' },
        { name: '酷壳 CoolShell', url: 'https://coolshell.cn', icon: 'assets/media/study/coolshell.png', desc: '经典技术随笔与编程思维' },
        { name: '菜鸟教程', url: 'https://www.runoob.com', icon: 'assets/media/study/runoob.png', desc: '入门友好的编程教程' },
        { name: 'MDN 文档', url: 'https://developer.mozilla.org/zh-CN/', icon: 'assets/media/study/mdn.png', desc: 'Web 开发权威文档' },
        { name: 'GitHub', url: 'https://github.com', icon: 'assets/media/study/github.png', desc: '开源项目与代码托管' },
        { name: '掘金', url: 'https://juejin.cn', icon: 'assets/media/study/juejin.png', desc: '前端与后端技术社区' },
        { name: 'Stack Overflow', url: 'https://stackoverflow.com', icon: 'assets/media/study/stackoverflow.png', desc: '编程问题问答社区' }
      ]
    },
    {
      name: '公开课与通识',
      links: [
        { name: '中国大学MOOC', url: 'https://www.icourse163.org', icon: 'assets/media/student/icourse163.png', desc: '名校课程与结课证书' },
        { name: '学堂在线', url: 'https://www.xuetangx.com', icon: 'assets/media/student/xuetangx.png', desc: '清华发起的在线课程平台' },
        { name: '网易公开课', url: 'https://open.163.com', icon: 'assets/media/study/open163.png', desc: '国内外名校公开课' },
        { name: 'Coursera', url: 'https://www.coursera.org', icon: 'assets/media/study/coursera.png', desc: '海外名校在线课程' },
        { name: 'edX', url: 'https://www.edx.org', icon: 'assets/media/study/edx.png', desc: 'MIT、哈佛等高校课程' },
        { name: '可汗学院', url: 'https://zh.khanacademy.org', icon: 'assets/media/study/khan.png', desc: '数学与科学基础课' }
      ]
    },
    {
      name: '视频与社区',
      links: [
        { name: '哔哩哔哩', url: 'https://www.bilibili.com', icon: 'assets/media/study/bilibili.png', desc: '视频课程与学习 UP 主' },
        { name: '抖音', url: 'https://www.douyin.com', icon: 'assets/media/study/douyin.png', desc: '短视频知识与技能分享' },
        { name: '知乎', url: 'https://www.zhihu.com', icon: 'assets/media/study/zhihu.png', desc: '专业问答与经验分享' },
        { name: '小红书', url: 'https://www.xiaohongshu.com', icon: 'assets/media/study/xiaohongshu.png', desc: '学习笔记与备考经验' }
      ]
    },
    {
      name: '数学与理工',
      links: [
        { name: 'GeoGebra', url: 'https://www.geogebra.org', icon: 'assets/media/study/geogebra.png', desc: '函数与几何可视化' },
        { name: 'Desmos', url: 'https://www.desmos.com', icon: 'assets/media/study/desmos.png', desc: '在线图形计算器' },
        { name: 'Symbolab', url: 'https://www.symbolab.com', icon: 'assets/media/study/symbolab.png', desc: '高数解题与步骤推导' },
        { name: 'WolframAlpha', url: 'https://www.wolframalpha.com', icon: 'assets/media/study/wolframalpha.png', desc: '数学与科学计算引擎' },
        { name: '3Blue1Brown', url: 'https://www.3blue1brown.com', icon: 'assets/media/study/b3brown.png', desc: '线代与微积分可视化课程' }
      ]
    },
    {
      name: '外语与升学',
      links: [
        { name: '扇贝', url: 'https://www.shanbay.com', icon: 'assets/media/study/shanbay.png', desc: '单词与英语听说训练' },
        { name: '多邻国', url: 'https://www.duolingo.com', icon: 'assets/media/study/duolingo.png', desc: '多语种闯关式学习' },
        { name: '每日英语听力', url: 'https://dict.eudic.net/ting', icon: 'assets/media/study/eudic.png', desc: '听力与口语训练' },
        { name: 'BBC Learning English', url: 'https://www.bbc.co.uk/learningenglish', icon: 'assets/media/study/bbc.png', desc: '地道英语课程与音频' },
        { name: '剑桥词典', url: 'https://dictionary.cambridge.org', icon: 'assets/media/study/cambridge.png', desc: '英汉双解与例句' },
        { name: '沪江英语', url: 'https://www.hujiang.com', icon: 'assets/media/study/hujiang.png', desc: '英语学习社区与课程' },
        { name: '研招网', url: 'https://yz.chsi.com.cn', icon: 'assets/media/study/chsi.png', desc: '考研报名与院校信息' },
        { name: '考研帮', url: 'https://www.kaoyan.com', icon: 'assets/media/study/kaoyan.png', desc: '考研资讯与经验交流' }
      ]
    },
    {
      name: '经管与法商',
      links: [
        { name: '经管之家', url: 'https://bbs.pinggu.org', icon: 'assets/media/study/pinggu.png', desc: '经管学习与数据资源' },
        { name: '国家数据', url: 'https://data.stats.gov.cn', icon: 'assets/media/study/stats.png', desc: '国家统计局数据查询' },
        { name: '中国裁判文书网', url: 'https://wenshu.court.gov.cn', icon: 'assets/media/study/wenshu.png', desc: '公开裁判文书检索' }
      ]
    },
    {
      name: '医学与生命',
      links: [
        { name: 'PubMed', url: 'https://pubmed.ncbi.nlm.nih.gov', icon: 'assets/media/study/pubmed.png', desc: '生物医学文献检索' },
        { name: '丁香园', url: 'https://www.dxy.cn', icon: 'assets/media/study/dxy.png', desc: '医学学习与临床交流' },
        { name: '国家药监局', url: 'https://www.nmpa.gov.cn', icon: 'assets/media/study/nmpa.png', desc: '药品与医疗器械信息' }
      ]
    },
    {
      name: '人文与科研',
      links: [
        { name: '国家哲学社会科学文献中心', url: 'https://www.ncpssd.cn', icon: 'assets/media/study/ncpssd.png', desc: '社科文献免费检索' },
        { name: '中国哲学书电子化计划', url: 'https://ctext.org/zhs', icon: 'assets/media/study/ctext.png', desc: '古籍原文在线阅读' },
        { name: 'arXiv', url: 'https://arxiv.org', icon: 'assets/media/study/arxiv.png', desc: '论文预印本检索' },
        { name: 'MIT 公开课', url: 'https://ocw.mit.edu', icon: 'assets/media/study/mit.png', desc: 'MIT 开放课程资料' }
      ]
    }
  ];

  var STUDY_TOTAL = STUDY_RESOURCES.reduce(function (sum, group) {
    return sum + group.links.length;
  }, 0);



  tools.forEach(function (tool, index) {
    tool.slot = index + 1;
    byId[tool.id] = tool;
  });

  var els = {
    nav: document.getElementById('siteNav'),
    main: document.getElementById('main'),
    menuBtn: document.getElementById('menuBtn'),
    menuBackdrop: document.getElementById('menuBackdrop'),
    searchBtn: document.getElementById('searchBtn'),
    searchPanel: document.getElementById('searchPanel'),
    searchClose: document.getElementById('searchClose'),
    searchInput: document.getElementById('searchInput'),
    searchResults: document.getElementById('searchResults'),
    themeBtn: document.getElementById('themeBtn'),
    storageMeter: document.getElementById('storageMeter'),
    heroVideo: document.querySelector('.hero-photo video')
  };

  var state = {
    route: null,
    scene: '',
    cleanup: null,
    results: [],
    cursor: -1
  };

  var scrollMemory = {};
  var media = window.matchMedia('(prefers-color-scheme: dark)');

  function pad(n) {
    return String(n).padStart(2, '0');
  }

  function esc(value) {
    return ui.escape(value);
  }

  /* ---------------- 路由 ---------------- */
  function homeUrl() {
    return location.pathname || './';
  }

  function sceneUrl(id) {
    return '?page=tools&scene=' + encodeURIComponent(id);
  }

  function routeUrl(target) {
    if (!target) return homeUrl();
    if (target === 'tools') return '?page=tools';
    if (target === 'ai') return '?page=ai';
    if (target === 'student') return '?page=student';
    if (target === 'plan') return '?page=plan';
    if (target === 'cities') return '?page=cities';
    return '?tool=' + encodeURIComponent(target);
  }

  function readRoute() {
    var id = null;
    var page = null;
    try {
      var params = new URLSearchParams(location.search);
      id = params.get('tool');
      page = params.get('page');
    } catch (e) { /* 忽略不支持的环境 */ }

    if (id && byId[id]) return id;
    if (page === 'tools') return 'tools';
    if (page === 'ai') return 'ai';
    if (page === 'student') return 'student';
    if (page === 'plan') return 'plan';
    if (page === 'cities') return 'cities';

    var legacy = location.hash.replace(/^#\/?/, '').split('?')[0];
    if (legacy === 'tools' || legacy === 'list') return 'tools';
    if (legacy === 'ai') return 'ai';
    if (legacy === 'student') return 'student';
    if (legacy === 'plan') return 'plan';
    if (legacy === 'cities') return 'cities';
    if (legacy && byId[legacy]) return legacy;

    return '';
  }

  function navigate(target, scene) {
    var next = target === 'tools' || target === 'ai' || target === 'student' || target === 'plan' || target === 'cities' || (target && byId[target]) ? target : '';
    var nextScene = next === 'tools' && scene ? scene : '';
    if (next === state.route && nextScene === state.scene) {
      closeSearch();
      closeMenu();
      return;
    }
    var url = routeUrl(next);
    if (nextScene) url += '&scene=' + encodeURIComponent(nextScene);
    try {
      history.pushState({ route: next, scene: nextScene }, '', url);
    } catch (e) {
      location.hash = '#/' + next;
      return;
    }
    applyRoute();
  }

  function normalizeUrl() {
    var legacy = location.hash.replace(/^#\/?/, '').split('?')[0];
    if (!legacy) return;
    var target = legacy === 'tools' || legacy === 'list' ? 'tools' : legacy === 'ai' ? 'ai' : legacy === 'student' ? 'student' : legacy === 'plan' ? 'plan' : legacy === 'cities' ? 'cities' : (byId[legacy] ? legacy : '');
    try {
      history.replaceState({ route: target }, '', routeUrl(target));
    } catch (e) { /* 保留 hash 路由 */ }
  }

  /* ---------------- 主题 ---------------- */
  function applyTheme() {
    var pref = store.theme();
    var resolved = pref === 'system' ? (media.matches ? 'dark' : 'light') : pref;
    document.documentElement.setAttribute('data-theme', resolved);

    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', resolved === 'dark' ? '#000000' : '#FFFFFF');

    var labels = { system: '跟随系统', light: '浅色', dark: '深色' };
    var icons = { system: 'monitor', light: 'sun', dark: 'moon' };
    els.themeBtn.innerHTML = ui.icon(icons[pref]);
    els.themeBtn.title = '主题：' + labels[pref] + '（点击切换）';
    els.themeBtn.setAttribute('aria-label', '主题：' + labels[pref] + '，点击切换');
  }

  function cycleTheme() {
    var order = ['system', 'light', 'dark'];
    var next = order[(order.indexOf(store.theme()) + 1) % order.length];
    store.setTheme(next);
    applyTheme();
  }

  /* ---------------- 存储用量 ---------------- */
  function updateStorage() {
    if (els.storageMeter) els.storageMeter.textContent = '存储占用 ' + ui.formatBytes(store.usage());
  }

  /* ---------------- 顶部导航 ---------------- */
  function renderNav(activeRoute) {
    var onTools = activeRoute === 'tools' || Boolean(byId[activeRoute]);
    var html = '<a class="nav-link' + (activeRoute === '' ? ' is-active' : '') + '" href="' + homeUrl() + '" data-route="">' +
      '<span>首页</span></a>' +
      '<a class="nav-link' + (onTools ? ' is-active' : '') + '" href="' + routeUrl('tools') + '" data-route="tools">' +
      '<span>工具</span><span class="nav-count">' + tools.length + '</span></a>' +
      '<a class="nav-link' + (activeRoute === 'ai' ? ' is-active' : '') + '" href="' + routeUrl('ai') + '" data-route="ai">' +
      '<span>AI</span><span class="nav-count">' + aiTotal + '</span></a>' +
      '<a class="nav-link' + (activeRoute === 'student' ? ' is-active' : '') + '" href="' + routeUrl('student') + '" data-route="student">' +
      '<span>学习</span><span class="nav-count">' + STUDENT_SITES.length + '</span></a>' +
      '<a class="nav-link' + (activeRoute === 'plan' || activeRoute === 'cities' ? ' is-active' : '') + '" href="' + routeUrl('plan') + '" data-route="plan">' +
      '<span>计划</span></a>';
    els.nav.innerHTML = html;
  }

  /* ---------------- 首页 ---------------- */
  var ICON_STAT_FLOW = '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true">' +
    '<rect x="3.6" y="2.8" width="7" height="18.4" rx="3.5" fill="currentColor" opacity=".5"/>' +
    '<rect x="13.4" y="2.8" width="7" height="18.4" rx="3.5" fill="currentColor" opacity=".22"/>' +
    '<rect x="9.4" y="10.9" width="5.2" height="2.2" rx="1.1" fill="currentColor" opacity=".4"/></svg>';

  var ICON_STAT_LOCAL = '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true">' +
    '<rect x="2.6" y="2.6" width="18.8" height="18.8" rx="6" fill="currentColor" opacity=".16"/>' +
    '<path d="M12 7.1v7.4M8.15 12.35 12 16.2l3.85-3.85" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"/></svg>';

  var ICON_STAT_TEAM = '<svg viewBox="0 0 44 24" fill="none" aria-hidden="true">' +
    '<circle cx="10" cy="12" r="8.4" fill="currentColor" opacity=".12"/>' +
    '<circle cx="10" cy="9.2" r="2.3" fill="currentColor" opacity=".45"/>' +
    '<path d="M5.6 17.4c.8-2.3 2.4-3.5 4.4-3.5s3.6 1.2 4.4 3.5a8.4 8.4 0 0 1-8.8 0Z" fill="currentColor" opacity=".45"/>' +
    '<circle cx="21.4" cy="12" r="8.4" fill="currentColor" opacity=".18"/>' +
    '<circle cx="21.4" cy="9.2" r="2.3" fill="currentColor" opacity=".6"/>' +
    '<path d="M17 17.4c.8-2.3 2.4-3.5 4.4-3.5s3.6 1.2 4.4 3.5a8.4 8.4 0 0 1-8.8 0Z" fill="currentColor" opacity=".6"/>' +
    '<circle cx="32.8" cy="12" r="8.4" fill="currentColor" opacity=".28"/>' +
    '<circle cx="32.8" cy="9.2" r="2.3" fill="currentColor" opacity=".82"/>' +
    '<path d="M28.4 17.4c.8-2.3 2.4-3.5 4.4-3.5s3.6 1.2 4.4 3.5a8.4 8.4 0 0 1-8.8 0Z" fill="currentColor" opacity=".82"/></svg>';

  var SPARKLE = '<svg class="badge-star" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">' +
    '<path d="M12 2.6c.55 0 .88.55 1.08 2.1.62 4.7 1.52 5.6 6.22 6.22 1.55.2 2.1.53 2.1 1.08s-.55.88-2.1 1.08c-4.7.62-5.6 1.52-6.22 6.22-.2 1.55-.53 2.1-1.08 2.1s-.88-.55-1.08-2.1c-.62-4.7-1.52-5.6-6.22-6.22C3.15 12.88 2.6 12.55 2.6 12s.55-.88 2.1-1.08c4.7-.62 5.6-1.52 6.22-6.22C11.12 3.15 11.45 2.6 12 2.6Z"/></svg>';

  function animateIn(root) {
    var items = root.querySelectorAll('.appear');
    if (!items.length) return;

    Array.prototype.forEach.call(items, function (el) {
      el.addEventListener('animationend', function () {
        el.classList.add('is-in');
      }, { once: true });
    });

    window.requestAnimationFrame(function () {
      window.requestAnimationFrame(function () {
        var running = Array.prototype.some.call(items, function (el) {
          if (!el.getAnimations) return false;
          return el.getAnimations().some(function (anim) {
            return anim.playState === 'running';
          });
        });
        if (!running) {
          Array.prototype.forEach.call(items, function (el) { el.classList.add('is-in'); });
        }
      });
    });
  }

  function renderHome() {
    document.title = 'DevToolbox · 大学生 AI 学习工作台';

    els.main.innerHTML = '<div class="home">' +
      '<section class="hero">' +
        '<div class="hero-copy">' +
          '<p class="badge appear appear--pop" style="--d:.22s">' + SPARKLE +
            tools.length + ' 件工具 · ' + aiTotal + ' 个 AI 站点 · 学习专区</p>' +
          '<h1>' +
            '<span class="headline-line"><span class="appear appear--mask" style="--d:.42s">写论文、做实验、备考，</span></span>' +
            '<span class="headline-line"><span class="appear appear--mask" style="--d:.62s">都在<em>一个工作台</em>。</span></span>' +
          '</h1>' +
          '<p class="lede appear appear--soft" style="--d:.82s;animation-duration:1.25s">' +
            'JSON、CSV、哈希、单位换算、文献引用、健康指标等 ' + tools.length + ' 件小工具，覆盖写论文、做实验、备考、数据处理等场景；还有 40 多个 AI 站点与每日学习计划。</p>' +
          '<div class="hero-actions appear appear--btn" style="--d:.96s">' +
            '<a class="btn btn-primary" href="' + routeUrl('tools') + '" data-route="tools">浏览全部工具' + ui.icon('arrowRight') + '</a>' +
            '<button class="btn" type="button" data-home-search>' + ui.icon('search') + '搜索工具<kbd>Ctrl K</kbd></button>' +
          '</div>' +
          '<div class="hero-scenes appear appear--soft" style="--d:1.06s">' +
            '<span class="hero-scenes-label">按场景</span>' +
            SCENES.map(function (scene) {
              return '<a class="scene-pill" href="' + sceneUrl(scene.id) + '" data-scene="' + scene.id + '">' + esc(scene.name) + '</a>';
            }).join('') +
          '</div>' +
        '</div>' +
      '</section>' +
      '<footer class="home-stats">' +
        '<span class="stat appear appear--stat" style="--d:1.12s">' + ICON_STAT_FLOW +
          '<span><b>' + tools.length + '</b> 件工具 · 随时可用</span></span>' +
        '<span class="stat appear appear--stat" style="--d:1.28s">' + ICON_STAT_LOCAL +
          '<span><b>' + aiTotal + '</b> 个 AI 站点 · 一键直达</span></span>' +
        '<span class="stat stat-wide appear appear--stat" style="--d:1.44s">' + ICON_STAT_TEAM +
          '<span><b>' + STUDENT_SITES.length + '</b> 个学习平台 · 资源与计划</span></span>' +
      '</footer>' +
      '</div>';

    var searchButton = els.main.querySelector('[data-home-search]');
    if (searchButton) searchButton.addEventListener('click', openSearch);

    animateIn(els.main);
  }

  /* ---------------- 面包屑 ---------------- */
  function crumbsHtml(trail) {
    var items = trail || [];
    var parts = ['<a href="' + homeUrl() + '" data-route="">首页</a>'];

    items.forEach(function (item) {
      parts.push('<span class="crumb-sep" aria-hidden="true">/</span>');
      if (item.route) {
        parts.push('<a href="' + routeUrl(item.route) + '" data-route="' + item.route + '">' + esc(item.name) + '</a>');
      } else {
        parts.push('<span class="crumb-now" aria-current="page">' + esc(item.name) + '</span>');
      }
    });

    return '<nav class="crumbs" aria-label="面包屑导航">' + parts.join('') + '</nav>';
  }

  /* ---------------- 工具目录 ---------------- */
  function toolCard(tool) {
    var search = (tool.name + ' ' + tool.desc + ' ' + (tool.keywords || []).join(' ')).toLowerCase();
    return '<a class="dir-card" href="' + routeUrl(tool.id) + '" data-route="' + tool.id + '" data-search="' + esc(search) + '">' +
      '<span class="dir-num">' + pad(tool.slot) + '</span>' +
      '<span class="dir-name">' + esc(tool.name) + '</span>' +
      '<span class="dir-desc">' + esc(tool.desc) + '</span>' +
      '<span class="dir-arrow">' + ui.icon('arrowRight') + '</span>' +
      '</a>';
  }

  function renderToolList(sceneId) {
    var scene = null;
    SCENES.forEach(function (item) { if (item.id === sceneId) scene = item; });
    var sceneTools = scene ? scene.tools.map(function (id) { return byId[id]; }).filter(Boolean) : [];
    var showPlan = Boolean(scene && scene.id === 'exam');
    var sceneTotal = sceneTools.length + (showPlan ? 1 : 0);

    document.title = scene ? scene.name + ' · DevToolbox' : '全部工具 · DevToolbox';

    var groups;
    if (scene) {
      var cards = '';
      if (showPlan) {
        cards += '<a class="dir-card" href="' + routeUrl('plan') + '" data-route="plan" data-search="学习计划 番茄钟 周报 专注 备考">' +
          '<span class="dir-num">PLAN</span>' +
          '<span class="dir-name">学习计划与番茄钟</span>' +
          '<span class="dir-desc">月历排任务、番茄专注、周报统计与数据备份。</span>' +
          '<span class="dir-arrow">' + ui.icon('arrowRight') + '</span>' +
          '</a>';
      }
      cards += sceneTools.map(toolCard).join('');
      groups = '<section class="dir-group">' +
        '<div class="dir-group-head"><h2>推荐工具</h2><span>' + pad(sceneTotal) + '</span></div>' +
        '<div class="dir-grid">' + cards + '</div>' +
        '</section>';
    } else {
      groups = CATEGORIES.map(function (category) {
        var items = category.ids.map(function (id) { return byId[id]; }).filter(Boolean);
        if (!items.length) return '';
        return '<section class="dir-group">' +
          '<div class="dir-group-head"><h2>' + esc(category.name) + '</h2><span>' + pad(items.length) + '</span></div>' +
          '<div class="dir-grid">' + items.map(toolCard).join('') + '</div>' +
          '</section>';
      }).join('');
    }

    var sceneCards = SCENES.map(function (item, index) {
      var active = scene && scene.id === item.id;
      return '<a class="scene-card' + (active ? ' is-active' : '') + '" href="' + sceneUrl(item.id) + '" data-scene="' + item.id + '">' +
        '<span class="scene-num">' + pad(index + 1) + '</span>' +
        '<span class="scene-name">' + esc(item.name) + '</span>' +
        '<span class="scene-desc">' + esc(item.desc) + '</span>' +
        '</a>';
    }).join('');

    els.main.innerHTML = '<div class="dir">' +
      crumbsHtml(scene ? [{ name: '全部工具', route: 'tools' }, { name: scene.name }] : [{ name: '全部工具' }]) +
      '<header class="dir-head">' +
        '<p class="dir-eyebrow">' + (scene ? 'SCENE · ' + pad(sceneTotal) : 'TOOL DIRECTORY · ' + tools.length) + '</p>' +
        '<h1>' + esc(scene ? scene.name : '全部工具') + '</h1>' +
        '<p class="dir-lede">' + (scene
          ? esc(scene.desc) + '。以下工具按推荐使用顺序排列，也可以继续筛选。'
          : '按分类浏览全部小工具，点击任意一张卡片即可进入对应工具页。所有处理都在浏览器内完成。') + '</p>' +
        (scene ? '<p class="scene-back"><a class="btn btn-sm" href="' + routeUrl('tools') + '" data-route="tools">← 查看全部工具</a></p>' : '') +
        '<div class="dir-search">' + ui.icon('search') +
          '<input id="dirFilter" type="search" placeholder="筛选工具，例如 json、哈希、时间…" autocomplete="off" aria-label="筛选工具">' +
        '</div>' +
      '</header>' +
      '<section class="scene-block">' +
        '<div class="dir-group-head"><h2>按场景找工具</h2><span>' + pad(SCENES.length) + '</span></div>' +
        '<div class="scene-grid">' + sceneCards + '</div>' +
      '</section>' +
      '<div class="dir-groups" id="dirGroups">' + groups + '</div>' +
      '<p class="dir-empty" id="dirEmpty" hidden>没有匹配的工具，换个关键词试试。</p>' +
      '</div>';

    var filter = els.main.querySelector('#dirFilter');
    var groupsBox = els.main.querySelector('#dirGroups');
    var empty = els.main.querySelector('#dirEmpty');

    filter.addEventListener('input', function () {
      var query = filter.value.trim().toLowerCase();
      var shown = 0;

      Array.prototype.forEach.call(groupsBox.querySelectorAll('.dir-group'), function (group) {
        var count = 0;
        Array.prototype.forEach.call(group.querySelectorAll('.dir-card'), function (card) {
          var hit = !query || card.getAttribute('data-search').indexOf(query) > -1;
          card.hidden = !hit;
          if (hit) count += 1;
        });
        group.hidden = count === 0;
        shown += count;
      });

      empty.hidden = shown > 0;
    });
  }

  /* ---------------- AI 导航 ---------------- */
  function aiCard(site) {
    var search = (site.name + ' ' + site.desc).toLowerCase();
    return '<a class="ai-card" href="' + esc(site.url) + '" target="_blank" rel="noopener noreferrer" data-search="' + esc(search) + '">' +
      '<span class="ai-logo" data-mark="' + esc(site.mark) + '">' +
        '<img src="' + esc(site.icon) + '" alt="" width="22" height="22" loading="lazy" decoding="async">' +
      '</span>' +
      '<span class="ai-info">' +
        '<span class="ai-name">' + esc(site.name) + '<span class="ai-ext">' + ui.icon('arrowRight') + '</span></span>' +
        '<span class="ai-desc">' + esc(site.desc) + '</span>' +
      '</span>' +
      '</a>';
  }

  function renderAiList() {
    document.title = 'AI 导航 · DevToolbox';

    var groups = aiCategories.map(function (category) {
      return '<section class="dir-group">' +
        '<div class="dir-group-head"><h2>' + esc(category.name) + '</h2><span>' + pad(category.sites.length) + '</span></div>' +
        '<div class="ai-grid">' + category.sites.map(aiCard).join('') + '</div>' +
        '</section>';
    }).join('');

    els.main.innerHTML = '<div class="dir">' +
      crumbsHtml([{ name: 'AI 导航' }]) +
      '<header class="dir-head">' +
        '<p class="dir-eyebrow">AI DIRECTORY · ' + aiTotal + '</p>' +
        '<h1>AI 导航</h1>' +
        '<p class="dir-lede">常用 AI 工具集合，覆盖对话、编程、图像、视频、搜索与办公。点击卡片会在新标签页打开对应官网。</p>' +
        '<div class="dir-search">' + ui.icon('search') +
          '<input id="aiFilter" type="search" placeholder="筛选 AI，例如 对话、编程、视频…" autocomplete="off" aria-label="筛选 AI 工具">' +
        '</div>' +
      '</header>' +
      '<div class="dir-groups" id="aiGroups">' + groups + '</div>' +
      '<p class="dir-empty" id="aiEmpty" hidden>没有匹配的 AI 工具，换个关键词试试。</p>' +
      '</div>';

    var filter = els.main.querySelector('#aiFilter');
    var groupsBox = els.main.querySelector('#aiGroups');
    var empty = els.main.querySelector('#aiEmpty');

    Array.prototype.forEach.call(els.main.querySelectorAll('.ai-logo img'), function (img) {
      img.addEventListener('error', function () {
        var tile = img.parentNode;
        if (!tile) return;
        tile.textContent = tile.getAttribute('data-mark') || 'AI';
      });
    });

    filter.addEventListener('input', function () {
      var query = filter.value.trim().toLowerCase();
      var shown = 0;

      Array.prototype.forEach.call(groupsBox.querySelectorAll('.dir-group'), function (group) {
        var count = 0;
        Array.prototype.forEach.call(group.querySelectorAll('.ai-card'), function (card) {
          var hit = !query || card.getAttribute('data-search').indexOf(query) > -1;
          card.hidden = !hit;
          if (hit) count += 1;
        });
        group.hidden = count === 0;
        shown += count;
      });

      empty.hidden = shown > 0;
    });
  }

  /* ---------------- 学生专区 ---------------- */
  function dayKey(date) {
    return date.getFullYear() + '-' + pad(date.getMonth() + 1) + '-' + pad(date.getDate());
  }

  function todayKey() {
    return dayKey(new Date());
  }

  function markStudyDay() {
    var days = store.get('studyDays', []);
    if (!Array.isArray(days)) days = [];
    var key = todayKey();
    if (days.indexOf(key) < 0) {
      days.push(key);
      if (days.length > 400) days = days.slice(days.length - 400);
      store.set('studyDays', days);
    }
  }

  function studyStreak() {
    var days = store.get('studyDays', []);
    if (!Array.isArray(days) || !days.length) return 0;
    var seen = {};
    days.forEach(function (day) { seen[day] = true; });
    var cursor = new Date();
    if (!seen[todayKey()]) cursor.setDate(cursor.getDate() - 1);
    var count = 0;
    while (seen[dayKey(cursor)]) {
      count += 1;
      cursor.setDate(cursor.getDate() - 1);
    }
    return count;
  }

  function focusKey() {
    return 'focus:' + todayKey();
  }

  function focusCount() {
    var value = store.get(focusKey(), 0);
    return typeof value === 'number' && value > 0 ? value : 0;
  }

  /* ---------------- 学习计划数据 ---------------- */
  function offsetKey(days) {
    var date = new Date();
    date.setDate(date.getDate() + days);
    return dayKey(date);
  }

  function planId() {
    return Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  }

  function loadPlan() {
    var plan = store.get('plan', null);
    if (!plan || typeof plan !== 'object') return null;
    if (!Array.isArray(plan.subjects) || !Array.isArray(plan.tasks)) return null;
    if (!plan.dailyMinutes) plan.dailyMinutes = 120;
    return plan;
  }

  function savePlan(plan) {
    store.set('plan', plan);
  }

  function todayPending() {
    var plan = loadPlan();
    if (!plan) return 0;
    var today = todayKey();
    return plan.tasks.filter(function (task) {
      return task.date === today && !task.done;
    }).length;
  }

  /* ---------------- 天气与城市 ---------------- */
  var CITY_GROUPS = [
    { region: '直辖市', cities: [
      { name: '北京', query: 'Beijing' }, { name: '上海', query: 'Shanghai' },
      { name: '天津', query: 'Tianjin' }, { name: '重庆', query: 'Chongqing' }
    ] },
    { region: '华北', cities: [
      { name: '石家庄', query: 'Shijiazhuang' }, { name: '太原', query: 'Taiyuan' },
      { name: '呼和浩特', query: 'Hohhot' }, { name: '济南', query: 'Jinan' },
      { name: '青岛', query: 'Qingdao' }
    ] },
    { region: '东北', cities: [
      { name: '沈阳', query: 'Shenyang' }, { name: '大连', query: 'Dalian' },
      { name: '长春', query: 'Changchun' }, { name: '哈尔滨', query: 'Harbin' }
    ] },
    { region: '华东', cities: [
      { name: '南京', query: 'Nanjing' }, { name: '苏州', query: 'Suzhou' },
      { name: '杭州', query: 'Hangzhou' }, { name: '宁波', query: 'Ningbo' },
      { name: '合肥', query: 'Hefei' }, { name: '福州', query: 'Fuzhou' },
      { name: '厦门', query: 'Xiamen' }, { name: '南昌', query: 'Nanchang' }
    ] },
    { region: '华中', cities: [
      { name: '武汉', query: 'Wuhan' }, { name: '长沙', query: 'Changsha' },
      { name: '郑州', query: 'Zhengzhou' }
    ] },
    { region: '华南', cities: [
      { name: '广州', query: 'Guangzhou' }, { name: '深圳', query: 'Shenzhen' },
      { name: '珠海', query: 'Zhuhai' }, { name: '南宁', query: 'Nanning' },
      { name: '海口', query: 'Haikou' }
    ] },
    { region: '西南', cities: [
      { name: '成都', query: 'Chengdu' }, { name: '昆明', query: 'Kunming' },
      { name: '贵阳', query: 'Guiyang' }, { name: '拉萨', query: 'Lhasa' }
    ] },
    { region: '西北', cities: [
      { name: '西安', query: "Xi'an" }, { name: '兰州', query: 'Lanzhou' },
      { name: '西宁', query: 'Xining' }, { name: '银川', query: 'Yinchuan' },
      { name: '乌鲁木齐', query: 'Urumqi' }
    ] },
    { region: '港澳台', cities: [
      { name: '香港', query: 'Hong Kong' }, { name: '澳门', query: 'Macau' },
      { name: '台北', query: 'Taipei' }
    ] }
  ];

  var WEATHER_CODE_TEXT = {
    113: '晴', 116: '多云', 119: '阴', 122: '阴',
    143: '雾', 149: '烟霾', 248: '雾', 260: '雾',
    176: '阵雨', 263: '小雨', 266: '毛毛雨', 293: '小雨', 296: '小雨',
    299: '中雨', 302: '中雨', 305: '大雨', 308: '大雨', 353: '阵雨',
    356: '强阵雨', 359: '暴雨',
    179: '阵雪', 182: '雨夹雪', 185: '雨夹雪', 227: '小雪', 230: '暴雪',
    320: '小雪', 323: '小雪', 326: '小雪', 329: '中雪', 332: '中雪',
    335: '大雪', 338: '大雪', 350: '雨夹雪', 368: '阵雪', 371: '大雪',
    374: '雨夹雪', 377: '雨夹雪',
    200: '雷阵雨', 386: '雷阵雨', 389: '雷雨', 392: '雷雪', 395: '雷雪'
  };

  function weatherKind(code) {
    if (code === 113) return 'sun';
    if ([143, 149, 248, 260].indexOf(code) !== -1) return 'fog';
    if ([176, 263, 266, 293, 296, 299, 302, 305, 308, 353, 356, 359].indexOf(code) !== -1) return 'rain';
    if ([179, 182, 185, 227, 230, 320, 323, 326, 329, 332, 335, 338, 350, 368, 371, 374, 377].indexOf(code) !== -1) return 'snow';
    if ([200, 386, 389, 392, 395].indexOf(code) !== -1) return 'storm';
    return 'cloud';
  }

  function weatherIcon(kind) {
    var head = 'viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"';
    if (kind === 'sun') {
      return '<svg ' + head + '><circle cx="12" cy="12" r="4.2"/><path d="M12 2.6v2.2M12 19.2v2.2M2.6 12h2.2M19.2 12h2.2M5.35 5.35 6.9 6.9M17.1 17.1l1.55 1.55M18.65 5.35 17.1 6.9M6.9 17.1 5.35 18.65"/></svg>';
    }
    if (kind === 'rain') {
      return '<svg ' + head + '><path d="M7 15.5h9.2a3.3 3.3 0 0 0 .3-6.6A5 5 0 0 0 7 9.4a3.1 3.1 0 0 0 0 6.1Z"/><path d="M8.6 18.2l-.7 1.6M12 18.2l-.7 1.6M15.4 18.2l-.7 1.6"/></svg>';
    }
    if (kind === 'snow') {
      return '<svg ' + head + '><path d="M7 15.5h9.2a3.3 3.3 0 0 0 .3-6.6A5 5 0 0 0 7 9.4a3.1 3.1 0 0 0 0 6.1Z"/><path d="M8.5 18.2v1.8M12 17.8v2.2M15.5 18.2v1.8"/></svg>';
    }
    if (kind === 'fog') {
      return '<svg ' + head + '><path d="M6.5 14.5h11M5 17.5h9M8 20.2h8"/></svg>';
    }
    if (kind === 'storm') {
      return '<svg ' + head + '><path d="M7 14.6h9.2a3.3 3.3 0 0 0 .3-6.6A5 5 0 0 0 7 8.5a3.1 3.1 0 0 0 0 6.1Z"/><path d="m11.6 16.4-1.4 3h2l-1 2.4"/></svg>';
    }
    return '<svg ' + head + '><path d="M7 16.2h9.2a3.3 3.3 0 0 0 .3-6.6A5 5 0 0 0 7 10.1a3.1 3.1 0 0 0 0 6.1Z"/></svg>';
  }

  function savedCity() {
    var city = store.get('weatherCity', null);
    return city && typeof city.query === 'string' && city.name ? city : null;
  }

  function normalizeWeather(json) {
    var cur = (json.current_condition || [])[0] || {};
    var area = (json.nearest_area || [])[0] || {};
    var today = (json.weather || [])[0] || {};
    var code = Number(cur.weatherCode) || 0;
    var areaName = area.areaName && area.areaName[0] ? area.areaName[0].value : '';
    var region = area.region && area.region[0] ? area.region[0].value : '';
    return {
      temp: Number(cur.temp_C),
      feels: Number(cur.FeelsLikeC),
      humidity: Number(cur.humidity),
      wind: Number(cur.windspeedKmph),
      windDir: cur.winddir16Point || '',
      code: code,
      text: WEATHER_CODE_TEXT[code] || '天气',
      max: Number(today.maxtempC),
      min: Number(today.mintempC),
      date: today.date || '',
      area: areaName,
      region: region
    };
  }

  function ensurePlan() {
    var plan = loadPlan();
    if (plan) {
      /* 清理旧版自动排程留下的示例任务，保留用户自己添加的任务与考试标记 */
      if (plan.seeded) {
        plan.tasks = plan.tasks.filter(function (task) { return task.custom; });
        plan.seeded = false;
      }
      savePlan(plan);
      return plan;
    }

    plan = {
      subjects: [],
      dailyMinutes: 120,
      tasks: [],
      seeded: false
    };
    savePlan(plan);
    return plan;
  }

  function rebalancePlan(plan) {
    var today = todayKey();
    var earliest = offsetKey(-6);
    /* 只顺延最近 7 天的任务，更早的记录保持原样 */
    var overdue = plan.tasks.filter(function (task) {
      return !task.done && task.date < today && task.date >= earliest;
    });
    if (!overdue.length) return 0;

    var capacity = plan.dailyMinutes || 120;
    var usage = {};
    plan.tasks.forEach(function (task) {
      if (!task.done && task.date >= today && task.date <= offsetKey(6)) {
        usage[task.date] = (usage[task.date] || 0) + task.minutes;
      }
    });

    overdue.sort(function (a, b) { return b.minutes - a.minutes; });
    overdue.forEach(function (task) {
      var target = offsetKey(6);
      for (var i = 0; i < 7; i++) {
        var key = offsetKey(i);
        if ((usage[key] || 0) + task.minutes <= capacity) {
          target = key;
          break;
        }
      }
      task.date = target;
      usage[target] = (usage[target] || 0) + task.minutes;
    });
    return overdue.length;
  }

  function addFocusLog(minutes) {
    var log = store.get('focusLog', []);
    if (!Array.isArray(log)) log = [];
    log.push({ d: todayKey(), h: new Date().getHours(), m: minutes });
    if (log.length > 500) log = log.slice(log.length - 500);
    store.set('focusLog', log);
  }

  function planReport(plan) {
    var start = offsetKey(-6);
    var today = todayKey();
    var recent = plan.tasks.filter(function (task) {
      return task.date >= start && task.date <= today;
    });
    var done = recent.filter(function (task) { return task.done; }).length;
    var rate = recent.length ? Math.round((done / recent.length) * 100) : 0;

    var log = store.get('focusLog', []);
    if (!Array.isArray(log)) log = [];
    log = log.filter(function (entry) {
      return entry && entry.d && entry.d >= start && entry.d <= today;
    });
    var minutes = log.reduce(function (sum, entry) {
      return sum + (Number(entry.m) || 0);
    }, 0);

    var buckets = [
      { label: '清晨', range: '6:00–8:00', min: 5, max: 8, count: 0 },
      { label: '上午', range: '8:00–12:00', min: 8, max: 12, count: 0 },
      { label: '下午', range: '12:00–18:00', min: 12, max: 18, count: 0 },
      { label: '晚上', range: '18:00–23:00', min: 18, max: 23, count: 0 },
      { label: '深夜', range: '23:00–5:00', min: 23, max: 29, count: 0 }
    ];
    log.forEach(function (entry) {
      var hour = Number(entry.h) || 0;
      if (hour < 5) hour += 24;
      buckets.forEach(function (bucket) {
        if (hour >= bucket.min && hour < bucket.max) bucket.count += 1;
      });
    });

    var best = null;
    buckets.forEach(function (bucket) {
      if (!best || bucket.count > best.count) best = bucket;
    });
    if (best && best.count === 0) best = null;

    return { recent: recent.length, done: done, rate: rate, minutes: minutes, best: best };
  }

  function studentCard(site) {
    return '<a class="ai-card" href="' + esc(site.url) + '" target="_blank" rel="noopener noreferrer">' +
      '<span class="ai-logo">' +
        '<img src="' + esc(site.icon) + '" alt="" width="24" height="24" loading="lazy" decoding="async">' +
      '</span>' +
      '<span class="ai-info">' +
        '<span class="ai-name">' + esc(site.name) + '<span class="ai-ext">' + ui.icon('arrowRight') + '</span></span>' +
        '<span class="ai-desc">' + esc(site.desc) + '</span>' +
      '</span>' +
      '</a>';
  }

  function studyLink(link) {
    return '<a class="res-link' + (link.star ? ' is-own' : '') + '" href="' + esc(link.url) + '" target="_blank" rel="noopener noreferrer" title="' + esc(link.desc || link.name) + '">' +
      '<img src="' + esc(link.icon) + '" alt="" width="18" height="18" loading="lazy" decoding="async">' +
      '<span>' + esc(link.name) + '</span>' +
      (link.star ? '<em class="res-tag">置顶</em>' : '') +
      '</a>';
  }

  function renderStudent() {
    document.title = '学习专区 · DevToolbox';

    var pending = todayPending();

    els.main.innerHTML = '<div class="dir">' +
      crumbsHtml([{ name: '学习专区' }]) +
      '<header class="dir-head">' +
        '<p class="dir-eyebrow">STUDY ZONE · ' + pad(STUDENT_SITES.length) + '</p>' +
        '<h1>学习专区</h1>' +
        '<p class="dir-lede">学习平台与各专业学习资源一键直达，列一份今日清单，按自己的节奏推进。</p>' +
        '<p class="dir-jump"><a class="btn btn-primary" href="' + routeUrl('plan') + '" data-route="plan">' + ui.icon('clock') + '今日学习计划' + (pending ? ' · 待办 ' + pending : '') + '</a></p>' +
      '</header>' +
      '<section class="student-block">' +
        '<div class="dir-group-head"><h2>学习平台</h2><span>' + pad(STUDENT_SITES.length) + '</span></div>' +
        '<div class="ai-grid">' + STUDENT_SITES.map(studentCard).join('') + '</div>' +
      '</section>' +
      '<section class="student-block">' +
        '<div class="dir-group-head"><h2>学习资源</h2><span>' + pad(STUDY_TOTAL) + '</span></div>' +
        '<div class="res-groups">' +
          STUDY_RESOURCES.map(function (group) {
            return '<div class="res-group">' +
              '<h3>' + esc(group.name) + '</h3>' +
              '<div class="res-links">' + group.links.map(studyLink).join('') + '</div>' +
              '</div>';
          }).join('') +
        '</div>' +
      '</section>' +
      '</div>';

    Array.prototype.forEach.call(els.main.querySelectorAll('.ai-logo img'), function (img) {
      img.addEventListener('error', function () {
        var tile = img.parentNode;
        if (tile) tile.textContent = '学';
      });
    });

    Array.prototype.forEach.call(els.main.querySelectorAll('.res-link img'), function (img) {
      img.addEventListener('error', function () {
        if (img.parentNode) img.parentNode.removeChild(img);
      });
    });
  }

  /* ---------------- 学习计划 ---------------- */
  function renderPlan() {
    document.title = '学习计划 · DevToolbox';

    var plan = ensurePlan();
    var moved = rebalancePlan(plan);
    savePlan(plan);

    els.main.innerHTML = '<div class="dir">' +
      crumbsHtml([{ name: '学习计划' }]) +
      '<header class="dir-head">' +
        '<p class="dir-eyebrow">STUDY PLAN</p>' +
        '<h1>学习计划</h1>' +
        '<p class="dir-lede">在月历里自己决定哪一天、几点做什么，按日添加任务；未完成的任务自动顺延，并生成每周学习报告。</p>' +
      '</header>' +
      '<section class="plan-card weather-card" id="weatherCard"><div id="weatherMain"></div></section>' +
      '<section class="plan-card demo-card" id="demoBar" hidden></section>' +
      '<section class="plan-card cal-card">' +
        '<div class="cal-head">' +
          '<div class="cal-title"><h2 id="calTitle"></h2><span id="calMeta"></span></div>' +
          '<div class="cal-nav">' +
            '<button type="button" class="cal-nav-btn cal-prev" data-cal="prev" aria-label="上个月">' + ui.icon('chevronRight') + '</button>' +
            '<button type="button" class="cal-nav-btn cal-today" data-cal="today">今天</button>' +
            '<button type="button" class="cal-nav-btn" data-cal="next" aria-label="下个月">' + ui.icon('chevronRight') + '</button>' +
          '</div>' +
        '</div>' +
        '<div class="cal-tools">' +
          '<span class="cal-tools-label">批量清空</span>' +
          '<button type="button" class="cal-tool" data-clear="today">清空今日</button>' +
          '<button type="button" class="cal-tool" data-clear="week">清空本周</button>' +
          '<button type="button" class="cal-tool" data-clear="all">清空全部</button>' +
        '</div>' +
        '<div class="cal-weekdays"><span>一</span><span>二</span><span>三</span><span>四</span><span>五</span><span>六</span><span>日</span></div>' +
        '<div class="cal-grid" id="calGrid"></div>' +
        '<p class="hint" id="rebalanceNote"></p>' +
      '</section>' +
      '<div class="plan-side is-row">' +
        '<section class="plan-card">' +
          '<div class="plan-card-head"><h2>今日概览</h2><span>' + todayKey() + '</span></div>' +
          '<div class="plan-stats">' +
            '<div class="plan-stat"><b id="statDone">0</b><span>完成任务</span></div>' +
            '<div class="plan-stat"><b id="statFocus">0</b><span>专注轮数</span></div>' +
            '<div class="plan-stat"><b id="statStreak">0</b><span>连续天数</span></div>' +
          '</div>' +
        '</section>' +
        '<section class="plan-card">' +
          '<div class="plan-card-head"><h2>周报看板</h2><span>近 7 天</span></div>' +
          '<div class="plan-stats">' +
            '<div class="plan-stat"><b id="repMinutes">0 分</b><span>学习时长</span></div>' +
            '<div class="plan-stat"><b id="repRate">0%</b><span>完成率</span></div>' +
            '<div class="plan-stat"><b class="is-text" id="repBest">—</b><span>最佳时段</span></div>' +
          '</div>' +
          '<p class="report-note" id="repNote"></p>' +
        '</section>' +
        '<section class="plan-card">' +
          '<div class="plan-card-head"><h2>番茄专注</h2><span>25 / 45 / 60</span></div>' +
          '<div class="focus-time" id="focusTime">25:00</div>' +
          '<div class="focus-presets" id="focusPresets">' +
            '<button type="button" data-min="25" class="is-active">25 分钟</button>' +
            '<button type="button" data-min="45">45 分钟</button>' +
            '<button type="button" data-min="60">60 分钟</button>' +
          '</div>' +
          '<div class="focus-actions">' +
            '<button type="button" class="btn btn-primary" id="focusStart">开始专注</button>' +
            '<button type="button" class="btn" id="focusReset">重置</button>' +
          '</div>' +
          '<p class="hint">完成一轮就休息 5 分钟，专注轮数会计入今日概览。</p>' +
        '</section>' +
      '</div>' +
      '<section class="plan-card data-card" id="dataCard">' +
        '<div class="plan-card-head"><h2>数据与分享</h2><span>本地保存</span></div>' +
        '<p class="hint">任务和专注记录保存在浏览器本地。可以导出备份、换设备导入，或生成本周学习报告图。</p>' +
        '<div class="data-actions">' +
          '<button type="button" class="btn" data-act="export">导出 JSON</button>' +
          '<button type="button" class="btn" data-act="import">导入 JSON</button>' +
          '<button type="button" class="btn btn-primary" data-act="report">生成本周报告图</button>' +
          '<input type="file" id="importFile" accept=".json,application/json" hidden>' +
        '</div>' +
      '</section>' +
      '<div class="day-modal" id="dayModal" hidden>' +
        '<div class="day-modal-backdrop" data-act="close"></div>' +
        '<div class="day-modal-panel" role="dialog" aria-modal="true" aria-labelledby="dayTitle">' +
          '<div class="day-modal-head">' +
            '<div class="day-modal-title"><h2 id="dayTitle">今天</h2><span id="dayMeta"></span></div>' +
            '<div class="day-modal-actions">' +
              '<button type="button" class="day-modal-clear" data-act="clear-day">清空当天</button>' +
              '<button type="button" class="day-modal-close" data-act="close" aria-label="关闭当天编辑">' + ui.icon('close') + '</button>' +
            '</div>' +
          '</div>' +
          '<p class="day-exam" id="dayExam" hidden></p>' +
          '<form class="todo-form" id="todoForm">' +
            '<input class="todo-title" id="todoInput" type="text" maxlength="100" placeholder="快速添加学习任务" autocomplete="off" aria-label="新增学习任务">' +
            '<input class="todo-time" id="todoTime" type="time" aria-label="开始时间（可选）">' +
            '<select class="todo-mins" id="todoMins" aria-label="预计时长">' +
              '<option value="30">30 分钟</option>' +
              '<option value="45">45 分钟</option>' +
              '<option value="60">60 分钟</option>' +
              '<option value="90">90 分钟</option>' +
            '</select>' +
            '<button class="btn" type="submit">' + ui.icon('plus') + '添加</button>' +
          '</form>' +
          '<ul class="todo-list" id="dayList"></ul>' +
          '<div class="exam-editor">' +
            '<input id="examInput" type="text" maxlength="30" placeholder="添加考试 / 截止日，如：高等数学期末" autocomplete="off" aria-label="考试或截止日名称">' +
            '<button type="button" class="btn btn-sm" data-act="add-exam">' + ui.icon('plus') + '设为考试日</button>' +
          '</div>' +
          '<p class="hint">标记后会在月历显示红色考试提醒，点标签右侧的 × 可以移除。</p>' +
        '</div>' +
      '</div>' +
      '</div>';

    var weatherCard = els.main.querySelector('#weatherCard');
    var weatherMain = els.main.querySelector('#weatherMain');
    var weatherAbort = null;
    var demoBar = els.main.querySelector('#demoBar');
    var dataCard = els.main.querySelector('#dataCard');
    var importFile = els.main.querySelector('#importFile');
    var calTitle = els.main.querySelector('#calTitle');
    var calMeta = els.main.querySelector('#calMeta');
    var calGrid = els.main.querySelector('#calGrid');
    var calHead = els.main.querySelector('.cal-head');
    var calTools = els.main.querySelector('.cal-tools');
    var dayTitle = els.main.querySelector('#dayTitle');
    var dayMeta = els.main.querySelector('#dayMeta');
    var dayExam = els.main.querySelector('#dayExam');
    var dayList = els.main.querySelector('#dayList');
    var dayModal = els.main.querySelector('#dayModal');
    var examInput = els.main.querySelector('#examInput');
    var addForm = els.main.querySelector('#todoForm');
    var addInput = els.main.querySelector('#todoInput');
    var addTime = els.main.querySelector('#todoTime');
    var addMins = els.main.querySelector('#todoMins');
    var rebalanceNote = els.main.querySelector('#rebalanceNote');
    var statDone = els.main.querySelector('#statDone');
    var statFocus = els.main.querySelector('#statFocus');
    var statStreak = els.main.querySelector('#statStreak');
    var repMinutes = els.main.querySelector('#repMinutes');
    var repRate = els.main.querySelector('#repRate');
    var repBest = els.main.querySelector('#repBest');
    var repNote = els.main.querySelector('#repNote');

    var view = new Date();
    view.setDate(1);
    view.setHours(0, 0, 0, 0);
    var selected = todayKey();

    function subjectColor(name) {
      var hash = 0;
      for (var i = 0; i < name.length; i += 1) {
        hash = (hash * 31 + name.charCodeAt(i)) % 997;
      }
      return hash % 6;
    }

    function paintWeatherEmpty() {
      weatherMain.innerHTML = '<div class="weather-empty">' +
        '<div class="weather-empty-copy"><b>今日天气</b><span>选择所在城市，获取当地实时天气，方便安排今天的学习。</span></div>' +
        '<a class="btn" href="' + routeUrl('cities') + '" data-route="cities">选择城市</a>' +
      '</div>';
    }

    function paintWeatherLoading(city) {
      weatherMain.innerHTML = '<div class="weather-loading">' +
        '<span class="weather-spinner" aria-hidden="true"></span>正在获取 ' + esc(city.name) + ' 的天气…</div>';
    }

    function paintWeatherError(city) {
      weatherMain.innerHTML = '<div class="weather-error">' +
        '<span>没能获取' + esc(city.name) + '的天气，请检查网络后重试。</span>' +
        '<div class="weather-actions">' +
          '<button type="button" class="btn btn-ghost btn-sm" data-act="weather-refresh">重试</button>' +
          '<a class="btn btn-ghost btn-sm" href="' + routeUrl('cities') + '" data-route="cities">换城市</a>' +
        '</div>' +
      '</div>';
    }

    function paintWeather(city, data) {
      var kind = weatherKind(data.code);
      var label = city.query ? city.name : (data.region || data.area || '当前城市');
      var facts = [];
      if (isFinite(data.max) && isFinite(data.min)) facts.push('今日 ' + data.min + '° / ' + data.max + '°');
      if (isFinite(data.humidity)) facts.push('湿度 ' + data.humidity + '%');
      if (isFinite(data.wind)) facts.push((data.windDir ? data.windDir + ' ' : '') + data.wind + ' km/h');

      weatherMain.innerHTML = '<div class="weather-row">' +
        '<span class="weather-symbol is-' + kind + '">' + weatherIcon(kind) + '</span>' +
        '<div class="weather-now">' +
          '<div class="weather-city">' + esc(label) + '</div>' +
          '<div class="weather-temp"><b>' + data.temp + '°</b><em>' + esc(data.text) + '</em></div>' +
          '<div class="weather-sub">体感 ' + data.feels + '°</div>' +
        '</div>' +
        '<div class="weather-facts">' + facts.map(function (fact) {
          return '<span>' + esc(fact) + '</span>';
        }).join('') + '</div>' +
        '<div class="weather-actions">' +
          '<button type="button" class="btn btn-ghost btn-sm" data-act="weather-refresh">刷新</button>' +
          '<a class="btn btn-ghost btn-sm" href="' + routeUrl('cities') + '" data-route="cities">换城市</a>' +
        '</div>' +
      '</div>';
    }

    function fetchWeather(city) {
      if (weatherAbort) {
        try { weatherAbort.abort(); } catch (e) { /* 忽略中断异常 */ }
        weatherAbort = null;
      }
      var ctrl = window.AbortController ? new AbortController() : null;
      weatherAbort = ctrl;
      var timer = window.setTimeout(function () {
        if (ctrl) {
          try { ctrl.abort(); } catch (e) { /* 忽略中断异常 */ }
        }
      }, 12000);

      var url = 'https://wttr.in/' + encodeURIComponent(city.query) + '?format=j1&lang=zh';

      window.fetch(url, ctrl ? { signal: ctrl.signal } : {}).then(function (res) {
        if (!res.ok) throw new Error('HTTP ' + res.status);
        return res.json();
      }).then(function (json) {
        window.clearTimeout(timer);
        if (weatherAbort !== ctrl) return;
        var data = normalizeWeather(json);
        store.set('weatherCache', { query: city.query, t: Date.now(), data: data });
        paintWeather(city, data);
      }).catch(function () {
        window.clearTimeout(timer);
        if (weatherAbort !== ctrl) return;
        paintWeatherError(city);
      });
    }

    function renderWeather() {
      var city = savedCity();
      if (!city) {
        paintWeatherEmpty();
        return;
      }
      var cache = store.get('weatherCache', null);
      if (cache && cache.query === city.query && cache.data && Date.now() - cache.t < 30 * 60 * 1000) {
        paintWeather(city, cache.data);
        return;
      }
      paintWeatherLoading(city);
      fetchWeather(city);
    }

    weatherCard.addEventListener('click', function (event) {
      if (!event.target.closest('[data-act="weather-refresh"]')) return;
      var city = savedCity();
      if (city) fetchWeather(city);
    });

    renderWeather();

    /* ---------------- 示例数据 ---------------- */
    function paintDemoBar() {
      if (plan.demo) {
        demoBar.hidden = false;
        demoBar.innerHTML = '<div class="demo-bar">' +
          '<div class="demo-copy"><b>示例数据<span class="demo-tag">DEMO</span></b>' +
            '<span>月历、周报和连续天数正在展示示例效果，清除后不会影响你自己添加的内容。</span></div>' +
          '<div class="demo-actions"><button type="button" class="btn demo-clear" data-act="clear-demo">清除示例数据</button></div>' +
        '</div>';
        return;
      }
      if (plan.tasks.length) {
        demoBar.hidden = true;
        demoBar.innerHTML = '';
        return;
      }
      demoBar.hidden = false;
      demoBar.innerHTML = '<div class="demo-bar">' +
        '<div class="demo-copy"><b>第一次使用？</b>' +
          '<span>一键生成 6 条本周任务和几条专注记录，30 秒看到月历、周报和连续天数的完整效果。</span></div>' +
        '<div class="demo-actions"><button type="button" class="btn btn-primary" data-act="demo">一键体验示例</button></div>' +
      '</div>';
    }

    function startDemo() {
      if (plan.demo) return;
      var today = todayKey();
      var specs = [
        { subject: '高等数学', title: '高等数学 · 极限与导数复习', date: offsetKey(-3), time: '19:00', minutes: 60, done: true },
        { subject: '大学英语', title: '大学英语 · 精读 Unit 3', date: offsetKey(-2), time: '08:30', minutes: 45, done: true },
        { subject: '数据结构', title: '数据结构 · 二叉树练习', date: offsetKey(-1), time: '14:00', minutes: 60, done: true },
        { subject: '高等数学', title: '高等数学 · 错题整理', date: today, time: '09:00', minutes: 45, done: true },
        { subject: '大学英语', title: '大学英语 · 听力训练', date: today, time: '20:00', minutes: 30, done: false },
        { subject: '专业课', title: '专业课 · 本周笔记复盘', date: offsetKey(1), time: '10:00', minutes: 60, done: false }
      ];

      specs.forEach(function (spec) {
        plan.tasks.push({
          id: planId(),
          subject: spec.subject,
          title: spec.title,
          date: spec.date,
          time: spec.time,
          minutes: spec.minutes,
          done: spec.done,
          custom: false,
          demo: true
        });
      });

      var log = store.get('focusLog', []);
      if (!Array.isArray(log)) log = [];
      [
        { d: offsetKey(-3), h: 19, m: 25 },
        { d: offsetKey(-2), h: 20, m: 25 },
        { d: offsetKey(-1), h: 21, m: 30 },
        { d: today, h: 8, m: 25 }
      ].forEach(function (entry) {
        log.push({ d: entry.d, h: entry.h, m: entry.m, demo: true });
      });
      if (log.length > 500) log = log.slice(log.length - 500);
      store.set('focusLog', log);

      var days = store.get('studyDays', []);
      if (!Array.isArray(days)) days = [];
      var addedDays = [];
      [offsetKey(-3), offsetKey(-2), offsetKey(-1), today].forEach(function (key) {
        if (days.indexOf(key) === -1) {
          days.push(key);
          addedDays.push(key);
        }
      });
      store.set('studyDays', days);

      var addedFocus = 2;
      store.set(focusKey(), focusCount() + addedFocus);

      plan.demo = { addedDays: addedDays, focusAdded: addedFocus };
      savePlan(plan);
      selected = today;
      paintAll();
      ui.toast('已生成示例数据，可随时清除');
    }

    function clearDemo() {
      if (!plan.demo) return;
      var demo = plan.demo;
      plan.tasks = plan.tasks.filter(function (task) { return !task.demo; });
      plan.demo = null;
      savePlan(plan);

      var log = store.get('focusLog', []);
      if (Array.isArray(log)) {
        store.set('focusLog', log.filter(function (entry) { return !entry.demo; }));
      }
      var days = store.get('studyDays', []);
      if (Array.isArray(days) && demo.addedDays && demo.addedDays.length) {
        store.set('studyDays', days.filter(function (day) { return demo.addedDays.indexOf(day) === -1; }));
      }
      if (demo.focusAdded) {
        store.set(focusKey(), Math.max(0, focusCount() - demo.focusAdded));
      }
      paintAll();
      ui.toast('已清除示例数据');
    }

    demoBar.addEventListener('click', function (event) {
      var button = event.target.closest('[data-act]');
      if (!button) return;
      var action = button.getAttribute('data-act');
      if (action === 'demo') startDemo();
      else if (action === 'clear-demo') clearDemo();
    });

    /* ---------------- 导出 / 导入 / 报告图 ---------------- */
    function exportPlan() {
      var counts = {};
      try {
        Object.keys(localStorage).forEach(function (key) {
          if (key.indexOf('dtb:focus:') === 0) {
            counts[key.slice(4)] = store.get(key.slice(4), 0);
          }
        });
      } catch (e) { /* 忽略读取失败 */ }

      if (plan.demo && plan.demo.focusAdded) {
        var key = focusKey();
        if (counts[key] > 0) counts[key] = Math.max(0, counts[key] - plan.demo.focusAdded);
      }

      var demoDays = plan.demo && plan.demo.addedDays ? plan.demo.addedDays : [];
      var payload = {
        app: 'DevToolbox',
        kind: 'study-plan',
        version: 1,
        exportedAt: new Date().toISOString(),
        plan: {
          subjects: plan.subjects,
          dailyMinutes: plan.dailyMinutes,
          tasks: plan.tasks.filter(function (task) { return !task.demo; })
        },
        focusLog: (store.get('focusLog', []) || []).filter(function (entry) { return !entry.demo; }),
        studyDays: (store.get('studyDays', []) || []).filter(function (day) { return demoDays.indexOf(day) === -1; }),
        focusCounts: counts,
        weatherCity: savedCity()
      };

      var blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
      var url = URL.createObjectURL(blob);
      var link = document.createElement('a');
      link.href = url;
      link.download = 'devtoolbox-plan-' + todayKey() + '.json';
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(function () { URL.revokeObjectURL(url); }, 2000);
      ui.toast('学习计划已导出');
    }

    function importPlan(data) {
      if (!data || data.kind !== 'study-plan' || !data.plan || !Array.isArray(data.plan.tasks)) {
        ui.toast('不是有效的学习计划备份', 'err');
        return;
      }
      if (!window.confirm('导入会覆盖当前的任务、专注记录和设置，确定继续？')) return;

      plan.subjects = Array.isArray(data.plan.subjects) ? data.plan.subjects.filter(function (subject) {
        return subject && typeof subject.name === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(subject.exam || '');
      }) : [];
      plan.dailyMinutes = Number(data.plan.dailyMinutes) || 120;
      plan.tasks = data.plan.tasks.filter(function (task) {
        return task && typeof task.title === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(task.date || '');
      }).map(function (task) {
        return {
          id: task.id || planId(),
          subject: task.subject || '自定',
          title: task.title,
          date: task.date,
          time: task.time || '',
          minutes: Number(task.minutes) || 30,
          done: Boolean(task.done),
          custom: Boolean(task.custom)
        };
      });
      plan.seeded = false;
      plan.demo = null;
      savePlan(plan);

      store.set('focusLog', Array.isArray(data.focusLog) ? data.focusLog.slice(-500) : []);
      store.set('studyDays', Array.isArray(data.studyDays) ? data.studyDays : []);

      try {
        Object.keys(localStorage).forEach(function (key) {
          if (key.indexOf('dtb:focus:') === 0) localStorage.removeItem(key);
        });
      } catch (e) { /* 忽略清理失败 */ }
      if (data.focusCounts && typeof data.focusCounts === 'object') {
        Object.keys(data.focusCounts).forEach(function (key) {
          var value = Number(data.focusCounts[key]);
          if (value > 0) store.set(key, value);
        });
      }

      if (data.weatherCity && typeof data.weatherCity.name === 'string' && typeof data.weatherCity.query === 'string') {
        store.set('weatherCity', data.weatherCity);
      }

      paintAll();
      renderWeather();
      ui.toast('学习计划已导入');
    }

    function focusBars() {
      var log = store.get('focusLog', []);
      if (!Array.isArray(log)) log = [];
      var bars = [];
      for (var i = 6; i >= 0; i -= 1) {
        var key = offsetKey(-i);
        var minutes = log.filter(function (entry) {
          return entry && entry.d === key;
        }).reduce(function (sum, entry) { return sum + (Number(entry.m) || 0); }, 0);
        var date = new Date(key + 'T00:00:00');
        bars.push({ key: key, label: '日一二三四五六'.charAt(date.getDay()), minutes: minutes });
      }
      return bars;
    }

    function canvasRoundRect(ctx, x, y, width, height, radius) {
      ctx.beginPath();
      ctx.moveTo(x + radius, y);
      ctx.lineTo(x + width - radius, y);
      ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
      ctx.lineTo(x + width, y + height - radius);
      ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
      ctx.lineTo(x + radius, y + height);
      ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
      ctx.lineTo(x, y + radius);
      ctx.quadraticCurveTo(x, y, x + radius, y);
      ctx.closePath();
    }

    function generateReportImage() {
      var report = planReport(plan);
      var bars = focusBars();
      var canvas = document.createElement('canvas');
      canvas.width = 1080;
      canvas.height = 1350;
      var ctx = canvas.getContext('2d');
      if (!ctx) {
        ui.toast('当前浏览器不支持生成图片', 'err');
        return;
      }

      var accent = '#b3245e';
      var ink = '#1b141a';
      var muted = '#8b7c85';
      var font = '"PingFang SC", "Microsoft YaHei", "Noto Sans SC", sans-serif';

      ctx.fillStyle = '#fff7fb';
      ctx.fillRect(0, 0, 1080, 1350);

      var glow = ctx.createRadialGradient(880, 120, 0, 880, 120, 760);
      glow.addColorStop(0, 'rgba(231, 166, 194, 0.4)');
      glow.addColorStop(1, 'rgba(255, 247, 251, 0)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, 1080, 1350);

      ctx.fillStyle = accent;
      ctx.font = '600 24px ' + font;
      ctx.fillText('DEVTOOLBOX · STUDY REPORT', 90, 120);

      ctx.fillStyle = ink;
      ctx.font = '700 76px ' + font;
      ctx.fillText('本周学习报告', 90, 226);

      var start = new Date(offsetKey(-6) + 'T00:00:00');
      var end = new Date(todayKey() + 'T00:00:00');
      ctx.fillStyle = muted;
      ctx.font = '400 28px ' + font;
      ctx.fillText((start.getMonth() + 1) + ' 月 ' + start.getDate() + ' 日 – ' + (end.getMonth() + 1) + ' 月 ' + end.getDate() + ' 日', 90, 278);

      ctx.fillStyle = '#ffffff';
      canvasRoundRect(ctx, 90, 330, 900, 240, 28);
      ctx.fill();
      ctx.strokeStyle = 'rgba(179, 36, 94, 0.12)';
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.fillStyle = accent;
      ctx.font = '700 116px ' + font;
      ctx.fillText(report.rate + '%', 140, 470);
      ctx.fillStyle = muted;
      ctx.font = '400 28px ' + font;
      ctx.fillText('近 7 天任务完成率', 146, 520);

      ctx.strokeStyle = 'rgba(27, 20, 26, 0.1)';
      ctx.beginPath();
      ctx.moveTo(560, 380);
      ctx.lineTo(560, 520);
      ctx.stroke();

      var hours = report.minutes >= 60 ? (Math.round(report.minutes / 6) / 10) + ' h' : report.minutes + ' 分';
      ctx.fillStyle = ink;
      ctx.font = '700 54px ' + font;
      ctx.fillText(hours, 620, 438);
      ctx.fillStyle = muted;
      ctx.font = '400 26px ' + font;
      ctx.fillText('学习时长', 622, 480);

      ctx.fillStyle = ink;
      ctx.font = '700 54px ' + font;
      ctx.fillText(report.done + ' / ' + report.recent, 800, 438);
      ctx.fillStyle = muted;
      ctx.font = '400 26px ' + font;
      ctx.fillText('完成任务', 802, 480);

      ctx.fillStyle = ink;
      ctx.font = '600 30px ' + font;
      ctx.fillText('近 7 天专注时长', 90, 660);

      var maxMinutes = Math.max.apply(null, bars.map(function (bar) { return bar.minutes; }).concat([60]));
      var chartX = 90;
      var chartH = 280;
      var baseline = 990;
      var chartW = 900;
      var barGap = 26;
      var barW = (chartW - barGap * 6) / 7;

      ctx.strokeStyle = 'rgba(27, 20, 26, 0.08)';
      ctx.lineWidth = 2;
      for (var g = 0; g <= 3; g += 1) {
        var gy = baseline - (chartH / 3) * g;
        ctx.beginPath();
        ctx.moveTo(chartX, gy);
        ctx.lineTo(chartX + chartW, gy);
        ctx.stroke();
      }

      bars.forEach(function (bar, index) {
        var barHeight = bar.minutes ? Math.max(10, (bar.minutes / maxMinutes) * chartH) : 6;
        var x = chartX + index * (barW + barGap);
        var y = baseline - barHeight;
        ctx.fillStyle = bar.minutes ? 'rgba(179, 36, 94, 0.82)' : 'rgba(179, 36, 94, 0.12)';
        canvasRoundRect(ctx, x, y, barW, barHeight, 8);
        ctx.fill();

        ctx.textAlign = 'center';
        ctx.fillStyle = muted;
        ctx.font = '400 24px ' + font;
        ctx.fillText(bar.label, x + barW / 2, baseline + 42);
        if (bar.minutes) {
          ctx.fillStyle = ink;
          ctx.font = '600 22px ' + font;
          ctx.fillText(String(bar.minutes), x + barW / 2, y - 14);
        }
      });
      ctx.textAlign = 'left';

      ctx.fillStyle = '#4c3f46';
      ctx.font = '500 28px ' + font;
      ctx.fillText('最佳时段：' + (report.best ? report.best.label + ' ' + report.best.range : '暂无专注记录'), 90, 1110);
      ctx.fillText('连续学习 ' + studyStreak() + ' 天    ·    专注 ' + focusCount() + ' 轮', 90, 1160);

      ctx.fillStyle = muted;
      ctx.font = '400 24px ' + font;
      ctx.fillText('DevToolbox · 大学生 AI 学习工作台', 90, 1240);
      ctx.fillText('生成于 ' + todayKey(), 90, 1280);

      function save(blob) {
        var url = blob ? URL.createObjectURL(blob) : canvas.toDataURL('image/png');
        var link = document.createElement('a');
        link.href = url;
        link.download = 'devtoolbox-report-' + todayKey() + '.png';
        document.body.appendChild(link);
        link.click();
        link.remove();
        if (blob) window.setTimeout(function () { URL.revokeObjectURL(url); }, 2000);
        ui.toast('本周报告图已生成');
      }

      if (canvas.toBlob) canvas.toBlob(save, 'image/png');
      else save(null);
    }

    dataCard.addEventListener('click', function (event) {
      var button = event.target.closest('[data-act]');
      if (!button) return;
      var action = button.getAttribute('data-act');
      if (action === 'export') exportPlan();
      else if (action === 'import') importFile.click();
      else if (action === 'report') generateReportImage();
    });

    importFile.addEventListener('change', function () {
      var file = importFile.files && importFile.files[0];
      if (!file) return;
      var reader = new FileReader();
      reader.onload = function () {
        try {
          importPlan(JSON.parse(String(reader.result)));
        } catch (e) {
          ui.toast('文件解析失败，请选择导出的 JSON', 'err');
        }
        importFile.value = '';
      };
      reader.onerror = function () {
        ui.toast('文件读取失败', 'err');
        importFile.value = '';
      };
      reader.readAsText(file);
    });

    function openDay() {
      dayModal.hidden = false;
      document.body.classList.add('has-day-modal');
    }

    function closeDay() {
      dayModal.hidden = true;
      document.body.classList.remove('has-day-modal');
    }

    function addExam() {
      var name = examInput.value.trim();
      if (!name) {
        examInput.focus();
        return;
      }
      var exists = plan.subjects.some(function (subject) {
        return subject.exam === selected && subject.name === name;
      });
      if (exists) {
        ui.toast('这一天已经有相同的考试标记');
        return;
      }
      plan.subjects.push({ name: name, exam: selected });
      savePlan(plan);
      examInput.value = '';
      paintAll();
      ui.toast('已设为考试 / 截止日');
    }

    examInput.addEventListener('keydown', function (event) {
      if (event.key === 'Enter') {
        event.preventDefault();
        addExam();
      }
    });

    function clearTasks(list, name) {
      if (!list.length) {
        ui.toast('没有可清空的任务');
        return;
      }
      if (!window.confirm('清空' + name + '？共 ' + list.length + ' 项，操作不可撤销。')) return;
      var removing = list.slice();
      plan.tasks = plan.tasks.filter(function (task) { return removing.indexOf(task) === -1; });
      savePlan(plan);
      paintAll();
      ui.toast('已清空 ' + removing.length + ' 项任务');
    }

    function weekKeys() {
      var base = new Date();
      var monday = new Date(base.getFullYear(), base.getMonth(), base.getDate() - ((base.getDay() + 6) % 7));
      var keys = [];
      for (var i = 0; i < 7; i += 1) {
        keys.push(dayKey(new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + i)));
      }
      return keys;
    }

    function tasksOn(key) {
      return plan.tasks.filter(function (task) { return task.date === key; }).sort(function (a, b) {
        if (a.time && b.time) return a.time < b.time ? -1 : a.time > b.time ? 1 : 0;
        if (a.time) return -1;
        if (b.time) return 1;
        return 0;
      });
    }

    function taskLabel(task) {
      return task.custom ? task.title : task.subject;
    }

    function taskMeta(task) {
      return (task.time ? task.time + ' · ' : '') + task.minutes + ' 分钟';
    }

    function examsOn(key) {
      return plan.subjects.filter(function (subject) { return subject.exam === key; });
    }

    function paintCalendar() {
      var year = view.getFullYear();
      var month = view.getMonth();
      calTitle.textContent = year + ' 年 ' + (month + 1) + ' 月';

      var prefix = year + '-' + pad(month + 1);
      var monthTasks = plan.tasks.filter(function (task) { return task.date.slice(0, 7) === prefix; });
      var monthMinutes = monthTasks.reduce(function (sum, task) { return sum + (task.minutes || 0); }, 0);
      calMeta.textContent = monthTasks.length ? monthTasks.length + ' 项 · ' + monthMinutes + ' 分钟' : '本月暂无安排';

      var first = new Date(year, month, 1);
      var lead = (first.getDay() + 6) % 7;
      var start = new Date(year, month, 1 - lead);
      var today = todayKey();
      var html = '';

      for (var i = 0; i < 42; i += 1) {
        var date = new Date(start.getFullYear(), start.getMonth(), start.getDate() + i);
        var key = dayKey(date);
        var dayTasks = tasksOn(key);
        var exams = examsOn(key);
        var dots = '';
        var events = '';

        dayTasks.slice(0, 4).forEach(function (task) {
          dots += '<i class="cal-dot dot-c' + subjectColor(task.subject) + (task.done ? ' is-done' : '') + '"></i>';
        });
        if (exams.length) dots += '<i class="cal-dot dot-exam"></i>';

        dayTasks.slice(0, 3).forEach(function (task) {
          var text = (task.time ? task.time + ' ' : '') + taskLabel(task);
          events += '<span class="cal-ev ev-c' + subjectColor(task.subject) + (task.done ? ' is-done' : '') + '" title="' + esc(task.title + ' · ' + taskMeta(task)) + '">' + esc(text) + '</span>';
        });
        if (dayTasks.length > 3) events += '<span class="cal-more">+' + (dayTasks.length - 3) + '</span>';
        exams.forEach(function (subject) {
          events += '<span class="cal-exam" title="' + esc(subject.name + ' 考试') + '">考试 ' + esc(subject.name) + '</span>';
        });

        var cls = 'cal-cell';
        if (date.getMonth() !== month) cls += ' is-out';
        if (key === today) cls += ' is-today';
        if (key === selected) cls += ' is-selected';

        var label = (date.getMonth() + 1) + ' 月 ' + date.getDate() + ' 日';
        if (dayTasks.length) label += '，' + dayTasks.length + ' 项任务';
        if (exams.length) label += '，考试 ' + exams.map(function (subject) { return subject.name; }).join('、');

        html += '<button type="button" class="' + cls + '" data-date="' + key + '" aria-label="' + esc(label) + '"' + (key === today ? ' aria-current="date"' : '') + '>' +
          '<span class="cal-date">' + date.getDate() + '</span>' +
          '<span class="cal-dots">' + dots + '</span>' +
          '<span class="cal-events">' + events + '</span>' +
        '</button>';
      }

      calGrid.innerHTML = html;
      paintDay();
    }

    function paintDay() {
      var date = new Date(selected + 'T00:00:00');
      dayTitle.textContent = (date.getMonth() + 1) + ' 月 ' + date.getDate() + ' 日 · 周' + '日一二三四五六'.charAt(date.getDay());

      var dayTasks = tasksOn(selected);
      var minutes = dayTasks.reduce(function (sum, task) { return sum + (task.minutes || 0); }, 0);
      dayMeta.textContent = dayTasks.length ? dayTasks.length + ' 项 · ' + minutes + ' 分钟' : '暂无安排';
      addInput.placeholder = '添加到 ' + selected.slice(5).replace('-', '/') + '，如：整理高数错题';

      var exams = examsOn(selected);
      if (exams.length) {
        dayExam.hidden = false;
        dayExam.innerHTML = '<span class="day-exam-label">考试 / 截止</span>' + exams.map(function (subject) {
          var index = plan.subjects.indexOf(subject);
          return '<span class="day-exam-chip">' + esc(subject.name) +
            '<button type="button" data-act="remove-exam" data-index="' + index + '" aria-label="移除考试标记">' + ui.icon('close') + '</button></span>';
        }).join('');
      } else {
        dayExam.hidden = true;
        dayExam.innerHTML = '';
      }

      dayList.innerHTML = dayTasks.length ? dayTasks.map(function (task) {
        return '<li class="todo-item' + (task.done ? ' is-done' : '') + '" data-id="' + esc(task.id) + '">' +
          '<button class="todo-check" type="button" data-act="toggle" role="checkbox" aria-checked="' + Boolean(task.done) + '" aria-label="标记完成">' + ui.icon('check') + '</button>' +
          '<span class="todo-text">' + esc(task.title) + '<em class="task-min">' + esc(taskMeta(task)) + '</em></span>' +
          '<button class="todo-del" type="button" data-act="remove" aria-label="删除任务">' + ui.icon('trash') + '</button>' +
          '</li>';
      }).join('') : '<li class="todo-empty">这一天还没有安排，填好做什么、几点开始和时长，点「添加」。</li>';
    }

    function paintStats() {
      var today = todayKey();
      var done = plan.tasks.filter(function (task) {
        return task.date === today && task.done;
      }).length;
      statDone.textContent = String(done);
      statFocus.textContent = String(focusCount());
      statStreak.textContent = String(studyStreak());
    }

    function paintReport() {
      var report = planReport(plan);
      repMinutes.textContent = report.minutes >= 60
        ? (Math.round(report.minutes / 6) / 10) + ' h'
        : report.minutes + ' 分';
      repRate.textContent = report.rate + '%';
      repBest.textContent = report.best ? report.best.label : '—';

      var note;
      if (!plan.tasks.length) {
        note = '还没有安排。点选月历中的日期，添加任务和时间后，这里会统计完成率与专注时段。';
      } else if (!report.recent) {
        note = '近 7 天还没有到期任务，先完成今天的第一项。';
      } else if (!report.done) {
        note = '计划已生成，先完成今天的第一项任务，周报会开始统计完成率与专注时段。';
      } else if (report.rate < 50) {
        note = '近 7 天完成率 ' + report.rate + '%，建议把每日可用时间调低一些、任务拆小，先保证完成。';
      } else if (!report.minutes) {
        note = '完成情况不错，但还没有专注记录；用番茄钟学习，周报会统计你的最佳时段。';
      } else if (report.best) {
        note = '你的最佳专注时段是' + report.best.label + '（' + report.best.range + '），可以把最难的科目安排在这段时间。';
      } else {
        note = '保持当前节奏，下周尝试每天多完成一轮专注。';
      }
      repNote.textContent = note;
    }

    function paintAll() {
      paintDemoBar();
      paintCalendar();
      paintStats();
      paintReport();
    }

    function findTask(id) {
      for (var i = 0; i < plan.tasks.length; i++) {
        if (plan.tasks[i].id === id) return plan.tasks[i];
      }
      return null;
    }

    dayList.addEventListener('click', function (event) {
      var button = event.target.closest('[data-act]');
      if (!button) return;
      var row = button.closest('.todo-item');
      if (!row) return;
      var task = findTask(row.getAttribute('data-id'));
      if (!task) return;

      if (button.getAttribute('data-act') === 'remove') {
        plan.tasks = plan.tasks.filter(function (item) { return item !== task; });
      } else {
        task.done = !task.done;
        if (task.done) markStudyDay();
      }
      savePlan(plan);
      paintAll();
    });

    calHead.addEventListener('click', function (event) {
      var button = event.target.closest('[data-cal]');
      if (!button) return;
      var action = button.getAttribute('data-cal');
      if (action === 'prev') {
        view.setMonth(view.getMonth() - 1);
      } else if (action === 'next') {
        view.setMonth(view.getMonth() + 1);
      } else {
        view = new Date();
        view.setDate(1);
        view.setHours(0, 0, 0, 0);
        selected = todayKey();
      }
      paintCalendar();
    });

    calGrid.addEventListener('click', function (event) {
      var cell = event.target.closest('.cal-cell');
      if (!cell) return;
      selected = cell.getAttribute('data-date');
      var date = new Date(selected + 'T00:00:00');
      if (date.getFullYear() !== view.getFullYear() || date.getMonth() !== view.getMonth()) {
        view = new Date(date.getFullYear(), date.getMonth(), 1);
      }
      paintCalendar();
      openDay();
    });

    dayModal.addEventListener('click', function (event) {
      if (event.target.closest('[data-act="clear-day"]')) {
        var date = new Date(selected + 'T00:00:00');
        clearTasks(tasksOn(selected), (date.getMonth() + 1) + ' 月 ' + date.getDate() + ' 日的任务');
        return;
      }
      if (event.target.closest('[data-act="add-exam"]')) {
        addExam();
        return;
      }
      var removeExam = event.target.closest('[data-act="remove-exam"]');
      if (removeExam) {
        var index = Number(removeExam.getAttribute('data-index'));
        if (index >= 0 && index < plan.subjects.length) {
          plan.subjects.splice(index, 1);
          savePlan(plan);
          paintAll();
          ui.toast('已移除考试标记');
        }
        return;
      }
      if (event.target.closest('[data-act="close"]')) closeDay();
    });

    calTools.addEventListener('click', function (event) {
      var button = event.target.closest('[data-clear]');
      if (!button) return;
      var scope = button.getAttribute('data-clear');
      if (scope === 'today') {
        var key = todayKey();
        var date = new Date(key + 'T00:00:00');
        clearTasks(plan.tasks.filter(function (task) { return task.date === key; }), '今天（' + (date.getMonth() + 1) + ' 月 ' + date.getDate() + ' 日）的任务');
      } else if (scope === 'week') {
        var keys = weekKeys();
        clearTasks(plan.tasks.filter(function (task) { return keys.indexOf(task.date) !== -1; }), '本周的任务');
      } else {
        clearTasks(plan.tasks.slice(), '全部任务');
      }
    });

    function onPlanKeydown(event) {
      if (event.key === 'Escape' && !dayModal.hidden) closeDay();
    }

    document.addEventListener('keydown', onPlanKeydown);

    addForm.addEventListener('submit', function (event) {
      event.preventDefault();
      var text = addInput.value.trim();
      if (!text) {
        addInput.focus();
        return;
      }
      plan.tasks.push({
        id: planId(),
        subject: '自定',
        title: text,
        date: selected,
        time: addTime.value || '',
        minutes: Number(addMins.value) || 30,
        done: false,
        custom: true
      });
      savePlan(plan);
      addInput.value = '';
      addTime.value = '';
      addInput.focus();
      paintAll();
    });

    rebalanceNote.textContent = moved
      ? '有 ' + moved + ' 项最近 7 天的未完成任务落后，已自动顺延到还有余量的日子；更早的记录保持原样。'
      : '最近 7 天未完成的任务会在下次打开时自动顺延，更早的记录不会被移动。';

    /* 番茄专注 */
    var focusTotal = 25 * 60;
    var focusLeft = focusTotal;
    var timerId = null;
    var timeNode = els.main.querySelector('#focusTime');
    var startBtn = els.main.querySelector('#focusStart');
    var resetBtn = els.main.querySelector('#focusReset');
    var presets = Array.prototype.slice.call(els.main.querySelectorAll('#focusPresets button'));

    function renderTime() {
      timeNode.textContent = pad(Math.floor(focusLeft / 60)) + ':' + pad(focusLeft % 60);
    }

    function stopTimer() {
      if (timerId) {
        window.clearInterval(timerId);
        timerId = null;
      }
      startBtn.textContent = '开始专注';
    }

    function setPreset(minutes) {
      stopTimer();
      focusTotal = minutes * 60;
      focusLeft = focusTotal;
      renderTime();
      presets.forEach(function (btn) {
        btn.classList.toggle('is-active', Number(btn.getAttribute('data-min')) === minutes);
      });
    }

    startBtn.addEventListener('click', function () {
      if (timerId) {
        stopTimer();
        startBtn.textContent = '继续专注';
        return;
      }
      if (focusLeft <= 0) focusLeft = focusTotal;
      startBtn.textContent = '暂停';
      timerId = window.setInterval(function () {
        focusLeft -= 1;
        if (focusLeft <= 0) {
          focusLeft = 0;
          renderTime();
          stopTimer();
          store.set(focusKey(), focusCount() + 1);
          addFocusLog(Math.round(focusTotal / 60));
          markStudyDay();
          paintStats();
          paintReport();
          ui.toast('专注完成，休息 5 分钟');
          return;
        }
        renderTime();
      }, 1000);
    });

    resetBtn.addEventListener('click', function () {
      stopTimer();
      focusLeft = focusTotal;
      renderTime();
    });

    presets.forEach(function (btn) {
      btn.addEventListener('click', function () {
        setPreset(Number(btn.getAttribute('data-min')) || 25);
      });
    });

    renderTime();
    paintAll();

    return function () {
      if (timerId) {
        window.clearInterval(timerId);
        timerId = null;
      }
      document.removeEventListener('keydown', onPlanKeydown);
      document.body.classList.remove('has-day-modal');
      if (weatherAbort) {
        try { weatherAbort.abort(); } catch (e) { /* 忽略中断异常 */ }
        weatherAbort = null;
      }
    };
  }

  /* ---------------- 工具页 ---------------- */
  function favButtonHtml(fav) {
    return ui.icon(fav ? 'starFill' : 'star') + '<span>' + (fav ? '已收藏' : '收藏') + '</span>';
  }

  function updateFavButton(button, fav) {
    button.setAttribute('aria-pressed', String(fav));
    button.innerHTML = favButtonHtml(fav);
  }

  function renderTool(tool) {
    store.addRecent(tool.id);
    document.title = tool.name + ' · DevToolbox';

    var fav = store.isFavorite(tool.id);
    els.main.innerHTML = '<article class="tool">' +
      crumbsHtml([{ name: '全部工具', route: 'tools' }, { name: tool.name }]) +
      '<header class="tool-head">' +
        '<span class="tool-slot" aria-hidden="true">' + pad(tool.slot) + '</span>' +
        '<div class="tool-title"><h1>' + esc(tool.name) + '</h1><p>' + esc(tool.desc) + '</p></div>' +
        '<button class="fav-toggle" type="button" data-fav-btn aria-pressed="' + fav + '">' + favButtonHtml(fav) + '</button>' +
      '</header>' +
      '<div class="tool-body"></div>' +
      '</article>';

    var body = els.main.querySelector('.tool-body');
    var cleanup = tool.render(body);
    if (typeof cleanup === 'function') state.cleanup = cleanup;

    els.main.querySelector('[data-fav-btn]').addEventListener('click', function () {
      var active = store.toggleFavorite(tool.id);
      updateFavButton(this, active);
      ui.toast(active ? '已收藏「' + tool.name + '」' : '已取消收藏');
    });
  }

  /* ---------------- 路由渲染 ---------------- */
  function ensureHeroSource() {
    if (!els.heroVideo) return;
    var source = els.heroVideo.querySelector('source');
    if (!source) return;
    var target = window.matchMedia('(max-width: 820px)').matches
      ? 'assets/media/smoke-mobile.mp4?v=4'
      : 'assets/media/smoke.mp4?v=4';
    if (source.getAttribute('src') !== target) {
      source.src = target;
      els.heroVideo.load();
    }
  }

  /* 低性能设备自动降级：关闭视频，改用静态海报，避免不掉帧但仍卡顿的情况 */
  var heroChecked = false;

  function degradeHero() {
    heroChecked = true;
    if (document.documentElement.classList.contains('hero-lite')) return;
    document.documentElement.classList.add('hero-lite');
    if (els.heroVideo) {
      try { els.heroVideo.pause(); } catch (e) { /* 忽略 */ }
    }
  }

  function heroPerfGuard() {
    if (heroChecked || !els.heroVideo) return;
    var conn = navigator.connection || {};
    if ((navigator.hardwareConcurrency || 8) <= 2 || (navigator.deviceMemory || 8) <= 2 || conn.saveData) {
      degradeHero();
      return;
    }
    heroChecked = true;
    var video = els.heroVideo;
    setTimeout(function () {
      if (document.hidden || video.paused) {
        heroChecked = false;
        return;
      }
      var start = 0;
      var frames = 0;
      var last = 0;
      var dropped0 = 0;
      if (video.getVideoPlaybackQuality) dropped0 = video.getVideoPlaybackQuality().droppedVideoFrames;
      requestAnimationFrame(function step(t) {
        /* 切到后台或长卡顿会拉偏统计，重新开一个窗口 */
        if (last && t - last > 250) {
          start = 0;
          frames = 0;
        }
        last = t;
        if (!start) start = t;
        frames++;
        var elapsed = t - start;
        if (elapsed < 1800) {
          requestAnimationFrame(step);
          return;
        }
        var fps = frames * 1000 / elapsed;
        var dropped = 0;
        if (video.getVideoPlaybackQuality) {
          dropped = video.getVideoPlaybackQuality().droppedVideoFrames - dropped0;
        }
        /* 只有明显掉帧（<30fps 或丢帧超过四分之一）才降级，避免误判 */
        if (fps < 30 || dropped > 15) degradeHero();
      });
    }, 1200);
  }

  /* ---------------- 选择城市 ---------------- */
  function renderCities() {
    document.title = '选择城市 · DevToolbox';
    var current = savedCity();
    var total = CITY_GROUPS.reduce(function (sum, group) { return sum + group.cities.length; }, 0);

    var groups = CITY_GROUPS.map(function (group) {
      return '<section class="city-group">' +
        '<h2>' + esc(group.region) + '</h2>' +
        '<div class="city-list">' + group.cities.map(function (city) {
          var active = current && current.query === city.query;
          return '<button type="button" class="city-btn' + (active ? ' is-active' : '') + '" data-name="' + esc(city.name) + '" data-query="' + esc(city.query) + '">' + esc(city.name) + '</button>';
        }).join('') + '</div>' +
      '</section>';
    }).join('');

    els.main.innerHTML = '<div class="dir">' +
      crumbsHtml([{ name: '学习计划', route: 'plan' }, { name: '选择城市' }]) +
      '<header class="dir-head">' +
        '<p class="dir-eyebrow">WEATHER</p>' +
        '<h1>选择城市</h1>' +
        '<p class="dir-lede">选一个常用城市，学习计划页会显示当地实时天气。天气数据来自 wttr.in，只在打开计划页时请求。</p>' +
      '</header>' +
      '<section class="plan-card city-card">' +
        '<div class="city-toolbar">' +
          '<input class="city-search" id="citySearch" type="search" placeholder="搜索城市，如：上海 / Shanghai" autocomplete="off" aria-label="搜索城市">' +
          '<span class="city-count" id="cityCount">' + total + ' 个城市</span>' +
        '</div>' +
        '<div class="city-groups" id="cityGroups">' +
          '<section class="city-group">' +
            '<h2>定位</h2>' +
            '<div class="city-list">' +
              '<button type="button" class="city-btn' + (current && current.query === '' ? ' is-active' : '') + '" data-name="自动定位" data-query="">自动定位（按网络）</button>' +
            '</div>' +
          '</section>' +
          groups +
        '</div>' +
        '<p class="city-empty" id="cityEmpty" hidden>没有找到匹配的城市，试试拼音或英文名。</p>' +
      '</section>' +
      '</div>';

    var search = els.main.querySelector('#citySearch');
    var cityGroups = els.main.querySelector('#cityGroups');
    var empty = els.main.querySelector('#cityEmpty');

    search.addEventListener('input', function () {
      var keyword = search.value.trim().toLowerCase();
      var matched = 0;

      Array.prototype.forEach.call(cityGroups.querySelectorAll('.city-group'), function (group) {
        var visible = 0;
        Array.prototype.forEach.call(group.querySelectorAll('.city-btn'), function (button) {
          var haystack = (button.textContent + ' ' + button.getAttribute('data-query')).toLowerCase();
          var show = !keyword || haystack.indexOf(keyword) !== -1;
          button.hidden = !show;
          if (show) visible += 1;
        });
        group.hidden = visible === 0;
        matched += visible;
      });

      empty.hidden = matched > 0;
    });

    cityGroups.addEventListener('click', function (event) {
      var button = event.target.closest('.city-btn');
      if (!button) return;
      store.set('weatherCity', {
        name: button.getAttribute('data-name'),
        query: button.getAttribute('data-query')
      });
      ui.toast('已选择 ' + button.getAttribute('data-name'));
      navigate('plan');
    });

    animateIn(els.main);
  }

  function applyRoute() {
    var route = readRoute();
    var scene = '';
    if (route === 'tools') {
      try {
        scene = new URLSearchParams(location.search).get('scene') || '';
      } catch (e) { /* 忽略不支持的环境 */ }
      var validScene = false;
      SCENES.forEach(function (item) { if (item.id === scene) validScene = true; });
      if (!validScene) scene = '';
    }
    var previousScene = state.scene;
    var isHome = route === '';
    var isList = route === 'tools';
    var isAi = route === 'ai';
    var isStudent = route === 'student';
    var isPlan = route === 'plan';
    var isCities = route === 'cities';

    if (state.route !== null) scrollMemory[state.route] = els.main.scrollTop;
    if (state.cleanup) {
      try { state.cleanup(); } catch (e) { /* 忽略清理异常 */ }
      state.cleanup = null;
    }

    state.route = route;
    state.scene = scene;
    document.body.classList.toggle('is-home', isHome);
    document.body.classList.toggle('is-list', isList || isAi || isStudent || isPlan || isCities);

    if (isHome) {
      var cleanup = renderHome();
      if (typeof cleanup === 'function') state.cleanup = cleanup;
    } else if (isList) {
      renderToolList(scene);
    } else if (isAi) {
      renderAiList();
    } else if (isStudent) {
      renderStudent();
    } else if (isCities) {
      renderCities();
    } else if (isPlan) {
      var planCleanup = renderPlan();
      if (typeof planCleanup === 'function') state.cleanup = planCleanup;
    } else {
      renderTool(byId[route]);
    }

    if (isHome) {
      if (!document.documentElement.classList.contains('hero-lite')) {
        ensureHeroSource();
        if (els.heroVideo && els.heroVideo.paused) {
          var playing = els.heroVideo.play();
          if (playing && playing.catch) playing.catch(function () {});
        }
        heroPerfGuard();
      }
    } else if (els.heroVideo && !els.heroVideo.paused) {
      els.heroVideo.pause();
    }

    renderNav(route);
    updateStorage();
    els.main.scrollTop = isList && scene && scene !== previousScene ? 0 : (scrollMemory[route] || 0);
    closeMenu();
    closeSearch();
  }

  /* ---------------- 搜索 ---------------- */
  function paletteResults() {
    var seen = {};
    var list = [];

    store.favorites().forEach(function (id) {
      var tool = byId[id];
      if (tool && !seen[id]) {
        seen[id] = true;
        list.push({ type: 'tool', tool: tool, tag: '收藏' });
      }
    });

    store.recent().forEach(function (item) {
      var tool = byId[item.id];
      if (tool && !seen[tool.id]) {
        seen[tool.id] = true;
        list.push({ type: 'tool', tool: tool, tag: '最近' });
      }
    });

    tools.forEach(function (tool) {
      if (!seen[tool.id]) {
        seen[tool.id] = true;
        list.push({ type: 'tool', tool: tool, tag: '工具' });
      }
    });

    return list.slice(0, 12);
  }

  function syncCursor() {
    var items = els.searchResults.querySelectorAll('.search-item');
    Array.prototype.forEach.call(items, function (item, index) {
      item.classList.toggle('is-active', index === state.cursor);
      item.setAttribute('aria-selected', String(index === state.cursor));
    });
    if (state.cursor > -1 && items[state.cursor]) {
      els.searchInput.setAttribute('aria-activedescendant', items[state.cursor].id);
      items[state.cursor].scrollIntoView({ block: 'nearest' });
    } else {
      els.searchInput.removeAttribute('aria-activedescendant');
    }
  }

  function renderSearchResults() {
    var q = els.searchInput.value.trim();
    state.results = q ? DTB.search.query(q) : paletteResults();
    state.cursor = state.results.length ? 0 : -1;

    if (!state.results.length) {
      els.searchResults.innerHTML = '<div class="search-empty">没有匹配的工具或片段。试试「json」「哈希」或片段里的内容。</div>';
    } else {
      els.searchResults.innerHTML = state.results.map(function (item, index) {
        if (item.type === 'tool') {
          return '<button class="search-item" type="button" role="option" id="search-option-' + index + '" data-index="' + index + '" aria-selected="false">' +
            '<span class="search-type">' + esc(item.tag || '工具') + '</span>' +
            '<span class="search-title">' + esc(item.tool.name) + '</span>' +
            '<span class="search-meta">' + esc(item.tool.desc) + '</span>' +
            '</button>';
        }
        var snippet = item.snippet;
        var meta = snippet.lang || (snippet.tags || []).join(' · ') || '片段';
        return '<button class="search-item" type="button" role="option" id="search-option-' + index + '" data-index="' + index + '" aria-selected="false">' +
          '<span class="search-type">片段</span>' +
          '<span class="search-title">' + esc(snippet.title || '未命名片段') + '</span>' +
          '<span class="search-meta">' + esc(meta) + '</span>' +
          '</button>';
      }).join('');
    }

    syncCursor();
  }

  function openSearch() {
    closeMenu();
    els.searchPanel.classList.add('is-open');
    els.searchInput.setAttribute('aria-expanded', 'true');
    els.searchBtn.setAttribute('aria-expanded', 'true');
    els.searchInput.focus();
    els.searchInput.select();
    renderSearchResults();
  }

  function closeSearch() {
    els.searchPanel.classList.remove('is-open');
    els.searchInput.setAttribute('aria-expanded', 'false');
    els.searchBtn.setAttribute('aria-expanded', 'false');
    els.searchInput.removeAttribute('aria-activedescendant');
    state.results = [];
    state.cursor = -1;
  }

  function activateResult(index) {
    var item = state.results[index];
    if (!item) return;

    if (item.type === 'tool') {
      navigate(item.tool.id);
    } else {
      DTB.pendingSnippet = item.snippet.id;
      if (state.route === 'snippets') applyRoute();
      else navigate('snippets');
    }
    closeSearch();
    els.searchInput.blur();
  }

  /* ---------------- 移动端菜单 ---------------- */
  function openMenu() {
    closeSearch();
    document.body.classList.add('menu-open');
    els.menuBtn.setAttribute('aria-expanded', 'true');
    els.menuBtn.setAttribute('aria-label', '关闭菜单');
  }

  function closeMenu() {
    document.body.classList.remove('menu-open');
    els.menuBtn.setAttribute('aria-expanded', 'false');
    els.menuBtn.setAttribute('aria-label', '打开菜单');
  }

  function toggleMenu() {
    if (document.body.classList.contains('menu-open')) closeMenu();
    else openMenu();
  }

  /* ---------------- 事件 ---------------- */
  function bindEvents() {
    window.addEventListener('popstate', applyRoute);
    window.addEventListener('hashchange', function () {
      if (readRoute() !== state.route) applyRoute();
    });

    window.addEventListener('resize', function () {
      if (window.innerWidth > 980) closeMenu();
    });

    els.themeBtn.addEventListener('click', cycleTheme);

    if (media.addEventListener) {
      media.addEventListener('change', function () {
        if (store.theme() === 'system') applyTheme();
      });
    }

    els.menuBtn.addEventListener('click', toggleMenu);
    els.menuBackdrop.addEventListener('click', closeMenu);
    els.searchBtn.addEventListener('click', function () {
      if (els.searchPanel.classList.contains('is-open')) closeSearch();
      else openSearch();
    });
    els.searchClose.addEventListener('click', closeSearch);

    document.addEventListener('click', function (event) {
      if (event.defaultPrevented || event.button !== 0) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      var link = event.target.closest('a[data-route], a[data-scene]');
      if (!link) return;
      event.preventDefault();
      if (link.hasAttribute('data-scene')) navigate('tools', link.getAttribute('data-scene'));
      else navigate(link.getAttribute('data-route'));
    });

    els.searchInput.addEventListener('input', renderSearchResults);
    els.searchInput.addEventListener('focus', renderSearchResults);

    els.searchInput.addEventListener('keydown', function (event) {
      if (event.key === 'ArrowDown') {
        event.preventDefault();
        if (!state.results.length) return;
        state.cursor = (state.cursor + 1) % state.results.length;
        syncCursor();
      } else if (event.key === 'ArrowUp') {
        event.preventDefault();
        if (!state.results.length) return;
        state.cursor = (state.cursor - 1 + state.results.length) % state.results.length;
        syncCursor();
      } else if (event.key === 'Enter') {
        event.preventDefault();
        activateResult(state.cursor);
      } else if (event.key === 'Escape') {
        if (els.searchInput.value) {
          els.searchInput.value = '';
          renderSearchResults();
        } else {
          closeSearch();
          els.searchInput.blur();
        }
      }
    });

    els.searchResults.addEventListener('mousedown', function (event) {
      var item = event.target.closest('.search-item');
      if (item) {
        event.preventDefault();
        activateResult(Number(item.getAttribute('data-index')));
      }
    });

    els.searchResults.addEventListener('mousemove', function (event) {
      var item = event.target.closest('.search-item');
      if (item) {
        var index = Number(item.getAttribute('data-index'));
        if (index !== state.cursor) {
          state.cursor = index;
          syncCursor();
        }
      }
    });

    document.addEventListener('click', function (event) {
      if (els.searchPanel.contains(event.target) ||
          els.searchBtn.contains(event.target) ||
          event.target.closest('[data-home-search]')) return;
      closeSearch();
    });

    document.addEventListener('keydown', function (event) {
      var target = event.target;
      var tag = (target.tagName || '').toLowerCase();
      var typing = tag === 'input' || tag === 'textarea' || tag === 'select' || target.isContentEditable;

      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        openSearch();
        return;
      }

      if (event.key === 'Escape') {
        closeSearch();
        closeMenu();
        return;
      }

      if ((event.ctrlKey || event.metaKey) && event.key === 'Enter') {
        var primary = els.main.querySelector('[data-primary]');
        if (primary) {
          event.preventDefault();
          primary.click();
        }
        return;
      }

      if (!typing && !event.ctrlKey && !event.metaKey && !event.altKey && /^[1-9]$/.test(event.key)) {
        var tool = tools[Number(event.key) - 1];
        if (tool) navigate(tool.id);
      }
    });

    window.addEventListener('storage', function (event) {
      if (event.key && event.key.indexOf('dtb:') === 0) updateStorage();
    });
  }

  DTB.refreshChrome = updateStorage;

  applyTheme();
  bindEvents();
  normalizeUrl();
  applyRoute();

  /* PWA：注册 Service Worker，离线可用；sw.js 的 scope 默认为站点目录 */
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
    window.addEventListener('load', function () {
      /* updateViaCache: 'none' 保证每次访问都向网络检查 sw.js，不被 HTTP 缓存拖住 */
      navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).catch(function () { /* 不支持时忽略 */ });
    });

    /* 新版本 Service Worker 接管后自动刷新一次，避免用户一直看到旧页面；
       首次安装（原先没有 controller）不刷新。 */
    var hadController = Boolean(navigator.serviceWorker.controller);
    navigator.serviceWorker.addEventListener('controllerchange', function () {
      if (hadController) window.location.reload();
      hadController = true;
    });
  }
})();
