import os
REPO=os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import os, json
from base_data import *
OUT=os.path.join(REPO, 'docs/sims/remaining-states/remaining-states-data.js')
CAPS={'Alabama':'Montgomery','Alaska':'Juneau','Arizona':'Phoenix','Arkansas':'Little Rock','California':'Sacramento','Colorado':'Denver','Connecticut':'Hartford','Delaware':'Dover','Florida':'Tallahassee','Georgia':'Atlanta','Hawaii':'Honolulu','Idaho':'Boise','Illinois':'Springfield','Indiana':'Indianapolis','Iowa':'Des Moines','Kansas':'Topeka','Kentucky':'Frankfort','Louisiana':'Baton Rouge','Maine':'Augusta','Maryland':'Annapolis','Massachusetts':'Boston','Michigan':'Lansing','Minnesota':'St. Paul','Mississippi':'Jackson','Missouri':'Jefferson City','Montana':'Helena','Nebraska':'Lincoln','Nevada':'Carson City','New Hampshire':'Concord','New Jersey':'Trenton','New Mexico':'Santa Fe','New York':'Albany','North Carolina':'Raleigh','North Dakota':'Bismarck','Ohio':'Columbus','Oklahoma':'Oklahoma City','Oregon':'Salem','Pennsylvania':'Harrisburg','Rhode Island':'Providence','South Carolina':'Columbia','South Dakota':'Pierre','Tennessee':'Nashville','Texas':'Austin','Utah':'Salt Lake City','Vermont':'Montpelier','Virginia':'Richmond','Washington':'Olympia','West Virginia':'Charleston','Wisconsin':'Madison','Wyoming':'Cheyenne'}
assert len(CAPS)==50
pp=json.load(open(NE+'ne_10m_populated_places_simple.geojson'))
us=[f for f in pp['features'] if f['properties'].get('adm0_a3')=='USA']
ref={s['name']:s for s in json.load(open(os.path.join(REPO, 'docs/sims/capitals/data.json')))['states']}
caps={}
for st,cap in CAPS.items():
    m=[f for f in us if f['properties']['adm1name']==st and ' '.join(f['properties']['name'].replace('Saint','St.').split())==cap]
    assert len(m)==1,(st,cap,[f['properties']['name'] for f in us if f['properties']['adm1name']==st][:8])
    c=m[0]['geometry']['coordinates']
    caps[st]={'capital':cap,'at':[round(c[1],2),round(c[0],2)]}
    r=ref[st]; assert r['capital'].replace('Saint','St.')==cap,(st,r['capital'])
    assert abs(r['lat']-c[1])<0.1 and abs(r['lng']-c[0])<0.1,(st,r,c)
with open(OUT,'w') as f:
    f.write('// US States Completion Map MicroSim - geographic data\n'+HEADER_NE+'\n')
    write_obj(f,'CAPITALS',caps,'State capitals: ne_10m_populated_places_simple.geojson')
    write_obj(f,'GREAT_LAKES',great_lakes(),'Great Lakes: ne_110m_lakes.geojson')
    write_obj(f,'NEIGHBOR_LAND',neighbor_land(),'Neighboring countries (background only): ne_110m_admin_0_countries.geojson')
print(len(caps), os.path.getsize(OUT)); print(caps['Minnesota'], caps['Alaska'], caps['Hawaii'])
