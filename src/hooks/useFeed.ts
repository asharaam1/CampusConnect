import { useEffect, useState } from "react";
import { subscribePosts, togglePostLike, Post } from "../services/api";

const PAGE_SIZE = 6;

export function useFeed(userId?: string) {
    const [posts, setPosts] = useState<Post[]>([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [loadingMore, setLoadingMore] = useState(false);
    const [pageSize, setPageSize] = useState(PAGE_SIZE);
    const [hasMore, setHasMore] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        setLoading(true);

        const unsubscribe = subscribePosts(
            pageSize,
            (newPosts) => {
                setPosts(newPosts);
                setHasMore(newPosts.length >= pageSize);
                setLoading(false);
                setRefreshing(false);
                setLoadingMore(false);
                setError(null);
            },
            (err) => {
                setError(err.message || "Unable to load feed");
                setLoading(false);
                setRefreshing(false);
                setLoadingMore(false);
            }
        );

        return () => unsubscribe();
    }, [pageSize]);

    const refresh = () => {
        setRefreshing(true);
        setPageSize(PAGE_SIZE);
    };

    const loadMore = () => {
        if (loadingMore || !hasMore) {
            return;
        }

        setLoadingMore(true);
        setPageSize((current) => current + PAGE_SIZE);
    };

    const toggleLike = async (
        postId: string,
        currentlyLiked: boolean,
        postAuthorId: string,
        postContent: string
    ) => {
        if (!userId) {
            return;
        }

        setPosts((currentPosts) =>
            currentPosts.map((post) =>
                post.id === postId
                    ? {
                        ...post,
                        likesCount: post.likesCount + (currentlyLiked ? -1 : 1),
                        likedBy: currentlyLiked
                            ? post.likedBy.filter((id) => id !== userId)
                            : [...post.likedBy, userId],
                    }
                    : post
            )
        );

        try {
            await togglePostLike(postId, userId, currentlyLiked, postAuthorId, postContent);
        } catch (err: any) {
            setError(err.message || "Unable to update like");
        }
    };

    return {
        posts,
        loading,
        refreshing,
        loadingMore,
        hasMore,
        error,
        refresh,
        loadMore,
        toggleLike,
    };
}
