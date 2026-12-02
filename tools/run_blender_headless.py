# Run the character builder with the pip "bpy" module instead of a Blender install:
#   pip install bpy   (Blender 5.x needs Python 3.13)
#   python3.13 tools/run_blender_headless.py --out /path/to/folder [--only gary]
import sys, runpy
sys.argv=['blender','--']+sys.argv[1:]
runpy.run_path('__import__('os').path.join(__import__('os').path.dirname(__import__('os').path.abspath(__file__)),'..','blender','honk_characters.py')', run_name='__main__')
