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

/******


  const REVGEO_URL = "/api/revgeo";
  const WEBSOCKET_URL = "{{ WEBSOCKET_HOST }}/ws";
  const ONE_MINUTE = 1000 * 60;

  let locationInterval = null;
  const locationBeacon = (function() {
    const DISTANCE_ZERO = 50; // meters

    let locationInfo = {};
    const listeners = [];

    function signal() {
      for (var i = 0; i < listeners; ++i) {
        listeners[i](Object.assign({}, locationInfo));
      }
    }

    function setCoords(latitude, longitude) {
      const coords = { latitude, longitude };

      if (locationInfo.latitude == null || haversineDistance(coords, locationInfo) > DISTANCE_ZERO) {
        locationInfo = coords;
        signal();
      }
    }

    function setReverse(reverse) {
      Object.assign(locationInfo, reverse);
      signal();
    }

    function noteError(error) {
      console.error(error);
      locationInfo.error = error;
    }

    function addListener(listener) {
      listeners.push(listener);
      return {
        remove: function() {
          listeners.remove(listener);
        }
      };
    }

    return { setCoords, setReverse, noteError, addListener };
  })();

  function startLocationInterval() {

    locationBeacon.addListener((info) => {
      if (info.latitude != null && info.address == null) {
        setTimeout(queryLocation, 1);
      }
    });

    function detectLocation() {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          locationBeacon.setCoords(position.coords);
        },
        (error) => {
          locationBeacon.noteError(error);
        }
      );
    }

    function queryLocation(latitude, longitude) {
      showState(QUERYING_STATE);
      fetch(REVGEO_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ latitude, longitude }),
      })
      .then((response) => response.json())
      .then((data) => {
        console.log(data);
        showState(PULLING_STATE, data);
        connectWebSocketAndGo(data.pcode);
      })
      .catch((error) => {
        showError("Sorry, there was an error contacting the server.", error, true);
      });
    }

    detectLocation();
    setInterval(detectLocation, ONE_MINUTE);
  }

  let websocket = null;
  let heartbeatInterval = null;

  function startPointOfInterestFlow(locationInfo) {
    const { latitude, longitude } = locationInfo;
    websocket = new WebSocket(`${WEBSOCKET_URL}?latitude=${latitude}&longitude=${longitude}`);

    websocket.onopen = () => {
        console.log("WebSocket connection established.");
        startHeartbeat();
    };

    websocket.onmessage = (event) => {
      const message = JSON.parse(event.data);
      if (message.type === "poi") {
        console.log("Point of Interest:", message.data);
      } else if (message.type === "end_stream") {
        console.log("Stream ended:", message.message);
        closeWebSocket();
      }
    };

    websocket.onerror = (error) => {
      alert("Web socket error");
    };

    websocket.onclose = () => {
      stopHeartbeat();
    };

    function startHeartbeat() {
      heartbeatInterval = setInterval(() => {
        if (websocket && websocket.readyState === WebSocket.OPEN) {
          websocket.send(JSON.stringify({ type: "ping" }));
        }
      }, 5000); // Send a ping every 5 seconds
    }

    function stopHeartbeat() {
      clearInterval(heartbeatInterval);
      heartbeatInterval = null;
    }

    function closeWebSocket() {
      if (websocket) {
          websocket.close();
          websocket = null;
      }
    }
  }

    startLocationInterval();
    locationBeacon.addListener((locationInfo) => {
      showStartupMessage(`You are at ${locationInfo.display_address}`);
      setTimeout(() => {
        startPointOfInterestFlow(locationInfo);
        showState(LISTING_STATE);
      }, 5000);

******/
