/* Site-wide search: an embedded index plus an instant results panel.
   Works on the static host with no backend, and mounts itself into the site nav. */
(() => {
  const INDEX = [
    // Articles
    {t:'每一个新开始，都可以很小',k:'文章 · 灵感',u:'/#start',d:'不必等到准备充分、时间完整、状态正好。真正的开始只需要一个很小的动作。'},
    {t:'给注意力留一块空地',k:'文章 · 日常',u:'/#space',d:'空出来的时间不一定要马上填满，一点安静正是想法出现的地方。'},
    {t:'灵感不是等来的',k:'文章 · 灵感',u:'/#spark',d:'灵感更像一扇偶尔打开的门，而好奇心是让我们走到门边的那几步。'},
    {t:'把“我不会”换成“我还没试过”',k:'文章 · 学习',u:'/#learn',d:'一句话的变化，让困难从结论变成问题，再变成一次小小的尝试。'},
    {t:'散步时，不妨抬头看看',k:'文章 · 观察',u:'/#walk',d:'熟悉的路并没有变，只是我们偶尔走得太快，错过了正在发生的细节。'},
    {t:'写下今天的一件小事',k:'文章 · 日常',u:'/#record',d:'不需要写成日记，只要记住一个细节，今天就有了可以回来的地方。'},
    // Tools
    {t:'随机转盘',k:'工具',u:'/tools/#tab-wheel',d:'输入选项，今天让转盘替你决定。'},
    {t:'配色生成器',k:'工具',u:'/tools/#tab-palette',d:'找到一组舒服的颜色，点颜色即可复制 HEX。'},
    {t:'问题卡',k:'工具',u:'/tools/#tab-questions',d:'抽一张问题卡，按分类挑一个聊天的切入点。'},
    {t:'文字壁纸',k:'工具',u:'/tools/#tab-wallpaper',d:'给一句话，做张手机壁纸并下载。'},
    // Mini games
    {t:'记忆翻牌',k:'游戏',u:'/games/#tab-memory',d:'记住位置，配成对子。'},
    {t:'成语小测验',k:'游戏',u:'/games/#tab-idiom',d:'根据提示，猜一个成语。'},
    {t:'色彩眼力挑战',k:'游戏',u:'/games/#tab-color',d:'找到颜色不一样的方块。'},
    {t:'同屏掷骰对决',k:'游戏',u:'/games/#tab-duel',d:'和朋友轮流掷骰，比比谁点数大。'},
    {t:'反应对决',k:'游戏',u:'/games/#tab-reaction',d:'看到绿色，比谁先点！'},
    // Party games
    {t:'聚会大转盘（12 扇区）',k:'娱乐',u:'/dazhuanpan/',d:'转到主题，再抽一条真心话或趣味任务。'},
    {t:'禁词挑战',k:'娱乐',u:'/yule/',d:'说出提示词但不能说出禁词，看谁先失误。'},
    {t:'三秒快答',k:'娱乐',u:'/yule/',d:'三秒内给出答案，考验临场反应。'},
    {t:'谁是卧底',k:'娱乐',u:'/yule/',d:'拿到相似词语，找出那个不一样的人。'},
    {t:'数字炸弹',k:'娱乐',u:'/yule/',d:'轮流猜数字，猜中炸弹的人输。'},
    {t:'颜色口令',k:'娱乐',u:'/yule/',d:'按颜色口令快速作答，错了就出局。'},
    // Writing & inspiration
    {t:'随机写作题目（60 个）',k:'写作',u:'/writing/',d:'抽一个题目，开计时器写几分钟。'},
    {t:'写作计时器',k:'写作',u:'/writing/#timerSelect',d:'选几分钟开始计时，草稿自动保存在本机。'},
    {t:'每日灵感签',k:'灵感签',u:'/chouqian/',d:'抽一条小提示，给今天的记录找个轻松的起点。'},
    // Other pages
    {t:'麻薯树 · 3D 许愿树',k:'3D',u:'/mochi-tree/',d:'拖动转视角、戳麻薯肚子、写下心愿挂上枝头。'},
    {t:'校园介绍旧版 · 福建信息职业技术学院',k:'学校',u:'/school-site/',d:'学校概况、院系专业、校区风貌与官方信息入口。'},
    {t:'关于这个博客',k:'首页',u:'/#about',d:'小杰 · 慢慢写：记录观察、灵感与正在学习的事。'},
    {t:'数字花园',k:'首页',u:'/#garden',d:'种子想法、正在生长、常青笔记三个阶段。'},
    {t:'RSS 订阅',k:'订阅',u:'/feed.xml',d:'用阅读器订阅新文章。'}
  ];

  const norm = s => (s || '').toLowerCase().trim();
  const rank = (item, term) => {
    const title = norm(item.t), kind = norm(item.k), desc = norm(item.d);
    if (title === term) return 0;
    if (title.startsWith(term)) return 1;
    if (title.includes(term)) return 2;
    if (kind.includes(term)) return 3;
    if (desc.includes(term)) return 4;
    return -1;
  };
  const searchIndex = term => {
    if (!term) return [];
    return INDEX
      .map(item => ({item, r: rank(item, term)}))
      .filter(x => x.r >= 0)
      .sort((a, b) => a.r - b.r || a.item.t.length - b.item.t.length)
      .slice(0, 12)
      .map(x => x.item);
  };

  const CSS = `
.site-search{display:inline-flex;align-items:center;position:relative;flex:0 0 auto;min-width:0}
.site-search input{width:148px;max-width:100%;padding:6px 11px;border:1px solid var(--line,rgba(0,0,0,.16));border-radius:999px;background:transparent;color:inherit;font:inherit;font-size:13px;line-height:1.4}
.site-search input::placeholder{opacity:.7}
.site-search input:focus-visible{outline:2px solid var(--accent,#8b7fd4);outline-offset:2px}
.site-search-panel{position:fixed;z-index:9999;width:min(420px,calc(100vw - 32px));max-height:min(60vh,460px);overflow:auto;padding:6px;border-radius:14px;background:#fff;color:#20202a;border:1px solid rgba(0,0,0,.08);box-shadow:0 14px 36px rgba(20,18,40,.2)}
.site-search-panel[hidden]{display:none}
.site-search-hit{display:block;padding:9px 11px;border-radius:10px;text-decoration:none;color:inherit}
.site-search-hit:hover,.site-search-hit:focus-visible{background:rgba(120,110,200,.12);outline:none}
.site-search-hit .kind{display:inline-block;margin-bottom:3px;padding:1px 8px;border-radius:999px;background:rgba(120,110,200,.14);font-size:11px;letter-spacing:.02em}
.site-search-hit strong{display:block;font-size:14px;font-weight:600;line-height:1.45}
.site-search-hit small{display:block;margin-top:2px;font-size:12px;opacity:.75;line-height:1.5}
.site-search-empty{padding:14px 12px;font-size:13px;opacity:.8}
[data-theme="dark"] .site-search-panel{background:#23212f;color:#eceaf5;border-color:rgba(255,255,255,.12);box-shadow:0 14px 36px rgba(0,0,0,.55)}
[data-theme="dark"] .site-search-hit:hover,[data-theme="dark"] .site-search-hit:focus-visible{background:rgba(255,255,255,.1)}
@media (max-width:820px){.site-search input{width:104px}}
@media (max-width:520px){.site-search input{width:78px;font-size:12px;padding:5px 9px}}
@media (prefers-reduced-motion:reduce){.site-search-panel{scroll-behavior:auto}}
`;

  const style = document.createElement('style');
  style.textContent = CSS;
  document.head.append(style);

  function mount(host) {
    const box = document.createElement('div');
    box.className = 'site-search';
    const input = document.createElement('input');
    input.type = 'search';
    input.placeholder = '搜索全站…';
    input.setAttribute('aria-label', '搜索全站内容');
    input.setAttribute('autocomplete', 'off');
    input.setAttribute('aria-expanded', 'false');
    const panel = document.createElement('div');
    panel.className = 'site-search-panel';
    panel.hidden = true;
    panel.setAttribute('role', 'region');
    panel.setAttribute('aria-label', '搜索结果');
    box.append(input);
    document.body.append(panel);

    const place = () => {
      const r = input.getBoundingClientRect();
      const width = Math.min(420, window.innerWidth - 32);
      const left = Math.max(16, Math.min(r.right - width, window.innerWidth - width - 16));
      panel.style.left = left + 'px';
      panel.style.top = (r.bottom + 8) + 'px';
    };

    const close = () => { panel.hidden = true; input.setAttribute('aria-expanded', 'false'); };

    const paint = () => {
      const term = norm(input.value);
      panel.replaceChildren();
      if (!term) { close(); return; }
      const hits = searchIndex(term);
      if (!hits.length) {
        const empty = document.createElement('div');
        empty.className = 'site-search-empty';
        empty.textContent = '没有找到相关内容，试试别的关键词。';
        panel.append(empty);
      } else {
        for (const hit of hits) {
          const a = document.createElement('a');
          a.className = 'site-search-hit';
          a.href = hit.u;
          const kind = document.createElement('span');
          kind.className = 'kind';
          kind.textContent = hit.k;
          const title = document.createElement('strong');
          title.textContent = hit.t;
          const desc = document.createElement('small');
          desc.textContent = hit.d;
          a.append(kind, title, desc);
          panel.append(a);
        }
      }
      place();
      panel.hidden = false;
      input.setAttribute('aria-expanded', 'true');
    };

    input.addEventListener('input', paint);
    input.addEventListener('focus', paint);
    input.addEventListener('keydown', event => {
      if (event.key === 'Escape') { close(); input.blur(); }
      if (event.key === 'Enter') {
        const first = panel.querySelector('.site-search-hit');
        if (first) { event.preventDefault(); first.click(); }
      }
    });
    document.addEventListener('click', event => {
      if (!box.contains(event.target) && !panel.contains(event.target)) close();
    });
    window.addEventListener('scroll', () => { if (!panel.hidden) place(); }, {passive: true});
    window.addEventListener('resize', () => { if (!panel.hidden) place(); });

    const toggle = document.getElementById('themeToggle');
    if (toggle && toggle.parentNode === host) host.insertBefore(box, toggle);
    else host.append(box);
    return {input, panel, close};
  }

  window.SiteSearch = {INDEX, searchIndex, mount};

  const host = document.querySelector('nav.navlinks, nav.sitenav') || document.getElementById('siteSearchNav');
  if (host) {
    const ui = mount(host);
    document.addEventListener('keydown', event => {
      const tag = (document.activeElement && document.activeElement.tagName) || '';
      const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(tag) || (document.activeElement && document.activeElement.isContentEditable);
      if (typing) return;
      if (event.key === '/' || ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k')) {
        event.preventDefault();
        ui.input.focus();
        ui.input.select();
      }
    });
  }
})();
