import { readActivityStream } from "./apiconn.js";

/****
  Do this on back end:
  place.href = `https://en.wikipedia.org/?curid=${place.pageid}`;
****/

const EVENT_TYPES = [ "reset", "metaready", "dataready", "error" ];

const queue = (function() {
  const beacon = new EventTarget();
  let streamId = null;
  let interval = null;
  let queueImpl = [];

  const enqueueAll = (list) => {
    if (list?.length) {
      queueImpl = [ ...queueImpl, ...list ];
      return list.length;
    }
  };

  const dequeue = () => (
    queueImpl.shift()
  );

  const addEventListener = (listener, options) => (
    EVENT_TYPES.forEach((type) => beacon.addEventListener(type, listener, options))
  );

  const prime = (newStreamId) => {
    let fetching = false;
    const oldStreamId = streamId;
    streamId = newStreamId;

    beacon.dispatchEvent(new CustomEvent("reset", { details: { newStreamId, oldStreamId }}));

    const continuePolling = () => {
      if (!fetching) {
        fetching = true;
        readActivityStream(streamId)
          .then(({ activities, final }) => {
            fetching = false;
            beacon.dispatchEvent(new CustomEvent("metaready"));
            if (enqueueAll(activities)) {
              beacon.dispatchEvent(new CustomEvent("dataready", { details: { activities, final }}));
              if (final) {
                pause();
              }
            }
          })
          .catch((error) => {
            fetching = false;
            beacon.dispatchEvent(new CustomEvent("error", { details: { error } }));
            pause();
          });
      }
    };

    interval = setInterval(continuePolling, 5 * 1000);
    continuePolling();
  };

  const pause = () => {
    clearInterval(interval);
  };

  const resume = () => {
  };

  const obj = {
    addEventListener,
    pause,
    resume,
    dequeue,
    prime
  };
  Object.defineProperty(obj, "value", {
    streamId: function() {
      return streamId;
    }
  });
  return obj;
})();

export default queue;
