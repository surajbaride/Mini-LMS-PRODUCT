import type { RandomProduct } from "../services/api/public";
import { normalizeImageUrl, pickCourseImageUrl } from "../utils/courseImage";

describe("normalizeImageUrl", () => {
  it("upgrades http to https", () => {
    expect(normalizeImageUrl("http://example.com/a.png")).toBe("https://example.com/a.png");
  });

  it("prefixes protocol-relative URLs", () => {
    expect(normalizeImageUrl("//cdn.test/img.jpg")).toBe("https://cdn.test/img.jpg");
  });

  it("returns undefined for empty input", () => {
    expect(normalizeImageUrl("")).toBeUndefined();
    expect(normalizeImageUrl(null)).toBeUndefined();
  });
});

describe("pickCourseImageUrl", () => {
  it("uses normalized thumbnail when present", () => {
    const product: RandomProduct = { thumbnail: "http://x/y.png" };
    const url = pickCourseImageUrl(product, undefined);
    expect(url).toBe("https://x/y.png");
  });
});
