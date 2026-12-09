/* 09/12/2026 — aba 7 Raio X: o Raio X do Scout System (elencos das Séries A e B, destaques, estrelas, status, PDF)
   numa página própria (static/raiox/index.html, montada por ferramentas/raiox/montar_raiox.py), aberta aqui num quadro
   do tamanho da tela. Só carrega na primeira vez que a aba abre. Grava no Firestore do Santa Cruz (cenarios/~raiox…). */
(function () {
  function ligar() {
    const bt = document.querySelector('.aba[data-aba="raiox"]'), pg = document.getElementById('pgRaioX');
    if (!bt || !pg) return;
    const f = pg.querySelector('iframe.rx-quadro');
    const medir = () => { if (pg.classList.contains('oculta')) return;
      const top = f.getBoundingClientRect().top; f.style.height = Math.max(420, window.innerHeight - top - 6) + 'px'; };
    const sync = () => { const on = bt.classList.contains('on'); pg.classList.toggle('oculta', !on);
      if (on) { if (!f.src) f.src = f.dataset.src + '?v=' + Date.now().toString(36); requestAnimationFrame(medir); } };
    new MutationObserver(sync).observe(bt, { attributes: true, attributeFilter: ['class'] });
    window.addEventListener('resize', medir);
    sync();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', ligar); else ligar();
})();
