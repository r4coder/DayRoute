// Each place has a sample price in rupees and a visit length in minutes.
const places = [
    { id: "charminar", name: "Charminar", area: "Old City", category: "Culture", icon: "🏛️", cost: 50, minutes: 45 },
    { id: "museum", name: "Salar Jung Museum", area: "Darulshifa", category: "Culture", icon: "🖼️", cost: 100, minutes: 90 },
    { id: "lake", name: "Hussain Sagar", area: "Tank Bund", category: "Outdoors", icon: "⛵", cost: 0, minutes: 60 },
    { id: "fort", name: "Golconda Fort", area: "Ibrahim Bagh", category: "Culture", icon: "🏰", cost: 75, minutes: 120 },
    { id: "park", name: "KBR National Park", area: "Jubilee Hills", category: "Outdoors", icon: "🌿", cost: 50, minutes: 60 },
    { id: "biryani", name: "Biryani lunch", area: "Old City", category: "Food", icon: "🍽️", cost: 350, minutes: 60 }
];

const dayNames = ["Saturday", "Sunday"];
const storageKey = "routeboard-weekend";
const placeList = document.querySelector("#place-list");
const search = document.querySelector("#place-search");
const filters = document.querySelector("#filters");
const days = document.querySelector("#days");
const budgetForm = document.querySelector("#budget-form");
const budgetLimit = document.querySelector("#budget-limit");
const budgetProgress = document.querySelector("#budget-progress");
const budgetMessage = document.querySelector("#budget-message");
const exampleButton = document.querySelector("#load-example");
const clearButton = document.querySelector("#clear-plan");
const copyButton = document.querySelector("#copy-plan");
const copyDialog = document.querySelector("#copy-dialog");
const notice = document.querySelector("#notice");
const saveNote = document.querySelector("#save-note");
const rupees = new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0
});

let category = "All";
let noticeTimer;
let plan = loadPlan();
budgetLimit.value = plan.limit;
render();

function loadPlan() {
    const emptyPlan = { Saturday: [], Sunday: [], limit: 1200 };

    try {
        const savedPlan = JSON.parse(localStorage.getItem(storageKey));
        if (savedPlan && Array.isArray(savedPlan.Saturday) && Array.isArray(savedPlan.Sunday)) {
            const usedIds = new Set();
            for (const day of dayNames) {
                for (const id of savedPlan[day]) {
                    if (findPlace(id) && !usedIds.has(id)) {
                        emptyPlan[day].push(id);
                        usedIds.add(id);
                    }
                }
            }

            if (Number.isInteger(savedPlan.limit) && savedPlan.limit >= 0 && savedPlan.limit <= 999999) {
                emptyPlan.limit = savedPlan.limit;
            }
        }
    } catch {
        saveNote.textContent = "Saved settings could not be loaded.";
    }

    return emptyPlan;
}

function savePlan() {
    try {
        localStorage.setItem(storageKey, JSON.stringify(plan));
        saveNote.textContent = "Changes are saved in this browser.";
    } catch {
        saveNote.textContent = "Browser storage is unavailable. Changes last until you close or refresh this page.";
    }
}

function findPlace(id) {
    return places.find(function (place) {
        return place.id === id;
    });
}

function formatTime(minutes) {
    const hours = Math.floor(minutes / 60);
    const remainder = minutes % 60;
    if (hours === 0) return remainder + " min";
    if (remainder === 0) return hours + " hr";
    return hours + " hr " + remainder + " min";
}

function costForDay(day) {
    let total = 0;
    for (const id of plan[day]) {
        total += findPlace(id).cost;
    }
    return total;
}

function timeForDay(day) {
    let total = 0;
    for (const id of plan[day]) {
        total += findPlace(id).minutes;
    }
    return total;
}

function tripCost() {
    return costForDay("Saturday") + costForDay("Sunday");
}

function render() {
    renderPlaces();
    renderDays();
    renderBudget();
}

// Templates below use the fixed place data. Search input only filters that data.
function renderPlaces() {
    const query = search.value.trim().toLowerCase();
    const matchingPlaces = places.filter(function (place) {
        const nameAndArea = (place.name + " " + place.area).toLowerCase();
        return (category === "All" || place.category === category) && nameAndArea.includes(query);
    });

    document.querySelector("#place-count").textContent =
        matchingPlaces.length + (matchingPlaces.length === 1 ? " place" : " places");
    placeList.innerHTML = matchingPlaces.map(placeCard).join("");

    if (matchingPlaces.length === 0) {
        placeList.innerHTML = '<p class="no-results">No places found. Try a different search or category.</p>';
    }
}

function placeCard(place) {
    const scheduledDay = dayNames.find(function (day) {
        return plan[day].includes(place.id);
    });
    let actions = `
        <button class="button button-outline" type="button" data-day="Saturday"
            aria-label="Add ${place.name} to Saturday">+ Sat</button>
        <button class="button button-outline" type="button" data-day="Sunday"
            aria-label="Add ${place.name} to Sunday">+ Sun</button>`;

    if (scheduledDay) {
        actions = `<span class="planned-label" tabindex="-1">✓ On ${scheduledDay}</span>`;
    }

    return `
        <article class="place-card" data-place="${place.id}">
            <div class="place-visual ${place.category.toLowerCase()}">
                <span aria-hidden="true">${place.icon}</span> ${place.category}
            </div>
            <h3>${place.name}</h3>
            <p class="place-area">${place.area}</p>
            <p class="place-meta">${place.cost ? rupees.format(place.cost) : "Free"} · ${formatTime(place.minutes)}</p>
            <div class="place-actions">${actions}</div>
        </article>`;
}

function renderDays() {
    days.innerHTML = dayNames.map(dayCard).join("");

    const count = plan.Saturday.length + plan.Sunday.length;
    document.querySelector("#plan-count").textContent =
        count + (count === 1 ? " stop planned" : " stops planned");
    copyButton.disabled = count === 0;
    clearButton.hidden = count === 0;
    exampleButton.hidden = count > 0;
}

function dayCard(day) {
    const stops = plan[day];
    let content = '<p class="empty-day">Add a place to start this day.</p>';
    if (stops.length > 0) {
        const items = stops.map(function (id, index) {
            return stopCard(findPlace(id), day, index);
        });
        content = '<ol class="stop-list">' + items.join("") + "</ol>";
    }

    return `
        <section class="day" data-day="${day}" aria-label="${day}">
            <div class="day-heading">
                <h3 tabindex="-1">${day}</h3>
                <strong>${rupees.format(costForDay(day))}</strong>
            </div>
            <p class="day-duration">${formatTime(timeForDay(day))} of visits</p>
            ${content}
        </section>`;
}

function stopCard(place, day, index) {
    const otherDay = day === "Saturday" ? "Sunday" : "Saturday";
    return `
        <li class="stop" data-place="${place.id}">
            <h4 tabindex="-1">${index + 1}. ${place.name}</h4>
            <p>${rupees.format(place.cost)} · ${formatTime(place.minutes)}</p>
            <div class="stop-actions">
                <button class="button button-outline" type="button" data-action="up"
                    aria-label="Move ${place.name} up" ${index === 0 ? "disabled" : ""}>↑</button>
                <button class="button button-outline" type="button" data-action="down"
                    aria-label="Move ${place.name} down" ${index === plan[day].length - 1 ? "disabled" : ""}>↓</button>
                <select data-action="move" aria-label="Move ${place.name} to another day">
                    <option value="" selected>Move to…</option>
                    <option value="${otherDay}">${otherDay}</option>
                </select>
                <button class="button button-outline remove-stop" type="button" data-action="remove"
                    aria-label="Remove ${place.name}">×</button>
            </div>
        </li>`;
}

function renderBudget() {
    const total = tripCost();
    const remaining = plan.limit - total;
    const overBudget = remaining < 0;

    document.querySelector("#budget-total").textContent = rupees.format(total);
    budgetProgress.max = plan.limit || 1;
    budgetProgress.value = Math.min(total, budgetProgress.max);
    budgetProgress.classList.toggle("over-budget", overBudget);
    budgetMessage.classList.toggle("over-budget", overBudget);

    if (overBudget) {
        budgetMessage.textContent = rupees.format(-remaining) + " over budget";
    } else if (remaining === 0) {
        budgetMessage.textContent = "Budget fully allocated";
    } else {
        budgetMessage.textContent = rupees.format(remaining) + " left to spend";
    }
}

function showNotice(message) {
    clearTimeout(noticeTimer);
    notice.textContent = message;
    noticeTimer = setTimeout(function () {
        notice.textContent = "";
    }, 3000);
}

function updatePlan(message) {
    savePlan();
    render();
    showNotice(message);
}

search.addEventListener("input", renderPlaces);

filters.addEventListener("click", function (event) {
    const button = event.target.closest("button");
    if (!button) return;

    category = button.dataset.category;
    for (const filter of filters.querySelectorAll("button")) {
        filter.setAttribute("aria-pressed", String(filter === button));
    }
    renderPlaces();
});

placeList.addEventListener("click", function (event) {
    const button = event.target.closest("button[data-day]");
    if (!button) return;

    const id = button.closest(".place-card").dataset.place;
    const day = button.dataset.day;
    plan[day].push(id);
    updatePlan(findPlace(id).name + " added to " + day + ".");
    placeList.querySelector('[data-place="' + id + '"] .planned-label')?.focus();
});

days.addEventListener("click", function (event) {
    const button = event.target.closest("button[data-action]");
    if (!button) return;

    const day = button.closest(".day").dataset.day;
    const id = button.closest(".stop").dataset.place;
    const stops = plan[day];
    const index = stops.indexOf(id);
    const name = findPlace(id).name;
    const action = button.dataset.action;

    if (action === "remove") {
        stops.splice(index, 1);
        updatePlan(name + " removed from " + day + ".");
        const dayPanel = days.querySelector('[data-day="' + day + '"]');
        const nextStop = dayPanel.querySelectorAll(".stop h4")[Math.min(index, stops.length - 1)];
        (nextStop || dayPanel.querySelector("h3")).focus();
        return;
    }

    const nextIndex = action === "up" ? index - 1 : index + 1;
    if (nextIndex < 0 || nextIndex >= stops.length) return;

    stops.splice(index, 1);
    stops.splice(nextIndex, 0, id);
    updatePlan(name + " moved to stop " + (nextIndex + 1) + ".");
    const stop = days.querySelector('[data-place="' + id + '"]');
    const moveButton = stop.querySelector('[data-action="' + action + '"]');
    if (moveButton.disabled) {
        stop.querySelector("h4").focus();
    } else {
        moveButton.focus();
    }
});

days.addEventListener("change", function (event) {
    const select = event.target;
    if (select.dataset.action !== "move" || !select.value) return;

    const fromDay = select.closest(".day").dataset.day;
    const toDay = select.value;
    const id = select.closest(".stop").dataset.place;
    plan[fromDay].splice(plan[fromDay].indexOf(id), 1);
    plan[toDay].push(id);
    updatePlan(findPlace(id).name + " moved to " + toDay + ".");
    days.querySelector('[data-place="' + id + '"] h4').focus();
});

budgetForm.addEventListener("submit", function (event) {
    event.preventDefault();
    plan.limit = Number(budgetLimit.value);
    savePlan();
    renderBudget();
    showNotice("Budget limit saved.");
});

exampleButton.addEventListener("click", function () {
    plan.Saturday = ["charminar", "biryani"];
    plan.Sunday = ["museum", "lake"];
    updatePlan("Example itinerary loaded.");
    clearButton.focus();
});

clearButton.addEventListener("click", function () {
    if (!window.confirm("Remove all stops from your itinerary?")) return;

    plan.Saturday = [];
    plan.Sunday = [];
    updatePlan("Itinerary cleared.");
    exampleButton.focus();
});

function makeItineraryText() {
    const lines = ["Hyderabad weekend itinerary", ""];

    for (const day of dayNames) {
        lines.push(day + " · " + rupees.format(costForDay(day)));
        if (plan[day].length === 0) lines.push("No stops planned");

        plan[day].forEach(function (id, index) {
            const place = findPlace(id);
            lines.push((index + 1) + ". " + place.name + " · " + formatTime(place.minutes));
        });
        lines.push("");
    }

    lines.push("Estimated cost per person: " + rupees.format(tripCost()));
    return lines.join("\n");
}

copyButton.addEventListener("click", async function () {
    const text = makeItineraryText();

    try {
        await navigator.clipboard.writeText(text);
        showNotice("Itinerary copied.");
    } catch {
        const textBox = document.querySelector("#itinerary-text");
        textBox.value = text;
        copyDialog.showModal();
        textBox.focus();
        textBox.select();
    }
});
