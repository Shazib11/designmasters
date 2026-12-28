"""Cut-out drawings (PNG) -> light pictures for the site.  python3 tools/toons.py <folder>"""
import sys,glob,os
from PIL import Image
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/public/img/toon/';os.makedirs(R,exist_ok=True)
for f in glob.glob(sys.argv[1]+'/*.png'):Image.open(f).save(R+os.path.basename(f)[:-4]+'.webp',quality=82,alpha_quality=85,method=6)
