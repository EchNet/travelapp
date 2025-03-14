(function() {

  // Model

  const selectedDate = useState(new Date());
  const selectedPlace = useState();
  const searchResults = useState([]);

  // Initialize Date Picker

  const initializeDatePicker = () => {

    const spinner = document.querySelector("#date-picker .spinner");
    spinner.classList.remove("hidden");

    const whenFlatpickrLoaded = (callback) => {
      if (window.flatpickrLoaded) {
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
        selectedDate = date;
        dateDisplay.textContent = "";
      };

      buttons.forEach(button => {
        button.addEventListener("click", (e) => handleButtonClick(e.target));
      });

      anotherDayButton.addEventListener("click", () => {
        flatpickr(datePickerAnchor, {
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

  // Initialize Date Picker

  const initializePlacePicker = () => {

    const mapDiv = document.querySelector("#place-picker .map");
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
      spinner.classList.add("hidden");
      mapDiv.classList.remove("hidden");

      const map = new google.maps.Map(mapDiv, { zoom: 8 });

      let marker;

      const showPlace = (coords) => {
        const { lat, lng } = coords;
        map.setCenter({ lat, lng });
        map.setZoom(14);
        if (marker) marker.setMap(null);
        marker = new google.maps.Marker({
          position: { lat: lat, lng: lng },
          map: map
        });
      };

      // Autocomplete setup
      const placeInput = document.querySelector("#place-picker input[type='text']");
      const autocomplete = new google.maps.places.Autocomplete(placeInput);
      autocomplete.addListener("place_changed", () => {
        const place = autocomplete.getPlace();
        if (place.geometry) {
          const location = place.geometry.location;
          const lat = location.lat();
          const lng = location.lng();
          showPlace({ lat, lng });
        }
      });

      return {
        showPlace
      };
    };

    const go = () => {
      let autocomplete = null;

      const tryAgain = () => {
        if (!autocomplete && window.googleMapsLoaded) {
          autocomplete = buildAutocomplete();
        }
        if (autocomplete && window.geolocation) {
          autocomplete.showPlace(window.geolocation);
          return true;
        }
      };

      if (!tryAgain()) {
        if (!window.googleMapsLoaded) {
          window.addEventListener("googleMapsLoaded", tryAgain, { once: true });
        }
        if (!window.geolocation) {
          whenGeolocationLoaded(tryAgain);
        }
      }
    };
    go();
  };

  // Initialize Go Button.

  const initializeGoButton = () => {
    const goButton = document.getElementById("go-button");
    const spinner = document.querySelector("#go-div .spinner");

    const enableOrDisableGoButton = () => {
      goButton.disabled = !!selectedDate.value || !!selectedPlace.value;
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
          searchResults.set(data);
          spinner.classList.add("hidden");
          navigate(RESULTS);
        });
    };

    goButton.addEventListener("click", () => {
      findNearbyPlaces(selectedPlace.value.lat, selectedPlace.value.lng);
    });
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
})
