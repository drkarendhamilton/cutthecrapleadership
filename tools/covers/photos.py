"""Downloads and crops the Pexels cover photos. key: (pexels id, x focus, y focus, zoom)"""
import subprocess,os
from PIL import Image,ImageEnhance
P={'crap-leadership-self-assessment':(9218633,.5,.55,1),'leadership-accountability-checklist':(7433920,.5,.3,1),
'difficult-conversation-field-guide':(8549944,.5,.45,1),'digital-companion-workbook':(7718714,.5,.5,1),
'executive-leadership-toolkit':(8463183,.5,.3,1),'introductory-leadership-course':(1181519,.5,.35,1),
'say-the-real-thing-course':(7993901,.5,.6,1),'coach-down-learn-up-course':(8439682,.5,.35,1),
'fair-by-design-course':(3184649,.5,.4,1),'stop-carrying-course':(8297475,.5,.45,1),
'art-of-leading-with-clarity':(5990271,.58,.38,1.22),'30-day-leadership-challenge':(6690924,.5,.6,1),
'90-day-transformation-program':(7698835,.5,.35,1)}
W,H=1836,1002
for k,(i,fx,fy,z) in P.items():
    r=f'raw/{i}.jpg'
    if not os.path.exists(r): subprocess.run(['curl','-sf','-o',r,f'https://images.pexels.com/photos/{i}/pexels-photo-{i}.jpeg?auto=compress&cs=tinysrgb&w=2600'],check=True)
    im=Image.open(r).convert('RGB');w,h=im.size;s=min(w/W,h/H)/z;cw,ch=W*s,H*s
    x=max(0,min(w-cw,w*fx-cw/2));y=max(0,min(h-ch,h*fy-ch/2))
    im=im.resize((W,H),Image.LANCZOS,box=(x,y,x+cw,y+ch))
    im=ImageEnhance.Color(im).enhance(.9);im=Image.blend(im,Image.new('RGB',im.size,(251,240,232)),.07)
    im.save(f'photos/{k}.jpg',quality=90);print(k,(w,h),round(1/s,2))
