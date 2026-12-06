import { StyleSheet, Text, View } from "react-native";
import React from "react";
import { Ionicons } from "@expo/vector-icons";
import { format } from "date-fns";
import { colors } from "../../constants";
import { StarRow } from "../RatingSummary/RatingSummary";

// One review: stars, reviewer, date, comment and the Verified Purchase badge.
const ReviewListItem = ({ review }) => {
  return (
    <View style={styles.container} testID={`review-item-${review._id}`}>
      <View style={styles.header}>
        <StarRow value={review.rating} size={14} />
        <Text style={styles.date}>{format(new Date(review.createdAt), "MMM d, yyyy")}</Text>
      </View>
      <Text style={styles.name}>{review.user?.name}</Text>
      {review.verifiedPurchase ? (
        <View style={styles.badge} testID={`review-verified-${review._id}`}>
          <Ionicons name="checkmark-circle" size={14} color={colors.primary} />
          <Text style={styles.badgeText}>Verified Purchase</Text>
        </View>
      ) : null}
      {review.comment ? <Text style={styles.comment}>{review.comment}</Text> : null}
    </View>
  );
};

export default ReviewListItem;

const styles = StyleSheet.create({
  container: { paddingVertical: 10, borderTopWidth: 1, borderTopColor: colors.light, width: "100%" },
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  date: { color: colors.muted, fontSize: 12 },
  name: { fontWeight: "bold", marginTop: 4 },
  badge: { flexDirection: "row", alignItems: "center", marginTop: 2 },
  badgeText: { color: colors.primary, fontSize: 12, marginLeft: 4 },
  comment: { marginTop: 6 },
});
