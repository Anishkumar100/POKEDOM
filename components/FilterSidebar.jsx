import { useEffect, useRef, useState } from 'react';
import { Animated, Modal, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

const POKEMON_TYPES = [
  { name: 'Normal', emoji: '⚪', value: 'normal' },
  { name: 'Fire', emoji: '🔥', value: 'fire' },
  { name: 'Water', emoji: '💧', value: 'water' },
  { name: 'Electric', emoji: '⚡', value: 'electric' },
  { name: 'Grass', emoji: '🌿', value: 'grass' },
  { name: 'Ice', emoji: '❄️', value: 'ice' },
  { name: 'Fighting', emoji: '🥊', value: 'fighting' },
  { name: 'Poison', emoji: '☠️', value: 'poison' },
  { name: 'Ground', emoji: '🏔️', value: 'ground' },
  { name: 'Flying', emoji: '🦅', value: 'flying' },
  { name: 'Psychic', emoji: '🔮', value: 'psychic' },
  { name: 'Bug', emoji: '🐛', value: 'bug' },
  { name: 'Rock', emoji: '🪨', value: 'rock' },
  { name: 'Ghost', emoji: '👻', value: 'ghost' },
  { name: 'Dragon', emoji: '🐉', value: 'dragon' },
  { name: 'Dark', emoji: '🌑', value: 'dark' },
  { name: 'Steel', emoji: '⚙️', value: 'steel' },
  { name: 'Fairy', emoji: '🧚', value: 'fairy' },
];

const GENERATIONS = [
  { name: 'Gen 1', range: '1-151', min: 1, max: 151 },
  { name: 'Gen 2', range: '152-251', min: 152, max: 251 },
  { name: 'Gen 3', range: '252-386', min: 252, max: 386 },
];

const SORT_OPTIONS = [
  { name: 'ID (Low to High)', value: 'id-asc' },
  { name: 'Name (A-Z)', value: 'name-asc' },
  { name: 'Name (Z-A)', value: 'name-desc' },
];

export default function FilterSidebar({ visible, onClose, onApply, currentFilters }) {
  const [selectedType, setSelectedType] = useState(currentFilters.type || null);
  const [selectedGen, setSelectedGen] = useState(currentFilters.generation || null);
  const [selectedSort, setSelectedSort] = useState(currentFilters.sort || 'id-asc');
  
  const slideAnim = useRef(new Animated.Value(-300)).current;

  useEffect(() => {
    if (visible) {
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }).start();
    } else {
      Animated.timing(slideAnim, {
        toValue: -300,
        duration: 300,
        useNativeDriver: true,
      }).start();
    }
  }, [visible]);

  const handleApply = () => {
    onApply({
      type: selectedType,
      generation: selectedGen,
      sort: selectedSort,
    });
    onClose();
  };

  const handleReset = () => {
    setSelectedType(null);
    setSelectedGen(null);
    setSelectedSort('id-asc');
    onApply({
      type: null,
      generation: null,
      sort: 'id-asc',
    });
  };

  return (
    <Modal
      visible={visible}
      animationType="none"
      transparent={true}
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <TouchableOpacity 
          style={styles.overlayTouch} 
          activeOpacity={1}
          onPress={onClose} 
        />
        
        <Animated.View 
          style={[
            styles.sidebar,
            {
              transform: [{ translateX: slideAnim }],
            },
          ]}
        >
          <View style={styles.header}>
            <Text style={styles.headerText}>⚙️ Filters</Text>
            <TouchableOpacity onPress={onClose}>
              <Text style={styles.closeButton}>✕</Text>
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
            {/* Types */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>📊 Filter by Type</Text>
              <View style={styles.typeGrid}>
                {POKEMON_TYPES.map((type) => (
                  <TouchableOpacity
                    key={type.value}
                    style={[
                      styles.typeButton,
                      selectedType === type.value && styles.typeButtonActive,
                    ]}
                    onPress={() => setSelectedType(selectedType === type.value ? null : type.value)}
                  >
                    <Text style={styles.typeEmoji}>{type.emoji}</Text>
                    <Text style={styles.typeText}>{type.name}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            {/* Generation */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>🎮 Generation</Text>
              {GENERATIONS.map((gen) => (
                <TouchableOpacity
                  key={gen.name}
                  style={styles.radioOption}
                  onPress={() => setSelectedGen(selectedGen === gen.name ? null : gen.name)}
                >
                  <View style={styles.radio}>
                    {selectedGen === gen.name && <View style={styles.radioInner} />}
                  </View>
                  <Text style={styles.radioText}>
                    {gen.name} ({gen.range})
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            {/* Sort */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>🔄 Sort By</Text>
              {SORT_OPTIONS.map((option) => (
                <TouchableOpacity
                  key={option.value}
                  style={styles.radioOption}
                  onPress={() => setSelectedSort(option.value)}
                >
                  <View style={styles.radio}>
                    {selectedSort === option.value && <View style={styles.radioInner} />}
                  </View>
                  <Text style={styles.radioText}>{option.name}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </ScrollView>

          {/* Buttons */}
          <View style={styles.footer}>
            <TouchableOpacity style={styles.resetButton} onPress={handleReset}>
              <Text style={styles.resetButtonText}>Reset</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.applyButton} onPress={handleApply}>
              <Text style={styles.applyButtonText}>Apply</Text>
            </TouchableOpacity>
          </View>
        </Animated.View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    flexDirection: 'row',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  overlayTouch: {
    flex: 1,
  },
  sidebar: {
    width: 300,
    backgroundColor: '#fff',
    shadowColor: '#000',
    shadowOffset: { width: 2, height: 0 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 10,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
    backgroundColor: '#fff',
  },
  headerText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
  },
  closeButton: {
    fontSize: 28,
    color: '#666',
    fontWeight: '300',
  },
  content: {
    flex: 1,
    padding: 20,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#333',
    marginBottom: 12,
  },
  typeGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  typeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  typeButtonActive: {
    backgroundColor: '#FFE5E5',
    borderColor: '#FF6B6B',
  },
  typeEmoji: {
    fontSize: 16,
    marginRight: 4,
  },
  typeText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#333',
  },
  radioOption: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
  },
  radio: {
    width: 18,
    height: 18,
    borderRadius: 9,
    borderWidth: 2,
    borderColor: '#FF6B6B',
    marginRight: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  radioInner: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#FF6B6B',
  },
  radioText: {
    fontSize: 14,
    color: '#333',
  },
  footer: {
    flexDirection: 'row',
    padding: 16,
    gap: 12,
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
    backgroundColor: '#fff',
  },
  resetButton: {
    flex: 1,
    backgroundColor: '#f5f5f5',
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
  },
  resetButtonText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#666',
  },
  applyButton: {
    flex: 1,
    backgroundColor: '#FF6B6B',
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
  },
  applyButtonText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#fff',
  },
});
