/* GROWleads Signale – rendert data/latest.json (vom Tagesscan erzeugt) auf Deutsch oder Englisch. */
(function () {
  "use strict";

  const T = {
    de: {
      tab_today: "Heute", tab_scan: "Monats-Scan", tab_rules: "Regeln",
      eyebrow: "Monthly Freedom Income · Signale", title: "Strikepreise & Put-Ideen",
      stamp: (d, t) => `Stand ${d} · Schlusskurse vom ${t} (verzögert)`,
      k_green: (m) => `grüne Monatskerzen ${m}`, k_stocks: "Aktien regelkonform", k_etfs: "ETFs regelkonform", k_ideas: "Put-Ideen heute",
      near_title: "Am nächsten an der Unterstützung",
      near_note: "Hier passt ein Put am ehesten – je näher der Kurs an der Unterstützung, desto besser das Chance-Risiko.",
      strong_title: "Stärkste grüne Monatskerzen", col_month_change: "Kurs im Monat", col_volume: "Volumen", col_score: "Stärke",
      strong_note: "Rangliste nach Stärke: Volumen über dem Schnitt der 20 Vormonate (in %) plus Kursplus des Monats. ★ = auch im GROWleads-Scan. Quartal = letzte abgeschlossene Quartalskerze (nur Hinweis).",
      ideas_title: "Put-Ideen aus der Optionskette", no_ideas: "Heute keine Put-Idee, die alle Regeln erfüllt.",
      idea_line: (i) => `Geld ${n(i.bid)} / Brief ${n(i.ask)} · Delta ≈ ${n(Math.abs(i.delta_est))} · ${n(i.distance_pct, 1)} % unter Kurs · ≈ ${n(i.annual_pct, 1)} % p. a.`,
      table_title: "Strikepreise für Aktien und ETFs", search: "Ticker suchen", all_assets: "Aktien & ETFs", stocks: "Aktien", etfs: "ETFs",
      all_status: "Alle Status", max_dist: "Abstand bis", only_gl: "nur GROWleads-Signal",
      col_value: "Wert", col_close: "Kurs", col_strike: "Strike höchstens", col_gerold: "Gerold (Tief Monatskerze)", col_reason: "Ausgeschlossen, weil",
      excl_title: (m) => `UpVolume ${m}, aber ausgeschlossen`,
      excl_note: "Grüne Monatskerze, aber mindestens eine Regel ist nicht erfüllt – nur zur Beobachtung, kein Put. Sortiert nach Abstand zur Unterstützung.",
      reason: { uptrend_18m: "kein Aufwärtstrend über 18 Monate", monthly_strength: "keine Stärke (Volumen über Schnitt + Kursplus)", earnings_beats: "Quartalszahlen nicht 4× übertroffen", pe_trailing: "KGV zu hoch", pe_forward: "KGV zu hoch",
        support_zone: "keine passende Unterstützung", rich_premium: "Prämie zu niedrig", spread: "Optionskette zu dünn", open_interest: "Optionskette zu dünn",
        volume: "Optionskette zu dünn", delta: "kein Put mit passendem Delta", break_even: "kein Put mit passendem Abstand", other: "weitere Regel nicht erfüllt" },
      col_support: "Unterstützung", col_dist: "Abstand", col_status: "Status",
      col_quarter: "Quartal", qc: { green: "grün", red: "rot", none: "ohne Farbsignal", unavailable: "nicht prüfbar" }, prov: "vorläufig",
      sym_title: (m, n) => `Gerolds Symbolliste: grüne Monatskerzen ${m} (${n} Werte)`,
      sym_note: "Zusätzliche Aktien und ETFs aus Gerolds Liste (Russell 2000, S&P 500, Auswahl). Nur Beobachtung: aus Kursen berechnet, ohne Optionskette – Laufzeit, Delta und Prämie selbst prüfen.",
      sym_group: (g, v) => `${g}: ${v.green} grün · ${v.red} rot · ${v.total} Werte`,
      groups: { all: "Alle Gruppen", sp500: "S&P 500", russell2000: "Russell 2000", selected: "Auswahl", etf: "ETF" },
      sym_marked: (l) => `In der Liste grün markiert: ${l}`, month_word: "Monat",
      stock: "Aktie", etf: "ETF", src_gl: "Signal: GROWleads", src_calc: "Signal aus Kursen berechnet",
      status: { check_put: "Put prüfen", wait_pullback: "Rücksetzer abwarten", wait_trend: "Trend abwarten", confirm_breakout: "Ausbruch bestätigen", wait: "Abwarten" },
      table_note: (s, e) => `Nicht gelistet: ${s} Werte mit gebrochener Unterstützung, ${e} durch andere Regeln ausgeschlossen. Strike höchstens = Unterstützung minus Sicherheitsabstand (tiefer erlaubt, höher nicht). Gerold = Tief der grünen Monatskerze, Verfall zum Monatsende (Variante nach Gerold). ★ = Signal direkt von GROWleads.`,
      none: "Keine Werte für diese Filter.",
      scan_title: (m) => `GROWleads Monats-Scan ${m}`,
      scan_note: "Institutionelles Volumen auf Monatsbasis: Grün = UpVolume, Rot = DownVolume. Puts nur auf grüne Werte, Strike unter der Unterstützung.",
      scan_up: "Grüne Monatskerze (UpVolume)", scan_down: "Rote Monatskerze (DownVolume) – keine neuen Puts",
      levels: "Unterstützungen laut GROWleads", level_line: (l) => `Strike bei ${n(l.low)}${l.high !== l.low ? "–" + n(l.high) : ""} gut unterstützt`,
      rules_title: "Die Regeln dahinter",
      rules: (r) => [
        "GROWleads-Regel: nur Aktien und ETFs mit grüner Monatskerze bei erhöhtem Volumen (UpVolume im letzten abgeschlossenen Monat) – gilt für jeden Put, auch für einen Kontrakt. ETFs bevorzugt.",
        "Stärke-Regel (Gerold, 15.12.2026): Eine Put-Idee nur, wenn die letzte Monatskerze Stärke zeigt – Volumen über dem Monatsschnitt UND Kursplus im Monat. Alles andere ist kein Trade.",
        "Quartalskerze: Das letzte abgeschlossene Quartal wird nach derselben Regel eingefärbt – nur als Hinweis. Für einen Put zählt allein die grüne Monatskerze.",
        "Status je Kerze: grün oder rot (Kurs höher oder tiefer bei erhöhtem Volumen), ohne Farbsignal, vorläufig (Kerze läuft noch, mit Datum), nicht prüfbar (Daten fehlen).",
        `Strike höchstens: GROWleads-Chartmarke, sonst berechnete Unterstützung minus ${n(r.margin_pct, 0)} %.`,
        `Cash-gesicherte Puts verkaufen (Limit-Order): Laufzeit ${r.dte_min}–${r.dte_max} Tage · |Delta| ${n(r.delta_min)}–${n(r.delta_max)} · Geld-Brief-Spanne höchstens ${n(r.spread_pct, 0)} % der Mitte.`,
        "Keine Quartalszahlen vor dem Verfall. Andienung muss gewollt sein – nur Werte, die man zu diesem Preis gern hätte.",
        "Limit in der Mitte zwischen Geld und Brief, nie unter dem Geldkurs. Rollen nur als Kombi-Order mit Gutschrift.",
      ],
      aim: "Ziel: regelmäßiges monatliches Einkommen mit cash-gesicherten Puts.",
      disclaimer_h: "Haftungshinweis",
      disclaimer: "Nur Bildungsinhalte, keine Anlageberatung oder Empfehlung. Die Watchlist ist reine Recherche, keine Prognose. Aktien können an Wert verlieren; Optionshandel birgt erhebliche Verlustrisiken. Kurse verzögert aus kostenlosen Quellen, Delta geschätzt – vor jeder Order im Broker prüfen. Eigene Recherche betreiben, ggf. zugelassene Finanzberatung hinzuziehen.",
      imprint_h: "Impressum", load_error: "Daten konnten nicht geladen werden.",
    },
    en: {
      tab_today: "Today", tab_scan: "Monthly scan", tab_rules: "Rules",
      eyebrow: "Monthly Freedom Income · Signals", title: "Strike prices & put ideas",
      stamp: (d, t) => `As of ${d} · closing prices of ${t} (delayed)`,
      k_green: (m) => `green monthly candles ${m}`, k_stocks: "stocks within the rules", k_etfs: "ETFs within the rules", k_ideas: "put ideas today",
      near_title: "Closest to support",
      near_note: "This is where a put fits best – the closer the price is to support, the better the risk/reward.",
      strong_title: "Strongest green monthly candles", col_month_change: "Price in month", col_volume: "Volume", col_score: "Strength",
      strong_note: "Ranked by strength: volume above the 20-month average (in %) plus the month's price gain. ★ = also in the GROWleads scan. Quarter = last completed quarterly candle (information only).",
      ideas_title: "Put ideas from the option chain", no_ideas: "No put idea meets all rules today.",
      idea_line: (i) => `Bid ${n(i.bid)} / Ask ${n(i.ask)} · delta ≈ ${n(Math.abs(i.delta_est))} · ${n(i.distance_pct, 1)} % below price · ≈ ${n(i.annual_pct, 1)} % p.a.`,
      table_title: "Strike prices for stocks and ETFs", search: "Search ticker", all_assets: "Stocks & ETFs", stocks: "Stocks", etfs: "ETFs",
      all_status: "All statuses", max_dist: "Distance up to", only_gl: "GROWleads signal only",
      col_value: "Symbol", col_close: "Price", col_strike: "Max. strike", col_gerold: "Gerold (monthly candle low)", col_reason: "Excluded because",
      excl_title: (m) => `UpVolume ${m}, but excluded`,
      excl_note: "Green monthly candle, but at least one rule is not met – watch only, no put. Sorted by distance to support.",
      reason: { uptrend_18m: "no 18-month uptrend", monthly_strength: "no strength (volume above average + price gain)", earnings_beats: "earnings not beaten 4×", pe_trailing: "P/E too high", pe_forward: "P/E too high",
        support_zone: "no suitable support", rich_premium: "premium too low", spread: "option chain too thin", open_interest: "option chain too thin",
        volume: "option chain too thin", delta: "no put with suitable delta", break_even: "no put with suitable distance", other: "another rule not met" },
      col_support: "Support", col_dist: "Distance", col_status: "Status",
      col_quarter: "Quarter", qc: { green: "green", red: "red", none: "no colour signal", unavailable: "not checkable" }, prov: "provisional",
      sym_title: (m, n) => `Gerold's symbol list: green monthly candles ${m} (${n} symbols)`,
      sym_note: "Additional stocks and ETFs from Gerold's list (Russell 2000, S&P 500, selection). Watch only: computed from prices, without option chain – check expiry, delta and premium yourself.",
      sym_group: (g, v) => `${g}: ${v.green} green · ${v.red} red · ${v.total} symbols`,
      groups: { all: "All groups", sp500: "S&P 500", russell2000: "Russell 2000", selected: "Selection", etf: "ETF" },
      sym_marked: (l) => `Marked green in the list: ${l}`, month_word: "month",
      stock: "Stock", etf: "ETF", src_gl: "Signal: GROWleads", src_calc: "Signal computed from prices",
      status: { check_put: "Check put", wait_pullback: "Wait for pullback", wait_trend: "Wait for trend", confirm_breakout: "Confirm breakout", wait: "Wait" },
      table_note: (s, e) => `Not listed: ${s} with broken support, ${e} excluded by other rules. Max. strike = support minus safety margin (lower is fine, higher is not). Gerold = low of the green monthly candle, expiry at month end (Gerold's variant). ★ = signal straight from GROWleads.`,
      none: "No values for these filters.",
      scan_title: (m) => `GROWleads monthly scan ${m}`,
      scan_note: "Institutional volume on a monthly basis: green = UpVolume, red = DownVolume. Puts only on green values, strike below support.",
      scan_up: "Green monthly candle (UpVolume)", scan_down: "Red monthly candle (DownVolume) – no new puts",
      levels: "Support according to GROWleads", level_line: (l) => `well supported at strike ${n(l.low)}${l.high !== l.low ? "–" + n(l.high) : ""}`,
      rules_title: "The rules behind it",
      rules: (r) => [
        "GROWleads rule: only stocks and ETFs with a green monthly candle on higher volume (UpVolume in the last completed month) – applies to every put, even a single contract. ETFs preferred.",
        "Strength rule (Gerold, 15.12.2026): a put idea only when the last monthly candle shows strength – volume above the monthly average AND a price gain in the month. Everything else is no trade.",
        "Quarterly candle: the last completed quarter is coloured by the same rule – for information only. A put requires the green monthly candle.",
        "Status per candle: green or red (price higher or lower on increased volume), no colour signal, provisional (candle still running, with date), not checkable (data missing).",
        `Max. strike: GROWleads chart level, otherwise computed support minus ${n(r.margin_pct, 0)} %.`,
        `Sell cash-secured puts (limit order): ${r.dte_min}–${r.dte_max} days to expiry · |delta| ${n(r.delta_min)}–${n(r.delta_max)} · bid-ask spread at most ${n(r.spread_pct, 0)} % of mid.`,
        "No earnings before expiry. Assignment must be welcome – only names you would like to own at that price.",
        "Limit at the mid between bid and ask, never below the bid. Roll only as a combo order for a credit.",
      ],
      aim: "Aim: consistent monthly income with cash-secured puts.",
      disclaimer_h: "Disclaimer",
      disclaimer: "Educational content only. Not financial advice or recommendations. The watchlist is research only, no predictions. Stocks can lose value; options trading involves substantial risk of loss. Delayed prices from free sources, delta estimated – check with your broker before any order. Do your own research and consult a licensed financial advisor.",
      imprint_h: "Imprint", load_error: "Data could not be loaded.",
    },
  };

  let lang = "de";
  try { lang = localStorage.getItem("gl_lang") || (navigator.language || "de").slice(0, 2); } catch (e) { /* storage blocked */ }
  if (!T[lang]) lang = "en";
  let data = null;
  const state = { sort: "distance_pct", asc: true };
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  function n(x, d = 2) {
    if (x === null || x === undefined || isNaN(x)) return "–";
    return Number(x).toLocaleString(lang === "de" ? "de-DE" : "en-US", { minimumFractionDigits: d, maximumFractionDigits: d });
  }
  function date(iso) {
    if (!iso) return "–";
    const d = new Date(iso.length === 10 ? iso + "T12:00:00" : iso);
    return d.toLocaleDateString(lang === "de" ? "de-DE" : "en-GB", { day: "2-digit", month: "2-digit", year: "numeric" });
  }
  const distClass = (x) => (x == null ? "d-far" : x <= 5 ? "d-near" : x <= 15 ? "d-mid" : "d-far");

  function applyStatic() {
    const t = T[lang];
    document.documentElement.lang = lang;
    document.querySelectorAll("[data-i18n]").forEach((el) => { const v = t[el.dataset.i18n]; if (typeof v === "string") el.textContent = v; });
    document.querySelectorAll("[data-i18n-ph]").forEach((el) => { el.placeholder = t[el.dataset.i18nPh]; });
    document.querySelectorAll(".lang-btn").forEach((b) => b.classList.toggle("is-active", b.dataset.lang === lang));
    const sel = $("f-status"), cur = sel.value || "all";
    sel.innerHTML = `<option value="all">${esc(t.all_status)}</option>` +
      Object.entries(t.status).map(([k, v]) => `<option value="${k}">${esc(v)}</option>`).join("");
    sel.value = cur;
  }

  function render() {
    applyStatic();
    if (!data) return;
    const t = T[lang], up = data.upvolume || { rows: [], month: "", total: 0, setup: 0, excluded: 0 };
    $("stamp").textContent = t.stamp(date(data.generated_at), date(data.trading_day));
    const rows = up.rows || [];
    const kp = [
      [up.total, t.k_green(up.month)], [rows.filter((r) => r.asset === "stock").length, t.k_stocks],
      [rows.filter((r) => r.asset === "etf").length, t.k_etfs], [(data.ideas || []).length, t.k_ideas],
    ];
    $("kpis").innerHTML = kp.map(([v, l]) => `<div class="kpi"><b>${esc(v)}</b><span>${esc(l)}</span></div>`).join("");

    const near = [...rows].sort((a, b) => (a.status !== "check_put") - (b.status !== "check_put") || (a.distance_pct ?? 999) - (b.distance_pct ?? 999)).slice(0, 6);
    $("near").innerHTML = near.map((r) => `<div class="card"><div class="t">${esc(r.ticker)} <span class="sub" style="display:inline">${esc(t[r.asset])}${r.signal_source === "growleads" ? ' <span class="star">★</span>' : ""}</span></div>
      <span class="k">${n(r.strike_max)} ${esc(r.currency)}</span><p>${n(r.distance_pct, 1)} % · ${esc(t.status[r.status] || r.status)}</p></div>`).join("");

    const strong = data.strongest || [];
    $("strong-block").hidden = !strong.length;
    $("strong").innerHTML = strong.map((r, i) => `<tr><td>${i + 1}</td>
      <td><b>${esc(r.ticker)}</b>${r.growleads ? ' <span class="star">★</span>' : ""}<span class="sub">${esc(t[r.asset])}</span></td>
      <td class="num d-near">+${n(r.change_pct, 1)} %</td><td class="num">${n(r.volume_ratio, 1)} ×</td><td class="num"><b>${n(r.score, 0)}</b></td><td>${qcell(r, false)}</td></tr>`).join("");

    const ideas = data.ideas || [];
    $("ideas").innerHTML = ideas.length
      ? ideas.map((i) => `<div class="card"><div class="t">${esc(i.ticker)} Put ${n(i.strike)} · ${date(i.expiration)} (${i.dte} ${lang === "de" ? "Tage" : "days"})</div><p>${esc(t.idea_line(i))}</p></div>`).join("")
      : `<p class="muted" style="grid-column:1/-1">${esc(t.no_ideas)}</p>`;

    renderTable();
    $("table-note").textContent = t.table_note(up.setup, up.excluded);
    const ex = up.excluded_rows || [];
    $("excl-block").hidden = !ex.length;
    if (ex.length) {
      $("excl-title").textContent = t.excl_title(up.month);
      $("excl-note").textContent = t.excl_note;
      $("excl-rows").innerHTML = ex.map((r) => `<tr>
        <td><b>${esc(r.ticker)}</b>${r.signal_source === "growleads" ? ' <span class="star" title="GROWleads">★</span>' : ""}<span class="sub">${esc(t[r.asset])}</span></td>
        <td class="num"><span class="strike">${n(r.strike_max)}</span></td><td class="num">${n(r.gerold_strike)}</td>
        <td class="num ${distClass(r.distance_pct)}">${n(r.distance_pct, 1)} %</td>
        <td>${esc([...new Set((r.reasons || []).map((c) => t.reason[c] || t.reason.other))].join(", "))}</td></tr>`).join("");
    }

    const sc = data.monthly_scan;
    $("scan-title").textContent = sc ? t.scan_title(sc.month) : t.tab_scan;
    $("scan-up").innerHTML = ((sc && sc.up) || []).map((x) => `<span class="chip up">${esc(x)}</span>`).join("");
    $("scan-down").innerHTML = ((sc && sc.down) || []).map((x) => `<span class="chip down">${esc(x)}</span>`).join("");
    const lv = data.gerold_levels || [];
    $("levels-block").hidden = !lv.length;
    $("levels").innerHTML = lv.map((l) => `<div class="card"><div class="t">${esc(l.ticker)}</div><p>${esc(t.level_line(l))}</p></div>`).join("");
    $("rules").innerHTML = t.rules(data.rules || {}).map((x) => `<li>${esc(x)}</li>`).join("");
    renderSymbols();
  }

  function renderSymbols() {
    const t = T[lang], sl = data && data.symbol_list;
    $("sym-block").hidden = !sl;
    if (!sl) return;
    $("sym-title").textContent = t.sym_title(sl.month || "", sl.total || 0);
    $("sym-note").textContent = t.sym_note;
    $("sym-groups").innerHTML = Object.entries(sl.by_group || {}).map(([g, v]) => `<span class="chip up">${esc(t.sym_group(t.groups[g] || g, v))}</span>`).join("");
    const sel = $("sym-group"), cur = sel.value || "all";
    sel.innerHTML = ["all", ...Object.keys(sl.by_group || {})].map((g) => `<option value="${g}">${esc(t.groups[g] || g)}</option>`).join("");
    sel.value = cur;
    const maxD = Number($("sym-dist").value);
    $("sym-dist-val").textContent = maxD + " %";
    const rows = (sl.rows || []).filter((r) => (sel.value === "all" || r.group === sel.value) && (r.distance_pct ?? 999) <= maxD);
    $("sym-rows").innerHTML = rows.length ? rows.map((r) => `<tr>
      <td><b>${esc(r.ticker)}</b><span class="sub">${esc(t.groups[r.group] || r.group)}</span></td>
      <td class="num">${n(r.close)}</td><td class="num"><span class="strike">${n(r.strike_max)}</span></td><td class="num">${n(r.candle_low)}</td>
      <td class="hide-s">${n(r.support_low)}${r.support_high !== r.support_low ? "–" + n(r.support_high) : ""}</td>
      <td class="num ${distClass(r.distance_pct)}">${n(r.distance_pct, 1)} %</td><td>${qcell(r, true)}</td></tr>`).join("")
      : `<tr><td colspan="7" class="muted">${esc(t.none)}</td></tr>`;
    const mk = (sl.marked || []).map((m) => `${m.ticker} (${t.month_word}: ${t.qc[m.m_status] || m.m_status})`).join(" · ");
    $("sym-marked").textContent = mk ? t.sym_marked(mk) : "";
  }

  function qcell(r, withRunning) {
    const t = T[lang];
    if (!r.q_status) return "–";
    const q = r.q_period ? r.q_period.slice(-2) + " " : "";
    let out = `<span class="qc ${esc(r.q_status)}">${esc(q + (t.qc[r.q_status] || r.q_status))}</span>`;
    if (withRunning && r.qr_status && r.qr_period) {
      out += `<span class="sub">${esc(r.qr_period.slice(-2))} ${esc(t.prov)}: ${esc(t.qc[r.qr_status] || r.qr_status)} (${date(r.qr_observed)})</span>`;
    }
    return out;
  }

  function renderTable() {
    const t = T[lang], rows = ((data.upvolume || {}).rows || []).slice();
    const q = $("f-search").value.trim().toUpperCase(), asset = $("f-asset").value, st = $("f-status").value;
    const maxD = Number($("f-dist").value), gl = $("f-gl").checked;
    $("f-dist-val").textContent = maxD >= 100 ? "∞" : maxD + " %";
    const list = rows.filter((r) => (!q || r.ticker.includes(q)) && (asset === "all" || r.asset === asset) && (st === "all" || r.status === st)
      && (maxD >= 100 || (r.distance_pct ?? 999) <= maxD) && (!gl || r.signal_source === "growleads"));
    const k = state.sort, dir = state.asc ? 1 : -1;
    list.sort((a, b) => (k === "ticker" ? a.ticker.localeCompare(b.ticker) : ((a[k] ?? 1e9) - (b[k] ?? 1e9))) * dir);
    document.querySelectorAll("th[data-sort]").forEach((th) => { th.classList.toggle("sorted", th.dataset.sort === k); th.classList.toggle("asc", th.dataset.sort === k && state.asc); });
    $("rows").innerHTML = list.length ? list.map((r) => `<tr>
      <td><b>${esc(r.ticker)}</b>${r.signal_source === "growleads" ? ' <span class="star" title="GROWleads">★</span>' : ""}<span class="sub">${esc(t[r.asset])}</span></td>
      <td class="num">${n(r.close)}</td>
      <td class="num"><span class="strike">${n(r.strike_max)}</span></td>
      <td class="num">${n(r.gerold_strike)}</td>
      <td class="hide-s">${n(r.support_low)}${r.support_high !== r.support_low ? "–" + n(r.support_high) : ""}</td>
      <td class="num ${distClass(r.distance_pct)}">${n(r.distance_pct, 1)} %</td>
      <td><span class="tag ${r.status === "check_put" ? "ok" : "wait"}">${esc(t.status[r.status] || r.status)}</span></td>
      <td class="hide-s">${qcell(r, true)}</td></tr>`).join("")
      : `<tr><td colspan="8" class="muted">${esc(t.none)}</td></tr>`;
  }

  document.querySelectorAll(".lang-btn").forEach((b) => b.addEventListener("click", () => {
    lang = b.dataset.lang; try { localStorage.setItem("gl_lang", lang); } catch (e) { /* ignore */ } render();
  }));
  document.querySelectorAll(".tab").forEach((b) => b.addEventListener("click", () => {
    document.querySelectorAll(".tab").forEach((x) => x.classList.toggle("is-active", x === b));
    ["today", "scan", "rules"].forEach((v) => { $("view-" + v).hidden = v !== b.dataset.view; });
  }));
  ["f-search", "f-asset", "f-status", "f-dist", "f-gl"].forEach((id) => $(id).addEventListener("input", renderTable));
  ["sym-group", "sym-dist"].forEach((id) => $(id).addEventListener("input", renderSymbols));
  document.querySelectorAll("th[data-sort]").forEach((th) => th.addEventListener("click", () => {
    state.asc = state.sort === th.dataset.sort ? !state.asc : true; state.sort = th.dataset.sort; renderTable();
  }));

  applyStatic();
  fetch("data/latest.json", { cache: "no-store" })
    .then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then((d) => { data = d; render(); })
    .catch(() => { $("stamp").textContent = T[lang].load_error; });
})();
