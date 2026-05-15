import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { doc, setDoc, getDoc, deleteDoc, collection, getDocs } from 'firebase/firestore';
import { db } from '../firebase/config';
import { useAuth } from './AuthContext';
import { toast } from 'react-hot-toast';

const FavoritesContext = createContext({});

export const useFavorites = () => useContext(FavoritesContext);

export function FavoritesProvider({ children }) {
  const { user } = useAuth();
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchFavorites = useCallback(async () => {
    // Load local backup first for instant UI
    let localBackup = [];
    try {
      localBackup = JSON.parse(localStorage.getItem('favorites_backup') || '[]');
    } catch (e) {
      console.error('Error parsing favorites backup:', e);
    }
    setFavorites(localBackup);

    if (!user) return;
    setLoading(true);
    try {
      const colRef = collection(db, 'users', user.uid, 'favorites');
      const snapshot = await getDocs(colRef);
      const items = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
      
      // Merge Cloud and Local (Cloud wins on ID conflict)
      const merged = [...localBackup];
      items.forEach(cloudItem => {
        const index = merged.findIndex(i => i.id === cloudItem.id);
        if (index > -1) merged[index] = cloudItem;
        else merged.push(cloudItem);
      });
      
      setFavorites(merged);
      localStorage.setItem('favorites_backup', JSON.stringify(merged));
    } catch (err) {
      console.error('Error fetching cloud favorites:', err);
      // Fallback is already loaded from localBackup
    }
    setLoading(false);
  }, [user]);

  useEffect(() => { fetchFavorites(); }, [fetchFavorites]);

  const addFavorite = async (item) => {
    const favId = `${item.mediaType}-${item.id}`;
    const favData = {
      ...item,
      id: item.id.toString(),
      addedAt: new Date().toISOString(),
    };

    // 1. Update Local State & Backup immediately
    const updatedFavs = (prev) => [...prev.filter((f) => f.id !== favId), { id: favId, ...favData }];
    setFavorites(updatedFavs);
    
    const currentLocal = (() => {
      try {
        return JSON.parse(localStorage.getItem('favorites_backup') || '[]');
      } catch {
        return [];
      }
    })();
    const newLocal = [...currentLocal.filter(f => f.id !== favId), { id: favId, ...favData }];
    try {
      localStorage.setItem('favorites_backup', JSON.stringify(newLocal));
    } catch (e) {
      console.error('Error saving favorites to local storage:', e);
    }

    // 2. Try Syncing to Cloud
    if (user) {
      try {
        const docRef = doc(db, 'users', user.uid, 'favorites', favId);
        await setDoc(docRef, favData);
      } catch (err) {
        console.warn('Firestore Sync failed (Permissions?), saved to local only:', err);
      }
    }
    
    toast.success(`Saved to Favorites`);
  };

  const removeFavorite = async (mediaType, itemId) => {
    const favId = `${mediaType}-${itemId}`;

    // 1. Update Local State & Backup immediately
    setFavorites((prev) => prev.filter((f) => f.id !== favId));
    try {
      const currentLocal = JSON.parse(localStorage.getItem('favorites_backup') || '[]');
      localStorage.setItem('favorites_backup', JSON.stringify(currentLocal.filter(f => f.id !== favId)));
    } catch (e) {
      console.error('Error removing favorite from local storage:', e);
    }

    // 2. Try Syncing to Cloud
    if (user) {
      try {
        const docRef = doc(db, 'users', user.uid, 'favorites', favId);
        await deleteDoc(docRef);
      } catch (err) {
        console.warn('Firestore Sync failed (Permissions?), removed from local only', err);
      }
    }
    
    toast.success('Removed from Favorites');
  };

  const isFavorite = (mediaType, itemId) => {
    return favorites.some((f) => f.id === `${mediaType}-${itemId}`);
  };

  return (
    <FavoritesContext.Provider value={{ favorites, loading, addFavorite, removeFavorite, isFavorite, fetchFavorites }}>
      {children}
    </FavoritesContext.Provider>
  );
}
