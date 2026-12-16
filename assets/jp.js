// 文の最後の数文字を改行させず、1〜2文字だけが次の行に落ちる（泣き別れ）のを防ぐ
(function () {
  var N = 5;
  var SEL = 'p, li, small, td, h2, h3, .doci span, .app .desc, .path p, .camp-n';
  function len(n) { return n.nodeValue.replace(/\s+$/, '').length; }
  function glue(nodes) {
    // まず最後の文節（<wbr> で区切られた最後のかたまり）をまとめる。短ければ1つ前の文節も足す
    var k = nodes.length - 1, total = len(nodes[k]);
    while (total < 4 && k > 0) { k--; total += len(nodes[k]); }
    var node = nodes[k], off = 0;
    if (total > 10 || total < 2) {
      // 文節の区切りがない文は、最後の N 文字をまとめる
      var need = N, i = nodes.length - 1; node = null;
      for (; i >= 0; i--) {
        var t = len(nodes[i]);
        if (t >= need) { node = nodes[i]; off = t - need; break; }
        need -= t;
      }
      if (!node) return;
    }
    // 英語の単語の途中から始めない（単語の頭まで戻す）
    while (off > 0 && /[A-Za-z0-9]/.test(node.nodeValue[off]) && /[A-Za-z0-9]/.test(node.nodeValue[off - 1])) off--;
    var last = nodes[nodes.length - 1];
    var r = document.createRange();
    r.setStart(node, off);
    r.setEnd(last, last.nodeValue.length);
    var span = document.createElement('span');
    span.className = 'nobr';
    span.style.whiteSpace = 'nowrap';
    span.style.display = 'inline-block';
    span.appendChild(r.extractContents());
    span.querySelectorAll('wbr').forEach(function (x) { x.remove(); }); // <wbr> は nowrap の中でも改行してしまうので外す
    r.insertNode(span);
  }
  function run() {
    document.querySelectorAll(SEL).forEach(function (el) {
      if (el.querySelector(SEL) || el.closest('.nobr')) return;
      if (el.textContent.trim().length < N * 3) return; // 短い文はそのまま
      if (getComputedStyle(el).wordBreak === 'keep-all') return; // 文節で折り返す所（見出しなど）はそのまま
      if (!/[\u3040-\u30ff\u3400-\u9fff]/.test(el.textContent)) return; // 日本語のない文（英語）はそのまま
      var segs = [[]];
      var w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);
      var n;
      while ((n = w.nextNode())) {
        if (n.nodeType === 1) {
          if (n.tagName === 'BR') segs.push([]);
          else if (/^(A|B|STRONG|S)$/.test(n.tagName) && n !== el) segs.push([]); // 強調やリンクの中までは崩さない
        } else if (n.nodeValue.trim()) {
          var p = n.parentNode, inner = false;
          while (p && p !== el) { if (/^(A|B|STRONG|S)$/.test(p.tagName)) inner = true; p = p.parentNode; }
          if (!inner) segs[segs.length - 1].push(n);
        }
      }
      segs.forEach(function (s) { if (s.length) glue(s); });
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run); else run();
})();
