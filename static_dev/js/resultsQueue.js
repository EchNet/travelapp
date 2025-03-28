import useState from "./useState.js";

/****
  Do this on back end:
  place.href = `https://en.wikipedia.org/?curid=${place.pageid}`;
****/

const queue = (function() {
  const queueImpl = useState([]);
  const errorImpl = useState();

  const enqueueAll = (list) => (
    list?.length && queueImpl.set([ ...queueImpl.value, ...list ])
  );

  const dequeue = () => (
    queueImpl.value.shift()
  );

  const addQueueListener = (listener) => (
    queueImpl.addChangeListener(listener)
  );

  const addErrorListener = (listener) => (
    errorImpl.addChangeListener(listener)
  );

  const prime = () => {
    queueImpl.set([]);
    errorImpl.set(null);
  };

  const poll = (readUrl) => {
    let interval = null;
    let fetching = false;

    const terminatePoll = () => {
      clearInterval(interval);
    };

    const continuePolling = () => {
      fetching = true;
      fetch(readUrl)
        .then(response => response.json())
        .then(data => {
          enqueueAll(data.activities);
          readUrl = data.read_url;
          if (data.final) {
            terminatePoll();
          }
          fetching = false;
        })
        .catch((e) => {
          showError(e);
          terminatePoll();
          fetching = false;
        })
    };

    interval = setInterval(continuePolling, 5 * 1000);

    continuePolling();
  };

  const showError = (e) => {
    console.error(e);
    errorImpl.set(e);
  };

  return {
    addQueueListener,
    addErrorListener,
    dequeue,
    prime,
    poll,
    showError
  }
})();

export default queue;
