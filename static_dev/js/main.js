// app.js

import loadSearchView from "./search.js"
import loadResultsView from "./results.js"

window.addEventListener("pageshow", () => {

  const SPLASH = "splash";
  const SEARCH = "search";
  const RESULTS = "results";
  const DETAILS = "details";
  const VIEWS = [ SPLASH, SEARCH, RESULTS, DETAILS ];

  const STATE_LOADERS = {
    [SEARCH]: loadSearchView,
    [RESULTS]: loadResultsView
  };

  let viewId;

  const innerNavigate = (newViewId) => {
    if (newViewId !== viewId) {
      const loader = STATE_LOADERS[newViewId];
      loader && loader(app);

      const activeView = document.querySelector(".view-container.active");
      if (activeView) {
        activeView.classList.remove("active");
        activeView.classList.add("fading");
        setTimeout(() => {
          activeView.classList.remove("fading");
          activeView.classList.add("hidden");
        }, 1100); // Match the transition duration.
      }

      const newView = document.querySelector(`.view-container.${newViewId}`);
      if (!newView) {
        throw new Error(`No view found for ${newViewId}`);
      }
      newView.classList.remove("hidden");
      newView.classList.add("active");

      viewId = newViewId;
    }
  };

  const navigate = (newViewId) => {
    if (!VIEWS.includes(newViewId)) {
      newViewId = SPLASH;
    }
    const comp = newViewId === SPLASH ? "" : newViewId;
    const url = `/app/${comp}`;
    history.pushState({}, "", url);
    innerNavigate(newViewId);
  };

  const renderLocation = () => {
    const pathComps = window.location.pathname.split("/");
    const viewId = (pathComps.length > 2 && pathComps[1] === "app" && pathComps[2]) || SPLASH;
    innerNavigate(viewId);
  };

  const app = { navigate, SPLASH, SEARCH, RESULTS, DETAILS, VIEWS };

  document.body.addEventListener("click", (event) => {
    const targetNavState = event.target.getAttribute("data-nav");
    if (targetNavState) {
      event.preventDefault();
      navigate(targetNavState);
    }
  });

  window.addEventListener("popstate", renderLocation);

  renderLocation();
});
