"""Fail the build if a page still carries text left over from a chatbot draft,
or if a course page breaks the site's typography rules.

Lessons are sometimes drafted with an assistant, and its side of the
conversation can survive into the published page: "בוודאי, הנה הגרסה
המתוקנת לכתיבה מימין לשמאל (RTL)..." sat in core 0.3 until a reader
spotted it, and core 7.8 had a "הערה למרצה" addressed to the instructor.
A reader takes either one as proof the lesson was not written by a person.

The patterns are deliberately narrow. The site's own voice uses "מעולה!",
"אם תרצו", "הנה דוגמה", "ביקשתם", "גרסה מתוקנת" (of patched code), an FAQ
"בהחלט." and quoted speech like "אני אשמח להרחיב" all the time, so none
of those are matched; every pattern here had zero hits
across docs/ when it was added. Fenced code blocks are skipped, and a line
that genuinely needs one of these phrases (say, a lesson quoting an
assistant) can carry <!-- ai-residue-ok --> to be let through.

Typography guardrails (every page outside blog/):

- no Hebrew maqaf (U+05BE). Obsidian and most fonts render it as a raised
  dash that looks like a typo next to the regular hyphen used everywhere else.
- no em dash (U+2014). The site uses a plain hyphen.
- no horizontal rule ("---", "***", "___") in the body. Frontmatter is
  fine; a rule in the body renders as a stray line, and "---" under a line
  of text silently turns it into a heading.
- no Hebrew prefix glued to an English word ("בfirefox", "הagent"). Write
  "ב-firefox" or "ה-agent", otherwise the bidi algorithm can flip the word
  order and search does not find the English term.

Inline code, URLs, link targets, wikilinks, HTML tags and their attributes,
inline math and HTML comments are ignored by these checks, as are fenced
code blocks. Blog posts are not checked, so an older post can never stop a
deploy. A line that really needs one of these characters can carry
<!-- typography-ok -->.

The glue rule does not apply to the courses in LEGACY_GLUE. They are
human-authored, and writing "הDNS" or "בpython" is the author's own style
there, so the allowlist is permanent and those words must not be "fixed".
Every other course is held to the rule.

The scan runs in on_files, before anything is rendered, so a bad page
stops `mkdocs serve` and the deploy within a second instead of after the
full build.
"""
import re

from mkdocs.exceptions import PluginError

ALLOW_MARKER = "ai-residue-ok"
TYPO_ALLOW_MARKER = "typography-ok"

PATTERNS = (
    # The assistant answering the author.
    r"^\W*(בוודאי|בשמחה|בהחלט|בטח)[,!.]\s*(הנה|אשמח|אני |נוכל|אוכל)",
    r"הנה (ה)?(גרסה|גירסה|נוסח|טקסט) (ה)?(מתוקנ|משופר|מעודכנ|ערוכ|מלא|סופי)",
    r"כמו שצריך בעברית|(לכתיבה|בכתיבה) מימין לשמאל",
    r"(כפי|כמו) שביקשת(?![םן])|לפי בקשתך|בהתאם לבקשתך",
    # Text meant for the instructor, not the student.
    r"הערה ל(מרצה|מורה|מדריך|מנחה)",
    # Offers to keep going.
    r"אם תרצה,? (אוכל|נוכל|אני יכול)|רוצה ש(אכין|אוסיף|אמשיך|ארחיב)",
    # ChatGPT citation debris.
    r"contentReference\[|oaicite|【\d|†source|turn\d+(search|view)\d+",
    # English-language assistant phrasing.
    r"(?i)^\W*(sure|certainly|of course)[,!]\s",
    r"(?i)i hope this helps|let me know if you|would you like me to|as an ai\b",
    r"(?i)here'?s (the|your) (updated|revised|corrected|improved|full)",
)
_COMPILED = [re.compile(p) for p in PATTERNS]

# Pages under these top-level folders are not held to the typography rules.
TYPO_SKIP_PREFIXES = ("blog/",)

# Human-authored courses where glued prefixes are the author's own style
# (permanent allowlist, see the module docstring).
LEGACY_GLUE = frozenset((
    "ליבת-המחשב",
    "תכנות-בסיסי",
    "רשתות",
    "לינוקס-בסיסי",
    "צד-שרת",
    "ווינדוס-בסיסי",
))

_FENCE = re.compile(r"^\s*(?:>\s*)*(`{3,}|~{3,})")
_HR = re.compile(
    r"^ {0,3}(?:(?:-[ \t]*){3,}|(?:\*[ \t]*){3,}|(?:_[ \t]*){3,})$"
)
# One to three Hebrew prefix letters (ו ה ב כ ל מ ש) starting a word and
# running straight into a Latin letter.
_GLUE = re.compile(r"(?<![\w\u0590-\u05FF])[ובכלמשה]{1,3}[A-Za-z]")
_IGNORED = [re.compile(p) for p in (
    r"`[^`]*`",                                   # inline code
    r"<!--.*?-->",                                # HTML comments
    r"<[^>]*>",                                   # HTML tags and attributes
    r"!?\[\[[^\]]*\]\]",                          # wikilinks and embeds
    r"\]\([^)]*\)",                               # markdown link targets
    r"(?:https?|ftp|file)://\S+|www\.\S+",        # bare URLs
    r"\$\$.*?\$\$|\$[^$]*\$",                     # inline math
)]


def _scan(text):
    in_code = False
    for n, line in enumerate(text.splitlines(), 1):
        if line.lstrip().startswith(("```", "~~~")):
            in_code = not in_code
            continue
        if in_code or ALLOW_MARKER in line:
            continue
        if any(p.search(line) for p in _COMPILED):
            yield n, line.strip()


def _body_start(lines):
    """Index of the first line after YAML frontmatter (0 if there is none)."""
    if lines and lines[0].strip() == "---":
        for i in range(1, len(lines)):
            if lines[i].strip() in ("---", "..."):
                return i + 1
    return 0


def _scan_typography(text, check_glue=True):
    lines = text.splitlines()
    fence = None
    for i in range(_body_start(lines), len(lines)):
        line = lines[i]
        m = _FENCE.match(line)
        if m:
            tok = m.group(1)
            if fence is None:
                fence = tok
            elif (tok[0] == fence[0] and len(tok) >= len(fence)
                  and line.strip().lstrip(">").strip() == tok):
                fence = None
            continue
        if fence is not None or TYPO_ALLOW_MARKER in line:
            continue
        prose = line
        for p in _IGNORED:
            prose = p.sub(" ", prose)
        problems = []
        if "\u05be" in prose:
            problems.append("maqaf (U+05BE), use -")
        if "\u2014" in prose:
            problems.append("em dash, use -")
        if _HR.match(line):
            problems.append("horizontal rule in the body")
        if check_glue:
            g = _GLUE.search(prose)
            if g:
                word = re.match(r"[\w\u0590-\u05FF]+", prose[g.start():]).group()
                problems.append("Hebrew prefix glued to English (%s), "
                                "add a hyphen" % word)
        for problem in problems:
            yield i + 1, problem, line.strip()


def on_files(files, config):
    hits = []
    typo = []
    for f in files.documentation_pages():
        with open(f.abs_src_path, encoding="utf-8") as fh:
            text = fh.read()
        for n, line in _scan(text):
            hits.append("  %s:%d  %s" % (f.src_path, n, line[:160]))
        uri = f.src_uri
        if uri.startswith(TYPO_SKIP_PREFIXES):
            continue
        check_glue = uri.split("/", 1)[0] not in LEGACY_GLUE
        for n, problem, line in _scan_typography(text, check_glue):
            typo.append("  %s:%d  %s:  %s" % (f.src_path, n, problem, line[:120]))
    errors = []
    if hits:
        errors.append(
            "Leftover chatbot text in %d place(s); remove it, or mark a "
            "deliberate quote with <!-- %s -->:\n%s"
            % (len(hits), ALLOW_MARKER, "\n".join(hits))
        )
    if typo:
        errors.append(
            "Typography rule broken in %d place(s); fix it, or mark a line "
            "that really needs it with <!-- %s -->:\n%s"
            % (len(typo), TYPO_ALLOW_MARKER, "\n".join(typo))
        )
    if errors:
        raise PluginError("\n\n".join(errors))
    return files
