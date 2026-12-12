/* Interactive self-check quiz for chapter-end lectures.
   Progressively enhances <details class="amittech-quiz"> blocks written in
   plain HTML inside markdown so they still read cleanly without JavaScript
   (and in Obsidian). Supports MkDocs Material instant navigation via
   document$ as well as regular page loads. */
(function () {
  "use strict";

  function initQuiz(box) {
    if (box.dataset.quizInit === "1") return;
    var questions = Array.prototype.slice.call(box.querySelectorAll(".quiz-q"));
    if (!questions.length) return;

    box.dataset.quizInit = "1";
    box.classList.add("quiz-ready");

    var total = questions.length;
    var answered = 0;
    var score = 0;

    var footer = document.createElement("div");
    footer.className = "quiz-footer";

    var scoreEl = document.createElement("span");
    scoreEl.className = "quiz-score";
    scoreEl.setAttribute("aria-live", "polite");

    var resetBtn = document.createElement("button");
    resetBtn.type = "button";
    resetBtn.className = "quiz-reset";
    resetBtn.textContent = "נסו שוב";
    resetBtn.hidden = true;

    footer.appendChild(scoreEl);
    footer.appendChild(resetBtn);
    box.appendChild(footer);

    function updateFooter() {
      if (answered === 0) {
        scoreEl.textContent = "בחרו תשובה בכל שאלה כדי לבדוק את עצמכם";
        resetBtn.hidden = true;
      } else if (answered < total) {
        scoreEl.innerHTML =
          "ציון ביניים: <b>" + score + "/" + total + "</b> (" +
          answered + " מתוך " + total + " נענו)";
        resetBtn.hidden = false;
      } else {
        scoreEl.innerHTML = "ציון סופי: <b>" + score + "/" + total + "</b>";
        resetBtn.hidden = false;
      }
    }

    var state = questions.map(function (q) {
      var correct = parseInt(q.getAttribute("data-answer"), 10);
      var items = Array.prototype.slice.call(q.querySelectorAll(".quiz-options > li"));
      var explain = q.querySelector(".quiz-explain");
      var verdict = null;

      if (explain) {
        verdict = document.createElement("span");
        verdict.className = "quiz-verdict";
        explain.insertBefore(verdict, explain.firstChild);
      }

      var buttons = items.map(function (li, idx) {
        var btn = document.createElement("button");
        btn.type = "button";
        btn.className = "quiz-option";
        btn.setAttribute("aria-pressed", "false");
        while (li.firstChild) {
          btn.appendChild(li.firstChild);
        }
        li.appendChild(btn);

        btn.addEventListener("click", function () {
          if (q.classList.contains("is-answered")) return;
          q.classList.add("is-answered");
          answered += 1;

          var choice = idx + 1;
          var isRight = choice === correct;
          if (isRight) {
            score += 1;
            q.classList.add("is-right");
            if (verdict) verdict.textContent = "נכון - ";
          } else {
            q.classList.add("is-missed");
            if (verdict) verdict.textContent = "לא מדויק - ";
          }

          btn.setAttribute("aria-pressed", "true");
          buttons.forEach(function (b, bIdx) {
            b.disabled = true;
            var num = bIdx + 1;
            if (num === correct) {
              b.classList.add("is-correct");
            } else if (b === btn) {
              b.classList.add("is-wrong");
            } else {
              b.classList.add("is-dim");
            }
          });

          updateFooter();
        });

        return btn;
      });

      return { q: q, buttons: buttons, verdict: verdict };
    });

    resetBtn.addEventListener("click", function () {
      answered = 0;
      score = 0;
      state.forEach(function (item) {
        item.q.classList.remove("is-answered", "is-right", "is-missed");
        if (item.verdict) item.verdict.textContent = "";
        item.buttons.forEach(function (b) {
          b.disabled = false;
          b.setAttribute("aria-pressed", "false");
          b.classList.remove("is-correct", "is-wrong", "is-dim");
        });
      });
      updateFooter();
    });

    updateFooter();
  }

  function initAll() {
    var boxes = document.querySelectorAll(".amittech-quiz");
    for (var i = 0; i < boxes.length; i++) {
      initQuiz(boxes[i]);
    }
  }

  if (typeof window.document$ !== "undefined" && window.document$.subscribe) {
    window.document$.subscribe(initAll);
  } else if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initAll);
  } else {
    initAll();
  }
})();
