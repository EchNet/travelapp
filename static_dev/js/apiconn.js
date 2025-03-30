// apiconn.js

/**
 * Given { lat, lng }, come up with a place name.
 */
export function reverseGeocode(params) {
  return fetch('/api/revgeo', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(params)
  }).then(response => {
    if (!response.ok) {
      return Promise.reject(new Error(`Request failed with status ${response.status}`));
    }
    return response.json();
  }).then(revgeoData => {
    const components = [];
    const address = revgeoData.address;
    if (address) {
      if (address.city) {
        components.push(address.city);
        if (address.state) {
          components.push(address.state);
          if (address.country_code) {
            components.push(address.country_code.toUpperCase())
          }
        }
        else if (address.country) {
          components.push(address.country);
        }
      }
    }
    return components.length ? components.join(", ") : "";
  });
}

/**
 * Given { lat, lng }, open a stream of activities from the API server.
 */
export function openActivityStream(params) {
  return fetch('/api/ao', { 
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(params)
  }).then(response => {
    if (!response.ok) {
      return Promise.reject(new Error(`Request failed with status ${response.status}`));
    }
    return response.json();
  }).then(asData => asData.stream_id);
}

/**
 * Read available data from an activity stream.
 */
export function readActivityStream(streamId) {
  return fetch(`/api/ar/${streamId}`).then(response => {
    if (!response.ok) {
      return Promise.reject(new Error(`Request failed with status ${response.status}`));
    }
    return response.json();
  });
}
