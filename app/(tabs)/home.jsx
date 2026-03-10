import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { ActivityIndicator, Image, ScrollView, StatusBar, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import FilterSidebar from "../../components/FilterSidebar";
import { useFavorites } from "../../hooks/useFavourites";

const typeColors = {
  normal: '#A8A878', fire: '#F08030', water: '#6890F0', electric: '#F8D030',
  grass: '#78C850', ice: '#98D8D8', fighting: '#C03028', poison: '#A040A0',
  ground: '#E0C068', flying: '#A890F0', psychic: '#F85888', bug: '#A8B820',
  rock: '#B8A038', ghost: '#705898', dragon: '#7038F8', dark: '#705848',
  steel: '#B8B8D0', fairy: '#EE99AC',
};

const GENERATION_RANGES = {
  'Gen 1': { min: 1, max: 151 },
  'Gen 2': { min: 152, max: 251 },
  'Gen 3': { min: 252, max: 386 },
};

export default function Home() {
  const [allPokemons, setAllPokemons] = useState([]);
  const [filteredPokemons, setFilteredPokemons] = useState([]);
  const [loading, setLoading] = useState(false);
  const [filterVisible, setFilterVisible] = useState(false);
  const [searchText, setSearchText] = useState('');
  const [filters, setFilters] = useState({
    type: null,
    generation: null,
    sort: 'id-asc',
  });
  
  const { favorites, toggleFavorite, isFavorite } = useFavorites();

  useEffect(() => {
    fetchPokemons();
  }, [filters.generation]);

  useEffect(() => {
    applyClientSideFilters();
  }, [allPokemons, filters, searchText]);

  const fetchPokemons = async () => {
    setLoading(true);
    try {
      let min = 1;
      let max = 151;

      if (filters.generation) {
        const range = GENERATION_RANGES[filters.generation];
        min = range.min;
        max = range.max;
      }

      const limit = max - min + 1;
      const offset = min - 1;

      const response = await fetch(`https://pokeapi.co/api/v2/pokemon?limit=${limit}&offset=${offset}`);
      
      if (!response.ok) throw new Error('Failed to fetch');
      
      const data = await response.json();
      
      const detailedPokemons = await Promise.all(
        data.results.map(async (pokemon) => {
          try {
            const detailResponse = await fetch(pokemon.url);
            const detailData = await detailResponse.json();
            return {
              name: pokemon.name,
              id: detailData.id,
              image: detailData.sprites.other['official-artwork'].front_default,
              types: detailData.types.map(t => t.type.name),
            };
          } catch (err) {
            return null;
          }
        })
      );
      
      setAllPokemons(detailedPokemons.filter(p => p !== null));
    } catch (error) {
      console.error("Error:", error);
    } finally {
      setLoading(false);
    }
  };

  const applyClientSideFilters = () => {
    let result = [...allPokemons];

    // Search filter
    if (searchText) {
      result = result.filter(p => 
        p.name.toLowerCase().includes(searchText.toLowerCase()) ||
        p.id.toString() === searchText
      );
    }

    // Type filter
    if (filters.type) {
      result = result.filter(p => p.types.includes(filters.type));
    }

    // Sort
    if (filters.sort === 'name-asc') {
      result.sort((a, b) => a.name.localeCompare(b.name));
    } else if (filters.sort === 'name-desc') {
      result.sort((a, b) => b.name.localeCompare(a.name));
    } else {
      result.sort((a, b) => a.id - b.id);
    }

    setFilteredPokemons(result);
  };

  const handleApplyFilters = (newFilters) => {
    setFilters(newFilters);
  };

  const clearSearch = () => {
    setSearchText('');
  };

  // Inside the PokemonCard component, wrap everything in TouchableOpacity:

const PokemonCard = ({ pokemon }) => {
  const bgColor = typeColors[pokemon.types[0]] || '#A8A878';
  const [imageLoading, setImageLoading] = useState(true);
  const favorite = isFavorite(pokemon.id);
  const router = useRouter();  // Add this

  return (
    <TouchableOpacity 
      style={[styles.card, { backgroundColor: bgColor }]}
      onPress={() => router.push(`/pokemon/${pokemon.id}`)}  // Add this
      activeOpacity={0.8}
    >
      <TouchableOpacity
        style={styles.favoriteButton}
        onPress={(e) => {
          e.stopPropagation();  // Prevent navigation when tapping heart
          toggleFavorite(pokemon);
        }}
      >
        <Text style={styles.favoriteIcon}>{favorite ? '❤️' : '🤍'}</Text>
      </TouchableOpacity>

      {/* Rest of the card content stays the same */}
      <View style={styles.imageContainer}>
        {imageLoading && (
          <ActivityIndicator 
            size="large" 
            color="rgba(255,255,255,0.8)" 
            style={styles.imageLoader}
          />
        )}
        <Image 
          source={{ uri: pokemon.image }} 
          style={styles.image} 
          resizeMode="contain"
          onLoadEnd={() => setImageLoading(false)}
        />
      </View>
      
      <Text style={styles.pokemonName}>
        {pokemon.name.charAt(0).toUpperCase() + pokemon.name.slice(1)}
      </Text>
      
      <Text style={styles.pokemonId}>
        #{pokemon.id.toString().padStart(3, '0')}
      </Text>
      
      <View style={styles.typesContainer}>
        {pokemon.types.map((type, i) => (
          <View key={i} style={styles.typeBadge}>
            <Text style={styles.typeText}>{type}</Text>
          </View>
        ))}
      </View>
    </TouchableOpacity>
  );
};


  return (
    <SafeAreaView style={styles.safeContainer}>
      <StatusBar barStyle="dark-content" />
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>Pokedex</Text>
          <TouchableOpacity 
            style={styles.filterButton}
            onPress={() => setFilterVisible(true)}
          >
            <Text style={styles.filterIcon}>⚙️</Text>
            {(filters.type || filters.generation) && (
              <View style={styles.filterBadge} />
            )}
          </TouchableOpacity>
        </View>

        {/* Search Bar */}
        <View style={styles.searchContainer}>
          <Text style={styles.searchIcon}>🔍</Text>
          <TextInput
            style={styles.searchInput}
            placeholder="Search Pokemon by name or ID..."
            value={searchText}
            onChangeText={setSearchText}
            placeholderTextColor="#999"
          />
          {searchText.length > 0 && (
            <TouchableOpacity onPress={clearSearch} style={styles.clearButton}>
              <Text style={styles.clearIcon}>✕</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Active Filters Display */}
        {(filters.generation || filters.type) && (
          <View style={styles.activeFilters}>
            {filters.generation && (
              <View style={styles.filterTag}>
                <Text style={styles.filterTagText}>{filters.generation}</Text>
              </View>
            )}
            {filters.type && (
              <View style={styles.filterTag}>
                <Text style={styles.filterTagText}>{filters.type}</Text>
              </View>
            )}
            <Text style={styles.resultCount}>{filteredPokemons.length} results</Text>
          </View>
        )}
        
        <ScrollView 
          style={styles.scrollView} 
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {loading ? (
            <View style={styles.centerLoader}>
              <ActivityIndicator size="large" color="#007AFF" />
              <Text style={styles.loadingText}>Loading Pokemon...</Text>
            </View>
          ) : filteredPokemons.length === 0 ? (
            <View style={styles.centerLoader}>
              <Text style={styles.emptyText}>No Pokemon found</Text>
              <Text style={styles.emptySubtext}>
                {searchText ? `No results for "${searchText}"` : 'Try different filters'}
              </Text>
            </View>
          ) : (
            <View style={styles.cardsContainer}>
              {filteredPokemons.map((pokemon) => (
                <PokemonCard key={pokemon.id} pokemon={pokemon} />
              ))}
            </View>
          )}
        </ScrollView>
      </View>

      <FilterSidebar
        visible={filterVisible}
        onClose={() => setFilterVisible(false)}
        onApply={handleApplyFilters}
        currentFilters={filters}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeContainer: {
    flex: 1,
    backgroundColor: "#f5f5f5",
  },
  container: { 
    flex: 1, 
    backgroundColor: "#f5f5f5" 
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 8,
  },
  title: {
    fontSize: 32,
    fontWeight: "bold",
    color: "#333"
  },
  filterButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    position: 'relative',
  },
  filterIcon: {
    fontSize: 24,
  },
  filterBadge: {
    position: 'absolute',
    top: 4,
    right: 4,
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#FF6B6B',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    marginHorizontal: 16,
    marginVertical: 12,
    paddingHorizontal: 12,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  searchIcon: {
    fontSize: 20,
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    paddingVertical: 12,
    color: '#333',
  },
  clearButton: {
    width: 28,
    height: 28,
    justifyContent: 'center',
    alignItems: 'center',
  },
  clearIcon: {
    fontSize: 18,
    color: '#999',
  },
  activeFilters: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    marginBottom: 8,
    gap: 8,
  },
  filterTag: {
    backgroundColor: '#FFE5E5',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#FF6B6B',
  },
  filterTagText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FF6B6B',
    textTransform: 'capitalize',
  },
  resultCount: {
    fontSize: 14,
    color: '#666',
    marginLeft: 'auto',
  },
  scrollView: { 
    flex: 1 
  },
  scrollContent: { 
    paddingHorizontal: 10, 
    paddingTop: 10,
    paddingBottom: 20 
  },
  cardsContainer: { 
    flexDirection: "row", 
    flexWrap: "wrap", 
    justifyContent: "space-between" 
  },
  card: { 
    width: "48%", 
    borderRadius: 16, 
    padding: 16, 
    marginBottom: 12, 
    alignItems: "center",
    shadowColor: "#000", 
    shadowOffset: { width: 0, height: 4 }, 
    shadowOpacity: 0.3, 
    shadowRadius: 6, 
    elevation: 8,
    opacity: 0.95,
    position: 'relative',
  },
  favoriteButton: {
    position: 'absolute',
    top: 8,
    right: 8,
    zIndex: 10,
    width: 32,
    height: 32,
    justifyContent: 'center',
    alignItems: 'center',
  },
  favoriteIcon: {
    fontSize: 24,
  },
  imageContainer: {
    width: 96,
    height: 96,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8
  },
  image: { 
    width: 96, 
    height: 96 
  },
  imageLoader: {
    position: 'absolute'
  },
  pokemonName: { 
    fontSize: 18, 
    fontWeight: "700", 
    color: "#fff", 
    marginBottom: 4,
    textAlign: 'center'
  },
  pokemonId: { 
    fontSize: 14, 
    color: "rgba(255,255,255,0.85)", 
    marginBottom: 8,
    fontWeight: '600'
  },
  typesContainer: { 
    flexDirection: "row", 
    gap: 6,
    flexWrap: 'wrap',
    justifyContent: 'center'
  },
  typeBadge: { 
    backgroundColor: "rgba(255,255,255,0.35)", 
    paddingHorizontal: 10, 
    paddingVertical: 5, 
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)'
  },
  typeText: { 
    fontSize: 11, 
    color: "#fff", 
    fontWeight: "600", 
    textTransform: "capitalize" 
  },
  centerLoader: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: 100
  },
  loadingText: { 
    textAlign: "center", 
    fontSize: 16, 
    color: "#666", 
    marginTop: 12,
    fontWeight: '500'
  },
  emptyText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#666',
  },
  emptySubtext: {
    fontSize: 16,
    color: '#999',
    marginTop: 8,
  },
});
