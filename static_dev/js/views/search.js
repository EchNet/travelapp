// search.js

import { openActivityStream } from "../apiconn.js";
import initWhenPicker from "../components/whenpicker.js";
import initWherePicker from "../components/wherepicker.js";
import initGoControl from "../components/gocontrol.js";

function initSearchView(app) {

  const whenPicker = initWhenPicker(app);
  const wherePicker = initWherePicker(app);
  const goControl = initGoControl(app);

  const open = () => {
    whenPicker.open();
    wherePicker.open();
    goControl.open();
  };

  const close = () => {
    whenPicker.close();
    wherePicker.close();
    goControl.close();
  };

  return {
    open, close
  }
}

export default initSearchView;
