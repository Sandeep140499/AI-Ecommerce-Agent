
import {
  describe,
  it,
  expect,
  beforeEach,
  afterEach,
  vi,
} from "vitest";

import {
  mkdtemp,
  rm,
  readFile,
  writeFile,
  readdir,
} from "node:fs/promises";

import path from "node:path";
import os from "node:os";

vi.mock("../src/config.js", () => ({
  config: {
    outputDir: "",
  },
}));

import { config } from "../src/config.js";

import {
  loadCheckpoint,
  saveCheckpoint,
} from "../src/utils/checkpoint.js";

describe("Checkpoint Utility", () => {
  let directory: string;

  beforeEach(async () => {
    directory = await mkdtemp(
      path.join(os.tmpdir(), "ai-agent-test-")
    );

    config.outputDir = directory;
  });

  afterEach(async () => {
    await rm(directory, {
      recursive: true,
      force: true,
    });
  });

  it("returns null when checkpoint does not exist", async () => {
    const result = await loadCheckpoint(
      "missing.json"
    );

    expect(result).toBeNull();
  });

  it("saves checkpoint data successfully", async () => {
    const data = {
      totalProducts: 25,
      successful: 25,
      failed: 0,
    };

    await saveCheckpoint(
      "products.json",
      data
    );

    const saved = JSON.parse(
      await readFile(
        path.join(directory, "products.json"),
        "utf-8"
      )
    );

    expect(saved).toEqual(data);
  });

  it("loads previously saved checkpoint", async () => {
    const data = {
      sku: "BM349936",
      status: "completed",
    };

    await saveCheckpoint(
      "product.json",
      data
    );

    const result = await loadCheckpoint<
      typeof data
    >("product.json");

    expect(result).toEqual(data);
  });

  it("updates existing checkpoint", async () => {
    await saveCheckpoint(
      "products.json",
      { successful: 18 }
    );

    await saveCheckpoint(
      "products.json",
      { successful: 25 }
    );

    const result = await loadCheckpoint<{
      successful: number;
    }>("products.json");

    expect(result?.successful).toBe(25);
  });

  it("does not leave temporary files", async () => {
    await saveCheckpoint(
      "products.json",
      { successful: 25 }
    );

    const files = await readdir(directory);

    expect(files).toContain("products.json");

    expect(files).not.toContain(
      "products.json.tmp"
    );
  });

  it("rejects corrupted checkpoint data", async () => {
    await writeFile(
      path.join(directory, "invalid.json"),
      "{ invalid json",
      "utf-8"
    );

    await expect(
      loadCheckpoint("invalid.json")
    ).rejects.toThrow();
  });

  it("preserves successful SKU records", async () => {
    const products = [
      {
        sku: "BM349936",
        status: "completed",
      },
      {
        sku: "BM349937",
        status: "completed",
      },
    ];

    await saveCheckpoint(
      "products.json",
      { products }
    );

    const result = await loadCheckpoint<{
      products: typeof products;
    }>("products.json");

    expect(result?.products).toHaveLength(2);

    expect(result?.products).toEqual(products);
  });
});
