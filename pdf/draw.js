/* Builds the Pā Cup draw as a one-page A4 PDF from whatever the page is showing right now. */
window.makeDrawPdf = async function (d) {
  const b64 = async u => { const a = new Uint8Array(await (await fetch(u)).arrayBuffer()); let s = ""; for (let i = 0; i < a.length; i += 8192) s += String.fromCharCode.apply(null, a.subarray(i, i + 8192)); return btoa(s); };
  const doc = new jspdf.jsPDF({ unit: "pt", format: "a4" }), W = 595.28, M = 28;
  for (const [f, n, w] of [["ls", "LS", "normal"], ["lsb", "LS", "bold"], ["mont", "Mont", "normal"]]) { doc.addFileToVFS(f + ".ttf", await b64("pdf/" + f + ".ttf")); doc.addFont(f + ".ttf", n, w); }
  doc.setProperties({ title: "Pā Cup 2027: draw" });
  // header: colour wash, mark, title
  const st = [[0, 10, 143, 67], [.18, 10, 134, 160], [.4, 27, 98, 238], [.62, 106, 46, 230], [.85, 211, 27, 176], [1, 224, 32, 140]], N = 200;
  for (let i = 0; i < N; i++) { const t = i / (N - 1); let k = 0; while (k < st.length - 2 && t > st[k + 1][0]) k++; const u = (t - st[k][0]) / (st[k + 1][0] - st[k][0]); doc.setFillColor(...[1, 2, 3].map(j => Math.round(st[k][j] + (st[k + 1][j] - st[k][j]) * u))); doc.rect(W * i / N, 0, W / N + 1, 50, "F"); }
  const k = 36 / 440, X = x => M + (x - 310) * k, Y = y => 7 + (y - 98) * k, mv = (x, y) => doc.moveTo(X(x), Y(y)), ln = (x, y) => doc.lineTo(X(x), Y(y)), cv = (a, b, c, e, x, y) => doc.curveTo(X(a), Y(b), X(c), Y(e), X(x), Y(y));
  doc.setFillColor(255, 255, 255);
  mv(415, 101); ln(601, 101); ln(601, 165); ln(415, 165); doc.close(); doc.fill();
  mv(507, 188); ln(317.5, 529); ln(388, 529); ln(421.5, 471.5); ln(503, 471.5); cv(561, 471.5, 602.5, 427.5, 602.5, 376.5); cv(602.5, 363, 599, 349.5, 592, 337); doc.close(); mv(507, 318); ln(533, 366); cv(543, 385, 531, 411, 503, 411); ln(454.5, 411); doc.close(); doc.fillEvenOdd();
  mv(624, 393); ln(704, 529); ln(627, 529); ln(589, 464); cv(606, 448, 621, 422, 624, 393); doc.close(); doc.fill();
  doc.setTextColor(255); doc.setFont("Mont", "normal"); doc.setFontSize(20); doc.text("Pā Cup 2027: draw", M + 44, 32);
  doc.setFontSize(9.5); doc.setFont("LS", "bold"); doc.text(d.draft ? "DRAFT, can still change" : "Baseball in the Break 2027", W - M, 21, { align: "right" });
  doc.setFont("LS", "normal"); doc.text("Bayside Baseball Club, Crossfield Reserve, Glendowie", W - M, 35, { align: "right" });
  // the draw
  const GC = { "12U": [10, 132, 66], "14U": [27, 98, 238], "16U": [192, 26, 166] }, rows = [];
  for (const day of Object.keys(d.days)) {
    rows.push([{ content: d.days[day], colSpan: 8, styles: { fillColor: [239, 233, 255], textColor: [58, 26, 160], fontStyle: "bold", fontSize: 10.5, cellPadding: { top: 3, bottom: 3, left: 4, right: 4 } } }]);
    const list = [...d.games.filter(g => g.date === day).map(g => ({ t: g.start, g })), ...d.events.filter(e => e[0] === day).map(e => ({ t: e[1], e: e[2] }))].sort((a, b) => a.t.localeCompare(b.t) || (a.g ? a.g.diamond : 0) - (b.g ? b.g.diamond : 0));
    let last = "";
    for (const r of list) {
      const tm = r.t === last ? "" : d.time(r.t); last = r.t;
      if (!r.g) { rows.push([{ content: tm, styles: { fontStyle: "bold" } }, { content: r.e, colSpan: 7, styles: { textColor: [90, 83, 128] } }]); continue; }
      const g = r.g, sc = g.hs !== "" && g.as !== "" && g.hs != null && g.as != null;
      const h = d.name(g, "home"), a = d.name(g, "away");
      rows.push([{ content: tm, styles: { fontStyle: "bold" } }, { content: String(g.diamond), styles: { halign: "center" } }, { content: g.grade, styles: { textColor: GC[g.grade], fontStyle: "bold" } },
        { content: ((g.label ?? d.stage[g.stage]) ? (g.label ?? d.stage[g.stage]) + ": " : "") + (sc ? `${h} ${g.hs}, ${a} ${g.as}` : `${h} v ${a}`) + (g.status ? ` (${g.status})` : ""), styles: g.stage === "Final" ? { fontStyle: "bold" } : {} }, g.plate || "", g.base || "", g.gc || "", g.helper || ""]);
    }
  }
  const base = { font: "LS", fontSize: 9, textColor: [26, 16, 64], lineColor: [214, 206, 235], lineWidth: .5, cellPadding: { top: 3.3, bottom: 3.3, left: 4, right: 4 }, valign: "middle", overflow: "linebreak" };
  const head = { fillColor: [58, 26, 160], textColor: 255, fontStyle: "bold", font: "LS", fontSize: 8.6 };
  doc.autoTable({ startY: 60, margin: { left: M, right: M, bottom: 30 }, theme: "grid", styles: base, headStyles: head, rowPageBreak: "avoid",
    head: [["Time", "Dia.", "Grade", "Game (home team first)", "Plate ump", "Base ump", "Scorer", "Helper"]], body: rows,
    columnStyles: { 0: { cellWidth: 50 }, 1: { cellWidth: 25 }, 2: { cellWidth: 36 }, 3: { cellWidth: 204 }, 4: { cellWidth: 58 }, 5: { cellWidth: 58 }, 6: { cellWidth: 54 }, 7: { cellWidth: 54 } } });
  // the four game rules an umpire needs, from the same source as the Rules tab
  const clean = s => s.replace(/ \[B\]/g, "").replace(/<[^>]+>/g, ""), want = ["Innings", "Time limit", "Max runs an inning", "Mercy rule"], all = d.rules.flatMap(x => x[1]);
  const rb = want.map(w => { const r = all.find(x => clean(x[0]) === w), b = r.length === 3 ? r[2] : r[2]; return r.length === 3 || r[2] === r[3] ? [clean(r[0]), clean(r[1]), clean(b)] : [clean(r[0]), clean(r[1]), "14U: " + clean(r[2]) + ". 16U: " + clean(r[3])]; });
  doc.autoTable({ startY: doc.lastAutoTable.finalY + 9, margin: { left: M, right: M, bottom: 30 }, theme: "grid", styles: base, headStyles: head, pageBreak: "avoid",
    head: [["Game rules", "12U", "14U and 16U"]], body: rb, columnStyles: { 0: { cellWidth: 88, fontStyle: "bold" }, 1: { cellWidth: 200 } } });
  const n = doc.getNumberOfPages(), when = new Date().toLocaleString("en-NZ", { weekday: "short", day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });
  for (let i = 1; i <= n; i++) { doc.setPage(i); doc.setFont("LS", "normal"); doc.setFontSize(8); doc.setTextColor(91, 83, 128); doc.text(`Downloaded ${when}. Check pacup.aucklandbaseball.co.nz for the latest draw.`, M, 826); if (n > 1) doc.text(`Page ${i} of ${n}`, W - M, 826, { align: "right" }); }
  doc.save("pa-cup-2027-draw.pdf");
};
