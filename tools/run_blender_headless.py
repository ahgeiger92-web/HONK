# Run the character builder with the pip "bpy" module instead of a Blender install:
#   pip install bpy   (Blender 5.x needs Python 3.13)
#   python3.13 tools/run_blender_headless.py --out /path/to/folder [--only gary] [--smooth]
import os, runpy, sys

sys.argv = ['blender', '--'] + sys.argv[1:]
script = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'blender', 'honk_characters.py')
runpy.run_path(script, run_name='__main__')
