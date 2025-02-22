// app.js

/****
Complete the flow to the point of contacting websocket.

Add an error box with Retry button.

If error prevents app from getting to "show nearby items" state, then offer a "Retry" button.

ShowError eliminates the message box.

What is the larger flow?

****/

function haversineDistance(coords1, coords2) {
  const lat1 = coords1.latitude;
  const lon1 = coords1.longitude;
  const lat2 = coords2.latitude;
  const lon2 = coords2.longitude;

  const R = 6371000; // Earth's radius in meters

  const toRadians = (degrees) => degrees * (Math.PI / 180);

  const φ1 = toRadians(lat1);
  const φ2 = toRadians(lat2);
  const Δφ = toRadians(lat2 - lat1);
  const Δλ = toRadians(lon2 - lon1);

  // Haversine formula
  const a = Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
            Math.cos(φ1) * Math.cos(φ2) *
            Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return R * c; // Distance in meters
}

document.addEventListener("DOMContentLoaded", () => {
  return;  // DISABLE UNTIL MERGED
  const REVGEO_URL = "/api/revgeo";
  const WEBSOCKET_URL = "{{ WEBSOCKET_HOST }}/ws";
  const ONE_MINUTE = 1000 * 60;

  const STARTUP_STATE = "startup";
  const NOT_SUPPORTED_STATE = "not-supported";
  const LISTING_STATE = "listing";
  let uiState = null;

  function showState(state) {
    if (state !== uiState) {
      uiState = state;
      const appStateContainers = document.querySelectorAll(".app-state-container");
      appStateContainers.forEach(appStateContainer => {
        if (appStateContainer.id === `app-state-${state}`) {
          appStateContainer.classList.remove("hidden");
        }
        else {
          appStateContainer.classList.add("hidden");
        }
      });
    }
  }

  function showStartupMessage(message) {
    document.querySelectorAll("#app-state-startup .message-box").forEach(startupMessageBox => {
      startupMessageBox.textContent = message;
    });
  }

  let locationInterval = null;
  const locationBeacon = (function() {
    const DISTANCE_ZERO = 50 /* meters */;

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
});

window.initTravelApp = function () {
    const nearMeButton = document.getElementById('near-me');
    const somewhereElseButton = document.getElementById('somewhere-else');
    const locationError = document.getElementById('location-error');
    const splash = document.querySelector('.splash');
    const ui = document.querySelector('.ui');
    const placeInput = document.getElementById('place-input');
    const nearbyPlacesList = document.getElementById('nearby-places');
    const spinner = document.getElementById("spinner");
    let map;
    let marker;

    spinner.classList.add("hidden");

    // Initialize the map
    map = new google.maps.Map(document.getElementById('map'), {
        zoom: 8,
        center: { lat: 37.7749, lng: -122.4194 }  // Default center: San Francisco
    });

    // Geolocation function
    const findNearbyPlaces = (lat, lng) => {
        map.setCenter({ lat: lat, lng: lng });
        map.setZoom(14);

        if (marker) marker.setMap(null);
        marker = new google.maps.Marker({
            position: { lat: lat, lng: lng },
            map: map
        });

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
      splash.style.transition = 'opacity 1s';
      splash.style.opacity = 0;
      setTimeout(() => {
          splash.style.display = 'none';
          ui.classList.remove('hidden');
      }, 1000);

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

    // Event for FIND STUFF SOMEWHERE ELSE
    somewhereElseButton.addEventListener('click', () => {
        splash.style.transition = 'opacity 1s';
        splash.style.opacity = 0;
        setTimeout(() => {
            splash.style.display = 'none';
            ui.classList.remove('hidden');
            placeInput.focus();
        }, 1000);
    });

    // Autocomplete setup
    const autocomplete = new google.maps.places.Autocomplete(placeInput);
    autocomplete.addListener('place_changed', () => {
        const place = autocomplete.getPlace();
        if (!place.geometry) return;

        const location = place.geometry.location;
        findNearbyPlaces(location.lat(), location.lng());
    });
};

