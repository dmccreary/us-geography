// Major US Cities MicroSim - Leaflet
// CANVAS_HEIGHT: 674
// Students locate the 20 largest US cities, read what makes each one unique,
// and compare two cities side by side. Circles are sized by population.
//
// Populations: 2020 United States Census (April 1, 2020 count).
// State shapes: Natural Earth 110m GeoJSON (loaded at run time).
// City locations, Great Lakes, and neighboring countries: major-cities-data.js
// (generated from Natural Earth).
//
// No tile basemap is used. The whole map is drawn from Natural Earth vector
// data, so the MicroSim does not depend on a tile provider or an API key.

// =============================================================================
// MAP VIEW CONFIGURATION
// =============================================================================
// The starting view is a box: [[south, west], [north, east]] in degrees.
// The map zooms so the whole box fits, whatever the width of the page.
//   - Make the box bigger to zoom OUT (wider view).
//   - Make the box smaller to zoom IN (closer view).
//   - Move west/east numbers to shift the view left or right.
//   - Move south/north numbers to shift the view down or up.
// =============================================================================
const START_VIEW = [[25.0, -125.0], [49.5, -70.5]];
const MIN_ZOOM = 2.5;
const MAX_ZOOM = 8;

// Circle size: radius in pixels for the smallest possible and the largest city
const MIN_RADIUS = 5;
const MAX_RADIUS = 20;

// Rank numbers of cities closer together than CROWD_DISTANCE pixels are pushed
// LABEL_PUSH pixels apart so they do not print on top of each other.
// (Only the numbers move. The circles always stay on the true city location.)
const CROWD_DISTANCE = 18;
const LABEL_PUSH = 10;

// GeoJSON source - Natural Earth 110m US state boundaries
const STATES_GEOJSON_URL = 'https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_110m_admin_1_states_provinces.geojson';

// =============================================================================
// DATA
// =============================================================================
const REGIONS = {
    Northeast: 'cornflowerblue',
    Southeast: 'mediumseagreen',
    Midwest: 'orange',
    Southwest: 'tomato',
    West: 'mediumpurple'
};

// The 20 most populous US cities, ranked by the 2020 Census count.
const CITIES = [
    { name: 'New York', state: 'New York', region: 'Northeast', pop: 8804190,
      landmark: 'Statue of Liberty', known: 'Broadway, Central Park, and Wall Street',
      fact: 'It has five boroughs: Manhattan, Brooklyn, Queens, the Bronx, and Staten Island.' },
    { name: 'Los Angeles', state: 'California', region: 'West', pop: 3898747,
      landmark: 'Hollywood Sign', known: 'Movies, beaches, and sunny weather',
      fact: 'It is the center of the movie and TV business.' },
    { name: 'Chicago', state: 'Illinois', region: 'Midwest', pop: 2746388,
      landmark: 'Willis Tower', known: 'Skyscrapers and deep-dish pizza',
      fact: 'The world\'s first skyscraper was built here in 1885.' },
    { name: 'Houston', state: 'Texas', region: 'Southwest', pop: 2304580,
      landmark: 'Johnson Space Center (NASA)', known: 'Space flight, oil, and energy',
      fact: 'It is the largest city in Texas.' },
    { name: 'Phoenix', state: 'Arizona', region: 'Southwest', pop: 1608139,
      landmark: 'Camelback Mountain', known: 'Desert heat and sunshine',
      fact: 'It is the capital of Arizona, and summer days are often hotter than 100°F.' },
    { name: 'Philadelphia', state: 'Pennsylvania', region: 'Northeast', pop: 1603797,
      landmark: 'Liberty Bell', known: 'American history and cheesesteaks',
      fact: 'The Declaration of Independence was signed here in 1776.' },
    { name: 'San Antonio', state: 'Texas', region: 'Southwest', pop: 1434625,
      landmark: 'The Alamo', known: 'The River Walk and Spanish missions',
      fact: 'The River Walk winds through downtown along the San Antonio River.' },
    { name: 'San Diego', state: 'California', region: 'West', pop: 1386932,
      landmark: 'Balboa Park and the San Diego Zoo', known: 'Beaches, Navy ships, and mild weather',
      fact: 'It sits right next to the border with Mexico.' },
    { name: 'Dallas', state: 'Texas', region: 'Southwest', pop: 1304379,
      landmark: 'Reunion Tower', known: 'Business, banking, and a huge airport',
      fact: 'Dallas and Fort Worth together form one huge metro area.' },
    { name: 'San Jose', state: 'California', region: 'West', pop: 1013240,
      landmark: 'The Tech Interactive museum', known: 'Computer and technology companies',
      fact: 'It is the largest city in Silicon Valley.' },
    { name: 'Austin', state: 'Texas', region: 'Southwest', pop: 961855,
      landmark: 'Texas State Capitol', known: 'Live music and state government',
      fact: 'It is the capital of Texas.' },
    { name: 'Jacksonville', state: 'Florida', region: 'Southeast', pop: 949611,
      landmark: 'St. Johns River bridges', known: 'A busy seaport and Atlantic beaches',
      fact: 'It covers more land than any other city in the lower 48 states.' },
    { name: 'Fort Worth', state: 'Texas', region: 'Southwest', pop: 918915,
      landmark: 'Fort Worth Stockyards', known: 'Cowboys, rodeos, and cattle history',
      fact: 'It began as an army fort and became a famous cattle town.' },
    { name: 'Columbus', state: 'Ohio', region: 'Midwest', pop: 905748,
      landmark: 'Ohio Statehouse', known: 'State government and a big university',
      fact: 'It is the capital of Ohio.' },
    { name: 'Indianapolis', state: 'Indiana', region: 'Midwest', pop: 887642,
      landmark: 'Indianapolis Motor Speedway', known: 'The Indianapolis 500 car race',
      fact: 'It is the capital of Indiana.' },
    { name: 'Charlotte', state: 'North Carolina', region: 'Southeast', pop: 874579,
      landmark: 'NASCAR Hall of Fame', known: 'Banking and auto racing',
      fact: 'It is the largest city in North Carolina.' },
    { name: 'San Francisco', state: 'California', region: 'West', pop: 873965,
      landmark: 'Golden Gate Bridge', known: 'Cable cars, steep hills, and fog',
      fact: 'It is built on steep hills at the tip of a peninsula.' },
    { name: 'Seattle', state: 'Washington', region: 'West', pop: 737015,
      landmark: 'Space Needle', known: 'Technology, coffee, and rainy days',
      fact: 'It sits on Puget Sound, with Mount Rainier in view on clear days.' },
    { name: 'Denver', state: 'Colorado', region: 'West', pop: 715522,
      landmark: 'Colorado State Capitol', known: 'The Mile High City near the Rockies',
      fact: 'It is the capital of Colorado and sits one mile above sea level.' },
    { name: 'Washington', state: 'District of Columbia', region: 'Northeast', pop: 689545,
      landmark: 'The White House', known: 'Monuments, museums, and government',
      fact: 'It is the capital of the United States and is not part of any state.' }
];
const LARGEST_POP = CITIES[0].pop;

// =============================================================================
// STATE OF THE MICROSIM
// =============================================================================
let map;
let compareMode = false;
const selected = [-1, -1];         // city indexes: slot A (also the single city), slot B
let nextSlot = 0;
const circles = [];                // circle marker for each city
const rankLabels = [];             // rank-number marker for each city
const SLOT_COLORS = ['navy', 'darkmagenta'];

// =============================================================================
// INITIALIZATION
// =============================================================================
async function init() {
    // Fill in the panels first so the map area has its final size
    buildRankList();
    updateLegend();
    updateInfo();

    map = L.map('map', {
        zoomControl: false,
        minZoom: MIN_ZOOM,
        maxZoom: MAX_ZOOM,
        zoomSnap: 0.25,
        zoomDelta: 0.5,
        scrollWheelZoom: false     // do not hijack page scrolling inside the iframe
    });
    map.fitBounds(START_VIEW);

    // Zoom buttons go in the top right, over Canada, where there are no cities
    L.control.zoom({ position: 'topright' }).addTo(map);
    L.control.scale({ position: 'bottomleft', imperial: true, metric: true }).addTo(map);
    map.attributionControl.addAttribution('Map data: <a href="https://www.naturalearthdata.com/">Natural Earth</a> | Population: 2020 US Census');

    // Panes control the drawing order: neighbor countries, states, lakes, cities
    map.createPane('land').style.zIndex = 350;
    map.createPane('states').style.zIndex = 360;
    map.createPane('lakes').style.zIndex = 370;
    ['land', 'states', 'lakes'].forEach(p => { map.getPane(p).style.pointerEvents = 'none'; });

    // Keep the map correct if its box changes size (window resize, wrapped legend)
    new ResizeObserver(() => map.invalidateSize()).observe(document.getElementById('map'));

    document.getElementById('compareBtn').addEventListener('click', toggleCompare);
    document.getElementById('resetBtn').addEventListener('click', resetAll);

    addNeighborLand();
    addGreatLakes();
    addCities();
    placeRankLabels();
    map.on('zoomend', placeRankLabels);
    await loadStateBoundaries();
}

// State shapes are a plain background for the city circles
async function loadStateBoundaries() {
    try {
        const response = await fetch(STATES_GEOJSON_URL);
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        const geoData = await response.json();
        L.geoJSON(geoData, {
            pane: 'states',
            interactive: false,
            style: { fillColor: 'white', fillOpacity: 1, color: 'silver', weight: 1 }
        }).addTo(map);
    } catch (error) {
        console.error('Error loading state boundaries:', error);
        const msg = document.createElement('div');
        msg.className = 'load-message';
        msg.textContent = 'Could not load the state shapes. Please check your internet connection.';
        document.getElementById('map').appendChild(msg);
    }
}

function addNeighborLand() {
    Object.keys(NEIGHBOR_LAND).forEach(country => {
        L.polygon(NEIGHBOR_LAND[country], {
            pane: 'land',
            interactive: false,
            fillColor: 'gainsboro',
            fillOpacity: 1,
            color: 'silver',
            weight: 1
        }).addTo(map);
    });
}

function addGreatLakes() {
    Object.keys(GREAT_LAKES).forEach(name => {
        L.polygon(GREAT_LAKES[name].ring, {
            pane: 'lakes',
            interactive: false,
            fillColor: 'lightcyan',
            fillOpacity: 1,
            color: 'lightsteelblue',
            weight: 1
        }).addTo(map);
    });
}

// =============================================================================
// CITIES
// =============================================================================
// The AREA of a circle grows with population, so the radius uses a square root.
function radiusFor(pop) {
    return MIN_RADIUS + (MAX_RADIUS - MIN_RADIUS) * Math.sqrt(pop / LARGEST_POP);
}

function addCities() {
    // CITIES is ordered from largest to smallest, so small circles are drawn
    // last and stay on top where two cities are close together.
    CITIES.forEach((city, i) => {
        const at = CITY_POINTS[city.name];
        const circle = L.circleMarker(at, Object.assign({ radius: radiusFor(city.pop) }, circleStyle(i))).addTo(map);
        circle.bindTooltip(`<b>${i + 1}. ${city.name}</b><br>${city.pop.toLocaleString('en-US')} people`,
            { direction: 'top', offset: [0, -4] });
        circle.on('click', () => selectCity(i));
        circles[i] = circle;

        // Rank number printed in the middle of the circle
        rankLabels[i] = L.marker(at, { interactive: false, icon: rankIcon(i, 0, 0) }).addTo(map);
    });
}

function rankIcon(i, dx, dy) {
    return L.divIcon({
        className: 'rank-label',
        html: `<div>${i + 1}</div>`,
        iconSize: [16, 16],
        iconAnchor: [8 - dx, 8 - dy]
    });
}

// Where cities crowd together (Dallas and Fort Worth, San Francisco and San
// Jose), slide each rank number away from its neighbors so both can be read.
function placeRankLabels() {
    const points = CITIES.map(city => map.latLngToLayerPoint(CITY_POINTS[city.name]));
    CITIES.forEach((city, i) => {
        let dx = 0;
        let dy = 0;
        CITIES.forEach((other, j) => {
            if (i === j) return;
            const vx = points[i].x - points[j].x;
            const vy = points[i].y - points[j].y;
            const dist = Math.hypot(vx, vy);
            if (dist >= CROWD_DISTANCE) return;
            // Two cities on the same pixel: split them left and right
            const ux = dist > 0.5 ? vx / dist : (i < j ? 1 : -1);
            const uy = dist > 0.5 ? vy / dist : 0;
            dx += ux * LABEL_PUSH;
            dy += uy * LABEL_PUSH;
        });
        rankLabels[i].setIcon(rankIcon(i, Math.round(dx), Math.round(dy)));
    });
}

function circleStyle(i) {
    const slot = selected.indexOf(i);
    const isSelected = slot >= 0 && (compareMode || slot === 0);
    const outline = !isSelected ? 'dimgray' : (compareMode ? SLOT_COLORS[slot] : 'black');
    return {
        fillColor: REGIONS[CITIES[i].region],
        fillOpacity: 0.85,
        color: outline,
        weight: isSelected ? 4 : 1
    };
}

function selectCity(i) {
    if (compareMode) {
        if (selected.includes(i)) return;       // already in a card
        selected[nextSlot] = i;
        nextSlot = (nextSlot + 1) % 2;
    } else {
        selected[0] = i;
        selected[1] = -1;
    }
    refresh();
}

function refresh() {
    circles.forEach((circle, i) => circle.setStyle(circleStyle(i)));
    document.querySelectorAll('.rank-row').forEach((row, i) => {
        const slot = selected.indexOf(i);
        row.classList.toggle('selected', slot >= 0 && (compareMode || slot === 0));
    });
    updateInfo();
}

// =============================================================================
// RANKED LIST (also works as a bar chart of population)
// =============================================================================
function buildRankList() {
    const list = document.getElementById('rankList');
    CITIES.forEach((city, i) => {
        const row = document.createElement('button');
        row.className = 'rank-row';
        row.title = `${city.name}: ${city.pop.toLocaleString('en-US')} people`;
        const width = (city.pop / LARGEST_POP) * 100;
        row.innerHTML = `
            <span class="rank-num">${i + 1}</span>
            <span class="rank-name">${city.name}</span>
            <span class="rank-bar-track"><span class="rank-bar" style="display:block;width:${width}%;background:${REGIONS[city.region]}"></span></span>
        `;
        row.addEventListener('click', () => selectCity(i));
        list.appendChild(row);
    });
}

// =============================================================================
// CITY FACTS AND COMPARISON
// =============================================================================
function aboutPeople(pop) {
    if (pop >= 1000000) return `about ${(pop / 1000000).toFixed(1)} million`;
    return `about ${Math.round(pop / 1000).toLocaleString('en-US')},000`;
}

function placeName(city) {
    return city.state === 'District of Columbia' ? 'Washington, DC' : `${city.name}, ${city.state}`;
}

function cardHtml(i, cssClass, emptyText) {
    if (i < 0) return `<div class="city-card ${cssClass}"><div class="empty">${emptyText}</div></div>`;
    const c = CITIES[i];
    const extra = compareMode ? '' : `<div><span class="stat">Did you know?</span> ${c.fact}</div>`;
    return `
        <div class="city-card ${cssClass}">
            <div><h4>#${i + 1} ${placeName(c)}</h4><span class="region-chip" style="background:${REGIONS[c.region]}">${c.region}</span></div>
            <div><span class="stat">Population:</span> ${c.pop.toLocaleString('en-US')} (${aboutPeople(c.pop)})</div>
            <div><span class="stat">Famous landmark:</span> ${c.landmark}</div>
            <div><span class="stat">Known for:</span> ${c.known}</div>
            ${extra}
        </div>
    `;
}

function compareSentence() {
    const [a, b] = selected.map(i => (i >= 0 ? CITIES[i] : null));
    if (!a || !b) return 'Pick two cities to compare their populations and regions.';
    const big = a.pop >= b.pop ? a : b;
    const small = a.pop >= b.pop ? b : a;
    const ratio = big.pop / small.pop;
    const people = ratio >= 1.15
        ? `${big.name} has about ${ratio.toFixed(1)} times as many people as ${small.name}.`
        : `${a.name} and ${b.name} have almost the same number of people.`;
    const region = a.region === b.region
        ? `Both are in the ${a.region}.`
        : `${a.name} is in the ${a.region}; ${b.name} is in the ${b.region}.`;
    return `${people} ${region}`;
}

function updateInfo() {
    const area = document.getElementById('infoArea');
    area.classList.toggle('comparing', compareMode);
    if (compareMode) {
        area.innerHTML = `
            <div class="card-row">
                ${cardHtml(selected[0], 'card-a', 'City 1: click a city.')}
                ${cardHtml(selected[1], 'card-b', 'City 2: click another city.')}
            </div>
            <div class="compare-line">${compareSentence()}</div>
        `;
    } else if (selected[0] < 0) {
        area.innerHTML = '<div class="placeholder">Click a city to see its population, region, famous landmark, and what makes it special.</div>';
    } else {
        area.innerHTML = cardHtml(selected[0], 'single', '');
    }
}

// =============================================================================
// CONTROLS AND LEGEND
// =============================================================================
function toggleCompare() {
    compareMode = !compareMode;
    document.getElementById('compareBtn').classList.toggle('active', compareMode);
    if (compareMode) {
        // The city already chosen becomes City 1
        selected[1] = -1;
        nextSlot = selected[0] >= 0 ? 1 : 0;
        document.getElementById('instruction').textContent =
            'Click two cities to compare them. Click a third city to replace the first one.';
    } else {
        selected[1] = -1;
        document.getElementById('instruction').textContent =
            'Hover over a circle to see the city name. Click a circle or a name in the list to learn about the city.';
    }
    refresh();
}

function resetAll() {
    compareMode = false;
    selected[0] = -1;
    selected[1] = -1;
    nextSlot = 0;
    document.getElementById('compareBtn').classList.remove('active');
    document.getElementById('instruction').textContent =
        'Hover over a circle to see the city name. Click a circle or a name in the list to learn about the city.';
    map.fitBounds(START_VIEW);
    refresh();
}

function updateLegend() {
    const items = Object.keys(REGIONS).map(region =>
        `<div class="legend-item"><i style="background:${REGIONS[region]}"></i>${region}</div>`
    );
    items.push('<div class="legend-item"><i class="small-dot"></i><i class="big-dot"></i>Bigger circle = more people</div>');
    document.getElementById('legendItems').innerHTML = items.join('');
}

document.addEventListener('DOMContentLoaded', init);
