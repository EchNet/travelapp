// datepicker.js

function initDatePickerResource() {
  // Implementation is based on flatpickr.
  // Script resource is loaded by page.

  document.getElementById("flatpickr-script").onload = function() {
    window.dispatchEvent(new Event("flatpickrLoaded"));
  };

  const isReady = () => !!window.flatpickr;

  const whenReady = (callback) => {
    if (isReady()) {
      callback();
    }
    else {
      window.addEventListener("flatpickrLoaded", () => {
        callback();
      })
    }
  };

  const obj = { whenReady };
  Object.defineProperty(obj, "isReady", { get: isReady });
  return obj;
}

export default initDatePickerResource;
