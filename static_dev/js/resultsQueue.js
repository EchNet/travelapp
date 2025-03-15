import useState from "./useState.js";

const queueImpl = useState([]);

const queue = {
  enque: function(obj) {
    queueImpl.set([ ...queueImpl.value, obj ]);
  },

  deque: function () {
    return queueImpl.value.shift();
  },

  addListener: function(listener) {
    queueImpl.addChangeListener(listener);
  }
};

export default queue;
