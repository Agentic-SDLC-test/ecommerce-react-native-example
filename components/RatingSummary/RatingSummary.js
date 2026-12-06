import { StyleSheet, Text, View } from "react-native";
import React from "react";
import { Ionicons } from "@expo/vector-icons";
import { colors } from "../../constants";

// Star icons for a rating value (supports half stars).
export const StarRow = ({ value, size = 16, testID }) => (
  <View style={styles.starRow} testID={testID}>
    {[1, 2, 3, 4, 5].map((n) => {
      let name = "star-outline";
      if (value >= n) name = "star";
      else if (value >= n - 0.5) name = "star-half";
      return <Ionicons key={n} name={name} size={size} color={colors.primary} />;
    })}
  </View>
);

// Average rating, review count and per-star distribution bars.
const RatingSummary = ({ summary }) => {
  if (!summary || summary.count === 0) {
    return (
      <Text style={styles.empty} testID="rating-summary-empty">
        No reviews yet
      </Text>
    );
  }
  return (
    <View style={styles.container} testID="rating-summary">
      <View style={styles.left}>
        <Text style={styles.average} testID="rating-summary-average">
          {summary.average.toFixed(1)}
        </Text>
        <StarRow value={summary.average} />
        <Text style={styles.count} testID="rating-summary-count">
          {summary.count} {summary.count === 1 ? "review" : "reviews"}
        </Text>
      </View>
      <View style={styles.right}>
        {[5, 4, 3, 2, 1].map((star) => {
          const n = summary.distribution?.[star] ?? 0;
          return (
            <View style={styles.barRow} key={star}>
              <Text style={styles.barLabel}>{star}★</Text>
              <View style={styles.barTrack}>
                <View
                  testID={`rating-summary-bar-${star}`}
                  style={[styles.barFill, { width: `${(n / summary.count) * 100}%` }]}
                />
              </View>
              <Text style={styles.barCount} testID={`rating-summary-bar-count-${star}`}>
                {n}
              </Text>
            </View>
          );
        })}
      </View>
    </View>
  );
};

export default RatingSummary;

const styles = StyleSheet.create({
  container: { flexDirection: "row", width: "100%", paddingVertical: 10 },
  left: { alignItems: "center", justifyContent: "center", paddingRight: 20 },
  right: { flex: 1, justifyContent: "center" },
  average: { fontSize: 32, fontWeight: "bold" },
  count: { color: colors.muted, marginTop: 4 },
  empty: { color: colors.muted, paddingVertical: 10 },
  starRow: { flexDirection: "row" },
  barRow: { flexDirection: "row", alignItems: "center", marginVertical: 2 },
  barLabel: { width: 28, fontSize: 12 },
  barTrack: { flex: 1, height: 8, backgroundColor: colors.light, borderRadius: 4, overflow: "hidden" },
  barFill: { height: 8, backgroundColor: colors.primary },
  barCount: { width: 28, textAlign: "right", fontSize: 12, color: colors.muted },
});
