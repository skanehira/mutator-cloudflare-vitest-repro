import { count } from "./generated/many";

export default {
  fetch() {
    return new Response(String(count()));
  },
};
