(() => {
  const S = window.SITE;
  const app = document.getElementById("app");
  const img = (k) => `assets/img/${k}.jpg`;
  const esc = (s = "") => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  document.getElementById("yr").textContent = new Date().getFullYear();

  const card = (w) => `
    <article class="card"><a href="#/work/${w.slug}">
      <div class="thumb"><img style="object-position:${w.pos||"50% 50%"}" src="${img(w.cover)}" alt="${esc(w.title)}" loading="lazy"></div>
      <h2>${esc(w.title)}<span class="yr">${w.year}</span></h2>
      <p>${esc(w.excerpt)}</p>
    </a></article>`;

  const grid = (list, label, intro) =>
    `<section>${label ? `<p class="page-label">${label}</p>` : ""}${
      intro ? `<div class="cat-intro">${intro.map((p) => `<p>${esc(p)}</p>`).join("")}</div>` : ""
    }<div class="grid">${list.map(card).join("")}</div></section>`;

  const mediaEl = (m, i) =>
    m.startsWith("video:")
      ? `<video class="${i ? "" : "on"}" src="assets/video/${m.slice(6)}" muted loop playsinline controls preload="metadata"></video>`
      : `<img class="${i ? "" : "on"}" src="${img(m)}" alt="" loading="${i ? "lazy" : "eager"}">`;

  // 作品紹介ビデオ：ローカル mp4 か、YouTube / Vimeo の URL
  function videoBlock(v, w) {
    let inner;
    const yt = v.src.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([\w-]+)/);
    const vm = v.src.match(/vimeo\.com\/(\d+)/);
    if (yt) inner = `<iframe src="https://www.youtube-nocookie.com/embed/${yt[1]}" allow="fullscreen; picture-in-picture" allowfullscreen loading="lazy"></iframe>`;
    else if (vm) inner = `<iframe src="https://player.vimeo.com/video/${vm[1]}?dnt=1" allow="fullscreen; picture-in-picture" allowfullscreen loading="lazy"></iframe>`;
    else inner = `<video src="assets/video/${v.src}" poster="${img(v.poster || w.cover)}" controls playsinline preload="none"></video>`;
    return `<figure class="vid" style="aspect-ratio:${v.ratio || "16 / 9"}">${inner}</figure>${v.caption ? `<p class="vid-cap">${esc(v.caption)}</p>` : ""}`;
  }

  function work(slug) {
    const i = S.works.findIndex((w) => w.slug === slug);
    if (i < 0) return home();
    const w = S.works[i];
    const prev = S.works[(i - 1 + S.works.length) % S.works.length];
    const next = S.works[(i + 1) % S.works.length];
    const rows = [
      ["Year", w.year],
      w.venue && ["Venue", esc(w.venue)],
      ["Category", S.categories[w.cat]],
      ["Tags", `<div class="tags">${w.tags.map((t) => `<span>${esc(t)}</span>`).join("")}</div>`],
    ].filter(Boolean);
    return `
    <article class="work">
      <div class="hero"><img style="object-position:${w.pos||"50% 50%"}" src="${img(w.cover)}" alt=""></div>
      <h1>${esc(w.title)}</h1>
      ${w.sub ? `<p class="sub">${esc(w.sub)}</p>` : ""}
      <dl class="meta">${rows.map(([a, b]) => `<dt>${a}</dt><dd>${b}</dd>`).join("")}</dl>
      <div class="body">${w.body.map((p) => `<p>${esc(p)}</p>`).join("")}
        ${w.link ? `<p><a href="${w.link}" target="_blank" rel="noopener">→ ${esc(w.link.replace(/^https?:\/\//, "").slice(0, 60))}…</a></p>` : ""}
        ${(w.links || []).length ? `<ul class="links">${w.links.map((l) => `<li><a href="${l.url}" target="_blank" rel="noopener">→ ${esc(l.label)}</a></li>`).join("")}</ul>` : ""}
      </div>
      ${w.credits ? `<p class="credits">${w.credits}</p>` : ""}
      ${(w.videos || []).map((v) => videoBlock(v, w)).join("")}
      ${(w.figures || []).map((f) => `<figure class="fig"><a href="${img(f.src)}" target="_blank" rel="noopener"><img src="${img(f.src)}" alt="${esc(f.cap || w.title)}" loading="lazy"></a>${f.cap ? `<figcaption class="vid-cap">${esc(f.cap)}</figcaption>` : ""}</figure>`).join("")}
      ${w.media.length ? `<div class="slider">
        <div class="slides">${w.media.map(mediaEl).join("")}</div>
        ${w.media.length > 1 ? `<button class="prev" aria-label="Previous">‹</button><button class="next" aria-label="Next">›</button>` : ""}
      </div>
      <div class="count"><span class="cur">1</span> / ${w.media.length}</div>` : ""}
      <nav class="pager">
        <a href="#/work/${prev.slug}">← ${esc(prev.title)}</a>
        <a class="n" href="#/work/${next.slug}">${esc(next.title)} →</a>
      </nav>
    </article>`;
  }

  function initSlider() {
    const box = app.querySelector(".slider");
    if (!box) return;
    const items = [...box.querySelectorAll(".slides > *")];
    const cur = app.querySelector(".count .cur");
    let n = 0;
    const go = (d) => {
      items[n].classList.remove("on");
      if (items[n].tagName === "VIDEO") items[n].pause();
      n = (n + d + items.length) % items.length;
      items[n].classList.add("on");
      if (items[n].tagName === "VIDEO") items[n].play();
      cur.textContent = n + 1;
    };
    box.querySelector(".prev")?.addEventListener("click", () => go(-1));
    box.querySelector(".next")?.addEventListener("click", () => go(1));
    if (items[0].tagName === "VIDEO") items[0].play();
    // swipe
    let x0 = null;
    box.addEventListener("touchstart", (e) => (x0 = e.touches[0].clientX), { passive: true });
    box.addEventListener("touchend", (e) => {
      if (x0 === null) return;
      const dx = e.changedTouches[0].clientX - x0;
      if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1);
      x0 = null;
    });
    document.onkeydown = (e) => { if (e.key === "ArrowLeft") go(-1); if (e.key === "ArrowRight") go(1); };
  }

  // 年代順（新しい順）。"2025–" のような継続中の作品は今年として扱う。同年は開始年の新しい順、その後は data.js の並び順
  const years = (w) => {
    const ys = (String(w.year).match(/\d{4}/g) || ["0"]).map(Number);
    const end = /[–-]\s*$/.test(w.year) ? new Date().getFullYear() : Math.max(...ys);
    return [end, Math.min(...ys)];
  };
  const byDate = (list) =>
    list.map((w, i) => [w, i]).sort(([a, i], [b, j]) => {
      const [ae, as] = years(a), [be, bs] = years(b);
      return be - ae || bs - as || i - j;
    }).map(([w]) => w);
  const home = () => grid(byDate(S.works));

  const about = () => `
    <section class="page">
      <div class="about">
        <img src="${img("portrait")}" alt="OUGA / Wang Ya">
        <div>
          <h1>OUGA</h1>
          <p class="name-jp">王 雅 / Wang Ya / オウ ガ</p>
          <p>植物の形態、人工生命、XR を横断し、アルゴリズムによって人間以外の存在の視点や時間を可視化する制作・研究を行う。中国美術学院で視覚伝達デザインを学んだ後、デジタルハリウッド、多摩美術大学大学院 情報デザイン学科を経て、現在は情報科学芸術大学院大学（IAMAS）研究生。</p>
          <p>Working across algorithmic botany, artificial life, digital fashion and XR, OUGA builds generative systems and immersive experiences that translate more-than-human structures — flowers, moss, fungi — into form, sound and space.</p>
        </div>
      </div>
      <h3>Education</h3>
      <ul class="list">${S.education.map(([y, t]) => `<li><span class="y">${y}</span><span>${esc(t)}</span></li>`).join("")}</ul>
      <h3>Experience</h3>
      <ul class="list">${S.experience.map(([y, t]) => `<li><span class="y">${y}</span><span>${esc(t)}</span></li>`).join("")}</ul>
      <h3>Skills</h3>
      <div class="tags">${S.skills.map((t) => `<span>${esc(t)}</span>`).join("")}</div>
      <h3>Keywords</h3>
      <div class="kw">${S.keywords.map(([j, e]) => `<div><span>${esc(j)}</span><small>${esc(e)}</small></div>`).join("")}</div>
      <h3>Exhibitions & Awards</h3>
      <p><a class="u" href="#/exhibitions">→ 展示・助成金・学会発表の一覧</a></p>
    </section>`;

  const exhibitions = () => `
    <section class="page">
      <p class="page-label">Exhibitions / Grants / Conferences</p>
      ${S.events.map((g) => `
        <div class="year"><b>${g.year}</b><ul>${g.items.map(([k, t]) => `<li><i>${k}</i><span>${esc(t)}</span></li>`).join("")}</ul></div>`).join("")}
    </section>`;

  const research = () => `
    <section class="page">
      <p class="page-label">Ph.D. Research Plan</p>
      <h1>植物構造のアルゴリズミック変換研究</h1>
      <p class="name-jp">花式図 3D システムと苔成長アルゴリズムを用いたデジタル生態系 XR/SR 表現</p>
      <div class="body">
        <p class="rq"><b>RQ1</b><br>植物学の共通言語である「花式」を入力言語とすることで、植物の構造を 3D 形態・音へどのように翻訳できるか。</p>
        <p class="rq"><b>RQ2</b><br>場所の環境データで育つ苔を、SR（代替現実）で日常の空間に重ねる体験が、人間中心の空間の見方をどう揺さぶるか。</p>
      </div>
      <div class="figs"><img src="${img("research")}" alt="Floral diagram system"><img src="${img("research-2")}" alt="Research axes"></div>
      <h3>Background — 修士研究からの展開</h3>
      <div class="body">
        <p>本研究は、多摩美術大学大学院 情報デザイン学科での修士研究「アルゴリズミックデザインにおけるボタニカルのメディア表現 ―ポスト・デジタル植物を探求するための制作―」（2023年度）の展開である。修士研究では L-system とプロシージャルモデリングによって植物の成長規則や帯化などの異変現象をデジタル化し、センサーやロボットアームを通じて現実の植物と連携させる作品を制作した。</p>
        <p>そこで見えた課題——L-system による形状シミュレーションの限界、環境情報との連携の必要性、植物の異変ルールのアルゴリズム化——を、博士研究では「花式」を入力言語とする翻訳システムと、環境データで育つ苔のアルゴリズムへと発展させる。</p>
        <p><a class="u" href="#/plants">→ Post Digital Plants（修士研究の作品）</a></p>
      </div>
      <h3>研究の独自性と意義</h3>
      <ul class="list">
        <li><span class="y">01</span><span>花式図の 3D システム：花式を、形態と音を同時に生成する「入力言語」として扱う翻訳システム。植物学の記述体系をリアルタイム XR 体験・音響表現へ展開する。</span></li>
        <li><span class="y">02</span><span>苔モデルによる More-than-human 視点：非中心的・分散的な苔の論理が、人間中心的なデジタル空間設計を根本から問い直す。</span></li>
        <li><span class="y">03</span><span>実践ベース研究（Practice-based Research）：理論と制作が相互に更新しあう研究方法論。</span></li>
      </ul>
      <h3>Keywords</h3>
      <div class="tags">${["Algorithmic Botany","3D Generative Systems","Site-specific XR / SR","Interaction Design","Digital Ecology","Moss Growth Algorithms","Immersive Experience","Floral Formula","More-than-human Perspectives","Practice-based Research"].map((t) => `<span>${t}</span>`).join("")}</div>
      <h3>Research Notes — 調査レポート</h3>
      <div class="notes">${(S.notes || []).map((n) => `
        <a class="note" href="${n.url}" target="_blank" rel="noopener">
          <img src="${img(n.cover)}" alt="" loading="lazy">
          <div><small>${esc(n.date)}</small><b>${esc(n.title)}</b><span class="note-sub">${esc(n.sub)}</span><p>${esc(n.excerpt)}</p></div>
        </a>`).join("")}</div>
      <h3>Related Work</h3>
      <p><a class="u" href="#/work/floral-formula-synthesizer">→ Floral Formula Synthesizer</a><br><a class="u" href="#/work/moss-device">→ 人をコケにする装置</a></p>
    </section>`;

  const mail = () => (S.email ? S.email.join("@") : "");
  const contact = () => `
    <section class="page">
      <p class="page-label">Contact</p>
      <p>展示・共同制作・お仕事のご相談はこちらから。<br>For exhibitions, collaborations and commissions, please get in touch.</p>
      <form class="cform" id="cform" novalidate>
        <label>お名前 / Name<input name="name" required autocomplete="name"></label>
        <label>メールアドレス / Email<input name="from" type="email" required autocomplete="email"></label>
        <label>件名 / Subject<input name="subject"></label>
        <label>メッセージ / Message<textarea name="msg" rows="7" required></textarea></label>
        <button type="submit">送信 / Send →</button>
        <p class="cform-note">送信するとお使いのメールアプリが開きます。<br>Sending opens your email app with the message filled in.</p>
      </form>
      <ul class="list">
        ${S.contact.map(([k, href, label]) => `<li><span class="y">${k}</span><a class="u" href="${href}" target="_blank" rel="noopener">${esc(label)}</a></li>`).join("")}
      </ul>
    </section>`;

  function initForm() {
    const f = document.getElementById("cform");
    if (!f) return;
    f.addEventListener("submit", (e) => {
      e.preventDefault();
      if (!f.reportValidity()) return;
      const d = Object.fromEntries(new FormData(f));
      const subject = d.subject || `[OUGA website] ${d.name}`;
      const body = `${d.msg}\n\n—\n${d.name}\n${d.from}`;
      location.href = `mailto:${mail()}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    });
  }

  function render() {
    const parts = location.hash.replace(/^#\/?/, "").split("/");
    const [r, a] = parts;
    let html;
    if (r === "work") html = work(a);
    else if (S.categories[r]) html = grid(S.works.filter((w) => w.cat === r), S.categories[r], (S.categoryIntro || {})[r]);
    else if (r === "about") html = about();
    else if (r === "exhibitions") html = exhibitions();
    else if (r === "research") html = research();
    else if (r === "contact") html = contact();
    else html = home();
    document.onkeydown = null;
    app.innerHTML = html;
    initSlider();
    initForm();
    const w = r === "work" && S.works.find((x) => x.slug === a);
    document.title = w ? `${w.title} – OUGA（王雅 / Wang Ya）` : "OUGA（王雅 / Wang Ya）｜Media Artist & Designer";
    document.querySelectorAll(".site-nav a").forEach((el) => {
      const key = el.getAttribute("href").slice(2);
      el.classList.toggle("on", key === r || (w && key === w.cat));
    });
    nav.classList.remove("open");
    window.scrollTo(0, 0);
  }

  const nav = document.querySelector(".site-nav");
  document.querySelector(".nav-toggle").addEventListener("click", (e) => {
    e.currentTarget.setAttribute("aria-expanded", nav.classList.toggle("open"));
  });
  addEventListener("hashchange", render);
  render();
})();
