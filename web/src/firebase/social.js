import { collection, addDoc, getDocs, doc, updateDoc, query, where, orderBy, serverTimestamp, setDoc, getDoc, arrayUnion, arrayRemove, onSnapshot } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { updateProfile } from 'firebase/auth';
import { db, storage, auth } from './config';

// --- COMMENTS & COMMUNITY ---

// Add a new comment or reply
export async function addComment(movieId, text, parentId = null) {
  if (!auth.currentUser) throw new Error('Not authenticated');
  const user = auth.currentUser;
  
  const commentData = {
    movieId: movieId.toString(),
    userId: user.uid,
    userName: user.displayName || 'Anonymous',
    userAvatar: user.photoURL || '',
    text,
    likes: [],
    parentId, // null for main comments, ID for replies
    createdAt: serverTimestamp(),
  };

  const docRef = await addDoc(collection(db, 'comments'), commentData);
  
  // If it's a reply, notify the parent comment owner
  if (parentId) {
    const parentDoc = await getDoc(doc(db, 'comments', parentId));
    if (parentDoc.exists()) {
      const pData = parentDoc.data();
      if (pData.userId !== user.uid) { // Don't notify yourself
        await createNotification(pData.userId, 'reply', `${user.displayName || 'Someone'} replied to your comment.`, `/movie/${movieId}`);
      }
    }
  }

  return { id: docRef.id, ...commentData };
}

// Fetch comments for a movie
export async function getComments(movieId) {
  const q = query(
    collection(db, 'comments'), 
    where('movieId', '==', movieId.toString())
  );
  const snap = await getDocs(q);
  const comments = [];
  snap.forEach(doc => {
    comments.push({ id: doc.id, ...doc.data() });
  });
  comments.sort((a, b) => {
    const timeA = a.createdAt?.toMillis ? a.createdAt.toMillis() : (a.createdAt ? a.createdAt : 0);
    const timeB = b.createdAt?.toMillis ? b.createdAt.toMillis() : (b.createdAt ? b.createdAt : 0);
    return timeB - timeA;
  });
  return comments;
}

// Subscribe to comments in real-time
export function subscribeToComments(movieId, callback) {
  const q = query(
    collection(db, 'comments'), 
    where('movieId', '==', movieId.toString())
  );
  return onSnapshot(q, (snap) => {
    const comments = [];
    snap.forEach(doc => {
      comments.push({ id: doc.id, ...doc.data() });
    });
    comments.sort((a, b) => {
      const timeA = a.createdAt?.toMillis ? a.createdAt.toMillis() : (a.createdAt ? a.createdAt : Date.now());
      const timeB = b.createdAt?.toMillis ? b.createdAt.toMillis() : (b.createdAt ? b.createdAt : Date.now());
      return timeB - timeA;
    });
    callback(comments);
  }, (error) => {
    console.error("Comments subscription error:", error);
  });
}

// Like or unlike a comment
export async function toggleLikeComment(commentId, moviePath) {
  if (!auth.currentUser) throw new Error('Not authenticated');
  const user = auth.currentUser;
  const commentRef = doc(db, 'comments', commentId);
  const commentSnap = await getDoc(commentRef);
  
  if (!commentSnap.exists()) return;
  const data = commentSnap.data();
  const hasLiked = data.likes?.includes(user.uid);

  if (hasLiked) {
    await updateDoc(commentRef, { likes: arrayRemove(user.uid) });
  } else {
    await updateDoc(commentRef, { likes: arrayUnion(user.uid) });
    // Notify owner
    if (data.userId !== user.uid) {
      await createNotification(data.userId, 'like', `${user.displayName || 'Someone'} liked your comment.`, moviePath);
    }
  }
}

// --- NOTIFICATIONS ---

// Internal function to create a notification
async function createNotification(userId, type, message, link) {
  const notifData = {
    userId,
    type,
    message,
    link,
    read: false,
    createdAt: serverTimestamp(),
  };
  await addDoc(collection(db, 'notifications'), notifData);
}

// Fetch user's notifications
export async function getUserNotifications() {
  if (!auth.currentUser) return [];
  const q = query(
    collection(db, 'notifications'),
    where('userId', '==', auth.currentUser.uid),
    orderBy('createdAt', 'desc')
  );
  const snap = await getDocs(q);
  const notifs = [];
  snap.forEach(doc => notifs.push({ id: doc.id, ...doc.data() }));
  return notifs;
}

// Mark notifications as read
export async function markNotificationsRead() {
  if (!auth.currentUser) return;
  const q = query(
    collection(db, 'notifications'),
    where('userId', '==', auth.currentUser.uid),
    where('read', '==', false)
  );
  const snap = await getDocs(q);
  snap.forEach(async (docSnap) => {
    await updateDoc(doc(db, 'notifications', docSnap.id), { read: true });
  });
}

// --- AVATARS & PROFILE ---

// Upload a custom avatar
export async function uploadAvatar(file) {
  if (!auth.currentUser) throw new Error('Not authenticated');
  const user = auth.currentUser;
  
  // Create a reference to storage path e.g., avatars/user_123.jpg
  const avatarRef = ref(storage, `avatars/${user.uid}_${Date.now()}`);
  
  // Upload file
  await uploadBytes(avatarRef, file);
  
  // Get URL
  const downloadURL = await getDownloadURL(avatarRef);
  
  // Update Profile
  await updateProfile(user, { photoURL: downloadURL });
  
  return downloadURL;
}

// Update display name
export async function updateDisplayName(name) {
  if (!auth.currentUser) throw new Error('Not authenticated');
  await updateProfile(auth.currentUser, { displayName: name });
  return true;
}
