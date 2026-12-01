/* Token playground for /igraonica/tokeni/
   Everything runs in the browser. The split is an illustration, not a
   real model tokenizer. Nothing is downloaded and nothing is sent away.

   How to add or edit an example sentence
   ---------------------------------------
   1. Open the EXAMPLES list below.
   2. Copy one block.
   3. Set id to a short name with no spaces, and text to the sentence
      readers will click. Set lang to "en" for an English sentence.
      Leave lang off for Bosnian.
   4. Save the file and open /igraonica/tokeni/.

   How to edit the small word list
   -------------------------------
   WHOLE_WORDS  A word here stays one single token. Capitals do not
                matter: "The" and "the" are the same. A word on this
                list stays whole even if it contains č ć š ž đ.
   CHUNKS       Pieces used to break a word that is NOT on WHOLE_WORDS.
                Longer pieces win. The order of the list does not matter.
   COMPARE      The two sentences in the side-by-side box.

   How a rarer word is broken
   --------------------------
   1. Walk the word from the left.
   2. The letters č ć š ž đ are always their own token. The letter
      right after one of them is its own token too, so the diacritic
      adds a piece instead of just standing in for a plain letter.
   3. Otherwise take the longest CHUNKS piece that fits here.
   4. If none fits, take two letters (one, if the next letter is a
      diacritic or the word has ended).
   5. If that still did not give the word more pieces than the same
      word with č→c, ć→c, š→s, ž→z, đ→d, one longer piece is split
      so the diacritic really costs an extra piece. This mostly
      happens when the diacritic is the last letter.

   Pretend IDs are a small hash of the piece, ignoring capitals.
   The same piece always gets the same number. The numbers are made up.
*/
(function () {
    "use strict";

    var MAX_CHARS = 400;

    var EXAMPLES = [
        { id: "djaci", text: "Đaci čitaju knjige u čitaonici." },
        { id: "students", text: "Students read books in the reading room.", lang: "en" },
        { id: "token", text: "Šta je token i zašto je važan?" },
        { id: "macka", text: "Mačka nije pojela ribu jer je bila prevelika." }
    ];

    var COMPARE = {
        bs: "Đaci čitaju knjige u čitaonici.",
        en: "Students read books in the reading room."
    };

    var WHOLE_WORDS = [
        "i", "u", "je", "se", "na", "da", "ne", "to", "su", "za", "od", "iz",
        "sa", "s", "o", "a", "ali", "ili", "kao", "što", "šta", "sta", "kako",
        "ovo", "taj", "ta", "te", "ti", "sam", "si", "smo", "ste", "nije",
        "po", "do", "bi", "mi", "vi", "on", "ona", "oni", "one", "ga", "ju",
        "ih", "im", "jer", "bila", "bio", "bilo", "kad", "ako", "samo", "sve",
        "token",
        "the", "an", "of", "and", "in", "is", "it", "for", "with", "that",
        "this", "are", "was", "be", "as", "at", "by", "from", "or", "not",
        "students", "read", "books", "reading", "room", "cat", "sat", "mat",
        "what", "why", "does", "matter", "text", "word", "model", "you", "we",
        "they", "have", "has", "do", "did"
    ];

    var CHUNKS = [
        "anje", "enje", "tion", "ing", "pre", "pri", "ent", "ost", "ova",
        "ovi", "ava", "ici", "aju", "nje", "ci", "ta", "on", "ni", "ra",
        "va", "mo", "ko", "po", "za", "na", "je", "ti", "to", "st", "re",
        "er", "ed", "ly", "un", "in", "ju", "ac", "aj", "ov", "ic", "nj",
        "lj", "el", "al", "ka", "ma", "ri", "bu", "la", "ve", "li", "ik",
        "ji", "ge", "eb", "oj", "ck"
    ];

    var MARK_FOLD = { "č": "c", "ć": "c", "š": "s", "ž": "z", "đ": "d" };

    var WHOLE = {};
    var CHUNK_LIST = CHUNKS.slice().sort(function (a, b) {
        return b.length - a.length;
    });

    for (var w = 0; w < WHOLE_WORDS.length; w++) {
        WHOLE[WHOLE_WORDS[w].toLowerCase()] = true;
    }

    function isLetter(ch) {
        return /\p{L}/u.test(ch);
    }

    function isDigit(ch) {
        return /\p{N}/u.test(ch);
    }

    function isSpace(ch) {
        return /\s/.test(ch);
    }

    function isDiacritic(ch) {
        return "čćšžđČĆŠŽĐ".indexOf(ch) !== -1;
    }

    function chunkSize(lower, i) {
        var c, piece;
        for (c = 0; c < CHUNK_LIST.length; c++) {
            piece = CHUNK_LIST[c];
            if (lower.substr(i, piece.length) === piece) return piece.length;
        }
        return 0;
    }

    function countDiacritics(word) {
        var n = 0;
        var i;
        for (i = 0; i < word.length; i++) {
            if (isDiacritic(word.charAt(i))) n += 1;
        }
        return n;
    }

    function foldDiacritics(word) {
        var out = "";
        var i, low;
        for (i = 0; i < word.length; i++) {
            low = word.charAt(i).toLowerCase();
            out += MARK_FOLD[low] || low;
        }
        return out;
    }

    // Break one word. Diacritics are their own piece, and so is the
    // letter that follows them. Does not look at WHOLE_WORDS.
    function breakCore(word) {
        var parts = [];
        var lower = word.toLowerCase();
        var i = 0;
        var ch, size, next;

        while (i < word.length) {
            ch = word.charAt(i);
            if (isDiacritic(ch)) {
                parts.push(ch);
                i += 1;
                if (i < word.length && !isDiacritic(word.charAt(i))) {
                    parts.push(word.charAt(i));
                    i += 1;
                }
                continue;
            }
            size = chunkSize(lower, i);
            if (!size) {
                next = i + 1 < word.length ? word.charAt(i + 1) : "";
                size = next && !isDiacritic(next) ? 2 : 1;
            }
            if (i + size > word.length) size = word.length - i;
            parts.push(word.slice(i, i + size));
            i += size;
        }
        return parts;
    }

    // If the diacritics did not raise the piece count, split one longer
    // piece. Repeats once per diacritic that is still "missing".
    function addExtraPieces(word, parts) {
        var marks = countDiacritics(word);
        var folded, target, guard, idx, best, p, piece;

        if (!marks) return parts;
        folded = breakCore(foldDiacritics(word));
        target = folded.length + marks;
        if (target > word.length) target = word.length;
        guard = 0;
        while (parts.length < target && guard < word.length) {
            guard += 1;
            idx = -1;
            best = 1;
            for (p = 0; p < parts.length; p++) {
                if (parts[p].length > best) {
                    best = parts[p].length;
                    idx = p;
                }
            }
            if (idx < 0) break;
            piece = parts[idx];
            parts.splice(idx, 1, piece.charAt(0), piece.slice(1));
        }
        return parts;
    }

    function breakWord(word) {
        if (WHOLE[word.toLowerCase()]) return [word];
        return addExtraPieces(word, breakCore(word));
    }

    // Groups keep the pieces of one word together. Spaces are not tokens.
    // Punctuation and other symbols are their own one-character tokens.
    function tokenize(text) {
        var groups = [];
        var i = 0;
        var ch, j;

        while (i < text.length) {
            ch = text.charAt(i);
            if (isSpace(ch)) {
                i += 1;
                continue;
            }
            if (isDigit(ch)) {
                j = i + 1;
                while (j < text.length && isDigit(text.charAt(j))) j += 1;
                groups.push({ kind: "word", parts: [text.slice(i, j)] });
                i = j;
                continue;
            }
            if (isLetter(ch)) {
                j = i + 1;
                while (j < text.length && isLetter(text.charAt(j))) j += 1;
                groups.push({ kind: "word", parts: breakWord(text.slice(i, j)) });
                i = j;
                continue;
            }
            groups.push({ kind: "mark", parts: [ch] });
            i += 1;
        }
        return groups;
    }

    function tokenCount(groups) {
        var n = 0;
        var g;
        for (g = 0; g < groups.length; g++) n += groups[g].parts.length;
        return n;
    }

    // Made-up id, stable for the same piece. Capitals are ignored.
    function pretendId(text) {
        var key = text.toLowerCase();
        var h = 0;
        var i;
        for (i = 0; i < key.length; i++) {
            h = (h * 33 + key.charCodeAt(i)) >>> 0;
        }
        return (h % 9000) + 1000;
    }

    function toneFor(text, kind) {
        if (kind === "mark") return "mark";
        return String(pretendId(text) % 7);
    }

    function countParts(text) {
        var clipped = text.slice(0, MAX_CHARS);
        var groups = tokenize(clipped);
        return {
            text: clipped,
            groups: groups,
            tokens: tokenCount(groups),
            chars: clipped.length,
            truncated: text.length > MAX_CHARS
        };
    }

    var api = {
        EXAMPLES: EXAMPLES,
        COMPARE: COMPARE,
        WHOLE_WORDS: WHOLE_WORDS,
        tokenize: tokenize,
        tokenCount: tokenCount,
        pretendId: pretendId,
        countParts: countParts
    };

    if (typeof module !== "undefined" && module.exports) module.exports = api;
    if (typeof document === "undefined") return;

    var root = document.getElementById("tok");
    if (!root) return;

    var examplesEl = document.getElementById("tok-examples");
    var input = document.getElementById("tok-input");
    var clearBtn = document.getElementById("tok-clear");
    var idsToggle = document.getElementById("tok-ids");
    var countEl = document.getElementById("tok-count");
    var charsEl = document.getElementById("tok-chars");
    var avgEl = document.getElementById("tok-avg");
    var chipsEl = document.getElementById("tok-chips");
    var truncatedEl = document.getElementById("tok-truncated");
    var live = document.getElementById("tok-live");
    var fallback = document.getElementById("tok-fallback");
    var compareBs = document.getElementById("tok-compare-bs");
    var compareEn = document.getElementById("tok-compare-en");
    var compareSummary = document.getElementById("tok-compare-summary");

    if (!examplesEl || !input || !chipsEl) return;
    if (fallback) fallback.remove();

    var liveTimer = null;

    function tokenWord(n) {
        var mod10 = n % 10;
        var mod100 = n % 100;
        if (mod10 === 1 && mod100 !== 11) return "token";
        return "tokena";
    }

    function znakWord(n) {
        var mod10 = n % 10;
        var mod100 = n % 100;
        if (mod10 === 1 && mod100 !== 11) return "znak";
        if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return "znaka";
        return "znakova";
    }

    function formatAvg(chars, tokens) {
        if (!tokens) return "—";
        return (chars / tokens).toFixed(1).replace(".", ",");
    }

    function make(tag, className) {
        var el = document.createElement(tag);
        if (className) el.className = className;
        return el;
    }

    function renderFlow(mount, groups) {
        var list = make("ul", "tok-flow");
        var g, group, p, chip, piece, num, sr;

        list.setAttribute("aria-label", "Tokeni");
        for (g = 0; g < groups.length; g++) {
            group = make("li", "tok-group" + (groups[g].kind === "mark" ? " is-mark" : "") + (groups[g].parts.length > 1 ? " is-split" : ""));
            for (p = 0; p < groups[g].parts.length; p++) {
                chip = make("span", "tok-chip");
                chip.setAttribute("data-tone", toneFor(groups[g].parts[p], groups[g].kind));
                piece = make("span", "tok-piece");
                piece.textContent = groups[g].parts[p];
                num = make("span", "tok-num");
                sr = make("span", "tok-sr");
                sr.textContent = "broj ";
                num.appendChild(sr);
                num.appendChild(document.createTextNode(String(pretendId(groups[g].parts[p]))));
                chip.appendChild(piece);
                chip.appendChild(num);
                group.appendChild(chip);
            }
            list.appendChild(group);
        }
        mount.textContent = "";
        mount.appendChild(list);
    }

    function setPressed(id) {
        var buttons = examplesEl.querySelectorAll(".tok-example");
        var i;
        for (i = 0; i < buttons.length; i++) {
            buttons[i].setAttribute("aria-pressed", buttons[i].getAttribute("data-id") === id ? "true" : "false");
        }
    }

    function matchingExample(text) {
        var i;
        for (i = 0; i < EXAMPLES.length; i++) {
            if (EXAMPLES[i].text === text) return EXAMPLES[i].id;
        }
        return "";
    }

    function announce(chars, tokens, avg) {
        if (!live) return;
        if (!tokens && !chars) {
            live.textContent = "Nema teksta.";
            return;
        }
        if (!tokens) {
            live.textContent = chars + " " + znakWord(chars) + ", nema tokena.";
            return;
        }
        live.textContent = tokens + " " + tokenWord(tokens) + ", " + chars + " " + znakWord(chars) + ", prosjek " + avg + ".";
    }

    function renderInput(announceNow) {
        var result = countParts(input.value);
        var avg = formatAvg(result.chars, result.tokens);

        countEl.textContent = String(result.tokens);
        charsEl.textContent = String(result.chars);
        avgEl.textContent = avg;
        setPressed(matchingExample(input.value));

        if (!result.tokens) {
            chipsEl.textContent = "";
            var empty = make("p", "tok-empty");
            empty.textContent = "Upišite tekst ili kliknite primjer. Komadi će se pojaviti ovdje.";
            chipsEl.appendChild(empty);
        } else {
            renderFlow(chipsEl, result.groups);
        }

        if (truncatedEl) truncatedEl.hidden = !result.truncated;

        if (announceNow) {
            if (liveTimer) clearTimeout(liveTimer);
            announce(result.chars, result.tokens, avg);
        } else {
            if (liveTimer) clearTimeout(liveTimer);
            liveTimer = setTimeout(function () {
                announce(result.chars, result.tokens, avg);
            }, 400);
        }
    }

    function columnStats(result) {
        var avg = formatAvg(result.chars, result.tokens);
        return result.tokens + " " + tokenWord(result.tokens) + " · " + result.chars + " " + znakWord(result.chars) + " · prosjek " + avg;
    }

    function renderCompare() {
        var bs = countParts(COMPARE.bs);
        var en = countParts(COMPARE.en);
        var line;

        if (!compareBs || !compareEn) return;
        compareBs.querySelector(".tok-col-sentence").textContent = COMPARE.bs;
        compareEn.querySelector(".tok-col-sentence").textContent = COMPARE.en;
        renderFlow(compareBs.querySelector(".tok-col-chips"), bs.groups);
        renderFlow(compareEn.querySelector(".tok-col-chips"), en.groups);
        compareBs.querySelector(".tok-col-stats").textContent = columnStats(bs);
        compareEn.querySelector(".tok-col-stats").textContent = columnStats(en);

        line = "Bosanska rečenica: " + bs.tokens + " " + tokenWord(bs.tokens) + ". Engleska: " + en.tokens + " " + tokenWord(en.tokens) + ". ";
        if (bs.tokens > en.tokens) {
            line += "U ovoj ilustraciji bosanski se lomi na više komada. ";
        } else if (en.tokens > bs.tokens) {
            line += "U ovoj ilustraciji engleski se lomi na više komada. ";
        } else {
            line += "U ovoj ilustraciji obje imaju isti broj komada. ";
        }
        line += "Pravi tokenizator dao bi druge brojeve.";
        if (compareSummary) compareSummary.textContent = line;
    }

    function buildExamples() {
        var i, btn;
        for (i = 0; i < EXAMPLES.length; i++) {
            btn = make("button", "tok-example");
            btn.type = "button";
            btn.setAttribute("data-id", EXAMPLES[i].id);
            btn.setAttribute("aria-pressed", "false");
            btn.setAttribute("lang", EXAMPLES[i].lang || "bs");
            btn.textContent = EXAMPLES[i].text;
            examplesEl.appendChild(btn);
        }
        examplesEl.addEventListener("click", function (event) {
            var button = event.target.closest(".tok-example");
            var id, found, n;
            if (!button) return;
            id = button.getAttribute("data-id");
            found = null;
            for (n = 0; n < EXAMPLES.length; n++) {
                if (EXAMPLES[n].id === id) found = EXAMPLES[n];
            }
            if (!found) return;
            input.value = found.text;
            renderInput(true);
        });
    }

    buildExamples();
    renderCompare();

    input.addEventListener("input", function () {
        renderInput(false);
    });

    if (clearBtn) {
        clearBtn.addEventListener("click", function () {
            input.value = "";
            renderInput(true);
            input.focus();
        });
    }

    if (idsToggle) {
        idsToggle.addEventListener("change", function () {
            root.classList.toggle("tok-show-ids", idsToggle.checked);
            if (live) {
                live.textContent = idsToggle.checked
                    ? "Izmišljeni brojevi su prikazani ispod komada."
                    : "Izmišljeni brojevi su skriveni.";
            }
        });
    }

    input.value = EXAMPLES[0].text;
    renderInput(true);
})();
