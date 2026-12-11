import test from "node:test";
import assert from "node:assert/strict";

import worker from "../../src/worker.js";

test("non-API requests are forwarded to the static asset binding", async () => {
  const input = new Request("https://example.test/js/main.js");
  let forwarded;
  const expected = new Response("module", { status: 200 });
  const env = {
    ASSETS: {
      fetch(request) {
        forwarded = request;
        return expected;
      },
    },
  };

  const response = await worker.fetch(input, env);
  assert.equal(forwarded, input);
  assert.equal(response, expected);
  assert.equal(await response.text(), "module");
});
