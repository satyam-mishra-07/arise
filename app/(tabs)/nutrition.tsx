import { View, Text, TextInput, TouchableOpacity, ScrollView, StyleSheet, Alert } from 'react-native';
import { useState } from 'react';
import { colors } from '../../src/theme/colors';
import { typography } from '../../src/theme/typography';
import { useStore } from '../../src/store/useStore';
import { SectionHeader } from '../../src/components/SectionHeader';
import { FoodItem } from '../../src/components/FoodItem';
import { WaterDrops } from '../../src/components/WaterDrops';

type FoodDisplay = { id: number; name: string; category: string; protein: number; serving: string };

export default function NutritionScreen() {
  const todayLog = useStore(s => s.todayLog);
  const foodEntries = useStore(s => s.foodEntries);
  const foodDatabase = useStore(s => s.foodDatabase);
  const logFood = useStore(s => s.logFood);
  const removeFood = useStore(s => s.removeFood);
  const incrementFood = useStore(s => s.incrementFood);
  const setWater = useStore(s => s.setWater);
  const settings = useStore(s => s.settings);
  const createCustomFood = useStore(s => s.createCustomFood);

  const [foodModal, setFoodModal] = useState(false);
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [customModal, setCustomModal] = useState(false);
  const [cf, setCf] = useState({ name: '', protein: '', carbs: '', fat: '' });

  const waterIntake = todayLog?.waterIntake ?? 0;
  const allFoods: FoodDisplay[] = foodDatabase.map(f => ({
    id: f.id,
    name: f.name,
    category: f.category,
    protein: f.protein,
    serving: f.servingDesc,
  }));

  const filtered = search
    ? allFoods.filter(f => f.name.toLowerCase().includes(search.toLowerCase()))
    : selectedCategory
    ? allFoods.filter(f => f.category === selectedCategory)
    : allFoods;

  const categories = [...new Set(allFoods.map(f => f.category))];
  const totalProtein = foodEntries.reduce((s, f) => s + f.protein, 0);
  const totalCalories = foodEntries.reduce((s, f) => s + f.calories, 0);
  const proteinPct = settings.dailyProteinGoal > 0 ? Math.min(100, Math.round((totalProtein / settings.dailyProteinGoal) * 100)) : 0;
  const caloriePct = settings.dailyCalorieGoal > 0 ? Math.min(100, Math.round((totalCalories / settings.dailyCalorieGoal) * 100)) : 0;

  const handleAddFood = (food: FoodDisplay) => {
    logFood(food.id, 1);
    setFoodModal(false);
    setSearch('');
  };

  const handleAddCustom = () => {
    const name = cf.name.trim();
    const protein = parseFloat(cf.protein);
    const carbs = parseFloat(cf.carbs);
    const fat = parseFloat(cf.fat);
    if (!name || isNaN(protein) || isNaN(carbs) || isNaN(fat)) {
      Alert.alert('Invalid', 'Fill all fields with valid numbers');
      return;
    }
    createCustomFood(name, protein, carbs, fat).then(id => {
      if (id) logFood(id, 1);
    });
    setCustomModal(false);
    setCf({ name: '', protein: '', carbs: '', fat: '' });
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.logo}>🍱 NUTRITION</Text>
        <Text style={styles.sublogo}>FUEL THE GRIND</Text>
      </View>

      <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent}>
        <SectionHeader title="WATER INTAKE" sub="STAY HYDRATED" color={colors.accent} />
        <WaterDrops current={waterIntake} goal={settings.dailyWaterGoal} onSet={setWater} />

        <SectionHeader title="PROTEIN TARGET" sub="MUSCLE FUEL" color={colors.green} />
        <View style={styles.targetRow}>
          <View style={[styles.targetCard, { borderColor: `${colors.green}44` }]}>
            <Text style={styles.targetValue}>{totalProtein.toFixed(0)}</Text>
            <Text style={styles.targetLabel}>Protein (g)</Text>
            <View style={[styles.bar, { backgroundColor: colors.card }]}>
              <View style={[styles.barFill, { width: `${proteinPct}%`, backgroundColor: colors.green }]} />
            </View>
          </View>
          <View style={[styles.targetCard, { borderColor: `${colors.orange}44` }]}>
            <Text style={styles.targetValue}>{totalCalories.toFixed(0)}</Text>
            <Text style={styles.targetLabel}>Calories</Text>
            <View style={[styles.bar, { backgroundColor: colors.card }]}>
              <View style={[styles.barFill, { width: `${caloriePct}%`, backgroundColor: colors.orange }]} />
            </View>
          </View>
        </View>

        <SectionHeader title="FOOD LOG" sub="TRACK YOUR MEALS" color={colors.gold} />

        {foodEntries.length > 0 ? (
          <View style={styles.foodList}>
            {foodEntries.map(f => (
              <FoodItem
                key={f.id}
                name={f.foodName}
                emoji="🍽️"
                kcal={f.calories}
                protein={f.protein}
                servings={f.servings}
                onPlus={() => incrementFood(f.id)}
                onMinus={() => removeFood(f.id)}
              />
            ))}
          </View>
        ) : (
          <Text style={styles.emptyText}>No food logged today. Tap + to add.</Text>
        )}

        <TouchableOpacity style={styles.addBtn} onPress={() => setFoodModal(true)}>
          <Text style={styles.addBtnText}>+ ADD FOOD</Text>
        </TouchableOpacity>

        {foodModal && (
          <View style={styles.modal}>
            <TouchableOpacity
              style={styles.modalBackdrop}
              activeOpacity={1}
              onPress={() => { setFoodModal(false); setSearch(''); }}
            />
            <View style={styles.modalContent}>
              <Text style={styles.modalTitle}>ADD FOOD</Text>
              <TextInput
                style={styles.searchInput}
                placeholder="Search foods..."
                placeholderTextColor={colors.muted}
                value={search}
                onChangeText={setSearch}
              />
              {!search && (
                <ScrollView horizontal style={styles.catRow} contentContainerStyle={styles.catRowContent} showsHorizontalScrollIndicator={false}>
                  <TouchableOpacity
                    style={[styles.catChip, !selectedCategory && styles.catChipActive]}
                    onPress={() => setSelectedCategory(null)}
                  >
                    <Text style={[styles.catText, !selectedCategory && styles.catTextActive]}>All</Text>
                  </TouchableOpacity>
                  {categories.map(c => (
                    <TouchableOpacity
                      key={c}
                      style={[styles.catChip, selectedCategory === c && styles.catChipActive]}
                      onPress={() => setSelectedCategory(c)}
                    >
                      <Text style={[styles.catText, selectedCategory === c && styles.catTextActive]}>{c}</Text>
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              )}
              <ScrollView style={styles.foodListModal}>
                {filtered.map(f => (
                  <TouchableOpacity key={f.id} style={styles.foodRow} onPress={() => handleAddFood(f)}>
                    <View>
                      <Text style={styles.foodRowName}>{f.name}</Text>
                      <Text style={styles.foodRowServing}>{f.serving}</Text>
                    </View>
                    <View style={styles.foodRowMacros}>
                      <Text style={{ color: colors.green, fontSize: 11 }}>{f.protein}g protein</Text>
                    </View>
                  </TouchableOpacity>
                ))}
              </ScrollView>
              <TouchableOpacity style={styles.customFoodBtn} onPress={() => { setFoodModal(false); setCustomModal(true); }}>
                <Text style={styles.customFoodBtnText}>+ CREATE CUSTOM FOOD</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.closeBtn} onPress={() => { setFoodModal(false); setSearch(''); }}>
                <Text style={styles.closeBtnText}>CLOSE</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        {customModal && (
          <View style={styles.modal}>
            <View style={styles.modalContent}>
              <Text style={styles.modalTitle}>CUSTOM FOOD</Text>
              <TextInput style={styles.input} placeholder="Name" placeholderTextColor={colors.muted} value={cf.name} onChangeText={t => setCf(p => ({ ...p, name: t }))} />
              <TextInput style={styles.input} placeholder="Protein (g/100g)" placeholderTextColor={colors.muted} keyboardType="decimal-pad" value={cf.protein} onChangeText={t => setCf(p => ({ ...p, protein: t }))} />
              <TextInput style={styles.input} placeholder="Carbs (g/100g)" placeholderTextColor={colors.muted} keyboardType="decimal-pad" value={cf.carbs} onChangeText={t => setCf(p => ({ ...p, carbs: t }))} />
              <TextInput style={styles.input} placeholder="Fat (g/100g)" placeholderTextColor={colors.muted} keyboardType="decimal-pad" value={cf.fat} onChangeText={t => setCf(p => ({ ...p, fat: t }))} />
              <TouchableOpacity style={styles.addBtn} onPress={handleAddCustom}>
                <Text style={styles.addBtnText}>SAVE & ADD</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.closeBtn} onPress={() => setCustomModal(false)}>
                <Text style={styles.closeBtnText}>CANCEL</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: {
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    padding: 16,
    paddingTop: 50,
  },
  logo: {
    fontFamily: typography.fontFamily.orbitronBlack,
    fontSize: 16,
    color: colors.accent,
    letterSpacing: 3,
  },
  sublogo: { color: colors.muted, fontSize: 10, letterSpacing: 2 },
  scroll: { flex: 1 },
  scrollContent: { padding: 16, paddingBottom: 100 },
  targetRow: { flexDirection: 'row', gap: 12, marginBottom: 16 },
  targetCard: {
    flex: 1,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
  },
  targetValue: {
    color: colors.text,
    fontSize: 22,
    fontFamily: typography.fontFamily.orbitronBlack,
    fontWeight: '900',
  },
  targetLabel: { color: colors.muted, fontSize: 10, letterSpacing: 1 },
  bar: { height: 6, borderRadius: 3, marginTop: 6 },
  barFill: { height: '100%', borderRadius: 3 },
  foodList: { gap: 4, marginBottom: 12 },
  emptyText: { color: colors.muted, fontSize: 12, textAlign: 'center', marginVertical: 24 },
  addBtn: {
    backgroundColor: `${colors.accent}22`,
    borderWidth: 1,
    borderColor: colors.accent,
    borderRadius: 10,
    padding: 12,
    alignItems: 'center',
    marginBottom: 12,
  },
  addBtnText: {
    color: colors.accent,
    fontFamily: typography.fontFamily.rajdhaniBold,
    fontWeight: '700',
    fontSize: 13,
  },
  modal: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.85)',
    zIndex: 100,
  },
  modalBackdrop: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  modalContent: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    top: '20%',
    backgroundColor: colors.surface,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
    paddingBottom: 0,
    flexDirection: 'column',
  },
  modalTitle: {
    color: colors.accent,
    fontSize: 14,
    fontFamily: typography.fontFamily.orbitron,
    letterSpacing: 2,
    marginBottom: 12,
  },
  searchInput: {
    backgroundColor: colors.card,
    borderRadius: 8,
    padding: 10,
    color: colors.text,
    fontSize: 13,
    marginBottom: 8,
  },
  catRow: { marginBottom: 8, maxHeight: 32 },
  catRowContent: { flexDirection: 'row', gap: 6, alignItems: 'center' },
  catChip: {
    backgroundColor: colors.card,
    borderRadius: 16,
    paddingHorizontal: 12,
    paddingVertical: 6,
    marginRight: 6,
  },
  catChipActive: { backgroundColor: colors.accent },
  catText: { color: colors.muted, fontSize: 11 },
  catTextActive: { color: colors.background, fontWeight: '600' },
  foodListModal: { flex: 1 },
  foodRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  foodRowName: { color: colors.text, fontSize: 13 },
  foodRowServing: { color: colors.muted, fontSize: 10 },
  foodRowMacros: { flexDirection: 'row', gap: 8 },
  customFoodBtn: {
    backgroundColor: `${colors.purple}22`,
    borderWidth: 1,
    borderColor: colors.purple,
    borderRadius: 10,
    padding: 10,
    alignItems: 'center',
    marginTop: 8,
  },
  customFoodBtnText: { color: colors.purple, fontSize: 12, fontWeight: '600' },
  closeBtn: { padding: 12, alignItems: 'center', marginTop: 4 },
  closeBtnText: { color: colors.muted, fontSize: 12 },
  input: {
    backgroundColor: colors.card,
    borderRadius: 8,
    padding: 10,
    color: colors.text,
    fontSize: 13,
    marginBottom: 8,
  },
});
