import os
REPO=os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import os, json
from base_data import *
OUT=os.path.join(REPO, 'docs/sims/major-cities/major-cities-data.js')
# (display name, Natural Earth name, Natural Earth state)
WANT=[('New York','New York','New York'),('Los Angeles','Los Angeles','California'),('Chicago','Chicago','Illinois'),('Houston','Houston','Texas'),('Phoenix','Phoenix','Arizona'),('Philadelphia','Philadelphia','Pennsylvania'),('San Antonio','San Antonio','Texas'),('San Diego','San Diego','California'),('Dallas','Dallas','Texas'),('San Jose','San Jose','California'),('Austin','Austin','Texas'),('Jacksonville','Jacksonville','Florida'),('Fort Worth',None,'Texas'),('Columbus','Columbus','Ohio'),('Indianapolis','Indianapolis','Indiana'),('Charlotte','Charlotte','North Carolina'),('San Francisco','San Francisco','California'),('Seattle','Seattle','Washington'),('Denver','Denver','Colorado'),('Washington','Washington, D.C.','District of Columbia')]
pp=json.load(open(NE+'ne_10m_populated_places_simple.geojson'))
us=[f for f in pp['features'] if f['properties'].get('adm0_a3')=='USA']
pts={}
for disp,nm,st in WANT:
    if nm is None:
        m=[f for f in us if f['properties']['adm1name']==st and 'Worth' in f['properties']['name']]
    else:
        m=[f for f in us if f['properties']['adm1name']==st and ' '.join(f['properties']['name'].split())==nm]
    assert len(m)==1,(disp,[f['properties']['name'] for f in m])
    c=m[0]['geometry']['coordinates']; pts[disp]=[round(c[1],2),round(c[0],2)]
    print(disp, m[0]['properties']['name'], pts[disp])
with open(OUT,'w') as f:
    f.write('// Major US Cities MicroSim - geographic data\n'+HEADER_NE+'\n')
    write_obj(f,'CITY_POINTS',pts,'City locations: ne_10m_populated_places_simple.geojson')
    write_obj(f,'GREAT_LAKES',great_lakes(),'Great Lakes: ne_110m_lakes.geojson')
    write_obj(f,'NEIGHBOR_LAND',neighbor_land(),'Neighboring countries (background only): ne_110m_admin_0_countries.geojson')
print(os.path.getsize(OUT))
