import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  Alert,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import AppButton from "../../components/common/AppButton";
import AppInput from "../../components/common/AppInput";
import { useAuth } from "../../hooks/useAuth";
import { addComment, subscribeComments, deleteComment, Comment } from "../../services/api";
import { timeAgo } from "../../utils/timeAgo";

export default function CommentsScreen({ route }: { route: any }) {
  const { postId, postAuthorId, postContent } = route.params;
  const { user } = useAuth();
  const [comments, setComments] = useState<Comment[]>([]);
  const [commentText, setCommentText] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!postId) {
      return;
    }

    const unsubscribe = subscribeComments(
      postId,
      (newComments) => {
        setComments(newComments);
        setLoading(false);
        setError(null);
      },
      (err) => {
        setError(err.message || "Unable to load comments");
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [postId]);

  const handleSend = async () => {
    if (!commentText.trim() || !user) {
      return;
    }

    setSending(true);

    try {
      await addComment(
        postId,
        commentText.trim(),
        user.uid,
        user.displayName || "Anonymous",
        postAuthorId,
        postContent
      );
      setCommentText("");
    } catch (err: any) {
      Alert.alert("Could not add comment", err.message || "Please try again.");
    } finally {
      setSending(false);
    }
  };

  const handleDelete = (commentId: string, authorId: string) => {
    if (user?.uid !== authorId) {
      return;
    }

    Alert.alert("Delete comment", "Are you sure you want to delete this comment?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          try {
            await deleteComment(postId, commentId);
          } catch (err: any) {
            Alert.alert("Delete failed", err.message || "Unable to delete comment.");
          }
        },
      },
    ]);
  };

  const renderComment = ({ item }: { item: Comment }) => {
    const isAuthor = user?.uid === item.authorId;
    return (
      <View style={styles.commentCard}>
        <View style={styles.commentHeader}>
          <View>
            <Text style={styles.commentAuthor}>{item.authorName}</Text>
            <Text style={styles.commentTime}>{timeAgo(item.createdAt)}</Text>
          </View>
          {isAuthor ? (
            <TouchableOpacity onPress={() => handleDelete(item.id, item.authorId)}>
              <Ionicons name="trash-outline" size={20} color="#DC2626" />
            </TouchableOpacity>
          ) : null}
        </View>
        <Text style={styles.commentText}>{item.text}</Text>
      </View>
    );
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <View style={styles.listContainer}>
        {error ? <Text style={styles.errorText}>{error}</Text> : null}
        {loading ? (
          <ActivityIndicator size="large" color="#1A56A0" />
        ) : (
          <FlatList
            data={comments}
            keyExtractor={(item) => item.id}
            renderItem={renderComment}
            contentContainerStyle={styles.commentsList}
            ListEmptyComponent={<Text style={styles.emptyText}>No comments yet.</Text>}
          />
        )}
      </View>

      <View style={styles.inputArea}>
        <AppInput
          placeholder="Write a comment..."
          value={commentText}
          onChangeText={setCommentText}
        />
        <AppButton
          title="Post Comment"
          onPress={handleSend}
          loading={sending}
          disabled={!commentText.trim()}
        />
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F8FAFC",
  },
  listContainer: {
    flex: 1,
    padding: 16,
  },
  commentsList: {
    paddingBottom: 16,
  },
  commentCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 14,
    marginBottom: 12,
    shadowColor: "#000",
    shadowOpacity: 0.06,
    shadowOffset: { width: 0, height: 6 },
    shadowRadius: 12,
    elevation: 2,
  },
  commentHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 8,
  },
  commentAuthor: {
    fontWeight: "700",
    color: "#111827",
  },
  commentTime: {
    color: "#6B7280",
    marginTop: 4,
    fontSize: 13,
  },
  commentText: {
    color: "#111827",
    fontSize: 15,
    lineHeight: 22,
  },
  inputArea: {
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: "#E5E7EB",
    backgroundColor: "#F8FAFC",
  },
  errorText: {
    color: "#B91C1C",
    padding: 16,
    textAlign: "center",
  },
  emptyText: {
    color: "#6B7280",
    textAlign: "center",
    marginTop: 24,
  },
});
