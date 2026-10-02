// US States Completion Map MicroSim - Leaflet
// CANVAS_HEIGHT: 640
// Students click any of the 50 states to see its name, capital, region, and a
// key fact. A progress tracker shows how many states have been explored, and
// a quiz asks students to find a state from its name or its capital.
//
// State shapes: Natural Earth 110m GeoJSON (loaded at run time).
// Capitals, Great Lakes, and neighboring countries: remaining-states-data.js
// (generated from Natural Earth).
//
// No tile basemap is used. The whole map is drawn from Natural Earth vector
// data, so the MicroSim does not depend on a tile provider or an API key, and
// no printed place names give away the quiz answers.

// =============================================================================
// MAP VIEW CONFIGURATION
// =============================================================================
// Each view is a box: [[south, west], [north, east]] in degrees.
// The map zooms so the whole box fits, whatever the width of the page.
//   - Make a box bigger to zoom OUT (wider view).
//   - Make a box smaller to zoom IN (closer view).
//   - Move west/east numbers to shift the view left or right.
//   - Move south/north numbers to shift the view down or up.
// =============================================================================
const VIEWS = {
    lower48:   [[24.4, -125.0], [49.6, -66.7]],
    northeast: [[38.2, -80.8], [47.6, -66.8]],
    alaska:    [[53.5, -170.5], [71.6, -129.5]],
    hawaii:    [[18.7, -160.5], [22.5, -154.6]]
};
const MIN_ZOOM = 2;
const MAX_ZOOM = 7;

// GeoJSON source - Natural Earth 110m US state boundaries
const STATES_GEOJSON_URL = 'https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_110m_admin_1_states_provinces.geojson';

const TOTAL_QUESTIONS = 10;
const CELEBRATION_SCORE = 8;      // stars burst when the quiz score reaches this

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

// featured: true marks the states introduced in this chapter of the textbook.
const STATES = {
    // ---- Northeast ----
    'Maine': { region: 'Northeast', fact: 'The largest New England state, famous for lobster and lighthouses.' },
    'New Hampshire': { region: 'Northeast', fact: 'Home of the White Mountains and windy Mount Washington.' },
    'Vermont': { region: 'Northeast', fact: 'Makes more maple syrup than any other state.' },
    'Massachusetts': { region: 'Northeast', fact: 'The Pilgrims landed at Plymouth in 1620.' },
    'Rhode Island': { region: 'Northeast', fact: 'The smallest state in area.' },
    'Connecticut': { region: 'Northeast', fact: 'Known as the Constitution State.' },
    'New York': { region: 'Northeast', fact: 'Home of New York City, the largest city in the country.' },
    'New Jersey': { region: 'Northeast', fact: 'Called the Garden State.' },
    'Pennsylvania': { region: 'Northeast', fact: 'The Declaration of Independence was signed in Philadelphia.' },
    'Delaware': { region: 'Northeast', fact: 'The first state to approve the Constitution.' },
    'Maryland': { region: 'Northeast', fact: 'Wraps around the Chesapeake Bay, famous for blue crabs.' },
    // ---- Southeast ----
    'Virginia': { region: 'Southeast', fact: 'Eight U.S. presidents were born here.' },
    'West Virginia': { region: 'Southeast', featured: true, fact: 'The only state that lies entirely in the Appalachian Mountains.' },
    'Kentucky': { region: 'Southeast', fact: 'Home of the Kentucky Derby horse race and Mammoth Cave.' },
    'Tennessee': { region: 'Southeast', featured: true, fact: 'Nashville is the home of country music.' },
    'North Carolina': { region: 'Southeast', fact: 'The Wright brothers made the first airplane flight here in 1903.' },
    'South Carolina': { region: 'Southeast', featured: true, fact: 'Known for historic Charleston and Atlantic beaches.' },
    'Georgia': { region: 'Southeast', fact: 'Called the Peach State.' },
    'Florida': { region: 'Southeast', fact: 'The Sunshine State is a peninsula with water on three sides.' },
    'Alabama': { region: 'Southeast', fact: 'Important Civil Rights history happened in Montgomery.' },
    'Mississippi': { region: 'Southeast', fact: 'Blues music began here.' },
    'Arkansas': { region: 'Southeast', fact: 'Home of the Ozark Mountains and Hot Springs National Park.' },
    'Louisiana': { region: 'Southeast', fact: 'Known for New Orleans, jazz, and Cajun food.' },
    // ---- Midwest ----
    'Ohio': { region: 'Midwest', fact: 'Touches Lake Erie in the north and the Ohio River in the south.' },
    'Michigan': { region: 'Midwest', fact: 'Made of two peninsulas and touches four Great Lakes.' },
    'Indiana': { region: 'Midwest', fact: 'Home of the Indianapolis 500 car race.' },
    'Illinois': { region: 'Midwest', fact: 'Home of Chicago, the third-largest city in the country.' },
    'Wisconsin': { region: 'Midwest', featured: true, fact: 'America\'s Dairyland, famous for cheese.' },
    'Minnesota': { region: 'Midwest', fact: 'The Land of 10,000 Lakes, where the Mississippi River begins.' },
    'Iowa': { region: 'Midwest', fact: 'Grows more corn than any other state.' },
    'Missouri': { region: 'Midwest', fact: 'Home of the Gateway Arch in St. Louis.' },
    'North Dakota': { region: 'Midwest', fact: 'Known for wide prairies and wheat farms.' },
    'South Dakota': { region: 'Midwest', featured: true, fact: 'Home of Mount Rushmore and Badlands National Park.' },
    'Nebraska': { region: 'Midwest', fact: 'Called the Cornhusker State.' },
    'Kansas': { region: 'Midwest', fact: 'Known for golden wheat fields and flat plains.' },
    // ---- Southwest ----
    'Texas': { region: 'Southwest', featured: true, fact: 'The second-largest state in both size and population.' },
    'Oklahoma': { region: 'Southwest', featured: true, fact: 'Rich in Native American heritage.' },
    'New Mexico': { region: 'Southwest', fact: 'Santa Fe is the oldest state capital city in the country.' },
    'Arizona': { region: 'Southwest', fact: 'Home of the Grand Canyon.' },
    // ---- West ----
    'Colorado': { region: 'West', fact: 'Denver is called the Mile High City.' },
    'Wyoming': { region: 'West', featured: true, fact: 'Has the fewest people of any state and most of Yellowstone.' },
    'Montana': { region: 'West', fact: 'Called Big Sky Country, home of Glacier National Park.' },
    'Idaho': { region: 'West', fact: 'Famous for growing potatoes.' },
    'Utah': { region: 'West', featured: true, fact: 'Home of the Great Salt Lake and five national parks.' },
    'Nevada': { region: 'West', fact: 'The driest state, home of Las Vegas.' },
    'California': { region: 'West', fact: 'Has more people than any other state.' },
    'Oregon': { region: 'West', featured: true, fact: 'Home of Crater Lake, the deepest lake in the country.' },
    'Washington': { region: 'West', featured: true, fact: 'Known for Seattle, apples, and Mount Rainier.' },
    'Alaska': { region: 'West', fact: 'The largest state, home of Denali, the tallest peak in North America.' },
    'Hawaii': { region: 'West', fact: 'The only state made entirely of islands.' }
};
const STATE_NAMES = Object.keys(STATES);

// =============================================================================
// STATE OF THE MICROSIM
// =============================================================================
let map;
let mode = 'explore';              // 'explore' or 'quiz'
const stateLayers = {};            // state name -> Leaflet layer
const abbreviations = {};          // state name -> postal abbreviation
const explored = new Set();
let currentState = null;
let capitalMarker = null;
let quiz = null;                   // { questions, index, score, locked }
let quizMarks = {};                // state name -> 'correct' | 'wrong' | 'answer'
let quizTimer = null;

// =============================================================================
// INITIALIZATION
// =============================================================================
async function init() {
    // Fill in the panels first so the map area has its final size
    setupPanels();

    map = L.map('map', {
        minZoom: MIN_ZOOM,
        maxZoom: MAX_ZOOM,
        zoomSnap: 0.25,
        zoomDelta: 0.5,
        scrollWheelZoom: false     // do not hijack page scrolling inside the iframe
    });
    map.fitBounds(VIEWS.lower48);

    L.control.scale({ position: 'bottomleft', imperial: true, metric: true }).addTo(map);
    map.attributionControl.addAttribution('Map data: <a href="https://www.naturalearthdata.com/">Natural Earth</a>');

    // Panes control the drawing order: neighbor countries, states, lakes, markers
    map.createPane('land').style.zIndex = 350;
    map.getPane('land').style.pointerEvents = 'none';
    map.createPane('lakes').style.zIndex = 410;

    // Keep the map correct if its box changes size (window resize, wrapped buttons)
    new ResizeObserver(() => map.invalidateSize()).observe(document.getElementById('map'));

    setupControls();
    addNeighborLand();
    addGreatLakes();
    await loadStateBoundaries();
}

function setupPanels() {
    updateLegend();
    showInfo(null);
    updateProgress();
}

// Load state boundaries from Natural Earth GeoJSON
async function loadStateBoundaries() {
    try {
        const response = await fetch(STATES_GEOJSON_URL);
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        const geoData = await response.json();

        geoData.features.forEach(feature => {
            const stateName = feature.properties.name;
            if (!STATES[stateName]) {
                // The District of Columbia is not a state: draw it but do not make it clickable
                L.geoJSON(feature, {
                    interactive: false,
                    style: { fillColor: 'white', fillOpacity: 1, color: 'gray', weight: 1 }
                }).addTo(map);
                return;
            }
            abbreviations[stateName] = feature.properties.postal;

            const layer = L.geoJSON(feature, { style: () => styleFor(stateName) }).addTo(map);
            layer.on('click', () => handleStateClick(stateName));
            layer.on('mouseover', () => layer.setStyle({ fillOpacity: 1, weight: 2.5 }));
            layer.on('mouseout', () => layer.setStyle(styleFor(stateName)));
            stateLayers[stateName] = layer;
        });
        bindNameTooltips();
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
    // Lakes sit above the states so a click on the water does not pick a state
    Object.keys(GREAT_LAKES).forEach(name => {
        L.polygon(GREAT_LAKES[name].ring, {
            pane: 'lakes',
            fillColor: 'lightcyan',
            fillOpacity: 1,
            color: 'steelblue',
            weight: 1
        }).bindTooltip(name, { sticky: true, direction: 'top' }).addTo(map);
    });
}

// =============================================================================
// STATE STYLES
// =============================================================================
function styleFor(name) {
    if (mode === 'quiz') {
        const mark = quizMarks[name];
        if (mark === 'correct') return { fillColor: 'limegreen', fillOpacity: 0.9, color: 'darkgreen', weight: 3 };
        if (mark === 'wrong') return { fillColor: 'salmon', fillOpacity: 0.9, color: 'firebrick', weight: 3 };
        if (mark === 'answer') return { fillColor: 'gold', fillOpacity: 0.95, color: 'black', weight: 3 };
        return { fillColor: 'lightsteelblue', fillOpacity: 0.8, color: 'white', weight: 1 };
    }
    const isCurrent = name === currentState;
    if (explored.has(name)) {
        return {
            fillColor: REGIONS[STATES[name].region],
            fillOpacity: 0.8,
            color: isCurrent ? 'black' : 'white',
            weight: isCurrent ? 3 : 1
        };
    }
    return { fillColor: 'white', fillOpacity: 0.9, color: 'gray', weight: 1 };
}

function restyleStates() {
    STATE_NAMES.forEach(name => {
        if (stateLayers[name]) stateLayers[name].setStyle(styleFor(name));
    });
    // Thick outlines look best when drawn on top of the neighboring states
    const front = mode === 'quiz' ? Object.keys(quizMarks) : [currentState];
    front.forEach(name => { if (name && stateLayers[name]) stateLayers[name].bringToFront(); });
}

// State names appear on hover in Explore mode only (they would give away quiz
// answers). The tooltips stay bound all the time; in Quiz mode the "quiz-mode"
// class on <main> hides them with CSS (see style.css).
function bindNameTooltips() {
    STATE_NAMES.forEach(name => {
        const layer = stateLayers[name];
        if (layer) layer.bindTooltip(name, { sticky: true, direction: 'top', className: 'state-tip' });
    });
}

function setQuizClass(isQuiz) {
    document.querySelector('main').classList.toggle('quiz-mode', isQuiz);
}

// =============================================================================
// EXPLORE MODE
// =============================================================================
function handleStateClick(name) {
    if (mode === 'quiz') {
        checkAnswer(name);
        return;
    }
    const wasComplete = explored.size === STATE_NAMES.length;
    explored.add(name);
    currentState = name;
    restyleStates();
    showInfo(name);
    showCapital(name);
    updateProgress();
    if (!wasComplete && explored.size === STATE_NAMES.length) showCelebration();
}

function showInfo(name) {
    const strip = document.getElementById('infoStrip');
    if (!name) {
        strip.innerHTML = '<div class="placeholder">Click any state to see its name, capital, region, and a key fact.</div>';
        return;
    }
    const s = STATES[name];
    const featured = s.featured ? '<span class="chapter-chip">Featured in this chapter</span>' : '';
    strip.innerHTML = `
        <div><h4>${name} (${abbreviations[name]})</h4><span class="region-chip" style="background:${REGIONS[s.region]}">${s.region}</span>${featured}</div>
        <div><span class="stat">Capital:</span> ${CAPITALS[name].capital}</div>
        <div>${s.fact}</div>
    `;
}

function showCapital(name) {
    hideCapital();
    const c = CAPITALS[name];
    capitalMarker = L.marker(c.at, {
        interactive: false,
        icon: L.divIcon({
            className: 'capital-marker',
            html: '<div>★</div>',
            iconSize: [20, 20],
            iconAnchor: [10, 10]
        })
    }).addTo(map);
    capitalMarker.bindTooltip(c.capital, { permanent: true, direction: 'right', offset: [8, 0] });
}

function hideCapital() {
    if (capitalMarker) {
        map.removeLayer(capitalMarker);
        capitalMarker = null;
    }
}

function updateProgress() {
    const total = STATE_NAMES.length;
    const done = explored.size;
    let text = `States explored: ${done} of ${total}`;
    if (done === total) text += ' - You found them all!';
    document.getElementById('progressLabel').textContent = text;
    document.getElementById('progressFill').style.width = `${(done / total) * 100}%`;
}

// =============================================================================
// QUIZ MODE
// =============================================================================
function shuffle(list) {
    const a = [...list];
    for (let i = a.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
}

function startQuiz() {
    clearTimeout(quizTimer);
    mode = 'quiz';
    currentState = null;
    hideCapital();
    quizMarks = {};
    // Ten different states. About half the questions give the state name
    // and half give the capital city.
    const questions = shuffle(STATE_NAMES).slice(0, TOTAL_QUESTIONS).map((name, i) => ({
        state: name,
        type: i % 2 === 0 ? 'name' : 'capital'
    }));
    quiz = { questions: shuffle(questions), index: 0, score: 0, locked: false };

    document.getElementById('exploreBtn').classList.remove('active');
    document.getElementById('quizBtn').classList.add('active');
    document.getElementById('infoStrip').classList.add('hidden');
    document.getElementById('quizPanel').classList.remove('hidden');
    document.getElementById('starsDisplay').innerHTML = '';
    document.getElementById('instruction').textContent =
        'Click the state on the map. Use the Zoom to buttons to reach small states, Alaska, and Hawaii.';
    setQuizClass(true);
    restyleStates();
    updateLegend();
    showQuestion();
}

function showQuestion() {
    if (quiz.index >= TOTAL_QUESTIONS) {
        showQuizComplete();
        return;
    }
    quizMarks = {};
    hideCapital();
    restyleStates();
    quiz.locked = false;
    const q = quiz.questions[quiz.index];
    document.getElementById('quizProgress').textContent = `Question ${quiz.index + 1} of ${TOTAL_QUESTIONS}`;
    document.getElementById('quizQuestion').innerHTML = q.type === 'name'
        ? `Click on <u>${q.state}</u>.`
        : `Click on the state whose capital is <u>${CAPITALS[q.state].capital}</u>.`;
    const fb = document.getElementById('quizFeedback');
    fb.textContent = '';
    fb.className = 'quiz-feedback';
}

function checkAnswer(clicked) {
    if (!quiz || quiz.locked || quiz.index >= TOTAL_QUESTIONS) return;
    quiz.locked = true;
    const q = quiz.questions[quiz.index];
    const capital = CAPITALS[q.state].capital;
    const fb = document.getElementById('quizFeedback');

    if (clicked === q.state) {
        quizMarks[q.state] = 'correct';
        quiz.score++;
        fb.textContent = `Correct! ${capital} is the capital of ${q.state}.`;
        fb.className = 'quiz-feedback correct';
        const star = document.createElement('span');
        star.className = 'gold-star';
        star.textContent = '★';
        document.getElementById('starsDisplay').appendChild(star);
        setTimeout(() => star.classList.add('animated'), 10);
    } else {
        quizMarks[clicked] = 'wrong';
        quizMarks[q.state] = 'answer';
        fb.textContent = `Not quite. You clicked ${clicked}. ${q.state} is shown in gold.`;
        fb.className = 'quiz-feedback incorrect';
        // Make sure the correct state can be seen
        const answerBounds = stateLayers[q.state].getBounds();
        if (!map.getBounds().contains(answerBounds)) {
            const view = q.state === 'Alaska' ? VIEWS.alaska : q.state === 'Hawaii' ? VIEWS.hawaii : VIEWS.lower48;
            map.fitBounds(view);
        }
    }
    restyleStates();
    showCapital(q.state);
    quiz.index++;
    quizTimer = setTimeout(() => { if (mode === 'quiz') showQuestion(); }, 2600);
}

function showQuizComplete() {
    quizMarks = {};
    hideCapital();
    restyleStates();
    document.getElementById('quizProgress').textContent = 'Quiz complete!';
    document.getElementById('quizQuestion').textContent =
        `You found ${quiz.score} of ${TOTAL_QUESTIONS} states.`;
    const fb = document.getElementById('quizFeedback');
    fb.className = 'quiz-feedback';
    fb.innerHTML = '';
    const again = document.createElement('button');
    again.className = 'quiz-option';
    again.textContent = 'Try Again';
    again.addEventListener('click', startQuiz);
    const back = document.createElement('button');
    back.className = 'quiz-option';
    back.textContent = 'Back to Explore';
    back.addEventListener('click', startExplore);
    fb.appendChild(again);
    fb.appendChild(back);
    if (quiz.score >= CELEBRATION_SCORE) showCelebration();
}

function startExplore() {
    clearTimeout(quizTimer);
    mode = 'explore';
    quiz = null;
    quizMarks = {};
    hideCapital();
    document.getElementById('exploreBtn').classList.add('active');
    document.getElementById('quizBtn').classList.remove('active');
    document.getElementById('infoStrip').classList.remove('hidden');
    document.getElementById('quizPanel').classList.add('hidden');
    document.getElementById('instruction').textContent =
        'Hover over a state to see its name. Click on a state to learn about it.';
    setQuizClass(false);
    restyleStates();
    updateLegend();
    showInfo(currentState);
}

// =============================================================================
// CONTROLS, LEGEND, AND CELEBRATION
// =============================================================================
function setupControls() {
    document.getElementById('exploreBtn').addEventListener('click', startExplore);
    document.getElementById('quizBtn').addEventListener('click', startQuiz);
    document.getElementById('viewLower48Btn').addEventListener('click', () => map.fitBounds(VIEWS.lower48));
    document.getElementById('viewNortheastBtn').addEventListener('click', () => map.fitBounds(VIEWS.northeast));
    document.getElementById('viewAlaskaBtn').addEventListener('click', () => map.fitBounds(VIEWS.alaska));
    document.getElementById('viewHawaiiBtn').addEventListener('click', () => map.fitBounds(VIEWS.hawaii));
    document.getElementById('resetBtn').addEventListener('click', startOver);
}

// Clear all progress and return to the starting view
function startOver() {
    explored.clear();
    currentState = null;
    startExplore();
    updateProgress();
    map.fitBounds(VIEWS.lower48);
}

function updateLegend() {
    let items;
    if (mode === 'quiz') {
        items = [
            '<div class="legend-item"><i style="background:limegreen"></i>Correct</div>',
            '<div class="legend-item"><i style="background:salmon"></i>Your wrong click</div>',
            '<div class="legend-item"><i style="background:gold"></i>The right answer</div>',
            '<div class="legend-item"><span class="star">★</span>Capital city</div>'
        ];
    } else {
        items = Object.keys(REGIONS).map(region =>
            `<div class="legend-item"><i style="background:${REGIONS[region]}"></i>${region}</div>`
        );
        items.push('<div class="legend-item"><i style="background:white"></i>Not explored yet</div>');
        items.push('<div class="legend-item"><span class="star">★</span>Capital city</div>');
    }
    document.getElementById('legendItems').innerHTML = items.join('');
}

function showCelebration() {
    const container = document.createElement('div');
    container.className = 'celebration-container';
    document.body.appendChild(container);
    const colors = ['gold', 'orange', 'crimson', 'royalblue', 'limegreen'];
    for (let i = 0; i < 36; i++) {
        setTimeout(() => {
            const star = document.createElement('div');
            star.className = 'exploding-star';
            star.textContent = '★';
            star.style.left = `${Math.random() * 96}%`;
            star.style.top = `${10 + Math.random() * 70}%`;
            star.style.color = colors[Math.floor(Math.random() * colors.length)];
            star.style.fontSize = `${18 + Math.random() * 22}px`;
            container.appendChild(star);
            setTimeout(() => star.remove(), 1600);
        }, i * 45);
    }
    setTimeout(() => container.remove(), 3600);
}

document.addEventListener('DOMContentLoaded', init);
