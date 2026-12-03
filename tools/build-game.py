#!/usr/bin/env python3
"""Join game/src/*.js (in file-name order) into game/game.js, the file the page loads.

The game is one strict-mode IIFE: 00-core.js opens it and 30-health.js closes it, and every file
shares that one scope. So the pieces are concatenated as-is; they are not modules and must not
import/export. Edit the files in game/src/, never game/game.js directly.

Usage (from the repo root):
  python3 tools/build-game.py           write game/game.js
  python3 tools/build-game.py --check   exit 1 if game/game.js is out of date with game/src/
dev/build-dev.py runs this first, so the tests always see the current sources."""
import os,sys,glob
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
def joined():
    files=sorted(glob.glob(os.path.join(ROOT,'game','src','*.js')))
    if not files:sys.exit('no game/src/*.js files')
    return ''.join(open(f).read() for f in files),len(files)
def main():
    s,n=joined();out=os.path.join(ROOT,'game','game.js')
    cur=open(out).read() if os.path.exists(out) else None
    if '--check' in sys.argv:
        if cur!=s:print('game/game.js is out of date: run python3 tools/build-game.py');sys.exit(1)
        print('game/game.js is up to date');return
    if cur!=s:open(out,'w').write(s)
    print(f'game.js built from {n} files ({len(s)//1024} KB)')
if __name__=='__main__':main()
