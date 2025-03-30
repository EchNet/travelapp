// useState.js

function isDate(obj) {
  return obj instanceof Date && !isNaN(obj);
}

function isIsoDateString(str) {
  const isoRegex = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?Z$/;
  return isoRegex.test(str) && !isNaN(Date.parse(str));
}

function parseAsJson(str) {
  try {
    return JSON.parse(str);
  }
  catch (e) {
    console.error(e);
  }
}

/**
 * Construct a bindable variable.
 */
function useState(initialValue, persistenceKey) {
  const EVENT_TYPE = "valueChanged";

  const restore = () => {
    if (persistenceKey) {
      const lsVal = localStorage.getItem(persistenceKey);
      if (lsVal) {
        return isIsoDateString(lsVal) ? new Date(lsVal) : parseAsJson(lsVal);
      }
    }
    return initialValue;
  };

  let value = restore();

  const beacon = new EventTarget();

  const save = () => {
    if (persistenceKey) {
      const str = isDate(value) ? value.toISOString() : JSON.stringify(value);
      localStorage.setItem(persistenceKey, str);
    }
  };

  const createWrapper = () => {

    const setState = (newValue) => {
      if (value !== newValue) {
        const oldValue = value;
        value = newValue;
        save();
        beacon.dispatchEvent(new CustomEvent(EVENT_TYPE, { detail: { newValue, oldValue } }));
      }
    };

    const addChangeListener = (listener, options) => {
      beacon.addEventListener(EVENT_TYPE, listener, options);
    };

    const obj = {
      set: setState,
      addChangeListener: addChangeListener
    };
    Object.defineProperty(obj, "value", {
      get: function() {
        return value;
      }
    });
    return obj;
  };

  return createWrapper();
}

export default useState;
