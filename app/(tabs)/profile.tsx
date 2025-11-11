import PostCard from "@/components/PostCard";
import { useAuth } from "@/contexts/AuthContext";
import { Post } from "@/lib/definitions";
import { supabase } from "@/lib/supabase";
import { useTheme } from "@react-navigation/native";
import React, { useEffect, useState } from "react";
import { Alert, FlatList, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function profile() {
  const { colors } = useTheme();
  const { user } = useAuth();

  const [userPosts, setUserPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    fetchPosts();
  }, []);

  const fetchPosts = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from("posts")
        .select("*")
        .eq("user_id", user?.id)
        .order("created_at", { ascending: false });

      setUserPosts(data || []);
    } catch (e: any) {
      Alert.alert("Error", e.message || "An error occurred");
    } finally {
      setLoading(false);
    }
  };

  const renderPost = ({ item }: { item: Post }) => (
    <PostCard post={item} onUpdate={fetchPosts} />
  );

  return (
    <SafeAreaView
      style={[
        styles.container,
        { flex: 1, backgroundColor: colors.background },
      ]}
    >
      <View
        style={{
          ...styles.container,
          // backgroundColor: colors.card,
        }}
      >
        {/* Profile avatar + name + email */}
        <View style={{ alignItems: "center", marginBottom: 20 }}>
          {/* Avatar */}
          <View
            style={{
              width: 100,
              height: 100,
              borderRadius: 50,
              backgroundColor: colors.border,
              marginBottom: 10,
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Text
              style={{ color: colors.text, fontSize: 36, fontWeight: "bold" }}
            >
              {user?.user_metadata.username[0].toUpperCase()}
            </Text>
          </View>
          {/* Name */}
          <View
            style={{
              width: 120,
              // height: 20,
              borderRadius: 4,
              // backgroundColor: colors.border,
              marginBottom: 6,
            }}
          >
            <Text
              style={{
                color: colors.text,
                fontSize: 32,
                fontWeight: "600",
                textAlign: "center",
              }}
            >
              {user?.user_metadata.username}
            </Text>
          </View>
          {/* Email */}
          <View
            style={{
              width: 180,
              height: 16,
              borderRadius: 4,
              // backgroundColor: colors.border,
            }}
          >
            <Text
              style={{
                color: colors.text,
                fontSize: 14,
                textAlign: "center",
              }}
            >
              {user?.email}
            </Text>
          </View>
        </View>
      </View>

      <View
        style={{
          ...styles.container,
          flex: 1,
          width: "100%",
          gap: 16,
          display: "flex",
        }}
      >
        <FlatList data={userPosts} renderItem={renderPost} />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
  },
});
