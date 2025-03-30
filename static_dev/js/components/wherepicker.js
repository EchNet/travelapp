// wherepicker.js

import initAutocomplete from "./autocomplete.js";
import { reverseGeocode } from "../apiconn.js";

function initWherePicker(app) {
  const spinner = document.querySelector("#place-picker .spinner");

  const gplacesResource = app.Resources.dictionary[app.Resources.GPLACES];
  const geolocationResource = app.Resources.dictionary[app.Resources.GEOLOCATION];

  const selectedPlace = app.Model.dictionary[app.Model.SELECTED_PLACE];
  const where = app.Model.dictionary[app.Model.WHERE];

  let autocomplete;
  let gplacesListening = false;

  const open = () => {
    if (!autocomplete) {
      // Autocomplete component requires Google Places API.
      if (gplacesListening) {
        spinner.classList.remove("hidden");
      }
      else if (gplacesResource.isReady) {
        autocomplete = initAutocomplete(app);
      }
      else {
        spinner.classList.remove("hidden");
        gplacesResource.whenReady(() => {
          autocomplete = initAutocomplete(app);
          spinner.classList.add("hidden");
        });
      }
    }

    if (!selectedPlace.value) {
      // If no places has yet been selected, autoselect the user's current position.
      geolocationResource.getCurrentPosition()
        .then(place => {
          if (!selectedPlace.value) {
            selectedPlace.set(place);
            autocomplete.zoomAndMark(place);
            reverseGeocode(selectedPlace.value)
              .then(placeName => {
                if (!where.value) {
                  where.set(placeName);
                  autocomplete.showPlaceName(placeName);
                }
              });
          }
        })
        .catch(error => {
          console.error(error);
        });
    }
  };
  
  const close = () => {
    spinner.classList.add("hidden");
  };

  return { open, close };
}

export default initWherePicker;
