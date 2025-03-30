import resultsQueue from "../resultsQueue.js";

function initResultsView(app) {

  const container = document.getElementById("results-container");
  const header = document.getElementById("results-header");
  const whenSpan = header.querySelector("span[data-value='when']")
  const whereSpan = header.querySelector("span[data-value='where']")
  const spinner = header.querySelector(".spinner");

  app.Model.bind("when", (when) => (
    whenSpan.textContent = [ "today", "tomorrow" ].includes(when) ? when : `on ${when}`
  ));

  app.Model.bind("where", (where) => {
    whereSpan.textContent = where;
  });

  resultsQueue.addEventListener((event) => {
    switch (event.type) {
    case "reset":
      spinner.classList.remove("hidden");
      break;
    case "metaready":
      spinner.classList.add("hidden");
      break;
    case "dataready":
      emptyQueue();
      break;
    case "error":
      showError(event);
      break;
    }
  });

  function emptyQueue() {
    for (var item = null; (item = resultsQueue.dequeue()) != null; ) {
      putTile(item);
    }
  }

  const showError = (e) => {
    console.error(e);
    const tile = document.createElement("p");
    tile.textContent = `Error: ${JSON.stringify(e)}`;
    container.appendChild(tile);
  };

  const putTile = (item) => {
    const { name, vicinity } = item;
    const types = item.types?.length ? item.types : [];
    const isPark = types.includes("park");

    const tile = document.createElement("div");
    tile.classList.add("tile");

    const titleElem = document.createElement("h3");
    titleElem.textContent = name;

    const vicinityElem = document.createElement("h4");
    vicinityElem.textContent = vicinity;

    tile.appendChild(titleElem);
    tile.appendChild(vicinityElem);
    container.appendChild(tile);
  };

  const getRandomColor = () => {
    return "#6fcffc";
  };

  const open = () => {
    const streamId = app.Navigation.getUrlArg();
    if (!streamId) {
      throw new Error("No stream ID?");
    }

    if (streamId === resultsQueue.streamId) {
      resultsQueue.resume();
    }
    else {
      resultsQueue.prime(streamId);
    }
  };

  const close = () => {
    resultsQueue.pause();
  };

  return {
    open, close
  }
}

export default initResultsView;
