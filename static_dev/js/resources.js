// resources.js

import initDatePickerResource from "./resources/datepicker.js"
import initGooglePlacesResource from "./resources/gplaces.js"
import initGeolocationResource from "./resources/geolocation.js"

function initResources() {

  const DATE_PICKER = "datePicker";
  const GPLACES = "gplaces";
  const GEOLOCATION = "geolocation";

  const dictionary = {
    [DATE_PICKER]: initDatePickerResource(),
    [GPLACES]: initGooglePlacesResource(),
    [GEOLOCATION]: initGeolocationResource()
  };

  return {
    DATE_PICKER, GPLACES, GEOLOCATION, dictionary
  };
}

export default initResources;
