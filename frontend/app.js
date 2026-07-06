/* ============================================================
   AI Restaurant Discovery — Frontend Logic (vanilla JS)
   ------------------------------------------------------------
   Sends { city, user_request } to the n8n webhook, then renders
   the ranked restaurants returned by the workflow. Never invents
   data and never holds any API key.
   ============================================================ */

(function () {
  "use strict";

  var CFG = window.APP_CONFIG || {};
  var TEXT = CFG.TEXT || {};

  // --- Element references ---
  var form = document.getElementById("search-form");
  var citySelect = document.getElementById("city");
  var requestInput = document.getElementById("request");
  var searchBtn = document.getElementById("search-btn");

  var loadingEl = document.getElementById("loading");
  var loadingText = document.getElementById("loading-text");
  var errorEl = document.getElementById("error");
  var errorText = document.getElementById("error-text");

  var resultsEl = document.getElementById("results");
  var resultsIntro = document.getElementById("results-intro");
  var resultsList = document.getElementById("results-list");
  var showMoreBtn = document.getElementById("show-more");

  // --- State ---
  var allRestaurants = []; // full list returned by the workflow
  var shownCount = 0; // how many are currently displayed
  var isSubmitting = false;
  var INITIAL = CFG.INITIAL_RESULT_COUNT || 10;

  // --- Populate cities and static text ---
  function init() {
    (CFG.CITIES || []).forEach(function (city) {
      var opt = document.createElement("option");
      opt.value = city;
      opt.textContent = city;
      citySelect.appendChild(opt);
    });

    if (TEXT.placeholder) requestInput.setAttribute("placeholder", TEXT.placeholder);
    if (TEXT.loading) loadingText.textContent = TEXT.loading;
    if (TEXT.showMore) showMoreBtn.textContent = TEXT.showMore;

    form.addEventListener("submit", onSubmit);
    showMoreBtn.addEventListener("click", showMore);
  }

  // --- UI helpers ---
  function hide(el) { el.hidden = true; }
  function show(el) { el.hidden = false; }

  function setLoading(state) {
    isSubmitting = state;
    searchBtn.disabled = state;
    searchBtn.classList.toggle("is-loading", state);
    if (state) show(loadingEl); else hide(loadingEl);
  }

  function showError(message) {
    errorText.textContent = message || TEXT.genericError;
    show(errorEl);
  }

  function clearOutput() {
    hide(errorEl);
    hide(resultsEl);
    resultsList.innerHTML = "";
    showMoreBtn.hidden = true;
  }

  // --- Submit handler ---
  function onSubmit(e) {
    e.preventDefault();
    if (isSubmitting) return; // prevent repeated submissions

    var city = citySelect.value;
    var userRequest = requestInput.value.trim();

    // Client-side validation (the workflow validates again server-side)
    clearOutput();
    if (!city) { showError("Please select a city."); return; }
    if (!userRequest) {
      showError("Please enter what type of food or restaurant you are looking for.");
      return;
    }

    setLoading(true);
    sendRequest(city, userRequest);
  }

  // --- Network request ---
  function sendRequest(city, userRequest) {
    fetch(CFG.WEBHOOK_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ city: city, user_request: userRequest })
    })
      .then(function (res) {
        return res.json().catch(function () {
          throw new Error("bad-json");
        });
      })
      .then(function (data) {
        setLoading(false);
        handleResponse(data);
      })
      .catch(function () {
        setLoading(false);
        // Network failure, workflow down, or CORS/parse error
        showError(TEXT.genericError);
      });
  }

  // --- Response handler ---
  function handleResponse(data) {
    if (!data || typeof data !== "object") {
      showError(TEXT.genericError);
      return;
    }

    if (data.success === false || !Array.isArray(data.restaurants)) {
      showError(data.error || TEXT.genericError);
      return;
    }

    if (data.restaurants.length === 0) {
      showError(data.error || "No matching restaurants were found for your request.");
      return;
    }

    allRestaurants = data.restaurants;
    shownCount = 0;
    resultsIntro.textContent =
      data.introduction ||
      "Based on your request, here are the top-rated matching restaurants based on their rating and number of reviews.";
    show(resultsEl);
    renderMore(INITIAL);
  }

  // --- Rendering ---
  function renderMore(count) {
    var next = allRestaurants.slice(shownCount, shownCount + count);
    next.forEach(function (r) {
      resultsList.appendChild(buildCard(r));
    });
    shownCount += next.length;

    // Toggle "Show More" button
    if (shownCount < allRestaurants.length) {
      showMoreBtn.hidden = false;
    } else {
      showMoreBtn.hidden = true;
    }
  }

  function showMore() {
    // Reveal all remaining results (no repeats — we continue from shownCount)
    renderMore(allRestaurants.length - shownCount);
  }

  function buildCard(r) {
    var li = document.createElement("li");
    li.className = "result";

    var rank = document.createElement("div");
    rank.className = "rank";
    rank.textContent = "#" + r.rank;

    var body = document.createElement("div");
    body.className = "result-body";

    var name = document.createElement("p");
    name.className = "result-name";
    name.textContent = r.name; // exact factual data, never modified

    var meta = document.createElement("div");
    meta.className = "result-meta";

    var rating = document.createElement("span");
    rating.className = "rating";
    rating.textContent = formatRating(r.rating) + " ★";

    var reviews = document.createElement("span");
    reviews.className = "reviews";
    reviews.textContent = formatReviews(r.review_count) + " Google reviews";

    meta.appendChild(rating);
    meta.appendChild(reviews);
    body.appendChild(name);
    body.appendChild(meta);

    var link = document.createElement("a");
    link.className = "maps-link";
    link.href = r.google_maps_url;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.textContent = TEXT.viewOnMaps || "View on Google Maps";

    li.appendChild(rank);
    li.appendChild(body);
    li.appendChild(link);
    return li;
  }

  // --- Formatting (display only; underlying values untouched) ---
  function formatRating(value) {
    var n = Number(value);
    if (isNaN(n)) return String(value);
    return n.toFixed(1);
  }

  function formatReviews(value) {
    var n = Number(value);
    if (isNaN(n)) return String(value);
    return n.toLocaleString("en-US");
  }

  init();
})();
