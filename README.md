# DayRoute

**A weekend itinerary and budget planner for Hyderabad.**

Browse six sample places, plan your Saturday and Sunday, and see the estimated cost and visit time as you go. Dayroute runs entirely in the browser with HTML, CSS, and vanilla JavaScript.

## Run locally

1. Download and extract the project ZIP, or download the source files from this repository.
2. Keep `index.html`, `style.css`, and `script.js` in the same folder.
3. Open `index.html` in a modern browser.

## Try it in a minute

1. Click **Try an example** to load four stops across Saturday and Sunday. The estimated total starts at **₹500 per person**.
2. On Sunday, use **Move to…** on the Salar Jung Museum stop and choose **Saturday**. The totals for both days update while the overall cost stays at ₹500.
3. Set the budget limit to **₹400** to see the **₹100 over budget** message.
4. Click **Copy itinerary** to get a text version you can paste into a message or notes app.

## Features

| Feature | What you can do |
| --- | --- |
| Explore Hyderabad | Search by place name or area and filter by Culture, Outdoors, or Food. |
| Plan each day | Add stops, reorder them with the up and down buttons, move them between days, or remove them. |
| Track costs and time | See each day's estimated cost and visit time, plus the trip total and how much budget is left. |
| Pick up where you left off | The app saves your stops, their order, and your budget limit with `localStorage`. |
| Share your plan | Copy a plain-text itinerary. If clipboard access fails, the app displays the text for manual copying. |
| Plan on smaller screens | The itinerary columns stack, and each stop has buttons and a dropdown for editing the plan. |

Costs are sample estimates per person. Visit durations are estimates, and the app excludes travel time and transport costs.

## Project structure

| File | Purpose |
| --- | --- |
| `index.html` | Page structure, place search, budget form, and itinerary sections. |
| `style.css` | Responsive layout, CSS-drawn Charminar illustration, and styles for cards, controls, and budget feedback. |
| `script.js` | Sample place data, search and filter logic, itinerary changes, budget calculations, and browser storage. |

## How it works

The `places` array in `script.js` holds the six sample stops. The itinerary stores each day's stop IDs in order, along with the budget limit. When you move a stop, JavaScript removes its ID from one day and adds it to the other. It then saves the updated plan and recalculates the displayed totals from the place data.

To customize the project, edit the `places` array. Each stop has a unique ID, a name, an area, a category, an icon, a cost in rupees, and an estimated visit duration in minutes.
