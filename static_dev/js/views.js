// views.js

import initSplashView from "./views/splash.js"
import initSearchView from "./views/search.js"
import initResultsView from "./views/results.js"
import initDetailsView from "./views/details.js"

function initViews(app) {

  const SPLASH = "splash";
  const SEARCH = "search";
  const RESULTS = "results";
  const DETAILS = "details";

  return {
    SPLASH,
    SEARCH,
    RESULTS,
    DETAILS,
    dictionary: {
      [SPLASH]: initSplashView(app),
      [SEARCH]: initSearchView(app),
      [RESULTS]: initResultsView(app),
      [DETAILS]: initDetailsView(app)
    }
  }
}

export default initViews;
