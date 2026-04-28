import React, { useCallback, useState } from "react";
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  ActivityIndicator,
  TouchableOpacity,
} from "react-native";
import { useAuth } from "../../hooks/useAuth";
import { useFeed } from "../../hooks/useFeed";
import { useCachedFeed } from "../../hooks/useCachedFeed";
import { useNetworkStatus } from "../../hooks/useNetworkStatus";
import PostCard from "../../components/common/PostCard";
import AppButton from "../../components/common/AppButton";
import { seedSamplePosts } from "../../services/api";

export default function FeedScreen({ navigation }: { navigation: any }) {
  const { user } = useAuth();
  const isConnected = useNetworkStatus();
  const [seeding, setSeeding] = useState(false);
  const [seedError, setSeedError] = useState<string | null>(null);
  const {
    posts,
    loading,
    refreshing,
    loadingMore,
    error,
    refresh,
    loadMore,
    toggleLike,
  } = useFeed(user?.uid);

  const cachedPosts = useCachedFeed(posts, loading);
  const data = cachedPosts.length > 0 ? cachedPosts : posts;

  const handleSeed = useCallback(async () => {
    if (!user) return;
    setSeedError(null);
    setSeeding(true);

    try {
      await seedSamplePosts(user.uid, user.displayName || "CampusBot");
    } catch (err: any) {
      setSeedError(err.message || "Unable to create sample posts.");
    } finally {
      setSeeding(false);
    }
  }, [user]);

  const renderItem = useCallback(
    ({ item }: any) => {
      const liked = Boolean(user && item.likedBy?.includes(user.uid));

      return (
        <PostCard
          post={item}
          liked={liked}
          onLike={() =>
            toggleLike(item.id, liked, item.authorId, item.content)
          }
          onPressComments={() =>
            navigation.navigate("Comments", {
              postId: item.id,
              postAuthorId: item.authorId,
              postContent: item.content,
            })
          }
        />
      );
    },
    [navigation, toggleLike, user]
  );

  if (loading && !refreshing) {
    return (
      <View style={styles.loaderContainer}>
        <ActivityIndicator size="large" color="#1A56A0" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {!isConnected ? (
        <View style={styles.offlineBanner}>
          <Text style={styles.offlineText}>
            Offline: showing cached feed if available.
          </Text>
        </View>
      ) : null}
      {error ? <Text style={styles.errorText}>{error}</Text> : null}
      <FlatList
        data={data}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={styles.listContent}
        onEndReached={loadMore}
        onEndReachedThreshold={0.5}
        refreshing={refreshing}
        onRefresh={refresh}
        ListFooterComponent={
          loadingMore ? (
            <View style={styles.footerLoader}>
              <ActivityIndicator size="small" color="#1A56A0" />
            </View>
          ) : null
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>No posts available yet.</Text>
            <AppButton
              title={seeding ? "Creating posts..." : "Create sample posts"}
              onPress={handleSeed}
              loading={seeding}
              disabled={!user || seeding}
            />
            {seedError ? (
              <Text style={styles.seedError}>{seedError}</Text>
            ) : null}
          </View>
        }
      />
      <TouchableOpacity
        style={styles.fab}
        onPress={() => navigation.navigate("CreatePost")}
      >
        <Text style={styles.fabText}>+</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F8FAFC",
  },
  listContent: {
    padding: 16,
    paddingBottom: 24,
  },
  loaderContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#F8FAFC",
  },
  emptyContainer: {
    flex: 1,
    alignItems: "center",
    marginTop: 48,
  },
  emptyText: {
    color: "#6B7280",
    fontSize: 16,
    marginBottom: 16,
  },
  footerLoader: {
    paddingVertical: 16,
  },
  errorText: {
    color: "#B91C1C",
    textAlign: "center",
    marginVertical: 12,
  },
  seedError: {
    marginTop: 8,
    color: "#B91C1C",
    textAlign: "center",
  },
  offlineBanner: {
    backgroundColor: "#FDE68A",
    padding: 10,
    alignItems: "center",
  },
  offlineText: {
    color: "#92400E",
    fontWeight: "700",
  },
  fab: {
    position: "absolute",
    right: 20,
    bottom: 24,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: "#1A56A0",
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOpacity: 0.2,
    shadowOffset: { width: 0, height: 10 },
    shadowRadius: 12,
    elevation: 6,
  },
  fabText: {
    color: "#FFFFFF",
    fontSize: 32,
    lineHeight: 34,
    fontWeight: "700",
  },
});
