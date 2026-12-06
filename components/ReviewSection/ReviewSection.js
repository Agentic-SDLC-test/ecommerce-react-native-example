import { StyleSheet, Text, View } from "react-native";
import React, { useState, useEffect, useCallback } from "react";
import { colors } from "../../constants";
import * as api from "../../api";
import * as session from "../../utils/session";
import CustomAlert from "../CustomAlert/CustomAlert";
import CustomButton from "../CustomButton";
import RatingSummary from "../RatingSummary";
import ReviewListItem from "../ReviewListItem";
import ReviewForm from "../ReviewForm";

// Reviews block for the product detail page: summary, recent reviews and the submit/edit entry point.
const ReviewSection = ({ productId }) => {
  const [summary, setSummary] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [available, setAvailable] = useState(true);
  const [signedIn, setSignedIn] = useState(false);
  const [eligibility, setEligibility] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState("");
  const [alertType, setAlertType] = useState("error");

  const loadReviews = useCallback(async () => {
    try {
      const result = await api.getReviews(productId, 20);
      if (result?.success) {
        setSummary(result.data.summary);
        setReviews(result.data.reviews);
        setAvailable(true);
      } else {
        setAvailable(false);
      }
    } catch (e) {
      console.log("error", e);
      setAvailable(false);
    }
  }, [productId]);

  const loadEligibility = useCallback(async () => {
    const user = await session.getUser();
    setSignedIn(!!user);
    if (!user) return;
    try {
      const result = await api.getReviewEligibility(productId);
      if (result?.success) setEligibility(result.data);
    } catch (e) {
      console.log("error", e);
    }
  }, [productId]);

  const handleSubmit = async ({ rating, comment }) => {
    setSubmitting(true);
    try {
      const result = await api.submitReview(productId, rating, comment);
      if (result?.success) {
        setAlertType("success");
        setMessage(result.message);
        setShowForm(false);
        await Promise.all([loadReviews(), loadEligibility()]);
      } else {
        setAlertType("error");
        setMessage(result?.message ?? "Could not submit review");
      }
    } catch (e) {
      setAlertType("error");
      setMessage(e.message);
    }
    setSubmitting(false);
  };

  useEffect(() => {
    loadReviews();
    loadEligibility();
  }, [loadReviews, loadEligibility]);

  // An older backend without the review routes: hide the section.
  if (!available) return null;

  const mine = eligibility?.myReview;
  let entry;
  if (!signedIn) {
    entry = <Text style={styles.note} testID="review-signin-note">Sign in to review</Text>;
  } else if (eligibility && !eligibility.canReview) {
    entry = <Text style={styles.note} testID="review-reason">{eligibility.reason}</Text>;
  } else if (eligibility) {
    entry = showForm ? (
      <ReviewForm initialReview={mine} onSubmit={handleSubmit} submitting={submitting} />
    ) : (
      <View>
        {mine?.hidden ? (
          <Text style={styles.note} testID="review-hidden-note">Your review is hidden by a moderator</Text>
        ) : null}
        <CustomButton
          testID="review-open-form-btn"
          text={mine ? "Edit your review" : "Write a review"}
          onPress={() => setShowForm(true)}
        />
      </View>
    );
  }

  return (
    <View style={styles.container} testID="review-section">
      <Text style={styles.heading}>Ratings & Reviews</Text>
      <CustomAlert message={message} type={alertType} testID="review-alert" />
      <RatingSummary summary={summary} />
      {entry}
      {reviews.map((review) => (
        <ReviewListItem key={review._id} review={review} />
      ))}
    </View>
  );
};

export default ReviewSection;

const styles = StyleSheet.create({
  container: { width: "100%", padding: 20 },
  heading: { fontSize: 18, fontWeight: "bold" },
  note: { color: colors.muted, paddingVertical: 8 },
});
