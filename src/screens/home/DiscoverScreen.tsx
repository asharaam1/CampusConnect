import React, { useCallback, useMemo, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
} from "react-native";
import AppInput from "../../components/common/AppInput";
import AppButton from "../../components/common/AppButton";
import { searchPostsByTag, searchUsersByUniversity } from "../../services/search";
import PostCard from "../../components/common/PostCard";

type SearchMode = "tag" | "university";

const exampleTags = ["studygroup", "hackathon", "campuslife", "examprep"];
const exampleUniversities = [
  "University of Example",
  "State Tech University",
  "Campus City College",
];

export default function DiscoverScreen() {
  const [queryText, setQueryText] = useState("");
  const [mode, setMode] = useState<SearchMode>("tag");
  const [results, setResults] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const helperText = useMemo(
    () =>
      mode === "tag"
        ? "Search posts by tag, e.g. #studygroup"
        : "Search students by university name",
    [mode]
  );

  const handleSearch = useCallback(async () => {
    if (!queryText.trim()) {
      setError("Please enter a search term.");
      return;
    }

    setError(null);
    setLoading(true);

    try {
      if (mode === "tag") {
        const posts = await searchPostsByTag(queryText.trim());
        setResults(posts);
      } else {
        const users = await searchUsersByUniversity(queryText.trim());
        setResults(users);
      }
    } catch (err: any) {
      setError(err?.message || "Search failed. Please try again.");
      setResults([]);
    } finally {
      setLoading(false);
    }
  }, [mode, queryText]);

  const handleExamplePress = useCallback((value: string) => {
    setQueryText(value);
    setTimeout(() => {
      handleSearch();
    }, 100);
  }, [handleSearch]);

  const renderResult = useCallback(
    ({ item }: any) => {
      if (mode === "tag") {
        return (
          <PostCard
            post={item}
            liked={Boolean(item.liked)}
            onLike={() => {}}
            onPressComments={() => {}}
          />
        );
      }

      return (
        <View style={styles.userCard}>
          <Text style={styles.userName}>
            {item.displayName || item.name || "Campus User"}
          </Text>
          <Text style={styles.userMeta}>{item.university || "Unknown university"}</Text>
          <Text style={styles.userMeta}>{item.email || item.id}</Text>
        </View>
      );
    },
    [mode]
  );

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Discover campus posts and students</Text>
      <View style={styles.switchRow}>
        <TouchableOpacity
          style={[
            styles.modeButton,
            mode === "tag" && styles.modeButtonActive,
          ]}
          onPress={() => setMode("tag")}
        >
          <Text
            style={[
              styles.modeLabel,
              mode === "tag" && styles.modeLabelActive,
            ]}
          >
            Search by tag
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[
            styles.modeButton,
            mode === "university" && styles.modeButtonActive,
          ]}
          onPress={() => setMode("university")}
        >
          <Text
            style={[
              styles.modeLabel,
              mode === "university" && styles.modeLabelActive,
            ]}
          >
            Search by university
          </Text>
        </TouchableOpacity>
      </View>

      <AppInput
        placeholder={mode === "tag" ? "Enter a tag, e.g. studygroup" : "Enter a university name"}
        value={queryText}
        onChangeText={setQueryText}
      />
      <Text style={styles.helperText}>{helperText}</Text>
      <AppButton
        title={loading ? "Searching..." : "Search"}
        onPress={handleSearch}
        loading={loading}
      />

      <View style={styles.suggestionsRow}>
        {(mode === "tag" ? exampleTags : exampleUniversities).map((value) => (
          <TouchableOpacity
            key={value}
            style={styles.suggestionChip}
            onPress={() => handleExamplePress(value)}
          >
            <Text style={styles.suggestionText}>{value}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {error ? <Text style={styles.errorText}>{error}</Text> : null}

      <FlatList
        data={results}
        keyExtractor={(item: any, index: number) => item.id || item.email || index.toString()}
        renderItem={renderResult}
        contentContainerStyle={styles.resultsList}
        ListEmptyComponent={() => (
          <View style={styles.emptyState}>
            <Text style={styles.emptyText}>
              {loading
                ? "Searching..."
                : "No results yet. Try a different query or select one of the suggestions above."}
            </Text>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: "#F8FAFC",
  },
  title: {
    fontSize: 22,
    fontWeight: "700",
    color: "#111827",
    marginBottom: 12,
  },
  switchRow: {
    flexDirection: "row",
    marginBottom: 16,
  },
  modeButton: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    marginRight: 8,
  },
  modeButtonActive: {
    backgroundColor: "#1A56A0",
    borderColor: "#1A56A0",
  },
  modeLabel: {
    color: "#6B7280",
    fontWeight: "700",
  },
  modeLabelActive: {
    color: "#FFFFFF",
  },
  helperText: {
    color: "#6B7280",
    marginTop: 4,
    marginBottom: 12,
    fontSize: 14,
  },
  suggestionsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    marginBottom: 16,
  },
  suggestionChip: {
    backgroundColor: "#E0E7FF",
    borderRadius: 999,
    paddingVertical: 8,
    paddingHorizontal: 12,
    marginRight: 8,
    marginBottom: 8,
  },
  suggestionText: {
    color: "#1D4ED8",
    fontWeight: "700",
  },
  resultsList: {
    paddingTop: 8,
    paddingBottom: 24,
  },
  emptyState: {
    marginTop: 24,
    alignItems: "center",
  },
  emptyText: {
    color: "#6B7280",
    fontSize: 16,
  },
  errorText: {
    color: "#B91C1C",
    marginVertical: 10,
    textAlign: "center",
  },
  userCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    padding: 16,
    marginBottom: 16,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowOffset: { width: 0, height: 6 },
    shadowRadius: 12,
    elevation: 3,
  },
  userName: {
    fontSize: 16,
    fontWeight: "700",
    color: "#111827",
    marginBottom: 6,
  },
  userMeta: {
    color: "#6B7280",
    fontSize: 14,
  },
});