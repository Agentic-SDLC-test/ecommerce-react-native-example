import React from "react";
import renderer, { act } from "react-test-renderer";
import RatingSummary from "../components/RatingSummary";

const texts = (tree) => JSON.stringify(tree.toJSON());

describe("RatingSummary", () => {
  it("shows the empty state when there are no reviews", () => {
    let tree;
    act(() => {
      tree = renderer.create(
        <RatingSummary summary={{ average: 0, count: 0, distribution: {} }} />
      );
    });
    expect(texts(tree)).toContain("No reviews yet");
  });

  it("shows the average with one decimal, the count and the distribution", () => {
    const summary = { average: 4, count: 4, distribution: { 1: 0, 2: 0, 3: 1, 4: 1, 5: 2 } };
    let tree;
    act(() => {
      tree = renderer.create(<RatingSummary summary={summary} />);
    });
    const root = tree.root;
    expect(root.findByProps({ testID: "rating-summary-average" }).props.children).toBe("4.0");
    expect(root.findByProps({ testID: "rating-summary-bar-5" }).props.style).toEqual(
      expect.arrayContaining([expect.objectContaining({ width: "50%" })])
    );
    expect(root.findByProps({ testID: "rating-summary-bar-count-3" }).props.children).toBe(1);
  });
});
