import { useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const FAVORITES_KEY = '@pokemon_favorites';

export function useFavorites() {
  const [favorites, setFavorites] = useState([]);

  useEffect(() => {
    loadFavorites();
  }, []);

  const loadFavorites = async () => {
    try {
      const stored = await AsyncStorage.getItem(FAVORITES_KEY);
      if (stored) {
        setFavorites(JSON.parse(stored));
      }
    } catch (error) {
      console.error('Error loading favorites:', error);
    }
  };

  const toggleFavorite = async (pokemon) => {
    try {
      const isFavorite = favorites.some(fav => fav.id === pokemon.id);
      let newFavorites;

      if (isFavorite) {
        // Remove from favorites
        newFavorites = favorites.filter(fav => fav.id !== pokemon.id);
      } else {
        // Add to favorites
        newFavorites = [...favorites, pokemon];
      }

      setFavorites(newFavorites);
      await AsyncStorage.setItem(FAVORITES_KEY, JSON.stringify(newFavorites));
    } catch (error) {
      console.error('Error toggling favorite:', error);
    }
  };

  const isFavorite = (pokemonId) => {
    return favorites.some(fav => fav.id === pokemonId);
  };

  return {
    favorites,
    toggleFavorite,
    isFavorite,
  };
}
