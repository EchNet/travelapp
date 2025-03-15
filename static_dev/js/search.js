import { selectedDate, selectedPlace } from "./model.js";
import resultsQueue from "./resultsQueue.js";

function loadSearchView() {

  // Initialize Date Picker

  const initializeDatePicker = () => {

    const spinner = document.querySelector("#date-picker .spinner");
    spinner.classList.remove("hidden");

    const whenFlatpickrLoaded = (callback) => {
      if (window.flatpickr) {
        callback();
      }
      else {
        window.addEventListener("flatpickrLoaded", () => {
          callback();
        })
      }
    };

    const initialize = () => {
      const buttons = document.querySelectorAll("#when-button-group button");
      const dateDisplay = document.getElementById("date-display");
      const anotherDayButton = document.getElementById("another-day-button");
      const datePickerAnchor = document.getElementById("date-picker-anchor");

      const formatDate = (date) => (
        date.toLocaleDateString("en-US", { weekday: 'long', month: 'long', day: 'numeric' })
      );

      const selectAnotherDay = (date, show) => {
        dateDisplay.textContent = formatDate(date);
        selectedDate.set(date);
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
        selectedDate.set(date);
        dateDisplay.textContent = "";
      };

      buttons.forEach(button => {
        button.addEventListener("click", (e) => handleButtonClick(e.target));
      });

      anotherDayButton.addEventListener("click", () => {
        window.flatpickr(datePickerAnchor, {
            minDate: "today",
            maxDate: new Date(new Date().setDate(new Date().getDate() + 30)),
            onClose: function() { datePickerAnchor.blur(); },
            onChange: selectedDates => selectAnotherDay(selectedDates[0]),
            static: true,
            appendTo: document.body,
            position: "below"
        }).open();
      });
    };

    whenFlatpickrLoaded(() => {
      spinner.classList.add("hidden");
      initialize();
    });
  };

  // Initialize Place Picker

  const initializePlacePicker = () => {

    const spinner = document.querySelector("#place-picker .spinner");

    spinner.classList.remove("hidden");

    const whenGeolocationLoaded = (callback) => {
      if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
            (position) => {
              const lat = position.coords.latitude;
              const lng = position.coords.longitude;
              window.geolocation = { lat, lng };
              callback(window.geolocation);
            },
            (error) => {
              // Unable to find location.  TODO: make a visible message.
              window.geolocation = error;
              callback();
            }
        );
      }
      else {
        // Geolocation not supported.
        window.geolocation = new Error("Geolocation is not supported.");
        callback();
      }
    };

    const buildAutocomplete = () => {
      const mapDiv = document.querySelector("#place-picker .map");
      const placeInput = document.querySelector("#place-picker input[type='text']");

      // Select text on focus in.
      placeInput.addEventListener("focus", function() { this.select(); });

      const map = new google.maps.Map(mapDiv, {
        mapId: window.GOOGLE_MAP_ID,
        zoom: 8
      });
      mapDiv.classList.remove("hidden");

      const onPlaceSelection = () => {
        const place = autocomplete.getPlace();
        if (place.geometry) {
          const location = place.geometry.location;
          const lat = location.lat();
          const lng = location.lng();
          zoomAndMark({ lat, lng });
          selectedPlace.set({ lat, lng });
        }
      };

      // Autocomplete setup
      const autocomplete = new google.maps.places.Autocomplete(placeInput);
      autocomplete.addListener("place_changed", onPlaceSelection);

      // Marker logic.
      let marker;

      const zoomAndMark = (coords) => {
        map.setCenter(coords);
        map.setZoom(14);
        clearMark();
        marker = new google.maps.marker.AdvancedMarkerElement({
          map: map,
          position: coords,
          title: "Drag to reposition"
        });
      };

      const clearMark = () => {
        if (marker) marker.setMap(null);
      };

      placeInput.addEventListener("input", clearMark);

      const showPlaceName = (newValue) => {
        if (newValue && !placeInput.value) {
          placeInput.value = newValue;
        }
      };

      return {
        zoomAndMark,
        showPlaceName
      };
    };

    const kickOffReverseGeo = (callback) => {
      fetch("/api/revgeo", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ latitude: selectedPlace.value.lat , longitude: selectedPlace.value.lng })
      })
      .then((response) => response.json())
      .then((data) => {
        callback(data.display_name);
      })
      .catch((e) => {
        console.error(e);
        callback();
      })
    };

    const init = () => {
      const autocomplete = buildAutocomplete();
      if (typeof window.geolocation.lat === "number" && typeof window.geolocation.lng === "number") {
        autocomplete.zoomAndMark(window.geolocation);
        selectedPlace.set(window.geolocation);
        kickOffReverseGeo((placeName) => {
          autocomplete.showPlaceName(placeName);
          finish();
        })
      }
      else {
        finish();
      }
    };

    const finish = () => {
      spinner.classList.add("hidden");
    };

    whenGeolocationLoaded(() => {
      if (window.googleMapsLoaded) {
        init();
      }
      else {
        window.addEventListener("googleMapsLoaded", init, { once: true });
      }
    });
  };

  // Initialize Go Button.

  const initializeGoButton = () => {
    const goButton = document.getElementById("go-button");
    const spinner = document.querySelector("#go-button-box .spinner");

    const enableOrDisableGoButton = () => {
      goButton.disabled = !selectedDate.value || !selectedPlace.value;
    };

    enableOrDisableGoButton();

    selectedDate.addChangeListener(enableOrDisableGoButton);
    selectedPlace.addChangeListener(enableOrDisableGoButton);

    // Geolocation function
    const findNearbyPlaces = (lat, lng) => {
      spinner.classList.remove("hidden");

      fetch(`/api/pois?latitude=${lat}&longitude=${lng}`)
        .then(response => response.json())
        .then(data => {
          data.forEach(place => {
            if (place.pageid) {
              place.href = `https://en.wikipedia.org/?curid=${place.pageid}`;
            }
          })
          spinner.classList.add("hidden");
          transmitSearchResults(data);
        });
    };

    goButton.addEventListener("click", () => {
      findNearbyPlaces(selectedPlace.value.lat, selectedPlace.value.lng);
    });
  };

  const transmitSearchResults = (searchResults) => {
    if (searchResults && searchResults.length) {
      const interval = setInterval(() => {
        const obj = searchResults.shift();
        resultsQueue.enque(obj);
        if (searchResults.length === 0) {
          clearInterval(interval);
        }
      }, 1200);
    }
  };

  // Execute.

  try {
    initializeDatePicker();
  }
  catch (e) {
    console.error("While initializing date picker", e);
  }

  try {
    initializePlacePicker();
  }
  catch (e) {
    console.error("While initializing place picker", e);
  }

  try {
    initializeGoButton();
  }
  catch (e) {
    console.error("While initializing go button", e);
  }
}

export default loadSearchView;
