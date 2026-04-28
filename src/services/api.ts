import {
    collection,
    doc,
    addDoc,
    onSnapshot,
    query,
    orderBy,
    limit,
    updateDoc,
    arrayUnion,
    arrayRemove,
    serverTimestamp,
    runTransaction,
    increment,
    getDoc,
    setDoc,
    getDocs,
} from "firebase/firestore";
import { auth, db } from "./firebase";

export interface Post {
    id: string;
    authorId: string;
    authorName: string;
    authorAvatar?: string;
    content: string;
    imageUrl?: string;
    tags?: string[];
    createdAt: any;
    likesCount: number;
    likedBy: string[];
    commentsCount: number;
}

export interface Comment {
    id: string;
    authorId: string;
    authorName: string;
    text: string;
    createdAt: any;
}

export interface NotificationItem {
    id: string;
    recipientId: string;
    type: "like" | "comment";
    actorName: string;
    postId: string;
    postPreview: string;
    read: boolean;
    createdAt: any;
}

const postsCollection = collection(db, "posts");
const notificationsCollection = collection(db, "notifications");

function mapPost(docSnap: any): Post {
    const data = docSnap.data();
    return {
        id: docSnap.id,
        authorId: data.authorId,
        authorName: data.authorName || "Unknown",
        authorAvatar: data.authorAvatar,
        content: data.content || "",
        imageUrl: data.imageUrl,
        tags: data.tags ?? [],
        createdAt: data.createdAt,
        likesCount: data.likesCount ?? 0,
        likedBy: data.likedBy ?? [],
        commentsCount: data.commentsCount ?? 0,
    };
}

export function subscribePosts(
    pageSize: number,
    onUpdate: (posts: Post[]) => void,
    onError?: (error: Error) => void
) {
    const postsQuery = query(
        postsCollection,
        orderBy("createdAt", "desc"),
        limit(pageSize)
    );

    return onSnapshot(
        postsQuery,
        (snapshot) => {
            const posts = snapshot.docs.map((docSnap) => mapPost(docSnap));
            onUpdate(posts);
        },
        (error) => {
            if (onError) onError(error);
        }
    );
}

export async function createPost(
    authorId: string,
    authorName: string,
    authorAvatar: string | undefined,
    content: string,
    imageUrl?: string,
    tags?: string[]
) {
    const sanitizedTags = tags
        ?.map((tag) => tag.trim().toLowerCase())
        .filter(Boolean);

    const newPostRef = await addDoc(postsCollection, {
        authorId,
        authorName,
        authorAvatar,
        content,
        imageUrl,
        tags: sanitizedTags || [],
        createdAt: serverTimestamp(),
        likesCount: 0,
        likedBy: [],
        commentsCount: 0,
    });

    const created = await getDoc(newPostRef);
    return mapPost(created);
}

export async function seedSamplePosts(authorId: string, authorName: string) {
    const samplePosts = [
        {
            content: "Sharing a quick study tip: review your notes every evening for 15 minutes.",
            tags: ["studygroup", "campuslife"],
        },
        {
            content: "Looking for a partner to prepare for the final project presentation.",
            tags: ["project", "teamwork"],
        },
        {
            content: "Anyone interested in a morning run around campus this weekend?",
            tags: ["fitness", "campuslife"],
        },
    ];

    await Promise.all(
        samplePosts.map((post) =>
            createPost(authorId, authorName, undefined, post.content, undefined, post.tags)
        )
    );
}

export async function togglePostLike(
    postId: string,
    userId: string,
    currentlyLiked: boolean,
    postAuthorId: string,
    postContent: string
) {
    const postRef = doc(postsCollection, postId);
    await updateDoc(postRef, {
        likesCount: increment(currentlyLiked ? -1 : 1),
        likedBy: currentlyLiked ? arrayRemove(userId) : arrayUnion(userId),
    });

    if (!currentlyLiked && postAuthorId !== userId) {
        const actorName = auth.currentUser?.displayName || "Someone";
        await createNotification({
            recipientId: postAuthorId,
            type: "like",
            actorName,
            postId,
            postPreview: postContent.slice(0, 60),
        });
    }
}

export async function addComment(
    postId: string,
    text: string,
    authorId: string,
    authorName: string,
    postAuthorId: string,
    postContent: string
) {
    const postRef = doc(postsCollection, postId);
    const commentsCollection = collection(postRef, "comments");

    await runTransaction(db, async (transaction) => {
        const postSnapshot = await transaction.get(postRef);
        if (!postSnapshot.exists()) {
            throw new Error("Post does not exist.");
        }

        const commentRef = doc(commentsCollection);
        transaction.set(commentRef, {
            authorId,
            authorName,
            text,
            createdAt: serverTimestamp(),
        });
        transaction.update(postRef, {
            commentsCount: increment(1),
        });
    });

    if (postAuthorId !== authorId) {
        await createNotification({
            recipientId: postAuthorId,
            type: "comment",
            actorName: authorName,
            postId,
            postPreview: postContent.slice(0, 60),
        });
    }
}

export function subscribeComments(
    postId: string,
    onUpdate: (comments: Comment[]) => void,
    onError?: (error: Error) => void
) {
    const postRef = doc(postsCollection, postId);
    const commentsCollection = collection(postRef, "comments");
    const commentsQuery = query(commentsCollection, orderBy("createdAt", "asc"));

    return onSnapshot(
        commentsQuery,
        (snapshot) => {
            const comments = snapshot.docs.map((docSnap) => ({
                id: docSnap.id,
                ...(docSnap.data() as Omit<Comment, "id">),
            }));
            onUpdate(comments as Comment[]);
        },
        (error) => {
            if (onError) onError(error);
        }
    );
}

export async function deleteComment(postId: string, commentId: string) {
    const postRef = doc(postsCollection, postId);
    const commentRef = doc(collection(postRef, "comments"), commentId);

    await runTransaction(db, async (transaction) => {
        const commentSnapshot = await transaction.get(commentRef);
        if (!commentSnapshot.exists()) {
            return;
        }

        transaction.delete(commentRef);
        transaction.update(postRef, {
            commentsCount: increment(-1),
        });
    });
}

export async function createNotification({
    recipientId,
    type,
    actorName,
    postId,
    postPreview,
}: {
    recipientId: string;
    type: "like" | "comment";
    actorName: string;
    postId: string;
    postPreview: string;
}) {
    await addDoc(notificationsCollection, {
        recipientId,
        type,
        actorName,
        postId,
        postPreview,
        read: false,
        createdAt: serverTimestamp(),
    });
}

export function subscribeNotifications(
    recipientId: string,
    onUpdate: (items: NotificationItem[]) => void,
    onError?: (error: Error) => void
) {
    const notificationQuery = query(
        notificationsCollection,
        orderBy("createdAt", "desc")
    );

    return onSnapshot(
        notificationQuery,
        (snapshot) => {
            const notifications = snapshot.docs
                .map((docSnap) => ({
                    id: docSnap.id,
                    ...(docSnap.data() as Omit<NotificationItem, "id">),
                }))
                .filter((item) => item.recipientId === recipientId);
            onUpdate(notifications as NotificationItem[]);
        },
        (error) => {
            if (onError) onError(error);
        }
    );
}

export async function markNotificationRead(notificationId: string) {
    const notificationRef = doc(notificationsCollection, notificationId);
    await updateDoc(notificationRef, {
        read: true,
    });
}

export async function getPopularPosts(limitCount = 10) {
    const popularQuery = query(
        postsCollection,
        orderBy("likesCount", "desc"),
        limit(limitCount)
    );
    const snapshot = await getDocs(popularQuery);
    return snapshot.docs.map((docSnap) => mapPost(docSnap));
}
