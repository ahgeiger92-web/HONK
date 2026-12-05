# 10 mood walks for the Story Tree's Goose studio (proj/<id>, anim:true, walk:{...}).
# The gait (legs, hips, sway, bounce, roll, tail and head swing) comes from `walk`; the keys pose the neck, head, wings and tail on top
# and loop (last key = first). python3 walks.py writes walks.json (db docs) and walks_review.json (frames to render).
import json, hashlib, copy
W0 = dict(k=0, raise_=0, fan=1, bend=0, sweep=0, twist=0)
WINGS = {
 'fold':   dict(k=0),
 'tuck':   dict(k=.12, raise_=-.12, fan=.1, sweep=-.25),
 'shrug':  dict(k=.35, raise_=.35, fan=.4, bend=.15, sweep=-.1, twist=.3),
 'droop':  dict(k=.25, raise_=-.32, fan=.2),
 'limp':   dict(k=.3, raise_=-.45, fan=.15, bend=-.1),
 'palms':  dict(k=.45, raise_=.05, fan=.5, sweep=-.35, twist=.2),
 'akimbo': dict(k=.32, raise_=.08, fan=.2, sweep=.3, bend=-.3),
 'flare':  dict(k=1, raise_=.9, fan=1, bend=.2, sweep=-.2, twist=1),
 'half':   dict(k=.6, raise_=.45, fan=.7, bend=.1, sweep=-.15, twist=.5),
 'wrap':   dict(k=.8, raise_=-.3, fan=.2, sweep=-1.1, bend=.8),
 'reach':  dict(k=.95, raise_=-.05, fan=.6, sweep=-.8, bend=.15),
 'plead':  dict(k=.9, raise_=0, fan=.6, sweep=-.7, twist=.4, bend=.2),
 'behind': dict(k=.15, raise_=-.1, fan=.1, sweep=.45),
 'point':  dict(k=1, raise_=.15, fan=.55, sweep=-.65, bend=.1),
 'chest':  dict(k=.85, raise_=-.15, fan=.25, sweep=-1.5, bend=1.2, twist=.3),
 'up1':    dict(k=1, raise_=1.15, fan=.35, sweep=-.3, bend=.15, twist=.2),
 'cover':  dict(k=.55, raise_=.25, fan=.8, sweep=-.35, twist=.5),
 'small':  dict(k=.15, raise_=.05, fan=.3),
 'out':    dict(k=.2, raise_=-.1, fan=.3),
}
def wing(name, **kw):
    w = dict(W0); w.update(WINGS[name]); w.update({('raise_' if k == 'raise' else k): v for k, v in kw.items()}); return w
def P(h=None, j=None, u=None, n=None, r=None, b=None, t=None, w=None, wl=None, wr=None, lift=0, fwd=0, crouch=0, legL=None, legR=None, shinL=None, shinR=None, footL=None, footR=None):
    """h head, j beak, u upper neck, n lower neck, r whole goose, b body, t tail: (nod, turn, tilt) degrees.
    w both wings, wl / wr one wing (the goose's own left / right). crouch 0..1 bends both knees and sinks.
    legL/legR are the GOOSE's left/right legs (the rig's LegR/LegL)."""
    b_ = {}
    def s(name, v):
        if v is None: return
        if isinstance(v, (int, float)): v = (v, 0, 0)
        v = list(v) + [0] * (3 - len(v)); b_[name] = [round(float(x), 1) for x in v]
    s('Head', h); s('NeckUpper', u); s('Neck', n); s('Root', r); s('Body', b); s('Tail', t)
    if j is not None: s('Jaw', (j, 0, 0))
    lf = lift
    if crouch:
        c = crouch
        for side in 'LR':
            b_['Leg' + side] = [round(-30 * c, 1), 0, 0]; b_['Shin' + side] = [round(55 * c, 1), 0, 0]; b_['Foot' + side] = [round(-25 * c, 1), 0, 0]
        lf += -.12 * c
    # the goose's left leg is the rig's R
    for nm, v in (('LegR', legL), ('LegL', legR), ('ShinR', shinL), ('ShinL', shinR), ('FootR', footL), ('FootL', footR)):
        if v is not None:
            v = (v, 0, 0) if isinstance(v, (int, float)) else v
            prev = b_.get(nm, [0, 0, 0]); b_[nm] = [round(prev[i] + (list(v) + [0, 0, 0])[i], 1) for i in range(3)]
    ww = {'L': dict(W0), 'R': dict(W0)}
    if w: ww['L'] = dict(w); ww['R'] = dict(w)
    if wl: ww['L'] = dict(wl)
    if wr: ww['R'] = dict(wr)
    for sd in 'LR':
        x = ww[sd]; ww[sd] = {'k': round(x['k'], 3), 'raise': round(x['raise_'], 3), 'fan': round(x['fan'], 3), 'bend': round(x['bend'], 3), 'sweep': round(x['sweep'], 3), 'twist': round(x['twist'], 3)}
    return {'b': b_, 'w': ww, 'lift': round(lf, 3), 'fwd': round(fwd, 3)}

W = []
def walk(name, mood, cyc, n, g, keys, note):
    length = round(cyc * n, 3)
    ks = [{'t': round(t * length, 3), 'ease': e, 'p': p} for (t, p, *ee) in keys for e in [ee[0] if ee else 'smooth']]
    if ks[-1]['t'] < length - 1e-6: ks.append({'t': length, 'ease': 'smooth', 'p': ks[0]['p']})
    g = dict(g, cycle=cyc, mood=mood)
    W.append({'id': 'ga' + hashlib.md5(('walk:' + name).encode()).hexdigest()[:7], 'anim': True, 'name': name, 'len': length, 'loop': True,
              'keys': ks, 'note': note, 'follow': 1, 'walk': g})

c = P(h=(-4,), u=(-3,), w=wing('fold'))
walk('Walk: content', 'content', .9, 2, dict(speed=.9, duty=.62, lift=.07, width=1, toeOut=10, sway=.035, bob=.012, roll=5, twist=3, tail=6, head=3),
     [(0, c), (.5, P(h=(-4, 6), u=(-3,), w=wing('fold')))], 'The everyday waddle: easy pace, a little side to side, glancing about.')

walk('Walk: happy', 'happy', .7, 2, dict(speed=1.1, duty=.55, lift=.12, width=1, toeOut=8, sway=.03, bob=.03, roll=4, twist=4, tail=14, head=5),
     [(0, P(h=(-10, 0, 8), u=(-6,), t=(12,), w=wing('small', fan=.4))), (.25, P(h=(-10, 0, -8), u=(-6,), t=(12,), w=wing('small', fan=.4))),
      (.5, P(h=(-10, 0, 8), u=(-6,), t=(12,), w=wing('small', fan=.4))), (.75, P(h=(-10, 0, -8), u=(-6,), t=(12,), w=wing('small', fan=.4)))],
     'Bouncy, high-stepping, head bopping side to side, tail up and wagging.')

pr = P(h=(-8,), u=(-8,), n=(-14,), b=(-10,), t=(14,), w=wing('behind'))
walk('Walk: proud', 'proud', 1.2, 2, dict(speed=.8, duty=.6, lift=.2, width=.9, toeOut=15, sway=.02, bob=.015, roll=3, twist=2, tail=4, head=7),
     [(0, pr), (.5, P(h=(-8, 8), u=(-8,), n=(-14,), b=(-10,), t=(14,), w=wing('behind')))], 'A strut: chest out, head high, big deliberate high steps, toes turned out.')

sd = P(h=(24,), u=(16,), n=(14,), t=(-16,), w=wing('droop'))
walk('Walk: sad', 'sad', 1.3, 2, dict(speed=.45, duty=.75, lift=.02, width=.85, toeOut=2, sway=.02, bob=.005, roll=2, twist=1, tail=2, head=2, crouch=.04, jitter=.15),
     [(0, sd), (.5, P(h=(28, -5), u=(17,), n=(15,), t=(-17,), w=wing('droop')))], 'A mope: head hung, wings drooped, short dragging steps.')

an = P(h=(-22,), j=10, u=(-10,), n=(32,), b=(6,), t=(10,), w=wing('akimbo', raise_=.18))
walk('Walk: angry', 'angry', .8, 2, dict(speed=1.0, duty=.6, lift=.1, width=1.15, toeOut=5, sway=.045, bob=.01, roll=6, twist=6, tail=8, head=2, crouch=.03, stomp=1),
     [(0, an), (.5, P(h=(-24,), j=16, u=(-10,), n=(34,), b=(6,), t=(10,), w=wing('akimbo', raise_=.22)))], 'A stomp: neck low and thrust out, beak open, elbows out, every step lands hard.')

sn = lambda turn: P(h=(-14, turn), u=(10,), n=(26,), b=(5,), t=(-4,), w=wing('tuck'))
walk('Walk: sneaky', 'sneaky', 1.6, 2, dict(speed=.4, duty=.7, lift=.14, width=.9, toeOut=0, sway=.015, bob=.004, roll=2, twist=1, tail=3, head=1, crouch=.1),
     [(0, sn(0)), (.2, sn(32)), (.35, sn(32)), (.5, sn(0)), (.7, sn(-32)), (.85, sn(-32))], 'Tiptoe: crouched low, neck out, slow lifted steps, looking left and right.')

nv = lambda turn, tilt=0: P(h=(-4, turn, tilt), u=(12,), n=(-8,), t=(6,), w=wing('tuck'))
walk('Walk: nervous', 'nervous', .5, 4, dict(speed=.8, duty=.58, lift=.06, width=.85, toeOut=0, sway=.02, bob=.008, roll=3, twist=2, tail=10, head=3, crouch=.03, jitter=.5),
     [(0, nv(0)), (.12, nv(38, 8), 'snap'), (.22, nv(38, 8)), (.3, nv(-10), 'snap'), (.45, nv(-10)), (.52, nv(-40, -8), 'snap'), (.6, nv(-40, -8)),
      (.68, nv(5), 'snap'), (.8, nv(25), 'snap'), (.9, nv(25))], 'Skittish: quick uneven little steps, neck pulled in, head darting.')

cf = lambda tl: P(h=(-6, 0, tl), u=(-4,), t=(8,), w=wing('akimbo'))
walk('Walk: confident', 'confident', 1.1, 2, dict(speed=.85, duty=.62, lift=.08, width=1.3, toeOut=18, sway=.06, bob=.01, roll=9, twist=8, tail=10, head=4),
     [(0, cf(7)), (.25, cf(-7)), (.5, cf(7)), (.75, cf(-7))], 'A swagger: wide stance, big roll of the hips, head cocked with each step.')

ex = lambda tl, turn=0: P(h=(16, turn, tl), u=(20,), n=(10,), t=(-12,), w=wing('limp'))
walk('Walk: exhausted', 'tired', 1.5, 2, dict(speed=.35, duty=.78, lift=.015, width=1.1, toeOut=12, sway=.05, bob=.006, roll=7, twist=2, tail=2, head=4, crouch=.06, jitter=.45),
     [(0, ex(6)), (.25, ex(-6, -4)), (.5, ex(6, 3)), (.75, ex(-6))], 'Running on empty: dragging feet, heavy sway, head and wings hanging, uneven steps.')

xc = lambda r: P(h=(-12,), u=(-10,), n=(16,), b=(10,), t=(14,), w=wing('half', raise_=r))
walk('Walk: excited', 'excited', .45, 2, dict(speed=1.6, duty=.45, lift=.1, width=.95, toeOut=6, sway=.03, bob=.025, roll=4, twist=5, tail=16, head=5, crouch=.02),
     [(0, xc(.25)), (.25, xc(.55)), (.5, xc(.25)), (.75, xc(.55))], 'Hurrying: leaning in, quick light steps, wings half open and flapping.')

json.dump(W, open('walks.json', 'w'))
rev = [{'label': f"{w['name'][6:]} {i}/6", 'v': v, 'anim': w, 't': round(w['len'] / 2 * i / 6, 3) + w['len'] / 2, 'full': True} for w in W for v in ['s'] for i in range(6)]
json.dump(rev, open('walks_review.json', 'w'))
print(len(W), 'walks')
