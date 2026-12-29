// @vitest-environment node
import { expect, test } from "vitest";
import config, { CSP } from "../vite.config.js";
import { API } from "./api.js";

const directive = name => CSP.split("; ").find(d => d.startsWith(`${name} `)).split(" ").slice(1);

test("the policy allows exactly the hosts the app calls", () => {
  expect(directive("connect-src").sort()).toEqual(Object.values(API).map(u => new URL(u).origin).sort());
  expect(directive("default-src")).toEqual(["'self'"]);
  expect(CSP).not.toContain("unsafe");
});

test("the policy is written into the built page", () => {
  const plugin = config.plugins.flat().find(p => p.name === "csp-meta");
  expect(plugin.apply).toBe("build");
  expect(plugin.transformIndexHtml()[0].attrs.content).toBe(CSP);
});
