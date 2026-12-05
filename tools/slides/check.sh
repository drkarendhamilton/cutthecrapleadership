#!/bin/bash
# usage: check.sh spec outdir  -> builds, validates, renders contact sheets
set -e
cd /home/claude/slides
rm -rf "$2"; node build2.js "$1" transcripts_all.json "$2" > /dev/null
S=/root/.claude/skills/synced/042f68b5-674f-4490-91d0-899e4fed8388_c8118fe0-2f64-4793-bbdb-a4967ef99e4c/pptx
cd "$2"; mkdir -p img
for f in *.pptx; do python3 $S/scripts/office/validate.py "$f" | grep -v PASSED || true; python3 $S/scripts/office/soffice.py --headless --convert-to pdf "$f" >/dev/null 2>&1; done
i=0; for f in *.pdf; do i=$((i+1)); pdftoppm -jpeg -r 45 "$f" "img/v$(printf %02d $i)"; done
cd img && python3 - <<'PY'
from PIL import Image
import glob
fs=sorted(glob.glob('v*-*.jpg')); ims=[Image.open(f) for f in fs]; w,h=ims[0].size; cols=4
for part in range(0,len(ims),16):
    chunk=ims[part:part+16]; rows=(len(chunk)+cols-1)//cols
    sh=Image.new('RGB',(w*cols+8*(cols-1),h*rows+8*(rows-1)),'white')
    for i,im in enumerate(chunk): sh.paste(im,((i%cols)*(w+8),(i//cols)*(h+8)))
    sh.save(f'sheet{part//16+1}.jpg',quality=80); print(f'{len(chunk)} slides -> sheet{part//16+1}.jpg')
PY
