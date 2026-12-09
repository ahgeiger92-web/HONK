#!/usr/bin/env python3
"""Join game/src into game/game.js, then build a test copy of the game with an internal hook (window.__honk) and local vendor scripts.
Usage (from the repo root):  python3 dev/build-dev.py
Produces dev/index.html + dev/game.dev.js. Tests in tests/*.mjs open dev/index.html."""
import os,re,shutil
R=os.path.dirname(os.path.abspath(__file__));ROOT=os.path.dirname(R)
import subprocess,sys
subprocess.run([sys.executable,os.path.join(ROOT,'tools','extract-script.py')],check=True)
subprocess.run([sys.executable,os.path.join(ROOT,'tools','build-game.py')],check=True)  # game/src/*.js -> game/game.js
s=open(os.path.join(ROOT,'game','game.js')).read();h=open(os.path.join(R,'hook.js')).read()
i=s.rstrip().rfind('})();')
open(os.path.join(R,'game.dev.js'),'w').write(s[:i]+h+'\n'+s[i:])
html=open(os.path.join(ROOT,'game','index.html')).read()
html=re.sub(r'<script src="https://[^"]*/three.min.js"></script>','<script src="vendor/three.min.js"></script>',html)
html=re.sub(r'<script src="https://[^"]*/GLTFLoader.js"></script>','<script src="vendor/GLTFLoader.js"></script>',html)
html=html.replace('<script src="goose-model.js"></script>','<script src="../game/goose-model.js"></script>').replace('<script src="cutscenes.js"></script>','<script src="../game/cutscenes.js"></script>').replace('<script src="quest-text.js"></script>','<script src="../game/quest-text.js"></script>').replace('<script src="relationships.js"></script>','<script src="../game/relationships.js"></script>').replace('<script src="models.js"></script>','<script src="../game/models.js"></script>').replace('<script src="humans-model.js"></script>','<script src="../game/humans-model.js"></script>').replace('<script src="script-lines.js"></script>','<script src="../game/script-lines.js"></script>').replace('<script src="game.js"></script>','<script>window.RAPIER_URL=new URL("vendor/rapier.mjs",location.href).href;</script><script src="game.dev.js"></script>')
open(os.path.join(R,'index.html'),'w').write(html)
for d in ['sounds','music']:
    dst=os.path.join(R,d)
    if not os.path.exists(dst):shutil.copytree(os.path.join(ROOT,'game',d),dst)
print('dev build ok')
