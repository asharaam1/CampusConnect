import { useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Post } from '../services/api';

const CACHE_KEY = 'cached_feed';
const CACHE_TTL = 5 * 60 * 1000; // 5 minutes

export function useCachedFeed(livePosts: Post[], loading: boolean) {
  const [displayPosts, setDisplayPosts] = useState<Post[]>([]);

  useEffect(() => {
    AsyncStorage.getItem(CACHE_KEY).then((raw) => {
      if (!raw) return;
      try {
        const { posts, timestamp } = JSON.parse(raw);
        if (Date.now() - timestamp < CACHE_TTL) {
          setDisplayPosts(posts);
        }
      } catch {
        // ignore malformed cache
      }
    });
  }, []);

  useEffect(() => {
    if (!loading && livePosts.length > 0) {
      setDisplayPosts(livePosts);
      AsyncStorage.setItem(
        CACHE_KEY,
        JSON.stringify({ posts: livePosts, timestamp: Date.now() })
      ).catch(() => {
        // ignore storage failure
      });
    }
  }, [livePosts, loading]);

  return displayPosts;
}
