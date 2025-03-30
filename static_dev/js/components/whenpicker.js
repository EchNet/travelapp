// whenpicker.js

function initWhenPicker(app) {
  const TODAY = "today";
  const TOMORROW = "tomorrow";

  const spinner = document.querySelector("#date-picker .spinner");
  const buttons = document.querySelectorAll("#when-button-group button");
  const dateDisplay = document.getElementById("date-display");
  const anotherDayButton = document.getElementById("another-day-button");
  const datePickerAnchor = document.getElementById("date-picker-anchor");

  const when = app.Model.dictionary[app.Model.WHEN];
  const selectedDate = app.Model.dictionary[app.Model.SELECTED_DATE];

  const formatDate = (date) => (
    date.toLocaleDateString("en-US", { weekday: 'long', month: 'long', day: 'numeric' })
  );

  const selectButton = (button) => {
    buttons.forEach(btn => btn.classList.remove("active"));
    button.classList.add("active");
  };

  // Set initial values based on most recent inputs.
  switch (when.value) {
  case TODAY:
    selectedDate.set(new Date());
    dateDisplay.textContent = "";
    break;
  case TOMORROW:
    selectedDate.set(new Date().getDate() + 1);
    dateDisplay.textContent = "";
    selectButton(document.querySelector("#when-button-group button[data-value='tomorrow']"));
    break;
  default:
    if (!when.value || selectedDate.value instanceof Date && selectedDate.value < new Date()) {
      when.set(TODAY);
      selectedDate.set(new Date());
    }
    else {
      dateDisplay.textContent = formatDate(selectedDate.value);
      selectButton(document.querySelector("#when-button-group button:not([data-value])"));
    }
  }

  let initialized = false;

  const initialize = () => {
    initialized = true;

    const selectAnotherDay = (date, show) => {
      selectedDate.set(date);
      const formattedDate = formatDate(date);
      when.set(formattedDate);
      dateDisplay.textContent = formattedDate;
    };

    const handleButtonClick = (button) => {
      selectButton(button);

      const value = button.getAttribute("data-value");
      let date = new Date();
      switch (value) {
      case TODAY:
        when.set(value);
        break;
      case TOMORROW:
        date.setDate(date.getDate() + 1);
        when.set(value);
        break;
      default:
        date = null;
        when.set("")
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

  const open = () => {
    if (!initialized) {
      const datepicker = app.Resources.dictionary[app.Resources.DATE_PICKER];
      if (!datepicker.isReady) {
        spinner.classList.remove("hidden");
      }
      datepicker.whenReady(() => {
        spinner.classList.add("hidden");
        initialize();
      });
    }
  };

  const close = () => {
    spinner.classList.add("hidden");
  };

  return {
    open, close
  }
}

export default initWhenPicker;
