import math
from pathlib import Path
from math import sin,cos,pi,sqrt
def add(a,b): return tuple(x+y for x,y in zip(a,b))
def sub(a,b): return tuple(x-y for x,y in zip(a,b))
def mul(a,k): return tuple(x*k for x in a)
def dot(a,b): return sum(x*y for x,y in zip(a,b))
def cross(a,b): return (a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0])
def unit(a): return mul(a,1/sqrt(dot(a,a)))
def center(t):
    return ((1.5+.52*cos(3*t))*cos(2*t),(1.5+.52*cos(3*t))*sin(2*t),.65*sin(3*t))
def rotate(p):
    x,y,z=p
    a=.62; y,z=y*cos(a)-z*sin(a),y*sin(a)+z*cos(a)
    a=-.28; x,z=x*cos(a)+z*sin(a),-x*sin(a)+z*cos(a)
    a=-.18; x,y=x*cos(a)-y*sin(a),x*sin(a)+y*cos(a)
    return x,y,z
def point(t,v):
    c=center(t); tangent=unit(sub(center(t+.001),center(t-.001)))
    n=unit(cross(tangent,(0,0,1))); b=unit(cross(tangent,n))
    return rotate(add(c,add(mul(n,.37*cos(v)),mul(b,.37*sin(v)))))
N=240; M=28
faces=[]
for i in range(N):
    for j in range(M):
        t=2*pi*i/N; v=2*pi*j/M
        pts=[point(t,v),point(t+2*pi/N,v),point(t+2*pi/N,v+2*pi/M),point(t,v+2*pi/M)]
        normal=unit(cross(sub(pts[3],pts[0]),sub(pts[1],pts[0])))
        mid=tuple(sum(p[k] for p in pts)/4 for k in range(3))
        if dot(normal,(0,0,1)) < 0: continue
        light=unit((-.65,.8,1.1))
        d=max(0,dot(normal,light))
        spec=max(0,dot(normal,unit((-.35,.55,1.7))))**24
        rim=(1-max(0,normal[2]))**2
        base=(83+125*d+44*spec+25*rim,53+119*d+48*spec+21*rim,186+60*d+25*spec)
        rgb=tuple(min(255,int(c)) for c in base)
        color='#%02x%02x%02x'%rgb
        coords=' '.join(f'{300+p[0]*102:.2f},{264-p[1]*102:.2f}' for p in pts)
        faces.append((mid[2],f'<polygon points="{coords}" fill="{color}" stroke="{color}" stroke-width=".65" stroke-linejoin="round"/>'))
faces.sort(key=lambda x:x[0])
svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 530"><defs><filter id="s"><feGaussianBlur stdDeviation="17"/></filter></defs><ellipse cx="300" cy="463" rx="176" ry="19" fill="#514294" opacity=".25" filter="url(#s)"/>'+''.join(f[1] for f in faces)+'</svg>'
Path('art.svg').write_text(svg)
