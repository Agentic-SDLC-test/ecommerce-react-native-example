import {
  StyleSheet,
  Text,
  StatusBar,
  View,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  Alert,
  Platform,
} from "react-native";
import React, { useState, useEffect } from "react";
import { Ionicons } from "@expo/vector-icons";
import { colors } from "../../constants";
import * as api from "../../api";
import CustomAlert from "../../components/CustomAlert/CustomAlert";
import { StarRow } from "../../components/RatingSummary/RatingSummary";

// Admin moderation: list every review, show/hide it, or remove it.
const ViewReviewsScreen = ({ navigation }) => {
  const [reviews, setReviews] = useState([]);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const fetchReviews = async () => {
    try {
      const result = await api.getAdminReviews();
      if (result.success) {
        setReviews(result.data);
        setError("");
      } else {
        setError(result.message);
      }
    } catch (e) {
      setError(e.message);
      console.log("error", e);
    }
  };

  const handleOnRefresh = async () => {
    setRefreshing(true);
    await fetchReviews();
    setRefreshing(false);
  };

  // Hide or show a review.
  const handleToggle = async (review) => {
    const result = await api.setReviewVisibility(review._id, !review.hidden);
    if (!result.success) setError(result.message);
    await fetchReviews();
  };

  const removeReview = async (review) => {
    const result = await api.removeReview(review._id);
    if (!result.success) setError(result.message);
    await fetchReviews();
  };

  // Confirm, then remove a review permanently.
  const handleRemove = (review) => {
    if (Platform.OS === "web") {
      if (window.confirm("Remove this review permanently?")) removeReview(review);
      return;
    }
    Alert.alert("Remove review", "This permanently removes the review.", [
      { text: "Cancel", style: "cancel" },
      { text: "Remove", style: "destructive", onPress: () => removeReview(review) },
    ]);
  };

  useEffect(() => {
    fetchReviews();
  }, []);

  return (
    <View style={styles.container} testID="view-reviews-screen">
      <StatusBar></StatusBar>
      <View style={styles.topBar}>
        <TouchableOpacity testID="view-reviews-back-btn" onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back-circle-outline" size={30} color={colors.muted} />
        </TouchableOpacity>
        <Text style={styles.heading}>Reviews</Text>
        <View style={{ width: 30 }} />
      </View>
      <CustomAlert message={error} type="error" testID="view-reviews-alert" />
      <ScrollView
        style={styles.list}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={handleOnRefresh} />}
      >
        {reviews.length === 0 ? (
          <Text style={styles.empty} testID="view-reviews-empty">No reviews</Text>
        ) : (
          reviews.map((review) => (
            <View style={styles.card} key={review._id} testID={`admin-review-${review._id}`}>
              <Text style={styles.product}>{review.productTitle}</Text>
              <Text style={styles.muted}>{review.user?.name} ({review.user?.email})</Text>
              <StarRow value={review.rating} size={14} />
              {review.comment ? <Text style={styles.comment}>{review.comment}</Text> : null}
              {review.hidden ? (
                <Text style={styles.hidden} testID={`admin-review-hidden-${review._id}`}>Hidden</Text>
              ) : null}
              <View style={styles.actions}>
                <TouchableOpacity
                  style={styles.btn}
                  testID={`admin-review-toggle-${review._id}`}
                  onPress={() => handleToggle(review)}
                >
                  <Text style={styles.btnText}>{review.hidden ? "Show" : "Hide"}</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.btn, { backgroundColor: colors.danger }]}
                  testID={`admin-review-remove-${review._id}`}
                  onPress={() => handleRemove(review)}
                >
                  <Text style={styles.btnText}>Remove</Text>
                </TouchableOpacity>
              </View>
            </View>
          ))
        )}
      </ScrollView>
    </View>
  );
};

export default ViewReviewsScreen;

const styles = StyleSheet.create({
  container: { flex: 1, width: "100%", backgroundColor: colors.light },
  topBar: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", padding: 20 },
  heading: { fontSize: 18, fontWeight: "bold" },
  list: { flex: 1, paddingHorizontal: 20 },
  empty: { textAlign: "center", color: colors.muted, marginTop: 40 },
  card: { backgroundColor: colors.white, borderRadius: 10, padding: 15, marginBottom: 10 },
  product: { fontWeight: "bold" },
  muted: { color: colors.muted, fontSize: 12, marginBottom: 4 },
  comment: { marginTop: 6 },
  hidden: { color: colors.danger, fontWeight: "bold", marginTop: 4 },
  actions: { flexDirection: "row", marginTop: 10 },
  btn: { backgroundColor: colors.primary, paddingVertical: 8, paddingHorizontal: 16, borderRadius: 8, marginRight: 10 },
  btnText: { color: colors.white, fontWeight: "bold" },
});
