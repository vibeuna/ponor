/* Attention playground for /igraonica/paznja/
   Everything runs in the browser. Weights are an illustration, not a model.

   How to add an example sentence
   ------------------------------
   1. Copy an object in EXAMPLES.
   2. Set id, text (the sentence), focus (which word is selected when the
      example opens — count words from 0), and note (one Bosnian sentence
      shown above the arcs).
   3. For each head, rows has one entry per word, in the same order as the
      sentence. An entry maps other word indexes to a strength.
      Leave the word itself out. Strengths are relative: each word's row is
      scaled so the links from that word add up to 100%.
   4. Open /igraonica/paznja/ and click the new sentence.
   If rows are missing or the wrong length, that sentence falls back to the
   rough in-browser rule used for typed text.
*/
(function () {
    "use strict";

    var MAX_TOKENS = 16;
    var HEADS = [
        {
            id: "susjedi",
            title: "Susjedi",
            hint: "Riječ najviše gleda one odmah pored sebe."
        },
        {
            id: "subjekat",
            title: "Subjekat i glagol",
            hint: "Imenica i glagol traže jedno drugo."
        },
        {
            id: "zamjenica",
            title: "Zamjenica",
            hint: "Zamjenica se vraća na imenicu o kojoj se radi."
        }
    ];

    var EXAMPLES = [
        {
            id: "macka",
            text: "Mačka nije pojela ribu jer je bila prevelika.",
            focus: 5,
            note: "Riječ „je“ ovdje stoji umjesto ribe: riba je bila prevelika, zato je mačka nije pojela.",
            heads: {
                susjedi: [
                    { 1: 72, 2: 20, 3: 8 },
                    { 0: 42, 2: 46, 3: 12 },
                    { 1: 38, 3: 36, 0: 16, 4: 10 },
                    { 2: 44, 4: 26, 1: 16, 5: 14 },
                    { 3: 32, 5: 42, 2: 14, 6: 12 },
                    { 4: 34, 6: 40, 3: 14, 7: 12 },
                    { 5: 42, 7: 44, 4: 14 },
                    { 6: 62, 5: 26, 4: 12 }
                ],
                subjekat: [
                    { 2: 64, 1: 22, 3: 14 },
                    { 2: 55, 0: 28, 3: 17 },
                    { 0: 50, 3: 34, 1: 16 },
                    { 2: 58, 0: 24, 7: 18 },
                    { 2: 28, 6: 42, 5: 30 },
                    { 6: 48, 2: 22, 0: 18, 7: 12 },
                    { 7: 46, 2: 22, 0: 18, 5: 14 },
                    { 6: 48, 3: 32, 2: 20 }
                ],
                zamjenica: [
                    { 2: 42, 3: 36, 1: 22 },
                    { 2: 40, 0: 32, 3: 28 },
                    { 3: 52, 0: 34, 1: 14 },
                    { 2: 38, 7: 34, 0: 18, 5: 10 },
                    { 5: 34, 3: 28, 6: 22, 7: 16 },
                    { 3: 62, 7: 18, 0: 12, 6: 8 },
                    { 3: 46, 7: 32, 5: 22 },
                    { 3: 58, 5: 24, 6: 18 }
                ]
            }
        },
        {
            id: "luk",
            text: "Luk je zagorio u tavi.",
            focus: 0,
            note: "„Luk“ može biti povrće ili oružje. Uz „zagorio“ i „tavi“ ilustracija vuče ka povrću.",
            heads: {
                susjedi: [
                    { 1: 68, 2: 24, 4: 8 },
                    { 0: 40, 2: 48, 3: 12 },
                    { 1: 36, 3: 28, 4: 24, 0: 12 },
                    { 2: 40, 4: 42, 1: 18 },
                    { 3: 55, 2: 32, 1: 13 }
                ],
                subjekat: [
                    { 2: 70, 4: 18, 1: 12 },
                    { 2: 48, 0: 40, 4: 12 },
                    { 0: 58, 4: 28, 1: 14 },
                    { 4: 45, 2: 40, 0: 15 },
                    { 2: 62, 0: 28, 3: 10 }
                ],
                zamjenica: [
                    { 2: 48, 4: 40, 1: 12 },
                    { 0: 46, 2: 42, 4: 12 },
                    { 0: 44, 4: 40, 1: 16 },
                    { 4: 50, 2: 30, 0: 20 },
                    { 0: 42, 2: 40, 3: 18 }
                ]
            }
        },
        {
            id: "pas",
            text: "Pas trči po livadi.",
            focus: 0,
            note: "Nema zamjenice. Glava „Zamjenica“ zato ostaje blaga, a „Subjekat i glagol“ veže psa i glagol „trči“.",
            heads: {
                susjedi: [
                    { 1: 78, 2: 14, 3: 8 },
                    { 0: 42, 2: 36, 3: 22 },
                    { 1: 40, 3: 48, 0: 12 },
                    { 2: 58, 1: 32, 0: 10 }
                ],
                subjekat: [
                    { 1: 82, 3: 12, 2: 6 },
                    { 0: 68, 3: 24, 2: 8 },
                    { 3: 48, 1: 40, 0: 12 },
                    { 1: 62, 0: 28, 2: 10 }
                ],
                zamjenica: [
                    { 1: 55, 3: 35, 2: 10 },
                    { 0: 50, 3: 38, 2: 12 },
                    { 3: 48, 1: 32, 0: 20 },
                    { 1: 40, 0: 40, 2: 20 }
                ]
            }
        },
        {
            id: "djecak",
            text: "Dječak je ostavio ranac jer mu je bio pretežak.",
            focus: 5,
            note: "„Mu“ se vraća na dječaka. Drugo „je“ i „pretežak“ gledaju ranac: ranac je bio pretežak.",
            heads: {
                susjedi: [
                    { 1: 70, 2: 22, 3: 8 },
                    { 0: 38, 2: 48, 3: 14 },
                    { 1: 34, 3: 40, 0: 16, 4: 10 },
                    { 2: 42, 4: 24, 1: 14, 5: 12, 0: 8 },
                    { 3: 30, 5: 40, 2: 16, 6: 14 },
                    { 4: 28, 6: 38, 3: 18, 7: 16 },
                    { 5: 32, 7: 40, 4: 14, 8: 14 },
                    { 6: 36, 8: 46, 5: 18 },
                    { 7: 60, 6: 26, 5: 14 }
                ],
                subjekat: [
                    { 2: 66, 1: 18, 3: 16 },
                    { 2: 50, 0: 34, 3: 16 },
                    { 0: 52, 3: 34, 1: 14 },
                    { 2: 48, 8: 28, 0: 16, 7: 8 },
                    { 7: 36, 2: 24, 5: 22, 6: 18 },
                    { 0: 40, 2: 22, 7: 20, 6: 18 },
                    { 7: 42, 3: 24, 8: 20, 0: 14 },
                    { 8: 40, 3: 28, 2: 18, 6: 14 },
                    { 3: 55, 7: 30, 2: 15 }
                ],
                zamjenica: [
                    { 2: 40, 3: 32, 5: 16, 1: 12 },
                    { 0: 44, 2: 40, 3: 16 },
                    { 0: 46, 3: 40, 1: 14 },
                    { 8: 36, 2: 28, 6: 20, 0: 16 },
                    { 5: 30, 6: 28, 3: 24, 8: 18 },
                    { 0: 64, 3: 14, 2: 12, 6: 10 },
                    { 3: 58, 8: 22, 0: 12, 7: 8 },
                    { 3: 42, 8: 36, 6: 14, 0: 8 },
                    { 3: 62, 6: 20, 7: 18 }
                ]
            }
        },
        {
            id: "kafa",
            text: "Kafa iz kafića je bolja od kafe kod kuće.",
            focus: 6,
            note: "„Kafe“ i „kafa“ su ista riječ u drugom obliku, pa gledaju jedna drugu.",
            heads: {
                susjedi: [
                    { 1: 62, 2: 28, 3: 10 },
                    { 0: 40, 2: 48, 3: 12 },
                    { 1: 36, 3: 28, 0: 22, 4: 14 },
                    { 2: 30, 4: 42, 1: 16, 5: 12 },
                    { 3: 34, 5: 32, 2: 18, 6: 16 },
                    { 4: 36, 6: 42, 3: 12, 7: 10 },
                    { 5: 34, 7: 30, 4: 18, 8: 10, 0: 8 },
                    { 6: 40, 8: 46, 5: 14 },
                    { 7: 58, 6: 28, 5: 14 }
                ],
                subjekat: [
                    { 4: 48, 3: 22, 6: 18, 2: 12 },
                    { 2: 55, 0: 25, 4: 20 },
                    { 0: 30, 4: 28, 1: 22, 8: 20 },
                    { 4: 52, 0: 32, 6: 16 },
                    { 0: 46, 6: 28, 3: 16, 8: 10 },
                    { 6: 48, 4: 32, 0: 20 },
                    { 0: 50, 4: 30, 8: 20 },
                    { 8: 62, 6: 22, 4: 16 },
                    { 6: 36, 4: 28, 0: 20, 7: 16 }
                ],
                zamjenica: [
                    { 6: 52, 4: 28, 2: 20 },
                    { 2: 50, 0: 30, 6: 20 },
                    { 0: 36, 6: 28, 8: 22, 4: 14 },
                    { 0: 34, 4: 36, 6: 30 },
                    { 0: 40, 6: 38, 3: 22 },
                    { 6: 55, 0: 25, 4: 20 },
                    { 0: 64, 4: 20, 8: 16 },
                    { 8: 48, 6: 28, 0: 24 },
                    { 6: 34, 0: 30, 2: 22, 7: 14 }
                ]
            }
        }
    ];

    /* Folded (no diacritics) so "je" and "što" match regardless of spelling. */
    var FUNCTION = arrToSet([
        "i", "a", "ali", "ili", "pa", "te", "ni", "niti", "ne", "da",
        "jer", "jerbo", "ako", "kad", "kada", "dok", "sto", "sta", "li",
        "po", "na", "u", "iz", "od", "do", "za", "s", "sa", "kod", "prema",
        "kroz", "bez", "o", "pri", "ka", "k", "nad", "pod", "pred", "medu",
        "je", "nije", "su", "nisu", "sam", "si", "smo", "ste", "nisam", "nisi",
        "ce", "bi", "bih", "bismo", "biste", "hoce", "nece", "se",
        "vec", "jos", "samo", "vrlo", "jako", "previse", "takodje", "ovo",
        "kako", "gdje", "gde", "zasto", "ko", "šta"
    ]);

    var VERBS = arrToSet([
        "je", "nije", "su", "nisu", "sam", "si", "smo", "ste", "nisam", "nisi", "nisu",
        "ima", "nema", "moze", "mora", "treba", "zeli", "hoce", "nece", "ide",
        "radi", "vidi", "zna", "kaze", "stoji", "gleda", "trci", "jede", "jede",
        "pije", "spava", "cita", "pise", "voli", "misli", "daje", "uzima",
        "nosi", "vozi", "kuha", "pece", "sjedi", "sedi", "lezi", "dolazi",
        "odlazi", "ostaje", "zove", "pita", "igra", "hoda", "stane",
        "bio", "bila", "bilo", "bili", "bile", "biti",
        "idu", "rade", "jedu", "piju", "imaju", "mogu", "znaju", "vole"
    ]);

    var PRONOUNS = arrToSet([
        "on", "ona", "ono", "oni", "one",
        "ga", "ju", "mu", "joj", "ih", "im",
        "njih", "nju", "njega", "njemu", "njoj",
        "taj", "ta", "to", "te", "tog", "tome", "tom", "tu",
        "ovaj", "ova", "ovo", "ove", "ovu", "ovog",
        "koji", "koja", "koje", "koju", "kojeg",
        "svoj", "svoja", "svoje", "svoju", "svog"
    ]);

    var MASC_PRON = arrToSet(["mu", "on", "ga", "njega", "njemu", "koji", "taj", "ovaj", "svoj", "tog", "ovog", "svog", "kojeg"]);
    var FEM_PRON = arrToSet(["joj", "ona", "ju", "nju", "njoj", "koja", "ta", "ova", "svoja", "koju", "ovu", "svoju"]);
    var NEUT_PRON = arrToSet(["ono", "to", "ovo", "koje", "svoje"]);
    var PERSON_DATIVE = arrToSet(["mu", "joj", "im", "njemu", "njoj"]);
    var AUX = arrToSet(["je", "nije", "su", "nisu", "sam", "si", "smo", "ste", "nisam", "nisi", "ce", "bi", "bih", "bismo", "biste"]);
    var JE_TRIGGER = arrToSet(["jer", "jerbo", "pa", "ali", "a", "kad", "kada", "dok", "ako", "da", "sto", "sta", "mu", "joj", "ga", "ju", "im", "ih"]);

    function arrToSet(list) {
        var o = {};
        for (var i = 0; i < list.length; i++) o[fold(list[i])] = true;
        return o;
    }

    function fold(s) {
        return String(s || "")
            .toLowerCase()
            .replace(/đ/g, "d")
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "");
    }

    function tokenize(text) {
        var raw = String(text || "").trim();
        if (!raw) return [];
        var re = /[0-9A-Za-z\u00C0-\u024F\u1E00-\u1EFF]+/g;
        var out = [];
        var m;
        while ((m = re.exec(raw)) && out.length < MAX_TOKENS) out.push(m[0]);
        return out;
    }

    function tokenCount(text) {
        var re = /[0-9A-Za-z\u00C0-\u024F\u1E00-\u1EFF]+/g;
        var n = 0;
        var s = String(text || "");
        while (re.exec(s)) n++;
        return n;
    }

    function stem(folded) {
        if (folded.length >= 4 && /[aeiou]$/.test(folded)) return folded.slice(0, -1);
        return folded;
    }

    function sameWord(a, b) {
        var fa = fold(a);
        var fb = fold(b);
        if (!fa || !fb) return false;
        if (fa === fb) return true;
        var sa = stem(fa);
        var sb = stem(fb);
        return sa === sb && sa.length >= 3;
    }

    function looksLikeVerb(folded) {
        if (VERBS[folded]) return true;
        if (folded.length <= 3) return false;
        return /(ao|eo|io|la|lo|li|le|ti|ci)$/.test(folded);
    }

    function pronounGender(folded, nextFolded) {
        if (folded === "je") {
            if (nextFolded === "bila" || nextFolded === "bile") return "f";
            if (nextFolded === "bio" || nextFolded === "bili") return "m";
            if (nextFolded === "bilo") return "n";
            return "f";
        }
        if (MASC_PRON[folded]) return "m";
        if (FEM_PRON[folded]) return "f";
        if (NEUT_PRON[folded]) return "n";
        return null;
    }

    function nounGender(folded) {
        if (!folded) return "m";
        var last = folded.charAt(folded.length - 1);
        if (last === "a" || last === "u") return "f";
        if (last === "o") return "n";
        if (last === "e") return "f";
        if (last === "i" && folded.length >= 4) return "f";
        return "m";
    }

    function analyze(tokens) {
        var infos = tokens.map(function (word, i) {
            var prev = i > 0 ? fold(tokens[i - 1]) : "";
            var f = fold(word);
            var next = i + 1 < tokens.length ? fold(tokens[i + 1]) : "";
            var pronoun = false;
            if (f === "je") pronoun = !!JE_TRIGGER[prev];
            else pronoun = !!PRONOUNS[f];
            var verb = !pronoun && looksLikeVerb(f);
            var fn = !pronoun && !verb && !!FUNCTION[f];
            var content = !pronoun && !verb && !fn;
            return {
                word: word,
                fold: f,
                pronoun: pronoun,
                verb: verb,
                fn: fn,
                content: content,
                gender: pronoun ? pronounGender(f, next) : (content ? nounGender(f) : null),
                preferFirst: pronoun && !!PERSON_DATIVE[f],
                anteFirst: -1
            };
        });
        infos.forEach(function (info) {
            if (!info.preferFirst) return;
            for (var j = 0; j < infos.length; j++) {
                if (!infos[j].content) continue;
                if (info.gender && infos[j].gender && infos[j].gender !== info.gender) continue;
                info.anteFirst = j;
                break;
            }
        });
        return infos;
    }

    function zeros(n) {
        var a = [];
        for (var i = 0; i < n; i++) a.push(0);
        return a;
    }

    function normalize(scores, self) {
        var copy = scores.slice();
        if (self >= 0 && self < copy.length) copy[self] = 0;
        var sum = 0;
        for (var i = 0; i < copy.length; i++) sum += copy[i];
        if (sum <= 0) {
            var share = copy.length > 1 ? 1 / (copy.length - 1) : 0;
            return copy.map(function (_, i) { return i === self ? 0 : share; });
        }
        return copy.map(function (s, i) { return i === self ? 0 : s / sum; });
    }

    function rowFromSpec(spec, n, self) {
        var scores = zeros(n);
        if (!spec) return null;
        var keys = Object.keys(spec);
        for (var k = 0; k < keys.length; k++) {
            var j = parseInt(keys[k], 10);
            if (isNaN(j) || j < 0 || j >= n || j === self) continue;
            var v = Number(spec[keys[k]]);
            if (v > 0) scores[j] = v;
        }
        return normalize(scores, self);
    }

    function handcraftedMatrix(example, tokens, headId) {
        var rows = example && example.heads && example.heads[headId];
        if (!rows || rows.length !== tokens.length) return null;
        var matrix = [];
        for (var i = 0; i < tokens.length; i++) {
            var row = rowFromSpec(rows[i], tokens.length, i);
            if (!row) return null;
            matrix.push(row);
        }
        return matrix;
    }

    function heuristicMatrix(tokens, headId) {
        var infos = analyze(tokens);
        var n = tokens.length;
        var matrix = [];
        for (var i = 0; i < n; i++) {
            var scores = zeros(n);
            var qi = infos[i];
            for (var j = 0; j < n; j++) {
                if (i === j) continue;
                var dist = Math.abs(i - j);
                var qj = infos[j];
                var s = 0;
                var repeatedContent = qi.content && qj.content && sameWord(tokens[i], tokens[j]);
                if (headId === "susjedi") {
                    s = 1 / Math.pow(dist, 1.45);
                    if (repeatedContent) s += 2.6;
                } else if (headId === "subjekat") {
                    s = 0.35 / Math.pow(dist, 1.2);
                    if (qi.verb && qj.content) {
                        var toNoun = 3.6 / (1 + dist * 0.45);
                        if (j < i) toNoun *= 1.2;
                        if (AUX[qi.fold]) toNoun *= 0.45;
                        s += toNoun;
                    }
                    if (qi.content && qj.verb) {
                        var toVerb = 3.8 / (1 + dist * 0.45);
                        if (AUX[qj.fold]) toVerb *= 0.35;
                        s += toVerb;
                    }
                    if (qi.verb && qj.verb) s += 0.7 / dist;
                    if (repeatedContent) s += 2.0;
                } else {
                    s = 0.45 / Math.pow(dist, 1.35);
                    if (repeatedContent) s += 3.4;
                    if (qi.pronoun && qj.content) {
                        var genderOk = !qi.gender || !qj.gender || qi.gender === qj.gender;
                        if (genderOk) {
                            var bonus = 4.2 / (1 + dist * 0.35);
                            if (j < i) bonus *= 1.35;
                            if (qi.anteFirst === j) bonus += 3.6;
                            s += bonus;
                        } else {
                            s += 0.35 / dist;
                        }
                    }
                    if (qi.content && qj.content && qi.gender && qi.gender === qj.gender) {
                        s += 2.2 / (1 + dist * 0.45);
                    }
                    if (qi.verb && !qi.pronoun && qj.content) {
                        s += 1.5 / (1 + dist * 0.5);
                    }
                }
                scores[j] = s;
            }
            matrix.push(normalize(scores, i));
        }
        return matrix;
    }

    function findExample(tokens) {
        var sig = tokens.map(fold).join(" ");
        for (var i = 0; i < EXAMPLES.length; i++) {
            if (tokenize(EXAMPLES[i].text).map(fold).join(" ") === sig) return EXAMPLES[i];
        }
        return null;
    }

    function matrixFor(tokens, headId, example) {
        if (example) {
            var crafted = handcraftedMatrix(example, tokens, headId);
            if (crafted) return { matrix: crafted, mode: "example" };
        }
        return { matrix: heuristicMatrix(tokens, headId), mode: "demo" };
    }

    function percents(weights) {
        var scaled = weights.map(function (w) { return w * 100; });
        var floors = scaled.map(function (w) { return Math.floor(w + 1e-9); });
        var used = 0;
        for (var i = 0; i < floors.length; i++) used += floors[i];
        var order = scaled.map(function (w, idx) {
            return { i: idx, f: w - Math.floor(w + 1e-9) };
        });
        order.sort(function (a, b) { return b.f - a.f || a.i - b.i; });
        var k = 0;
        while (used < 100 && k < order.length) {
            floors[order[k].i] += 1;
            used += 1;
            k += 1;
        }
        return floors;
    }

    function topLinks(tokens, weights, n) {
        var pct = percents(weights);
        var items = [];
        for (var i = 0; i < tokens.length; i++) {
            if (weights[i] <= 0) continue;
            items.push({ index: i, word: tokens[i], pct: pct[i], w: weights[i] });
        }
        items.sort(function (a, b) { return b.w - a.w || a.index - b.index; });
        return items.slice(0, n);
    }

    function wordLabel(tokens, index) {
        var word = tokens[index];
        var key = word.toLowerCase();
        var total = 0;
        var nth = 0;
        for (var i = 0; i < tokens.length; i++) {
            if (tokens[i].toLowerCase() === key) {
                total++;
                if (i <= index) nth++;
            }
        }
        var quoted = "„" + word + "“";
        if (total < 2) return quoted;
        var ords = ["prvo", "drugo", "treće", "četvrto", "peto", "šesto", "sedmo", "osmo"];
        var ord = ords[nth - 1] || (nth + ".");
        return ord + " " + quoted;
    }

    function esc(s) {
        return String(s).replace(/[&<>"]/g, function (c) {
            return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c];
        });
    }

    var api = {
        HEADS: HEADS,
        EXAMPLES: EXAMPLES,
        tokenize: tokenize,
        tokenCount: tokenCount,
        analyze: analyze,
        fold: fold,
        matrixFor: matrixFor,
        findExample: findExample,
        percents: percents,
        topLinks: topLinks,
        wordLabel: wordLabel,
        heuristicMatrix: heuristicMatrix
    };

    if (typeof module !== "undefined" && module.exports) module.exports = api;

    if (typeof document === "undefined") return;

    var SVG_NS = "http://www.w3.org/2000/svg";
    var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var canHover = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    var verticalQuery = window.matchMedia("(max-width: 719px)");

    var root = document.getElementById("poz");
    if (!root) return;

    var examplesEl = document.getElementById("poz-examples");
    var form = document.getElementById("poz-form");
    var input = document.getElementById("poz-input");
    var headsEl = document.getElementById("poz-heads");
    var headHint = document.getElementById("poz-head-hint");
    var noteEl = document.getElementById("poz-note");
    var scrollEl = document.getElementById("poz-scroll");
    var track = document.getElementById("poz-track");
    var wordsEl = document.getElementById("poz-words");
    var svg = document.getElementById("poz-svg");
    var scrollHint = document.getElementById("poz-scroll-hint");
    var panelQuery = document.getElementById("poz-query");
    var panelList = document.getElementById("poz-top");
    var panelSource = document.getElementById("poz-source");
    var live = document.getElementById("poz-live");
    var truncatedEl = document.getElementById("poz-truncated");
    var fallback = document.getElementById("poz-fallback");

    if (!examplesEl || !form || !input || !headsEl || !wordsEl || !svg || !track) return;
    if (fallback) fallback.remove();

    var state = {
        tokens: [],
        head: "zamjenica",
        selected: 0,
        preview: null,
        example: EXAMPLES[0],
        mode: "example",
        truncated: false,
        buttons: []
    };

    function isVertical() {
        return verticalQuery.matches;
    }

    function activeIndex() {
        return state.preview === null ? state.selected : state.preview;
    }

    function currentMatrix() {
        var pack = matrixFor(state.tokens, state.head, state.mode === "example" ? state.example : null);
        state.mode = pack.mode;
        return pack.matrix;
    }

    function headById(id) {
        for (var i = 0; i < HEADS.length; i++) if (HEADS[i].id === id) return HEADS[i];
        return HEADS[0];
    }

    function buildExamples() {
        examplesEl.innerHTML = "";
        EXAMPLES.forEach(function (ex) {
            var btn = document.createElement("button");
            btn.type = "button";
            btn.className = "poz-example";
            btn.textContent = ex.text;
            btn.setAttribute("aria-pressed", ex.id === (state.example && state.example.id) && state.mode === "example" ? "true" : "false");
            btn.addEventListener("click", function () {
                loadText(ex.text, ex.focus, ex);
            });
            examplesEl.appendChild(btn);
        });
    }

    function buildHeads() {
        headsEl.innerHTML = "";
        HEADS.forEach(function (head, idx) {
            var btn = document.createElement("button");
            btn.type = "button";
            btn.className = "poz-head";
            btn.setAttribute("role", "radio");
            btn.setAttribute("aria-checked", head.id === state.head ? "true" : "false");
            btn.tabIndex = head.id === state.head ? 0 : -1;
            btn.dataset.head = head.id;
            btn.textContent = head.title;
            btn.setAttribute("aria-label", head.title + ". " + head.hint);
            btn.addEventListener("click", function () { setHead(head.id); });
            btn.addEventListener("keydown", function (e) {
                var next = null;
                if (e.key === "ArrowRight" || e.key === "ArrowDown") next = (idx + 1) % HEADS.length;
                else if (e.key === "ArrowLeft" || e.key === "ArrowUp") next = (idx - 1 + HEADS.length) % HEADS.length;
                if (next === null) return;
                e.preventDefault();
                setHead(HEADS[next].id);
                var fresh = headsEl.querySelector("[data-head=\"" + HEADS[next].id + "\"]");
                if (fresh) fresh.focus();
            });
            headsEl.appendChild(btn);
        });
        headHint.textContent = headById(state.head).hint;
    }

    function setHead(id) {
        state.head = id;
        state.preview = null;
        buildHeads();
        refresh({ rebuildWords: false, announce: true });
    }

    function loadText(text, focusIndex, example) {
        var all = tokenCount(text);
        var tokens = tokenize(text);
        state.tokens = tokens;
        state.truncated = all > tokens.length;
        state.example = example || findExample(tokens);
        state.mode = state.example ? "example" : "demo";
        if (!state.example) state.example = null;
        var infos = analyze(tokens);
        if (typeof focusIndex === "number" && focusIndex >= 0 && focusIndex < tokens.length) {
            state.selected = focusIndex;
        } else {
            state.selected = interestingIndex(infos);
        }
        state.preview = null;
        input.value = text;
        buildExamples();
        var announce = root.getAttribute("data-poz") === "ready";
        refresh({ rebuildWords: true, announce: announce, scroll: true });
    }

    function interestingIndex(infos) {
        for (var i = 0; i < infos.length; i++) if (infos[i].pronoun) return i;
        for (var j = 0; j < infos.length; j++) if (infos[j].content) return j;
        return 0;
    }

    function buildWords() {
        wordsEl.innerHTML = "";
        state.buttons = [];
        wordsEl.setAttribute("aria-orientation", isVertical() ? "vertical" : "horizontal");
        if (state.tokens.length === 0) {
            wordsEl.removeAttribute("role");
            return;
        }
        wordsEl.setAttribute("role", "listbox");
        state.tokens.forEach(function (word, i) {
            var btn = document.createElement("button");
            btn.type = "button";
            btn.className = "poz-word" + (i === state.selected ? " is-on" : "");
            btn.textContent = word;
            btn.setAttribute("role", "option");
            btn.dataset.index = String(i);
            var on = i === state.selected;
            btn.setAttribute("aria-selected", on ? "true" : "false");
            btn.tabIndex = on ? 0 : -1;
            btn.setAttribute("aria-label", wordLabel(state.tokens, i));
            btn.addEventListener("click", function () {
                state.selected = i;
                state.preview = null;
                markWords();
                refresh({ rebuildWords: false, announce: true, scroll: true });
            });
            btn.addEventListener("keydown", function (e) {
                var dir = 0;
                if (e.key === "ArrowRight" || e.key === "ArrowDown") dir = 1;
                else if (e.key === "ArrowLeft" || e.key === "ArrowUp") dir = -1;
                else if (e.key === "Home") dir = -1000;
                else if (e.key === "End") dir = 1000;
                if (!dir) return;
                e.preventDefault();
                var next = dir === -1000 ? 0 : dir === 1000 ? state.tokens.length - 1 : i + dir;
                if (next < 0 || next >= state.tokens.length || next === i) return;
                state.selected = next;
                state.preview = null;
                markWords();
                refresh({ rebuildWords: false, announce: true, scroll: true });
                if (state.buttons[next]) state.buttons[next].focus();
            });
            wordsEl.appendChild(btn);
            state.buttons.push(btn);
        });
    }

    function markWords() {
        var active = activeIndex();
        state.buttons.forEach(function (btn, i) {
            btn.classList.toggle("is-on", i === active);
            btn.setAttribute("aria-selected", i === state.selected ? "true" : "false");
            btn.tabIndex = i === state.selected ? 0 : -1;
        });
    }

    function arcsToDraw(weights, from) {
        var ranked = [];
        for (var j = 0; j < weights.length; j++) {
            if (j === from) continue;
            ranked.push({ j: j, w: weights[j] });
        }
        ranked.sort(function (a, b) { return b.w - a.w; });
        var strong = ranked.filter(function (a) { return a.w >= 0.08; }).slice(0, 6);
        if (strong.length < Math.min(3, ranked.length)) strong = ranked.slice(0, Math.min(3, ranked.length));
        strong.sort(function (a, b) { return a.w - b.w; });
        return strong;
    }

    function draw() {
        var vertical = isVertical();
        var from = activeIndex();
        svg.innerHTML = "";
        if (state.tokens.length < 2 || !state.buttons.length) {
            svg.setAttribute("width", "0");
            svg.setAttribute("height", "0");
            return;
        }
        var w = vertical ? 104 : Math.max(track.offsetWidth, 1);
        var h = vertical ? Math.max(wordsEl.offsetHeight, 1) : 104;
        svg.setAttribute("width", String(w));
        svg.setAttribute("height", String(h));
        svg.style.width = w + "px";
        svg.style.height = h + "px";

        var matrix = currentMatrix();
        var weights = matrix[from] || [];
        var arcs = arcsToDraw(weights, from);
        var origin = svg.getBoundingClientRect();
        var points = state.buttons.map(function (btn) {
            var r = btn.getBoundingClientRect();
            if (vertical) return { x: 5, y: (r.top - origin.top) + r.height / 2 };
            return { x: (r.left - origin.left) + r.width / 2, y: h - 8 };
        });

        arcs.forEach(function (arc, n) {
            var a = points[from];
            var b = points[arc.j];
            if (!a || !b) return;
            var path = document.createElementNS(SVG_NS, "path");
            var d;
            if (vertical) {
                var distY = Math.abs(b.y - a.y);
                // Keep the curve and its stroke inside the gutter so the
                // edge of the card does not slice the arc.
                var bulge = Math.min(16 + distY * 0.28, w - 36);
                var midY = (a.y + b.y) / 2;
                d = "M " + a.x + " " + a.y + " Q " + (a.x + bulge) + " " + midY + " " + b.x + " " + b.y;
            } else {
                var distX = Math.abs(b.x - a.x);
                var lift = Math.min(14 + distX * 0.28, h - 16);
                var midX = (a.x + b.x) / 2;
                d = "M " + a.x + " " + a.y + " Q " + midX + " " + (a.y - lift) + " " + b.x + " " + b.y;
            }
            path.setAttribute("d", d);
            path.setAttribute("class", "poz-arc");
            path.setAttribute("fill", "none");
            var width = (vertical ? 1.35 : 1.5) + arc.w * (vertical ? 5.2 : 7.6);
            path.setAttribute("stroke-width", width.toFixed(2));
            path.setAttribute("stroke-opacity", (0.28 + arc.w * 0.72).toFixed(3));
            path.setAttribute("stroke-linecap", "round");
            svg.appendChild(path);
            if (!reduceMotion) {
                var len = path.getTotalLength();
                if (len > 0) {
                    path.style.strokeDasharray = String(len);
                    path.style.strokeDashoffset = String(len);
                    path.style.animation = "poz-draw 0.55s ease forwards";
                    path.style.animationDelay = (n * 0.035) + "s";
                }
            }
            var dot = document.createElementNS(SVG_NS, "circle");
            dot.setAttribute("cx", b.x);
            dot.setAttribute("cy", b.y);
            dot.setAttribute("r", (vertical ? 2.4 : 2.6 + arc.w * 2.4).toFixed(2));
            dot.setAttribute("class", "poz-dot");
            dot.setAttribute("fill-opacity", (0.45 + arc.w * 0.55).toFixed(3));
            svg.appendChild(dot);
        });

        if (points[from]) {
            var src = document.createElementNS(SVG_NS, "circle");
            src.setAttribute("cx", points[from].x);
            src.setAttribute("cy", points[from].y);
            src.setAttribute("r", vertical ? "3.2" : "3.4");
            src.setAttribute("class", "poz-src");
            svg.appendChild(src);
        }
    }

    function updatePanel(announce) {
        if (!panelQuery || !panelList || !panelSource) return;
        if (state.tokens.length < 2) {
            panelQuery.textContent = state.tokens.length === 0
                ? "Nema riječi za pokazati."
                : "Jedna riječ nema druge riječi na koje bi gledala.";
            panelList.innerHTML = "";
            panelSource.textContent = "";
            if (announce && live) {
                live.textContent = panelQuery.textContent;
            }
            return;
        }
        var from = activeIndex();
        var matrix = currentMatrix();
        var weights = matrix[from] || [];
        var top = topLinks(state.tokens, weights, 3);
        var label = wordLabel(state.tokens, from);
        panelQuery.textContent = label + " gleda:";
        panelList.innerHTML = "";
        top.forEach(function (item) {
            var li = document.createElement("li");
            var btn = document.createElement("button");
            btn.type = "button";
            btn.className = "poz-top-btn";
            btn.innerHTML =
                "<span class=\"poz-top-row\"><span class=\"poz-top-word\">" + esc(item.word) + "</span><span class=\"poz-top-pct\">" + item.pct + "%</span></span>" +
                "<span class=\"poz-bar\" aria-hidden=\"true\"><span style=\"width:" + item.pct + "%\"></span></span>";
            btn.setAttribute("aria-label", "Pokaži riječ " + item.word + ", " + item.pct + " posto");
            btn.addEventListener("click", function () {
                state.selected = item.index;
                state.preview = null;
                markWords();
                refresh({ rebuildWords: false, announce: true, scroll: true });
                if (state.buttons[item.index]) state.buttons[item.index].focus();
            });
            li.appendChild(btn);
            panelList.appendChild(li);
        });
        if (state.mode === "demo") {
            panelSource.textContent = "Gruba demonstracija. Pravilo u pregledniku, ne model.";
        } else {
            panelSource.textContent = "Ručno složeno za ovaj primjer. Nije stvarni model.";
        }
        if (announce && live) {
            if (!top.length) {
                live.textContent = label + " nema izraženih veza.";
            } else {
                var bits = top.map(function (item) { return item.word + " " + item.pct + "%"; });
                live.textContent = label + " najviše gleda: " + bits.join(", ") + ".";
            }
        }
    }

    function updateChrome() {
        if (noteEl) {
            if (state.mode === "example" && state.example && state.example.note) {
                noteEl.hidden = false;
                noteEl.textContent = state.example.note;
            } else if (state.mode === "demo" && state.tokens.length > 1) {
                noteEl.hidden = false;
                noteEl.textContent = "Gruba demonstracija za upisani tekst: pravilo gleda blizinu, ponovljene riječi i pomoćne riječi bosanskog.";
            } else {
                noteEl.hidden = true;
                noteEl.textContent = "";
            }
        }
        if (truncatedEl) {
            truncatedEl.hidden = !state.truncated;
        }
        if (scrollHint && scrollEl) {
            var overflows = !isVertical() && scrollEl.scrollWidth > scrollEl.clientWidth + 8;
            scrollHint.hidden = !overflows;
        }
        wordsEl.setAttribute("aria-orientation", isVertical() ? "vertical" : "horizontal");
    }

    function scrollWordIntoView() {
        if (isVertical()) return;
        var btn = state.buttons[activeIndex()];
        if (!btn || !scrollEl) return;
        var targetBtn = null;
        if (state.tokens.length > 1) {
            var matrix = currentMatrix();
            var weights = matrix[activeIndex()] || [];
            var top = topLinks(state.tokens, weights, 1)[0];
            if (top) targetBtn = state.buttons[top.index];
        }
        var pad = 12;
        var leftEdge = btn.offsetLeft;
        var rightEdge = btn.offsetLeft + btn.offsetWidth;
        if (targetBtn) {
            leftEdge = Math.min(leftEdge, targetBtn.offsetLeft);
            rightEdge = Math.max(rightEdge, targetBtn.offsetLeft + targetBtn.offsetWidth);
        }
        var span = rightEdge - leftEdge + pad * 2;
        var left;
        if (span <= scrollEl.clientWidth) {
            left = leftEdge - pad - (scrollEl.clientWidth - span) / 2;
        } else {
            left = btn.offsetLeft - (scrollEl.clientWidth - btn.offsetWidth) / 2;
        }
        left = Math.max(0, left);
        scrollEl.scrollTo({ left: left, behavior: reduceMotion ? "auto" : "smooth" });
    }

    function refresh(opts) {
        opts = opts || {};
        if (opts.rebuildWords) buildWords();
        else markWords();
        updateChrome();
        window.requestAnimationFrame(function () {
            draw();
            updatePanel(!!opts.announce);
            updateChrome();
            if (opts.scroll) scrollWordIntoView();
        });
    }

    if (canHover) {
        wordsEl.addEventListener("mouseover", function (e) {
            var btn = e.target.closest ? e.target.closest(".poz-word") : null;
            if (!btn || !wordsEl.contains(btn)) return;
            var i = parseInt(btn.dataset.index, 10);
            if (isNaN(i) || i === state.preview) return;
            state.preview = i;
            markWords();
            refresh({ rebuildWords: false, announce: false, scroll: false });
        });
        wordsEl.addEventListener("mouseleave", function () {
            if (state.preview === null) return;
            state.preview = null;
            markWords();
            refresh({ rebuildWords: false, announce: false, scroll: false });
        });
    }

    form.addEventListener("submit", function (e) {
        e.preventDefault();
        var text = input.value.trim();
        if (!text) {
            loadText("", null, null);
            return;
        }
        var matched = findExample(tokenize(text));
        loadText(text, matched ? matched.focus : null, matched);
    });

    if (typeof ResizeObserver !== "undefined") {
        var lastKey = "";
        var observer = new ResizeObserver(function () {
            var key = track.offsetWidth + "x" + wordsEl.offsetHeight + (isVertical() ? "v" : "h");
            if (key === lastKey) return;
            lastKey = key;
            draw();
            updateChrome();
        });
        observer.observe(scrollEl || track);
    }

    window.addEventListener("resize", function () {
        draw();
        updateChrome();
    });

    verticalQuery.addEventListener("change", function () {
        buildWords();
        refresh({ rebuildWords: false, announce: false, scroll: false });
    });

    buildHeads();
    loadText(EXAMPLES[0].text, EXAMPLES[0].focus, EXAMPLES[0]);
    root.setAttribute("data-poz", "ready");
})();
