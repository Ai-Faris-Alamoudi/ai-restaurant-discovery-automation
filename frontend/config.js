/* ============================================================
   AI Restaurant Discovery Automation — Frontend Configuration
   ------------------------------------------------------------
   This is the ONLY file you normally need to edit.
   It contains NO secrets and NO API keys — it is safe to ship
   to the browser. The Google Places API key and the Ollama
   connection live ONLY inside the n8n workflow, never here.
   ============================================================ */

window.APP_CONFIG = {
  // The n8n PRODUCTION webhook URL for the workflow.
  // Find it in n8n: open the workflow → node "Receive Search Request"
  // → copy the "Production URL". Default local n8n value below.
  WEBHOOK_URL: "http://localhost:5678/webhook/restaurant-discovery",

  // How many results to show before the "Show More Results" button.
  INITIAL_RESULT_COUNT: 10,

  // Cities shown in the dropdown. Add or remove entries freely —
  // the value is sent to the workflow exactly as written here.
  CITIES: [
    "Jeddah",
    "Riyadh",
    "Makkah",
    "Madinah",
    "Dammam",
    "Khobar",
    "Taif",
    "Abha",
    "Tabuk"
  ],

  // Interface text (English only, per project scope).
  TEXT: {
    selectCity: "Select City",
    lookingFor: "What are you looking for?",
    searchButton: "Search Restaurants",
    languageHint: "You can write your request in Arabic or English.",
    placeholder: "Example: Best restaurants serving beef burgers",
    loading: "Understanding your request and finding the best matches...",
    showMore: "Show More Results",
    viewOnMaps: "View on Google Maps",
    genericError: "The service is temporarily unavailable. Please try again."
  }
};
