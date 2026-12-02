import os
import json, collections, math
NE=os.environ.get('NE_DATA', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'ne')) + '/'
def load_states(res='110m'):
    return json.load(open(NE+f'ne_{res}_admin_1_states_provinces.geojson'))
def rings(f):
    g=f['geometry']
    polys = [g['coordinates']] if g['type']=='Polygon' else g['coordinates']
    for p in polys:
        for r in p:
            yield r
def key(pt): return (round(pt[0],4),round(pt[1],4))
def shared_chains(s):
    """return dict pair -> list of polylines (each list of (lng,lat))"""
    edge=collections.defaultdict(set)
    for f in s['features']:
        if f['properties'].get('iso_a2','US')!='US': continue
        n=f['properties']['name']
        for r in rings(f):
            for a,b in zip(r,r[1:]):
                k=tuple(sorted([key(a),key(b)]))
                edge[k].add(n)
    pairs=collections.defaultdict(list)
    for k,v in edge.items():
        if len(v)==2:
            pairs[tuple(sorted(v))].append(k)
    out={}
    for p,edges in pairs.items():
        out[p]=chain(edges)
    return out
def chain(edges):
    adj=collections.defaultdict(list)
    for a,b in edges:
        adj[a].append(b); adj[b].append(a)
    used=set(); lines=[]
    def ek(a,b): return tuple(sorted([a,b]))
    # start from endpoints (degree 1) first
    starts=[n for n in adj if len(adj[n])==1]+[n for n in adj]
    for st in starts:
        for nb in adj[st]:
            if ek(st,nb) in used: continue
            line=[st,nb]; used.add(ek(st,nb))
            cur=nb
            while True:
                nxt=[x for x in adj[cur] if ek(cur,x) not in used]
                if not nxt: break
                used.add(ek(cur,nxt[0])); line.append(nxt[0]); cur=nxt[0]
            lines.append(line)
    return lines
def km(a,b):
    lat=math.radians((a[1]+b[1])/2)
    dx=(a[0]-b[0])*111.32*math.cos(lat); dy=(a[1]-b[1])*110.57
    return math.hypot(dx,dy)
