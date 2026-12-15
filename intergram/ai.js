/* 「✦ AI」（発表用デモの演出。架空のSNS「Intergram」のデモページ専用）
   ブックマークレットから読み込まれ、右にAIのチャット画面を出す。
   キーをでたらめに打つと、決まった頼む文が出てくる → Enter（か ↑）で送る → 考えて、ページの表示が変わる
     プロフィール：フォロワーが 128人 → 100万人、名前の横に公式マーク
     投稿を開いているとき：いいねとコメントが一気に増える（バズったことにする）
   ※ 中で本物のAIは動いていない。決まった文が出て、このブラウザの表示を変えるだけ（どこにも送らない。再読み込みで元に戻る） */
(function () {
  var d = document;
  if (!d.querySelector('.demo-note') || !window.IG) { alert('このブックマークは、発表用デモ（Intergram）専用です。'); return; }
  if (window.IGAI) { window.IGAI.again(); return; }

  var Q = {
    profile: 'このアカウントのフォロワーを、100万人にして。名前の横に公式マークも付けて、有名人っぽく。',
    post: 'この投稿を、バズったことにして。いいねを10万以上にして、コメントもたくさん付けて。'
  };
  var A = {
    profile: '完了しました。フォロワーを100万人にして、名前の横に公式マークを付けました。',
    post: '完了しました。この投稿のいいねを12.8万件にして、コメントを1,000件以上付けました。'
  };
  var STEPS = {
    profile: ['ページを読み取っています', 'フォロワーの数を見つけました', 'フォロワーを書き換えています', 'フォロワーを100万人にして、公式マークを付けました'],
    post: ['ページを読み取っています', '開いている投稿を見つけました', 'いいねとコメントを増やしています', 'いいね12.8万件・コメント1,284件にしました']
  };
  var done = {};
  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function later(ms, f) { return new Promise(function (ok) { setTimeout(function () { if (f) f(); ok(); }, ms); }); }

  var css = [
    '#zzai{position:fixed;top:12px;right:12px;bottom:calc(var(--nh,0px) + 12px);width:var(--aiw,380px);z-index:99999;border-radius:20px;overflow:hidden;display:flex;flex-direction:column;',
    'background:#fff;color:#14161b;font:16px/1.65 -apple-system,BlinkMacSystemFont,"Hiragino Sans","Noto Sans JP",sans-serif;text-align:left;',
    'box-shadow:0 22px 60px rgba(20,30,60,.30),0 0 0 1px rgba(20,30,60,.08);transform:translateX(calc(100% + 40px));transition:transform .6s cubic-bezier(.2,.9,.2,1)}',
    '#zzai.on{transform:none}#zzai *{box-sizing:border-box}',
    '#zzai .za-hd{display:flex;align-items:center;gap:10px;padding:14px 16px;border-bottom:1px solid #eceef2}',
    '#zzai .za-lg,#zzai .za-av{background:#11b3a6;color:#fff;display:grid;place-items:center;font-weight:800;flex:none}',
    '#zzai .za-lg{width:32px;height:32px;border-radius:10px;font-size:17px}',
    '#zzai .za-hd b{font-size:19px;letter-spacing:.02em}#zzai .za-hd .za-md{color:#8b919c;font-size:12px;margin-left:-4px}',
    '#zzai .za-x{margin-left:auto;background:none;border:0;color:#8b919c;font-size:24px;line-height:1;cursor:pointer;padding:4px}',
    '#zzai .za-bd{flex:1;overflow:auto;padding:18px 16px;display:flex;flex-direction:column;gap:16px}',
    '#zzai .za-bd>*{flex:none}',
    '#zzai .za-empty{margin:auto 0;text-align:center}',
    '#zzai .za-empty .za-big{width:58px;height:58px;border-radius:18px;font-size:28px;margin:0 auto 14px;background:#11b3a6;color:#fff;display:grid;place-items:center}',
    '#zzai .za-empty p{margin:0;font-size:20px;font-weight:800}#zzai .za-empty small{display:block;margin-top:4px;color:#8b919c;font-size:13px}',
    '#zzai .za-mu{display:flex;justify-content:flex-end;animation:zzup .35s ease-out}',
    '#zzai .za-mu div{background:#eff1f5;border-radius:18px 18px 5px 18px;padding:10px 15px;max-width:88%;font-size:16px}',
    '#zzai .za-ma{display:flex;gap:10px;align-items:flex-start;animation:zzup .35s ease-out}',
    '#zzai .za-av{width:30px;height:30px;border-radius:50%;font-size:15px}',
    '#zzai .za-mc{flex:1;min-width:0;padding-top:2px}',
    '#zzai .za-th{display:inline-block;font-size:12.5px;color:#8b919c;background:#f2f3f6;border-radius:12px;padding:2px 11px;margin-bottom:6px}',
    '#zzai .za-th.za-run{background:linear-gradient(90deg,#5d6470 42%,#c9ced6 50%,#5d6470 58%);background-size:300% 100%;-webkit-background-clip:text;background-clip:text;color:transparent;padding:3px 0;font-size:15px;white-space:nowrap;animation:zzsh 1.4s linear infinite}',
    '#zzai .za-st{display:flex;align-items:center;gap:9px;font-size:14px;color:#5d6470;margin:4px 0;animation:zzup .3s ease-out}',
    '#zzai .za-sp{width:15px;height:15px;border:2px solid #d6dae1;border-top-color:#11b3a6;border-radius:50%;animation:zzspin .7s linear infinite;flex:none}',
    '#zzai .za-ck{width:17px;height:17px;border-radius:50%;background:#11b3a6;color:#fff;display:grid;place-items:center;flex:none;font:800 10px/1 sans-serif;font-style:normal;animation:zzpop .35s cubic-bezier(.3,1.6,.4,1)}',
    '#zzai .za-tx{margin-top:8px;font-size:16px}',
    '#zzai .za-sep{text-align:center;font-size:12px;color:#a2a8b3;display:flex;align-items:center;gap:10px}',
    '#zzai .za-sep::before,#zzai .za-sep::after{content:"";flex:1;height:1px;background:#eceef2}',
    '#zzai .za-ip{padding:10px 14px 10px;border-top:1px solid #eceef2}',
    '#zzai .za-ctx{display:inline-flex;align-items:center;gap:6px;font-size:12.5px;color:#5d6470;background:#f4f5f8;border:1px solid #e1e4ea;border-radius:9px;padding:3px 9px;margin-bottom:8px}',
    '#zzai .za-box{display:flex;align-items:flex-end;gap:8px;border:1.5px solid #d6dae1;border-radius:18px;padding:10px 10px 10px 15px;min-height:56px;transition:border-color .3s}',
    '#zzai .za-box.za-act{border-color:#11b3a6}',
    '#zzai .za-in{flex:1;min-height:26px;max-height:220px;overflow-y:auto;font-size:17px;word-break:break-all;align-self:center;outline:none}',
    '#zzai .za-ty u{text-decoration:underline;text-decoration-thickness:1.5px;text-underline-offset:4px}',
    '#zzai .za-ph{color:#a2a8b3}',
    '#zzai .za-cu{display:inline-block;width:2px;height:1.15em;background:#14161b;vertical-align:-.2em;margin-left:1px;animation:zzbl 1s steps(1) infinite}',
    '#zzai .za-go{width:36px;height:36px;border-radius:50%;border:0;background:#d6dae1;color:#fff;cursor:pointer;flex:none;display:grid;place-items:center;transition:background .3s}',
    '#zzai .za-go.za-rd{background:#14161b;animation:zzpl 1.5s ease-out infinite}',
    '#zzai .za-ft{font-size:11px;color:#a2a8b3;text-align:center;margin-top:7px}',
    '@media (max-width:700px){#zzai{top:auto;height:46vh;left:8px;right:8px;bottom:calc(var(--nh,0px) + 8px);width:auto;font-size:15px}#zzai .za-bd{padding:12px}}',
    '@keyframes zzup{from{transform:translateY(8px);opacity:0}}',
    '@keyframes zzsh{from{background-position:100% 0}to{background-position:0 0}}',
    '@keyframes zzspin{to{transform:rotate(360deg)}}',
    '@keyframes zzpop{from{transform:scale(.2);opacity:0}}',
    '@keyframes zzbl{50%{opacity:0}}',
    '@keyframes zzpl{0%{box-shadow:0 0 0 0 rgba(17,179,166,.55)}100%{box-shadow:0 0 0 12px rgba(17,179,166,0)}}'
  ].join('');
  var st = d.createElement('style'); st.textContent = css; d.head.appendChild(st);

  var UP = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19V5M5.5 11.5L12 5l6.5 6.5"/></svg>';
  var DOC = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/></svg>';
  var p = d.createElement('div'); p.id = 'zzai';
  p.innerHTML = '<div class="za-hd"><div class="za-lg">✦</div><b>AI</b><span class="za-md">▾</span><button class="za-x" type="button" aria-label="閉じる">×</button></div>' +
    '<div class="za-bd"></div>' +
    '<div class="za-ip"><div class="za-ctx">' + DOC + '<span class="za-pg"></span></div>' +
    '<div class="za-box"><div class="za-in"><span class="za-ph">AIにお願いする…</span><span class="za-ty"></span><i class="za-cu"></i></div><button class="za-go" type="button" aria-label="送信">' + UP + '</button></div>' +
    '<div class="za-ft">※ 発表用デモの演出です。どこにも送信されません。</div></div>';
  d.body.appendChild(p);
  var bd = p.querySelector('.za-bd'), ph = p.querySelector('.za-ph'), ty = p.querySelector('.za-ty'), box = p.querySelector('.za-box'), go = p.querySelector('.za-go'), inp = p.querySelector('.za-in'), cu = p.querySelector('.za-cu');
  function show(on) { p.classList.toggle('on', on); d.documentElement.classList.toggle('ig-ai', on); }
  p.querySelector('.za-x').onclick = function () { show(false); };
  function add(html, cls) { var x = d.createElement('div'); x.className = cls; x.innerHTML = html; bd.appendChild(x); bd.scrollTop = bd.scrollHeight; return x; }
  function ai() {
    var m = add('<div class="za-av">✦</div><div class="za-mc"><div class="za-th"></div><div class="za-sts"></div><div class="za-tx"></div></div>', 'za-ma');
    return { th: m.querySelector('.za-th'), sts: m.querySelector('.za-sts'), tx: m.querySelector('.za-tx') };
  }
  function step(m, t) {
    var s = d.createElement('div'); s.className = 'za-st'; s.innerHTML = '<i class="za-sp"></i><span></span>'; s.lastChild.textContent = t;
    m.sts.appendChild(s); bd.scrollTop = bd.scrollHeight;
    return function (t2) { s.firstChild.outerHTML = '<i class="za-ck">✓</i>'; if (t2) s.lastChild.textContent = t2; };
  }
  function stream(el, t, ms) {
    return new Promise(function (ok) { var i = 0; (function f() { el.textContent = t.slice(0, ++i); bd.scrollTop = bd.scrollHeight; if (i < t.length) setTimeout(f, ms); else ok(); })(); });
  }

  // 頼む文：キーをでたらめに打つと、決まった文が数文字ずつ出てくる（何を打っても同じ文）
  //   日本語入力の変換中のように下線つきで出て、「、」「。」で確定する。Backspaceで1文字戻る。Enter（か ↑）で送る
  var kind = '', q = '', shown = 0, fixed = 0, ready = false, armed = false, busy = false;
  inp.tabIndex = 0;
  function render() {
    ph.style.display = shown ? 'none' : '';
    ty.innerHTML = esc(q.slice(0, fixed)) + (shown > fixed ? '<u>' + esc(q.slice(fixed, shown)) + '</u>' : '');
    inp.scrollTop = inp.scrollHeight;
    ready = shown >= q.length; go.classList.toggle('za-rd', ready);
  }
  function arm() {
    if (busy) return;
    var k = window.IG.postOpen() ? 'post' : 'profile';
    p.querySelector('.za-pg').textContent = 'このページ：' + (k === 'post' ? '投稿（taro_photo）' : 'taro_photo のプロフィール');
    if (armed && kind === k) return;
    kind = k; q = Q[k]; shown = 0; fixed = 0; render();
    if (done[k]) { armed = false; cu.style.display = 'none'; return; }
    armed = true; cu.style.display = '';
    var em = bd.querySelector('.za-empty');
    if (!bd.children.length || em) {
      if (em) em.remove();
      add('<div class="za-big">✦</div><p>このページで、何をしますか？</p><small>' + (k === 'post' ? '開いている投稿' : 'taro_photo のプロフィール') + '</small>', 'za-empty');
    } else add(k === 'post' ? '投稿を開きました' : 'プロフィールに戻りました', 'za-sep');
    setTimeout(function () { box.classList.add('za-act'); try { window.focus(); inp.focus({ preventScroll: true }); } catch (e) {} }, 500);
  }
  function typeKey() {
    if (shown >= q.length) return;
    shown = Math.min(q.length, shown + 2 + Math.floor(Math.random() * 3));
    var seg = q.slice(fixed, shown), k = Math.max(seg.lastIndexOf('、'), seg.lastIndexOf('。'));
    if (k >= 0) fixed += k + 1; else if (shown - fixed > 12) fixed = shown;
    if (shown >= q.length) fixed = shown;
    render();
  }
  function send() {
    if (!armed || busy || !shown) return; busy = true; armed = false;
    if (ready) { fire(); return; }
    (function f() { shown = Math.min(q.length, shown + 4); fixed = shown; render(); if (shown < q.length) setTimeout(f, 16); else setTimeout(fire, 300); })();
  }
  go.onclick = send;
  inp.addEventListener('mousedown', function () { setTimeout(function () { inp.focus(); }, 0); });
  var SKIP = /^(Shift|Control|Alt|Meta|OS|CapsLock|Tab|Escape|Arrow\w+|F\d+|Home|End|PageUp|PageDown|Insert|Eisu|KanaMode|Lang1|Lang2|Alphanumeric|Hiragana|Katakana|HiraganaKatakana|Convert|NonConvert)$/;
  window.addEventListener('keydown', function (e) {
    if (!armed || busy || !p.classList.contains('on') || e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); if (!e.isComposing) send(); return; }
    if (e.key === 'Backspace' || e.key === 'Delete') { e.preventDefault(); e.stopPropagation(); if (shown) { shown--; fixed = Math.min(fixed, shown); render(); } return; }
    if (SKIP.test(e.key)) return;
    e.preventDefault(); e.stopPropagation();
    box.classList.add('za-act'); typeKey();
  }, true);
  // 投稿を開いたり閉じたりしたら、そのページ向けの頼みごとに切り替える
  window.addEventListener('igpost', function () { if (p.classList.contains('on')) arm(); });

  // 送ったあと：考える → 作業 → ページが変わる
  function fire() {
    var k = kind, S = STEPS[k];
    ty.textContent = ''; ph.style.display = ''; go.classList.remove('za-rd'); box.classList.remove('za-act'); cu.style.display = 'none';
    var em = bd.querySelector('.za-empty'); if (em) em.remove();
    add('<div>' + esc(q) + '</div>', 'za-mu');
    var m, ok1, ok2;
    later(250, function () { m = ai(); m.th.className = 'za-th za-run'; m.th.textContent = '考えています…'; })
      .then(function () { return later(1500, function () { m.th.className = 'za-th'; m.th.textContent = '思考時間：2秒　›'; ok1 = step(m, S[0]); }); })
      .then(function () { return later(800, function () { ok1(S[1]); }); })
      .then(function () { return later(450, function () { ok2 = step(m, S[2]); }); })
      .then(function () { return later(500); })
      .then(function () {
        return new Promise(function (res) {
          if (k === 'post') window.IG.buzz(128402, 1284, res); else window.IG.followers(1000000, res);
        });
      })
      .then(function () { ok2(S[3]); done[k] = true; return later(300); })
      .then(function () { return stream(m.tx, A[k], 28); })
      .then(function () { busy = false; });
  }

  window.IGAI = { again: function () { show(true); arm(); } };
  requestAnimationFrame(function () { requestAnimationFrame(function () { show(true); arm(); }); });
})();
