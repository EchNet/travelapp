// Model

import useState from "./useState.js";

function initModel(app) {

  const SELECTED_DATE = "selectedDate";
  const SELECTED_PLACE = "selectedPlace";
  const WHEN = "when";
  const WHERE = "where";

  const dictionary = {
    [SELECTED_DATE]: useState(new Date(), SELECTED_DATE), // Raw Date
    [SELECTED_PLACE]: useState(),       // lat, lng
    [WHERE]: useState(""),              // Formatted
    [WHEN]: useState("today", WHEN)     // Formatted
  };

  const bind = (key, callback) => {
    const state = dictionary[key];
    if (!state) {
      throw Error(`Bad model key: ${key}`);
    }
    callback(state.value);
    state.addChangeListener(({ detail: { newValue } }) => callback(newValue));
  };

  return {
    bind,
    dictionary,
    SELECTED_DATE,
    SELECTED_PLACE,
    WHEN,
    WHERE,
  }
}

export default initModel;
