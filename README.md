# AI Restaurant Discovery Automation

An AI-powered web app that helps users quickly discover top-rated restaurants in a
selected Saudi city based on a natural-language food request. The user writes what
they want in Arabic, English, Saudi dialect, or a mix — the system understands it,
searches live restaurant data, filters and ranks the matches, and shows a clean
list. It presents the best options; the final choice stays with the user.

## 1. Project Overview

Pick a city, type what you feel like eating (e.g. `افضل مطاعم بيتزا` or
`Best beef burger restaurants`), and get a ranked list of matching restaurants with
their rating, review count, and a Google Maps link.

## 2. Problem Solved

Finding a good place to eat usually means searching, opening many listings, and
comparing ratings and review counts by hand. This project does that work
automatically and returns a short, ranked shortlist in one step.

## 3. Main Features

- Understands requests in **Arabic, English, Saudi dialect, and mixed** Arabic-English.
- Handles spelling mistakes and informal phrasing.
- Extracts the requested **food type** and any excluded items.
- Searches live restaurants via the **Google Places API**.
- **Relevance filtering** so results genuinely match the requested food.
- **Exact duplicate removal** using the Google Place ID.
- **Ranking** by rating, review count, and relevance.
- **Google Maps** link for each restaurant.
- Shows the **first 10 results** with a **Show More Results** button.

## 4. Technologies Used

- **n8n** — backend workflow / orchestration.
- **Ollama** with **`qwen3:4b`** — local LLM (request understanding + relevance).
- **Google Places API (New)** — live restaurant data.
- **HTML, CSS, JavaScript** — the frontend (no framework).

## 5. How It Works

```
User request
→ n8n workflow
→ Ollama understands the request
→ Google Places returns restaurant data
→ Results are filtered, deduplicated, and ranked
→ Website displays the restaurants
```

Ranking is deterministic (done in code, not by the model):
`final_score = rating × log10(review_count + 1) × relevance_score`. The LLM only
evaluates relevance; it never changes names, ratings, review counts, or links.

## 6. Screenshots

![User interface](screenshots/user-interface.png)

![Restaurant results](screenshots/restaurant-results.png)

## 7. Setup

**Required software:** [n8n](https://n8n.io), [Ollama](https://ollama.com), a modern
browser (and optionally Python to serve the frontend locally).

**Credentials needed:** an Ollama connection (local, no key) and a Google Places
API key.

**1) Ollama**
```bash
ollama pull qwen3:4b
# ensure Ollama is running (default: http://localhost:11434)
```
In n8n, create/verify an **Ollama API** credential named `Ollama account`
(Base URL `http://localhost:11434`).

**2) Google Places API**
- In Google Cloud: create a project → enable **Places API (New)** → create an
  **API key** (billing must be enabled).
- In n8n, create a **Header Auth** credential named `Google Places API Key` with
  Header Name `X-Goog-Api-Key` and Value = your key.

**3) Import the workflow**
- n8n → **Import from File** → `n8n/AI-Restaurant-Discovery-Automation.json`.
- Open the two **Ollama Model** nodes and select the `Ollama account` credential.
- Open **Search Restaurants (Google Places)** and select the `Google Places API
  Key` credential.
- **Save** and **Activate** the workflow.

**4) Connect the frontend**
- In `frontend/config.js`, set `WEBHOOK_URL` to the workflow's **Production**
  webhook URL (default `http://localhost:5678/webhook/restaurant-discovery`).

## 8. How to Run

1. **Start Ollama** (app or `ollama serve`) with `qwen3:4b` available.
2. **Start n8n** (`n8n start`) → open `http://localhost:5678` and confirm the
   workflow is **Active**.
3. **Run the website:**
   ```bash
   cd frontend
   python -m http.server 3000
   ```
   Open `http://localhost:3000` (or just open `frontend/index.html`).
4. **Test the flow:** select a city, type a request in Arabic or English, and click
   **Search Restaurants**.

## 9. Limitations

- Restaurant data comes entirely from **Google Places Text Search**, which returns
  up to **20 results per query**; ranking and "Show More" work within that set.
- Relevance is **Google-metadata-first** (category + food-name match) with
  `qwen3:4b` as a secondary signal. The local 4B model's grading can be imperfect,
  so a related place may occasionally rank as "weak"; the system never removes all
  results on model uncertainty.
- Restaurants with the **same name but different Place IDs** are treated as separate
  branches and both appear — by design.
- **Ratings and review counts are a live snapshot** from Google and change over time.
- **n8n and Ollama must be running locally**; the default webhook URL points to a
  local n8n instance.
- The **Google Places API requires billing** on the Google Cloud project; without a
  valid key the workflow returns a "data could not be retrieved" message.
- Very specific or unusual dishes depend on how Google categorizes that cuisine, so
  matches are only as good as the underlying Google data.
