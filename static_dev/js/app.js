// app.js

import initViews from "./views.js";
import initModel from "./model.js";
import initNavigation from "./navigation.js";
import initResources from "./resources.js";

window.addEventListener("pageshow", () => {

  const app = {};

  app.Resources = initResources();
  app.Model = initModel(app);
  app.Views = initViews(app);
  app.Navigation = initNavigation(app);
  app.Navigation.renderLocation()

  window.TravelApp = app;
});
