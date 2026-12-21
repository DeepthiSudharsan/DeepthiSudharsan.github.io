fetch('data/portfolio.json?v=20261221f')
  .then((response) => {
    if (!response.ok) throw new Error(`Could not load portfolio data (${response.status})`);
    return response.json();
  })
  .then((DATA) => {
const esc = (value) => String(value).replace(/[&<>\"]/g, (char) => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[char]));
const currentDateRank = Date.now();
const chronologyRank = (value) => {
  const text = String(value || "").trim();
  if (!text) return Number.NEGATIVE_INFINITY;
  const date = text.replace(/(\d)(st|nd|rd|th)\b/gi, "$1");
  const years = [...date.matchAll(/\b(?:19|20)\d{2}\b/g)].map((match) => Number(match[0]));
  if (!years.length) return Number.NEGATIVE_INFINITY;
  const slashDate = date.match(/^(\d{1,2})\/(\d{1,2})\/((?:19|20)\d{2})$/);
  if (slashDate) return Date.UTC(Number(slashDate[3]), Number(slashDate[2]) - 1, Number(slashDate[1]));
  const parsedDate = Date.parse(date);
  return Number.isNaN(parsedDate) ? Date.UTC(Math.max(...years), 0, 1) : parsedDate;
};
const chronologyKey = (item, fields) => {
  for (const field of fields) {
    const value = String(item[field] || "").trim();
    if (!value) continue;
    if (field === "period") {
      const [start, end = start] = value.split(/\s*[—–-]\s*/);
      if (/\b(now|present)\b/i.test(value)) return { rank: currentDateRank, startRank: chronologyRank(start) };
      const rank = chronologyRank(end);
      if (rank !== Number.NEGATIVE_INFINITY) return { rank, startRank: chronologyRank(start) };
    } else {
      const rank = chronologyRank(value);
      if (rank !== Number.NEGATIVE_INFINITY) return { rank, startRank: Number.NEGATIVE_INFINITY };
    }
  }
  return { rank: Number.NEGATIVE_INFINITY, startRank: Number.NEGATIVE_INFINITY };
};
const chronological = (items, ...fields) => items
  .map((item, index) => {
    return { item, index, ...chronologyKey(item, fields) };
  })
  .sort((first, second) => first.rank === second.rank
    ? first.startRank === second.startRank ? first.index - second.index : first.startRank > second.startRank ? -1 : 1
    : first.rank > second.rank ? -1 : 1)
  .map(({ item }) => item);
const logo = (item) => item.logo ? `<img class="data-logo" src="${item.logo}" alt="">` : "";
const link = (href, label = "open") => href ? `<a class="inline-link" href="${href}" target="_blank" rel="noreferrer">${label} ↗</a>` : "";
const experienceMarkup = (items) => chronological(items, "period").map((item) => `<article class="data-card"><div class="data-period">${esc(item.period)}</div>${logo(item)}<div><strong>${esc(item.title)}</strong><span>${esc(item.org)}</span></div></article>`).join("");
const researchMarkup = chronological(DATA.research, "venue", "year", "date").map((item) => `<article class="paper-card">${item.image ? `<img src="${item.image}" alt="">` : ""}<div><strong>${esc(item.title)}</strong><span class="paper-meta"><a class="venue-link" href="${item.href}" target="_blank" rel="noreferrer">${esc(item.venue)}</a></span><small>${esc(item.authors)}</small>${item.pdf ? `<details class="paper-reader"><summary>view paper ↗</summary><iframe class="paper-embed" src="${item.pdf}" title="${esc(item.title)}" loading="lazy"></iframe></details>` : `<a class="paper-reader-link" href="${item.href}" target="_blank" rel="noreferrer">view paper ↗</a>`}</div></article>`).join("");
const presentationRecords = chronological(DATA.talks_and_media.talksandpresentations, "year", "date");
const talksMarkup = presentationRecords.map((item) => `<article class="talk-card presentation-card">${item.image ? `<img src="${item.image}" alt="">` : ""}<div><strong>${esc(item.title)}</strong><span>${esc(item.year)}</span><p>${esc(item.detail)}</p></div></article>`).join("");
const awardRecords = chronological(DATA.awards, "date", "year");
const awardsMarkup = awardRecords.map((item) => `<article class="award-card"><span class="award-year">${esc(item.year)}</span><div><strong>${esc(item.title)}</strong><span>${esc(item.org || item.issuer)} · ${esc(item.date)}</span>${item.image ? `<a class="award-image-link" href="${item.href}" target="_blank" rel="noreferrer"><img class="award-image" src="${item.image}" alt="${esc(item.title)}"></a>` : item.embed ? `<iframe class="award-embed" src="${item.embed}" title="${esc(item.title)}" loading="lazy" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe>` : item.description ? `<p>${esc(item.description)}</p>` : ""}<div class="award-links">${link(item.href, "open source")}${item.media?.length ? item.media.map((media) => link(media.href, media.label)).join(" ") : ""}</div></div></article>`).join("");
const mentorshipPlatformTotals = Object.fromEntries(Object.entries(DATA.mentorship.platforms).map(([name, platform]) => [name, Object.values(platform.countries).reduce((total, count) => total + count, 0)]));
const mentorshipCountryTotals = Object.values(DATA.mentorship.platforms).reduce((totals, platform) => { Object.entries(platform.countries).forEach(([country, count]) => { totals[country] = (totals[country] || 0) + count; }); return totals; }, {});
document.getElementById("mentor-country-count").textContent = Object.keys(mentorshipCountryTotals).length;
const mentorshipStats = { students: Object.values(mentorshipPlatformTotals).reduce((total, count) => total + count, 0), lessons: Object.values(DATA.mentorship.platforms).reduce((total, platform) => total + platform.lessons, 0), hours: Object.values(DATA.mentorship.platforms).reduce((total, platform) => total + platform.hours, 0), countries: Object.keys(mentorshipCountryTotals).length, testimonials: Object.values(DATA.mentorship.platforms).reduce((total, platform) => total + platform.testimonials, 0), ratings: Object.values(DATA.mentorship.platforms).reduce((total, platform) => total + platform.ratings, 0) };
const loadedTestimonialCount = (platform) => (DATA.mentorship.testimonials).filter((item) => item.platform === platform).length;
const mentorshipPlatformsMarkup = Object.entries(DATA.mentorship.platforms).map(([name, platform]) => { const loaded = loadedTestimonialCount(name); const testimonialLabel = loaded === platform.testimonials ? `${platform.testimonials} testimonials` : `${loaded}/${platform.testimonials} testimonials loaded`; const ratingLabel = platform.hasRatings === false ? "" : ` · ${platform.ratings} 5-star ratings`; return `<div><strong>${esc(name)}</strong><span> — ${esc(mentorshipPlatformTotals[name])} students · ${esc(platform.lessons)} lessons · ${esc(platform.hours)} hours · ${esc(testimonialLabel)}${ratingLabel}</span></div>`; }).join("");
const mentorshipCountriesMarkup = Object.entries(mentorshipCountryTotals).sort(([, countA], [, countB]) => countB - countA).map(([name, count]) => `<span title="${esc(name)}">${DATA.mentorship.countryFlags[name] || "🌍"}<b>${esc(count)}</b></span>`).join("");
const testimonialRecords = chronological(DATA.mentorship.testimonials, "date").map((item, index) => ({ ...item, quote: (item.quote || "").replace(/\\n/g, "\n"), index }));
const testimonialsMarkup = `<div class="testimonial-browser"><div class="testimonial-heading"><strong>testimonials</strong><span>search, filter, and browse ${testimonialRecords.length} reviews</span></div><div class="testimonial-tools"><input type="search" id="testimonial-search" placeholder="search by quote, name, country..." aria-label="Search testimonials"><select id="testimonial-platform" aria-label="Filter testimonials by platform"><option value="all">all platforms</option>${Object.keys(DATA.mentorship.platforms).map((platform) => `<option value="${esc(platform)}">${esc(platform)}</option>`).join("")}</select></div><div class="testimonial-results" id="testimonial-results">${testimonialRecords.map((item) => `<blockquote data-platform="${esc(item.platform || "Other")}" data-search="${esc(`${item.quote} ${item.name || ""} ${item.platform || ""} ${item.country || ""} ${item.rating || ""}`.toLowerCase())}"><p>“${esc(item.quote)}”</p><footer><strong>${esc(item.platform || "Other")}</strong> · ${esc(item.name || "Anonymous")} · ${esc(item.country || "Unknown")}${item.rating ? ` · ${esc(item.rating)}` : ""}${item.date ? ` · ${esc(item.date)}` : ""}</footer></blockquote>`).join("")}</div><div class="testimonial-count" id="testimonial-count"></div></div>`;

const bodyFor = (list, value) => ({
  profile: `<div class="object-label">${list}.profile</div><div class="profile-object"><div><h2>${esc(DATA.profile.name)}</h2><p>${esc(DATA.profile.role)} · ${esc(DATA.profile.location)}</p></div><div class="tag-row">${DATA.profile.focus.map((x) => `<span>${esc(x)}</span>`).join("")}</div></div>`,
  products: `<div class="object-label">${list}.products</div><p class="panel-intro">Products and platforms I contributed to across companies, with the systems and capabilities I built within them.</p><div class="product-list">${DATA.products.map((item) => `<article class="product-card"><div class="product-meta"><strong>${esc(item.company)}</strong><span>${esc(item.role)} · ${esc(item.period)}</span></div><h3>${esc(item.title)}</h3><p>${esc(item.detail)}</p>${item.impact ? `<p class="product-impact"><strong>Impact:</strong> ${esc(item.impact)}</p>` : ""}<div class="tag-row">${item.tags.map((tag) => `<span>${esc(tag)}</span>`).join("")}</div></article>`).join("")}</div>`,
  education: `<div class="object-label">${list}.education</div><div class="data-grid">${experienceMarkup(DATA.education)}</div>`,
  experience: `<div class="object-label">${list}.experience</div><div class="data-grid">${experienceMarkup(DATA.experience)}</div>`,
  skills: `<div class="object-label">${list}.skills</div><div class="tag-row skill-tags">${DATA.skills.map((x) => `<span>${esc(x)}</span>`).join("")}</div>`,
  research: `<div class="object-label">${list}.research</div><p class="panel-intro">Questions about culture, language and who gets represented in AI.</p><div class="paper-list">${researchMarkup}</div>`,
  interviewsandpodcasts: `<div class="object-label">${list}.interviewsandpodcasts</div>${DATA.talks_and_media.interviewsandpodcasts.length ? `<div class="interview-list">${DATA.talks_and_media.interviewsandpodcasts.map((item) => `<article class="interview-card"><div class="interview-video"><iframe src="https://www.youtube.com/embed/${encodeURIComponent(item.youtubeId)}" title="${esc(item.title)}" loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen></iframe></div><div class="interview-copy"><strong>${esc(item.title)}</strong><span>${esc(item.year)}</span><p>${esc(item.detail)}</p></div></article>`).join("")}</div>` : `<p class="panel-intro">Interviews and podcasts will appear here soon.</p>`}`,
  talksandpresentations: `<div class="object-label">${list}.talksandpresentations</div><div class="talk-list presentation-list">${talksMarkup}</div>`,
  courses: `<div class="object-label">${list}.courses</div>${DATA.talks_and_media.courses.length ? `<div class="credential-list">${chronological(DATA.talks_and_media.courses, "date", "year").map((item) => `<article><strong>${esc(item.title)}</strong><span>${esc(item.detail)}</span></article>`).join("")}</div>` : `<p class="panel-intro">Courses and workshops will appear here soon.</p>`}`,
  othermedia: `<div class="object-label">${list}.othermedia</div>${DATA.talks_and_media.othermedia.length ? `<div class="talk-list">${chronological(DATA.talks_and_media.othermedia, "date", "year").map((item) => item.instagram ? `<article class="othermedia-embed-card"><blockquote class="instagram-media" data-instgrm-captioned data-instgrm-permalink="${item.href}" data-instgrm-version="14"><a href="${item.href}" target="_blank" rel="noreferrer">View this post on Instagram</a></blockquote><div class="othermedia-embed-meta"><strong>${esc(item.title)}</strong><span>${esc(item.year)}</span><p>${esc(item.detail)}</p></div></article>` : `<article class="talk-card${item.image ? "" : " text-only-card"}">${item.image ? `<img src="${item.image}" alt="">` : ""}<div><a class="media-title" href="${item.href}" target="_blank" rel="noreferrer"><strong>${esc(item.title)}</strong></a><span>${esc(item.year)}</span><p>${esc(item.detail)}</p></div></article>`).join("")}</div>` : `<p class="panel-intro">Articles, videos and other media will appear here soon.</p>`}`,
  mentoring: `<div class="object-label">${list}.mentoring</div><div class="stats">${Object.entries(mentorshipStats).map(([key, value]) => `<div><strong>${esc(value)}</strong><span>${esc(key === "ratings" ? "5-star ratings" : key)}</span></div>`).join("")}</div><div class="mentorship-updated">last modified · ${esc(DATA.mentorship.lastModified)}</div><div class="platform-list">${mentorshipPlatformsMarkup}</div><div class="country-list">${mentorshipCountriesMarkup}</div><div class="profile-links">${DATA.mentorship.profiles.map((x) => `<a href="${x.href}" target="_blank" rel="noreferrer"><strong>${esc(x.name)}</strong><span>${esc(x.detail)}</span> ↗</a>`).join("")}</div>${testimonialsMarkup}`,
  awards: `<div class="object-label">${list}.awards</div><div class="award-list">${awardsMarkup}</div>`,
  certifications: `<div class="object-label">${list}.certifications</div><div class="credential-list">${chronological(DATA.certifications, "date", "year").map((item) => `<article><strong>${esc(item.title)}</strong><span>${esc(item.issuer)}${item.date ? ` · ${esc(item.date)}` : ""}</span>${item.href ? `<a class="credential-link" href="${item.href}" target="_blank" rel="noreferrer">verify ↗</a>` : ""}</article>`).join("")}</div>`,
  recognitions: `<div class="object-label">${list}.recognitions</div><div class="recognition-media">${DATA.recognitionMedia.map((item) => `<article class="recognition-card"><div class="recognition-card-head"><strong>${esc(item.title)}</strong><span>${esc(item.platform)}</span></div>${item.image ? `<a class="recognition-image-link" href="${item.href}" target="_blank" rel="noreferrer"><img class="recognition-image" src="${item.image}" alt="${esc(item.title)}"></a>` : `<iframe src="${item.embed}" width="500" height="756" style="border:none;overflow:hidden" scrolling="no" frameborder="0" allowfullscreen="true" allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share" title="${esc(item.title)}"></iframe>`}<a href="${item.href}" target="_blank" rel="noreferrer">open ${esc(item.platform)} post ↗</a></article>`).join("")}</div>`,
  achievements: `<div class="object-label">${list}.achievements</div><div class="achievement-list">${chronological(DATA.achievements, "period", "year", "date").map((item) => item.embed ? `<article class="recognition-card achievement-video"><div class="recognition-card-head"><strong>${esc(item.title)}</strong><span>${esc(item.platform)}</span></div><iframe src="${item.embed}" title="${esc(item.title)}" loading="lazy" allow="autoplay; encrypted-media; picture-in-picture; web-share" allowfullscreen></iframe><a href="${item.href}" target="_blank" rel="noreferrer">open ${esc(item.platform)} post ↗</a></article>` : `<article class="achievement-item${item.image ? " achievement-item-with-image" : ""}">${item.image ? `<img src="${item.image}" alt="${esc(item.title)}">` : ""}<div class="achievement-copy"><div class="achievement-heading"><strong>${esc(item.title)}</strong>${item.period ? `<span>${esc(item.period)}</span>` : ""}</div><p>${esc(item.detail)}</p></div></article>`).join("")}</div>`,
  volunteering: `<div class="object-label">${list}.volunteering</div><div class="volunteering-list">${chronological(DATA.volunteering, "period", "date", "year").map((item) => `<article><div><strong>${esc(item.title)}</strong><span>${esc(item.period)}</span></div><b>${esc(item.org)}</b>${item.detail ? `<p>${esc(item.detail)}</p>` : ""}</article>`).join("")}</div>`,
  recommendations: `<div class="object-label">${list}.recommendations</div><div class="recommendation-list">${DATA.recommendations.map((item) => `<blockquote><p>“${esc(item.quote)}”</p><footer><strong>${esc(item.name)}</strong><span>${esc(item.role)}</span><small>${esc(item.context)}</small></footer></blockquote>`).join("")}</div>`,
  contact: `<div class="object-label">${list}.contact</div><p class="panel-intro">Have a question, an idea or a problem worth thinking through together?</p><div class="contact-actions"><a class="contact-action email-action" href="mailto:${DATA.contact.email}"><span class="action-icon">@</span><span><strong>send an email</strong><small>${DATA.contact.email}</small></span><b>↗</b></a><a class="contact-action linkedin-action" href="${DATA.contact.linkedin}" target="_blank" rel="noreferrer"><span class="action-icon">in</span><span><strong>connect on LinkedIn</strong><small>professional profile</small></span><b>↗</b></a></div>`
})[value];
const LISTS = [
  { name: "aboutdeepthi", items: [["experience", "list[dict]"], ["education", "list[dict]"], ["skills", "list[str]"]] },
  { name: "work", items: [["products", "list[dict]"], ["research", "list[dict]"]] },
  { name: "mentorship", items: [["mentoring", "dict"]] },
  { name: "talksandmedia", items: [["talksandpresentations", "list[dict]"], ["interviewsandpodcasts", "list[dict]"], ["courses", "list[dict]"], ["othermedia", "list[dict]"]] },
  { name: "accolades", items: [["awards", "list[dict]"], ["recognitions", "list[dict]"], ["achievements", "list[dict]"], ["certifications", "list[dict]"]] },
  { name: "community", items: [["volunteering", "list[dict]"], ["recommendations", "list[dict]"]] }
];
const sectionLabels = {
  aboutdeepthi: "About",
  talksandmedia: "Speaking & media",
  accolades: "Recognition",
  mentorship: "Mentorship",
  community: "Community"
};
const itemLabels = {
  interviewsandpodcasts: "Interviews & podcasts",
  talksandpresentations: "Talks & presentations",
  othermedia: "Other media"
};
const labelFor = (value) => itemLabels[value] || value.charAt(0).toUpperCase() + value.slice(1);
const navMarkup = LISTS.map((list) => `<button class="section-nav-link" type="button" data-section-target="${list.name}">${sectionLabels[list.name] || labelFor(list.name)}</button>`).join("");
document.getElementById("portfolio-nav").innerHTML = `<div class="section-nav-group">${navMarkup}<button class="section-nav-link" type="button" data-section-target="contact-section">Contact</button></div>`;
const renderList = (list) => `<section class="data-list" id="${list.name}" data-section-name="${sectionLabels[list.name] || labelFor(list.name)}" data-list="${list.name}"><h2 class="list-assignment"><span class="code-keyword">${list.name}</span> <span class="code-operator">=</span> <span class="code-bracket">[</span></h2>${list.items.map(([value, type], itemIndex) => { const sectionId = `${list.name}-${value}`; const label = labelFor(value); return `<section class="portfolio-section" id="${sectionId}" aria-labelledby="${sectionId}-heading"><h3 id="${sectionId}-heading"><span class="python-index">${String(itemIndex).padStart(2, "0")}</span><span class="python-name">${label}</span><span class="python-type">${type}</span></h3><div class="section-body">${bodyFor(list.name, value)}</div></section>`; }).join("")}<div class="list-closing code-bracket">]</div></section>`;
document.getElementById("portfolio-data").innerHTML = LISTS.map(renderList).join("");
window.addEventListener("load", () => window.instgrm?.Embeds?.process());
if (window.location.hash) history.replaceState(null, "", `${window.location.pathname}${window.location.search}`);
const sectionLinks = [...document.querySelectorAll(".section-nav-link")];
const navSections = [...document.querySelectorAll(".data-list, #contact-section")];
const activateSection = (section, trackNavigation = false) => {
  if (!section) return;
  sectionLinks.forEach((link) => {
    if (link.dataset.sectionTarget === section.id) link.setAttribute("aria-current", "location");
    else link.removeAttribute("aria-current");
  });
  if (!trackNavigation) return;
  window.umami?.track?.("section_navigation", { section: section.dataset.sectionName || "Contact" });
};
const updateActiveSection = () => {
  const marker = window.innerHeight * 0.3;
  const activeSection = navSections.reduce((active, section) => section.getBoundingClientRect().top <= marker ? section : active, navSections[0]);
  activateSection(activeSection);
};
sectionLinks.forEach((link) => link.addEventListener("click", () => {
  const section = document.getElementById(link.dataset.sectionTarget);
  section?.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
  activateSection(section, true);
}));
updateActiveSection();
const testimonialSearch = document.getElementById("testimonial-search");
const testimonialPlatform = document.getElementById("testimonial-platform");
const testimonialResults = document.getElementById("testimonial-results");
const testimonialCount = document.getElementById("testimonial-count");
const filterTestimonials = () => { const query = testimonialSearch.value.trim().toLowerCase().replace(/[^a-z0-9]+/g, " ").trim(); const queryTerms = query ? query.split(/\s+/) : []; const platform = testimonialPlatform.value; let visible = 0; testimonialResults.querySelectorAll("blockquote").forEach((item) => { const matches = (!queryTerms.length || queryTerms.every((term) => item.dataset.search.includes(term))) && (platform === "all" || item.dataset.platform === platform); item.hidden = !matches; if (matches) visible += 1; }); testimonialCount.textContent = `${visible} testimonial${visible === 1 ? "" : "s"} shown`; };
testimonialSearch.addEventListener("input", filterTestimonials); testimonialPlatform.addEventListener("change", filterTestimonials); filterTestimonials();
let scrollTick = false;
window.addEventListener("scroll", () => { if (scrollTick) return; scrollTick = true; requestAnimationFrame(() => { updateActiveSection(); document.querySelectorAll(".paper-reader[open]").forEach((reader) => { const bounds = reader.getBoundingClientRect(); if (bounds.bottom <= 0 || bounds.top >= window.innerHeight) reader.open = false; }); scrollTick = false; }); }, { passive: true });

const contactMarkup = `<section class="secondary-script contact-script"><div class="script-label"><span class="code-keyword">contact</span> <span class="code-operator">=</span> <span class="code-bracket">{</span></div><p class="script-comment"># a small JSON-shaped interface for getting in touch</p><div class="json-object"><div><span class="json-key">"email"</span><span class="json-colon">:</span><a class="json-action email-action" href="mailto:${DATA.contact.email}" aria-label="Email Deepthi"><span class="action-icon">@</span><span>Email</span><b>↗</b></a></div><div><span class="json-key">"linkedin"</span><span class="json-colon">:</span><a class="json-action linkedin-action" href="${DATA.contact.linkedin}" target="_blank" rel="noreferrer" aria-label="Open LinkedIn profile"><span class="action-icon">in</span><span>LinkedIn</span><b>↗</b></a></div></div><span class="code-bracket script-close">}</span></section>`;
document.getElementById("portfolio-contact").innerHTML = contactMarkup;
const canvas = document.getElementById("matrixCanvas"); const ctx = canvas.getContext("2d"); const chars = "अआइईஉஊகசடதநபமயரலழளABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789{}[]()<>/\\|=+-*:;,$#@%&_!?~^∆∇λπΣΩ∞≈≠≤≥→←↑↓∫√µ·•°✦"; const colors = ["#9BE7FF", "#C7B5FF", "#FFB6D9", "#A8F0D0", "#FFE6A3", "#BFD2FF"]; let width, height, columns, drops, speeds;
function resize() { const dpr = Math.min(window.devicePixelRatio || 1, 2); width = innerWidth; height = innerHeight; canvas.width = width * dpr; canvas.height = height * dpr; canvas.style.width = `${width}px`; canvas.style.height = `${height}px`; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); columns = Math.ceil(width / 15) + 2; drops = Array.from({length: columns}, () => Math.random() * height); speeds = Array.from({length: columns}, () => .35 + Math.random() * .85); }
function rain() { ctx.fillStyle = "rgba(5,6,11,.075)"; ctx.fillRect(0, 0, width, height); ctx.font = '15px "Courier New", monospace'; ctx.textAlign = "center"; for (let c = 0; c < columns; c += 1) { drops[c] += speeds[c]; if (drops[c] > height + 220) drops[c] = -Math.random() * 400; for (let t = 0; t < 12; t += 1) { const y = drops[c] - t * 15; if (y < -20 || y > height + 20) continue; ctx.globalAlpha = .05 + (1 - t / 12) * .16; ctx.fillStyle = colors[(c + t) % colors.length]; ctx.fillText(chars[Math.floor(Math.random() * chars.length)], c * 15, y); } } ctx.globalAlpha = 1; requestAnimationFrame(rain); }
resize(); rain();

  })
  .catch((error) => {
    console.error(error);
    document.getElementById('portfolio-data').innerHTML = '<p class="panel-intro">Portfolio data could not be loaded.</p>';
  });
