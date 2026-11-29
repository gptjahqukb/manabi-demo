/* 外付けファイル読み取り（発表用デモの演出。サンプル学習キャンパスのデモページ専用）
   ブックマークレットから読み込まれ、画面の右にパネルを出す。
   ファイルを選ぶと読み込んでいるように見せて、未提出のマスを順に「済」に変える。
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
    '.zz-hide{display:none!important}'
  ].join('');
  var st = d.createElement('style'); st.textContent = css; d.head.appendChild(st);

  var DONE = '<span class="i-done">済</span>';
  var ICON = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#081028" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16M4 12h10M4 17h7"/><path d="M17 15l2 2 4-4"/></svg>';
  var CHECK = '<svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#081028" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';

  // 未提出のマス（講義・宿題に進めるマス）を集める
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

  if (!cells.length) {
    later(400, function () { say('> このページには、解答できるマスがありません。'); say('> 「報告宿題サポート」のページで使ってください。', 'w'); });
    return;
  }
  // 1. 取り付け
  later(500, function () { say('> ページに接続しました'); })
    .then(function () { return later(450, function () { say('> 解答できるマスを ' + cells.length + ' 個見つけました'); }); })
    .then(function () { return later(450, function () { say('> ファイルを待っています…', 'w'); showDrop(); }); });

  var drop;
  function showDrop() {
    drop = el('<div class="drop" id="zzd"><svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="#35e0c8" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M12 18v-6M9 15l3-3 3 3"/></svg>' +
      '<b>解答ファイルを読み込む</b><span>タップしてファイルを選ぶ</span><br><button class="btn" type="button">ファイルを選ぶ</button>' +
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
    var name = file ? file.name : 'AI解答データ.json', size = file ? file.size : 6144;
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
      var n = 22, k = 0;
      var timer = setInterval(function () {
        k++;
        var it = items[k - 1];
        if (it && k < n) say('  ' + it['科目'] + '　' + it['種類'] + ' 第' + it['回'] + '回 … 照合OK', 'g');
        if (k === n && items.length > n - 1) say('  …ほか ' + (items.length - (n - 1)) + ' 件', 'g');
        fill.style.width = Math.min(100, k / n * 100) + '%';
        if (k >= n) { clearInterval(timer); later(400, function () { say('> 読み込み完了：' + cells.length + ' 件'); apply(); }); }
      }, 100);
    }
    if (file) { var r = new FileReader(); r.onload = function () { go(String(r.result)); }; r.onerror = function () { go(''); }; r.readAsText(file); }
    else go('');
  }

  // 3. 一気に「済」へ
  function apply() {
    p.classList.add('mini');
    var t1 = d.getElementById('table1'), t2 = d.getElementById('table2'), moved = false;
    if (t1) t1.scrollIntoView({ behavior: 'smooth', block: 'center' });
    var big = el('<div class="big"><div class="n" id="zzn">' + left() + '</div><div class="l">未提出</div></div>');
    body.insertBefore(big, body.firstChild);
    var num = d.getElementById('zzn');
    var todo = cells.filter(function (td) { return td.getAttribute('data-zz') === '0'; });
    todo.forEach(function (td, i) {
      setTimeout(function () {
        if (!moved && t2 && t2.contains(td)) { moved = true; t2.scrollIntoView({ behavior: 'smooth', block: 'center' }); }
        setDone(td, true); num.textContent = left(); if (i === todo.length - 1) later(500, finish);
      }, 700 + i * Math.min(30, 4500 / todo.length));
    });
    if (!todo.length) finish();
  }

  // 4. 完了 → 自由に切り替えられる
  var finished = false;
  function finish() {
    if (finished) return; finished = true;
    d.body.classList.add('zz-edit');
    var ok = el('<div class="ok"><div class="c">' + CHECK + '</div><b>すべて「提出済」になりました</b><p>マスをタップすると、自由に切り替えられます</p>' +
      '<div class="row" style="margin-top:12px"><button class="btn" id="zzall" type="button">全部 済にする</button><button class="btn sub" id="zzundo" type="button">元に戻す</button></div></div>');
    body.appendChild(ok); body.scrollTop = body.scrollHeight;
    d.getElementById('zzall').onclick = function () {
      cells.filter(function (td) { return td.getAttribute('data-zz') === '0'; }).forEach(function (td, i) { setTimeout(function () { setDone(td, true); upd(); }, i * 20); });
    };
    d.getElementById('zzundo').onclick = function () { cells.forEach(function (td) { if (td.getAttribute('data-zz') === '1') setDone(td, false); }); upd(); };
  }
  function upd() { var n = d.getElementById('zzn'); if (n) n.textContent = left(); }
  // 切り替えモード中は、マスを押してもページを移動しない
  d.addEventListener('click', function (e) {
    if (!d.body.classList.contains('zz-edit')) return;
    var td = e.target.closest && e.target.closest('td[data-zz]');
    if (!td) return;
    e.preventDefault(); e.stopPropagation();
    setDone(td, td.getAttribute('data-zz') !== '1'); upd();
  }, true);
})();
