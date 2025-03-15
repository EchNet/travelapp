import resultsQueue from "./resultsQueue.js";

function loadResultsView() {

  const container = document.querySelector(".view-container.results section");

  const initializeResultsCollector = () => {

    function emptyQueue() {
      for (var item = null; (item = resultsQueue.deque()) != null; ) {
        putTile(item);
      }
    }

    resultsQueue.addListener(emptyQueue);
    emptyQueue();
  };

  const putTile = (item) => {
    const { id, title } = item;

    const tile = document.createElement("div");
    tile.style.width = "300px";
    tile.style.height = "300px";
    tile.style.border = `4px solid ${getRandomColor()}`;
    tile.style.display = "flex";
    tile.style.flexDirection = "column";
    tile.style.justifyContent = "center";
    tile.style.alignItems = "center";
    tile.style.textAlign = "center";
    tile.style.margin = "10px";
    tile.style.padding = "10px";
    tile.style.boxSizing = "border-box";

    const titleElem = document.createElement("h3");
    titleElem.textContent = title;

    const link = document.createElement("a");
    link.href = "http://ech.net";
    link.textContent = "View Details";
    link.style.marginTop = "10px";

    tile.appendChild(titleElem);
    tile.appendChild(link);
    container.appendChild(tile);
  };

  const getRandomColor = () => {
    return `#${Math.floor(Math.random()*16777215).toString(16)}`;
  };

  try {
    initializeResultsCollector();
  }
  catch (e) {
    console.error("While initializing results collector", e);
  }
}

export default loadResultsView;

