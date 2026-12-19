"use strict";

// Review and quiz share the same picture and the same Heart recording.
function phonicsPicture(word, meaning, quiz = false) {
  const track = voice(word);
  const label = quiz ? "استمعي للكلمة" : "استمعي إلى كلمة " + word;
  return `<button type="button" class="wordpic ph-picture" data-track="${track}"
    onclick="talk(${track},this)" aria-label="${esc(label)}" title="${esc(label)}">
    <img width="272" height="272" src="phonics/${encodeURIComponent(word)}.webp"
      alt="${esc(meaning)}" lang="ar" draggable="false" ${quiz ? 'fetchpriority="high"' : 'loading="lazy"'}>
    <span class="round">${icon("audio")}</span>
  </button>`;
}

function phonicsQuestion(q) {
  return `<div class="ph-question">
    ${phonicsPicture(q.word, q.hint, true)}
    <div>
      <div class="sm">${esc(q.h)}</div>
      <div class="prompt">${htmlBlank(q.t)}</div>
    </div>
  </div>`;
}

function phonicsReview() {
  const families = [["oa", "ow", "oe"], ["ue", "ew", "oo"]];
  const links = families.flat().map(pair =>
    `<button type="button" lang="en" onclick="document.getElementById('ph-${pair}').scrollIntoView()">${pair}</button>`
  ).join("");
  const units = families.map((pairs, k) => {
    const groups = pairs.map(pair => {
      const words = [...new Map(bank.ph.filter(([word]) => phrule(word) === pair))];
      const tracks = playList(words.map(([word]) => word));
      const cards = words.map(([word, ar]) => `
        <article class="ph-card">
          ${phonicsPicture(word, ar)}
          <div>
            <h3 lang="en">${esc(word).replace(pair, '<b class="tag">' + pair + '</b>')}</h3>
            <span dir="rtl" class="translation">${esc(ar)}</span>
          </div>
        </article>`).join("");
      return `<section id="ph-${pair}" class="ph-group" aria-labelledby="ph-title-${pair}">
        <div class="row" dir="ltr">
          <h2 lang="en" id="ph-title-${pair}">${pair}</h2>
          <button dir="rtl" class="btn mini soft" onclick="talk(${tracks},this)">${icon("audio")} استمعي للمجموعة</button>
        </div>
        <div class="ph-grid" dir="ltr">${cards}</div>
      </section>`;
    }).join("");
    return `<div class="panel ph-unit">
      <div dir="ltr" class="row ph-heading">
        <h3 lang="en">Long ${k ? "U" : "O"}</h3>
        <span class="chip">SB ${k ? 79 : 57}</span>
      </div>
      ${groups}
    </div>`;
  }).join("");
  return `<p class="ph-tip">اضغطي على الصورة لسماع الكلمة، ولاحظي الحرفين باللون البنفسجي.</p>
    <div class="ph-links" role="group" aria-label="انتقلي إلى مجموعة الحروف" dir="ltr">${links}</div>${units}`;
}
