// autocomplete.js

function initAutocomplete(app) {
  const placeInput = document.querySelector("#place-picker input[type='text']");
  const mapDiv = document.querySelector("#place-picker .map");

  const where = app.Model.dictionary[app.Model.WHERE];
  const selectedPlace = app.Model.dictionary[app.Model.SELECTED_PLACE];

  // Select text on focus in.
  placeInput.addEventListener("focus", function() { this.select(); });

  const map = new google.maps.Map(mapDiv, {
    mapId: window.GOOGLE_MAP_ID,
    zoom: 8
  });
  mapDiv.classList.remove("hidden");

  // Autocomplete setup
  const autocomplete = new google.maps.places.Autocomplete(placeInput);
  autocomplete.addListener("place_changed", () => {
    const place = autocomplete.getPlace();
    if (place.geometry) {
      const location = place.geometry.location;
      const newSelectedPlaceValue = {
        lat: location.lat(),
        lng: location.lng()
      };
      zoomAndMark(newSelectedPlaceValue);
      selectedPlace.set(newSelectedPlaceValue);
    }
    console.log(place);
    where.set(place.formatted_address || "");
  });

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
    if (!placeInput.value) {
      placeInput.value = newValue || "";
      where.set(newValue || "");
    }
  };

  return {
    zoomAndMark,
    showPlaceName
  };
}

export default initAutocomplete;
