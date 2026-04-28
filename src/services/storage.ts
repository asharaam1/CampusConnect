import { ref, uploadBytesResumable, getDownloadURL } from 'firebase/storage';
import { storage, auth } from './firebase';

export async function uploadProfilePhoto(
  uri: string,
  onProgress?: (percent: number) => void
): Promise<string> {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('Not authenticated');

  const response = await fetch(uri);
  const blob = await response.blob();

  const storageRef = ref(storage, `profiles/${uid}/avatar.jpg`);
  const uploadTask = uploadBytesResumable(storageRef, blob);

  return new Promise((resolve, reject) => {
    uploadTask.on(
      'state_changed',
      (snapshot) => {
        const progress = (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
        onProgress?.(progress);
      },
      reject,
      async () => {
        const url = await getDownloadURL(uploadTask.snapshot.ref);
        resolve(url);
      }
    );
  });
}

export async function uploadPostImage(
  uri: string,
  onProgress?: (percent: number) => void
): Promise<string> {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error("Not authenticated");

  const response = await fetch(uri);
  const blob = await response.blob();
  const filename = `posts/${uid}/${Date.now()}.jpg`;
  const storageRef = ref(storage, filename);
  const uploadTask = uploadBytesResumable(storageRef, blob);

  return new Promise((resolve, reject) => {
    uploadTask.on(
      "state_changed",
      (snapshot) => {
        const progress = (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
        onProgress?.(progress);
      },
      reject,
      async () => {
        const url = await getDownloadURL(uploadTask.snapshot.ref);
        resolve(url);
      }
    );
  });
}
