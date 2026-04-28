import React, { useCallback, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Image,
  Alert,
} from "react-native";
import * as ImagePicker from "expo-image-picker";
import AppButton from "../../components/common/AppButton";
import AppInput from "../../components/common/AppInput";
import { useAuth } from "../../hooks/useAuth";
import { uploadPostImage } from "../../services/storage";
import { createPost } from "../../services/api";
import { createBackendPost } from "../../services/backend";

export default function CreatePostScreen({ navigation }: { navigation: any }) {
  const { user } = useAuth();
  const [content, setContent] = useState("");
  const [tagText, setTagText] = useState("");
  const [imageUri, setImageUri] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const charLimit = 280;
  const tags = tagText
    .split(/[,\s]+/)
    .map((tag) => tag.trim().toLowerCase())
    .filter(Boolean);

  const pickImage = useCallback(async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert("Permission required", "We need access to your photos to attach an image.");
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 0.7,
      allowsEditing: true,
    });

    if (!result.canceled && result.assets.length > 0) {
      setImageUri(result.assets[0].uri);
    }
  }, []);

  const handlePost = useCallback(async () => {
    if (!user) return;
    if (!content.trim()) {
      setError("Please add some text for your post.");
      return;
    }

    setError(null);
    setLoading(true);

    try {
      let imageUrl: string | undefined;
      if (imageUri) {
        imageUrl = await uploadPostImage(imageUri);
      }

      const payload = {
        authorId: user.uid,
        authorName: user.displayName || "Campus Member",
        authorAvatar: user.photoURL || undefined,
        content: content.trim(),
        imageUrl,
        tags,
      };

      try {
        await createBackendPost(payload);
      } catch {
        await createPost(
          payload.authorId,
          payload.authorName,
          payload.authorAvatar,
          payload.content,
          payload.imageUrl,
          payload.tags
        );
      }

      navigation.goBack();
    } catch (err: any) {
      setError(err.message || "Unable to create post. Please try again.");
    } finally {
      setLoading(false);
    }
  }, [content, imageUri, navigation, tags, user]);

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>Create a new post</Text>
        <AppInput
          placeholder="What do you want to share?"
          value={content}
          onChangeText={setContent}
          multiline
          numberOfLines={5}
          style={styles.textArea}
        />
        <Text style={styles.counter}>{content.length}/{charLimit}</Text>
        <AppInput
          placeholder="Add tags separated by commas"
          value={tagText}
          onChangeText={setTagText}
        />
        <AppButton
          title={imageUri ? "Change image" : "Pick an image"}
          onPress={pickImage}
          variant="secondary"
        />
        {imageUri ? (
          <Image source={{ uri: imageUri }} style={styles.preview} />
        ) : null}
        {error ? <Text style={styles.errorText}>{error}</Text> : null}
        <AppButton
          title={loading ? "Posting..." : "Publish post"}
          onPress={handlePost}
          loading={loading}
          disabled={loading || content.length === 0}
        />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F8FAFC",
  },
  content: {
    padding: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: "700",
    marginBottom: 16,
    color: "#111827",
  },
  textArea: {
    minHeight: 120,
    textAlignVertical: "top",
  },
  counter: {
    marginTop: 6,
    marginBottom: 20,
    color: "#6B7280",
    textAlign: "right",
    fontSize: 14,
  },
  preview: {
    width: "100%",
    height: 200,
    borderRadius: 16,
    marginVertical: 16,
  },
  errorText: {
    color: "#B91C1C",
    marginBottom: 12,
    textAlign: "center",
  },
});
