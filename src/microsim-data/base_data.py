"""Shared helpers that turn Natural Earth GeoJSON into compact JS data."""
import os
import json
NE=os.environ.get('NE_DATA', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'ne')) + '/'
def js(o): return json.dumps(o,separators=(',',':'))
def r2(c): return [round(c[1],2),round(c[0],2)]   # GeoJSON [lng,lat] -> Leaflet [lat,lng]
def dedupe(pts):
    out=[]
    for p in pts:
        if not out or out[-1]!=p: out.append(p)
    return out
def neighbor_land():
    c=json.load(open(NE+'ne_110m_admin_0_countries.geojson'))
    out={}
    for f in c['features']:
        n=f['properties']['NAME']
        if n in ('Canada','Mexico','Cuba','Bahamas'):
            g=f['geometry']; polys=[g['coordinates']] if g['type']=='Polygon' else g['coordinates']
            # outer rings only (no country here has holes that matter at this scale)
            out[n]=[dedupe([r2(pt) for pt in p[0]]) for p in polys]
    return out
def great_lakes():
    lk=json.load(open(NE+'ne_110m_lakes.geojson'))
    lakes={}
    for name in ('Lake Superior','Lake Michigan','Lake Huron','Lake Erie','Lake Ontario'):
        f=[f for f in lk['features'] if f['properties']['name']==name][0]
        g=f['geometry']; assert g['type']=='Polygon'
        ring=dedupe([r2(c) for c in g['coordinates'][0]])
        lat=sum(p[0] for p in ring)/len(ring); lng=sum(p[1] for p in ring)/len(ring)
        lakes[name]={'label':[round(lat,2),round(lng,2)],'ring':ring}
    return lakes
def rivers(names, res='50m', bbox=(-130,20,-60,55)):
    r=json.load(open(NE+f'ne_{res}_rivers_lake_centerlines.geojson'))
    out={n:[] for n in names}
    for f in r['features']:
        n=f['properties'].get('name')
        if n in out:
            g=f['geometry']
            lines=[g['coordinates']] if g['type']=='LineString' else g['coordinates']
            for l in lines:
                xs=[c[0] for c in l]; ys=[c[1] for c in l]
                if min(xs)>bbox[0] and min(ys)>bbox[1] and max(xs)<bbox[2] and max(ys)<bbox[3]:
                    out[n].append(dedupe([r2(c) for c in l]))
    return out
HEADER_NE = ('// GENERATED FILE - do not edit by hand.\n'
             '// Source: Natural Earth (public domain) https://www.naturalearthdata.com/\n'
             '// Coordinates are [latitude, longitude], rounded to 2 decimal places (about 1 km).\n')
def write_obj(f, name, obj, comment=None):
    if comment: f.write(f'// {comment}\n')
    f.write(f'const {name} = {{\n')
    for k,v in obj.items():
        f.write(f'  "{k}": {js(v)},\n')
    f.write('};\n\n')
