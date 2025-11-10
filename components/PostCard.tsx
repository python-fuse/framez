import { useAuth } from "@/contexts/AuthContext";
import { Comment, Post } from "@/lib/definitions";
import { supabase } from "@/lib/supabase";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "@react-navigation/native";
import moment from "moment";
import React, { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

interface PostCardProps {
  post: Post;
  onUpdate?: () => void;
}

export default function PostCard({ post, onUpdate }: PostCardProps) {
  const { colors } = useTheme();
  const { user } = useAuth();
  const [isLiked, setIsLiked] = useState(false);
  const [likesCount, setLikesCount] = useState(0);
  const [commentsCount, setCommentsCount] = useState(0);
  const [showComments, setShowComments] = useState(false);
  const [comments, setComments] = useState<Comment[]>([]);
  const [commentText, setCommentText] = useState("");
  const [loading, setLoading] = useState(false);
  const [loadingComments, setLoadingComments] = useState(false);

  React.useEffect(() => {
    checkIfLiked();
    fetchLikesCount();
    fetchCommentsCount();
  }, [post.id]);

  const checkIfLiked = async () => {
    if (!user) return;
    const { data } = await supabase
      .from("likes")
      .select("id")
      .eq("post_id", post.id)
      .eq("user_id", user.id)
      .single();
    setIsLiked(!!data);
  };

  const fetchLikesCount = async () => {
    const { count } = await supabase
      .from("likes")
      .select("*", { count: "exact", head: true })
      .eq("post_id", post.id);
    setLikesCount(count || 0);
  };

  const fetchCommentsCount = async () => {
    const { count } = await supabase
      .from("comments")
      .select("*", { count: "exact", head: true })
      .eq("post_id", post.id);
    setCommentsCount(count || 0);
  };

  const fetchComments = async () => {
    setLoadingComments(true);
    const { data, error } = await supabase
      .from("comments")
      .select(
        `
        *,
        profiles (
          username,
          avatar
        )
      `
      )
      .eq("post_id", post.id)
      .order("created_at", { ascending: false });

    if (!error && data) {
      setComments(data);
    }
    setLoadingComments(false);
  };

  const handleLike = async () => {
    if (!user) return;
    setLoading(true);

    try {
      if (isLiked) {
        // Unlike
        await supabase
          .from("likes")
          .delete()
          .eq("post_id", post.id)
          .eq("user_id", user.id);
        setIsLiked(false);
        setLikesCount((prev) => prev - 1);
      } else {
        // Like
        await supabase.from("likes").insert({
          post_id: post.id,
          user_id: user.id,
        });
        setIsLiked(true);
        setLikesCount((prev) => prev + 1);
      }
    } catch (error: any) {
      Alert.alert("Error", error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleComment = async () => {
    if (!user || !commentText.trim()) return;
    setLoading(true);

    try {
      const { error } = await supabase.from("comments").insert({
        post_id: post.id,
        user_id: user.id,
        content: commentText.trim(),
      });

      if (error) throw error;

      setCommentText("");
      setCommentsCount((prev) => prev + 1);
      fetchComments();
    } catch (error: any) {
      Alert.alert("Error", error.message);
    } finally {
      setLoading(false);
    }
  };

  const toggleComments = () => {
    if (!showComments) {
      fetchComments();
    }
    setShowComments(!showComments);
  };

  const handleDeletePost = async () => {
    Alert.alert(
      "Confirm Delete",
      "Are you sure you want to delete this post?",
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            try {
              const { error } = await supabase
                .from("posts")
                .delete()
                .eq("id", post.id);
              if (error) throw error;
              Alert.alert("Success", "Post deleted successfully");
              onUpdate?.();
            } catch (error: any) {
              Alert.alert("Error", error.message || "Failed to delete post");
            }
          },
        },
      ]
    );
  };

  const handleDeleteComment = async (commentId: string) => {
    Alert.alert(
      "Confirm Delete",
      "Are you sure you want to delete this comment?",
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            try {
              const { error } = await supabase
                .from("comments")
                .delete()
                .eq("id", commentId);
              if (error) throw error;
              Alert.alert("Success", "Comment deleted successfully");
              setComments((prev) =>
                prev.filter((comment) => comment.id !== commentId)
              );
              setCommentsCount((prev) => prev - 1);
            } catch (error: any) {
              Alert.alert("Error", error.message || "Failed to delete comment");
            }
          },
        },
      ]
    );
  };

  const formatDate = (dateString: string) => {
    return moment(dateString).fromNow();
  };

  return (
    <View style={[styles.card, { backgroundColor: colors.card }]}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.userInfo}>
          <View style={[styles.avatar, { backgroundColor: colors.primary }]}>
            {post.profiles?.avatar ? (
              <Image
                source={{ uri: post.profiles.avatar }}
                style={styles.avatarImage}
              />
            ) : (
              <Text style={styles.avatarText}>
                {post.profiles?.username?.[0]?.toUpperCase() || "U"}
              </Text>
            )}
          </View>
          <View>
            <Text style={[styles.username, { color: colors.text }]}>
              {post.profiles?.username || "Anonymous"}
            </Text>
            <Text
              style={[styles.timestamp, { color: colors.text, opacity: 0.6 }]}
            >
              {formatDate(post.created_at)}
            </Text>
          </View>
        </View>
      </View>

      {/* Content */}
      <Text style={[styles.content, { color: colors.text }]}>
        {post.content}
      </Text>

      {/* Image */}
      {post.image_url && (
        <Image source={{ uri: post.image_url }} style={styles.postImage} />
      )}

      {/* Actions */}
      <View style={styles.actions}>
        <Pressable
          style={styles.actionButton}
          onPress={handleLike}
          disabled={loading}
        >
          <Ionicons
            name={isLiked ? "heart" : "heart-outline"}
            size={24}
            color={isLiked ? "#FF3B30" : colors.text}
          />
          <Text style={[styles.actionText, { color: colors.text }]}>
            {likesCount}
          </Text>
        </Pressable>

        <Pressable style={styles.actionButton} onPress={toggleComments}>
          <Ionicons name="chatbubble-outline" size={22} color={colors.text} />
          <Text style={[styles.actionText, { color: colors.text }]}>
            {commentsCount}
          </Text>
        </Pressable>

        <Pressable style={styles.actionButton}>
          <Ionicons name="share-outline" size={22} color={colors.text} />
        </Pressable>

        {user?.id === post.user_id && (
          <Pressable
            style={{ ...styles.actionButton, marginLeft: "auto" }}
            onPress={handleDeletePost}
          >
            <Ionicons name="trash" size={22} color={"red"} />
          </Pressable>
        )}
      </View>

      {/* Comments Section */}
      {showComments && (
        <View
          style={[styles.commentsSection, { borderTopColor: colors.border }]}
        >
          {/* Comment Input */}
          <View style={styles.commentInputContainer}>
            <TextInput
              style={[
                styles.commentInput,
                {
                  backgroundColor: colors.background,
                  color: colors.text,
                  borderColor: colors.border,
                },
              ]}
              placeholder="Add a comment..."
              placeholderTextColor={`${colors.text}80`}
              value={commentText}
              onChangeText={setCommentText}
              multiline
            />
            <Pressable
              style={[
                styles.commentButton,
                { backgroundColor: colors.primary },
              ]}
              onPress={handleComment}
              disabled={loading || !commentText.trim()}
            >
              {loading ? (
                <ActivityIndicator color="#FFFFFF" size="small" />
              ) : (
                <Ionicons name="send" size={18} color="#FFFFFF" />
              )}
            </Pressable>
          </View>

          {/* Comments List */}
          {loadingComments ? (
            <ActivityIndicator style={styles.loader} color={colors.primary} />
          ) : (
            <View style={styles.commentsList}>
              {comments.map((comment) => (
                <View key={comment.id} style={styles.commentItem}>
                  <View
                    style={[
                      styles.commentAvatar,
                      { backgroundColor: colors.primary },
                    ]}
                  >
                    <Text style={styles.commentAvatarText}>
                      {comment.profiles?.username?.[0]?.toUpperCase() || "U"}
                    </Text>
                  </View>

                  <View style={styles.commentContent}>
                    <Text
                      style={[styles.commentUsername, { color: colors.text }]}
                    >
                      {comment.profiles?.username || "Anonymous"}
                    </Text>
                    <Text style={[styles.commentText, { color: colors.text }]}>
                      {comment.content}
                    </Text>
                    <Text
                      style={[
                        styles.commentTimestamp,
                        { color: colors.text, opacity: 0.5 },
                      ]}
                    >
                      {formatDate(comment.created_at)}
                    </Text>
                  </View>

                  {user?.id === comment.user_id && (
                    <Pressable
                      onPress={() => handleDeleteComment(comment.id)}
                      style={{ marginLeft: "auto" }}
                    >
                      <Ionicons name="trash" size={18} color={"red"} />
                    </Pressable>
                  )}
                </View>
              ))}
            </View>
          )}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  userInfo: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
    overflow: "hidden",
  },
  avatarImage: {
    width: "100%",
    height: "100%",
  },
  avatarText: {
    color: "#FFFFFF",
    fontWeight: "bold",
    fontSize: 16,
  },
  username: {
    fontSize: 16,
    fontWeight: "600",
  },
  timestamp: {
    fontSize: 12,
  },
  content: {
    fontSize: 15,
    lineHeight: 22,
    marginBottom: 12,
  },
  postImage: {
    width: "100%",
    height: 300,
    borderRadius: 12,
    marginBottom: 12,
  },
  actions: {
    flexDirection: "row",
    gap: 20,
    paddingTop: 8,
  },
  actionButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  actionText: {
    fontSize: 14,
    fontWeight: "600",
  },
  commentsSection: {
    marginTop: 16,
    paddingTop: 16,
    borderTopWidth: 1,
  },
  commentInputContainer: {
    flexDirection: "row",
    gap: 8,
    marginBottom: 16,
  },
  commentInput: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 8,
    maxHeight: 100,
  },
  commentButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
  },
  loader: {
    marginVertical: 16,
  },
  commentsList: {
    gap: 12,
  },
  commentItem: {
    flexDirection: "row",
    gap: 10,
  },
  commentAvatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: "center",
    alignItems: "center",
  },
  commentAvatarText: {
    color: "#FFFFFF",
    fontWeight: "bold",
    fontSize: 12,
  },
  commentContent: {
    flex: 1,
    gap: 2,
  },
  commentUsername: {
    fontSize: 14,
    fontWeight: "600",
  },
  commentText: {
    fontSize: 14,
    lineHeight: 20,
  },
  commentTimestamp: {
    fontSize: 11,
    marginTop: 2,
  },
});
