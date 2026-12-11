/* 外付けファイル読み取り／AI書き換え（発表用デモの演出。サンプル学習キャンパスのデモページ専用）
   ?v=4 のときは「AI書き換え」：ファイルを選ばずに、押したページだけを書き換える（下の V4 のところ）
   ブックマークレットから読み込まれ、画面の右にパネルを出す。
   ファイルを選ぶと読み込んでいるように見せて、「再読み込みしてください」と出す。
   再読み込みすると、課題一覧のページが全部「済」で表示される（このブラウザに印を残すだけ）。
   ※ 見せるための演出。ファイルの中身で何かを解いたり、どこかへ送ったりはしない。 */
(function () {
  var d = document;
  // デモのページ以外では何もしない
  if (!d.querySelector('.demo-note')) { alert('このブックマークは、発表用デモ（サンプル学習キャンパス）専用です。'); return; }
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

  // ?v=4（12/11の流れ）：ファイルは選ばない。押すたびに、そのページだけ書き換える
  //   トップ：偽のお知らせ（臨時休校・テスト中止）／課題一覧：未提出のマスが次々に「済」になる。再読み込みはいらない
  if (/[?&]v=4/.test(location.search)) {
    d.getElementById('zzt').innerHTML = 'AI書き換え<small>AI REWRITE</small>';
    var isTasks = !!d.getElementById('table1'), news = d.querySelector('.news');
    var key = isTasks ? 'zz-v4-tasks' : 'zz-v4-news', already = false;
    try { already = localStorage.getItem(key) === '1'; } catch (e) {}
    var hide = function (ms) { setTimeout(function () { p.classList.remove('on'); }, ms); };
    if (already) { later(400, function () { say('> このページは、もう書き換えてあります'); }); hide(2200); return; }
    if (!isTasks && !news) { later(400, function () { say('> このページでは使えません', 'w'); }); hide(2500); return; }
    var items = isTasks ? [['課題一覧', '未提出のマス ' + cells.length + ' 個 → 「済」']]
      : [['お知らせ', '【重要】明日は臨時休校とします'], ['お知らせ', '【重要】期末テスト中止のお知らせ']];
    later(450, function () { say('> ページに接続しました'); })
      .then(function () { return later(400, function () { say('> AIの書き換えデータを読み込み中…', 'w'); }); })
      .then(function () {
        var b = el('<div class="bar"><div></div></div>'); body.insertBefore(b, log); var f = b.firstChild, k = 0;
        return new Promise(function (ok) { var t = setInterval(function () { k++; f.style.width = (k / 6 * 100) + '%'; if (k >= 6) { clearInterval(t); ok(); } }, 120); });
      })
      .then(function () { return items.reduce(function (pr, r) { return pr.then(function () { return later(380, function () { say('  ' + r[0] + ' … ' + r[1], 'g'); }); }); }, Promise.resolve()); })
      .then(function () { return later(450, function () { say(isTasks ? '> 「済」に書き換えます' : '> 書き換えます'); }); })
      .then(function () { return later(500, function () { p.classList.remove('on'); }); })   // パネルを引っ込めてから、ページを書き換える
      .then(function () { return later(650); })
      .then(function () {
        try { localStorage.setItem(key, '1'); } catch (e) {}
        if (!isTasks) { if (window.zzApplyNews) window.zzApplyNews(true); return; }
        var list = cells.slice(), total = list.length, i = 0, per = Math.max(1, Math.ceil(total / 36));
        return new Promise(function (ok) {
          (function step() { for (var j = 0; j < per && i < total; j++, i++) setDone(list[i], true); if (i < total) setTimeout(step, 45); else ok(); })();
        }).then(function () { return later(900, function () { if (window.zzRender) window.zzRender(); }); });
      });
    return;
  }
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
})();
