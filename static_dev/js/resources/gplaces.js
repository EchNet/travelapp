// gplaces.js

function initGooglePlacesResource() {
  // Google Places API

  const isReady = () => !!window.googleMapsLoaded;

  const whenReady = (callback) => {
    if (isReady()) {
      callback();
    }
    else {
      window.addEventListener("googleMapsLoaded", () => {
        callback();
      }, { once: true });
    }
  };

  const obj = { whenReady };
  Object.defineProperty(obj, "isReady", { get: isReady });
  return obj;
}

export default initGooglePlacesResource;
