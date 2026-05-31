export interface SeedFood {
  name: string;
  calories: number;
  protein: number;
  servingDesc: string;
  emoji: string;
  category: string;
}

export const SEED_FOODS: SeedFood[] = [
  { name: 'Eggs (2)', calories: 140, protein: 12, servingDesc: '2 eggs', emoji: '🥚', category: 'protein' },
  { name: 'Egg Whites (3)', calories: 51, protein: 10, servingDesc: '3 egg whites', emoji: '🥚', category: 'protein' },
  { name: 'Milk (250ml)', calories: 150, protein: 8, servingDesc: '250ml', emoji: '🥛', category: 'protein' },
  { name: 'Dahi (Curd) (100g)', calories: 60, protein: 3.5, servingDesc: '100g', emoji: '🍶', category: 'protein' },
  { name: 'Paneer (100g)', calories: 265, protein: 18, servingDesc: '100g', emoji: '🧀', category: 'protein' },
  { name: 'Chhena (100g)', calories: 220, protein: 15, servingDesc: '100g', emoji: '🧀', category: 'protein' },
  { name: 'Chicken (100g)', calories: 165, protein: 31, servingDesc: '100g', emoji: '🍗', category: 'protein' },
  { name: 'Fish (100g)', calories: 130, protein: 25, servingDesc: '100g', emoji: '🐟', category: 'protein' },
  { name: 'Soya Chunks (50g dry)', calories: 170, protein: 25, servingDesc: '50g dry', emoji: '🌱', category: 'protein' },
  { name: 'Dal (1 bowl)', calories: 120, protein: 8, servingDesc: '1 bowl', emoji: '🫘', category: 'protein' },
  { name: 'Chana (1 bowl)', calories: 180, protein: 10, servingDesc: '1 bowl', emoji: '🫘', category: 'protein' },
  { name: 'Whey Protein (1 scoop)', calories: 126, protein: 24, servingDesc: '1 scoop', emoji: '💪', category: 'protein' },
  { name: 'Rice (1 bowl cooked)', calories: 200, protein: 4, servingDesc: '1 bowl cooked', emoji: '🍚', category: 'carbs' },
  { name: 'Roti (2)', calories: 160, protein: 5, servingDesc: '2 rotis', emoji: '🫓', category: 'carbs' },
  { name: 'Bread (2 slices)', calories: 140, protein: 4, servingDesc: '2 slices', emoji: '🍞', category: 'carbs' },
  { name: 'Poha (1 bowl)', calories: 180, protein: 4, servingDesc: '1 bowl', emoji: '🍚', category: 'carbs' },
  { name: 'Almonds (10)', calories: 70, protein: 2.5, servingDesc: '10 almonds', emoji: '🥜', category: 'fats' },
  { name: 'Cashews (10)', calories: 80, protein: 2, servingDesc: '10 cashews', emoji: '🥜', category: 'fats' },
  { name: 'Ghee (1 tsp)', calories: 45, protein: 0, servingDesc: '1 tsp', emoji: '🧈', category: 'fats' },
  { name: 'Banana (1)', calories: 90, protein: 1, servingDesc: '1 medium', emoji: '🍌', category: 'fruit' },
  { name: 'Apple (1)', calories: 95, protein: 0.5, servingDesc: '1 medium', emoji: '🍎', category: 'fruit' },
  { name: 'Orange (1)', calories: 60, protein: 1, servingDesc: '1 medium', emoji: '🍊', category: 'fruit' },
  { name: 'Khichdi (1 bowl)', calories: 220, protein: 8, servingDesc: '1 bowl', emoji: '🍲', category: 'meal' },
  { name: 'Idli (2)', calories: 140, protein: 4, servingDesc: '2 idlis', emoji: '🫓', category: 'meal' },
  { name: 'Dosa (1)', calories: 160, protein: 4, servingDesc: '1 medium', emoji: '🫓', category: 'meal' },
  { name: 'Sambar (1 bowl)', calories: 100, protein: 5, servingDesc: '1 bowl', emoji: '🫘', category: 'meal' },
];
