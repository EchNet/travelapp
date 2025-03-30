// geolocation.js

function initGeolocation() {

  const getCurrentPosition = () => {
    return new Promise((resolve, reject) => {
      if (!navigator.geolocation) {
        return reject(new Error("Geolocation API not available"));
      }
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude: lat, longitude: lng } = position.coords;
          resolve({ lat, lng });
        },
        (error) => {
          reject(new Error(`Geolocation failed: ${error.message}`));
        }
      );
    });
  };

  return {
    getCurrentPosition
  };
}

export default initGeolocation;
