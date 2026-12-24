/* =========================================================
   RTTP i18n runtime — 한/영 자동 전환 (의존성 없음)
   우선순위: ?lang=ko|en  >  localStorage('rttp_lang')  >  navigator.language
   사용: t('한국어 원문', {변수})  /  RTTP_I18N.setLang('en')
   ========================================================= */
(function () {
  "use strict";

  var STORAGE_KEY = "rttp_lang";
  var DICT = {
"글자수 세기·정리": "Character Counter & Cleanup",
"글자수 세기": "Counter",
"글자수 가이드": "Character Count Guide",
"소개": "About",
"개인정보": "Privacy",
"100% 무료 · 서버 전송 없음 · 회원가입 불필요": "100% free · Nothing sent to a server · No sign-up",
"글자수 세기·바이트 계산기 — 공백 제외·원고지·텍스트 정리": "Character Counter & Byte Calculator — With/Without Spaces, Manuscript Pages & Text Cleanup",
"자기소개서, 블로그, 보고서, 공모전 원고의 글자수를 붙여넣는 즉시 세어 줍니다. 공백 포함·제외 글자수, 자소서용 EUC-KR 바이트, UTF-8 바이트, 단어 수, 줄 수, 200자 원고지 매수까지 한눈에 확인하고 한 번의 클릭으로 지저분한 공백·빈 줄·줄바꿈·HTML 태그를 정리하세요.": "Paste your cover letter, blog post, report or contest entry and get the character count instantly. See characters with and without spaces, cover-letter EUC-KR bytes, UTF-8 bytes, words, lines and 200-character manuscript sheets at a glance — and clean up messy spaces, blank lines, line breaks and HTML tags in one click.",
"✓ 실시간 글자수·바이트·단어·줄·원고지 매수": "✓ Real-time characters, bytes, words, lines & manuscript sheets",
"✓ EUC-KR(한글 2바이트) · UTF-8 바이트 동시 표시": "✓ EUC-KR (Korean = 2 bytes) and UTF-8 bytes shown together",
"✓ 중복 공백·빈 줄·줄바꿈·HTML 태그 원클릭 정리": "✓ One-click cleanup of extra spaces, blank lines, line breaks & HTML tags",
"✓ 되돌리기(Undo) · 전체 복사": "✓ Undo · Copy all",
"✓ 목표 글자수 프로그레스 바 (500·1000·1500·2000)": "✓ Target length progress bar (500 · 1000 · 1500 · 2000)",
"✓ 브라우저 임시저장 · 서버 전송 없음": "✓ Draft saved in your browser · Nothing sent to a server",
"텍스트 입력": "Text input",
"입력하는 즉시 실시간 계산 · 글자수 제한 없음": "Counts live as you type · No length limit",
"여기에 글을 입력하거나 붙여넣으면 공백 포함·제외 글자수, EUC-KR·UTF-8 바이트, 단어 수, 줄 수, 200자 원고지 매수가 실시간으로 계산됩니다. 예시) 자기소개서, 블로그 원고, 보고서, 공모전 원고를 붙여넣어 보세요.": "Type or paste your text here to get characters with and without spaces, EUC-KR and UTF-8 bytes, words, lines and 200-character manuscript sheets in real time.\n\nExample: paste a cover letter, blog draft, report or contest entry.",
"원클릭 텍스트 정리": "One-click text cleanup",
"중복 공백 1개로": "Collapse spaces",
"빈 줄 제거": "Remove blank lines",
"줄바꿈 제거": "Remove line breaks",
"앞뒤 공백 제거": "Trim whitespace",
"HTML 태그 제거": "Strip HTML tags",
"영문 대문자": "UPPERCASE",
"영문 소문자": "lowercase",
"복사·되돌리기": "Copy & undo",
"↩ 되돌리기": "↩ Undo",
"📋 전체 복사": "📋 Copy all",
"예시 넣기": "Insert sample",
"비우기": "Clear",
"입력 내용은 이 브라우저에만 임시저장됩니다": "Your text is saved as a draft only in this browser",
"입력 영역 밖에서 Ctrl+Z → 되돌리기": "Press Ctrl+Z outside the text box → Undo",
"실시간 글자수·바이트": "Live character & byte count",
"공백 포함 글자수": "Characters with spaces",
"띄어쓰기·줄바꿈 포함": "Includes spaces & line breaks",
"공백 제외 글자수": "Characters without spaces",
"공백·줄바꿈 제외": "Excludes spaces & line breaks",
"EUC-KR 바이트": "EUC-KR bytes",
"자소서 기준 · 한글 2바이트": "Cover-letter standard · Korean = 2 bytes",
"UTF-8 바이트": "UTF-8 bytes",
"웹·문서 저장 기준": "Web & document storage standard",
"단어 수": "Words",
"공백 기준 단어": "Split by whitespace",
"줄 수": "Lines",
"줄바꿈 기준": "By line breaks",
"200자 원고지 매수": "200-char manuscript sheets",
"매": "sheets",
"공백 포함 글자수 ÷ 200 (소수 첫째 자리)": "Characters with spaces ÷ 200 (one decimal)",
"※ EUC-KR 기준: 한글·한자·기호 2바이트, 영문·숫자·공백 1바이트, 줄바꿈(Enter) 2바이트, 이모지 3바이트. 이모지 등 서로게이트 문자는 1글자로 셉니다.": "※ EUC-KR basis: Korean, Chinese characters and symbols 2 bytes; English letters, digits and spaces 1 byte; line break (Enter) 2 bytes; emoji 3 bytes. Surrogate characters such as emoji count as one character.",
"목표 글자수 달성률": "Target length progress",
"목표 글자수": "Target length",
"셀 기준": "Count by",
"500자 · 자소서": "500 · cover letter",
"1000자 · 자소서": "1000 · cover letter",
"1500자": "1500",
"2000자 · 블로그": "2000 · blog post",
"목표 없음": "No target",
"0 / 1,000자": "0 / 1,000 chars",
"사용 방법": "How to use",
"텍스트를 붙여넣기": "Paste your text",
"자기소개서, 블로그 원고, 보고서 등 글자수를 확인할 글을 입력 칸에 넣으면 공백 포함·제외 글자수와 바이트가 바로 계산됩니다.": "Put the text you want to measure — a cover letter, blog draft, report and so on — into the box and the characters with and without spaces, plus bytes, are calculated right away.",
"필요한 정리 버튼 누르기": "Press the cleanup buttons you need",
"복사해 온 글의 중복 공백, 빈 줄, 줄바꿈, HTML 태그를 원클릭으로 정리합니다. 잘못 눌렀다면 [되돌리기]로 되돌리면 됩니다.": "Remove extra spaces, blank lines, line breaks and HTML tags from pasted text in one click. If you press the wrong one, use [Undo] to go back.",
"목표 달성률 확인 후 복사": "Check your progress, then copy",
"목표 글자수(500자·1000자 등)를 정하면 프로그레스 바로 달성률을 보여 줍니다. 완성된 글은 [전체 복사]로 한 번에 복사하세요.": "Set a target length (500, 1000 characters and so on) and the progress bar shows how far you are. Copy the finished text in one go with [Copy all].",
"글자수 기준 한눈에 보기": "Counting rules at a glance",
"어디에 쓰느냐에 따라 세는 기준이 다릅니다. 이 도구는 다섯 가지 기준을 동시에 보여 줍니다.": "The way characters are counted depends on where you use them. This tool shows five standards at once.",
"기준": "Standard",
"계산 방법": "How it counts",
"주로 쓰는 곳": "Typical use",
"띄어쓰기·줄바꿈까지 모든 글자를 1글자로 셈 (이모지 1글자)": "Every character counts as 1, including spaces and line breaks (an emoji is 1)",
"자기소개서 500자·1000자, 블로그·보고서 분량": "Cover letters (500 / 1000 chars), blog posts & reports",
"띄어쓰기·줄바꿈·탭을 빼고 셈": "Counts without spaces, line breaks or tabs",
"공모전·원고 분량, 순수 글자 수 확인": "Contest & manuscript length, pure character count",
"한글·한자·기호 2 · 영문/숫자/공백 1 · 줄바꿈 2 · 이모지 3바이트": "Korean, Chinese characters & symbols 2 · letters/digits/spaces 1 · line break 2 · emoji 3 bytes",
"기업 채용 자기소개서 1000바이트·2000바이트 기준": "Company application forms with 1000 / 2000 byte limits",
"한글 3 · 영문/숫자/공백 1 · 줄바꿈 1 · 이모지 4바이트": "Korean 3 · letters/digits/spaces 1 · line break 1 · emoji 4 bytes",
"웹 게시글, 데이터베이스, 파일 용량 확인": "Web posts, databases, file size checks",
"출판·원고지 단위 분량 환산": "Manuscript-sheet length for publishing",
"정확한 계산 기준과 자기소개서·블로그 글자수 활용 팁은": "For the exact counting rules and tips on using character counts for cover letters and blogs, see the",
"에서 자세히 다룹니다.": ".",
"자기소개서 글자수·바이트 계산이 헷갈린가요?": "Confused by cover-letter character and byte limits?",
"공백 포함/제외 차이, 자소서 1000바이트 기준, 200자 원고지 계산법, 텍스트 정리 활용 순서를 정리한 가이드를 읽어 보세요.": "Read the guide to the with/without-space difference, the 1000-byte cover-letter rule, how 200-character manuscript sheets work and the best order for cleaning up text.",
"글자수 가이드 보기 →": "View the Character Count Guide →",
"자주 묻는 질문 (FAQ)": "Frequently Asked Questions (FAQ)",
"공백 포함 글자수와 공백 제외 글자수는 어떻게 다른가요?": "What is the difference between counting with spaces and without spaces?",
"공백 포함 글자수는 띄어쓰기와 줄바꿈까지 모두 글자로 세는 값이고, 공백 제외 글자수는 띄어쓰기·줄바꿈·탭을 뺀 값입니다. 이 도구는 두 값을 동시에 실시간으로 보여 주므로 자기소개서·블로그·보고서의 기준에 맞춰 확인할 수 있습니다.": "Characters with spaces counts every character, including spaces and line breaks; characters without spaces excludes spaces, line breaks and tabs. This tool shows both values live at the same time, so you can check against whichever rule a cover letter, blog or report requires.",
"자기소개서 바이트(Byte)는 어떻게 계산되나요?": "How are cover-letter bytes calculated?",
"자소서에서 흔히 쓰는 EUC-KR 기준으로 한글·한자·기호는 2바이트, 영문·숫자·공백은 1바이트, 줄바꿈(Enter)은 2바이트, 이모지는 3바이트로 계산합니다. 웹·문서 저장 기준인 UTF-8 바이트도 함께 표시되며, UTF-8에서는 한글이 3바이트입니다.": "Under the EUC-KR standard commonly used for cover letters, Korean, Chinese characters and symbols count as 2 bytes, English letters, digits and spaces as 1 byte, a line break (Enter) as 2 bytes and emoji as 3 bytes. UTF-8 bytes — the standard for web and document storage — are also shown; in UTF-8, Korean is 3 bytes.",
"UTF-8과 EUC-KR 바이트 수가 다른 이유는 무엇인가요?": "Why are UTF-8 and EUC-KR byte counts different?",
"같은 한글이라도 문자를 부호로 바꾸는 인코딩 방식에 따라 차지하는 바이트 수가 다릅니다. EUC-KR은 한글 한 글자를 2바이트로, UTF-8은 3바이트로 표현합니다. 기업 채용 사이트는 대부분 EUC-KR 기준을, 요즘 웹 서버·문서 파일은 UTF-8을 사용합니다.": "Even for the same Korean text, the number of bytes depends on the encoding that turns characters into codes. EUC-KR represents each Korean character in 2 bytes; UTF-8 uses 3 bytes. Most company recruitment sites use EUC-KR, while today's web servers and document files use UTF-8.",
"200자 원고지 매수는 어떻게 계산하나요?": "How are 200-character manuscript sheets calculated?",
"공백 포함 글자수를 200으로 나눈 값입니다. 예를 들어 1,050자면 5.3매, 2,000자면 10매입니다. 원고지 매수는 공백 포함 글자수를 기준으로 하며 소수 첫째 자리까지 표시합니다.": "It is the character count with spaces divided by 200. For example, 1,050 characters is 5.3 sheets and 2,000 characters is 10 sheets. Manuscript sheets are based on characters with spaces and shown to one decimal place.",
"입력한 글이 서버로 전송되거나 저장되나요?": "Is the text I enter sent to or stored on a server?",
"아닙니다. 글자수 계산과 텍스트 정리는 모두 이용자의 브라우저 안에서만 처리되며 서버로 전송되지 않습니다. 임시저장 기능은 지금 사용하는 브라우저의 localStorage에만 보관되므로 다른 기기나 다른 브라우저에서는 보이지 않으며, 브라우저 방문 기록을 지우면 함께 삭제됩니다.": "No. Character counting and text cleanup are all processed inside your browser and are never sent to a server. The draft-saving feature keeps your text only in this browser's localStorage, so it isn't visible on another device or browser, and it is deleted when you clear your browser data.",
"텍스트 정리 버튼으로 원문을 망가뜨리면 되돌릴 수 있나요?": "If a cleanup button changes my text, can I undo it?",
"네. 중복 공백 축소, 빈 줄 제거, 줄바꿈 제거, 앞뒤 공백 제거, HTML 태그 제거, 영문 대·소문자 변환 같은 모든 정리 작업은 실행 전 내용을 기억하며, [되돌리기] 버튼으로 최대 60단계까지 차례대로 되돌릴 수 있습니다.": "Yes. Every cleanup action — collapsing extra spaces, removing blank lines, removing line breaks, trimming whitespace, stripping HTML tags and changing letter case — remembers the text from before it ran, and you can step back up to 60 times with the [Undo] button.",
"목표 글자수 프로그레스 바는 어떻게 쓰나요?": "How do I use the target-length progress bar?",
"목표 글자수 칸에 숫자를 입력하거나 500·1000·1500·2000 프리셋을 누르면 아래 프로그레스 바가 달성률을 보여 줍니다. 기준 선택에서 공백 포함 글자수, 공백 제외 글자수, EUC-KR 바이트 중 원하는 기준을 고를 수 있고, 목표를 넘기면 초과 글자수도 알려 줍니다.": "Type a number into the target box or press the 500 · 1000 · 1500 · 2000 presets and the progress bar below shows your progress. Under 'Count by' you can pick characters with spaces, characters without spaces or EUC-KR bytes, and if you go over the target it tells you how many characters you are over.",
"글자수 세기·텍스트 정리기": "Character Counter & Text Cleanup",
"브라우저에서 바로 쓰는 무료 글자수·바이트·원고지 계산 도구": "A free character, byte and manuscript-sheet counting tool that runs right in your browser",
"개인정보처리방침": "Privacy Policy",
"모든 계산과 텍스트 정리는 이용자의 브라우저에서만 처리되며 입력한 내용은 서버로 전송되지 않습니다. 임시저장 데이터는 이 브라우저의 localStorage에만 보관됩니다.": "All counting and text cleanup are processed only in your browser, and what you enter is never sent to a server. Draft data is kept only in this browser's localStorage.",
"© 2026 글자수 세기·텍스트 정리기 · 본 사이트는 Google AdSense 광고를 게재할 수 있습니다.": "© 2026 Character Counter & Text Cleanup · This site may display Google AdSense ads.",
"주요 메뉴": "Main menu",
"글자수 세기 도구": "Character counting tool",
"글자수를 셀 텍스트 입력": "Text to count",
"텍스트 정리 도구": "Text cleanup tools",
"연속된 공백과 탭을 공백 한 칸으로 줄입니다": "Collapse repeated spaces and tabs into a single space",
"내용이 없는 빈 줄을 모두 지웁니다": "Remove all blank lines",
"줄바꿈을 공백 한 칸으로 바꿔 한 줄로 만듭니다": "Replace line breaks with a single space to make one line",
"문장 맨 앞과 맨 끝의 공백을 지웁니다": "Remove leading and trailing whitespace",
"붙여넣은 HTML의 태그와 엔티티(&nbsp; 등)를 제거합니다": "Remove HTML tags and entities (such as &nbsp;) from pasted content",
"영문 글자를 모두 대문자로 바꿉니다": "Convert all English letters to uppercase",
"영문 글자를 모두 소문자로 바꿉니다": "Convert all English letters to lowercase",
"되돌릴 작업이 없습니다": "Nothing to undo",
"입력한 전체 내용을 클립보드에 복사합니다": "Copy the whole text to the clipboard",
"글자수 계산을 연습할 수 있는 예시 문장을 넣습니다": "Insert a sample text to try counting",
"내용을 비웁니다. 되돌리기로 복구할 수 있습니다": "Clear the text. You can restore it with Undo",
"목표 글자수 프리셋": "Target length presets",
"바닥글 메뉴": "Footer menu",
"자": "chars",
"바이트": "bytes",
"{n}{unit} 입력됨": "{n} {unit} entered",
"{cur} / {target}{unit}": "{cur} / {target} {unit}",
"{cur} / {target}{unit} ({pct}%)": "{cur} / {target} {unit} ({pct}%)",
"목표보다 {n}{unit} 초과했습니다. (100% 초과)": "Over the target by {n} {unit}. (more than 100%)",
"목표 글자수를 정확히 채웠습니다!": "You've hit the target exactly!",
"목표까지 {n}{unit} 남았습니다.": "{n} {unit} to go.",
"목표 글자수를 입력하거나 위의 프리셋을 누르면 달성률이 표시됩니다.": "Enter a target length or press a preset above to see your progress.",
"마지막 작업 이전으로 되돌립니다 (남은 횟수 {n})": "Undo the last action (remaining: {n})",
"되돌릴 작업이 없습니다.": "Nothing to undo.",
"되돌렸습니다. (남은 되돌리기 {n}회)": "Undone. (remaining undos: {n})",
"{name} 처리 중 문제가 발생했습니다.": "Something went wrong while running {name}.",
"{name}: 바뀐 내용이 없습니다.": "{name}: no changes.",
"{name} 완료": "{name} done",
"중복 공백 축소": "Collapse spaces",
"중복 공백을 한 칸으로 줄였습니다.": "Collapsed repeated spaces to a single space.",
"빈 줄을 모두 제거했습니다.": "Removed all blank lines.",
"줄바꿈을 공백 한 칸으로 바꿔 한 줄로 만들었습니다.": "Replaced line breaks with single spaces — now one line.",
"문장 맨 앞과 맨 끝의 공백을 제거했습니다.": "Removed leading and trailing whitespace.",
"HTML 태그와 엔티티를 제거했습니다.": "Removed HTML tags and entities.",
"영문을 모두 대문자로 바꿨습니다.": "Converted all English letters to uppercase.",
"영문을 모두 소문자로 바꿨습니다.": "Converted all English letters to lowercase.",
"복사할 내용이 없습니다.": "There is nothing to copy.",
"전체 내용({n}자)을 복사했습니다.": "Copied all text ({n} chars).",
"복사에 실패했습니다. 텍스트를 직접 선택해 복사해 주세요.": "Copy failed. Please select the text and copy it manually.",
"임시저장됨 · 이 브라우저에만 보관됩니다": "Draft saved · stored only in this browser",
"이 브라우저에서는 임시저장을 사용할 수 없습니다": "Draft saving isn't available in this browser",
"이전에 입력한 내용을 불러왔습니다 · 이 브라우저에만 보관": "Restored your previous text · stored only in this browser",
"예시 문장을 넣었습니다.": "Sample text inserted.",
"이미 비어 있습니다.": "It's already empty.",
"내용을 비웠습니다. (되돌리기로 복구할 수 있습니다)": "Cleared. (You can restore it with Undo)",
"목표를 {n}로 설정했습니다.": "Target set to {n}.",
"목표 글자수를 해제했습니다.": "Target cleared."
};      /* ko 원문 -> en 번역 */
  var BLOCKS = {};  /* data-i18n-block 키 -> en HTML */
  var META = {"title": "Character Counter & Byte Calculator — Characters Without Spaces, 200-Char Manuscript Pages, Text Cleanup (Free)", "description": "A free character counter that works the moment you paste. Counts characters with and without spaces, cover-letter EUC-KR bytes (Korean = 2 bytes), UTF-8 bytes, words, lines and 200-character manuscript sheets in real time, plus one-click cleanup of extra spaces, blank lines, line breaks and HTML tags, undo, a target progress bar and browser-only draft saving. Nothing is sent to a server.", "ogTitle": "Character Counter & Byte Calculator — With/Without Spaces, Manuscript Pages, Text Cleanup (Free)", "ogDescription": "Count characters with and without spaces, EUC-KR and UTF-8 bytes, words, lines and 200-character manuscript sheets in real time. Clean up extra spaces, blank lines, line breaks and HTML tags, with undo and a target progress bar — free.", "ogSiteName": "Character Counter & Text Cleanup"};      /* title / description / og */

  function norm(s) {
    return String(s == null ? "" : s).replace(/\s+/g, " ").trim();
  }
  function has(obj, key) {
    return Object.prototype.hasOwnProperty.call(obj, key);
  }

  function readQueryLang() {
    try {
      var q = new URLSearchParams(window.location.search).get("lang");
      q = (q || "").toLowerCase();
      return (q === "ko" || q === "en") ? q : "";
    } catch (e) { return ""; }
  }

  function resolveLang() {
    var q = readQueryLang();
    if (q) return q;
    try {
      var s = localStorage.getItem(STORAGE_KEY);
      if (s === "ko" || s === "en") return s;
    } catch (e) {}
    return ((navigator.language || "").toLowerCase().indexOf("ko") === 0) ? "ko" : "en";
  }

  var lang = resolveLang();
  var listeners = [];
  var missingDynamic = {};
  var missingStatic = {};
  var origText = typeof WeakMap !== "undefined" ? new WeakMap() : null;
  var origAttr = typeof WeakMap !== "undefined" ? new WeakMap() : null;
  var origBlock = typeof WeakMap !== "undefined" ? new WeakMap() : null;

  function interpolate(s, vars) {
    if (!vars) return s;
    return String(s).replace(/\{(\w+)\}/g, function (m, k) {
      return has(vars, k) ? String(vars[k]) : m;
    });
  }

  /* 동적 문자열 번역. ko 모드에서는 원문 그대로(변수만 치환). */
  function t(key, vars) {
    var out = key;
    if (lang === "en") {
      if (has(DICT, key)) out = DICT[key];
      else { missingDynamic[key] = 1; out = key; }
    }
    return interpolate(out, vars);
  }

  var SKIP_TAGS = { SCRIPT: 1, STYLE: 1, NOSCRIPT: 1, TEXTAREA: 1, CODE: 1 };

  function skipAncestor(node) {
    var p = node.parentNode;
    while (p && p.nodeType === 1) {
      if (SKIP_TAGS[p.tagName]) return true;
      if (p.hasAttribute && (p.hasAttribute("data-i18n-skip") || p.hasAttribute("data-i18n-block"))) return true;
      p = p.parentNode;
    }
    return false;
  }

  function applyBlocks(root) {
    if (!root || !origBlock) return;
    var els = root.querySelectorAll("[data-i18n-block]");
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      var key = el.getAttribute("data-i18n-block");
      if (!origBlock.has(el)) origBlock.set(el, el.innerHTML);
      if (lang === "en" && has(BLOCKS, key)) el.innerHTML = BLOCKS[key];
      else el.innerHTML = origBlock.get(el);
    }
  }

  function applyText(root) {
    if (!root || !document.createTreeWalker || !origText) return;
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
    var nodes = [], n;
    while ((n = w.nextNode())) {
      if (!norm(n.nodeValue)) continue;
      if (skipAncestor(n)) continue;
      nodes.push(n);
    }
    for (var i = 0; i < nodes.length; i++) {
      var node = nodes[i];
      if (!origText.has(node)) origText.set(node, node.nodeValue);
      var orig = origText.get(node);
      var key = norm(orig);
      if (lang === "en" && has(DICT, key)) {
        var lead = orig.match(/^\s*/)[0];
        var trail = orig.match(/\s*$/)[0];
        node.nodeValue = lead + DICT[key] + trail;
      } else {
        if (lang === "en" && /[\uac00-\ud7a3]/.test(key)) missingStatic[key] = 1;
        node.nodeValue = orig;
      }
    }
  }

  var ATTRS = ["placeholder", "title", "aria-label", "alt"];

  function applyAttrs(root) {
    if (!root || !origAttr) return;
    var els = root.querySelectorAll("[placeholder],[title],[aria-label],[alt]");
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      if (el.closest && el.closest("[data-i18n-block]")) continue;
      var store = origAttr.get(el);
      if (!store) { store = {}; origAttr.set(el, store); }
      for (var j = 0; j < ATTRS.length; j++) {
        var a = ATTRS[j];
        if (!el.hasAttribute(a)) continue;
        if (!(a in store)) store[a] = el.getAttribute(a);
        var orig = store[a];
        var key = norm(orig);
        if (!key) continue;
        if (lang === "en" && has(DICT, key)) el.setAttribute(a, DICT[key]);
        else el.setAttribute(a, orig);
      }
    }
  }

  var metaOrig = null;

  function setMetaContent(sel, val) {
    if (val === null || val === undefined) return;
    var m = document.querySelector(sel);
    if (m) m.setAttribute("content", val);
  }

  function applyMeta() {
    if (!metaOrig) {
      var md = document.querySelector('meta[name="description"]');
      var ogt = document.querySelector('meta[property="og:title"]');
      var ogd = document.querySelector('meta[property="og:description"]');
      var ogs = document.querySelector('meta[property="og:site_name"]');
      metaOrig = {
        title: document.title,
        description: md ? md.getAttribute("content") : null,
        ogTitle: ogt ? ogt.getAttribute("content") : null,
        ogDesc: ogd ? ogd.getAttribute("content") : null,
        ogSite: ogs ? ogs.getAttribute("content") : null
      };
    }
    var en = lang === "en";
    document.documentElement.setAttribute("lang", en ? "en" : "ko");
    document.title = (en && META.title) ? META.title : metaOrig.title;
    setMetaContent('meta[name="description"]', (en && META.description) ? META.description : metaOrig.description);
    setMetaContent('meta[property="og:title"]', (en && META.ogTitle) ? META.ogTitle : metaOrig.ogTitle);
    setMetaContent('meta[property="og:description"]', (en && META.ogDescription) ? META.ogDescription : metaOrig.ogDesc);
    setMetaContent('meta[property="og:site_name"]', (en && META.ogSiteName) ? META.ogSiteName : metaOrig.ogSite);
  }

  function syncButtons() {
    var btns = document.querySelectorAll(".lang-btn[data-lang]");
    for (var i = 0; i < btns.length; i++) {
      var on = btns[i].getAttribute("data-lang") === lang;
      btns[i].setAttribute("aria-pressed", on ? "true" : "false");
      btns[i].classList.toggle("active", on);
    }
  }

  function apply() {
    applyBlocks(document.body);
    applyText(document.body);
    applyAttrs(document.body);
    applyMeta();
    syncButtons();
  }

  function setLang(l) {
    if (l !== "ko" && l !== "en") return;
    lang = l;
    try { localStorage.setItem(STORAGE_KEY, l); } catch (e) {}
    try {
      var u = new URL(window.location.href);
      u.searchParams.set("lang", l);
      window.history.replaceState(null, "", u.pathname + u.search + u.hash);
    } catch (e) {}
    apply();
    for (var i = 0; i < listeners.length; i++) {
      try { listeners[i](lang); } catch (e) { if (window.console) console.error("[i18n] listener error", e); }
    }
  }

  function onChange(cb) {
    if (typeof cb === "function") listeners.push(cb);
  }

  function init() {
    apply();
    var btns = document.querySelectorAll(".lang-btn[data-lang]");
    for (var i = 0; i < btns.length; i++) {
      (function (btn) {
        btn.addEventListener("click", function () { setLang(btn.getAttribute("data-lang")); });
      })(btns[i]);
    }
  }

  window.RTTP_I18N = {
    get lang() { return lang; },
    t: t,
    norm: norm,
    setLang: setLang,
    apply: apply,
    onChange: onChange,
    missing: function () { return { dynamic: Object.keys(missingDynamic), statics: Object.keys(missingStatic) }; }
  };
  window.t = t;

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
