/* ============================================================
   PYQUEST - QUESTIONS.JS
   Render and evaluate all 4 challenge types
   ============================================================ */

// ============================================================
// TYPE LABEL MAPPING
// ============================================================

const TYPE_LABELS = {
  output_oracle:    'נביא הפלט',
  spell_completion: 'השלמת קוד',
  corruption_scan:  'סריקת באגים',
  name_binding:     'כריכת שמות',
};

const TYPE_INSTRUCTIONS = {
  output_oracle:    'מה יוציא הקוד הזה?',
  spell_completion: 'השלם את הרווחים בקוד.',
  corruption_scan:  'מצא את הבאג - מה לא בסדר בקוד?',
  name_binding:     'קשר כל מונח להגדרתו. לחץ על מונח, ואחר כך על ההתאמה שלו.',
};

// ============================================================
// RENDER DISPATCH
// ============================================================

/**
 * Render a challenge into #challenge-content.
 * @param {Object} challenge - Challenge data object
 * @param {number} zoneId - Current zone ID (for styling)
 * @param {Object} hintState - { hintsLeft: number, hintUsed: boolean }
 */
function renderChallenge(challenge, zoneId, hintState) {
  const content = document.getElementById('challenge-content');
  const badge = document.getElementById('challenge-type-badge');
  const narrative = document.getElementById('challenge-narrative');

  badge.textContent = TYPE_LABELS[challenge.type] || challenge.type;
  badge.className = `challenge-type-badge badge-${challenge.type}`;

  // Set instruction as narrative if no custom narrative
  narrative.textContent = challenge.narrative || TYPE_INSTRUCTIONS[challenge.type];

  // Update hint button
  updateHintButton(hintState);

  const lecLink = document.getElementById('lecture-link');
  if (lecLink) {
    if (hintState.lectureUrl) {
      lecLink.href = hintState.lectureUrl;
      lecLink.classList.remove('hidden');
    } else {
      lecLink.classList.add('hidden');
    }
  }

  // Clear hint box
  const hintBox = document.getElementById('hint-box');
  hintBox.classList.add('hidden');
  document.getElementById('hint-text').textContent = '';

  // Render type-specific content
  switch (challenge.type) {
    case 'output_oracle':
      content.innerHTML = renderOutputOracle(challenge, zoneId);
      attachOutputOracleListeners(challenge);
      break;
    case 'spell_completion':
      content.innerHTML = renderSpellCompletion(challenge, zoneId);
      attachSpellCompletionListeners(challenge);
      break;
    case 'corruption_scan':
      content.innerHTML = renderCorruptionScan(challenge, zoneId);
      attachCorruptionScanListeners(challenge);
      break;
    case 'name_binding':
      content.innerHTML = renderNameBinding(challenge, zoneId);
      attachNameBindingListeners(challenge);
      break;
    default:
      content.innerHTML = '<p>Unknown challenge type.</p>';
  }

  fadeIn(content);
}

/**
 * Update the hint button based on hints remaining.
 */
function updateHintButton(hintState) {
  const btn = document.getElementById('btn-hint');
  const label = document.getElementById('hint-label');
  if (hintState.hintsLeft > 0) {
    btn.className = 'btn btn-hint';
    label.textContent = `רמז (${hintState.hintsLeft} חינם)`;
    btn.disabled = false;
  } else {
    btn.className = 'btn btn-hint';
    label.textContent = 'רמז (-10 HP)';
    btn.disabled = false;
  }
  if (hintState.hintUsed) {
    label.textContent = 'ראה רמז';
    btn.disabled = true;
  }
}

// ============================================================
// OUTPUT ORACLE
// ============================================================

function renderOutputOracle(challenge, zoneId) {
  const codeHtml = renderCodeBlock(challenge.code);

  // Shuffle options so the correct answer isn't always in the same position
  const shuffled = challenge.options
    .map((text, origIdx) => ({ text, origIdx }))
    .sort(() => Math.random() - 0.5);

  const optionsHtml = shuffled.map((item, i) => {
    const letter = String.fromCharCode(65 + i); // A, B, C, D
    return `
      <button class="option-btn" data-orig-index="${item.origIdx}" id="opt-${i}">
        <span class="option-label">${letter}</span>
        <span class="option-text" dir="auto">${escapeHtml(item.text).replace(/\n/g, '<br>')}</span>
      </button>
    `;
  }).join('');

  return `
    ${codeHtml}
    <div class="options-grid">
      ${optionsHtml}
    </div>
  `;
}

function attachOutputOracleListeners(challenge) {
  document.querySelectorAll('.option-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      if (btn.classList.contains('disabled')) return;
      const origIdx = parseInt(btn.dataset.origIndex);
      document.querySelectorAll('.option-btn').forEach(b => b.classList.add('disabled'));
      btn.classList.add('selected');
      const correct = origIdx === challenge.correct;
      window.game.handleAnswer(correct, origIdx);
    });
  });
}

// ============================================================
// SPELL COMPLETION
// ============================================================

function renderSpellCompletion(challenge, zoneId) {
  // Split template by ___ and build code with inputs
  const parts = challenge.codeTemplate.split('___');
  let codeInner = '';
  parts.forEach((part, i) => {
    codeInner += highlightPython(part);
    if (i < parts.length - 1) {
      codeInner += `<input
        type="text"
        class="code-blank-input"
        id="blank-${i}"
        data-index="${i}"
        autocomplete="off"
        autocorrect="off"
        autocapitalize="off"
        spellcheck="false"
        placeholder="???"
        dir="ltr"
      >`;
    }
  });

  return `
    <div class="code-block-wrapper">
      <div class="code-block-header">
        <div class="code-block-dots">
          <div class="code-dot code-dot-red"></div>
          <div class="code-dot code-dot-yellow"></div>
          <div class="code-dot code-dot-green"></div>
        </div>
        <span class="code-block-label">python</span>
      </div>
      <pre class="code-block" dir="ltr">${codeInner}</pre>
    </div>
    <div class="spell-submit-area">
      <button class="btn btn-primary" id="btn-spell-submit">שלח תשובה</button>
    </div>
  `;
}

function normalizePyAnswer(str) {
  return String(str).trim().replace(/\s+/g, ' ').replace(/'/g, '"');
}

function evaluateSpellCompletion(challenge, rawUserAnswers) {
  const userAnswers = rawUserAnswers.map(normalizePyAnswer);
  const expected = challenge.answers.map(normalizePyAnswer);
  const alternatives = challenge.acceptedAlternatives || [];
  if (userAnswers.length !== expected.length) {
    return { correct: false, perBlank: expected.map(() => false) };
  }
  const perBlank = userAnswers.map((ans, i) => {
    const alts = Array.isArray(alternatives[i]) ? alternatives[i].map(normalizePyAnswer) : [];
    return ans === expected[i] || alts.includes(ans);
  });
  return { correct: perBlank.every(Boolean), perBlank };
}

function attachSpellCompletionListeners(challenge) {
  // Focus first input
  const firstInput = document.getElementById('blank-0');
  if (firstInput) {
    setTimeout(() => firstInput.focus(), 100);
  }

  // Enter key on inputs
  document.querySelectorAll('.code-blank-input').forEach(input => {
    input.addEventListener('keydown', e => {
      if (e.key === 'Enter') submitSpellCompletion(challenge);
    });
  });

  // Submit button
  const submitBtn = document.getElementById('btn-spell-submit');
  if (submitBtn) {
    submitBtn.addEventListener('click', () => submitSpellCompletion(challenge));
  }
}

function submitSpellCompletion(challenge) {
  const submitBtn = document.getElementById('btn-spell-submit');
  if (submitBtn) submitBtn.disabled = true;

  // Collect all blank values
  const rawAnswers = [];
  let idx = 0;
  while (true) {
    const input = document.getElementById('blank-' + idx);
    if (!input) break;
    rawAnswers.push(input.value);
    input.disabled = true;
    idx++;
  }

  const { correct, perBlank } = evaluateSpellCompletion(challenge, rawAnswers);

  // Visual feedback on inputs
  for (let i = 0; i < perBlank.length; i++) {
    const inp = document.getElementById('blank-' + i);
    if (inp) {
      inp.classList.add(perBlank[i] ? 'correct' : 'wrong');
    }
  }

  window.game.handleAnswer(correct, rawAnswers);
}

// ============================================================
// CORRUPTION SCAN
// ============================================================

function renderCorruptionScan(challenge, zoneId) {
  const codeHtml = renderCodeBlock(challenge.code);

  // Shuffle options so correct answer position is random
  const shuffled = challenge.options
    .map((text, origIdx) => ({ text, origIdx }))
    .sort(() => Math.random() - 0.5);

  const optionsHtml = shuffled.map((item, i) => {
    const letter = String.fromCharCode(65 + i);
    return `
      <button class="option-btn" data-orig-index="${item.origIdx}" id="opt-${i}">
        <span class="option-label">${letter}</span>
        <span class="option-text" dir="auto">${escapeHtml(item.text).replace(/\n/g, '<br>')}</span>
      </button>
    `;
  }).join('');

  return `
    ${codeHtml}
    <p class="challenge-type-title">בחר את הבאג:</p>
    <div class="options-grid">
      ${optionsHtml}
    </div>
  `;
}

function attachCorruptionScanListeners(challenge) {
  document.querySelectorAll('.option-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      if (btn.classList.contains('disabled')) return;
      document.querySelectorAll('.option-btn').forEach(b => b.classList.add('disabled'));
      btn.classList.add('selected');
      const origIdx = parseInt(btn.dataset.origIndex);
      window.game.handleAnswer(origIdx === challenge.correct, origIdx);
    });
  });
}

// ============================================================
// NAME BINDING
// ============================================================

let nameBindingState = null;

function renderNameBinding(challenge, zoneId) {
  // Shuffle definitions
  const pairs = challenge.pairs;
  const shuffledDefs = [...pairs.map((p, i) => ({ def: p.definition, origIdx: i }))]
    .sort(() => Math.random() - 0.5);

  nameBindingState = {
    pairs,
    shuffledDefs,
    selectedTerm: null,
    selectedDef: null,
    matched: {},   // termIdx -> defIdx
    submitted: false,
  };

  const termsHtml = pairs.map((p, i) => `
    <div class="binding-item" id="term-${i}" data-term-idx="${i}" dir="auto">
      ${escapeHtml(p.term)}
    </div>
  `).join('');

  const defsHtml = shuffledDefs.map((d, i) => `
    <div class="binding-item" id="def-${i}" data-def-pos="${i}" data-orig-idx="${d.origIdx}" dir="auto">
      ${escapeHtml(d.def)}
    </div>
  `).join('');

  return `
    <div class="name-binding-container">
      <div class="binding-column">
        <div class="binding-column-label">מונחים</div>
        ${termsHtml}
      </div>
      <div class="binding-column">
        <div class="binding-column-label">הגדרות</div>
        ${defsHtml}
      </div>
    </div>
    <div class="binding-submit-area">
      <button class="btn btn-primary hidden" id="btn-binding-submit">שלח התאמות</button>
    </div>
  `;
}

function attachNameBindingListeners(challenge) {
  const state = nameBindingState;

  function doMatch(termIdx, defEl) {
    const origIdx = parseInt(defEl.dataset.origIdx);
    state.matched[termIdx] = origIdx;

    const termEl = document.getElementById('term-' + termIdx);
    termEl.classList.add('paired');
    termEl.classList.remove('selected');
    defEl.classList.add('paired');
    defEl.classList.remove('selected');

    state.selectedTerm = null;
    state.selectedDef = null;

    if (Object.keys(state.matched).length === state.pairs.length) {
      const submitBtn = document.getElementById('btn-binding-submit');
      if (submitBtn) {
        submitBtn.classList.remove('hidden');
        fadeIn(submitBtn);
      }
    }
  }

  // Term click handlers
  document.querySelectorAll('[id^="term-"]').forEach(el => {
    el.addEventListener('click', () => {
      if (el.classList.contains('paired') || el.classList.contains('disabled')) return;
      const termIdx = parseInt(el.dataset.termIdx);

      // Deselect if same term clicked again
      if (state.selectedTerm === termIdx) {
        state.selectedTerm = null;
        el.classList.remove('selected');
        return;
      }

      // If a def is already selected, create a match
      if (state.selectedDef !== null) {
        const defEl = document.getElementById('def-' + state.selectedDef);
        if (defEl) doMatch(termIdx, defEl);
        return;
      }

      // Select this term
      state.selectedTerm = termIdx;
      document.querySelectorAll('[id^="term-"]').forEach(t => {
        t.classList.toggle('selected', parseInt(t.dataset.termIdx) === termIdx);
      });
    });
  });

  // Definition click handlers
  document.querySelectorAll('[id^="def-"]').forEach(el => {
    el.addEventListener('click', () => {
      if (el.classList.contains('paired') || el.classList.contains('disabled')) return;
      const defPos = parseInt(el.dataset.defPos);

      // Deselect if same def clicked again
      if (state.selectedDef === defPos) {
        state.selectedDef = null;
        el.classList.remove('selected');
        return;
      }

      // If a term is already selected, create a match
      if (state.selectedTerm !== null) {
        doMatch(state.selectedTerm, el);
        return;
      }

      // Select this def
      state.selectedDef = defPos;
      document.querySelectorAll('[id^="def-"]').forEach(d => {
        d.classList.toggle('selected', parseInt(d.dataset.defPos) === defPos);
      });
    });
  });

  // Submit handler
  const submitBtn = document.getElementById('btn-binding-submit');
  if (submitBtn) {
    submitBtn.addEventListener('click', () => {
      if (state.submitted) return;
      state.submitted = true;
      submitBtn.disabled = true;

      let allCorrect = true;
      for (let i = 0; i < state.pairs.length; i++) {
        if (state.matched[i] !== i) {
          allCorrect = false;
          break;
        }
      }

      for (let i = 0; i < state.pairs.length; i++) {
        const termEl = document.getElementById('term-' + i);
        const isCorrect = state.matched[i] === i;
        if (termEl) {
          termEl.classList.remove('paired');
          termEl.classList.add(isCorrect ? 'correct-reveal' : 'wrong-pair');
        }
        document.querySelectorAll('[id^="def-"]').forEach(el => {
          if (parseInt(el.dataset.origIdx) === i) {
            el.classList.remove('paired');
            el.classList.add('correct-reveal');
          }
        });
      }

      window.game.handleAnswer(allCorrect, state.matched);
    });
  }
}

// ============================================================
// HINT RENDERING
// ============================================================

/**
 * Apply a hint for the current challenge type.
 * @param {Object} challenge
 * @param {string} hintText - The hint text to display
 */
function showHintForChallenge(challenge, hintText) {
  const hintBox = document.getElementById('hint-box');
  const hintTextEl = document.getElementById('hint-text');
  hintBox.classList.remove('hidden');
  hintTextEl.textContent = hintText;
  fadeIn(hintBox);
}

/**
 * Apply type-specific hint mechanic (in addition to showing text hint).
 * @param {Object} challenge
 */
function applyHintMechanic(challenge) {
  switch (challenge.type) {
    case 'output_oracle':
    case 'corruption_scan': {
      // Eliminate one wrong option (use origIndex since options were shuffled)
      const options = document.querySelectorAll('.option-btn:not(.disabled)');
      const wrongOptions = [];
      options.forEach(btn => {
        if (parseInt(btn.dataset.origIndex) !== challenge.correct) {
          wrongOptions.push(btn);
        }
      });
      if (wrongOptions.length > 0) {
        const toElim = wrongOptions[Math.floor(Math.random() * wrongOptions.length)];
        toElim.classList.add('disabled');
        toElim.style.opacity = '0.25';
      }
      break;
    }
    case 'spell_completion': {
      // Reveal first character of first empty answer
      for (let i = 0; i < challenge.answers.length; i++) {
        const input = document.getElementById('blank-' + i);
        if (input && input.value.trim() === '') {
          const firstChar = challenge.answers[i][0];
          input.placeholder = firstChar + '...';
          break;
        }
      }
      break;
    }
    case 'name_binding': {
      // Reveal one correct pairing visually (highlight both term and matching definition)
      if (nameBindingState) {
        for (let i = 0; i < nameBindingState.pairs.length; i++) {
          if (!Object.prototype.hasOwnProperty.call(nameBindingState.matched, i)) {
            const termEl = document.getElementById('term-' + i);
            if (termEl) termEl.style.border = '2px solid #eab308';
            document.querySelectorAll('[id^="def-"]').forEach(el => {
              if (parseInt(el.dataset.origIdx) === i) {
                el.style.border = '2px solid #eab308';
              }
            });
            break;
          }
        }
      }
      break;
    }
  }
}

// ============================================================
// REVEAL SCREEN
// ============================================================

/**
 * Render the answer reveal screen.
 * @param {Object} params
 */
function renderReveal(params) {
  const {
    correct,
    challenge,
    xpGained,
    hpLost,
    isStreak,
    isPerfect,
    streakBonus,
    isReplay,
  } = params;

  const titleEl = document.getElementById('reveal-title');
  titleEl.textContent = correct ? 'נכון!' : 'זוהו באגים!';
  titleEl.className = `reveal-title ${correct ? 'correct' : 'wrong'}`;

  // Correct answer display
  const answerBox = document.getElementById('reveal-answer-box');
  answerBox.innerHTML = formatCorrectAnswer(challenge);

  // Explanation
  document.getElementById('reveal-explanation').textContent =
    challenge.explanation || '';

  // Rewards
  const rewards = document.getElementById('reveal-rewards');
  rewards.innerHTML = '';

  if (correct && xpGained > 0) {
    const xpBadge = document.createElement('div');
    xpBadge.className = 'reward-badge reward-xp';
    xpBadge.textContent = '+' + xpGained + ' XP';
    rewards.appendChild(xpBadge);
  }

  if (correct && streakBonus > 0) {
    const streakBadge = document.createElement('div');
    streakBadge.className = 'reward-badge reward-xp';
    streakBadge.textContent = 'רצף +' + streakBonus + ' XP';
    rewards.appendChild(streakBadge);
  }

  if (correct && isPerfect) {
    const perfXP = isReplay ? Math.floor(PERFECT_BONUS_XP * REPLAY_XP_MULTIPLIER) : PERFECT_BONUS_XP;
    const perfBadge = document.createElement('div');
    perfBadge.className = 'reward-badge reward-xp';
    perfBadge.textContent = 'מושלם +' + perfXP + ' XP';
    rewards.appendChild(perfBadge);
  }

  if (!correct && hpLost > 0) {
    const hpBadge = document.createElement('div');
    hpBadge.className = 'reward-badge reward-hp-loss';
    hpBadge.textContent = '-' + hpLost + ' HP';
    rewards.appendChild(hpBadge);
  }

  // Continue button label
  const continueBtn = document.getElementById('btn-reveal-continue');
  continueBtn.textContent = correct ? 'המשך' : 'הבנתי... המשך';
  continueBtn.className = 'btn btn-primary';
}

/**
 * Format the correct answer for display.
 */
function formatCorrectAnswer(challenge) {
  switch (challenge.type) {
    case 'output_oracle':
      return `<div dir="ltr" style="text-align:left;">${escapeHtml(challenge.options[challenge.correct]).replace(/\n/g, '<br>')}</div>`;
    case 'corruption_scan':
      return `<div dir="auto">${escapeHtml(challenge.options[challenge.correct]).replace(/\n/g, '<br>')}</div>`;
    case 'spell_completion':
      return `<div dir="ltr" style="text-align:left;">${escapeHtml(challenge.answers.join(', '))}</div>`;
    case 'name_binding':
      return challenge.pairs
        .map(p => `<div dir="auto"><span dir="ltr">${escapeHtml(p.term)}</span> - ${escapeHtml(p.definition)}</div>`)
        .join('');
    default:
      return '';
  }
}
