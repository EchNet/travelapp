// Model

import useState from "./useState.js";

export const selectedDate = useState(new Date());  // Raw Date
export const selectedPlace = useState();  // Google Place object
export const where = useState("", "where"); // Formatted
export const when = useState("", "when"); // Formatted
