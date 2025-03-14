// app.js

document.addEventListener("DOMContentLoaded", () => {

  const SPLASH = "splash";
  const SEARCH = "search";
  const RESULTS = "results";
  const DETAILS = "details";
  const VIEWS = [ SPLASH, SEARCH, RESULTS, DETAILS ];

  /**
   * Construct a bindable variable.
   */
  function useState(initialValue) {
    const EVENT_TYPE = "valueChanged";
    let value = initialValue;
    const beacon = new EventTarget();
    const it = {
      set: (newValue) => {
        if (value !== newValue) {
          const oldValue = value;
          value = newValue;
          beacon.dispatchEvent(new Event(EVENT_TYPE, { target: it }));
        }
      },
      addChangeListener: (listener, options) => {
        beacon.addEventListener(EVENT_TYPE, listener, options);
      }
    };
    Object.defineProperty(it, "value", {
      get: function() {
        return value;
      }
    });
    return it;
  }

  const STATE_LOADERS = {
    [SEARCH]: {% include "js/search.js" %}
  };

  let viewId;

  const innerNavigate = (newViewId) => {
    if (newViewId !== viewId) {
      const loader = STATE_LOADERS[newViewId];
      loader && loader();

      const activeView = document.querySelector(".view-container.active");
      const newView = document.querySelector(`.view-container.${newViewId}`);
      if (activeView) {
        activeView.classList.remove("active");
        activeView.classList.add("fading");
        setTimeout(() => {
          activeView.classList.remove("fading");
          activeView.classList.add("hidden");
        }, 1100); // Match the transition duration.
      }
      newView.classList.remove("hidden");
      newView.classList.add("active");

      viewId = newViewId;
    }
  };

  const navigate = (newView) => {
    if (!VIEWS.includes(newView)) {
      newView = SPLASH;
    }
    const url = `/app/${newView === SPLASH ? "" : newView}`;
    history.pushState({}, "", url);
    innerNavigate(newView);
  };

  const renderLocation = () => {
    const pathComps = window.location.pathname.split("/");
    const view = (pathComps.length > 2 && pathComps[1] === "app" && pathComps[2]) || SPLASH;
    innerNavigate(view);
  };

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
