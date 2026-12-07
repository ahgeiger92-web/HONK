#!/usr/bin/env python3
"""More background music, written in code, in the vein of the Suno tracks in game/music/ (warm, swung, bass-heavy,
nothing much above 5 kHz): a walking or two-beat upright bass, piano comping, brushes, and a lead (clarinet, muted
trumpet, vibraphone or bassoon) that plays a written head, takes a chorus of its own, and plays the head again.

Every track is generated from a seed, so `python3 tools/music-gen.py` always writes the same files:
    game/music/<name>.mp3   (ffmpeg, 112 kbps)
Needs numpy and ffmpeg. Add a track: append to TRACKS, run, add its name to MUSX in game/src/29z5-music.js.
"""
import os, subprocess, numpy as np

SR = 32000
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'game', 'music')

TRACKS = [
    # name, seed, bpm, key (midi of tonic), mode, form, lead, solo, swing, bass
    dict(name='waddle-shuffle', seed=11, bpm=108, key=53, mode='maj', form='blues', lead='clarinet', solo='vibes', swing=.64, bass='walk'),
    dict(name='breadcrumb-rag', seed=23, bpm=116, key=58, mode='maj', form='aaba', lead='trumpet', solo='clarinet', swing=.62, bass='two'),
    dict(name='pond-scum-swing', seed=37, bpm=102, key=50, mode='min', form='aaba', lead='vibes', solo='trumpet', swing=.66, bass='walk'),
    dict(name='honk-tonk-stroll', seed=41, bpm=112, key=55, mode='maj', form='blues', lead='bassoon', solo='clarinet', swing=.63, bass='two'),
    dict(name='wing-it', seed=59, bpm=146, key=53, mode='min', form='aaba', lead='clarinet', solo='trumpet', swing=.56, bass='walk', chase=True),
]

# ---------------------------------------------------------------- instruments (each returns a mono note)
def env_t(dur, tail):
    n = int((dur + tail) * SR)
    return np.arange(n) / SR

def pluck(f, dur, vel=1., bright=1., tail=.25):
    """upright bass: harmonics that die faster the higher they are, a thumpy attack, damped at note off"""
    t = env_t(dur, tail); y = np.zeros_like(t)
    for k in range(1, 12):
        if k * f > 2500: break
        y += (1 / k ** 1.3) * np.sin(2 * np.pi * k * f * t + k) * np.exp(-t * (1.6 + .9 * k ** 1.5 / bright))
    y *= np.minimum(1, t / .004)
    off = t > dur; y[off] *= np.exp(-(t[off] - dur) * 30)
    return y * vel

def piano(f, dur, vel=1., tail=.35):
    t = env_t(dur, tail); y = np.zeros_like(t); B = .00035
    for k in range(1, 14):
        fk = k * f * np.sqrt(1 + B * k * k)
        if fk > 5000: break
        a = (1 / k ** 1.15) * (1 + .4 * (k == 2))
        y += a * np.sin(2 * np.pi * fk * t) * (.65 * np.exp(-t * (2.2 + .5 * k)) + .35 * np.exp(-t * (.5 + .12 * k)))
    y *= np.minimum(1, t / .003)
    off = t > dur; y[off] *= np.exp(-(t[off] - dur) * 14)
    return y * vel

def blown(f, dur, vel, kind, bend=0., tail=.12):
    """clarinet / muted trumpet / bassoon: a phase built from a pitch that can scoop up from below (bend, semitones),
    with vibrato that comes in late; harmonic recipe by kind"""
    t = env_t(dur, tail)
    semis = -bend * np.exp(-t / .07) if bend else 0
    vib = .0045 * np.sin(2 * np.pi * 5.2 * t) * np.clip((t - .18) / .25, 0, 1)
    inst = f * 2 ** (semis / 12) * (1 + vib)
    ph = 2 * np.pi * np.cumsum(inst) / SR
    y = np.zeros_like(t)
    if kind == 'clarinet':
        H = {1: 1, 2: .08, 3: .55, 4: .05, 5: .32, 6: .03, 7: .18, 9: .09, 11: .05}
    elif kind == 'trumpet':      # cup mute: a lump of harmonics round 1.1 kHz
        H = {k: np.exp(-((k * f - 1100) / 700) ** 2) * .9 + .15 / k for k in range(1, 14)}
    else:                        # bassoon: strong 2nd to 4th, reedy
        H = {1: .5, 2: 1, 3: .8, 4: .55, 5: .3, 6: .2, 7: .12, 8: .08}
    for k, a in H.items():
        if k * f < 5000: y += a * np.sin(k * ph)
    atk = .03 if kind != 'bassoon' else .02
    e = np.minimum(1, t / atk) * (1 - .15 * np.minimum(1, t / .3))
    off = t > dur; e[off] *= np.exp(-(t[off] - dur) * 25)
    if kind == 'trumpet': y *= .8 + .2 * np.sin(2 * np.pi * 3 * t)     # a bit of wah
    return y * e * vel

def vibes(f, dur, vel=1., tail=.9):
    t = env_t(dur, tail)
    y = np.sin(2 * np.pi * f * t) + .25 * np.sin(2 * np.pi * 4 * f * t) * np.exp(-t * 6) + .1 * np.sin(2 * np.pi * 10 * f * t) * np.exp(-t * 18)
    y *= np.exp(-t * 1.6) * (1 + .25 * np.sin(2 * np.pi * 5.5 * t)) * np.minimum(1, t / .002)
    return y * vel

RNG0 = np.random.default_rng(7)
def _lp(x, a):                      # one-pole low-pass, vectorised by repeated smoothing in blocks (cheap and good enough)
    y = np.copy(x)
    for _ in range(3): y = np.convolve(y, np.ones(a) / a, 'same')
    return y
BRUSH = _lp(RNG0.standard_normal(int(.16 * SR)), 6) * np.exp(-np.arange(int(.16 * SR)) / SR * 22) * np.minimum(1, np.arange(int(.16 * SR)) / (.02 * SR))
SWISH = _lp(RNG0.standard_normal(int(.45 * SR)), 5) * np.sin(np.linspace(0, np.pi, int(.45 * SR))) ** 2
TAP = _lp(RNG0.standard_normal(int(.05 * SR)), 3) * np.exp(-np.arange(int(.05 * SR)) / SR * 90)
_tk = np.arange(int(.35 * SR)) / SR
KICK = np.sin(2 * np.pi * (55 * _tk + 40 * (1 - np.exp(-_tk * 30)) / 30)) * np.exp(-_tk * 9)
_tr = np.arange(int(.6 * SR)) / SR
RIDE = sum(np.sin(2 * np.pi * fr * _tr + i) for i, fr in enumerate([2840, 3910, 4450, 5230])) * np.exp(-_tr * 7) * .25 + _lp(RNG0.standard_normal(len(_tr)), 2) * np.exp(-_tr * 14) * .3

# ---------------------------------------------------------------- harmony
def mf(m): return 440 * 2 ** ((m - 69) / 12)
MAJ7 = {'I': (0, [0, 4, 7, 11]), 'I7': (0, [0, 4, 7, 10]), 'IV7': (5, [0, 4, 7, 10]), 'V7': (7, [0, 4, 7, 10]), 'VI7': (9, [0, 4, 7, 10]),
        'ii7': (2, [0, 3, 7, 10]), 'vi7': (9, [0, 3, 7, 10]), 'iii7': (4, [0, 3, 7, 10]), 'II7': (2, [0, 4, 7, 10]), 'IV': (5, [0, 4, 7, 11]),
        '#iv': (6, [0, 3, 6, 10])}
MIN7 = {'i': (0, [0, 3, 7, 10]), 'iv': (5, [0, 3, 7, 10]), 'V7': (7, [0, 4, 7, 10]), 'bVI': (8, [0, 4, 7, 11]), 'ii0': (2, [0, 3, 6, 10]),
        'bIII': (3, [0, 4, 7, 11]), 'bVII7': (10, [0, 4, 7, 10]), 'i6': (0, [0, 3, 7, 9])}
FORMS = {
    ('blues', 'maj'): {'A': ['I7', 'IV7', 'I7', 'I7', 'IV7', '#iv', 'I7', 'VI7', 'ii7', 'V7', 'I7', 'V7']},
    ('blues', 'min'): {'A': ['i', 'iv', 'i', 'i', 'iv', 'iv', 'i', 'i', 'bVI', 'V7', 'i', 'V7']},
    ('aaba', 'maj'): {'A': ['I', 'vi7', 'ii7', 'V7', 'I', 'vi7', 'ii7', 'V7'], 'A2': ['I', 'vi7', 'ii7', 'V7', 'iii7', 'VI7', 'ii7', 'V7'],
                      'B': ['I7', 'I7', 'IV', 'IV', 'II7', 'II7', 'ii7', 'V7']},
    ('aaba', 'min'): {'A': ['i', 'i', 'iv', 'iv', 'bVI', 'V7', 'i', 'V7'], 'A2': ['i', 'bVII7', 'bIII', 'bVI', 'ii0', 'V7', 'i', 'i6'],
                      'B': ['iv', 'iv', 'i', 'i', 'bVI', 'bVI', 'ii0', 'V7']},
}

# two-bar rhythms for the lead, in swung eighths: (start, length)
RHY = [[(0, 2), (2, 1), (3, 1), (4, 3), (8, 1), (9, 1), (10, 2), (12, 4)],
       [(1, 1), (2, 1), (3, 2), (6, 2), (8, 6)],
       [(0, 1), (1, 1), (2, 1), (3, 1), (4, 2), (7, 1), (8, 3), (12, 2)],
       [(0, 3), (3, 1), (4, 1), (5, 1), (6, 2), (8, 2), (11, 5)],
       [(2, 1), (3, 1), (4, 1), (5, 1), (6, 1), (7, 3), (10, 1), (11, 5)],
       [(0, 1), (1, 2), (4, 1), (5, 2), (8, 1), (9, 2), (12, 3)]]
RUN = [[(i, 1) for i in range(8)] + [(8, 2), (10, 1), (11, 5)], [(0, 1), (1, 1), (2, 1), (3, 1), (4, 1), (5, 1), (6, 1), (7, 1), (8, 1), (9, 1), (10, 1), (11, 1), (12, 4)]]

class Song:
    def __init__(s, cfg):
        s.c = cfg; s.r = np.random.default_rng(cfg['seed']); s.beat = 60 / cfg['bpm']; s.bar = 4 * s.beat
        s.tab = MAJ7 if cfg['mode'] == 'maj' else MIN7; s.key = cfg['key']
        F = FORMS[(cfg['form'], cfg['mode'])]
        s.chorus = F['A'] if cfg['form'] == 'blues' else F['A'] + F['A'] + F['B'] + F.get('A2', F['A'])
        s.secs = ['A'] * 12 if cfg['form'] == 'blues' else ['A'] * 8 + ['A'] * 8 + ['B'] * 8 + ['A2'] * 8
        sc = [0, 2, 4, 5, 7, 9, 11] if cfg['mode'] == 'maj' else [0, 2, 3, 5, 7, 8, 10]
        blue = [3, 6] if cfg['mode'] == 'maj' else [6]
        s.scale = sorted(set(sc + (blue if cfg['form'] == 'blues' else [])))
        s.parts = {k: [] for k in ['bass', 'piano', 'lead', 'drums', 'count']}

    def T(s, bar, eighth):         # swung eighth position to seconds
        b, e = divmod(eighth, 2)
        return bar * s.bar + (b + (s.c['swing'] if e else 0)) * s.beat

    def chord(s, name):
        root, iv = s.tab[name]; return root, iv

    # --- bass
    def bass_bar(s, bar, name, nxt):
        root, iv = s.chord(name); nroot, _ = s.chord(nxt)
        R = s.key - 24 + root
        while R < 36: R += 12
        while R > 47: R -= 12
        NR = s.key - 24 + nroot
        while NR < 36: NR += 12
        while NR > 47: NR -= 12
        if s.c['bass'] == 'two' and s.r.random() < .8:
            notes = [(0, R, 1.7), (2, R + 7 if R + 7 < 52 else R - 5, 1.7)]
        else:
            ct = [R + i for i in iv] + [R + 12]
            n2 = s.r.choice(ct[1:4]); n3 = s.r.choice([R + 7, R + 12, n2 + 2 if n2 + 2 < 55 else n2 - 1])
            app = NR + s.r.choice([-1, 1, 2])
            notes = [(0, R, .92), (1, n2, .9), (2, n3, .9), (3, app, .85)]
        for b, m, d in notes:
            s.parts['bass'].append((bar * s.bar + b * s.beat + s.r.normal(0, .006), pluck(mf(m), d * s.beat, .9 + .15 * s.r.random())))

    # --- piano comping: Charleston-ish stabs, shell voicings round middle C
    def piano_bar(s, bar, name, busy=1.):
        root, iv = s.chord(name)
        base = s.key + root
        while base > 62: base -= 12
        while base < 54: base += 12
        voic = [base + iv[1], base + iv[3], base + iv[1] + 10 if len(iv) > 3 else base + 14]
        pats = [[0, 3], [1, 4], [3, 6], [0, 5], [3], [1, 6], [0, 3, 6]]
        for e in pats[s.r.integers(len(pats))]:
            if s.r.random() > busy: continue
            t = s.T(bar, e); d = s.beat * (.55 if e % 2 else .8)
            for m in voic: s.parts['piano'].append((t + s.r.normal(0, .004), piano(mf(m), d, .33 + .1 * s.r.random())))

    def drums_bar(s, bar, feel=1.):
        for b in range(4):
            t = bar * s.bar + b * s.beat
            s.parts['drums'].append((t, RIDE * .22 * feel))
            if b % 2 == 1: s.parts['drums'].append((t - .05, SWISH * .5 * feel)); s.parts['drums'].append((t, BRUSH * .55 * feel))
            if b % 2 == 0: s.parts['drums'].append((t, KICK * .3))
            if s.r.random() < .5: s.parts['drums'].append((s.T(bar, b * 2 + 1), RIDE * .12 * feel))
            if s.r.random() < .12: s.parts['drums'].append((s.T(bar, b * 2 + 1), TAP * .4))

    # --- melody
    def snap(s, m, tones):
        best = min(tones, key=lambda x: abs(x - m)); return best

    def tones(s, name, lo, hi, chord_only=False):
        root, iv = s.chord(name); pcs = [(root + i) % 12 for i in iv] if chord_only else [(x) % 12 for x in s.scale]
        return [m for m in range(lo, hi) if (m - s.key) % 12 in pcs]

    def phrase(s, bars_ch, rhythm, start, lo, hi, cadence=False, jumpy=.25):
        """notes for two bars: strong beats land on chord tones, the rest walk the scale, the last one is long"""
        out = []; m = start
        for i, (e, L) in enumerate(rhythm):
            ch = bars_ch[min(1, e // 8)]
            strong = e % 4 == 0 or L >= 3 or i == len(rhythm) - 1
            step = s.r.choice([-2, -1, -1, 1, 1, 2]) if s.r.random() > jumpy else s.r.choice([-5, -4, 3, 4, 5])
            if m > hi - 4: step = -abs(step)
            if m < lo + 4: step = abs(step)
            cand = s.tones(ch, lo, hi, chord_only=strong)
            m = s.snap(m + step, cand)
            if cadence and i == len(rhythm) - 1:
                root, iv = s.chord(ch); m = s.snap(m, [x for x in range(lo, hi) if (x - s.key - root) % 12 in (0, iv[1])])
            out.append((e, L, m))
        return out

    def section_melody(s, chords, secname, lo, hi, motif_store, solo=False):
        """eight (or twelve) bars as two-bar phrases. In the head, A sections repeat their written phrases, so it's a tune."""
        res = []; n = len(chords)
        for p in range(0, n, 2):
            key = (secname if secname != 'A2' else 'A', p)
            if not solo and key in motif_store and not (secname == 'A2' and p >= n - 4):
                res.append((p, motif_store[key])); continue
            last = p >= n - 2
            if solo: rh = RUN[s.r.integers(len(RUN))] if s.r.random() < .3 else RHY[s.r.integers(len(RHY))]
            else:
                if p == 0 or (p == 4 and n == 8): rh = s.motif_rhythm[secname == 'B']
                elif p == 4 and n == 12: rh = s.motif_rhythm[0]
                else: rh = RHY[s.r.integers(len(RHY))]
            if last and not solo: rh = [x for x in rh if x[0] < 8] + [(8, 6)]
            st = res[-1][1][-1][2] if res else (lo + hi) // 2
            notes = s.phrase([chords[p], chords[min(n - 1, p + 1)]], rh, st, lo, hi, cadence=last, jumpy=.35 if solo else .22)
            if not solo: motif_store[key] = notes
            res.append((p, notes))
        return res

    def play_lead(s, bar0, phrases, inst, vel=.5):
        lo_oct = {'bassoon': -12}.get(inst, 0)
        for p, notes in phrases:
            for e, L, m in notes:
                t = s.T(bar0 + p, e) + s.r.normal(0, .008); d = L * s.beat / 2 * (.92 if L > 1 else .75)
                f = mf(m + lo_oct)
                if inst == 'vibes': y = vibes(f, d, vel * 1.1)
                else:
                    bend = 1. if (L >= 2 and s.r.random() < .35) else (.5 if s.r.random() < .1 else 0)
                    y = blown(f, d, vel * (1.15 if e % 2 == 0 else .9), inst, bend)
                s.parts['lead'].append((t, y))

    def build(s):
        c = s.c; ch = s.chorus; N = len(ch); bar = 0
        s.motif_rhythm = [RHY[s.r.integers(len(RHY))], RHY[s.r.integers(len(RHY))]]
        # intro: four bars of the last line, piano and bass
        intro = ch[-4:]
        for i, name in enumerate(intro):
            s.bass_bar(bar + i, name, intro[(i + 1) % 4] if i < 3 else ch[0]); s.piano_bar(bar + i, name); s.drums_bar(bar + i, .6 if i < 2 else 1)
        bar += 4
        plan = [('head', c['lead']), ('solo', c['solo']), ('head', c['lead'])] if c['form'] == 'aaba' else [('head', c['lead']), ('head', c['lead']), ('solo', c['solo']), ('solo', c['lead']), ('head', c['lead']), ('head', c['lead'])]
        if c.get('chase'): plan = plan + [('solo', c['solo']), ('head', c['lead'])]
        motifs = {}
        for kind, inst in plan:
            lo, hi = (s.key + 12, s.key + 31) if inst != 'bassoon' else (s.key + 7, s.key + 24)
            while hi > 86: lo -= 12; hi -= 12
            if c['form'] == 'blues':
                ph = s.section_melody(ch, 'A', lo, hi, motifs, solo=kind == 'solo')
            else:
                ph = []
                for k in range(4):
                    sec = s.secs[k * 8]; ph += [(p + k * 8, n) for p, n in s.section_melody(ch[k * 8:k * 8 + 8], sec, lo, hi, motifs, solo=kind == 'solo')]
            s.play_lead(bar, ph, inst, .5 if kind == 'head' else .42)
            for i, name in enumerate(ch):
                s.bass_bar(bar + i, name, ch[(i + 1) % N]); s.piano_bar(bar + i, name, .7 if kind == 'head' else 1.); s.drums_bar(bar + i, 1.1 if kind == 'solo' else 1)
            bar += N
        # tag: a held tonic chord, a bass plop, one last lead note
        root, iv = s.chord(ch[0])
        for m in [s.key + root + i for i in iv]: s.parts['piano'].append((bar * s.bar, piano(mf(m - 12 if m > 62 else m), 2.6, .4)))
        s.parts['bass'].append((bar * s.bar, pluck(mf(s.key - 24 + root + (12 if s.key - 24 < 36 else 0)), 2, 1.1)))
        s.parts['drums'].append((bar * s.bar, RIDE * .35)); s.parts['drums'].append((bar * s.bar, KICK * .6))
        fin = s.key + 12 + root
        s.parts['lead'].append((bar * s.bar, vibes(mf(fin), 2.4, .5) if c['lead'] == 'vibes' else blown(mf(fin - (12 if c['lead'] == 'bassoon' else 0)), 2.2, .5, c['lead'], 1.)))
        s.length = (bar + 1) * s.bar + 3

    def mix(s):
        n = int(s.length * SR); L = np.zeros(n); R = np.zeros(n)
        pan = {'bass': (.0, .55), 'piano': (-.35, 1.0), 'lead': (.2, 1.25), 'drums': (.15, .45)}
        for part, (p, g) in pan.items():
            mono = np.zeros(n)
            for t, y in s.parts[part]:
                i = max(0, int(t * SR)); j = min(n, i + len(y))
                if j > i: mono[i:j] += y[:j - i]
            l, r = g * np.sqrt((1 - p) / 2), g * np.sqrt((1 + p) / 2)
            L += mono * l; R += mono * r
        # a small room: convolve with decaying noise
        ir_n = int(.9 * SR); rr = np.random.default_rng(3)
        for ch_ in (L, R):
            ir = rr.standard_normal(ir_n) * np.exp(-np.arange(ir_n) / SR * 5.5); ir[:int(.012 * SR)] = 0; ir *= .035
            m = 1 << int(np.ceil(np.log2(n + ir_n)))
            wet = np.fft.irfft(np.fft.rfft(ch_, m) * np.fft.rfft(ir, m), m)[:n]
            ch_ += _lp(wet, 4)
        # warm it up: roll off the top like the originals, glue with a soft clip, level to the originals' loudness
        out = []
        for ch_ in (L, R):
            y = ch_ - .35 * (ch_ - _lp(ch_, 3))
            out.append(y)
        st = np.stack(out, 1); st /= np.sqrt((st ** 2).mean()) / .17; st = np.tanh(st * 1.1) / np.tanh(1.1)
        fade = int(1.5 * SR); st[-fade:] *= np.linspace(1, 0, fade)[:, None]
        return (st * .84).astype(np.float32)

def render(cfg):
    s = Song(cfg); s.build(); st = s.mix()
    path = os.path.join(OUT, cfg['name'] + '.mp3')
    title = cfg['name'].replace('-', ' ').title()
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', '-b:a', '112k',
                    '-metadata', f'title={title}', '-metadata', 'comment=generated by tools/music-gen.py', path], input=st.tobytes(), check=True)
    print(f'{cfg["name"]}: {s.length:.0f} s, {os.path.getsize(path) / 1e6:.1f} MB')

if __name__ == '__main__':
    import sys
    want = sys.argv[1:]
    for c in TRACKS:
        if not want or c['name'] in want: render(c)
