
/******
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

