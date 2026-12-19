(function () {
  "use strict";

  var data = window.POPES_DATA;
  var main = document.getElementById("main");
  var searchInput = document.getElementById("search-input");
  var searchPanel = document.getElementById("search-panel");
  var header = document.querySelector(".site-header");
  var navToggle = document.querySelector(".nav-toggle");

  var state = {
    query: "",
    century: "all",
    era: "all",
    scope: "all",
  };

  function clip(text, limit) {
    var value = String(text || "");
    if (value.length <= limit) return value;
    return value.slice(0, limit - 1).replace(/\s+\S*$/, "") + "…";
  }

  function escapeHtml(text) {
    return String(text)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function pageBySlug(slug) {
    return data.pages[slug] || null;
  }

  function popeBySlug(slug) {
    for (var i = 0; i < data.popes.length; i += 1) {
      if (data.popes[i].slug === slug) return data.popes[i];
    }
    return null;
  }

  function parseHash() {
    var raw = (location.hash || "#/").replace(/^#/, "");
    if (!raw || raw === "/" || raw === "main") return { name: "home" };
    var parts = raw.replace(/^\//, "").split("/");
    return { name: parts[0] || "home", slug: parts[1] ? decodeURIComponent(parts[1]) : "" };
  }

  function setNav(name) {
    var links = document.querySelectorAll(".site-nav a");
    for (var i = 0; i < links.length; i += 1) {
      var current = links[i].getAttribute("data-nav") === name;
      if (current) links[i].setAttribute("aria-current", "page");
      else links[i].removeAttribute("aria-current");
    }
  }

  function badge(tone, label) {
    return '<span class="badge ' + escapeHtml(tone || "plain") + '">' + escapeHtml(label) + "</span>";
  }

  function statusBadge(page) {
    var status = page.evidenceStatus || "";
    var label = "Wiki page";
    if (/\bKEEP\b/.test(status) && /CONTESTED/.test(status)) label = "Keep, with contested lines";
    else if (/\bKEEP\b/.test(status)) label = "Keep";
    else if (/CONTESTED/.test(status)) label = "Contested";
    else if (/LEGACY-UNVERIFIED/.test(status)) label = "Legacy unverified";
    return badge(page.statusTone, label);
  }

  function unique(values) {
    var seen = {};
    var out = [];
    values.forEach(function (value) {
      if (!value || seen[value]) return;
      seen[value] = true;
      out.push(value);
    });
    return out;
  }

  function filteredPopes() {
    return data.popes.filter(function (pope) {
      if (state.century !== "all" && String(pope.century) !== String(state.century)) return false;
      if (state.era !== "all" && pope.era !== state.era) return false;
      if (state.scope === "eight" && !pope.eightOpened) return false;
      if (state.scope === "unlisted" && !pope.unlisted) return false;
      if (state.scope === "keep" && pope.statusTone !== "keep" && pope.statusTone !== "mixed") return false;
      if (state.query) {
        var hay = (pope.name + " " + pope.title + " " + pope.summary + " " + pope.yearsLabel).toLowerCase();
        if (hay.indexOf(state.query) === -1) return false;
      }
      return true;
    });
  }

  function renderHome() {
    setNav("home");
    var centuries = unique(data.popes.map(function (pope) { return pope.century; })).sort(function (a, b) {
      return a - b;
    });
    var eras = unique(data.popes.map(function (pope) { return pope.era; }));
    var popes = filteredPopes();

    var centuryChips = ['<button class="chip" data-century="all" aria-pressed="' + (state.century === "all") + '">All centuries</button>']
      .concat(
        centuries.map(function (century) {
          return (
            '<button class="chip" data-century="' +
            century +
            '" aria-pressed="' +
            (String(state.century) === String(century)) +
            '">' +
            century +
            centurySuffix(century) +
            " century</button>"
          );
        })
      )
      .join("");

    var eraOptions = ['<option value="all">All eras</option>']
      .concat(
        eras.map(function (era) {
          return (
            '<option value="' +
            escapeHtml(era) +
            '"' +
            (state.era === era ? " selected" : "") +
            ">" +
            escapeHtml(era) +
            "</option>"
          );
        })
      )
      .join("");

    main.innerHTML =
      '<section class="hero">' +
      "<div>" +
      '<p class="kicker">Chronological encyclopedia</p>' +
      "<h1>The Popes</h1>" +
      '<p class="lede">A reader for the researched sequence: Peter to Leo XIV, the dense eighth- to eleventh-century notices, and the eight popes whose acts were opened from named texts. Dates and totals stay as the wiki prints them, including contested pairs.</p>' +
      "</div>" +
      '<div class="stat-grid">' +
      stat(data.stats.popes, "Popes in the wiki") +
      stat(data.stats.syntheses, "Syntheses") +
      stat(data.stats.sources, "Source pages") +
      stat("266 / 267", "Contested totals") +
      "</div>" +
      "</section>" +
      '<p class="note">The English Holy See table prints 267 numbered rows through Leo XIV. The Italian table prints 266 and ends with Francis. Both readings stay. This site does not fill a “most famous for” line where the wiki kept none.</p>' +
      '<div class="toolbar" id="filters">' +
      centuryChips +
      '<select id="era-filter" aria-label="Filter by era">' +
      eraOptions +
      "</select>" +
      '<button type="button" data-scope="all" aria-pressed="' + (state.scope === "all") + '">All researched</button>' +
      '<button type="button" data-scope="eight" aria-pressed="' + (state.scope === "eight") + '">Eight opened acts</button>' +
      '<button type="button" data-scope="keep" aria-pressed="' + (state.scope === "keep") + '">Keep notices</button>' +
      '<button type="button" data-scope="unlisted" aria-pressed="' + (state.scope === "unlisted") + '">No Holy See row</button>' +
      "</div>" +
      '<p class="kicker">' +
      popes.length +
      " entries</p>" +
      '<div class="timeline">' +
      (popes.length
        ? popes.map(renderTimelineItem).join("")
        : '<p class="empty">No researched pope matches these filters.</p>') +
      "</div>";

    bindFilters();
  }

  function centurySuffix(n) {
    var mod100 = n % 100;
    var mod10 = n % 10;
    if (mod100 >= 11 && mod100 <= 13) return "th";
    if (mod10 === 1) return "st";
    if (mod10 === 2) return "nd";
    if (mod10 === 3) return "rd";
    return "th";
  }

  function stat(value, label) {
    return '<div class="stat"><b>' + escapeHtml(String(value)) + "</b><span>" + escapeHtml(label) + "</span></div>";
  }

  function renderTimelineItem(pope) {
    return (
      '<a class="timeline-item" href="#/pope/' +
      encodeURIComponent(pope.slug) +
      '">' +
      '<div class="year-col">' +
      escapeHtml(pope.yearsLabel) +
      "<br />" +
      escapeHtml(pope.centuryLabel) +
      "</div>" +
      "<div><h2>" +
      escapeHtml(pope.name) +
      "</h2><p>" +
      escapeHtml(clip(pope.summary, 210)) +
      "</p></div>" +
      "<div>" +
      statusBadge(pope) +
      (pope.unlisted ? badge("unlisted", "No Holy See row") : "") +
      (pope.eightOpened ? badge("plain", "Opened act") : "") +
      "</div>" +
      "</a>"
    );
  }

  function bindFilters() {
    var root = document.getElementById("filters");
    if (!root) return;
    root.addEventListener("click", function (event) {
      var century = event.target.getAttribute("data-century");
      var scope = event.target.getAttribute("data-scope");
      if (century) {
        state.century = century;
        renderHome();
      }
      if (scope) {
        state.scope = scope;
        renderHome();
      }
    });
    var era = document.getElementById("era-filter");
    if (era) {
      era.addEventListener("change", function () {
        state.era = era.value;
        renderHome();
      });
    }
  }

  function relatedList(slugs, emptyLabel) {
    if (!slugs || !slugs.length) return "<p>" + escapeHtml(emptyLabel) + "</p>";
    return (
      "<ul>" +
      slugs
        .map(function (slug) {
          var page = pageBySlug(slug);
          var href = page && page.isPope ? "#/pope/" + slug : "#/page/" + slug;
          var label = page ? page.name : slug;
          return '<li><a href="' + href + '">' + escapeHtml(label) + "</a></li>";
        })
        .join("") +
      "</ul>"
    );
  }

  function renderClaims(claims) {
    if (!claims || !claims.length) return "";
    return (
      "<h2>Logged claims</h2>" +
      '<p class="note">Legacy status is provenance from the old findings file. It is not a wiki verdict.</p>' +
      claims
        .map(function (claim) {
          return (
            '<article class="claim">' +
            "<h3>Claim " +
            escapeHtml(claim.id) +
            (claim.status ? " · " + escapeHtml(claim.status) : "") +
            "</h3>" +
            "<p>" +
            claim.claimHtml +
            "</p>" +
            (claim.locator ? "<p><strong>Locator.</strong> " + claim.locatorHtml + "</p>" : "") +
            (claim.source
              ? '<p><strong>Source.</strong> <a href="' +
                escapeHtml(claim.source) +
                '" rel="noopener noreferrer">' +
                escapeHtml(claim.source) +
                "</a></p>"
              : "") +
            (claim.note ? "<p><strong>Note.</strong> " + claim.noteHtml + "</p>" : "") +
            "</article>"
          );
        })
        .join("")
    );
  }

  function neighborPopes(slug) {
    var index = -1;
    for (var i = 0; i < data.popes.length; i += 1) {
      if (data.popes[i].slug === slug) index = i;
    }
    return {
      prev: index > 0 ? data.popes[index - 1] : null,
      next: index >= 0 && index < data.popes.length - 1 ? data.popes[index + 1] : null,
    };
  }

  function renderPope(slug) {
    var page = pageBySlug(slug);
    var pope = popeBySlug(slug);
    if (!page || !pope) {
      renderMissing(slug);
      return;
    }
    setNav("home");
    var neighbors = neighborPopes(slug);
    document.title = pope.name + " · The Popes";
    main.innerHTML =
      '<article class="profile">' +
      '<aside class="facts">' +
      "<h2>Key facts</h2>" +
      "<dl>" +
      "<dt>Name</dt><dd>" +
      escapeHtml(pope.name) +
      "</dd>" +
      "<dt>Wiki title</dt><dd>" +
      escapeHtml(pope.title) +
      "</dd>" +
      "<dt>Dates printed</dt><dd>" +
      escapeHtml(pope.yearsLabel) +
      "</dd>" +
      "<dt>Century</dt><dd>" +
      escapeHtml(pope.centuryLabel) +
      "</dd>" +
      "<dt>Era filter</dt><dd>" +
      escapeHtml(pope.era) +
      "</dd>" +
      "<dt>Evidence</dt><dd>" +
      statusBadge(page) +
      "</dd>" +
      "</dl>" +
      "<h2>Syntheses</h2>" +
      relatedList(pope.relatedSyntheses, "No synthesis is linked from this page.") +
      "<h2>Sources</h2>" +
      relatedList(pope.relatedSources, "No source page is linked from this page.") +
      "</aside>" +
      '<div class="reader">' +
      '<p class="kicker">Pope profile</p>' +
      "<h1>" +
      escapeHtml(pope.name) +
      "</h1>" +
      '<p class="meta-line">' +
      escapeHtml(pope.yearsLabel) +
      " · " +
      escapeHtml(pope.era) +
      "</p>" +
      '<p class="summary">' +
      page.summaryHtml +
      "</p>" +
      renderClaims(page.claims) +
      '<div class="prose">' +
      page.html +
      "</div>" +
      '<div class="pager">' +
      (neighbors.prev
        ? '<a href="#/pope/' + neighbors.prev.slug + '">← ' + escapeHtml(neighbors.prev.name) + "</a>"
        : "<span></span>") +
      (neighbors.next
        ? '<a href="#/pope/' + neighbors.next.slug + '">' + escapeHtml(neighbors.next.name) + " →</a>"
        : "<span></span>") +
      "</div>" +
      "</div>" +
      "</article>";
  }

  function renderWikiPage(slug) {
    var page = pageBySlug(slug);
    if (!page) {
      renderMissing(slug);
      return;
    }
    if (page.isPope) {
      location.hash = "#/pope/" + slug;
      return;
    }
    var navName = page.folder === "concepts" || page.folder === "syntheses" || page.folder === "sources" ? page.folder : "about";
    setNav(navName);
    document.title = page.name + " · The Popes";
    main.innerHTML =
      '<article class="reader">' +
      '<p class="kicker">' +
      escapeHtml(page.kind) +
      "</p>" +
      "<h1>" +
      escapeHtml(page.title || page.name) +
      "</h1>" +
      "<p>" +
      statusBadge(page) +
      "</p>" +
      renderClaims(page.claims) +
      '<div class="prose">' +
      page.html +
      "</div>" +
      "</article>";
  }

  function renderCollection(kind) {
    var map = {
      acts: {
        nav: "acts",
        title: "Eight opened acts",
        lede: "The brief named eight popes for opened texts. The wiki keeps each act the text states and does not rank them.",
        items: data.eightOpened.map(function (slug) {
          var pope = popeBySlug(slug);
          return {
            href: "#/pope/" + slug,
            name: pope ? pope.name : slug,
            summary: pope ? pope.summary : "",
          };
        }),
      },
      concepts: {
        nav: "concepts",
        title: "Concepts",
        lede: "Rules and contested questions that apply across the sequence.",
        items: data.concepts.map(function (item) {
          return { href: "#/page/" + item.slug, name: item.name, summary: item.summary };
        }),
      },
      syntheses: {
        nav: "syntheses",
        title: "Syntheses",
        lede: "Comparisons that keep disagreeing printed figures side by side.",
        items: data.syntheses.map(function (item) {
          return { href: "#/page/" + item.slug, name: item.name, summary: item.summary };
        }),
      },
      sources: {
        nav: "sources",
        title: "Sources",
        lede: "Opened editions, tables, and documents cited by the wiki.",
        items: data.sources.map(function (item) {
          return { href: "#/page/" + item.slug, name: item.name, summary: item.summary };
        }),
      },
    };
    var view = map[kind];
    setNav(view.nav);
    document.title = view.title + " · The Popes";
    main.innerHTML =
      '<p class="kicker">Wiki section</p>' +
      "<h1 class=\"page-title\">" +
      escapeHtml(view.title) +
      "</h1>" +
      '<p class="lede">' +
      escapeHtml(view.lede) +
      "</p>" +
      '<div class="card-list">' +
      view.items
        .map(function (item) {
          return (
            '<a class="card" href="' +
            item.href +
            '"><h2>' +
            escapeHtml(item.name) +
            "</h2><p>" +
            escapeHtml(item.summary) +
            "</p></a>"
          );
        })
        .join("") +
      "</div>";
  }

  function renderAbout() {
    setNav("about");
    document.title = "About · The Popes";
    var people = data.relatedPeople
      .map(function (person) {
        return '<li><a href="#/page/' + person.slug + '">' + escapeHtml(person.name) + "</a></li>";
      })
      .join("");
    main.innerHTML =
      '<article class="reader about-card">' +
      '<p class="kicker">About this reader</p>' +
      "<h1>How to read the wiki</h1>" +
      "<p>This static site is generated from the research wiki already in the repository. It does not invent reign dates, official totals, or fame rankings. Where two opened pages disagree, both readings remain visible.</p>" +
      "<h2>Coverage</h2>" +
      "<p>The wiki currently holds " +
      data.stats.popes +
      " pope entries. Coverage is densest for the eighth to eleventh centuries, together with Peter, Francis, Leo XIV, and the eight popes named in the research brief. Other names on the Holy See tables remain a coverage gap until a later cycle opens a text for them.</p>" +
      "<h2>Related people</h2>" +
      "<ul>" +
      people +
      "</ul>" +
      '<p><a href="#/page/index">Open the wiki index</a> · <a href="#/page/coverage-gap">Read the coverage-gap note</a> · <a href="#/page/official-pope-count">Read the official-count note</a></p>' +
      "</article>";
  }

  function renderMissing(slug) {
    setNav("home");
    document.title = "Not found · The Popes";
    main.innerHTML =
      '<article class="reader"><h1>Page not found</h1><p>No wiki entry matches <code>' +
      escapeHtml(slug || "") +
      '</code>.</p><p><a href="#/">Return to the timeline</a></p></article>';
  }

  function renderSearchResults(query) {
    var q = query.trim().toLowerCase();
    if (!q) {
      searchPanel.hidden = true;
      searchPanel.innerHTML = "";
      return;
    }
    var hits = [];
    Object.keys(data.pages).forEach(function (slug) {
      var page = data.pages[slug];
      if (page.searchText.indexOf(q) !== -1 || page.name.toLowerCase().indexOf(q) !== -1) {
        hits.push(page);
      }
    });
    hits.sort(function (a, b) {
      return a.name.localeCompare(b.name);
    });
    hits = hits.slice(0, 12);
    searchPanel.hidden = false;
    searchPanel.innerHTML =
      '<div class="panel-card">' +
      (hits.length
        ? hits
            .map(function (page) {
              var href = page.isPope ? "#/pope/" + page.slug : "#/page/" + page.slug;
              return (
                '<a class="search-hit" href="' +
                href +
                '"><strong>' +
                escapeHtml(page.name) +
                "</strong><span>" +
                escapeHtml(page.summary || page.title) +
                "</span></a>"
              );
            })
            .join("")
        : '<p class="empty">No wiki page matches that search.</p>') +
      "</div>";
  }

  function render() {
    var route = parseHash();
    header.classList.remove("is-open");
    navToggle.setAttribute("aria-expanded", "false");
    searchPanel.hidden = true;
    if (route.name === "home") {
      document.title = "The Popes";
      renderHome();
    } else if (route.name === "pope") {
      renderPope(route.slug);
    } else if (route.name === "page") {
      renderWikiPage(route.slug);
    } else if (route.name === "acts" || route.name === "concepts" || route.name === "syntheses" || route.name === "sources") {
      renderCollection(route.name);
    } else if (route.name === "about") {
      renderAbout();
    } else {
      renderMissing(route.name);
    }
    main.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }

  if (!data || !data.pages) {
    main.innerHTML = "<p>The site data failed to load.</p>";
    return;
  }

  document.getElementById("skip-link").addEventListener("click", function (event) {
    event.preventDefault();
    main.focus();
  });

  navToggle.addEventListener("click", function () {
    var open = header.classList.toggle("is-open");
    navToggle.setAttribute("aria-expanded", open ? "true" : "false");
  });

  searchInput.addEventListener("input", function () {
    state.query = searchInput.value.trim().toLowerCase();
    renderSearchResults(searchInput.value);
    if (parseHash().name === "home") renderHome();
  });

  searchPanel.addEventListener("click", function () {
    searchPanel.hidden = true;
  });

  window.addEventListener("hashchange", render);
  render();
})();
