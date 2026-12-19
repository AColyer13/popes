#!/usr/bin/env node
"use strict";

const fs = require("fs");
const path = require("path");

const ROOT = path.resolve(__dirname, "..");
const RESEARCH = path.join(ROOT, "research");
const WIKI = path.join(RESEARCH, "wiki");
const SITE_SRC = path.join(ROOT, "site");
const OUT = path.join(ROOT, "_site");

const ALLOWLIST = new Set([
  ".nojekyll",
  "index.html",
  "styles.css",
  "app.js",
  "data.js",
  "favicon.svg",
]);

const FORBIDDEN_NAMES = [
  "findings.tsv",
  "findings-log.md",
  "log.md",
  "program.md",
  "prepare.py",
  "train.py",
  "results.tsv",
  "AGENTS.md",
  "CLAUDE.md",
  "research-brief.md",
];

const RELATED_PEOPLE = new Set(["attila", "augustine-of-canterbury", "reinerus"]);

const ROMAN = {
  i: "I",
  ii: "II",
  iii: "III",
  iv: "IV",
  v: "V",
  vi: "VI",
  vii: "VII",
  viii: "VIII",
  ix: "IX",
  x: "X",
  xi: "XI",
  xii: "XII",
  xiii: "XIII",
  xiv: "XIV",
  xv: "XV",
  xvi: "XVI",
  xvii: "XVII",
  xviii: "XVIII",
  xix: "XIX",
  xx: "XX",
  xxi: "XXI",
  xxii: "XXII",
  xxiii: "XXIII",
};

const EIGHT_OPENED = [
  "leo-i",
  "gregory-i",
  "urban-ii",
  "innocent-iii",
  "alexander-vi",
  "pius-ix",
  "john-xxiii",
  "john-paul-ii",
];

function fail(message) {
  console.error("BUILD ERROR: " + message);
  process.exitCode = 1;
}

function read(file) {
  return fs.readFileSync(file, "utf8");
}

function ensureDir(dir) {
  fs.mkdirSync(dir, { recursive: true });
}

function rmDir(dir) {
  if (fs.existsSync(dir)) {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}

function listMarkdown(dir) {
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir)
    .filter((name) => name.endsWith(".md"))
    .sort()
    .map((name) => path.join(dir, name));
}

function escapeHtml(text) {
  return String(text)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function titleCase(word) {
  if (!word) return "";
  return word.charAt(0).toUpperCase() + word.slice(1);
}

function displayNameFromSlug(slug) {
  if (slug === "stephen-1057") return "Stephen (1057)";
  if (slug === "john-paul-ii") return "John Paul II";
  return slug
    .split("-")
    .map((part) => ROMAN[part] || titleCase(part))
    .join(" ");
}

function centuryOf(year) {
  if (!year || year < 1) return null;
  return Math.floor((year - 1) / 100) + 1;
}

function ordinalCentury(n) {
  if (!n) return "";
  const mod100 = n % 100;
  const mod10 = n % 10;
  let suffix = "th";
  if (mod100 < 11 || mod100 > 13) {
    if (mod10 === 1) suffix = "st";
    else if (mod10 === 2) suffix = "nd";
    else if (mod10 === 3) suffix = "rd";
  }
  return n + suffix;
}

function eraOf(year) {
  if (!year) return "Undated in the wiki";
  if (year < 500) return "Late antiquity";
  if (year < 1000) return "Early Middle Ages";
  if (year < 1300) return "High Middle Ages";
  if (year < 1500) return "Late Middle Ages";
  if (year < 1650) return "Renaissance";
  if (year < 1800) return "Early modern";
  return "Modern";
}

function parseMeta(lines) {
  const meta = {};
  let i = 0;
  if (lines[0] && lines[0].startsWith("# ")) i = 1;
  while (i < lines.length && lines[i].trim() === "") i += 1;
  while (i < lines.length) {
    const line = lines[i];
    const match = line.match(/^- ([^:]+):\s*(.*)$/);
    if (!match) break;
    meta[match[1].trim()] = match[2].trim();
    i += 1;
  }
  return { meta, bodyStart: i };
}

function extractWikiLinks(text) {
  const links = [];
  const re = /\[\[([^\]]+)\]\]/g;
  let match;
  while ((match = re.exec(text))) links.push(match[1].trim());
  return links;
}

function stripMarkdown(text) {
  return String(text)
    .replace(/\[\[([^\]]+)\]\]/g, "$1")
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, "$1")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/\*([^*]+)\*/g, "$1")
    .replace(/^>\s?/gm, "")
    .replace(/^#+\s+/gm, "")
    .replace(/^\s*[-*]\s+/gm, "")
    .replace(/\|/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function inlineMarkdown(text, ctx) {
  const codes = [];
  let out = String(text).replace(/`([^`]+)`/g, (_, code) => {
    const token = "%%CODE" + codes.length + "%%";
    codes.push("<code>" + escapeHtml(code) + "</code>");
    return token;
  });

  out = escapeHtml(out);

  out = out.replace(/\[\[([^\]]+)\]\]/g, (_, slug) => {
    const clean = slug.trim();
    ctx.links.add(clean);
    const href = ctx.hrefFor(clean);
    const label = ctx.labelFor(clean);
    return '<a href="' + href + '">' + escapeHtml(label) + "</a>";
  });

  out = out.replace(/\[([^\]]+)\]\((https?:[^)]+)\)/g, (_, label, url) => {
    return (
      '<a href="' +
      escapeHtml(url) +
      '" rel="noopener noreferrer">' +
      label +
      "</a>"
    );
  });

  out = out.replace(/(^|[\s(])((https?:\/\/)[^\s<]+)/g, (_, pre, url) => {
    const clean = url.replace(/[),.;]+$/, "");
    const trail = url.slice(clean.length);
    return (
      pre +
      '<a href="' +
      clean +
      '" rel="noopener noreferrer">' +
      clean +
      "</a>" +
      trail
    );
  });

  out = out.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
  out = out.replace(/(^|[^*])\*([^*]+)\*(?!\*)/g, "$1<em>$2</em>");

  codes.forEach((html, i) => {
    out = out.replace("%%CODE" + i + "%%", html);
  });
  return out;
}

function isTableDivider(line) {
  return /^\s*\|?\s*:?-{3,}:?\s*(\|\s*:?-{3,}:?\s*)+\|?\s*$/.test(line);
}

function splitTableRow(line) {
  let row = line.trim();
  if (row.startsWith("|")) row = row.slice(1);
  if (row.endsWith("|")) row = row.slice(0, -1);
  return row.split("|").map((cell) => cell.trim());
}

function mdToHtml(markdown, ctx) {
  const lines = String(markdown).replace(/\r\n/g, "\n").split("\n");
  const html = [];
  let i = 0;

  function flushParagraph(buf) {
    if (!buf.length) return;
    html.push("<p>" + inlineMarkdown(buf.join(" "), ctx) + "</p>");
    buf.length = 0;
  }

  while (i < lines.length) {
    const line = lines[i];

    if (line.trim() === "") {
      i += 1;
      continue;
    }

    const heading = line.match(/^(#{1,4})\s+(.*)$/);
    if (heading) {
      const level = heading[1].length;
      html.push(
        "<h" +
          level +
          ">" +
          inlineMarkdown(heading[2], ctx) +
          "</h" +
          level +
          ">"
      );
      i += 1;
      continue;
    }

    if (line.trim().startsWith("|") && i + 1 < lines.length && isTableDivider(lines[i + 1])) {
      const headers = splitTableRow(line);
      i += 2;
      const rows = [];
      while (i < lines.length && lines[i].trim().startsWith("|")) {
        rows.push(splitTableRow(lines[i]));
        i += 1;
      }
      html.push('<div class="table-wrap"><table><thead><tr>');
      headers.forEach((cell) => {
        html.push("<th>" + inlineMarkdown(cell, ctx) + "</th>");
      });
      html.push("</tr></thead><tbody>");
      rows.forEach((row) => {
        html.push("<tr>");
        row.forEach((cell) => {
          html.push("<td>" + inlineMarkdown(cell, ctx) + "</td>");
        });
        html.push("</tr>");
      });
      html.push("</tbody></table></div>");
      continue;
    }

    if (/^\s*[-*]\s+/.test(line)) {
      html.push("<ul>");
      while (i < lines.length && /^\s*[-*]\s+/.test(lines[i])) {
        html.push(
          "<li>" + inlineMarkdown(lines[i].replace(/^\s*[-*]\s+/, ""), ctx) + "</li>"
        );
        i += 1;
      }
      html.push("</ul>");
      continue;
    }

    if (/^\s*>/.test(line)) {
      const quote = [];
      while (i < lines.length && /^\s*>/.test(lines[i])) {
        quote.push(lines[i].replace(/^\s*>\s?/, ""));
        i += 1;
      }
      html.push(
        "<blockquote><p>" + inlineMarkdown(quote.join(" "), ctx) + "</p></blockquote>"
      );
      continue;
    }

    const para = [];
    while (
      i < lines.length &&
      lines[i].trim() !== "" &&
      !/^(#{1,4})\s+/.test(lines[i]) &&
      !/^\s*[-*]\s+/.test(lines[i]) &&
      !/^\s*>/.test(lines[i]) &&
      !(lines[i].trim().startsWith("|") && i + 1 < lines.length && isTableDivider(lines[i + 1]))
    ) {
      para.push(lines[i].trim());
      i += 1;
    }
    flushParagraph(para);
  }

  return html.join("\n");
}

function parseClaims(body) {
  const claims = [];
  const parts = body.split(/^### Claim /m);
  if (parts.length < 2) return claims;
  for (let i = 1; i < parts.length; i += 1) {
    const block = parts[i];
    const idMatch = block.match(/^(\d+)/);
    const status = (block.match(/^- Legacy status:\s*(.+)$/m) || [])[1] || "";
    const locator = (block.match(/^- Locator:\s*(.+)$/m) || [])[1] || "";
    const source = (block.match(/^- Source URL:\s*(.+)$/m) || [])[1] || "";
    const claimMatch = block.match(/- Claim:\s*\n+>\s*([\s\S]*?)(?:\n+- Note:|\n+### |\n+## |$)/);
    const noteMatch = block.match(/- Note:\s*\n+>\s*([\s\S]*?)(?:\n+### |\n+## |$)/);
    claims.push({
      id: idMatch ? idMatch[1] : String(i),
      status: status.replace(/`/g, "").trim(),
      locator: locator.replace(/`/g, "").trim(),
      source: source.replace(/`/g, "").trim(),
      claim: claimMatch ? claimMatch[1].replace(/^>\s?/gm, "").trim() : "",
      note: noteMatch ? noteMatch[1].replace(/^>\s?/gm, "").trim() : "",
    });
  }
  return claims;
}

function firstProse(body) {
  const chunks = body
    .split(/\n{2,}/)
    .map((chunk) => chunk.trim())
    .filter(Boolean);
  const preferred = [];
  const fallback = [];
  for (const chunk of chunks) {
    if (chunk.startsWith("#")) continue;
    if (chunk.startsWith("- ")) continue;
    if (chunk.startsWith(">")) continue;
    if (/^Legacy status is the old/.test(chunk)) continue;
    if (/^No `findings\.tsv`/.test(chunk)) continue;
    const plain = stripMarkdown(chunk);
    if (plain.length <= 40) continue;
    if (/^This is the man|^The brief names|^A reader|^Opened on/.test(plain)) preferred.push(plain);
    else fallback.push(plain);
  }
  const chosen = preferred[0] || fallback[0] || stripMarkdown(body);
  return chosen.length > 280 ? chosen.slice(0, 277).replace(/\s+\S*$/, "") + "…" : chosen;
}

function extractHolySeeYears(text) {
  const years = [];
  const re = /\b\d{1,2}(?:,\d{1,2})?\.[IVXLC]+\.(\d{3,4})\b/g;
  let match;
  while ((match = re.exec(text))) years.push(Number(match[1]));
  return years;
}

function extractParenSpans(text) {
  const spans = [];
  const re = /\((\d{3,4})(?:\.\s*[—–-]+\s*\d{3,4})?\s*[—–-]\s*(\d{3,4})\)/g;
  let match;
  while ((match = re.exec(text))) {
    spans.push([Number(match[1]), Number(match[2])]);
  }
  const dotted = /\((\d{3,4})\.\s*[—–-]+\s*(\d{3,4})\s*[—–-]\s*(\d{3,4})\)/g;
  while ((match = dotted.exec(text))) {
    spans.push([Number(match[1]), Number(match[3])]);
  }
  const single = /\((\d{3,4})\)/g;
  while ((match = single.exec(text))) {
    const year = Number(match[1]);
    if (year >= 64 && year <= 2026) spans.push([year, year]);
  }
  return spans;
}

function extractFrenchYears(text) {
  const years = [];
  const re =
    /\b(?:janvier|février|fevrier|mars|avril|mai|juin|juillet|août|aout|septembre|octobre|novembre|décembre|decembre)\s+(\d{3,4})\b/gi;
  let match;
  while ((match = re.exec(text))) {
    const year = Number(match[1]);
    if (year >= 64 && year <= 2026) years.push(year);
  }
  return years;
}

function extractMonthYears(text) {
  const years = [];
  const patterns = [
    /\b\d{1,2}(?:,\d{1,2})?\.[IVXLC]+\.(\d{3,4})\b/g,
    /\.{2,}[IVXLC]+\.(\d{3,4})\b/g,
    /\b[IVXLC]+\.(\d{3,4})\b/g,
  ];
  for (const re of patterns) {
    let match;
    while ((match = re.exec(text))) {
      const year = Number(match[1]);
      if (year >= 64 && year <= 2026) years.push(year);
    }
  }
  return years;
}

function extractFourDigitYears(text) {
  const years = [];
  const re = /\b(1\d{3}|20[0-2]\d)\b/g;
  let match;
  while ((match = re.exec(text))) {
    const year = Number(match[1]);
    const around = text.slice(Math.max(0, match.index - 16), match.index + 12);
    if (year === 1947 || year === 1340 || year === 1886 || year === 1892) continue;
    if (/20\d{2}-\d{2}-\d{2}/.test(around) || /Opened/.test(around)) continue;
    if (year >= 1000 && year <= 2026) years.push(year);
  }
  return years;
}

function firstUsableSpan(spans) {
  return spans.find(([a, b]) => a >= 64 && b <= 2026 && b >= a && b - a <= 40) || null;
}

function chronologyFromTexts(entityText, synthesisTitle, slug) {
  if (slug === "peter") {
    return {
      startYear: 64,
      endYear: 67,
      sortYear: 1,
      yearsLabel: "End cell 64 or 67; beginning cell empty",
      yearKind: "printed",
    };
  }
  if (slug === "francis") {
    return {
      startYear: 2013,
      endYear: 2025,
      sortYear: 2013,
      yearsLabel: "2013–2025 on the English table; Italian end cell empty",
      yearKind: "printed",
    };
  }
  if (slug === "leo-xiv") {
    return {
      startYear: 2025,
      endYear: null,
      sortYear: 2025,
      yearsLabel: "Beginning 8, 18 May 2025; end cell empty",
      yearKind: "printed",
    };
  }

  const ownSpans = extractParenSpans(entityText);
  const rangeSpan = firstUsableSpan(ownSpans.filter(([a, b]) => a !== b));
  if (rangeSpan) {
    return {
      startYear: rangeSpan[0],
      endYear: rangeSpan[1],
      sortYear: rangeSpan[0],
      yearsLabel: rangeSpan[0] + "–" + rangeSpan[1],
      yearKind: "span",
    };
  }

  const fromTo = entityText.match(
    /from\s+\d{1,2}(?:,\d{1,2})?\.[IVXLC]+\.(\d{3,4})\s+to\s+\d{1,2}(?:,\d{1,2})?\.[IVXLC]+\.(\d{3,4})/i
  );
  if (fromTo) {
    const start = Number(fromTo[1]);
    const end = Number(fromTo[2]);
    return {
      startYear: start,
      endYear: end,
      sortYear: start,
      yearsLabel: start + "–" + end,
      yearKind: "printed",
    };
  }

  const holySeeYears = extractHolySeeYears(entityText);
  const monthYears = extractMonthYears(entityText);
  const frenchYears = extractFrenchYears(entityText);
  const printedYears = holySeeYears.length
    ? holySeeYears
    : monthYears.length
      ? monthYears
      : frenchYears;
  if (printedYears.length) {
    const start = Math.min.apply(null, printedYears);
    const end = Math.max.apply(null, printedYears);
    return {
      startYear: start,
      endYear: end,
      sortYear: start,
      yearsLabel: start === end ? String(start) : start + "–" + end,
      yearKind: "printed",
    };
  }

  const named = extractFourDigitYears(entityText);
  if (named.length) {
    const start = Math.min.apply(null, named);
    const end = Math.max.apply(null, named);
    if (end - start <= 20) {
      return {
        startYear: start,
        endYear: end,
        sortYear: start,
        yearsLabel: start === end ? "Year named: " + start : "Years named: " + start + "–" + end,
        yearKind: "named",
      };
    }
    return {
      startYear: start,
      endYear: start,
      sortYear: start,
      yearsLabel: "Year named: " + start,
      yearKind: "named",
    };
  }

  const singleSpan = firstUsableSpan(ownSpans.filter(([a, b]) => a === b));
  if (singleSpan) {
    return {
      startYear: singleSpan[0],
      endYear: singleSpan[1],
      sortYear: singleSpan[0],
      yearsLabel: String(singleSpan[0]),
      yearKind: "span",
    };
  }

  if (synthesisTitle) {
    const titleSpan = firstUsableSpan(
      extractParenSpans("(" + synthesisTitle + ")").concat(
        (function () {
          const found = [];
          const re = /\b(\d{3,4})\s*[–—-]\s*(\d{3,4})\b/g;
          let match;
          while ((match = re.exec(synthesisTitle))) {
            found.push([Number(match[1]), Number(match[2])]);
          }
          const ofYear = synthesisTitle.match(/\bof\s+(\d{3,4})\b/i);
          if (ofYear) found.push([Number(ofYear[1]), Number(ofYear[1])]);
          return found;
        })()
      )
    );
    if (titleSpan) {
      return {
        startYear: titleSpan[0],
        endYear: titleSpan[1],
        sortYear: titleSpan[0],
        yearsLabel:
          titleSpan[0] === titleSpan[1] ? String(titleSpan[0]) : titleSpan[0] + "–" + titleSpan[1],
        yearKind: "span",
      };
    }
    const titleYears = extractFourDigitYears(synthesisTitle).concat(
      extractHolySeeYears(synthesisTitle)
    );
    if (titleYears.length) {
      const start = Math.min.apply(null, titleYears);
      return {
        startYear: start,
        endYear: start,
        sortYear: start,
        yearsLabel: "Year named: " + start,
        yearKind: "named",
      };
    }
  }

  return {
    startYear: null,
    endYear: null,
    sortYear: 9999,
    yearsLabel: "No reign span printed on this page",
    yearKind: "unknown",
  };
}

function statusTone(status) {
  const text = String(status || "");
  if (/\bKEEP\b/.test(text) && /CONTESTED/.test(text)) return "mixed";
  if (/\bKEEP\b/.test(text)) return "keep";
  if (/CONTESTED/.test(text)) return "contested";
  if (/LEGACY-UNVERIFIED/.test(text)) return "legacy";
  return "plain";
}

function walkFiles(dir, acc) {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walkFiles(full, acc);
    else acc.push(full);
  }
  return acc;
}

function build() {
  const errors = [];
  const pages = {};
  const rawBySlug = {};

  const sources = [
    { dir: path.join(WIKI, "entities"), folder: "entities" },
    { dir: path.join(WIKI, "concepts"), folder: "concepts" },
    { dir: path.join(WIKI, "sources"), folder: "sources" },
    { dir: path.join(WIKI, "syntheses"), folder: "syntheses" },
  ];

  const indexPath = path.join(WIKI, "index.md");
  if (fs.existsSync(indexPath)) {
    sources.push({ dir: null, folder: "index", file: indexPath, slug: "index" });
  }

  const files = [];
  for (const source of sources) {
    if (source.file) {
      files.push(source);
    } else {
      for (const file of listMarkdown(source.dir)) {
        files.push({
          file,
          folder: source.folder,
          slug: path.basename(file, ".md"),
        });
      }
    }
  }

  if (!files.length) {
    errors.push("No wiki markdown files were found.");
  }

  const slugSet = new Set(files.map((item) => item.slug));

  function hrefFor(slug) {
    if (RELATED_PEOPLE.has(slug) || !pages[slug]) {
      const folderGuess = slugSet.has(slug) ? slug : slug;
      if (pages[folderGuess] && pages[folderGuess].isPope) return "#/pope/" + folderGuess;
      return "#/page/" + folderGuess;
    }
    return pages[slug].isPope ? "#/pope/" + slug : "#/page/" + slug;
  }

  function labelFor(slug) {
    if (pages[slug]) return pages[slug].name;
    if (slugSet.has(slug)) return displayNameFromSlug(slug);
    return slug;
  }

  for (const item of files) {
    const raw = read(item.file);
    rawBySlug[item.slug] = raw;
    const lines = raw.replace(/\r\n/g, "\n").split("\n");
    const title = (lines[0] || "").replace(/^#\s+/, "").trim();
    const parsed = parseMeta(lines);
    const body = lines.slice(parsed.bodyStart).join("\n").trim();
    const kind = parsed.meta.Kind || (item.folder === "index" ? "index" : item.folder.replace(/s$/, ""));
    const isPope = item.folder === "entities" && !RELATED_PEOPLE.has(item.slug);
    const name =
      item.folder === "entities"
        ? displayNameFromSlug(item.slug)
        : title || displayNameFromSlug(item.slug);

    pages[item.slug] = {
      slug: item.slug,
      folder: item.folder,
      kind,
      title,
      name,
      isPope,
      evidenceStatus: parsed.meta["Evidence status"] || "",
      statusTone: statusTone(parsed.meta["Evidence status"] || ""),
      rawMeta: parsed.meta,
      body,
      claims: parseClaims(body),
      wikiLinks: extractWikiLinks(raw),
      summary: firstProse(body),
    };
  }

  const ctx = {
    links: new Set(),
    hrefFor,
    labelFor,
  };

  for (const slug of Object.keys(pages)) {
    const page = pages[slug];
    page.html = mdToHtml(page.body, ctx);
    page.summaryHtml = inlineMarkdown(page.summary, ctx);
    page.claims = page.claims.map((claim) => ({
      ...claim,
      claimHtml: inlineMarkdown(claim.claim, ctx),
      noteHtml: inlineMarkdown(claim.note, ctx),
      locatorHtml: inlineMarkdown(claim.locator, ctx),
    }));
    page.searchText = stripMarkdown(
      [page.name, page.title, page.summary, page.body, page.evidenceStatus].join(" ")
    ).toLowerCase();
  }

  const synthesisTitleFor = (slug) => {
    const candidates = [slug + "-dates", slug + "-numbering"];
    for (const candidate of candidates) {
      if (pages[candidate]) return pages[candidate].title;
    }
    return "";
  };

  const popes = [];
  const relatedPeople = [];

  for (const slug of Object.keys(pages).sort()) {
    const page = pages[slug];
    if (page.folder !== "entities") continue;
    const chrono = chronologyFromTexts(rawBySlug[slug], synthesisTitleFor(slug), slug);
    const unlisted =
      /prints no row|has no row for|Neither Holy See table prints a row|has no row for this name/i.test(
        rawBySlug[slug]
      );
    const record = {
      slug,
      name: page.name,
      title: page.title,
      summary: page.summary,
      evidenceStatus: page.evidenceStatus,
      statusTone: page.statusTone,
      startYear: chrono.startYear,
      endYear: chrono.endYear,
      sortYear: chrono.sortYear,
      yearsLabel: chrono.yearsLabel,
      yearKind: chrono.yearKind,
      century: centuryOf(chrono.startYear),
      centuryLabel: chrono.startYear ? ordinalCentury(centuryOf(chrono.startYear)) + " century" : "Undated",
      era: eraOf(chrono.startYear),
      unlisted,
      eightOpened: EIGHT_OPENED.includes(slug),
      relatedSyntheses: page.wikiLinks.filter((link) => pages[link] && pages[link].folder === "syntheses"),
      relatedSources: page.wikiLinks.filter((link) => pages[link] && pages[link].folder === "sources"),
      relatedConcepts: page.wikiLinks.filter((link) => pages[link] && pages[link].folder === "concepts"),
    };
    page.chronology = record;
    if (page.isPope) popes.push(record);
    else relatedPeople.push(record);
  }

  popes.sort((a, b) => a.sortYear - b.sortYear || a.name.localeCompare(b.name));

  const concepts = Object.values(pages)
    .filter((page) => page.folder === "concepts")
    .map((page) => ({
      slug: page.slug,
      name: page.title,
      summary: page.summary,
      evidenceStatus: page.evidenceStatus,
      statusTone: page.statusTone,
    }))
    .sort((a, b) => a.name.localeCompare(b.name));

  const syntheses = Object.values(pages)
    .filter((page) => page.folder === "syntheses")
    .map((page) => ({
      slug: page.slug,
      name: page.title,
      summary: page.summary,
      evidenceStatus: page.evidenceStatus,
      statusTone: page.statusTone,
    }))
    .sort((a, b) => a.name.localeCompare(b.name));

  const sourcePages = Object.values(pages)
    .filter((page) => page.folder === "sources")
    .map((page) => ({
      slug: page.slug,
      name: page.title,
      summary: page.summary,
      evidenceStatus: page.evidenceStatus,
      statusTone: page.statusTone,
    }))
    .sort((a, b) => a.name.localeCompare(b.name));

  const publicPages = {};
  for (const slug of Object.keys(pages)) {
    const page = pages[slug];
    publicPages[slug] = {
      slug: page.slug,
      folder: page.folder,
      kind: page.kind,
      title: page.title,
      name: page.name,
      isPope: page.isPope,
      evidenceStatus: page.evidenceStatus,
      statusTone: page.statusTone,
      summary: page.summary,
      summaryHtml: page.summaryHtml,
      html: page.html,
      claims: page.claims,
      wikiLinks: page.wikiLinks,
      searchText: page.searchText,
      chronology: page.chronology || null,
    };
  }

  const data = {
    site: {
      title: "The Popes",
      subtitle: "A chronological reader of the research wiki",
      liveUrl: "https://acolyer13.github.io/popes/",
    },
    stats: {
      popes: popes.length,
      relatedPeople: relatedPeople.length,
      concepts: concepts.length,
      syntheses: syntheses.length,
      sources: sourcePages.length,
      pages: Object.keys(publicPages).length,
    },
    popes,
    relatedPeople,
    concepts,
    syntheses,
    sources: sourcePages,
    eightOpened: EIGHT_OPENED,
    pages: publicPages,
  };

  if (!popes.length) errors.push("Parsed pope entries are empty.");
  if (!concepts.length) errors.push("Parsed concept entries are empty.");
  if (!syntheses.length) errors.push("Parsed synthesis entries are empty.");
  if (!sourcePages.length) errors.push("Parsed source entries are empty.");

  for (const slug of Object.keys(pages)) {
    const page = pages[slug];
    if (!page.title) errors.push("Entry " + slug + " has an empty title.");
    if (!page.html || !stripMarkdown(page.body)) {
      errors.push("Entry " + slug + " parsed to an empty body.");
    }
    if (page.isPope && !page.summary) {
      errors.push("Pope entry " + slug + " has an empty summary.");
    }
  }

  const unresolved = [];
  for (const slug of Object.keys(pages)) {
    for (const link of pages[slug].wikiLinks) {
      if (!slugSet.has(link) && link !== "log") {
        unresolved.push(slug + " -> [[" + link + "]]");
      }
    }
  }
  if (unresolved.length) {
    errors.push("Unresolved wiki links:\n  " + unresolved.slice(0, 20).join("\n  "));
  }

  for (const slug of ctx.links) {
    if (!slugSet.has(slug) && slug !== "log") {
      errors.push("Rendered link target is missing: " + slug);
    }
  }

  rmDir(OUT);
  ensureDir(OUT);

  const requiredSrc = ["index.html", "styles.css", "app.js", "favicon.svg"];
  for (const name of requiredSrc) {
    const from = path.join(SITE_SRC, name);
    if (!fs.existsSync(from)) errors.push("Missing site source file: site/" + name);
    else fs.copyFileSync(from, path.join(OUT, name));
  }

  fs.writeFileSync(path.join(OUT, ".nojekyll"), "");
  const payload = JSON.stringify(data).replace(/</g, "\\u003c");
  fs.writeFileSync(path.join(OUT, "data.js"), "window.POPES_DATA = " + payload + ";\n");

  const indexHtml = fs.existsSync(path.join(OUT, "index.html"))
    ? read(path.join(OUT, "index.html"))
    : "";
  if (indexHtml) {
    if (!indexHtml.includes('href="./styles.css"')) {
      errors.push("index.html must load styles with a relative ./ path.");
    }
    if (!indexHtml.includes('src="./app.js"') || !indexHtml.includes('src="./data.js"')) {
      errors.push("index.html must load scripts with relative ./ paths.");
    }
    if (/(?:href|src)="\//.test(indexHtml)) {
      errors.push("index.html contains a root-absolute path.");
    }
  }

  if (!fs.existsSync(path.join(OUT, ".nojekyll"))) {
    errors.push("_site/.nojekyll is missing.");
  }

  const emitted = walkFiles(OUT, []);
  for (const file of emitted) {
    const rel = path.relative(OUT, file).split(path.sep).join("/");
    if (!ALLOWLIST.has(rel)) {
      errors.push("Disallowed file in _site/: " + rel);
    }
    const base = path.basename(file);
    if (FORBIDDEN_NAMES.includes(base)) {
      errors.push("Internal lab/log file leaked into _site/: " + rel);
    }
    const text = read(file);
    if (
      /research\/lab|findings\.tsv|findings-log\.md|wiki\/log\.md|program\.md/.test(text) &&
      base !== "data.js"
    ) {
      errors.push("Internal research path leaked into " + rel);
    }
    if (base === "data.js" || base === "index.html" || base === "app.js") {
      if (/research\/lab\/|lab\/prepare\.py|lab\/train\.py/.test(text)) {
        errors.push("Lab path leaked into " + rel);
      }
    }
  }

  for (const name of ALLOWLIST) {
    if (!fs.existsSync(path.join(OUT, name))) {
      errors.push("Allowlisted file missing from _site/: " + name);
    }
  }

  const dataJs = read(path.join(OUT, "data.js"));
  if (!dataJs.startsWith("window.POPES_DATA = ")) {
    errors.push("data.js did not serialize.");
  }
  if (/"pages":\{\}/.test(dataJs)) {
    errors.push("data.js contains an empty pages object.");
  }

  const leftover = [];
  for (const slug of Object.keys(publicPages)) {
    const html = publicPages[slug].html;
    if (/\[\[[^\]]+\]\]/.test(html)) leftover.push(slug + " still contains wiki brackets");
    if (/(^|\n)#{1,4}\s/.test(html)) leftover.push(slug + " still contains markdown headings");
  }
  if (leftover.length) {
    errors.push("Raw markdown leaked into HTML:\n  " + leftover.slice(0, 12).join("\n  "));
  }

  if (errors.length) {
    errors.forEach((message) => fail(message));
    console.error("Validation failed with " + errors.length + " error(s).");
    process.exit(1);
  }

  console.log(
    "Built _site/ with " +
      data.stats.pages +
      " pages, " +
      data.stats.popes +
      " popes, " +
      data.stats.syntheses +
      " syntheses."
  );
  console.log("Validation passed.");
}

build();
