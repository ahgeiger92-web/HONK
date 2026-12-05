# The 50 emotion reactions seeded into the Story Tree's database (proj/<id>, anim:true).
# python3 emotions.py writes emotions.json (the documents) and review.json (one frame per animation, for a render check).
# Joint notes from calibration: + nod is chin down; + turn is to the goose's left; tail + is up; thigh + swings back;
# wing sweep − reaches forward (k near 1 so the fold doesn't cancel it); Root pivots at the feet.
# Poses are amplified (AMP/AMPX) for full-body reactions; each doc has follow:1, so the studio's full() adds the whole-body follow layer on top.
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
N = P()
A = []
def anim(name, length, keys, loop=False, peek=None, note=''):
    ks = []
    for k in keys:
        t, p = k[0], k[1]; e = k[2] if len(k) > 2 else 'smooth'
        ks.append({'t': round(t, 3), 'ease': e, 'p': p})
    A.append({'name': name, 'len': length, 'loop': loop, 'keys': ks, 'peek': peek, 'note': note})

# ---------------------------------------------------------------- the fifty
anim('Embarrassed', 2.8, [
 (0, N), (.3, P(h=(18, -38, 10), u=(6, -15), n=(6,), w=wing('tuck'), crouch=.1)),
 (1.0, P(h=(28, -48, 12), u=(10, -18), n=(10,), w=wing('tuck'), crouch=.15)),
 (1.5, P(h=(14, -12, 6), u=(6, -8), n=(8,), w=wing('tuck'), crouch=.12)),
 (1.75, P(h=(30, -50, 12), u=(10, -18), n=(10,), w=wing('tuck'), crouch=.15), 'snap'),
 (2.8, P(h=(32, -52, 12), u=(10, -18), n=(12,), w=wing('tuck'), crouch=.15))], peek=1.0,
 note='Looks away and down, sneaks a peek, ducks again.')
anim('Awkward', 2.6, [
 (0, N), (.4, P(r=(0, 0, 4), h=(5, 22, 6), w=wing('small'))),
 (.9, P(r=(0, 0, -4), h=(5, -22, -6), w=wing('small'))),
 (1.4, P(r=(0, 0, 3), h=(8, 10, 12), u=(0, 0, 4), w=wing('small'))),
 (1.9, P(r=(0, 0, -2), h=(12, 0, 0), w=wing('out'), legL=-12, shinL=15)),
 (2.6, P(h=(10, 5, 8), w=wing('small')))], peek=1.4, note='Rocks foot to foot, glances around, doesn’t know where to look.')
anim('Jealous', 2.8, [
 (0, N), (.8, P(h=(12, 55, -4), u=(5, 10), n=(15, 10), b=(4, 8), t=(0, -10))),
 (1.6, P(h=(14, 58, -6), u=(5, 12), n=(16, 10), b=(4, 8), t=(0, 12))),
 (1.8, P(h=(8, 5, 0), n=(10,)), 'snap'),
 (2.3, P(h=(14, 58, -6), u=(5, 12), n=(16, 10), b=(4, 8))),
 (2.8, P(h=(14, 60, -6), u=(5, 12), n=(16, 10), b=(4, 8), t=(0, -12)))], peek=1.6,
 note='A long side-eye at someone else, a quick look back as if nothing happened, then right back to glaring.')
anim('Guilty', 2.8, [
 (0, N), (.6, P(h=(32, 25), u=(15,), n=(10,), r=(-3,), w=wing('tuck'), t=(-10,))),
 (1.6, P(h=(34, 28), u=(16,), n=(12,), r=(-3,), w=wing('tuck'), t=(-12,))),
 (2.0, P(h=(8, 10), u=(16,), n=(12,), r=(-3,), w=wing('tuck'), t=(-12,))),
 (2.3, P(h=(36, 30), u=(16,), n=(12,), r=(-3,), w=wing('tuck'), t=(-14,)), 'snap'),
 (2.8, P(h=(36, 30), u=(16,), n=(12,), r=(-3,), w=wing('tuck'), t=(-14,)))], peek=1.6,
 note='Can’t meet your eye. Peeks up once and regrets it.')
anim('Smitten', 2.4, [
 (0, P(h=(-8, 0, -20), u=(-4, 0, -8), r=(0, 0, 3), lift=.04, w=wing('small'), t=(10, 10))),
 (.6, P(h=(-10, 0, 0), u=(-4,), lift=.07, w=wing('small', k=.25), t=(10, -10))),
 (1.2, P(h=(-8, 0, 20), u=(-4, 0, 8), r=(0, 0, -3), lift=.04, w=wing('small'), t=(10, 10))),
 (1.8, P(h=(-10, 0, 0), u=(-4,), lift=.07, w=wing('small', k=.25), t=(10, -10))),
 (2.4, P(h=(-8, 0, -20), u=(-4, 0, -8), r=(0, 0, 3), lift=.04, w=wing('small'), t=(10, 10)))], loop=True, peek=1.2,
 note='Dreamy head tilts side to side, swaying, tail wagging. Loops.')
anim('Indignant', 2.4, [
 (0, N), (.15, P(n=(-22,), h=(-12,), j=16, b=(-4,), w=wing('small', k=.25)), 'snap'),
 (.6, P(n=(-12,), u=(-10,), h=(-26,), b=(-10,), r=(-4,), w=wing('akimbo'), t=(18,))),
 (1.1, P(n=(-12, -10), u=(-10, -15), h=(-26, -35), b=(-10,), r=(-4,), w=wing('akimbo'), t=(18,))),
 (2.4, P(n=(-12, -10), u=(-10, -15), h=(-28, -40), b=(-10,), r=(-4,), w=wing('akimbo'), t=(20,)))], peek=.6,
 note='A sharp gasp, then chest out, chin up, wings on hips, and a turn of the head: “Well, I never.”')
anim('Suspicious', 3.0, [
 (0, N), (1.0, P(n=(30,), u=(-15,), h=(-10, 60), fwd=.25, r=(5,))),
 (1.8, P(n=(32,), u=(-15,), h=(-8, 68, 10), fwd=.28, r=(5,))),
 (2.2, P(n=(32,), u=(-15,), h=(-8, 68, 10), fwd=.28, r=(5,))),
 (3.0, P(n=(30,), u=(-15,), h=(-10, -60, -8), fwd=.25, r=(5,)))], peek=1.8,
 note='Leans in slowly and studies you with one eye, then the other.')
anim('Skeptical', 2.2, [
 (0, N), (.4, P(n=(-15,), u=(-10,), h=(6, 30, -15), r=(-4,))),
 (1.2, P(n=(-16,), u=(-10,), h=(8, 34, -18), r=(-4,))),
 (1.6, P(n=(-16,), u=(-10,), h=(8, 36, -22), r=(-4,), j=4)),
 (2.2, P(n=(-16,), u=(-10,), h=(8, 36, -22), r=(-4,)))], peek=1.6, note='Pulls the head back and gives you a long, sideways “really?”')
anim('Bored', 4.6, [
 (0, N), (.8, P(b=(-6,), h=(-15,), u=(-6,), lift=.04)),
 (1.6, P(b=(8,), n=(15,), h=(22,), w=wing('droop'), t=(-18,))),
 (2.4, P(b=(8,), n=(15,), h=(22, 40), w=wing('droop'), t=(-18,))),
 (3.4, P(b=(8,), n=(15,), h=(22, -40), w=wing('droop'), t=(-18,))),
 (4.2, P(b=(8,), n=(16,), h=(26,), w=wing('droop'), t=(-18,))),
 (4.6, P(b=(8,), n=(16,), h=(26,), w=wing('droop'), t=(-18,)))], peek=1.6, note='A big sigh, a slump, and a look around for literally anything else.')
tap = lambda up: P(h=(-8, 15), u=(-5,), w=wing('akimbo'), legL=-8, footL=(-28 if up else 0), t=(12,))
anim('Impatient', 1.0, [(0, tap(0)), (.25, tap(1)), (.5, tap(0)), (.75, tap(1)), (1.0, tap(0))], loop=True, peek=.25,
     note='Wings on hips, foot tapping. Loops.')
anim('Contempt', 2.2, [
 (0, N), (.7, P(h=(-25,), u=(-10,), n=(-6,))),
 (1.4, P(h=(-16, -30, 8), u=(-10, -8), n=(-6,))),
 (2.2, P(h=(-14, -32, 10), u=(-10, -8), n=(-6,)))], peek=1.4, note='Chin up, then looks down its bill at you from an angle.')
anim('Disgusted', 2.0, [
 (0, N), (.25, P(n=(-20, -15), h=(10, -35, 15), j=18, r=(-5,), w=wing('half', k=.35)), 'snap'),
 (.45, P(n=(-20, -15), h=(10, -25, 10), j=18, r=(-5,), w=wing('half', k=.35))),
 (.65, P(n=(-20, -15), h=(10, -42, 18), j=14, r=(-5,), w=wing('half', k=.35))),
 (.85, P(n=(-20, -15), h=(10, -28, 12), j=14, r=(-5,), w=wing('half', k=.35))),
 (2.0, P(n=(-18, -15), h=(12, -38, 14), j=6, r=(-4,), w=wing('small')))], peek=.45, note='Recoils and turns away, bill open, shaking its head.')
anim('Betrayed', 3.4, [
 (0, N), (.3, P(n=(-6,), h=(-4,), j=4)),
 (1.2, P(n=(-20,), u=(-6,), h=(-5,), j=10, r=(-4,), w=wing('small'))),
 (2.2, P(n=(10, -15), u=(12, -15), h=(30, -30), w=wing('droop'), t=(-20,))),
 (3.4, P(n=(12, -15), u=(14, -15), h=(32, -32), w=wing('droop'), t=(-22,)))], peek=1.2,
 note='A small flinch, a slow pull back as it sinks in, then the head turns away and everything droops.')
anim('Wistful', 3.6, [
 (0, N), (1.5, P(h=(-25, 35, -8), u=(-8, 10), lift=.03)),
 (2.5, P(h=(-22, 38, -10), u=(-8, 10), b=(4,))),
 (3.6, P(h=(-24, 40, -10), u=(-8, 10), b=(3,)))], peek=2.5, note='Gazes up and off into the past. Slow.')
anim('Grief', 3.8, [
 (0, N), (1.2, P(n=(25,), h=(35,), b=(8,), r=(4,), w=wing('limp'), t=(-25,))),
 (2.4, P(n=(35,), u=(8,), h=(45, 0, 5), b=(8,), r=(4,), w=wing('limp'), t=(-28,), crouch=.3)),
 (2.7, P(n=(32,), u=(8,), h=(38, 0, 5), b=(10,), r=(4,), w=wing('limp'), t=(-28,), crouch=.3)),
 (3.0, P(n=(35,), u=(8,), h=(47, 0, 5), b=(8,), r=(4,), w=wing('limp'), t=(-28,), crouch=.32)),
 (3.3, P(n=(32,), u=(8,), h=(38, 0, 5), b=(10,), r=(4,), w=wing('limp'), t=(-28,), crouch=.3)),
 (3.8, P(n=(36,), u=(8,), h=(48, 0, 6), b=(8,), r=(4,), w=wing('limp'), t=(-30,), crouch=.34))], peek=2.4,
 note='Sinks slowly, head almost to the ground, wings hanging. Small sobs.')
anim('Relieved', 2.6, [
 (0, P(b=(2,), w=wing('tuck'))), (.6, P(b=(-8,), h=(-15,), u=(-8,), w=wing('small', k=.22, raise_=.2), lift=.06)),
 (1.4, P(b=(8,), n=(15,), h=(22,), w=wing('droop'), lift=-.02)),
 (2.6, P(b=(4,), n=(6,), h=(10, 0, -6), w=wing('out')))], peek=1.4, note='A big breath in, then the whole goose lets go.')
anim('Proud', 2.6, [
 (0, N), (.8, P(b=(-12,), r=(-4,), h=(-20,), u=(-10,), n=(-10,), t=(20,), w=wing('akimbo'), lift=.03)),
 (1.6, P(b=(-12,), r=(-4,), h=(-20, -25), u=(-10, -8), n=(-10,), t=(22,), w=wing('akimbo'), lift=.03)),
 (2.6, P(b=(-12,), r=(-4,), h=(-22, -28), u=(-10, -8), n=(-10,), t=(22,), w=wing('akimbo'), lift=.03))], peek=1.6,
 note='Chest out, chin up, shows you its good side.')
snk = lambda o: P(b=(8,), n=(15,), h=(12 + (6 if o else 0), 35), j=(12 if o else 2), w=wing('wrap'), lift=(.03 if o else 0))
anim('Schadenfreude', 2.2, [
 (0, N), (.3, snk(0)), (.45, snk(1)), (.6, snk(0)), (.75, snk(1)), (.9, snk(0)), (1.05, snk(1)), (1.2, snk(0)),
 (1.6, P(b=(4,), h=(0, 0, -8), w=wing('wrap'))), (2.2, snk(1))], peek=.75,
 note='Hunches up and snickers behind its wings at someone else’s bad luck.')
nerv = lambda y, tw=0: P(n=(-6,), u=(14,), h=(-12, y), w=wing('tuck', k=.12 + tw), crouch=.08, t=(-6,))
anim('Nervous', 2.0, [(0, nerv(0)), (.25, nerv(40)), (.5, nerv(-35)), (.8, nerv(10, .12)), (1.0, nerv(10)), (1.2, nerv(10, .12)),
                      (1.5, nerv(-25)), (1.75, nerv(30)), (2.0, nerv(0))], loop=True, peek=.8,
     note='Neck pulled in, quick glances, wings twitching. Loops.')
anim('Dread', 3.4, [
 (0, N), (.4, P(h=(-6,), j=0)), (1.6, P(n=(-10,), u=(25,), h=(-15,), j=6, crouch=.2, w=wing('tuck'))),
 (2.6, P(n=(-10,), u=(28,), h=(32,), j=6, crouch=.25, w=wing('tuck'), t=(-15,))),
 (3.4, P(n=(-10,), u=(28,), h=(34,), j=5, crouch=.26, w=wing('tuck'), t=(-16,)))], peek=1.6,
 note='Goes still. The neck slowly sinks into the shoulders as it dawns. Then it looks at the floor.')
pan = lambda i: P(h=(-5, 50 if i % 2 else -50), n=(0, 15 if i % 2 else -15), w=wing('half', k=.75 if i % 2 else .45, raise_=.9 if i % 2 else -.1), lift=.15 if i % 2 else 0, j=20)
anim('Panic', .8, [(0, pan(0)), (.1, pan(1)), (.2, pan(2)), (.3, pan(3)), (.4, pan(4)), (.5, pan(5)), (.6, pan(6)), (.7, pan(7)), (.8, pan(0))], loop=True, peek=.1,
     note='Head whipping both ways, wings flailing, hopping. Loops.')
think = P(h=(10, 20, -10), u=(4,), w=wing('small'))
anim('Epiphany', 2.4, [
 (0, think), (.5, P(h=(14, 20, -12), u=(4,), w=wing('small'))), (1.0, think),
 (1.2, P(h=(-25,), n=(-15,), u=(-8,), lift=.25, w=wing('flare'), j=20), 'snap'),
 (1.5, P(h=(-20,), n=(-15,), u=(-8,), wl=wing('up1'), j=12)),
 (2.4, P(h=(-20,), n=(-15,), u=(-8,), wl=wing('up1'), j=4))], peek=1.5,
 note='Thinking… thinking… then it pops up with one wing raised like a finger: Eureka.')
anim('Double take', 1.9, [
 (0, N), (.3, P(h=(0, -50), u=(0, -10))), (.7, P(h=(0, 0))), (.9, P(h=(0, -45), u=(0, -10))),
 (1.05, P(n=(25,), u=(-20,), h=(-15,), j=15, lift=.05, w=wing('small', k=.3)), 'snap'),
 (1.9, P(n=(26,), u=(-20,), h=(-16,), j=12, w=wing('small')))], peek=1.05,
 note='Looks, looks away, then snaps back and stares.')
anim('Exasperated', 3.0, [
 (0, N), (.6, P(h=(-40,), u=(-20,), n=(-10,), w=wing('shrug', k=.4, raise_=.3))),
 (1.3, P(h=(30,), n=(20,), u=(5,), w=wing('limp'))),
 (1.9, P(h=(30, 15), n=(20,), u=(5,), w=wing('limp'))), (2.3, P(h=(30, -15), n=(20,), u=(5,), w=wing('limp'))),
 (2.7, P(h=(30, 12), n=(20,), u=(5,), w=wing('limp'))), (3.0, P(h=(30,), n=(20,), u=(5,), w=wing('limp')))], peek=.6,
 note='Head thrown back at the sky, then it all flops and the head shakes slowly.')
anim('Facepalm', 2.6, [
 (0, N), (.5, P(n=(10, 55), u=(25, 35), h=(40, 35, 10), wl=wing('cover'), crouch=.08)),
 (1.5, P(n=(12, 58), u=(26, 36), h=(44, 38, 10), wl=wing('cover'), crouch=.1)),
 (1.8, P(n=(12, 52), u=(26, 32), h=(44, 30, 10), wl=wing('cover'), crouch=.1)),
 (2.1, P(n=(12, 58), u=(26, 36), h=(44, 40, 10), wl=wing('cover'), crouch=.1)),
 (2.6, P(n=(12, 56), u=(26, 36), h=(44, 38, 10), wl=wing('cover'), crouch=.1))], peek=1.5,
 note='The goose version: buries its face in its own wing and shakes its head.')
anim('Resigned', 3.4, [
 (0, N), (.8, P(b=(-6,), h=(-8,), lift=.04)),
 (1.8, P(b=(8,), n=(15,), h=(25,), w=wing('droop'), t=(-15,))),
 (2.4, P(b=(8,), n=(15,), h=(36,), w=wing('droop'), t=(-15,))),
 (2.7, P(b=(8,), n=(15,), h=(24,), w=wing('droop'), t=(-15,))),
 (3.4, P(b=(8,), n=(16,), h=(26,), w=wing('droop'), t=(-16,)))], peek=1.8, note='A long sigh and a small “fine” nod.')
dfy = lambda f=0: P(crouch=.15, n=(30,), u=(-22,), h=(-15,), w=wing('akimbo'), r=(4,), t=(20,), fwd=f)
anim('Defiant', 2.4, [(0, N), (.5, dfy()), (1.0, dfy(.12)), (1.3, dfy(.06)), (2.4, dfy(.08))], peek=1.0,
     note='Plants its feet, lowers its head and juts it forward: make me.')
anim('Sheepish', 2.8, [
 (0, N), (.5, P(h=(22, 15, -15), u=(10,), w=wing('small', raise_=.18), crouch=.06)),
 (1.0, P(h=(22, 15, -15), u=(10,), w=wing('small', raise_=.18), crouch=.06, legL=-15, footL=-15)),
 (1.4, P(h=(22, 15, -15), u=(10,), w=wing('small', raise_=.18), crouch=.06)),
 (1.9, P(h=(6, 15, -22), u=(10,), w=wing('small', raise_=.18), crouch=.06)),
 (2.8, P(h=(8, 15, -24), u=(10,), w=wing('small', raise_=.12), crouch=.06))], peek=1.9,
 note='Ducks its head, shrugs, scuffs a foot, peeks up with an apologetic tilt.')
anim('Flirtatious', 3.0, [
 (0, N), (.5, P(h=(5, 25, -20), u=(0, 6), t=(12,))), (.9, P(h=(5, 25, -20), u=(0, 6), wl=wing('half', k=.6, raise_=.3), t=(12,))),
 (1.15, P(h=(5, 25, -20), u=(0, 6), t=(12,))),
 (1.5, P(h=(5, 25, -20), t=(12, 20))), (1.7, P(h=(5, 25, -20), t=(12, -20))), (1.9, P(h=(5, 25, -20), t=(12, 20))),
 (2.4, P(r=(0, -40), n=(0, 25), u=(0, 15), h=(-5, 30, -10), t=(15, -10))),
 (3.0, P(r=(0, -40), n=(0, 25), u=(0, 15), h=(-5, 32, -12), t=(15,)))], peek=.9,
 note='Coy tilt, a flick of the wing, a tail waggle, and a look back over the shoulder.')
anim('Eye roll', 1.6, [
 (0, N), (.25, P(h=(-15, 25))), (.5, P(h=(-32, 0, -10), u=(-6,))), (.75, P(h=(-15, -25))), (1.0, P(h=(6, 0))),
 (1.6, P(h=(8, -8), b=(4,), w=wing('out')))], peek=.5, note='The whole head does the eye roll, because a goose has to.')
anim('Curious', 2.4, [
 (0, N), (.6, P(n=(25,), u=(-10,), h=(-10, 0, 25), fwd=.15)), (1.2, P(n=(25,), u=(-10,), h=(-10, 0, -25), fwd=.18)),
 (1.8, P(n=(27,), u=(-10,), h=(-8, 0, 32), fwd=.2)), (2.4, P(n=(27,), u=(-10,), h=(-8, 0, 30), fwd=.2))], peek=1.8,
 note='Leans in and tilts one way, then the other.')
anim('Awe', 3.6, [
 (0, N), (1.4, P(h=(-40,), u=(-25,), n=(-15,), j=15, w=wing('out'), lift=.03)),
 (2.8, P(h=(-42, 0, 4), u=(-26,), n=(-15,), j=18, w=wing('out', k=.25), lift=.03)),
 (3.6, P(h=(-42, 0, -4), u=(-26,), n=(-15,), j=18, w=wing('out', k=.25), lift=.03))], peek=2.8,
 note='Slowly looks up, bill falling open.')
anim('Offended', 2.6, [
 (0, N), (.12, P(n=(-22,), u=(-8,), h=(-6,), j=12, r=(-5,), wl=wing('chest')), 'snap'),
 (.8, P(n=(-18,), u=(-8,), h=(-22, -20), j=4, r=(-5,), wl=wing('chest'), t=(15,))),
 (1.5, P(r=(0, -55), n=(-15, 0), u=(-8,), h=(-25, -10), t=(15,))),
 (2.6, P(r=(0, -60), n=(-15, 0), u=(-8,), h=(-26, -12), t=(18,)))], peek=.8,
 note='Wing to its chest, aghast, then turns its back on you.')
vind = lambda a, wpt: P(h=(a, 0, -6), u=(-8,), b=(-6,), wr=wing('point') if wpt else None, t=(15,))
anim('Vindicated', 2.6, [
 (0, N), (.4, vind(-20, 0)), (.8, vind(2, 0)), (1.0, vind(-20, 1)), (1.4, vind(2, 1)), (1.8, vind(-20, 1)), (2.6, vind(-22, 1))], peek=1.4,
 note='Slow knowing nods, one wing pointing at you: told you so.')
anim('Overwhelmed', 3.2, [
 (0, N), (.3, P(h=(0, 40))), (.55, P(h=(0, -40))), (.8, P(h=(-20, 20))), (1.05, P(h=(-10, -30))),
 (1.6, P(crouch=.35, n=(-10,), u=(25,), h=(10,), w=wing('wrap'), t=(-15,))),
 (2.0, P(crouch=.35, n=(-10,), u=(25,), h=(10,), w=wing('wrap'), r=(0, 0, 2), t=(-15,))),
 (2.3, P(crouch=.35, n=(-10,), u=(25,), h=(10,), w=wing('wrap'), r=(0, 0, -2), t=(-15,))),
 (2.6, P(crouch=.35, n=(-10,), u=(25,), h=(10,), w=wing('wrap'), r=(0, 0, 2), t=(-15,))),
 (3.2, P(crouch=.36, n=(-10,), u=(26,), h=(12,), w=wing('wrap'), t=(-15,)))], peek=2.0,
 note='Too much at once: darting looks, then it shrinks into itself and trembles.')
ant = lambda u_: P(n=(20,), u=(-10,), h=(-15, 0, 0), fwd=.1, w=wing('small'), lift=.06 if u_ else 0, t=(15, 15 if u_ else -15))
anim('Anticipation', 1.0, [(0, ant(0)), (.25, ant(1)), (.5, ant(0)), (.75, ant(1)), (1.0, ant(0))], loop=True, peek=.25,
     note='Leaning in, bouncing on its toes, tail going. Loops.')
anim('Grateful', 2.8, [
 (0, N), (.7, P(r=(12,), n=(25,), h=(30,), wl=wing('chest'), wr=wing('chest'))),
 (1.6, P(r=(13,), n=(26,), h=(32,), wl=wing('chest'), wr=wing('chest'))),
 (2.4, P(h=(2, 0, -12), u=(0, 0, -4), w=wing('out'))), (2.8, P(h=(2, 0, -14), u=(0, 0, -4), w=wing('out')))], peek=1.2,
 note='Wings to its chest and a deep bow, then a warm tilt of the head.')
anim('Ashamed', 3.4, [
 (0, N), (1.2, P(r=(0, -60), h=(35, -20), n=(20,), w=wing('droop'), t=(-20,))),
 (2.2, P(r=(0, -62), h=(36, -22), n=(20,), w=wing('droop'), t=(-22,))),
 (2.6, P(r=(0, -62), h=(25, 30), n=(20, 20), w=wing('droop'), t=(-22,))),
 (3.0, P(r=(0, -62), h=(38, -24), n=(20,), w=wing('droop'), t=(-22,))), (3.4, P(r=(0, -62), h=(38, -24), n=(20,), w=wing('droop'), t=(-22,)))], peek=2.2,
 note='Turns its whole body away, head hung. One glance back, then away again.')
anim('Hopeful', 2.4, [
 (0, P(h=(12,), n=(6,))), (.8, P(h=(-15, 0, -12), u=(-8,), lift=.05, w=wing('small'), t=(15,))),
 (1.6, P(h=(-16, 0, -14), u=(-8,), n=(10,), fwd=.08, lift=.05, w=wing('small'), t=(15,))),
 (2.4, P(h=(-17, 0, -15), u=(-8,), n=(10,), fwd=.08, lift=.05, w=wing('small'), t=(16,)))], peek=1.6,
 note='Lifts its head, a little tilt, leans in: really?')
hop = P(h=(-15, 0, -12), u=(-8,), lift=.05, w=wing('small'), t=(15,))
anim('Disappointed', 3.4, [
 (0, hop), (.5, hop), (1.4, P(b=(6,), n=(15,), h=(25,), w=wing('droop'), lift=-.02, t=(-20,))),
 (2.0, P(b=(6,), n=(15,), h=(26, 12), w=wing('droop'), t=(-20,))), (2.4, P(b=(6,), n=(15,), h=(26, -12), w=wing('droop'), t=(-20,))),
 (2.8, P(b=(6,), n=(15,), h=(26, 8), w=wing('droop'), t=(-20,))), (3.4, P(b=(6,), n=(16,), h=(28,), w=wing('droop'), t=(-20,)))], peek=1.4,
 note='Hope, then the air goes out of it, then a small head shake.')
anim('Resentful', 4.2, [
 (0, N), (1.5, P(h=(15, 35), n=(15, 10), u=(0, 5), r=(0, 15), t=(0, 0))),
 (3.0, P(h=(16, 55), n=(16, 12), u=(0, 8), r=(0, 22))),
 (4.2, P(h=(17, 58), n=(16, 12), u=(0, 8), r=(0, 22)))], peek=3.0,
 note='A low, smouldering stare that slowly follows someone across the room.')
anim('Determined', 2.4, [
 (0, N), (.4, P(h=(22,))), (.8, P(h=(-10,), b=(-8,), u=(-6,), w=wing('akimbo'))),
 (1.3, P(h=(-8,), b=(-8,), n=(15,), u=(-10,), w=wing('akimbo'), legL=-25, shinL=15, fwd=.15, r=(3,), t=(15,))),
 (2.4, P(h=(-8,), b=(-8,), n=(16,), u=(-10,), w=wing('akimbo'), legL=-25, shinL=15, fwd=.15, r=(3,), t=(16,)))], peek=1.3,
 note='One firm nod, chest out, a step forward.')
fr = lambda z: P(j=8, h=(-4,), n=(-6,), r=(0, 0, z), w=wing('tuck'))
anim('Stage fright', 3.2, [
 (0, N), (.1, fr(0), 'snap'), (.5, fr(1.5)), (.7, fr(-1.5)), (.9, fr(1.5)), (1.1, fr(0)),
 (2.2, P(crouch=.35, u=(25,), n=(-10,), h=(10,), j=8, w=wing('wrap'), t=(-15,))),
 (3.2, P(crouch=.36, u=(26,), n=(-10,), h=(12,), j=5, w=wing('wrap'), t=(-16,)))], peek=1.1,
 note='Freezes, bill open, trembling, then slowly sinks out of sight.')
whi = lambda y, up: P(h=(-25, y), u=(-8,), w=wing('behind'), lift=.04 if up else 0, j=4 if up else 0, t=(10,))
anim('Innocent', 3.0, [(0, N), (.4, whi(25, 0)), (.8, whi(30, 1)), (1.2, whi(10, 0)), (1.6, whi(-25, 1)), (2.0, whi(-30, 0)),
                       (2.4, whi(-5, 1)), (3.0, whi(15, 0))], peek=1.6,
     note='Wings behind its back, bobbing on its toes, whistling at the ceiling: who, me?')
anim('Cold shoulder', 3.2, [
 (0, N), (.4, P(h=(-20,), u=(-8,))), (.9, P(r=(0, 100), h=(-20,), u=(-8,), t=(15, 15))),
 (1.2, P(r=(0, 100), h=(-20,), u=(-8,), t=(15, -15))), (2.0, P(r=(0, 100), n=(0, 30), u=(-4, 25), h=(-10, 45))),
 (2.6, P(r=(0, 100), h=(-22,), u=(-8,), t=(18,)), 'snap'), (3.2, P(r=(0, 100), h=(-22,), u=(-8,), t=(18,)))], peek=2.0,
 note='Chin up, turns its back on you, glances back to check you noticed, then pointedly away again.')
anim('Triumphant', 2.6, [
 (0, N), (.4, P(crouch=.3, h=(10,), w=wing('tuck'))),
 (.7, P(lift=.45, h=(-30,), u=(-10,), w=wing('flare', raise_=1.1), j=25), 'linear'),
 (1.1, P(lift=0, h=(-25,), u=(-10,), w=wing('flare'), j=20)),
 (1.6, P(b=(-10,), h=(-25,), u=(-10,), w=wing('flare', raise_=.8), j=6, t=(20,))),
 (2.6, P(b=(-10,), h=(-26,), u=(-10,), w=wing('flare', raise_=.8), t=(20,)))], peek=.7,
 note='Crouch, leap, wings up, a victory honk.')
anim('Existential', 5.0, [
 (0, N), (2.0, P(h=(10,), n=(10,), w=wing('out'), b=(3,))), (3.5, P(h=(10, 5), n=(10,), w=wing('out'), b=(3,))),
 (5.0, P(h=(12, 4), n=(11,), w=wing('out'), b=(4,)))], peek=3.5,
 note='Stares at nothing in particular for a very long time.')
anim('Bashful', 2.6, [
 (0, N), (.6, P(h=(18, -20, 18), u=(8, -6), w=wing('small'), r=(0, 0, 3))),
 (1.0, P(h=(18, -20, 18), u=(8, -6), w=wing('small'), r=(0, 0, 3), legR=-10, footR=-20)),
 (1.4, P(h=(18, -20, 18), u=(8, -6), w=wing('small'), r=(0, 0, 3), legR=-10, footR=10)),
 (1.8, P(h=(18, -20, 18), u=(8, -6), w=wing('small'), r=(0, 0, 3), legR=-10, footR=-20)),
 (2.6, P(h=(16, -10, 20), u=(8, -6), w=wing('small'), r=(0, 0, 3)))], peek=1.0,
 note='Looks down and away, sways, draws little circles with a foot.')
anim('Conflicted', 3.2, [
 (0, N), (.5, P(h=(0, 40), u=(0, 10), w=wing('shrug', raise_=.15))), (1.1, P(h=(0, 40), u=(0, 10), w=wing('shrug', raise_=.15))),
 (1.5, P(h=(0, -40), u=(0, -10), w=wing('shrug', raise_=.45))), (2.1, P(h=(0, -40), u=(0, -10), w=wing('shrug', raise_=.45))),
 (2.4, P(h=(5, 15), w=wing('out'))), (2.7, P(h=(5, -15), w=wing('out'))), (3.2, P(h=(8, 0, 10), w=wing('out')))], peek=1.1,
 note='Weighs one side, then the other, then shakes its head. Can’t decide.')
anim('Grudging', 3.2, [
 (0, P(n=(-10,), h=(5,))), (1.4, P(n=(-10,), h=(6, 0, -4))),
 (2.0, P(b=(6,), n=(8,), h=(18,), w=wing('droop'))), (2.3, P(b=(6,), n=(8,), h=(30,), w=wing('droop'))),
 (2.6, P(b=(6,), n=(8,), h=(14,), w=wing('droop'))), (3.2, P(b=(6,), n=(8,), h=(12, -28), w=wing('droop')))], peek=2.3,
 note='A long pause, a sigh, one tiny reluctant nod, then looks away.')
anim('Speechless', 2.8, [
 (0, N), (.15, P(j=25, n=(15,), h=(-10,), u=(-4,)), 'snap'), (1.4, P(j=24, n=(16,), h=(-10,), u=(-4,))),
 (1.6, P(j=4, n=(16,), h=(-10,), u=(-4,))), (1.8, P(j=20, n=(16,), h=(-8,), u=(-4,))), (2.05, P(j=3, n=(16,), h=(-8,), u=(-4,))),
 (2.8, P(j=6, n=(16,), h=(-5, 0, -15), u=(-4,)))], peek=1.4,
 note='Bill hangs open. Tries to say something. Nothing.')
anim('Sarcastic', 2.6, [
 (0, N), (.4, P(h=(-15, 0, 10), w=wing('shrug', k=.4, raise_=.3, twist=.5))), (.8, P(h=(-15, 0, 10), w=wing('limp'))),
 (1.3, P(h=(28,), u=(6,), w=wing('limp'))), (1.8, P(h=(-15,), w=wing('limp'))),
 (2.2, P(h=(-12, -32), u=(0, -8))), (2.6, P(h=(-12, -34), u=(0, -8)))], peek=1.3,
 note='“Oh, wonderful.” Jazz wings, a big slow nod, and a look away.')
thk = lambda x: P(h=(10 + x, 15, -12), u=(4, 0, -3), w=wing('small'), b=(2,))
anim('Contemplative', 3.2, [(0, N), (.6, thk(0)), (1.0, thk(8)), (1.4, thk(0)), (2.0, thk(0)), (2.4, thk(9)), (2.8, thk(0)), (3.2, thk(0))], peek=1.0,
     note='Head tilted, slow considered nods: hmm.')
anim('Sympathetic', 2.6, [
 (0, N), (.8, P(n=(15,), h=(10, 0, 15), u=(4, 0, 6), fwd=.08)),
 (1.5, P(n=(16,), h=(12, 0, 18), u=(4, 0, 6), fwd=.1, wr=wing('reach'))),
 (2.6, P(n=(16,), h=(12, 0, 20), u=(4, 0, 6), fwd=.1, wr=wing('reach', raise_=-.1)))], peek=1.5,
 note='Leans in with a soft tilt and reaches out a wing: oh, honey.')
ann = lambda y, jj: P(h=(4, y), j=jj, w=wing('tuck'), t=(12, y * 1.5))
anim('Annoyed', 1.6, [(0, N), (.2, ann(10, 8)), (.35, ann(-10, 0)), (.5, ann(10, 8)), (.65, ann(-10, 0)), (.8, ann(0, 0)),
                     (1.6, P(h=(4, -18), w=wing('tuck'), t=(14,)))], peek=.5,
     note='Quick irritated head shakes, bill clacking, tail flicking.')
fu = lambda z: P(n=(25,), u=(-15,), h=(-10,), j=0, w=wing('half', k=.32, raise_=.1, fan=.6), r=(0, 0, z), b=(6,), crouch=.12, t=(20,))
anim('Barely contained fury', 1.2, [(0, fu(1.5)), (.1, fu(-1.5)), (.2, fu(1.5)), (.3, fu(-1.5)), (.4, fu(1.5)), (.5, fu(-1.5)),
                                    (.6, fu(1.5)), (.7, fu(-1.5)), (.8, fu(1.5)), (.9, fu(-1.5)), (1.0, fu(1.5)), (1.1, fu(-1.5)), (1.2, fu(1.5))],
     loop=True, peek=.6, note='Neck low, wings half up, trembling all over. Not saying a word. Loops.')
anim('Pretends not to be startled', 2.2, [
 (0, N), (.1, P(lift=.28, w=wing('half', k=.65, raise_=.6), n=(-15,), j=18), 'snap'), (.35, P(lift=0, w=wing('small', k=.3), n=(-10,), j=6)),
 (.9, P(h=(-16,), u=(-6,), b=(-4,))), (1.4, P(h=(-16, -30), u=(-6, -6), b=(-4,))), (2.2, P(h=(-17, -32), u=(-6, -6), b=(-4,)))], peek=.1,
 note='Jumps out of its feathers, then smooths itself down and looks away like nothing happened.')
pl = lambda u_: P(crouch=.3, n=(25,), u=(-25,), h=(-25,), w=wing('plead'), lift=.03 if u_ else 0, fwd=.08)
anim('Pleading', 2.0, [(0, N), (.5, pl(0)), (.8, pl(1)), (1.1, pl(0)), (1.4, pl(1)), (1.7, pl(0)), (2.0, pl(0))], peek=.8,
     note='Sinks down, looks up at you, wings out: please.')
anim('Smug triumph', 2.4, [
 (0, N), (.6, P(h=(-20, 0, -10), u=(-10,), b=(-8,), w=wing('behind'), t=(18,))),
 (1.2, P(h=(-20, 0, 10), u=(-10,), b=(-8,), w=wing('behind'), t=(18, 15))),
 (1.8, P(h=(-20, 0, -8), u=(-10,), b=(-8,), w=wing('behind'), t=(18, -15))),
 (2.4, P(h=(-22, 0, -10), u=(-10,), b=(-8,), w=wing('behind'), t=(18,)))], peek=1.2,
 note='Wings behind its back, chin up, a slow self-satisfied head waggle.')
anim('Heartbroken', 3.6, [
 (0, P(h=(-10, 0, -10), u=(-4,))), (.4, P(h=(-10, 0, -10), u=(-4,), j=6)),
 (.9, P(n=(-6,), h=(5,), j=8, w=wing('chest'))),
 (2.0, P(crouch=.2, n=(20,), h=(38, 15), wl=wing('chest'), wr=wing('limp'), t=(-22,))),
 (3.6, P(crouch=.22, n=(22,), h=(40, 18), wl=wing('chest'), wr=wing('limp'), t=(-24,)))], peek=2.0,
 note='Hears it, a wing goes to its chest, and it folds slowly in on itself.')
anim('Smouldering', 2.6, [
 (0, N), (1.0, P(h=(12, 0, -10), u=(-6,), n=(6,), b=(-4,), w=wing('akimbo', k=.25), t=(12,))),
 (1.8, P(h=(14, 15, -12), u=(-6, 4), n=(6,), b=(-4,), w=wing('akimbo', k=.25), t=(12, 15))),
 (2.6, P(h=(15, 18, -14), u=(-6, 4), n=(6,), b=(-4,), w=wing('akimbo', k=.25), t=(12, -15)))], peek=1.8,
 note='Chin down, slow head turn, a long look. It thinks it’s being alluring.')
anim('Second-hand embarrassment', 2.6, [
 (0, N), (.4, P(n=(-12,), u=(10,), h=(5, 0, 0), j=0, crouch=.08)),
 (1.0, P(n=(-12, -30), u=(10, -20), h=(20, -30), crouch=.12, wr=wing('cover', k=.45))),
 (1.6, P(n=(-12, -30), u=(10, -20), h=(22, -10), crouch=.12, wr=wing('cover', k=.45))),
 (1.9, P(n=(-12, -32), u=(10, -22), h=(24, -36), crouch=.12, wr=wing('cover', k=.45)), 'snap'),
 (2.6, P(n=(-12, -32), u=(10, -22), h=(24, -36), crouch=.12, wr=wing('cover', k=.45)))], peek=1.0,
 note='Cringes, turns away behind a wing, peeks, can’t bear it, hides again.')

print('drafted', len(A))
DROP = {'Bashful','Smug triumph','Resentful','Annoyed','Contemplative','Hopeful','Indignant','Skeptical','Heartbroken','Ashamed','Stage fright','Resigned'}
A = [a for a in A if a['name'] not in DROP]
assert len(A) == 50, len(A)
names = [a['name'] for a in A]; assert len(set(names)) == 50
# bigger: the poses were too polite. Nods and tilts x1.35, turns x1.15 (the body now turns with the head), crouches, lifts and leans x1.5
AMP = {'Head': (1.35, 1.15, 1.35), 'NeckUpper': (1.35, 1.15, 1.35), 'Neck': (1.35, 1.15, 1.35), 'Body': (1.5, 1.3, 1.5), 'Root': (1.5, 1.0, 1.5), 'Tail': (1.4, 1.4, 1.4)}
AMPX = {'Grief': 0, 'Grateful': .2, 'Jealous': .3, 'Overwhelmed': .5, 'Pleading': .5}  # already big: less or no extra
for a in A:
    for k in a['keys']:
        p = k['p']
        for bn, v in p['b'].items():
            m = AMP.get(bn, (1.3, 1.3, 1.3) if bn.startswith(('Leg', 'Shin', 'Foot')) else (1, 1, 1))
            m = [1 + (x - 1) * AMPX.get(a['name'], 1) for x in m]
            v = [v[i] * m[i] for i in range(3)]
            if bn == 'Head': v[1] = max(-85, min(85, v[1]))
            p['b'][bn] = [round(x, 1) for x in v]
        p['lift'] = round(p['lift'] * (1.5 if p['lift'] > 0 else 1.3), 3); p['fwd'] = round(p['fwd'] * 1.5, 3)
out, rev = [], []
for a in A:
    aid = 'ga' + hashlib.md5(a['name'].encode()).hexdigest()[:7]
    d = {'id': aid, 'anim': True, 'name': a['name'], 'len': a['len'], 'loop': a['loop'], 'keys': a['keys'], 'note': a['note'], 'follow': 1}
    out.append(d)
    for lab, tt in (('', a['peek']),):
        rev.append({'label': a['name'], 'v': 'q', 'anim': d, 't': tt})
json.dump(out, open('anims.json', 'w'))
json.dump(rev, open('review.json', 'w'))
print(len(out), 'anims;', sum(len(a['keys']) for a in out), 'keys')
