// app.js

document.addEventListener("DOMContentLoaded", () => {

  const SPLASH = "splash";
  const PARAMS = "params";
  const NAV_STATES = [ SPLASH, PARAMS ];

  let datePickerLoaded = false;
  let selectedDate = null;
  let placePickerLoaded = false;

  const loadParams = () => {

    const loadDatePicker = () => {
      // TODO: wait for FlatPickr to load.
      const buttons = document.querySelectorAll("#when-button-group button");
      const dateDisplay = document.getElementById("date-display");
      const anotherDayButton = document.getElementById("another-day-button");
      const datePickerAnchor = document.getElementById("date-picker-anchor");

      const formatDate = (date) => (
        date.toLocaleDateString("en-US", { weekday: 'long', month: 'long', day: 'numeric' })
      );

      const selectDate = (date, show) => {
        if (show) {
          dateDisplay.textContent = date ? formatDate(date) : "";
        }
        selectedDate = date;
      };

      const handleButtonClick = (button) => {
        buttons.forEach(btn => btn.classList.remove("active"));
        button.classList.add("active");

        const value = button.getAttribute("data-value");
        let date = new Date();
        switch (value) {
        case "today":
          break;
        case "tomorrow":
          date.setDate(date.getDate() + 1);
          break;
        default:
          date = null;
        }
        selectDate(date);
      };

      buttons.forEach(button => {
        button.addEventListener("click", (e) => handleButtonClick(e.target));
      });

      selectDate(new Date());  // Initialize selection.

      anotherDayButton.addEventListener("click", () => {
        flatpickr(datePickerAnchor, {
            minDate: "today",
            maxDate: new Date(new Date().setDate(new Date().getDate() + 30)),
            onClose: function() { datePickerAnchor.blur(); },
            onChange: selectedDates => selectDate(selectedDates[0], true),
            static: true,
            appendTo: document.body,
            position: "below"
        }).open();
      });
    };

    if (!datePickerLoaded) {
      loadDatePicker();
      datePickerLoaded = true;
    }

    const loadPlacePicker = () => {

      const spinner = document.querySelector("#place-picker .spinner");

      if (window.googleMapsLoaded) {
        buildPlacePicker();
      }
      else {
        //unhide(spinner);
        window.addEventListener("googleMapsLoaded", buildPlacePicker, { once: true  });
      }
    };

    if (!placePickerLoaded) {
      //loadPlacePicker();
      placePickerLoaded = true;
    }
  };

  const STATE_LOADERS = {
    [PARAMS]: loadParams
  };

  const buildPlacePicker = () => {
    // Initialize the map
    const map = new google.maps.Map(document.querySelector(".place-picker .map"), {
      zoom: 8,
      center: { lat: 37.7749, lng: -122.4194 }  // Default center: San Francisco
    });

    let marker;

    // Autocomplete setup
    const placeInput = document.querySelector("#place-picker .component input");
    const autocomplete = new google.maps.places.Autocomplete(placeInput);
    autocomplete.addListener("place_changed", () => {
      const place = autocomplete.getPlace();
      if (place.geometry) {
        const location = place.geometry.location;
        const lat = location.lat();
        const lng = location.lng();
        map.setCenter({ lat: lat, lng: lng });
        map.setZoom(14);
        if (marker) marker.setMap(null);
        marker = new google.maps.Marker({
          position: { lat: lat, lng: lng },
          map: map
        });
      }
    });
  };

  let navState;
  let navParams;

  const innerNavigate = (newNavState) => {
    if (newNavState !== navState) {
      const loader = STATE_LOADERS[newNavState];
      loader && loader();

      const activeView = document.querySelector(".view-container.active");
      const newView = document.querySelector(`.view-container.${newNavState}`);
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

      navState = newNavState;
    }
  };

  const navigate = (newNavState) => {
    if (!NAV_STATES.includes(newNavState)) {
      newNavState = SPLASH;
    }
    const url = `/app/${newNavState === SPLASH ? "" : newNavState}`;
    history.pushState({}, "", url);
    innerNavigate(newNavState);
  };

  const renderLocation = () => {
    const pathComps = window.location.pathname.split("/");
    const navState = (pathComps.length > 2 && pathComps[1] === "app" && pathComps[2]) || SPLASH;
    innerNavigate(navState);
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
    const nearMeButton = document.getElementById('near-me');
    const somewhereElseButton = document.getElementById('somewhere-else');
    const locationError = document.getElementById('location-error');
    const nearbyPlacesList = document.getElementById('nearby-places');

    // Geolocation function
    const findNearbyPlaces = (lat, lng) => {

        fetch(`/api/pois?latitude=${lat}&longitude=${lng}`)
          .then(response => response.json())
          .then(data => {
              nearbyPlacesList.innerHTML = '';
              data.forEach(place => {
                const listItem = document.createElement('li');
                listItem.textContent = place.title;

                if (place.pageid) {
                  // Create curved arrow icon with link
                  const arrowLink = document.createElement('a');
                  arrowLink.href = `https://en.wikipedia.org/?curid=${place.pageid}`;
                  arrowLink.target = '_blank';  // Open in new tab
                  arrowLink.classList.add('arrow-link');
                  arrowLink.innerHTML = '&#x21B7;';  // Curved arrow symbol
                  listItem.appendChild(arrowLink);
                }

                nearbyPlacesList.appendChild(listItem);
              });
          });
    };

    // Event for FIND STUFF NEAR ME
    nearMeButton.addEventListener('click', () => {
      spinner.classList.remove("hidden");

      if (navigator.geolocation) {
          navigator.geolocation.getCurrentPosition(
              (position) => {
                const lat = position.coords.latitude;
                const lng = position.coords.longitude;
                findNearbyPlaces(lat, lng);
                fetch(`/api/revgeo?latitude=${lat}&longitude=${lng}`)
                  .then(response => response.json())
                  .then(data => {
                    const displayName = data && data.display_name;
                    if (displayName) {
                      placeInput.value = displayName;
                    }
                  });
                spinner.classList.add("hidden");
              },
              () => {
                locationError.textContent = "Unable to find your location.";
                locationError.classList.remove('hidden');
                nearMeButton.disabled = true;
                spinner.classList.add("hidden");
              }
          );
      } else {
        locationError.textContent = "Geolocation not supported by your browser.";
        locationError.classList.remove('hidden');
        nearMeButton.disabled = true;
      }
    });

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

  // MAIN PROGRAM

  if (!navigator.geolocation) {
    showState(NOT_SUPPORTED_STATE);
  }
  else {
    showState(STARTUP_STATE);
    showStartupMessage("Detecting your location...");
    startLocationInterval();
    locationBeacon.addListener((locationInfo) => {
      showStartupMessage(`You are at ${locationInfo.display_address}`);
      setTimeout(() => {
        startPointOfInterestFlow(locationInfo);
        showState(LISTING_STATE);
      }, 5000);
    });
  }

******/
