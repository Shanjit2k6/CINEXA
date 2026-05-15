import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { doc, setDoc, getDoc, deleteDoc, collection, getDocs } from 'firebase/firestore';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { db } from '../firebase/config';
import { useAuth } from './AuthContext';

const FavoritesContext = createContext({});

export const useFavorites = () => useContext(FavoritesContext);

export function FavoritesProvider({ children }) {
  const { user } = useAuth();
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchFavorites = useCallback(async () => {
    // Load local backup first for instant UI
    try {
      const localData = await AsyncStorage.getItem('favorites_backup');
      const localBackup = localData ? JSON.parse(localData) : [];
      setFavorites(localBackup);

      if (!user) return;
      setLoading(true);
      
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
      await AsyncStorage.setItem('favorites_backup', JSON.stringify(merged));
    } catch (err) {
      console.error('Error in favorites fetch/sync:', err);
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
    setFavorites((prev) => [...prev.filter((f) => f.id !== favId), { id: favId, ...favData }]);
    
    try {
      const localData = await AsyncStorage.getItem('favorites_backup');
      const currentLocal = localData ? JSON.parse(localData) : [];
      const newLocal = [...currentLocal.filter(f => f.id !== favId), { id: favId, ...favData }];
      await AsyncStorage.setItem('favorites_backup', JSON.stringify(newLocal));

      // 2. Try Syncing to Cloud
      if (user) {
        const docRef = doc(db, 'users', user.uid, 'favorites', favId);
        await setDoc(docRef, favData);
      }
    } catch (err) {
      console.warn('Sync failed, saved locally only:', err);
    }
  };

  const removeFavorite = async (mediaType, itemId) => {
    const favId = `${mediaType}-${itemId}`;

    // 1. Update Local State & Backup immediately
    setFavorites((prev) => prev.filter((f) => f.id !== favId));

    try {
      const localData = await AsyncStorage.getItem('favorites_backup');
      const currentLocal = localData ? JSON.parse(localData) : [];
      const newLocal = currentLocal.filter(f => f.id !== favId);
      await AsyncStorage.setItem('favorites_backup', JSON.stringify(newLocal));

      // 2. Try Syncing to Cloud
      if (user) {
        const docRef = doc(db, 'users', user.uid, 'favorites', favId);
        await deleteDoc(docRef);
      }
    } catch (err) {
      console.warn('Sync failed, removed locally only', err);
    }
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
