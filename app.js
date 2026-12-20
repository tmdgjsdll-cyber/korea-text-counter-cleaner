/* =========================================================
   글자수 세기·바이트·텍스트 정리기 — 100% 브라우저 동작
   ========================================================= */
(function () {
  'use strict';

  var STORAGE_KEY = 'textcounter:v1';
  var UNDO_LIMIT = 60;

  function $(id) { return document.getElementById(id); }

  var els = {
    text: $('textInput'),
    btnCollapse: $('btnCollapse'),
    btnBlankLines: $('btnBlankLines'),
    btnLineBreaks: $('btnLineBreaks'),
    btnTrim: $('btnTrim'),
    btnStripHtml: $('btnStripHtml'),
    btnUpper: $('btnUpper'),
    btnLower: $('btnLower'),
    btnUndo: $('btnUndo'),
    btnCopy: $('btnCopy'),
    btnSample: $('btnSample'),
    btnClear: $('btnClear'),

    statWithSpace: $('statWithSpace'),
    statNoSpace: $('statNoSpace'),
    statEucKr: $('statEucKr'),
    statUtf8: $('statUtf8'),
    statWords: $('statWords'),
    statLines: $('statLines'),
    statSheets: $('statSheets'),

    goalTarget: $('goalTarget'),
    goalBasis: $('goalBasis'),
    goalFill: $('goalFill'),
    goalNum: $('goalNum'),
    goalPct: $('goalPct'),
    goalNote: $('goalNote'),
    goalTrack: $('goalTrack'),
    presetBtns: document.querySelectorAll('.preset-btn'),

    saveStatus: $('saveStatus'),
    toast: $('toast')
  };

  var undoStack = [];
  var prevValue = '';
  var lastTypingPush = 0;
  var saveTimer = null;
  var toastTimer = null;
  var storageOk = true;

  var SAMPLE_TEXT = [
    '안녕하세요. 저는 5년간 작은 식당을 운영하며 현장의 문제를 기획으로 풀어 본 경험이 있습니다.',
    '매일 반복되는 주문과 재고 정리 속에서   불필요한 절차를 줄이는 방법을 고민했고,',
    '그 경험이 지금은 데이터와 문서를 정리하는 습관으로 이어졌습니다.',
    '',
    '부족한 점도 분명히 알고 있습니다. 새로운 도구는 직접 써 보며 익히고,',
    '배운 내용은 짧게라도 기록으로 남겨 같은 실수를 반복하지 않으려 합니다.'
  ].join('\n');

  /* ---------------- 숫자·바이트 계산 ---------------- */

  function formatNum(n) {
    try { return Number(n).toLocaleString('ko-KR'); }
    catch (e) { return String(n); }
  }

  function countCodePoints(text) {
    var count = 0;
    for (var i = 0; i < text.length; i++) {
      var code = text.charCodeAt(i);
      if (code >= 0xD800 && code <= 0xDBFF && i + 1 < text.length) {
        var next = text.charCodeAt(i + 1);
        if (next >= 0xDC00 && next <= 0xDFFF) i++; // 서로게이트 쌍 = 1글자
      }
      count++;
    }
    return count;
  }

  function countUtf8Bytes(text) {
    if (typeof TextEncoder !== 'undefined') {
      return new TextEncoder().encode(text).length;
    }
    // 아주 오래된 브라우저용 대체 계산
    var bytes = 0;
    for (var i = 0; i < text.length; i++) {
      var code = text.charCodeAt(i);
      if (code < 0x80) bytes += 1;
      else if (code < 0x800) bytes += 2;
      else if (code >= 0xD800 && code <= 0xDBFF) { bytes += 4; i++; }
      else bytes += 3;
    }
    return bytes;
  }

  // EUC-KR(자소서 기준): 한글·한자·기호 등 비ASCII 2바이트, 영문·숫자·공백 1바이트, 줄바꿈 2바이트
  function countEucKrBytes(text) {
    var normalized = text.replace(/\r\n?/g, '\n');
    var bytes = 0;
    for (var i = 0; i < normalized.length; i++) {
      var code = normalized.charCodeAt(i);
      if (code === 0x0A) {
        bytes += 2; // 줄바꿈(CRLF 기준)
      } else if (code < 0x80) {
        bytes += 1;
      } else if (code >= 0xD800 && code <= 0xDBFF) {
        var next = normalized.charCodeAt(i + 1);
        if (next >= 0xDC00 && next <= 0xDFFF) i++; // 서로게이트 쌍(이모지 등)
        bytes += 3;
      } else if (code >= 0xDC00 && code <= 0xDFFF) {
        bytes += 3; // 짝 없는 서로게이트
      } else {
        bytes += 2; // 한글·한자·전각기호 등
      }
    }
    return bytes;
  }

  function computeStats(text) {
    var withSpace = countCodePoints(text);
    var noSpace = countCodePoints(text.replace(/\s+/g, ''));
    var trimmed = text.trim();
    var words = trimmed === '' ? 0 : trimmed.split(/\s+/).length;
    var lines = text === '' ? 0 : text.replace(/\r\n?/g, '\n').split('\n').length;
    return {
      withSpace: withSpace,
      noSpace: noSpace,
      eucKr: countEucKrBytes(text),
      utf8: countUtf8Bytes(text),
      words: words,
      lines: lines,
      sheets: withSpace / 200
    };
  }

  /* ---------------- 화면 갱신 ---------------- */

  function updateStats() {
    var st = computeStats(els.text.value);
    els.statWithSpace.textContent = formatNum(st.withSpace);
    els.statNoSpace.textContent = formatNum(st.noSpace);
    els.statEucKr.textContent = formatNum(st.eucKr);
    els.statUtf8.textContent = formatNum(st.utf8);
    els.statWords.textContent = formatNum(st.words);
    els.statLines.textContent = formatNum(st.lines);
    els.statSheets.textContent = st.withSpace === 0 ? '0' : st.sheets.toFixed(1);
    updateGoal(st);
  }

  function basisValue(st, basis) {
    if (basis === 'noSpace') return st.noSpace;
    if (basis === 'eucKr') return st.eucKr;
    return st.withSpace;
  }

  function updateGoal(st) {
    st = st || computeStats(els.text.value);
    var basis = els.goalBasis.value;
    var target = parseInt(els.goalTarget.value, 10);
    if (!isFinite(target) || target < 0) target = 0;
    var current = basisValue(st, basis);
    var unit = basis === 'eucKr' ? '바이트' : '자';

    els.goalFill.classList.remove('is-over', 'is-done');
    els.goalNote.classList.remove('is-over', 'is-done');

    if (target === 0) {
      els.goalFill.style.width = '0%';
      els.goalNum.textContent = formatNum(current) + unit + ' 입력됨';
      els.goalPct.textContent = '—';
      els.goalNote.textContent = '목표 글자수를 입력하거나 위의 프리셋을 누르면 달성률이 표시됩니다.';
      els.goalTrack.setAttribute('aria-valuemin', '0');
      els.goalTrack.setAttribute('aria-valuemax', '1');
      els.goalTrack.setAttribute('aria-valuenow', '0');
      els.goalTrack.setAttribute('aria-valuetext', '목표 없음');
      return;
    }

    var pct = Math.round((current / target) * 100);
    var width = Math.max(0, Math.min(100, (current / target) * 100));
    els.goalFill.style.width = width + '%';
    els.goalNum.textContent = formatNum(current) + ' / ' + formatNum(target) + unit;
    els.goalPct.textContent = pct + '%';

    if (current > target) {
      els.goalFill.classList.add('is-over');
      els.goalNote.classList.add('is-over');
      els.goalNote.textContent = '목표보다 ' + formatNum(current - target) + unit + ' 초과했습니다. (100% 초과)';
    } else if (current === target) {
      els.goalFill.classList.add('is-done');
      els.goalNote.classList.add('is-done');
      els.goalNote.textContent = '목표 글자수를 정확히 채웠습니다!';
    } else {
      els.goalNote.textContent = '목표까지 ' + formatNum(target - current) + unit + ' 남았습니다.';
    }

    els.goalTrack.setAttribute('aria-valuemin', '0');
    els.goalTrack.setAttribute('aria-valuemax', String(Math.max(target, current)));
    els.goalTrack.setAttribute('aria-valuenow', String(Math.min(current, target)));
    els.goalTrack.setAttribute('aria-valuetext', formatNum(current) + ' / ' + formatNum(target) + unit + ' (' + pct + '%)');
  }

  /* ---------------- 되돌리기 이력 ---------------- */

  function pushUndo(value) {
    if (undoStack.length && undoStack[undoStack.length - 1] === value) return;
    undoStack.push(value);
    if (undoStack.length > UNDO_LIMIT) undoStack.shift();
    updateUndoButton();
  }

  function updateUndoButton() {
    var has = undoStack.length > 0;
    els.btnUndo.disabled = !has;
    els.btnUndo.title = has
      ? '마지막 작업 이전으로 되돌립니다 (남은 횟수 ' + undoStack.length + ')'
      : '되돌릴 작업이 없습니다';
  }

  function setTextWithUndo(newText, message) {
    var before = els.text.value;
    if (before === newText) {
      if (message) toast(message);
      return;
    }
    pushUndo(before);
    els.text.value = newText;
    prevValue = newText;
    lastTypingPush = 0;
    updateStats();
    scheduleSave();
    if (message) toast(message);
  }

  function undo() {
    if (!undoStack.length) {
      toast('되돌릴 작업이 없습니다.');
      return;
    }
    var prev = undoStack.pop();
    els.text.value = prev;
    prevValue = prev;
    lastTypingPush = 0;
    updateStats();
    scheduleSave();
    updateUndoButton();
    toast('되돌렸습니다. (남은 되돌리기 ' + undoStack.length + '회)');
  }

  /* ---------------- 텍스트 정리 변환 ---------------- */

  function collapseSpaces(s) {
    return s.replace(/[ \t\u00A0\u3000]+/g, ' ');
  }

  function removeBlankLines(s) {
    return s.replace(/\r\n?/g, '\n').split('\n').filter(function (line) {
      return line.trim() !== '';
    }).join('\n');
  }

  function removeLineBreaks(s) {
    return s.replace(/\r\n?/g, '\n')
      .replace(/[ \t]*\n+[ \t]*/g, ' ');
  }

  function trimWhitespace(s) {
    return s.trim();
  }

  function decodeEntities(s) {
    var named = { nbsp: ' ', amp: '&', lt: '<', gt: '>', quot: '"', apos: "'" };
    return s
      .replace(/&(#x?[0-9a-fA-F]+|[a-zA-Z]+);/g, function (match, body) {
        if (body.charAt(0) === '#') {
          var isHex = body.charAt(1) === 'x' || body.charAt(1) === 'X';
          var num = parseInt(isHex ? body.slice(2) : body.slice(1), isHex ? 16 : 10);
          if (isFinite(num) && num > 0 && num <= 0x10FFFF) {
            try { return String.fromCodePoint(num); } catch (e) { return match; }
          }
          return match;
        }
        var key = body.toLowerCase();
        return Object.prototype.hasOwnProperty.call(named, key) ? named[key] : match;
      });
  }

  function stripHtml(s) {
    var out = s
      .replace(/<!--[\s\S]*?-->/g, '')
      .replace(/<(script|style|noscript|template)\b[^>]*>[\s\S]*?<\/\1\s*>/gi, '')
      .replace(/<br\s*\/?>/gi, '\n')
      .replace(/<\/(p|div|li|h[1-6]|tr|section|article)\s*>/gi, '\n')
      .replace(/<[^>]*>/g, '');
    out = decodeEntities(out);
    return out.replace(/[ \t]+\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim();
  }

  function applyTransform(fn, name, doneMsg) {
    var before = els.text.value;
    var after;
    try { after = fn(before); }
    catch (e) { toast(name + ' 처리 중 문제가 발생했습니다.'); return; }
    if (after === before) {
      toast(name + ': 바뀐 내용이 없습니다.');
      return;
    }
    setTextWithUndo(after, doneMsg || (name + ' 완료'));
  }

  /* ---------------- 복사 ---------------- */

  function copyToClipboard(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text).then(function () { return true; },
        function () { return fallbackCopy(text); });
    }
    return Promise.resolve(fallbackCopy(text));
  }

  function fallbackCopy(text) {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.top = '-1000px';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    var ok = false;
    try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
    document.body.removeChild(ta);
    return ok;
  }

  function handleCopy() {
    var text = els.text.value;
    if (text === '') {
      toast('복사할 내용이 없습니다.');
      return;
    }
    copyToClipboard(text).then(function (ok) {
      if (ok) toast('전체 내용(' + formatNum(countCodePoints(text)) + '자)을 복사했습니다.');
      else toast('복사에 실패했습니다. 텍스트를 직접 선택해 복사해 주세요.');
    });
  }

  /* ---------------- 임시저장 ---------------- */

  function setSaveStatus(message, cls) {
    els.saveStatus.textContent = message;
    els.saveStatus.className = 'save-status' + (cls ? ' ' + cls : '');
  }

  function scheduleSave() {
    if (!storageOk) return;
    clearTimeout(saveTimer);
    saveTimer = setTimeout(saveNow, 350);
  }

  function saveNow() {
    if (!storageOk) return;
    try {
      var target = parseInt(els.goalTarget.value, 10);
      if (!isFinite(target) || target < 0) target = 0;
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        text: els.text.value,
        target: target,
        basis: els.goalBasis.value,
        savedAt: Date.now()
      }));
      setSaveStatus('임시저장됨 · 이 브라우저에만 보관됩니다', 'saved');
    } catch (e) {
      storageOk = false;
      setSaveStatus('이 브라우저에서는 임시저장을 사용할 수 없습니다', 'error');
    }
  }

  function restoreSaved() {
    var raw = null;
    try { raw = localStorage.getItem(STORAGE_KEY); }
    catch (e) {
      storageOk = false;
      setSaveStatus('이 브라우저에서는 임시저장을 사용할 수 없습니다', 'error');
      return;
    }
    if (!raw) {
      setSaveStatus('입력 내용은 이 브라우저에만 임시저장됩니다');
      return;
    }
    try {
      var data = JSON.parse(raw);
      if (typeof data.text === 'string') els.text.value = data.text;
      if (isFinite(data.target) && data.target >= 0) els.goalTarget.value = String(data.target);
      if (data.basis === 'noSpace' || data.basis === 'eucKr' || data.basis === 'withSpace') {
        els.goalBasis.value = data.basis;
      }
      setSaveStatus('이전에 입력한 내용을 불러왔습니다 · 이 브라우저에만 보관', 'saved');
    } catch (e) {
      setSaveStatus('입력 내용은 이 브라우저에만 임시저장됩니다');
    }
  }

  /* ---------------- 토스트 ---------------- */

  function toast(message) {
    els.toast.textContent = message;
    els.toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      els.toast.classList.remove('show');
    }, 2200);
  }

  /* ---------------- 이벤트 연결 ---------------- */

  function onUserInput() {
    var now = Date.now();
    if (now - lastTypingPush > 700) {
      pushUndo(prevValue);
      lastTypingPush = now;
    }
    prevValue = els.text.value;
    updateStats();
    scheduleSave();
  }

  els.text.addEventListener('input', onUserInput);

  els.btnCollapse.addEventListener('click', function () {
    applyTransform(collapseSpaces, '중복 공백 축소', '중복 공백을 한 칸으로 줄였습니다.');
  });
  els.btnBlankLines.addEventListener('click', function () {
    applyTransform(removeBlankLines, '빈 줄 제거', '빈 줄을 모두 제거했습니다.');
  });
  els.btnLineBreaks.addEventListener('click', function () {
    applyTransform(removeLineBreaks, '줄바꿈 제거', '줄바꿈을 공백 한 칸으로 바꿔 한 줄로 만들었습니다.');
  });
  els.btnTrim.addEventListener('click', function () {
    applyTransform(trimWhitespace, '앞뒤 공백 제거', '문장 맨 앞과 맨 끝의 공백을 제거했습니다.');
  });
  els.btnStripHtml.addEventListener('click', function () {
    applyTransform(stripHtml, 'HTML 태그 제거', 'HTML 태그와 엔티티를 제거했습니다.');
  });
  els.btnUpper.addEventListener('click', function () {
    applyTransform(function (s) { return s.toUpperCase(); }, '영문 대문자', '영문을 모두 대문자로 바꿨습니다.');
  });
  els.btnLower.addEventListener('click', function () {
    applyTransform(function (s) { return s.toLowerCase(); }, '영문 소문자', '영문을 모두 소문자로 바꿨습니다.');
  });
  els.btnUndo.addEventListener('click', undo);
  els.btnCopy.addEventListener('click', handleCopy);

  els.btnSample.addEventListener('click', function () {
    setTextWithUndo(SAMPLE_TEXT, '예시 문장을 넣었습니다.');
  });

  els.btnClear.addEventListener('click', function () {
    if (els.text.value === '') {
      toast('이미 비어 있습니다.');
      return;
    }
    setTextWithUndo('', '내용을 비웠습니다. (되돌리기로 복구할 수 있습니다)');
  });

  els.goalTarget.addEventListener('input', function () {
    var v = parseInt(els.goalTarget.value, 10);
    if (isFinite(v) && v > 1000000) els.goalTarget.value = '1000000';
    if (isFinite(v) && v < 0) els.goalTarget.value = '0';
    updateGoal();
    scheduleSave();
  });

  els.goalBasis.addEventListener('change', function () {
    updateGoal();
    scheduleSave();
  });

  Array.prototype.forEach.call(els.presetBtns, function (btn) {
    btn.addEventListener('click', function () {
      els.goalTarget.value = btn.getAttribute('data-target') || '0';
      updateGoal();
      scheduleSave();
      var t = parseInt(els.goalTarget.value, 10) || 0;
      toast(t > 0 ? '목표를 ' + formatNum(t) + '로 설정했습니다.' : '목표 글자수를 해제했습니다.');
    });
  });

  document.addEventListener('keydown', function (ev) {
    if ((ev.ctrlKey || ev.metaKey) && !ev.shiftKey && (ev.key === 'z' || ev.key === 'Z')) {
      var tag = (ev.target && ev.target.tagName) || '';
      // 텍스트 입력 영역 밖에서 눌렀을 때만 자체 되돌리기 실행 (입력 영역은 브라우저 기본 실행 취소 유지)
      if (tag !== 'TEXTAREA' && tag !== 'INPUT') {
        ev.preventDefault();
        undo();
      }
    }
  });

  /* ---------------- 초기화 ---------------- */

  restoreSaved();
  prevValue = els.text.value;
  updateUndoButton();
  updateStats();
})();
