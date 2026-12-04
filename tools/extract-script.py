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


def humanize(fn):
    if not fn:
        return None
    w = re.sub(r'([a-z])([A-Z])', r'\1 \2', fn).replace('_', ' ').strip()
    return w[:1].upper() + w[1:]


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
            nonlocal total
            if not stack:
                return
            # the string must be a whole argument (not part of a + concatenation)
            after = src[b:b + 40].lstrip()
            if prev_tok == '+' or after.startswith('+') or after.startswith('.') or after.startswith('['):
                return
            top = stack[-1]
            pool = False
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
            raw = text
            if len(raw.strip()) < 2 or '\x00' == raw.strip():
                return
            t = raw.replace('{', '{{')
            k = 0
            parts = t.split('\x00')
            t = parts[0]
            for p in parts[1:]:
                k += 1
                t += '{%d}' % k + p
            # a template that is mostly holes ("<em>{1}</em>{2}") would match any line of its kind: leave it out
            if k and len(re.sub(r'[^A-Za-z]', '', re.sub(r'<[^>]+>|\{\d+\}', '', t))) < 6:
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
            sid = f[:-3] + ':' + (fn or 'top')
            sc = scenes.get(sid)
            if not sc:
                sc = scenes[sid] = {'id': 's' + hashlib.sha1(sid.encode()).hexdigest()[:9], 'title': humanize(fn) or (re.sub(r'^\d+[a-z]?-', '', f[:-3]).replace('-', ' ').capitalize() + ' · other lines'),
                                    'fn': fn or '', 'file': f, 'area': area_of(f), 'lines': []}
            pid = None
            if pool:
                pid = 'p' + hashlib.sha1(('%s:%d' % (f, stack[-2]['start'])).encode()).hexdigest()[:7]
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

        lx.scan(on_string)
    out = {'v': 2, 'scenes': [s for s in scenes.values() if s['lines']]}
    js = '/* generated by tools/extract-script.py: every line the game says, grouped by the function that says it */\nwindow.HONK_LINES=' + json.dumps(out, ensure_ascii=False, separators=(',', ':')) + ';\n'
    open(OUT, 'w', encoding='utf8').write(js)
    print('script lines: %d in %d scenes, %d KB' % (total, len(out['scenes']), len(js) // 1024))


if __name__ == '__main__':
    main()
