// navigation.js

function initNavigation(app) {

  let currentViewId;

  const effectTransition = (newViewId) => {
    const activeViewElement = document.querySelector(".view-container.active");
    if (activeViewElement) {
      activeViewElement.classList.remove("active");
      activeViewElement.classList.add("fading");
      setTimeout(() => {
        activeViewElement.classList.remove("fading");
        activeViewElement.classList.add("hidden");
      }, 1100); // Match the transition duration.
    }
    const newViewElement = document.querySelector(`.view-container.${newViewId}`);
    if (!newViewElement) {
      throw new Error(`No view element found for ${newViewId}`);
    }
    newViewElement.classList.remove("hidden");
    newViewElement.classList.add("active");
  };

  const innerNavigate = (newViewId) => {
    if (newViewId !== currentViewId) {
      app.Views.dictionary[newViewId].open()
      if (currentViewId) {
        app.Views.dictionary[currentViewId].close()
      }
      effectTransition(newViewId);
      currentViewId = newViewId;
    }
  };

  const navigate = (newViewId, arg) => {
    if (!app.Views.dictionary[newViewId]) {
      throw Error(`Invalid view id: ${newViewId}`);
    }
    let url = "/app";
    if (newViewId !== app.Views.SPLASH) {
      url = `${url}/${newViewId}`;
      if (arg) {
        url = `${url}/${arg}`;
      }
    }
    history.pushState({}, "", url);
    innerNavigate(newViewId);
  };

  const getUrlArg = () => {
    const parts = window.location.pathname.split('/').filter(Boolean);
    return parts.length >= 3 ? parts[parts.length - 1] : null;
  };

  const getLocationViewId = () => {
    const pathComps = window.location.pathname.split("/");
    return (pathComps.length > 2 && pathComps[1] === "app" && pathComps[2]) || app.Views.SPLASH;
  };

  const renderLocation = () => {
    const viewId = getLocationViewId();
    innerNavigate(viewId);
  };

  document.body.addEventListener("click", (event) => {
    const targetNavState = event.target.getAttribute("data-nav");
    if (targetNavState) {
      event.preventDefault();
      navigate(targetNavState);
    }
  });

  window.addEventListener("popstate", renderLocation);

  return {
    getUrlArg,
    navigate,
    renderLocation
  };
}

export default initNavigation;
