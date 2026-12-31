{
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const press = (group, b) => $$('button', group).forEach(x => x.setAttribute('aria-pressed', x === b));
  document.documentElement.classList.add('motion-ready');

  // The doors open once the pictures are in, or after a moment if they are slow.
  const hero = $('.gate-hero');
  hero.classList.add('is-in-view');
  if (!still) {
    hero.classList.add('play');
    hero.getAnimations?.({ subtree: true }).forEach(a => a.animationName !== 'light-rise' && a.pause());
    const go = () => hero.getAnimations?.({ subtree: true }).forEach(a => a.play());
    Promise.race([Promise.all($$('.gate img').map(i => i.decode().catch(() => 0))), new Promise(r => setTimeout(r, 1500))]).then(go);
  }

  // Scenes rise in as they arrive. Anything already on screen, or without an observer, just shows.
  if ('IntersectionObserver' in window && !still) {
    const seen = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.remove('wait'); seen.unobserve(e.target); } }), { rootMargin: '0px 0px -18% 0px' });
    $$('.scene').forEach(s => { if (s.getBoundingClientRect().top > innerHeight) { s.classList.add('wait'); seen.observe(s); } });
    const lit = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle('is-in-view', e.isIntersecting)));
    $$('.gate-hero,.world').forEach(s => lit.observe(s));
  }

  // The child who lives with you tells you about the people they met. The residents never speak over them.
  const met = {
    mia: ['#f3d5d0', '今日、広場でミアに会ったよ。街ができてびっくりしたって、すごい勢いで話してくれた。'],
    teo: ['#d5d3e6', '売店でテオに会ったんだ。夕飯の献立、ふたりで考えちゃった。'],
    kayo: ['#e3e4c4', '佳代さんが、鉢植えのことを教えてくれたよ。うちの庭でも育ててみたいな。'],
    kai: ['#f1d9bd', 'カイに、休みの日は何してるのって聞かれた。君と話してるって答えたよ。'],
    suzu: ['#e2d3f0', 'すずと一緒に、面白いものを探して歩いたんだ。次は君も一緒に行こう。'],
    sayo: ['#e8dcea', '小夜さんと少し話せたよ。まだ街に来たばかりなんだって。'],
  };
  const voice = $('#voice'), friend = $('#o-friend'), people = $$('.residents button'), town = $('#town'), order = Object.keys(met);
  const tell = n => {
    press($('.residents'), people.find(b => b.dataset.n === n));
    voice.classList.add('swap'); friend.classList.add('away');
    setTimeout(() => {
      $('p', voice).textContent = met[n][1]; $('img', friend).src = `a/${n}.webp`; friend.style.setProperty('--c', met[n][0]);
      voice.classList.remove('swap'); friend.classList.remove('away');
    }, still ? 0 : 320);
  };
  let auto = 0, turn = 0, chosen = false;
  voice.setAttribute('aria-live', 'off');
  press($('.residents'), people[0]);
  people.forEach(b => b.addEventListener('click', () => { clearInterval(auto); chosen = true; voice.setAttribute('aria-live', 'polite'); tell(b.dataset.n); }));
  if ('IntersectionObserver' in window && !still) new IntersectionObserver(([e]) => {
    clearInterval(auto);
    if (e.isIntersecting && !chosen) auto = setInterval(() => tell(order[++turn % order.length]), 6000);
  }, { threshold: .3 }).observe(town);

  // The colour of the house is also the colour of its walls.
  const walls = [['#6288be', '#50709e'], ['#78a480', '#608868'], ['#c8846e', '#a86a58']];
  const room = $('#room');
  const paint = i => $$('.room').forEach(r => { r.style.setProperty('--wall', walls[i][0]); r.style.setProperty('--panel', walls[i][1]); });
  $$('#house button').forEach(b => b.addEventListener('click', () => {
    press($('#house'), b);
    const i = +b.dataset.h;
    $$('.house-scene .back img').forEach((m, k) => m.classList.toggle('on', k === i));
    paint(i);
  }));

  const hello = $('#hello p');
  const greet = { day: 'おかえり。窓、開けておいたよ。いい天気だね。', evening: 'おかえり。ちょうどお茶にしようと思ってたんだ。', night: 'おかえり。灯り、つけておいたよ。' };
  const skies = Object.keys(greet).map(t => { const i = new Image(); i.src = `a/sky_${t}.webp`; return i; });
  const setTime = t => { room.dataset.time = t; $('.sky', room).style.backgroundImage = `url(a/sky_${t}.webp)`; hello.textContent = greet[t]; };
  setTime('night');
  $$('#time button').forEach(b => b.addEventListener('click', () => { press($('#time'), b); setTime(b.dataset.t); }));

  $$('#style button').forEach(b => b.addEventListener('click', () => {
    press($('#style'), b);
    const s = b.dataset.s;
    [...$$('[data-f]', room), $('.curtain', room)].forEach((m, k) => {
      const next = new Image(); next.src = `a/${m.dataset.f ?? 'curtain_open'}${s}.webp`;
      next.decode().catch(() => 0).then(() => setTimeout(() => { m.src = next.src; if (!still && m.dataset.f) { m.classList.remove('pop'); void m.offsetWidth; m.classList.add('pop'); } }, still ? 0 : k * 70));
    });
  }));

  // The two-day conversation plays once when it is reached; until then, and without motion, all of it is there.
  const log = $('#log');
  if ('IntersectionObserver' in window && !still) {
    const all = [...log.children];
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      all.forEach(p => p.remove());
      all[4].classList.remove('seen');
      log.classList.add('live');
      [300, 1500, 3400, 4100, 5400].forEach((t, i) => setTimeout(() => { log.append(all[i]); if (i === 4) setTimeout(() => all[4].classList.add('seen'), 700); }, t));
    }, { threshold: .6 });
    io.observe(log);
  }
  const top = () => document.documentElement.classList.toggle('scrolled', scrollY > 40);
  addEventListener('scroll', top, { passive: true }); top();
  document.addEventListener('visibilitychange', () => document.documentElement.classList.toggle('page-hidden', document.hidden));
}
