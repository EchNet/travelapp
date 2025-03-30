// gocontrol.js

import { openActivityStream } from "../apiconn.js";

function initGoControl(app) {
  const goButton = document.getElementById("go-button");
  const spinner = document.querySelector("#go-button-box .spinner");

  const selectedDate = app.Model.dictionary[app.Model.SELECTED_DATE];
  const selectedPlace = app.Model.dictionary[app.Model.SELECTED_PLACE];
  const where = app.Model.dictionary[app.Model.WHERE];

  const enableOrDisableGoButton = () => {
    goButton.disabled = !selectedDate.value || !selectedPlace.value || !where.value;
  };
  enableOrDisableGoButton();

  selectedDate.addChangeListener(enableOrDisableGoButton);
  selectedPlace.addChangeListener(enableOrDisableGoButton);
  where.addChangeListener(enableOrDisableGoButton);

  // Go button action.
  goButton.addEventListener("click", () => {

    spinner.classList.remove("hidden");

    openActivityStream(selectedPlace.value)
      .then(streamId => {
        spinner.classList.add("hidden");
        app.Navigation.navigate(app.Views.RESULTS, streamId)
      })
      .catch(e => {
        console.error(e);
      });
  });

  const open = () => {};
  const close = () => { spinner.classList.add("hidden"); };

  return { open, close };
}

export default initGoControl;
