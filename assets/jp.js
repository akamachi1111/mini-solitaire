// 文の最後の数文字を改行させず、1〜2文字だけが次の行に落ちる（泣き別れ）のを防ぐ
(function () {
  var N = 5;
  var SEL = 'p, li, small, td, h2, h3, .doci span, .app .desc, .path p, .camp-n';
  function glue(nodes) {
    var need = N, i = nodes.length - 1, node = null, off = 0;
    for (; i >= 0; i--) {
      var t = nodes[i].nodeValue.replace(/\s+$/, '');
      if (t.length >= need) { node = nodes[i]; off = t.length - need; break; }
      need -= t.length;
    }
    if (!node) return;
    var last = nodes[nodes.length - 1];
    var r = document.createRange();
    r.setStart(node, off);
    r.setEnd(last, last.nodeValue.length);
    var span = document.createElement('span');
    span.className = 'nobr';
    span.style.whiteSpace = 'nowrap';
    span.appendChild(r.extractContents());
    span.querySelectorAll('wbr').forEach(function (x) { x.remove(); }); // <wbr> は nowrap の中でも改行してしまうので外す
    r.insertNode(span);
  }
  function run() {
    document.querySelectorAll(SEL).forEach(function (el) {
      if (el.querySelector(SEL) || el.closest('.nobr')) return;
      if (el.textContent.trim().length < N * 3) return; // 短い文はそのまま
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
