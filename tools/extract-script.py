#!/usr/bin/env python3
"""Pull every line the game says out of game/src into game/script-lines.js (window.HONK_LINES).

A "line" is a string literal passed straight to sayText (speech bubble), showDlg (dialog box),
toast (notice) or post (Neighbors feed), or one of the strings inside a pick([...]) passed to them
(a pool of random alternatives). Template literals keep their ${...} holes as {1}, {2}...
Lines are grouped into scenes by the function they sit in. Ids are stable hashes of
(file, function, kind, text) so edits saved against them survive rebuilds as long as the text
itself doesn't change. Run after changing dialogue; dev/build-dev.py runs it too.
"""
import json, os, re, hashlib, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'game', 'src')
OUT = os.path.join(ROOT, 'game', 'script-lines.js')
CALLS = {'sayText': 'say', 'showDlg': 'dlg', 'toast': 'toast', 'post': 'post'}
TEXTARG = {'say': 1, 'dlg': 1, 'toast': 0, 'post': 1}
REGEX_PREV = set('(,=:[!&|?{};+-*%<>~^') | {''}
KW_BEFORE_REGEX = {'return', 'typeof', 'case', 'do', 'else', 'in', 'of', 'new', 'delete', 'void', 'throw'}

AREAS = [('00-', 'Core'), ('05-', 'People'), ('06', 'The goose'), ('07-', 'Effects and UI'), ('08-', 'Input and items'),
         ('09-', 'Town life'), ('10-', 'Town systems'), ('11-', 'Police and driving'), ('12-', 'Damage'),
         ('13-', 'The goose'), ('14-', 'HUD and map'), ('15-', 'Traffic'), ('16-', 'Prison'), ('17-', 'Prison'),
         ('18-', 'Interiors and real estate'), ('19-', 'Wildlife quests'), ('20-', 'Life'), ('21-', 'Crime and the bank'),
         ('22-', 'Lots, minigames, businesses'), ('23-', 'Main Street'), ('24-', 'Dialogue'), ('25-', 'North side'),
         ('26-', 'Side quests'), ('27-', 'Story'), ('28', 'Details'), ('29', 'Town life'), ('30-', 'Health')]


def area_of(fn):
    for p, a in AREAS:
        if fn.startswith(p):
            return a
    return 'Other'


def speaker_names():
    names = {}
    for f in sorted(os.listdir(SRC)):
        t = open(os.path.join(SRC, f), encoding='utf8').read()
        for m in re.finditer(r"(?:const|let)\s+(\w+)\s*=\s*\w+\(\s*'[^']*'\s*,\s*'([^']+)'", t):
            names.setdefault(m.group(1), m.group(2))
        for m in re.finditer(r"(?:const|let)\s+(\w+)\s*=\s*\w*\(?\{[^;{}]{0,160}?\bname:\s*'([^']+)'", t):
            names.setdefault(m.group(1), m.group(2))
    return names


class Lexer:
    """Just enough JavaScript lexing to find string literals and the calls/brackets around them."""

    def __init__(self, src):
        self.s = src
        self.n = len(src)

    def scan(self, on_string):
        s, n = self.s, self.n
        i = 0
        stack = []  # frames: {'t': '(' '[' '{', 'name': str|None, 'arg': int, 'start': int, 'argstart': int}
        prev_tok = ''  # last significant token (char or identifier)
        funcs = []  # (brace depth at which the function body opened, name)
        pending_fn = None
        eq_ident = None
        last_word = None
        while i < n:
            c = s[i]
            if c in ' \t\r\n':
                i += 1
                continue
            if s.startswith('//', i):
                j = s.find('\n', i)
                i = n if j < 0 else j
                continue
            if s.startswith('/*', i):
                j = s.find('*/', i + 2)
                i = n if j < 0 else j + 2
                continue
            if c in '\'"`':
                j, text, holes = self.read_string(i)
                on_string(i, j, c, text, holes, stack, funcs, prev_tok)
                prev_tok = 'str'
                i = j
                continue
            if c == '/' and (prev_tok in REGEX_PREV or prev_tok in KW_BEFORE_REGEX):
                i = self.skip_regex(i)
                prev_tok = 're'
                continue
            if c.isalpha() or c in '_$':
                j = i
                while j < n and (s[j].isalnum() or s[j] in '_$'):
                    j += 1
                word = s[i:j]
                if prev_tok == 'function' and word not in ('function',):
                    pending_fn = word
                elif word == 'function' and prev_tok == '=' and eq_ident:
                    pending_fn = eq_ident
                prev_tok = word
                last_word = word
                i = j
                continue
            if c.isdigit():
                j = i
                while j < n and (s[j].isalnum() or s[j] in '._'):
                    j += 1
                prev_tok = 'num'
                i = j
                continue
            if c in '([{':
                name = None
                if c == '(':
                    k = i - 1
                    while k >= 0 and s[k] in ' \t':
                        k -= 1
                    e = k + 1
                    while k >= 0 and (s[k].isalnum() or s[k] in '_$.'):
                        k -= 1
                    name = s[k + 1:e] or None
                stack.append({'t': c, 'name': name, 'arg': 0, 'start': i, 'argstart': i + 1})
                if c == '{' and pending_fn and prev_tok == ')':
                    funcs.append((len(stack), pending_fn))
                    pending_fn = None
                prev_tok = c
                i += 1
                continue
            if c in ')]}':
                if stack:
                    if c == '}' and funcs and funcs[-1][0] == len(stack):
                        funcs.pop()
                    stack.pop()
                prev_tok = c
                i += 1
                continue
            if c == ',':
                if stack:
                    stack[-1]['arg'] += 1
                    stack[-1]['argstart'] = i + 1
                prev_tok = c
                i += 1
                continue
            if c == '=' and s[i + 1:i + 2] not in '=>' and prev_tok == last_word:
                eq_ident = last_word
            prev_tok = c
            i += 1

    def read_string(self, i):
        s, q = self.s, self.s[i]
        j = i + 1
        out, holes = [], []
        while j < self.n:
            c = s[j]
            if c == '\\':
                nx = s[j + 1]
                out.append({'n': '\n', 't': '\t', "'": "'", '"': '"', '`': '`', '\\': '\\'}.get(nx, nx) if nx != 'u' else chr(int(s[j + 2:j + 6], 16)))
                j += 6 if nx == 'u' else 2
                continue
            if c == q:
                return j + 1, ''.join(out), holes
            if q == '`' and s.startswith('${', j):
                depth, k = 1, j + 2
                while k < self.n and depth:
                    if s[k] in '\'"`':
                        k, _, _ = self.read_string(k)
                        continue
                    depth += s[k] == '{'
                    depth -= s[k] == '}'
                    k += 1
                holes.append(s[j + 2:k - 1])
                out.append('\x00')
                j = k
                continue
            out.append(c)
            j += 1
        return j, ''.join(out), holes

    def skip_regex(self, i):
        s, j, cls = self.s, i + 1, False
        while j < self.n:
            c = s[j]
            if c == '\\':
                j += 2
                continue
            if c == '\n':
                return j
            if cls:
                cls = c != ']'
            elif c == '[':
                cls = True
            elif c == '/':
                j += 1
                while j < self.n and s[j].isalpha():
                    j += 1
                return j
            j += 1
        return j


STORY_FILE = '27-story.js'
# functions whose lines all belong to one chapter (the rest are placed by the `s===N` test on their line)
STORY_TITLES = {'storyTalk': 'Talking to people', 'storyUpdate': 'On the way', 'sheldonReveal': 'The schedule', 'galaEnter': 'Arriving at the gala',
                'galaUpdate': 'The gala: guests and notices', 'galaCaught': 'Caught by security', 'storyFinale': 'The honk', 'storyCreditsEnd': 'After the credits'}
STORY_FN_CH = {'sheldonReveal': 5, 'galaEnter': 9, 'galaUpdate': 9, 'galaCaught': 9, 'storyFinale': 10, 'storyCredits': 11, 'storyCreditsEnd': 11}


def norm(raw):
    if len(raw.strip()) < 2 or '\x00' == raw.strip():
        return None, 0
    t = raw.replace('{', '{{')
    k = 0
    parts = t.split('\x00')
    t = parts[0]
    for p in parts[1:]:
        k += 1
        t += '{%d}' % k + p
    # a template that is mostly holes ("<em>{1}</em>{2}") would match any line of its kind: leave it out
    if k and len(re.sub(r'[^A-Za-z]', '', re.sub(r'<[^>]+>|\{\d+\}', '', t))) < 6:
        return None, 0
    return t, k


def humanize(fn):
    if not fn:
        return None
    w = re.sub(r'([a-z])([A-Z])', r'\1 \2', fn).replace('_', ' ').strip()
    return w[:1].upper() + w[1:]


# tools/people.json (node tools/dump-people.mjs): quest givers' names and titles, and the cast for the relationship web
try:
    PEOPLE = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'people.json'), encoding='utf8'))
except (OSError, ValueError):
    PEOPLE = {}


def quest_list(names):
    """The game's quests ({id, g: giver, t: title}), so the Story Tree's quest cards can point at a real one."""
    rx = re.compile(r"\{id:'([^']+)',g:'([^']+)',t:'((?:[^'\\]|\\.)*)'")
    seen, out = set(), []
    for f in sorted(os.listdir(SRC)):
        if not f.endswith('.js'):
            continue
        for m in rx.finditer(open(os.path.join(SRC, f), encoding='utf8').read()):
            if m.group(1) in seen:
                continue
            seen.add(m.group(1))
            g = m.group(2)
            q = {'id': m.group(1), 'g': names.get(g, g[:1].upper() + g[1:]) if isinstance(names, dict) else g, 't': m.group(3).replace("\\'", "'")}
            who = PEOPLE.get('givers', {}).get(g)
            if who:
                q['g'] = who['name']
                if who.get('title'):
                    q['gt'] = who['title']
            src = open(os.path.join(SRC, f), encoding='utf8').read()
            for k, v in quest_fields(src, m.end()).items():
                q[k] = v
            out.append(q)
    return out


def js_str(src, i):
    """A JS string literal ('...', "..." or `...` without ${}) starting at src[i]: (text, end) or (None, i)."""
    qc = src[i]
    if qc not in "'\"`":
        return None, i
    j, buf = i + 1, []
    while j < len(src):
        c = src[j]
        if c == '\\':
            n = src[j + 1]
            buf.append({'n': '\n', 't': '\t'}.get(n, n))
            j += 2
            continue
        if qc == '`' and src.startswith('${', j):
            return None, i
        if c == qc:
            return ''.join(buf), j + 1
        buf.append(c)
        j += 1
    return None, i


def quest_fields(src, i):
    """The ask (a) and done (d) text of the quest object whose title ends at src[i]: plain strings or QL(...) lines."""
    out, depth, j = {}, 1, i
    while j < len(src) and depth > 0:
        c = src[j]
        if c in "'\"`":
            _, e = js_str(src, j)
            j = e if e > j else j + 1
            continue
        if c in '{([':
            depth += 1
        elif c in '})]':
            depth -= 1
        elif depth == 1 and c == ',' and src[j + 1:j + 3] in ('a:', 'd:'):
            k, v = src[j + 1], j + 3
            t, e = js_str(src, v)
            if t is not None:
                out[k] = t
            elif src.startswith('QL(', v):
                parts, p = [], v + 3
                while True:
                    while src[p] in ' \n,':
                        p += 1
                    if src[p] == ')':
                        break
                    t, e = js_str(src, p)
                    if t is None:
                        parts = None
                        break
                    parts.append(t)
                    p = e
                if parts:
                    out[k] = '\n'.join(parts)
        j += 1
    return out


def main():
    names = speaker_names()
    scenes = {}
    total = 0
    for f in sorted(os.listdir(SRC)):
        if not f.endswith('.js'):
            continue
        src = open(os.path.join(SRC, f), encoding='utf8').read()
        lx = Lexer(src)

        def on_string(a, b, q, text, holes, stack, funcs, prev_tok):
            if not stack:
                return
            # the string must be a whole argument (not part of a + concatenation)
            after = src[b:b + 40].lstrip()
            if prev_tok == '+' or after.startswith('+') or after.startswith('.') or after.startswith('['):
                return
            top = stack[-1]
            pool = False
            # chainDlg([[speaker, line, options?], ...]): each conversation is a scene of its own
            if top['t'] == '[' and len(stack) >= 3 and stack[-2]['t'] == '[' and stack[-3]['t'] == '(' and stack[-3]['name'] == 'chainDlg' and stack[-3]['arg'] == 0:
                if top['arg'] != 1:
                    return
                return chain_line(a, b, text, holes, top, stack[-3], funcs)
            if top['t'] == '[' and len(stack) >= 2 and stack[-2]['t'] == '(' and stack[-2]['name'] == 'pick' and stack[-2]['arg'] == 0:
                if len(stack) < 3:
                    return
                call = stack[-3]
                pool = True
            elif top['t'] == '(':
                call = top
            else:
                return
            if call['t'] != '(' or call['name'] not in CALLS:
                return
            kind = CALLS[call['name']]
            if call['arg'] != TEXTARG[kind]:
                return
            if pool and call is not stack[-3]:
                return
            t, k = norm(text)
            if t is None:
                return
            # speaker: the first argument's source
            sp = ''
            first = src[call['start'] + 1:].split(',', 1)[0].strip()
            if kind == 'say':
                sp = names.get(first, '') or (first.title() if re.fullmatch(r'[A-Z][A-Z0-9_]+', first) else '(anyone)')
            elif kind == 'dlg':
                m = re.match(r"^'([^']*)'|^\"([^\"]*)\"", first)
                sp = (m.group(1) or m.group(2)) if m else ('(varies)' if first else '')
                sp = re.sub(r'\s*[·:(].*$', '', sp) or sp
            elif kind == 'post':
                m = re.match(r"^'([^']*)'", first)
                sp = m.group(1) if m else '(varies)'
            else:
                sp = 'Notice'
            fn = funcs[-1][1] if funcs else None
            ch = chapter_of(fn, call['start'])
            sid = f[:-3] + ':' + (fn or 'top') + ('' if ch is None else ':ch%d' % ch)
            title = (STORY_TITLES.get(fn) if f == STORY_FILE else None) or humanize(fn) or (re.sub(r'^\d+[a-z]?-', '', f[:-3]).replace('-', ' ').capitalize() + ' · other lines')
            pid = None
            if pool:
                pid = 'p' + hashlib.sha1(('%s:%d' % (f, stack[-2]['start'])).encode()).hexdigest()[:7]
            add_line(sid, title, fn, ch, kind, sp, t, k, pid, call['start'])

        def chapter_of(fn, at):
            if f != STORY_FILE:
                return None
            if fn in STORY_FN_CH:
                return STORY_FN_CH[fn]
            ls = src.rfind('\nfunction ', 0, at) + 1
            ms = re.findall(r'(?:STO\.)?\bs===(\d+)', src[ls:at])
            if ms:
                return int(ms[-1])
            return None

        def add_line(sid, title, fn, ch, kind, sp, t, k, pid, at):
            nonlocal total
            sc = scenes.get(sid)
            if not sc:
                sc = scenes[sid] = {'id': 's' + hashlib.sha1(sid.encode()).hexdigest()[:9], 'title': title, 'fn': fn or '', 'file': f, 'area': area_of(f), 'lines': [], 'ord': at}
                if ch is not None:
                    sc['ch'] = ch
            lid = 'l' + hashlib.sha1((sid + '|' + kind + '|' + t).encode()).hexdigest()[:10]
            if any(l['id'] == lid for l in sc['lines']):
                return
            L = {'id': lid, 'k': kind, 'sp': sp, 't': t}
            if k:
                L['v'] = k
            if pid:
                L['pool'] = pid
            sc['lines'].append(L)
            total += 1

        def chain_line(a, b, text, holes, el, call, funcs):
            t, k = norm(text)
            if t is None:
                return
            first = src[el['start'] + 1:a].strip().rstrip(',').strip()
            m = re.match(r"^'([^']*)'$|^\"([^\"]*)\"$", first)
            loc = re.search(r'[\s,{(;]' + re.escape(first) + r"\s*=\s*'([^']+)'", src) if re.fullmatch(r'\w+', first or '-') else None
            sp = (m.group(1) if m.group(1) is not None else m.group(2)) if m else (loc.group(1) if loc else (names.get(first, '') or '(varies)'))
            sp = re.sub(r'\s*[·:(].*$', '', sp) or sp
            if not sp:
                sp = 'Narration'
            fn = funcs[-1][1] if funcs else None
            # the conversation's identity: where it is and its first line, so moving code around doesn't break saved edits
            cs = call['start']
            key = chains.get(cs)
            if not key:
                fl = re.search(r"\[\s*\[\s*(?:'[^']*'|\"[^\"]*\"|\w+)\s*,\s*(['\"])(.*?)(?<!\\)\1", src[cs:cs + 600], re.S)
                key = chains[cs] = {'sid': f[:-3] + ':' + (fn or 'top') + ':chain:' + hashlib.sha1((fl.group(2) if fl else str(cs)).encode()).hexdigest()[:8], 'sp': []}
                # a conversation inside a choice: "if you pick ..."
                ch_m = re.search(r"\[\s*'([^']+)'\s*,\s*\(\)\s*=>\s*setTimeout\(\s*\(\)\s*=>\s*chainDlg\s*$", src[max(0, cs - 160):cs])
                key['choice'] = ch_m.group(1) if ch_m else None
                key['ch'] = chapter_of(fn, cs)
            if sp not in key['sp']:
                key['sp'].append(sp)
            who = ', '.join(x for x in key['sp'][:3])
            title = who + (' · if you pick “%s”' % key['choice'] if key['choice'] else '')
            add_line(key['sid'], title, fn, key['ch'], 'dlg', sp, t, k, None, cs)
            scenes[key['sid']]['title'] = title

        chains = {}
        lx.scan(on_string)
    # story play order: Sheldon's later visits (storyTalk, chapter 5) come after the reveal
    for sc in scenes.values():
        if sc['file'] == STORY_FILE and sc['fn'] == 'storyTalk' and sc.get('ch') == 5:
            sc['ord'] += 10 ** 6
            if not sc['title'].startswith('Sheldon'):
                sc['title'] = 'Visiting Sheldon later'
        if sc['file'] == STORY_FILE and sc['fn'] == 'storyTalk' and sc.get('ch') == 7 and not sc['title'].startswith('Paulette'):
            sc['title'] = 'Wearing the tuxedo'
    out = {'v': 2, 'scenes': [s for s in scenes.values() if s['lines']], 'quests': quest_list(names), 'people': PEOPLE.get('cast', [])}
    js = '/* generated by tools/extract-script.py: every line the game says, grouped by the function that says it */\nwindow.HONK_LINES=' + json.dumps(out, ensure_ascii=False, separators=(',', ':')) + ';\n'
    open(OUT, 'w', encoding='utf8').write(js)
    print('script lines: %d in %d scenes, %d KB' % (total, len(out['scenes']), len(js) // 1024))


if __name__ == '__main__':
    main()
