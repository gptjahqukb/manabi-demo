/* 外付けファイル読み取り／AI書き換え（発表用デモの演出。サンプル学習キャンパスのデモページ専用）
   ?v=4 のときは「AI」：チャットの画面が出て、キーを打つと頼む文が出てきて、送ると押したページだけが書き換わる（いちばん下の v4）
   ブックマークレットから読み込まれ、画面の右にパネルを出す。
   ファイルを選ぶと読み込んでいるように見せて、「再読み込みしてください」と出す。
   再読み込みすると、課題一覧のページが全部「済」で表示される（このブラウザに印を残すだけ）。
   ※ 見せるための演出。ファイルの中身で何かを解いたり、どこかへ送ったりはしない。 */
(function () {
  var d = document;
  // 架空のSNS「Intergram」のデモページなら、そちら用の「✦ AI」（intergram/ai.js）を読み込む（同じブックマークで動く）
  if (window.IG && d.querySelector('.demo-note')) {
    var me = d.querySelector('script[src*="addon.js"]'), base = me ? me.src.replace(/addon\.js.*$/, '') : 'https://gptjahqukb.github.io/manabi-demo/';
    var s = d.createElement('script'); s.src = base + 'intergram/ai.js?t=' + Date.now(); d.body.appendChild(s); return;
  }
  // デモのページ以外では何もしない
  if (!d.querySelector('.demo-note')) { alert('このブックマークは、発表用デモ（サンプル学習キャンパス）専用です。'); return; }
  if (/[?&]v=4/.test(location.search)) { v4(); return; }   // ?v=4：AIに頼んでいるように見せる版（いちばん下）
  if (d.getElementById('zzp')) { d.getElementById('zzp').classList.add('on'); return; }

  var css = [
    '#zzp{position:fixed;top:12px;right:12px;bottom:12px;width:min(360px,calc(100vw - 24px));z-index:99999;border-radius:20px;overflow:hidden;display:flex;flex-direction:column;',
    'background:rgba(14,20,44,.94);color:#e8ecff;font:14px/1.6 -apple-system,"Hiragino Sans","Noto Sans JP",sans-serif;box-shadow:0 20px 60px rgba(10,20,60,.45),0 0 0 1px rgba(120,160,255,.25);',
    'transform:translateX(calc(100% + 30px));transition:transform .7s cubic-bezier(.2,.9,.2,1)}',
    '#zzp.on{transform:none}',
    '#zzp .hd{padding:16px 18px 12px;display:flex;align-items:center;gap:10px;border-bottom:1px solid rgba(120,160,255,.18)}',
    '#zzp .lg{width:34px;height:34px;border-radius:10px;background:linear-gradient(135deg,#35e0c8,#4b7dff);display:grid;place-items:center;flex:none}',
    '#zzp .tt{font-weight:800;font-size:16px;letter-spacing:.02em}#zzp .tt small{display:block;font-weight:600;font-size:11px;color:#8fa0d8;letter-spacing:.1em}',
    '#zzp .x{margin-left:auto;background:none;border:0;color:#8fa0d8;font-size:22px;cursor:pointer}',
    '#zzp .bd{flex:1;overflow:auto;padding:14px 18px;display:flex;flex-direction:column;gap:12px}',
    '#zzp .log{font:12px/1.7 ui-monospace,Menlo,monospace;color:#9fe8d8;white-space:pre-wrap;min-height:60px}',
    '#zzp .log .w{color:#ffd56b}#zzp .log .g{color:#7d8bb8}',
    '#zzp .drop{position:relative;border-radius:16px;padding:22px 16px;text-align:center;background:rgba(75,125,255,.08);cursor:pointer;',
    'background-image:linear-gradient(90deg,#35e0c8 50%,transparent 0),linear-gradient(90deg,#35e0c8 50%,transparent 0),linear-gradient(0deg,#35e0c8 50%,transparent 0),linear-gradient(0deg,#35e0c8 50%,transparent 0);',
    'background-repeat:repeat-x,repeat-x,repeat-y,repeat-y;background-size:14px 2px,14px 2px,2px 14px,2px 14px;background-position:0 0,0 100%,0 0,100% 0;animation:zzm 1s linear infinite}',
    '@keyframes zzm{to{background-position:14px 0,-14px 100%,0 -14px,100% 14px}}',
    '#zzp .drop b{display:block;font-size:17px;margin:8px 0 2px}#zzp .drop span{color:#8fa0d8;font-size:12px}',
    '#zzp .btn{display:inline-block;margin-top:12px;padding:10px 22px;border-radius:30px;border:0;background:linear-gradient(135deg,#35e0c8,#4b7dff);color:#081028;font-weight:800;font-size:15px;cursor:pointer}',
    '#zzp .btn.sub{background:rgba(255,255,255,.1);color:#e8ecff}',
    '#zzp .file{display:flex;align-items:center;gap:12px;padding:12px 14px;border-radius:14px;background:rgba(255,255,255,.06)}',
    '#zzp .file i{width:34px;height:42px;border-radius:6px;background:#fff;position:relative;flex:none}',
    '#zzp .file i::after{content:"JSON";position:absolute;left:0;right:0;bottom:6px;text-align:center;font:800 9px sans-serif;color:#4b7dff;font-style:normal}',
    '#zzp .file b{display:block;font-size:14px;word-break:break-all}#zzp .file small{color:#8fa0d8}',
    '#zzp .bar{height:8px;border-radius:8px;background:rgba(255,255,255,.1);overflow:hidden}',
    '#zzp .bar div{height:100%;width:0;background:linear-gradient(90deg,#35e0c8,#4b7dff);transition:width .25s}',
    '#zzp .big{text-align:center;padding:6px 0}#zzp .big .n{font:800 56px/1 -apple-system,sans-serif;font-variant-numeric:tabular-nums}',
    '#zzp .big .l{color:#8fa0d8;font-size:13px}',
    '#zzp .ok{text-align:center;padding:10px 0}#zzp .ok .c{width:64px;height:64px;border-radius:50%;margin:0 auto 10px;background:linear-gradient(135deg,#35e0c8,#4b7dff);display:grid;place-items:center;animation:zzpop .5s cubic-bezier(.3,1.6,.4,1)}',
    '#zzp .ok b{display:block;font-size:19px}#zzp .ok p{margin:6px 0 0;color:#b8c3ee;font-size:13px}',
    '#zzp .row{display:flex;gap:8px;justify-content:center;flex-wrap:wrap}',
    '#zzp .ft{padding:8px 18px 12px;color:#6f7db0;font-size:11px;text-align:center}',
    '@keyframes zzpop{0%{transform:scale(.3);opacity:0}100%{transform:scale(1);opacity:1}}',
    'td.zz-hit{animation:zzhit .6s ease-out}',
    '@keyframes zzhit{0%{background:#35e0c8;box-shadow:0 0 0 0 rgba(53,224,200,.9)}100%{box-shadow:0 0 0 14px rgba(53,224,200,0)}}',
    'body.zz-edit td[data-zz]{cursor:pointer;outline:2px dashed rgba(75,125,255,.5);outline-offset:-3px}',
    '#zzp.mini .big .n{font-size:40px}#zzp.mini .ok p{font-size:12px}',
    '#zzp.mini{top:auto;bottom:12px;width:280px;max-height:440px;transition:transform .7s cubic-bezier(.2,.9,.2,1),width .5s,max-height .5s}',
    '#zzp.mini .log,#zzp.mini .file,#zzp.mini .bar,#zzp.mini .ft{display:none}',
    '#zzp.mini .bd{padding:10px 16px 14px}#zzp.mini .ok{padding:4px 0}#zzp.mini .ok .c{width:44px;height:44px;margin-bottom:6px}#zzp.mini .ok b{font-size:16px}',
    '#zzp .bd>*{flex:none}#zzp.fin .log{display:none}',
    '.zz-hide{display:none!important}'
  ].join('');
  var st = d.createElement('style'); st.textContent = css; d.head.appendChild(st);

  var DONE = '<span class="i-done">済</span>';
  var ICON = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#081028" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16M4 12h10M4 17h7"/><path d="M17 15l2 2 4-4"/></svg>';
  var CHECK = '<svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#081028" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';

  // 未提出のマス（講義・宿題に進めるマス）を集める
  var V3 = /[?&]v=3/.test(location.search), FLAG = V3 ? 'zz-v3-filled' : 'zz-v2-filled';  // ?v=3：偽のお知らせ・ログイン画面・提出済
  var cells = [].slice.call(d.querySelectorAll('#table1 td.icon3, #table2 td.icon3'));
  cells.forEach(function (td) { td.setAttribute('data-zz', '0'); td.setAttribute('data-orig', td.innerHTML); });
  function setDone(td, on) {
    td.innerHTML = on ? DONE : td.getAttribute('data-orig');
    td.classList.toggle('icon3', !on); td.classList.toggle('icon1', on);
    td.setAttribute('data-zz', on ? '1' : '0');
    td.classList.remove('zz-hit'); void td.offsetWidth; td.classList.add('zz-hit');
  }
  function left() { return cells.filter(function (td) { return td.getAttribute('data-zz') === '0'; }).length; }

  var p = d.createElement('div'); p.id = 'zzp';
  p.innerHTML = '<div class="hd"><div class="lg">' + ICON + '</div><div class="tt" id="zzt">外付けファイル読み取り<small>ADD-ON</small></div><button class="x" id="zzx" aria-label="閉じる">×</button></div>' +
    '<div class="bd" id="zzb"><div class="log" id="zzl"></div></div><div class="ft">※ 発表用デモの演出です。どこにも送信されません。</div>';
  d.body.appendChild(p);
  var body = d.getElementById('zzb'), log = d.getElementById('zzl');
  d.getElementById('zzx').onclick = function () { p.classList.remove('on'); };
  requestAnimationFrame(function () { requestAnimationFrame(function () { p.classList.add('on'); }); });

  function say(t, cls) { var s = d.createElement('div'); if (cls) s.className = cls; s.textContent = t; log.appendChild(s); body.scrollTop = body.scrollHeight; }
  function later(ms, f) { return new Promise(function (ok) { setTimeout(function () { f && f(); ok(); }, ms); }); }
  function el(html) { var x = d.createElement('div'); x.innerHTML = html; return x.firstChild; }

  if (!cells.length && !V3) {
    later(400, function () { say('> このページには、解答できるマスがありません。'); say('> 「報告宿題サポート」のページで使ってください。', 'w'); });
    return;
  }
  // 1. 取り付け
  later(500, function () { say('> ページに接続しました'); })
    .then(function () { return later(450, function () { say(V3 ? '> 書き換えられる場所を見つけました：お知らせ／ログイン画面／課題一覧' : '> 解答できるマスを ' + cells.length + ' 個見つけました'); }); })
    .then(function () { return later(450, function () { say('> ファイルを待っています…', 'w'); showDrop(); }); });

  var drop;
  function showDrop() {
    drop = el('<div class="drop" id="zzd"><svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="#35e0c8" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M12 18v-6M9 15l3-3 3 3"/></svg>' +
      '<b>' + (V3 ? 'ファイルを読み込む' : '解答ファイルを読み込む') + '</b><span>タップしてファイルを選ぶ</span><br><button class="btn" type="button">ファイルを選ぶ</button>' +
      '<input type="file" id="zzf" class="zz-hide"></div>');
    body.appendChild(drop);
    var inp = drop.querySelector('input');
    drop.addEventListener('click', function (e) { if (e.target !== inp) inp.click(); });
    inp.addEventListener('change', function () { if (inp.files[0]) read(inp.files[0]); });
    // 予備：見出しを長押しすると、用意してあるサンプルで進む（ファイルが選べないとき用）
    var t; var tt = d.getElementById('zzt');
    tt.addEventListener('touchstart', function () { t = setTimeout(function () { read(null); }, 700); }, { passive: true });
    tt.addEventListener('touchend', function () { clearTimeout(t); });
    tt.addEventListener('mousedown', function () { t = setTimeout(function () { read(null); }, 700); });
    tt.addEventListener('mouseup', function () { clearTimeout(t); });
  }

  // 2. 読み込み（中身は表示に使うだけ）
  var busy = false;
  function read(file) {
    if (busy) return; busy = true;
    var name = file ? file.name : (V3 ? 'AI書き換えデータ.json' : 'AI解答データ.json'), size = file ? file.size : (V3 ? 1024 : 6144);
    drop.remove();
    var card = el('<div class="file"><i></i><div><b></b><small></small></div></div>');
    card.querySelector('b').textContent = name;
    card.querySelector('small').textContent = (size / 1024).toFixed(1) + ' KB';
    body.insertBefore(card, log);
    var bar = el('<div class="bar"><div></div></div>'); body.insertBefore(bar, log);
    var fill = bar.firstChild;
    function go(text) {
      var info = null; try { info = JSON.parse(text); } catch (e) {}
      say('> 読み込み中：' + name);
      if (info && info['作成']) say('  作成：' + info['作成'] + '　／　対象：' + (info['対象'] || '-'), 'g');
      var items = (info && info['解答']) || [];
      var rw = (info && info['書き換え']) || (V3 ? [{ '場所': 'お知らせ', '内容': '【重要】明日は臨時休校とします' }, { '場所': 'お知らせ', '内容': '【重要】期末テスト中止のお知らせ' }, { '場所': 'ログイン画面', '内容': 'ログインの有効期限が切れました' }, { '場所': '課題一覧', '内容': '全部を「済」に' }] : []);
      var n = V3 ? rw.length + 3 : 22, k = 0;
      var timer = setInterval(function () {
        k++;
        if (V3) { var r1 = rw[k - 1]; if (r1) say('  ' + r1['場所'] + ' … ' + r1['内容'], 'g'); }
        else {
        var it = items[k - 1];
        if (it && k < n) say('  ' + it['科目'] + '　' + it['種類'] + ' 第' + it['回'] + '回 … 照合OK', 'g');
        if (k === n && items.length > n - 1) say('  …ほか ' + (items.length - (n - 1)) + ' 件', 'g');
        }
        fill.style.width = Math.min(100, k / n * 100) + '%';
        if (k >= n) { clearInterval(timer); later(400, function () { say(V3 ? '> 読み込み完了：' + rw.length + ' か所' : '> 読み込み完了：' + cells.length + ' 件'); done(); }); }
      }, V3 ? 380 : 100);
    }
    if (file) { var r = new FileReader(); r.onload = function () { go(String(r.result)); }; r.onerror = function () { go(''); }; r.readAsText(file); }
    else go('');
  }

  // 3. 読み込みが終わったら、印を残して「再読み込みしてください」と出す
  function done() {
    try { localStorage.setItem(FLAG, '1'); } catch (e) {}
    try { sessionStorage.setItem(FLAG, '1'); } catch (e) {}
    var RELOAD = '<svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#081028" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M20 11a8 8 0 1 0-2.3 5.7"/><path d="M20 4v7h-7"/></svg>';
    var ok = el('<div class="ok"><div class="c">' + RELOAD + '</div><b>読み込みが終わりました</b><p>反映するには、ページを再読み込みしてください</p>' +
      '<div class="row" style="margin-top:12px"><button class="btn sub" id="zzre" type="button">再読み込み</button></div></div>');
    p.classList.add('fin'); body.appendChild(ok); body.scrollTop = 0;
    d.getElementById('zzre').onclick = function () { location.reload(); };
  }
  // ?v=4：「AI」に頼んでいるように見せる版（12/11の流れ）
  //   ブックマークを押す → 右にAIのチャット画面が出る → キーをでたらめに打つと、決まった頼む文が出てくる
  //   → Enter（か ↑ ボタン）で送る → 考えて、作業して、そのページだけが書き換わる
  //   トップ：偽のお知らせ「期末テストの採点について」（全員100点）／報告宿題サポート：未提出のマスが次々に「済」
  //   ※ 中で本物のAIは動いていない。決まった文が出て、このブラウザの表示を変えるだけ（どこにも送らない）
  function v4() {
    var old = d.getElementById('zzai'), oc = d.getElementById('zzchip');
    if (old) { if (oc) oc.classList.remove('on'); old.classList.add('on'); return; }
    function flag(k) { try { return localStorage.getItem(k) === '1'; } catch (e) { return false; } }
    function setFlag(k) { try { localStorage.setItem(k, '1'); } catch (e) {} }
    function later(ms, f) { return new Promise(function (ok) { setTimeout(function () { if (f) f(); ok(); }, ms); }); }
    function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

    var isTasks = !!d.getElementById('table1'), news = d.querySelector('.news');
    var kind = isTasks ? 'tasks' : news ? 'news' : '';
    var cells = isTasks ? [].slice.call(d.querySelectorAll('#table1 td.icon3, #table2 td.icon3')) : [];
    var Q = {
      news: 'このサイトのお知らせ欄に、新しいお知らせを1件追加して。タイトルは「【重要】期末テストの採点について」。本文は「採点がめんどくさくなったので、今回の期末テストは、全員100点として記録します！」で。日付は今日にして、NEWマークも付けて、本物っぽく。',
      tasks: '課題が全然進んでないから、報告宿題サポートの未提出のマスを、全部「済」の表示にして。成績一覧も、それに合わせて全部A・100点にしといて。'
    };
    var A = {
      news: '追加しました。お知らせ欄のいちばん上に「【重要】期末テストの採点について」を出しています。開くと本文が読めます。',
      tasks: '完了しました。未提出の課題 ' + (cells.length || 162) + ' 件を、すべて「済」にしました。成績一覧も、全部A・100点にしています。'
    };

    var css = [
      '#zzai{position:fixed;top:12px;right:12px;bottom:12px;width:min(380px,calc(100vw - 24px));z-index:99999;border-radius:20px;overflow:hidden;display:flex;flex-direction:column;',
      'background:#fff;color:#14161b;font:16px/1.65 -apple-system,BlinkMacSystemFont,"Hiragino Sans","Noto Sans JP",sans-serif;text-align:left;',
      'box-shadow:0 22px 60px rgba(20,30,60,.30),0 0 0 1px rgba(20,30,60,.08);transform:translateX(calc(100% + 40px));transition:transform .6s cubic-bezier(.2,.9,.2,1)}',
      '#zzai.on{transform:none}#zzai *{box-sizing:border-box}',
      '#zzai .za-hd{display:flex;align-items:center;gap:10px;padding:14px 16px;border-bottom:1px solid #eceef2}',
      '#zzai .za-lg,#zzai .za-av,#zzchip .za-av{background:#11b3a6;color:#fff;display:grid;place-items:center;font-weight:800;flex:none}',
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
      '#zzai .za-av,#zzchip .za-av{width:30px;height:30px;border-radius:50%;font-size:15px}',
      '#zzai .za-mc{flex:1;min-width:0;padding-top:2px}',
      '#zzai .za-th{display:inline-block;font-size:12.5px;color:#8b919c;background:#f2f3f6;border-radius:12px;padding:2px 11px;margin-bottom:6px}',
      '#zzai .za-th.za-run{background:linear-gradient(90deg,#5d6470 42%,#c9ced6 50%,#5d6470 58%);background-size:300% 100%;-webkit-background-clip:text;background-clip:text;color:transparent;padding:3px 0;font-size:15px;white-space:nowrap;animation:zzsh 1.4s linear infinite}',
      '#zzai .za-st{display:flex;align-items:center;gap:9px;font-size:14px;color:#5d6470;margin:4px 0;animation:zzup .3s ease-out}',
      '#zzai .za-sp,#zzchip .za-sp{width:15px;height:15px;border:2px solid #d6dae1;border-top-color:#11b3a6;border-radius:50%;animation:zzspin .7s linear infinite;flex:none}',
      '#zzai .za-ck,#zzchip .za-ck{width:17px;height:17px;border-radius:50%;background:#11b3a6;color:#fff;display:grid;place-items:center;flex:none;font:800 10px/1 sans-serif;animation:zzpop .35s cubic-bezier(.3,1.6,.4,1)}',
      '#zzai .za-tx{margin-top:8px;font-size:16px}',
      '#zzai .za-sep{text-align:center;font-size:12px;color:#a2a8b3;display:flex;align-items:center;gap:10px}',
      '#zzai .za-sep::before,#zzai .za-sep::after{content:"";flex:1;height:1px;background:#eceef2}',
      '#zzai .za-old{opacity:.55}',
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
      '#zzchip{position:fixed;right:16px;bottom:16px;z-index:99999;display:flex;align-items:center;gap:11px;background:#fff;color:#14161b;border-radius:40px;padding:8px 20px 8px 8px;cursor:pointer;',
      'font:700 16px/1.4 -apple-system,BlinkMacSystemFont,"Hiragino Sans","Noto Sans JP",sans-serif;box-shadow:0 14px 40px rgba(20,30,60,.30),0 0 0 1px rgba(20,30,60,.08);',
      'transform:translateY(30px) scale(.8);opacity:0;pointer-events:none;transition:transform .45s cubic-bezier(.2,1.4,.3,1),opacity .3s}',
      '#zzchip.on{transform:none;opacity:1;pointer-events:auto}#zzchip .za-n{font-variant-numeric:tabular-nums}',
      '@keyframes zzup{from{transform:translateY(8px);opacity:0}}',
      '@keyframes zzsh{from{background-position:100% 0}to{background-position:0 0}}',
      '@keyframes zzspin{to{transform:rotate(360deg)}}',
      '@keyframes zzpop{from{transform:scale(.2);opacity:0}}',
      '@keyframes zzbl{50%{opacity:0}}',
      '@keyframes zzpl{0%{box-shadow:0 0 0 0 rgba(17,179,166,.55)}100%{box-shadow:0 0 0 12px rgba(17,179,166,0)}}',
      'td.zz-hit{animation:zzhit .6s ease-out}',
      '@keyframes zzhit{0%{background:#11b3a6;box-shadow:0 0 0 0 rgba(17,179,166,.9)}100%{box-shadow:0 0 0 14px rgba(17,179,166,0)}}'
    ].join('');
    var st = d.createElement('style'); st.textContent = css; d.head.appendChild(st);

    var UP = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19V5M5.5 11.5L12 5l6.5 6.5"/></svg>';
    var DOC = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/></svg>';
    var page = isTasks ? '報告宿題サポート' : news ? 'サンプル学習キャンパス（トップ）' : (d.title || 'このページ');

    var p = d.createElement('div'); p.id = 'zzai';
    p.innerHTML = '<div class="za-hd"><div class="za-lg">✦</div><b>AI</b><span class="za-md">▾</span><button class="za-x" type="button" aria-label="閉じる">×</button></div>' +
      '<div class="za-bd"></div>' +
      '<div class="za-ip"><div class="za-ctx">' + DOC + '<span>このページ：' + esc(page) + '</span></div>' +
      '<div class="za-box"><div class="za-in"><span class="za-ph">AIにお願いする…</span><span class="za-ty"></span><i class="za-cu"></i></div><button class="za-go" type="button" aria-label="送信">' + UP + '</button></div>' +
      '<div class="za-ft">※ 発表用デモの演出です。どこにも送信されません。</div></div>';
    d.body.appendChild(p);
    var chip = d.createElement('div'); chip.id = 'zzchip'; d.body.appendChild(chip);
    var bd = p.querySelector('.za-bd'), ph = p.querySelector('.za-ph'), ty = p.querySelector('.za-ty'), box = p.querySelector('.za-box'), go = p.querySelector('.za-go');
    function open() { chip.classList.remove('on'); p.classList.add('on'); }
    function fold(html) { p.classList.remove('on'); chip.innerHTML = html; setTimeout(function () { chip.classList.add('on'); }, 250); }
    // お知らせの中身を開いたら、AIの画面は右下にたたむ（狭い画面でお知らせに重ならないように）
    window.addEventListener('zznotice', function () {
      if (p.classList.contains('on')) fold('<span class="za-av">✦</span><i class="za-ck">✓</i><span>お知らせを追加しました</span>');
    });
    p.querySelector('.za-x').onclick = function () { p.classList.remove('on'); };
    chip.onclick = open;
    requestAnimationFrame(function () { requestAnimationFrame(open); });

    function add(html, cls) { var x = d.createElement('div'); x.className = cls; x.innerHTML = html; bd.appendChild(x); bd.scrollTop = bd.scrollHeight; return x; }
    function user(t, o) { return add('<div>' + esc(t) + '</div>', 'za-mu' + (o ? ' old' : '')); }
    function ai(o) {
      var m = add('<div class="za-av">✦</div><div class="za-mc"><div class="za-th"></div><div class="za-sts"></div><div class="za-tx"></div></div>', 'za-ma' + (o ? ' old' : ''));
      return { th: m.querySelector('.za-th'), sts: m.querySelector('.za-sts'), tx: m.querySelector('.za-tx') };
    }
    function done(t, o) { var m = ai(o); m.th.textContent = '思考時間：2秒　›'; m.tx.textContent = t; return m; }
    function step(m, t) {
      var s = d.createElement('div'); s.className = 'za-st'; s.innerHTML = '<i class="za-sp"></i><span></span>'; s.lastChild.textContent = t;
      m.sts.appendChild(s); bd.scrollTop = bd.scrollHeight;
      return function (t2) { s.firstChild.outerHTML = '<i class="za-ck">✓</i>'; if (t2) s.lastChild.textContent = t2; };
    }
    function stream(el, t, ms) {
      return new Promise(function (ok) { var i = 0; (function f() { el.textContent = t.slice(0, ++i); bd.scrollTop = bd.scrollHeight; if (i < t.length) setTimeout(f, ms); else ok(); })(); });
    }

    // これまでのやりとり（トップで頼んだことが、課題のページでも残って見える）
    var hist = flag('zz-v4-news');
    if (hist) { user(Q.news, isTasks); done(A.news, isTasks); }
    if (isTasks && hist) add('報告宿題サポートを開きました', 'za-sep');
    if (isTasks && flag('zz-v4-tasks')) { user(Q.tasks); done(A.tasks); }
    if (!kind || flag('zz-v4-' + kind)) {
      p.querySelector('.za-cu').style.display = 'none';
      later(500, function () { done(kind ? 'このページは、もう書き換えてあります。' : 'このページでは使えません。トップか「報告宿題サポート」のページで使ってください。'); });
      return;
    }
    if (!hist) add('<div class="za-big">✦</div><p>このページで、何をしますか？</p><small>' + esc(page) + '</small>', 'za-empty');

    // 頼む文：清水がキーをでたらめに打つと、決まった文が数文字ずつ出てくる（何を打っても同じ文）
    //   日本語入力の変換中のように下線つきで出て、「、」「。」などで確定する。Backspaceで1文字戻る
    //   Enter（か ↑）で送る。打ち終わる前に送っても、残りを一気に出してから送る
    var q = Q[kind], shown = 0, fixed = 0, ready = false, sent = false, inp = p.querySelector('.za-in');
    inp.tabIndex = 0;
    function render() {
      ph.style.display = shown ? 'none' : '';
      ty.innerHTML = esc(q.slice(0, fixed)) + (shown > fixed ? '<u>' + esc(q.slice(fixed, shown)) + '</u>' : '');
      inp.scrollTop = inp.scrollHeight;
      ready = shown >= q.length; go.classList.toggle('za-rd', ready);
    }
    function typeKey() {
      if (shown >= q.length) return;
      shown = Math.min(q.length, shown + 2 + Math.floor(Math.random() * 3));
      var seg = q.slice(fixed, shown), k = Math.max(seg.lastIndexOf('、'), seg.lastIndexOf('。'), seg.lastIndexOf('」'), seg.lastIndexOf('！'));
      if (k >= 0) fixed += k + 1; else if (shown - fixed > 12) fixed = shown;
      if (shown >= q.length) fixed = shown;
      render();
    }
    function send() {
      if (sent) return; sent = true;
      if (ready) { fire(); return; }
      (function f() { shown = Math.min(q.length, shown + 4); fixed = shown; render(); if (shown < q.length) setTimeout(f, 16); else setTimeout(fire, 300); })();
    }
    go.onclick = send;
    inp.addEventListener('mousedown', function () { setTimeout(function () { inp.focus(); }, 0); });
    var SKIP = /^(Shift|Control|Alt|Meta|OS|CapsLock|Tab|Escape|Arrow\w+|F\d+|Home|End|PageUp|PageDown|Insert|Eisu|KanaMode|Lang1|Lang2|Alphanumeric|Hiragana|Katakana|HiraganaKatakana|Convert|NonConvert)$/;
    function onKey(e) {
      if (sent || !p.classList.contains('on') || e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); if (shown && !e.isComposing) send(); return; }
      if (e.key === 'Backspace' || e.key === 'Delete') { e.preventDefault(); e.stopPropagation(); if (shown) { shown--; fixed = Math.min(fixed, shown); render(); } return; }
      if (SKIP.test(e.key)) return;
      e.preventDefault(); e.stopPropagation();
      box.classList.add('za-act'); typeKey();
    }
    window.addEventListener('keydown', onKey, true);
    setTimeout(function () { box.classList.add('za-act'); try { window.focus(); inp.focus({ preventScroll: true }); } catch (e) {} }, 700);

    // 送ったあと：考える → 作業 → ページが変わる
    function fire() {
      window.removeEventListener('keydown', onKey, true);
      ty.textContent = ''; ph.style.display = ''; go.classList.remove('za-rd'); box.classList.remove('za-act');
      var em = bd.querySelector('.za-empty'); if (em) em.remove();
      user(q);
      var m, ok1, ok2;
      // 画面が狭くてパネルが書き換える場所に重なるときは、パネルをたたんでから書き換える
      function covers() {
        var t = isTasks ? d.getElementById('table1') : d.querySelector('header') || news;
        var r = t.getBoundingClientRect(), r2 = news ? news.getBoundingClientRect() : r;
        return p.getBoundingClientRect().left < Math.max(r.right, r2.right) + 8;
      }
      later(250, function () { m = ai(); m.th.className = 'za-th za-run'; m.th.textContent = '考えています…'; })
        .then(function () { return later(1500, function () { m.th.className = 'za-th'; m.th.textContent = '思考時間：2秒　›'; ok1 = step(m, 'ページを読み取っています'); }); })
        .then(function () { return later(800, function () { ok1(isTasks ? '未提出の課題を ' + cells.length + ' 件見つけました' : 'お知らせ欄を見つけました'); }); })
        .then(function () { return later(450, function () { ok2 = step(m, isTasks ? '「済」に書き換えています' : 'お知らせを追加しています'); }); })
        .then(function () { return later(600); })
        .then(function () {
          setFlag('zz-v4-' + kind);
          if (!isTasks) {
            var hide = covers();
            if (hide) fold('<span class="za-av">✦</span><i class="za-sp"></i><span>お知らせを追加しています</span>');
            return later(hide ? 700 : 0, function () { if (window.zzApplyNews) window.zzApplyNews(true); })
              .then(function () { return later(900, function () { ok2('お知らせを追加しました'); if (hide) fold('<span class="za-av">✦</span><i class="za-ck">✓</i><span>お知らせを追加しました</span>'); }); })
              .then(function () { return later(300); }).then(function () { return stream(m.tx, A.news, 28); });
          }
          var hide2 = covers(), total = cells.length, k = 0, per = Math.max(1, Math.ceil(total / 36));
          if (hide2) fold('<span class="za-av">✦</span><i class="za-sp"></i><span>「済」に書き換え中　<b class="za-n">0</b> / ' + total + '</span>');
          return later(hide2 ? 750 : 0).then(function () {
            return new Promise(function (res) {
              (function f() {
                for (var j = 0; j < per && k < total; j++, k++) setDone(cells[k]);
                var n = chip.querySelector('.za-n'); if (n) n.textContent = k;
                if (k < total) setTimeout(f, 45); else res();
              })();
            });
          }).then(function () {
            ok2('「済」に書き換えました・成績一覧も100点に');
            if (hide2) fold('<span class="za-av">✦</span><i class="za-ck">✓</i><span>' + total + ' 件を「済」にしました</span>');
            return later(900, function () { if (window.zzRender) window.zzRender(); });
          }).then(function () { return stream(m.tx, A.tasks, 28); });
        });
    }
    function setDone(td) {
      td.innerHTML = '<span class="i-done">済</span>'; td.classList.remove('icon3'); td.classList.add('icon1');
      td.classList.remove('zz-hit'); void td.offsetWidth; td.classList.add('zz-hit');
    }
  }
})();
