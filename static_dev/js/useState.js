
/**
 * Construct a bindable variable.
 */
function useState(initialValue) {
  const EVENT_TYPE = "valueChanged";
  let value = initialValue;
  const beacon = new EventTarget();
  const it = {
    set: (newValue) => {
      if (value !== newValue) {
        const oldValue = value;
        value = newValue;
        beacon.dispatchEvent(new Event(EVENT_TYPE, { target: it }));
      }
    },
    addChangeListener: (listener, options) => {
      beacon.addEventListener(EVENT_TYPE, listener, options);
    }
  };
  Object.defineProperty(it, "value", {
    get: function() {
      return value;
    }
  });
  return it;
}

export default useState;
