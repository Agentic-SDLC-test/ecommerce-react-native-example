import React from "react";
import renderer, { act } from "react-test-renderer";
import ReviewListItem from "../components/ReviewListItem";

const base = {
  _id: "r1",
  productId: "p1",
  user: { _id: "u1", name: "John Doe" },
  rating: 5,
  comment: "Great",
  verifiedPurchase: true,
  createdAt: "2024-01-20T12:00:00.000Z",
  updatedAt: "2024-01-20T12:00:00.000Z",
};

describe("ReviewListItem", () => {
  it("shows the Verified Purchase badge when verifiedPurchase is true", () => {
    let tree;
    act(() => {
      tree = renderer.create(<ReviewListItem review={base} />);
    });
    expect(JSON.stringify(tree.toJSON())).toContain("Verified Purchase");
    expect(JSON.stringify(tree.toJSON())).toContain("Great");
  });

  it("omits the badge when verifiedPurchase is false", () => {
    let tree;
    act(() => {
      tree = renderer.create(<ReviewListItem review={{ ...base, verifiedPurchase: false }} />);
    });
    expect(JSON.stringify(tree.toJSON())).not.toContain("Verified Purchase");
  });
});
