import { doc, getDoc, setDoc, updateDoc } from "firebase/firestore";
import { db } from "./firebase";

export interface UserProfile {
  id: string;
  email: string;
  displayName: string;
  avatarUrl?: string;
  university?: string;
  bio?: string;
  followersCount: number;
  followingCount: number;
}

export async function createOrUpdateUserProfile(
  userId: string,
  profile: Partial<UserProfile>
) {
  const profileRef = doc(db, "users", userId);
  await setDoc(
    profileRef,
    {
      displayName: profile.displayName,
      email: profile.email,
      avatarUrl: profile.avatarUrl,
      university: profile.university,
      bio: profile.bio,
      followersCount: profile.followersCount ?? 0,
      followingCount: profile.followingCount ?? 0,
    },
    { merge: true }
  );
}

export async function fetchUserProfile(userId: string) {
  const profileRef = doc(db, "users", userId);
  const snap = await getDoc(profileRef);

  if (!snap.exists()) {
    return {
      id: userId,
      email: "",
      displayName: "",
      avatarUrl: undefined,
      university: "",
      bio: "",
      followersCount: 0,
      followingCount: 0,
    } as UserProfile;
  }

  const data = snap.data();
  return {
    id: userId,
    email: data.email || "",
    displayName: data.displayName || "",
    avatarUrl: data.avatarUrl,
    university: data.university || "",
    bio: data.bio || "",
    followersCount: data.followersCount ?? 0,
    followingCount: data.followingCount ?? 0,
  } as UserProfile;
}
