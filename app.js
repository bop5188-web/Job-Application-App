(() => {
  const STORAGE_KEY = "launch27-tracker-v1";
  const STAGES = [
    "Not started",
    "Applied",
    "Recruiter screen",
    "Portfolio review",
    "Hiring manager",
    "Final / onsite",
    "Offer",
    "Rejected",
    "Withdrawn"
  ];

  const state = {
    tab: "internship",
    query: "",
    fit: "all",
    bostonOnly: false,
    industry: "all",
    tracker: loadTracker()
  };

  const els = {
    statsApplied: document.getElementById("stat-applied"),
    statsInterviews: document.getElementById("stat-interviews"),
    statsOffers: document.getElementById("stat-offers"),
    statsWeek: document.getElementById("stat-week"),
    tabs: document.querySelectorAll(".tab"),
    panels: {
      internship: document.getElementById("panel-internship"),
      newgrad: document.getElementById("panel-newgrad"),
      dream: document.getElementById("panel-dream"),
      tracker: document.getElementById("panel-tracker"),
      weekly: document.getElementById("panel-weekly")
    },
    lists: {
      internship: document.getElementById("list-internship"),
      newgrad: document.getElementById("list-newgrad"),
      dream: document.getElementById("list-dream")
    },
    search: document.getElementById("search"),
    fit: document.getElementById("filter-fit"),
    industry: document.getElementById("filter-industry"),
    boston: document.getElementById("filter-boston"),
    trackerBody: document.getElementById("tracker-body"),
    weekApps: document.getElementById("week-apps"),
    exportBtn: document.getElementById("btn-export"),
    importBtn: document.getElementById("btn-import"),
    importFile: document.getElementById("import-file"),
    resetBtn: document.getElementById("btn-reset"),
    countLabels: {
      internship: document.getElementById("count-internship"),
      newgrad: document.getElementById("count-newgrad"),
      dream: document.getElementById("count-dream")
    }
  };

  function loadTracker() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
    } catch {
      return {};
    }
  }

  function saveTracker() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state.tracker));
  }

  function ensureRow(id) {
    if (!state.tracker[id]) {
      state.tracker[id] = {
        applied: false,
        appliedDate: "",
        stage: "Not started",
        offer: "—",
        notes: "",
        weekKey: ""
      };
    }
    return state.tracker[id];
  }

  function weekKey(date = new Date()) {
    const d = new Date(date);
    d.setHours(0, 0, 0, 0);
    d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); // Monday start
    return d.toISOString().slice(0, 10);
  }

  function currentWeekKey() {
    return weekKey(new Date());
  }

  function jobs() {
    return window.LAUNCH27_JOBS || [];
  }

  function industries() {
    return [...new Set(jobs().map((j) => j.industry))].sort();
  }

  function filtered(category) {
    const q = state.query.trim().toLowerCase();
    return jobs().filter((j) => {
      if (j.category !== category) return false;
      if (state.bostonOnly && !j.boston) return false;
      if (state.fit !== "all" && j.fit !== state.fit) return false;
      if (state.industry !== "all" && j.industry !== state.industry) return false;
      if (!q) return true;
      const hay = [j.company, j.industry, j.location, j.why, ...(j.roles || [])]
        .join(" ")
        .toLowerCase();
      return hay.includes(q);
    });
  }

  function fitLabel(fit) {
    return ({ high: "High match", strong: "Strong", good: "Good", stretch: "Dream / stretch" })[
      fit
    ] || fit;
  }

  function renderProfile() {
    const p = window.LAUNCH27_PROFILE;
    if (!p) return;
    document.getElementById("profile-name").textContent = p.name;
    document.getElementById("profile-line").textContent =
      `${p.school} · ${p.focus} · Grad ${p.grad}`;
    const chips = document.getElementById("profile-chips");
    chips.innerHTML = "";
    p.bestRoleFamilies.forEach((r, i) => {
      const span = document.createElement("span");
      span.className = "chip" + (i === 0 ? " orange" : "");
      span.textContent = r;
      chips.appendChild(span);
    });
    const strengths = document.getElementById("profile-strengths");
    strengths.innerHTML = p.strengths.map((s) => `<li>${escapeHtml(s)}</li>`).join("");
  }

  function escapeHtml(str) {
    return String(str)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;");
  }

  function jobCard(job) {
    const row = ensureRow(job.id);
    const article = document.createElement("article");
    article.className = "job";
    article.innerHTML = `
      <div class="job-top">
        <h3 class="job-company">${escapeHtml(job.company)}</h3>
        <div class="job-meta">
          <span class="badge fit-${job.fit}">${fitLabel(job.fit)}</span>
          ${job.boston ? '<span class="badge boston">Boston area</span>' : ""}
          <span class="badge">${escapeHtml(job.industry)}</span>
        </div>
      </div>
      <p class="roles">${escapeHtml(job.roles.join(" · "))}</p>
      <p class="why">${escapeHtml(job.why)}</p>
      <dl class="details">
        <div class="detail"><dt>Location</dt><dd>${escapeHtml(job.location)}</dd></div>
        <div class="detail"><dt>Salary estimate</dt><dd>${escapeHtml(job.salary)}</dd></div>
        <div class="detail"><dt>Typical open window</dt><dd>${escapeHtml(job.openWindow)}</dd></div>
        <div class="detail"><dt>Typical deadline</dt><dd>${escapeHtml(job.deadline)}</dd></div>
      </dl>
      <div class="job-actions">
        <a class="btn btn-primary" href="${escapeHtml(job.careersUrl)}" target="_blank" rel="noopener">Careers page</a>
        <label class="toggle"><input type="checkbox" class="check js-applied" ${row.applied ? "checked" : ""}/> Applied</label>
        <select class="status-select js-stage" aria-label="Interview stage">
          ${STAGES.map((s) => `<option value="${s}" ${row.stage === s ? "selected" : ""}>${s}</option>`).join("")}
        </select>
        <select class="status-select js-offer" aria-label="Offer">
          ${["—", "Pending", "Yes", "No"].map((o) => `<option ${row.offer === o ? "selected" : ""}>${o}</option>`).join("")}
        </select>
      </div>
      <textarea class="notes-input js-notes" placeholder="Notes (contacts, req ID, portfolio link used…)">${escapeHtml(row.notes || "")}</textarea>
    `;

    article.querySelector(".js-applied").addEventListener("change", (e) => {
      const r = ensureRow(job.id);
      r.applied = e.target.checked;
      if (r.applied) {
        r.appliedDate = new Date().toISOString().slice(0, 10);
        r.weekKey = currentWeekKey();
        if (r.stage === "Not started") r.stage = "Applied";
      }
      saveTracker();
      refreshStats();
      if (state.tab === "tracker" || state.tab === "weekly") renderAll();
      else renderCardLists();
    });

    article.querySelector(".js-stage").addEventListener("change", (e) => {
      ensureRow(job.id).stage = e.target.value;
      if (e.target.value === "Applied") ensureRow(job.id).applied = true;
      if (e.target.value === "Offer") ensureRow(job.id).offer = "Yes";
      saveTracker();
      refreshStats();
    });

    article.querySelector(".js-offer").addEventListener("change", (e) => {
      ensureRow(job.id).offer = e.target.value;
      saveTracker();
      refreshStats();
    });

    let notesTimer;
    article.querySelector(".js-notes").addEventListener("input", (e) => {
      clearTimeout(notesTimer);
      notesTimer = setTimeout(() => {
        ensureRow(job.id).notes = e.target.value;
        saveTracker();
      }, 200);
    });

    return article;
  }

  function renderCardLists() {
    ["internship", "newgrad", "dream"].forEach((cat) => {
      const list = els.lists[cat];
      const items = filtered(cat).sort((a, b) => {
        const order = { high: 0, strong: 1, good: 2, stretch: 3 };
        return (order[a.fit] ?? 9) - (order[b.fit] ?? 9) || a.company.localeCompare(b.company);
      });
      els.countLabels[cat].textContent = String(items.length);
      list.innerHTML = "";
      if (!items.length) {
        list.innerHTML = `<p class="empty">No matches — loosen filters.</p>`;
        return;
      }
      items.forEach((job) => list.appendChild(jobCard(job)));
    });
  }

  function renderTracker() {
    const rows = jobs()
      .slice()
      .sort((a, b) => a.company.localeCompare(b.company));
    els.trackerBody.innerHTML = "";
    rows.forEach((job) => {
      const r = ensureRow(job.id);
      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td><strong>${escapeHtml(job.company)}</strong><div style="color:var(--muted);font-size:0.78rem">${job.category}</div></td>
        <td>${escapeHtml(job.roles.join("; "))}</td>
        <td>${escapeHtml(job.industry)}</td>
        <td>${escapeHtml(job.location)}${job.boston ? " 📍" : ""}</td>
        <td>${escapeHtml(job.salary)}</td>
        <td>${escapeHtml(job.openWindow)}</td>
        <td>${escapeHtml(job.deadline)}</td>
        <td><a href="${escapeHtml(job.careersUrl)}" target="_blank" rel="noopener">Open</a></td>
        <td><input type="checkbox" class="check" data-field="applied" ${r.applied ? "checked" : ""}/></td>
        <td>
          <select class="compact-select" data-field="stage">
            ${STAGES.map((s) => `<option ${r.stage === s ? "selected" : ""}>${s}</option>`).join("")}
          </select>
        </td>
        <td>
          <select class="compact-select" data-field="offer">
            ${["—", "Pending", "Yes", "No"].map((o) => `<option ${r.offer === o ? "selected" : ""}>${o}</option>`).join("")}
          </select>
        </td>
        <td><input class="compact-input" data-field="notes" value="${escapeHtml(r.notes || "")}" placeholder="Notes"/></td>
      `;

      tr.querySelectorAll("[data-field]").forEach((input) => {
        const eventName = input.type === "checkbox" || input.tagName === "SELECT" ? "change" : "input";
        input.addEventListener(eventName, () => {
          const row = ensureRow(job.id);
          const field = input.getAttribute("data-field");
          if (field === "applied") {
            row.applied = input.checked;
            if (row.applied) {
              row.appliedDate = new Date().toISOString().slice(0, 10);
              row.weekKey = currentWeekKey();
              if (row.stage === "Not started") row.stage = "Applied";
            }
          } else {
            row[field] = input.value;
          }
          saveTracker();
          refreshStats();
        });
      });

      els.trackerBody.appendChild(tr);
    });
  }

  function renderWeekly() {
    const goals = [
      {
        title: "This week’s goal",
        body: "Apply to 5–8 roles. Prioritize High match + Boston, then Strong, then 1–2 Dream stretch apps.",
        items: [
          "Update portfolio with Sales Gauge (+162% users) + Emerson Hospital case studies",
          "Turn on LinkedIn + Simplify + Built In Boston alerts",
          "Join J&J Global Talent Hub"
        ]
      },
      {
        title: "Aug–Oct 2026 (critical)",
        body: "Big-tech + Boston summer 2027 internship windows open. Treat this as your main push.",
        items: ["Google / Meta / Microsoft / Amazon / Apple", "HubSpot, Wayfair, Toast, Klaviyo", "Liberty, Fidelity, Santander"]
      },
      {
        title: "Nov 2026–Feb 2027",
        body: "Agency, media, and later Boston corporate cycles + keep interviewing.",
        items: ["IDEO / PA Consulting", "NBCU / Spotify media tracks", "Follow up on rolling apps"]
      },
      {
        title: "Mar–May 2027",
        body: "New-grad full-time push while finishing senior year.",
        items: ["Convert internship if possible", "Boston new-grad design/analyst roles", "Consulting campus deadlines if still open"]
      }
    ];

    const wrap = document.getElementById("weekly-goals");
    wrap.innerHTML = goals
      .map(
        (g) => `
      <div class="week-card">
        <h3>${g.title}</h3>
        <p>${g.body}</p>
        <ul>${g.items.map((i) => `<li>${escapeHtml(i)}</li>`).join("")}</ul>
      </div>`
      )
      .join("");

    const wk = currentWeekKey();
    const appliedThisWeek = jobs().filter((j) => ensureRow(j.id).weekKey === wk && ensureRow(j.id).applied);
    els.weekApps.innerHTML = "";
    if (!appliedThisWeek.length) {
      els.weekApps.innerHTML = `<p class="empty">No applications logged this week yet. Mark Applied on any role to track it here.</p>`;
      return;
    }
    appliedThisWeek.forEach((job) => {
      const r = ensureRow(job.id);
      const div = document.createElement("div");
      div.className = "week-card";
      div.innerHTML = `
        <h3>${escapeHtml(job.company)}</h3>
        <p>${escapeHtml(job.roles[0])}</p>
        <p style="margin-top:0.5rem"><strong>Stage:</strong> ${escapeHtml(r.stage)} · <strong>Applied:</strong> ${escapeHtml(r.appliedDate || "—")}</p>
      `;
      els.weekApps.appendChild(div);
    });
  }

  function refreshStats() {
    const all = jobs().map((j) => ensureRow(j.id));
    const applied = all.filter((r) => r.applied || !["Not started", "Withdrawn"].includes(r.stage)).length;
    const interviews = all.filter((r) =>
      ["Recruiter screen", "Portfolio review", "Hiring manager", "Final / onsite"].includes(r.stage)
    ).length;
    const offers = all.filter((r) => r.offer === "Yes" || r.stage === "Offer").length;
    const week = all.filter((r) => r.weekKey === currentWeekKey() && r.applied).length;
    els.statsApplied.textContent = String(applied);
    els.statsInterviews.textContent = String(interviews);
    els.statsOffers.textContent = String(offers);
    els.statsWeek.textContent = String(week);
  }

  function setTab(tab) {
    state.tab = tab;
    els.tabs.forEach((t) => t.classList.toggle("active", t.dataset.tab === tab));
    Object.entries(els.panels).forEach(([key, panel]) => {
      panel.classList.toggle("active", key === tab);
    });
    const showFilters = ["internship", "newgrad", "dream"].includes(tab);
    document.getElementById("filters-bar").style.display = showFilters ? "flex" : "none";
    if (tab === "tracker") renderTracker();
    if (tab === "weekly") renderWeekly();
  }

  function renderAll() {
    renderCardLists();
    if (state.tab === "tracker") renderTracker();
    if (state.tab === "weekly") renderWeekly();
    refreshStats();
  }

  function exportCsv() {
    const headers = [
      "Company",
      "Best role(s) for HCDD",
      "Category",
      "Industry",
      "Location",
      "Salary estimate",
      "Typical application opening window",
      "Typical deadline",
      "Official careers page",
      "Fit",
      "Applied",
      "Applied date",
      "Interview stages",
      "Offer",
      "Notes"
    ];
    const lines = [headers.join(",")];
    jobs().forEach((job) => {
      const r = ensureRow(job.id);
      const row = [
        job.company,
        job.roles.join(" | "),
        job.category,
        job.industry,
        job.location,
        job.salary,
        job.openWindow,
        job.deadline,
        job.careersUrl,
        job.fit,
        r.applied ? "Yes" : "No",
        r.appliedDate || "",
        r.stage,
        r.offer,
        r.notes || ""
      ].map((cell) => `"${String(cell).replaceAll('"', '""')}"`);
      lines.push(row.join(","));
    });
    const blob = new Blob([lines.join("\n")], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `launch27-applications-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  function exportJson() {
    const blob = new Blob([JSON.stringify(state.tracker, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `launch27-tracker-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  function populateIndustryFilter() {
    industries().forEach((ind) => {
      const opt = document.createElement("option");
      opt.value = ind;
      opt.textContent = ind;
      els.industry.appendChild(opt);
    });
  }

  function bind() {
    els.tabs.forEach((tab) => tab.addEventListener("click", () => setTab(tab.dataset.tab)));
    els.search.addEventListener("input", (e) => {
      state.query = e.target.value;
      renderCardLists();
    });
    els.fit.addEventListener("change", (e) => {
      state.fit = e.target.value;
      renderCardLists();
    });
    els.industry.addEventListener("change", (e) => {
      state.industry = e.target.value;
      renderCardLists();
    });
    els.boston.addEventListener("change", (e) => {
      state.bostonOnly = e.target.checked;
      renderCardLists();
    });
    els.exportBtn.addEventListener("click", () => {
      exportCsv();
      exportJson();
    });
    els.importBtn.addEventListener("click", () => els.importFile.click());
    els.importFile.addEventListener("change", async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      try {
        const text = await file.text();
        const data = JSON.parse(text);
        state.tracker = data;
        saveTracker();
        renderAll();
        alert("Tracker progress imported.");
      } catch {
        alert("Could not import that file. Use a Launch27 JSON backup.");
      }
      e.target.value = "";
    });
    els.resetBtn.addEventListener("click", () => {
      if (confirm("Clear all Applied / stage / notes progress? Job list stays.")) {
        state.tracker = {};
        saveTracker();
        renderAll();
      }
    });
  }

  function init() {
    renderProfile();
    populateIndustryFilter();
    bind();
    setTab("internship");
    renderAll();
  }

  init();
})();
