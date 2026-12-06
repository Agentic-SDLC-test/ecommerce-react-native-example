import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import React, { useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import { validateReview, REVIEW_COMMENT_MAX_LENGTH } from "@agentic-sdlc-test/easybuy-api-client/domain";
import { colors } from "../../constants";
import CustomInput from "../CustomInput";
import CustomButton from "../CustomButton";

// Submit / edit form: tappable 1-5 stars and an optional comment.
const ReviewForm = ({ initialReview, onSubmit, submitting = false }) => {
  const [rating, setRating] = useState(initialReview?.rating ?? 0);
  const [comment, setComment] = useState(initialReview?.comment ?? "");
  const [error, setError] = useState("");

  const handleSubmit = () => {
    const message = validateReview({ rating, comment });
    if (message) {
      setError(message);
      return;
    }
    setError("");
    onSubmit({ rating, comment });
  };

  return (
    <View style={styles.container} testID="review-form">
      <View style={styles.stars}>
        {[1, 2, 3, 4, 5].map((n) => (
          <TouchableOpacity key={n} testID={`review-form-star-${n}`} onPress={() => setRating(n)}>
            <Ionicons name={rating >= n ? "star" : "star-outline"} size={30} color={colors.primary} />
          </TouchableOpacity>
        ))}
      </View>
      <CustomInput
        testID="review-form-comment"
        value={comment}
        setValue={setComment}
        placeholder="Write a short review (optional)"
        maxLength={REVIEW_COMMENT_MAX_LENGTH}
      />
      <Text style={styles.counter} testID="review-form-counter">
        {comment.length}/{REVIEW_COMMENT_MAX_LENGTH}
      </Text>
      {error ? (
        <Text style={styles.error} testID="review-form-error">
          {error}
        </Text>
      ) : null}
      <CustomButton
        testID="review-form-submit"
        text={initialReview ? "Update review" : "Submit review"}
        disabled={submitting}
        onPress={handleSubmit}
      />
    </View>
  );
};

export default ReviewForm;

const styles = StyleSheet.create({
  container: { width: "100%", paddingVertical: 10 },
  stars: { flexDirection: "row" },
  counter: { alignSelf: "flex-end", color: colors.muted, fontSize: 12, marginBottom: 6 },
  error: { color: colors.danger, marginBottom: 6 },
});
