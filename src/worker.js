import { handleVerdict } from "./routes/verdict.js";

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === "/api/verdict") return handleVerdict(request, env);
    return env.ASSETS.fetch(request);
  },
};
