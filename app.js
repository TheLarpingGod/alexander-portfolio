(function () {
  "use strict";

  var contentMap = window.PORTFOLIO_CONTENT || {};
  var lang = window.PORTFOLIO_LANG || "ru";
  var data = contentMap[lang] || contentMap.ru;
  var root = document.getElementById("app");

  if (!data || !root) {
    return;
  }

  var ICONS = {
    github:
      '<svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27s1.36.09 2 .27c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8Z"/></svg>',
    mail:
      '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="1.5" y="3" width="13" height="10" rx="1.2"/><path d="m2 3.75 6 4.5 6-4.5"/></svg>',
    telegram:
      '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14.5 1.5 1.5 7l5 2.5L9 14.5l5.5-13Z"/><path d="M6.5 9.5 14.5 1.5"/></svg>',
    external:
      '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6.5 3.5H3.5a1 1 0 0 0-1 1v8a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1v-3"/><path d="M9.5 2.5h4v4"/><path d="M7 9l6.5-6.5"/></svg>'
  };

  function resolveTelegram(header) {
    if (!header) {
      return null;
    }
    var rawUsername = String(header.telegramUsername || "").trim();
    var cleanUsername = rawUsername.replace(/^@+/, "");
    var rawUrl = String(header.telegramUrl || "").trim();
    var url = rawUrl || (cleanUsername ? "https://t.me/" + cleanUsername : "");
    if (!url) {
      return null;
    }
    var label = cleanUsername ? "@" + cleanUsername : rawUrl.replace(/^https?:\/\//i, "");
    return {
      url: url,
      label: label
    };
  }

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) {
      node.className = className;
    }
    if (typeof text === "string" && text.length > 0) {
      node.textContent = text;
    }
    return node;
  }

  function createIconSpan(svgMarkup) {
    var span = document.createElement("span");
    span.innerHTML = svgMarkup;
    return span.firstChild;
  }

  function createTagsList(tags) {
    if (!Array.isArray(tags) || tags.length === 0) {
      return null;
    }
    var list = el("ul", "tag-list");
    for (var i = 0; i < tags.length; i += 1) {
      list.appendChild(el("li", "tag", tags[i]));
    }
    return list;
  }

  function createRepoLink(url, label) {
    if (!url) {
      return null;
    }
    var wrap = el("div", "project-links");
    var link = el("a", "repo-link", label);
    link.href = url;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.appendChild(createIconSpan(ICONS.external));
    wrap.appendChild(link);
    return wrap;
  }

  function createMediaBlock(mediaItems) {
    if (!Array.isArray(mediaItems) || mediaItems.length === 0) {
      return null;
    }

    var grid = el("div", "project-media");
    var added = 0;

    for (var i = 0; i < mediaItems.length; i += 1) {
      var item = mediaItems[i];
      if (!item || !item.src) {
        continue;
      }

      var figure = el("figure", "media-figure");

      if (item.type === "video") {
        var video = document.createElement("video");
        video.src = item.src;
        video.controls = true;
        video.preload = "metadata";
        if (item.poster) {
          video.poster = item.poster;
        }
        if (item.alt) {
          video.setAttribute("aria-label", item.alt);
        }
        figure.appendChild(video);
      } else {
        var img = document.createElement("img");
        img.src = item.src;
        img.alt = item.alt || "";
        img.loading = "lazy";
        figure.appendChild(img);
      }

      if (item.caption) {
        figure.appendChild(el("figcaption", "media-caption", item.caption));
      }

      grid.appendChild(figure);
      added += 1;
    }

    return added > 0 ? grid : null;
  }

  function renderHeader() {
    var header = el("header", "site-header");
    header.appendChild(el("h1", "site-title", data.header.name));
    header.appendChild(el("p", "site-tagline", data.header.tagline));

    var actions = el("div", "header-actions");

    var ghBtn = el("a", "action-btn");
    ghBtn.href = data.header.githubUrl;
    ghBtn.target = "_blank";
    ghBtn.rel = "noopener noreferrer";
    ghBtn.appendChild(createIconSpan(ICONS.github));
    ghBtn.appendChild(document.createTextNode(data.ui.actions.github));
    actions.appendChild(ghBtn);

    var mailBtn = el("button", "action-btn");
    mailBtn.type = "button";
    mailBtn.setAttribute("aria-live", "polite");
    mailBtn.setAttribute("title", data.ui.actions.copyEmail);
    mailBtn.appendChild(createIconSpan(ICONS.mail));
    var mailLabel = el("span", "", data.header.email);
    mailBtn.appendChild(mailLabel);
    bindCopyAction([mailBtn], data.header.email, mailLabel, data.header.email, data.ui.actions.copied);
    actions.appendChild(mailBtn);

    var telegram = resolveTelegram(data.header);
    if (telegram) {
      var tgBtn = el("a", "action-btn");
      tgBtn.href = telegram.url;
      tgBtn.target = "_blank";
      tgBtn.rel = "noopener noreferrer";
      tgBtn.appendChild(createIconSpan(ICONS.telegram));
      tgBtn.appendChild(document.createTextNode(data.ui.actions.telegram));
      actions.appendChild(tgBtn);
    }

    header.appendChild(actions);
    return header;
  }

  function renderSection(id, titleText) {
    var section = el("section", "section");
    section.id = id;
    section.setAttribute("aria-labelledby", id + "-heading");

    var heading = el("h2", "section-title", titleText);
    heading.id = id + "-heading";
    section.appendChild(heading);

    return section;
  }

  function renderAbout() {
    var section = renderSection("about", data.ui.sections.about);
    var paragraphs = data.about.paragraphs || [];
    for (var i = 0; i < paragraphs.length; i += 1) {
      section.appendChild(el("p", "about-text", paragraphs[i]));
    }
    return section;
  }

  function getStatusVariant(statusText) {
    var normalized = String(statusText || "").toLowerCase();
    if (normalized.indexOf("приват") !== -1 || normalized.indexOf("private") !== -1) {
      return "private";
    }
    if (normalized.indexOf("ядро готово") !== -1 || normalized.indexOf("готово") !== -1 || normalized.indexOf("ready") !== -1) {
      return "ready";
    }
    return "wip";
  }

  function renderProjectCard(project) {
    var card = el("article", "project-card");

    var header = el("div", "project-header");
    header.appendChild(el("h3", "project-title", project.title));
    if (project.status) {
      var statusBadge = el("span", "project-status", project.status);
      statusBadge.setAttribute("data-status", getStatusVariant(project.status));
      header.appendChild(statusBadge);
    }
    card.appendChild(header);

    var tags = createTagsList(project.tags);
    if (tags) {
      card.appendChild(tags);
    }

    if (project.description) {
      card.appendChild(el("p", "project-description", project.description));
    }

    if (project.challenge) {
      var challenge = el("div", "project-challenge");
      challenge.appendChild(el("span", "project-block-label", data.ui.projectLabels.challenge));
      challenge.appendChild(el("p", "project-challenge-text", project.challenge));
      card.appendChild(challenge);
    }

    if (Array.isArray(project.metrics) && project.metrics.length > 0) {
      var metricsWrap = el("div", "project-metrics");
      metricsWrap.appendChild(el("span", "project-block-label", data.ui.projectLabels.metrics));

      var metricsGrid = el("ul", "metrics-grid");
      for (var i = 0; i < project.metrics.length; i += 1) {
        var metric = project.metrics[i];
        var item = el("li", "metric-item");
        item.appendChild(el("span", "metric-value", metric.value));
        item.appendChild(el("span", "metric-label", metric.label));
        metricsGrid.appendChild(item);
      }
      metricsWrap.appendChild(metricsGrid);

      if (project.metricsNote) {
        metricsWrap.appendChild(el("p", "metrics-note", project.metricsNote));
      }

      card.appendChild(metricsWrap);
    }

    var mediaBlock = createMediaBlock(project.media);
    if (mediaBlock) {
      card.appendChild(mediaBlock);
    }

    var repoLink = createRepoLink(project.repoUrl, data.ui.projectLabels.repo);
    if (repoLink) {
      card.appendChild(repoLink);
    }

    return card;
  }

  function renderProjects() {
    var section = renderSection("projects", data.ui.sections.projects);
    var list = el("div", "projects-list");

    var projects = data.projects || [];
    for (var i = 0; i < projects.length; i += 1) {
      list.appendChild(renderProjectCard(projects[i]));
    }
    section.appendChild(list);

    var other = data.otherProjects || [];
    if (other.length > 0) {
      section.appendChild(el("h3", "subsection-title", data.ui.sections.otherProjects));
      var otherList = el("div", "other-list");

      for (var j = 0; j < other.length; j += 1) {
        var entry = other[j];
        var row = el("article", "other-item");

        var rowHeader = el("div", "other-header");
        rowHeader.appendChild(el("h4", "other-title", entry.title));
        var rowTags = createTagsList(entry.tags);
        if (rowTags) {
          rowHeader.appendChild(rowTags);
        }
        row.appendChild(rowHeader);

        if (entry.description) {
          row.appendChild(el("p", "other-description", entry.description));
        }

        var rowRepo = createRepoLink(entry.repoUrl, data.ui.projectLabels.repo);
        if (rowRepo) {
          row.appendChild(rowRepo);
        }

        otherList.appendChild(row);
      }

      section.appendChild(otherList);
    }

    return section;
  }

  function renderSkills() {
    var section = renderSection("skills", data.ui.sections.skills);
    var list = el("ul", "skills-list");

    var skills = data.skills || [];
    for (var i = 0; i < skills.length; i += 1) {
      list.appendChild(el("li", "skill-item", skills[i]));
    }

    section.appendChild(list);
    return section;
  }

  function copyText(text, onDone) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(onDone, function () {
        fallbackCopy(text, onDone);
      });
      return;
    }
    fallbackCopy(text, onDone);
  }

  function fallbackCopy(text, onDone) {
    var area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.left = "-9999px";
    document.body.appendChild(area);
    area.select();
    try {
      document.execCommand("copy");
      onDone();
    } catch (_err) {
      // Игнорируем ошибку, если буфер обмена заблокирован окружением
    }
    document.body.removeChild(area);
  }

  function bindCopyAction(triggers, textToCopy, labelTarget, defaultLabel, copiedLabel) {
    var copyTimer = null;
    function handleCopy() {
      copyText(textToCopy, function () {
        labelTarget.textContent = copiedLabel;
        if (copyTimer) {
          clearTimeout(copyTimer);
        }
        copyTimer = setTimeout(function () {
          labelTarget.textContent = defaultLabel;
        }, 1800);
      });
    }
    for (var i = 0; i < triggers.length; i += 1) {
      triggers[i].addEventListener("click", handleCopy);
    }
  }

  function renderContacts() {
    var section = renderSection("contacts", data.ui.sections.contacts);
    var list = el("ul", "contacts-list");

    var ghRow = el("li", "contact-row");
    ghRow.appendChild(el("span", "contact-label", data.ui.actions.github));
    var ghVal = el("span", "contact-value");
    var ghLink = el("a", "contact-link", data.header.githubLabel);
    ghLink.href = data.header.githubUrl;
    ghLink.target = "_blank";
    ghLink.rel = "noopener noreferrer";
    ghVal.appendChild(ghLink);
    ghRow.appendChild(ghVal);
    list.appendChild(ghRow);

    var mailRow = el("li", "contact-row");
    mailRow.appendChild(el("span", "contact-label", data.ui.actions.email));
    var mailVal = el("span", "contact-value");
    var mailCopyLink = el("button", "contact-link contact-link-btn", data.header.email);
    mailCopyLink.type = "button";
    mailCopyLink.setAttribute("title", data.ui.actions.copyEmail);
    mailVal.appendChild(mailCopyLink);

    var copyBtn = el("button", "copy-btn", data.ui.actions.copyEmail);
    copyBtn.type = "button";
    copyBtn.setAttribute("aria-live", "polite");
    bindCopyAction([mailCopyLink, copyBtn], data.header.email, copyBtn, data.ui.actions.copyEmail, data.ui.actions.copied);
    mailVal.appendChild(copyBtn);
    mailRow.appendChild(mailVal);
    list.appendChild(mailRow);

    var telegram = resolveTelegram(data.header);
    if (telegram) {
      var tgRow = el("li", "contact-row");
      tgRow.appendChild(el("span", "contact-label", data.ui.actions.telegram));
      var tgVal = el("span", "contact-value");
      var tgLink = el("a", "contact-link", telegram.label);
      tgLink.href = telegram.url;
      tgLink.target = "_blank";
      tgLink.rel = "noopener noreferrer";
      tgVal.appendChild(tgLink);
      tgRow.appendChild(tgVal);
      list.appendChild(tgRow);
    }

    section.appendChild(list);

    if (data.contacts && data.contacts.note) {
      section.appendChild(el("p", "contacts-note", data.contacts.note));
    }

    return section;
  }

  function mount() {
    if (data.meta && data.meta.title) {
      document.title = data.meta.title;
    }

    var skipLink = document.querySelector(".skip-link");
    if (skipLink && data.ui && data.ui.skipToContent) {
      skipLink.textContent = data.ui.skipToContent;
    }

    root.innerHTML = "";
    root.appendChild(renderHeader());

    var main = el("main");
    main.id = "main";
    main.appendChild(renderAbout());
    main.appendChild(renderProjects());
    main.appendChild(renderSkills());
    main.appendChild(renderContacts());

    root.appendChild(main);
  }

  mount();
})();
