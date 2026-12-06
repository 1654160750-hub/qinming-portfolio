(() => {
  "use strict";
  const data = window.SITE_CONTENT;
  if (!data) throw new Error("SITE_CONTENT is missing. Check content.js.");

  const $ = (selector, root = document) => root.querySelector(selector);
  const make = (tag, className, text) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  };
  const setText = (selector, value) => {
    const node = $(selector);
    if (node) node.textContent = value || "";
  };
  const usableUrl = value => Boolean(value && value !== "#");

  document.title = data.meta.title;
  const descriptionMeta = $('meta[name="description"]');
  if (descriptionMeta) descriptionMeta.content = data.meta.description;

  setText("#brandName", data.person.name);
  setText("#brandLabel", data.person.archiveLabel);
  setText("#personLocation", data.person.location);
  setText("#personName", data.person.name);
  setText("#personRole", data.person.role);
  setText("#personIntro", data.person.intro);
  setText("#footerName", data.person.name);

  // 首屏照片：两张翻页展示
  const photos = data.person.photos && data.person.photos.length
    ? data.person.photos
    : [{ src: data.person.portrait, alt: data.person.portraitAlt, fit: "cover" }];
  const portraitPages = $("#portraitPages");
  const pageEls = photos.map((photo, index) => {
    const page = make("figure", "pf-page");
    const img = document.createElement("img");
    img.src = photo.src;
    img.alt = photo.alt;
    img.width = 900;
    img.height = 1200;
    img.loading = index ? "lazy" : "eager";
    img.decoding = "async";
    page.append(img);
    page.addEventListener("click", () => {
      setPhoto(index === photoIndex ? (index + 1) % photos.length : index);
    });
    portraitPages.append(page);
    return page;
  });
  const photoCount = $("#portraitCount");
  const photoPrev = $("#portraitPrev");
  const photoNext = $("#portraitNext");
  let photoIndex = 0;
  function setPhoto(index) {
    photoIndex = (index + photos.length) % photos.length;
    pageEls.forEach((page, i) => page.classList.toggle("is-active", i === photoIndex));
    photoCount.textContent = `${String(photoIndex + 1).padStart(2, "0")} / ${String(photos.length).padStart(2, "0")}`;
  }
  photoPrev.addEventListener("click", () => setPhoto(photoIndex - 1));
  photoNext.addEventListener("click", () => setPhoto(photoIndex + 1));
  if (photos.length < 2) {
    photoPrev.hidden = true;
    photoNext.hidden = true;
    photoCount.hidden = true;
  }
  setPhoto(0);

  const chipRow = $("#personChips");
  data.person.chips.forEach(item => chipRow.append(make("span", "chip", item)));

  const heroStats = $("#heroStats");
  data.stats.forEach(item => {
    const card = make("div", "hero-stat");
    card.append(make("strong", "", item.value), make("span", "", item.label));
    heroStats.append(card);
  });

  const ACTION_ICONS = {
    down: '<path d="M12 5v14M6.5 13.5 12 19l5.5-5.5"/>',
    arrow: '<path d="M6.5 17.5 17.5 6.5M8.5 6.5h9v9"/>'
  };
  const heroActions = $("#heroActions");
  data.actions.forEach(item => {
    const link = make("a", `button-link${item.primary ? " primary" : ""}${item.icon ? ` icon-${item.icon}` : ""}`);
    link.href = item.href;
    link.append(make("span", "btn-label", item.label));
    if (item.icon) {
      const badge = make("span", "btn-icon");
      badge.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true">${ACTION_ICONS[item.icon] || ACTION_ICONS.arrow}</svg>`;
      link.append(badge);
    }
    heroActions.append(link);
  });

  // 01 简历：基本信息 + 教育背景 + 工作经历
  const basics = $("#resumeBasics");
  data.resume.basics.forEach(item => {
    const cell = make("div", "basic-cell");
    cell.append(make("dt", "", item.label), make("dd", "", item.value));
    basics.append(cell);
  });

  const edu = data.resume.education;
  const eduCard = $("#resumeEdu");
  eduCard.append(
    make("p", "edu-period", edu.period),
    make("h3", "", edu.school),
    make("p", "edu-major", edu.major),
    make("p", "edu-detail", edu.detail),
    make("p", "edu-courses", edu.courses)
  );

  const jobs = $("#resumeJobs");
  data.resume.jobs.forEach(job => {
    const row = make("article", "job");
    const body = make("div");
    body.append(make("h3", "", job.organization), make("p", "job-role", job.role));
    const points = make("ul", "job-points");
    job.points.forEach(point => points.append(make("li", "", point)));
    body.append(points);
    row.append(make("p", "job-period", job.period), body);
    jobs.append(row);
  });

  // 02 个人技能
  const skillGrid = $("#skillGrid");
  data.skills.forEach(item => {
    const card = make("article", "about-card");
    card.append(
      make("p", "about-index", item.index),
      make("h3", "", item.title),
      make("p", "about-subtitle", item.subtitle),
      make("p", "", item.description)
    );
    skillGrid.append(card);
  });

  // 03 账号运营
  const accountGrid = $("#accountGrid");
  data.accounts.forEach(item => {
    const card = make("article", "account-card");
    if (item.images && item.images.length) {
      const shots = make("div", "account-shots");
      shots.style.setProperty("--shots", String(item.images.length));
      item.images.forEach((src, i) => {
        const frame = make("figure", `account-shot account-shot-${i + 1}`);
        const img = document.createElement("img");
        img.src = src;
        img.alt = `${item.organization} 账号截图`;
        img.loading = "lazy";
        img.decoding = "async";
        img.width = 720;
        img.height = 655;
        frame.append(img);
        shots.append(frame);
      });
      card.append(shots);
    }
    card.append(
      make("p", "account-period", item.period),
      make("h3", "", item.organization),
      make("p", "account-role", item.role),
      make("p", "account-desc", item.description)
    );
    const result = make("div", "account-metric");
    result.append(make("strong", "", item.metric), make("span", "", item.metricLabel));
    const tags = make("div", "metric-row");
    item.tags.forEach(tag => tags.append(make("span", "metric-chip", tag)));
    card.append(result, tags);
    accountGrid.append(card);
  });

  // 提前缓冲：接近视口时再开始下载，避免用户点播放后才等
  function eagerBuffer(video) {
    if (!("IntersectionObserver" in window)) return;
    const conn = navigator.connection;
    if (conn && (conn.saveData || /2g/.test(conn.effectiveType || ""))) return;
    const io = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        io.disconnect();
        if (!video.paused || video.currentTime > 0) return;
        video.preload = "auto";
        video.load();
      });
    }, { rootMargin: "800px 0px" });
    io.observe(video);
  }

  // 04–08 作品板块：剪辑 / 网页 / H5 / APP / 自媒体
  function workMedia(item) {
    const frame = make("div", "work-media");
    if (usableUrl(item.video)) {
      const video = document.createElement("video");
      video.controls = true;
      video.playsInline = true;
      video.preload = "metadata";
      if (item.poster) video.poster = item.poster;
      video.src = item.video;
      video.setAttribute("aria-label", `播放：${item.title}`);
      eagerBuffer(video);
      frame.append(video);
    } else if (item.poster) {
      const image = document.createElement("img");
      image.src = item.poster;
      image.alt = `${item.title} 作品封面`;
      image.loading = "lazy";
      image.decoding = "async";
      image.width = 1200;
      image.height = 750;
      frame.append(image);
    }
    return frame;
  }

  function workCard(item) {
    const card = make("article", `work-card${item.poster || usableUrl(item.video) ? "" : " text-card"}`);
    if (item.poster || usableUrl(item.video)) card.append(workMedia(item));
    const body = make("div", "work-body");
    body.append(
      make("p", "work-platform", item.platform),
      make("h3", "", item.title),
      make("p", "work-desc", item.description)
    );
    if (item.metrics && item.metrics.length) {
      const metrics = make("div", "metric-row");
      item.metrics.forEach(metric => metrics.append(make("span", "metric-chip", metric)));
      body.append(metrics);
    }
    if (usableUrl(item.originalUrl)) {
      const source = make("a", "source-link", "查看原作 ↗");
      source.href = item.originalUrl;
      source.target = "_blank";
      source.rel = "noreferrer";
      body.append(source);
    }
    card.append(body);
    return card;
  }

  function pagerStage(section) {
    const pager = make("div", "pager");
    const stage = make("div", "pager-stage");
    const media = make("div", "pager-media");
    const info = make("aside", "pager-info");
    const platform = make("p", "pager-index");
    const title = make("h3");
    const desc = make("p", "pager-desc");
    const metrics = make("div", "metric-row");
    info.append(platform, title, desc, metrics);
    stage.append(media, info);

    const controls = make("div", "pager-controls");
    const prev = make("button", "pager-btn");
    prev.type = "button";
    prev.setAttribute("aria-label", "上一件作品");
    prev.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 6l-6 6 6 6"/></svg>';
    const next = make("button", "pager-btn");
    next.type = "button";
    next.setAttribute("aria-label", "下一件作品");
    next.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10 6l6 6-6 6"/></svg>';
    const progress = make("div", "pager-progress");
    const current = make("strong");
    const total = make("span", "pager-total");
    const dots = make("div", "pager-dots");
    progress.append(current, make("span", "pager-slash", "/"), total, dots);
    controls.append(prev, progress, next);
    pager.append(stage, controls);

    let pageIndex = 0;
    const dotEls = section.items.map((item, index) => {
      const dot = make("button", "pager-dot");
      dot.type = "button";
      dot.setAttribute("aria-label", `查看第 ${index + 1} 件作品`);
      dot.addEventListener("click", () => render(index));
      dots.append(dot);
      return dot;
    });
    total.textContent = String(section.items.length).padStart(2, "0");

    function render(index) {
      const item = section.items[index];
      media.replaceChildren();
      if (usableUrl(item.video)) {
        const video = document.createElement("video");
        video.controls = true;
        video.playsInline = true;
        video.preload = "metadata";
        if (item.poster) video.poster = item.poster;
        video.src = item.video;
        video.setAttribute("aria-label", `播放：${item.title}`);
        eagerBuffer(video);
        media.append(video);
      } else if (item.poster) {
        const image = document.createElement("img");
        image.src = item.poster;
        image.alt = `${item.title} 作品封面`;
        image.loading = "lazy";
        image.decoding = "async";
        image.width = 1200;
        image.height = 750;
        media.append(image);
      }
      platform.textContent = item.platform;
      title.textContent = item.title;
      desc.textContent = item.description;
      metrics.replaceChildren(...(item.metrics || []).map(metric => make("span", "metric-chip", metric)));
      current.textContent = String(index + 1).padStart(2, "0");
      dotEls.forEach((dot, i) => dot.classList.toggle("active", i === index));
      prev.disabled = index === 0;
      next.disabled = index === section.items.length - 1;
      pageIndex = index;
    }

    prev.addEventListener("click", () => {
      if (pageIndex > 0) render(pageIndex - 1);
    });
    next.addEventListener("click", () => {
      if (pageIndex < section.items.length - 1) render(pageIndex + 1);
    });
    render(0);
    return pager;
  }

  const workRoot = $("#workSections");
  const totalSections = String(data.workSections.length + 4).padStart(2, "0");
  data.workSections.forEach((section, index) => {
    const scene = make("section", `work-section scene tone-${(index % 4) + 1}${index % 2 ? " alt" : ""}`);
    scene.id = section.id;
    const shell = make("div", "page-shell section-shell");
    const heading = make("div", `section-heading${section.illo ? " has-illo" : ""}`);
    const headingText = make("div", "heading-text");
    const crown = make("div", `crown${section.en.length > 12 ? " long" : ""}`, section.en);
    crown.dataset.shadow = section.en;
    headingText.append(make("p", "eyebrow", `${section.no} / ${totalSections}`), crown, make("h2", "", section.title));
    if (section.intro) headingText.append(make("p", "", section.intro));
    heading.append(headingText);
    if (section.illo) {
      const stage = make("figure", "illo-stage");
      const illo = document.createElement("img");
      illo.className = "section-illo";
      illo.src = section.illo;
      illo.alt = `${section.title}板块拼贴风人物插画`;
      illo.loading = "lazy";
      illo.decoding = "async";
      illo.width = 840;
      illo.height = 900;
      stage.append(illo);
      heading.append(stage);
    }
    shell.append(heading);
    if (section.layout === "carousel") {
      shell.append(pagerStage(section));
    } else {
      const single = section.items.length === 1;
      const grid = make("div", single ? "work-feature" : "work-grid");
      section.items.forEach(item => grid.append(workCard(item)));
      shell.append(grid);
    }
    scene.append(shell);
    workRoot.append(scene);
  });

  // 09 联系方式
  setText("#contactHeading", data.contact.heading);
  setText("#contactDescription", data.contact.description);
  const emailLink = $("#emailLink");
  emailLink.textContent = data.contact.email;
  emailLink.href = `mailto:${data.contact.email}`;
  const socialLink = $("#socialLink");
  socialLink.textContent = data.contact.socialLabel;
  socialLink.href = data.contact.socialUrl;
  socialLink.hidden = !usableUrl(data.contact.socialUrl);

  // 导航与滚动
  const menuToggle = $("#menuToggle");
  const navLinks = $("#navLinks");
  const closeMenu = () => {
    navLinks.classList.remove("open");
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.textContent = "菜单";
  };
  menuToggle.addEventListener("click", () => {
    const open = navLinks.classList.toggle("open");
    menuToggle.setAttribute("aria-expanded", String(open));
    menuToggle.textContent = open ? "关闭" : "菜单";
  });
  navLinks.addEventListener("click", event => {
    if (event.target.closest("a")) closeMenu();
  });

  const navAnchors = [...document.querySelectorAll('.nav-links a[href^="#"]')];
  const sections = navAnchors.map(anchor => $(anchor.getAttribute("href"))).filter(Boolean);
  const sectionObserver = new IntersectionObserver(entries => {
    const visible = entries.filter(entry => entry.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
    if (!visible) return;
    navAnchors.forEach(anchor => anchor.classList.toggle("active", anchor.getAttribute("href") === `#${visible.target.id}`));
  }, { rootMargin: "-20% 0px -60%", threshold: [0, .2, .5] });
  sections.forEach(section => sectionObserver.observe(section));

  const scrollProgress = $("#scrollProgress");
  const siteNav = $(".site-nav");
  const updateProgress = () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    scrollProgress.style.width = `${max > 0 ? (scrollY / max) * 100 : 0}%`;
    siteNav.classList.toggle("scrolled", scrollY > 24);
  };
  addEventListener("scroll", updateProgress, { passive: true });
  updateProgress();
})();
