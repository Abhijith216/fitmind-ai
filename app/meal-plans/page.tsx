'use client';
import React, { useState, useMemo, useCallback } from 'react';
import { useUser } from '../context/UserContext';
import { useAIInsights } from '../hooks/useAIInsights';

// ═════════════════════════════════════════════════════════════════════
// 1. STRATEGIES DATABASE
// ═════════════════════════════════════════════════════════════════════
interface Strategy {
  id: string;
  name: string;
  tagline: string;
  cals: number;
  p: number;
  c: number;
  f: number;
  freq: string;
  recoveryFocus: string;
  bestFor: string;
  weeklyProgress: string;
  color: string;
}

const STRATEGIES: Strategy[] = [
  {
    id: 'lean-bulk',
    name: 'Lean Bulk (Clean Surplus)',
    tagline: 'Controlled +300 kcal surplus to maximize muscle hypertrophy while minimizing fat accretion.',
    cals: 2850,
    p: 210,
    c: 340,
    f: 75,
    freq: '5 Meals / Day',
    recoveryFocus: 'High Carbohydrate Glycogen Replenishment',
    bestFor: 'Hypertrophy & Hardgainers',
    weeklyProgress: '+0.25 kg / week (Lean Mass)',
    color: 'var(--neon)',
  },
  {
    id: 'aggressive-bulk',
    name: 'Aggressive Bulk',
    tagline: '+500 kcal surplus engineered for maximal strength gains & rapid tissue building.',
    cals: 3350,
    p: 235,
    c: 430,
    f: 95,
    freq: '6 Meals / Day',
    recoveryFocus: 'Maximal Nitrogen Retention & Intra-workout Carbs',
    bestFor: 'Powerlifters & Ectomorphs',
    weeklyProgress: '+0.50 kg / week',
    color: '#ffb4a8',
  },
  {
    id: 'recomp',
    name: 'Body Recomposition',
    tagline: 'Iso-caloric nutrient timing: High carbs on training days, high fats on recovery days.',
    cals: 2500,
    p: 220,
    c: 250,
    f: 70,
    freq: '4-5 Meals / Day',
    recoveryFocus: 'Protein Turnover & Insulin Sensitivity',
    bestFor: 'Intermediate Athletes & Body Transformation',
    weeklyProgress: '-0.2% Fat / +0.1kg Muscle',
    color: '#c8e8f1',
  },
  {
    id: 'cut',
    name: 'Fat Loss (Aggressive Cut)',
    tagline: '-500 kcal deficit with elevated protein protection to strip fat reserves.',
    cals: 1950,
    p: 225,
    c: 150,
    f: 55,
    freq: '4 Meals / Day',
    recoveryFocus: 'Leucine Elevation & Satiety Signaling',
    bestFor: 'Contest Prep & Fat Oxidation',
    weeklyProgress: '-0.75 kg / week (Fat Mass)',
    color: '#ff5540',
  },
  {
    id: 'maintain',
    name: 'Maintenance Alpha',
    tagline: 'Baseline energy balance for hormonal optimization, cognitive clarity & health longevity.',
    cals: 2450,
    p: 190,
    c: 280,
    f: 75,
    freq: '4 Meals / Day',
    recoveryFocus: 'Endocrine Health & Steady Energy',
    bestFor: 'Deload Weeks & Long-term Weight Hold',
    weeklyProgress: '0.00 kg (Stable Weight)',
    color: '#a0a0b0',
  },
  {
    id: 'recovery',
    name: 'Performance Recovery Reload',
    tagline: 'Anti-inflammatory protocol enriched with Omega-3s, Polyphenols & Collagen.',
    cals: 2600,
    p: 200,
    c: 300,
    f: 80,
    freq: '5 Meals / Day',
    recoveryFocus: 'DOMS Mitigation & Joint Repair',
    bestFor: 'Post-Comp & Heavy Deload Weeks',
    weeklyProgress: 'HRV Acceleration +18%',
    color: '#80ffaa',
  },
  {
    id: 'athletic',
    name: 'Athletic Conditioning',
    tagline: 'Dual-energy protocol for hybrid endurance & strength athletes.',
    cals: 2950,
    p: 205,
    c: 380,
    f: 75,
    freq: '5 Meals / Day',
    recoveryFocus: 'Aerobic Glycogen & Electrolyte Balance',
    bestFor: 'CrossFit, HYROX & Combat Sports',
    weeklyProgress: 'Vo2 Max & Power Boost',
    color: '#e8ff47',
  },
];

// ═════════════════════════════════════════════════════════════════════
// 2. RECIPES DATABASE
// ═════════════════════════════════════════════════════════════════════
interface Recipe {
  id: string;
  name: string;
  category: 'High Protein' | 'Low Carb' | 'Quick Meals' | 'Meal Prep' | 'Recovery' | 'Budget';
  cals: number;
  p: number;
  c: number;
  f: number;
  prepMin: number;
  cookMin: number;
  cost: string;
  difficulty: 'Easy' | 'Medium' | 'Advanced';
  reason: string;
  ingredients: string[];
  instructions: string[];
}

const RECIPES: Recipe[] = [
  {
    id: 'rec-1',
    name: 'Anabolic Chicken & Sweet Potato Bowl',
    category: 'High Protein',
    cals: 580,
    p: 52,
    c: 65,
    f: 12,
    prepMin: 10,
    cookMin: 20,
    cost: '$4.50',
    difficulty: 'Easy',
    reason: 'Provides rapid leucine spike and slow-release complex carbs for post-workout muscle glycogen synthesis.',
    ingredients: ['220g Chicken Breast (sliced)', '200g Sweet Potato (cubed)', '100g Steamed Broccoli', '1 tbsp Extra Virgin Olive Oil', 'Smoked Paprika & Garlic Powder'],
    instructions: [
      'Preheat air fryer or oven to 200°C (400°F).',
      'Toss cubed sweet potatoes in half olive oil and paprika. Roast for 18 minutes.',
      'Season chicken breast with garlic powder, salt, and pepper. Pan-sear on high heat for 6-8 mins.',
      'Steam broccoli florets for 4 mins.',
      'Assemble in glass meal container and drizzle remaining olive oil.'
    ]
  },
  {
    id: 'rec-2',
    name: 'Pro-Glutamine Overnight Oats & Whey',
    category: 'Quick Meals',
    cals: 520,
    p: 45,
    c: 58,
    f: 12,
    prepMin: 5,
    cookMin: 0,
    cost: '$2.80',
    difficulty: 'Easy',
    reason: 'Zero-cook breakfast engineered with gut-healing L-glutamine and slow-digesting oats.',
    ingredients: ['80g Rolled Oats', '1 Scoop Whey Protein Isolate (Vanilla)', '200ml Unsweetened Almond Milk', '15g Natural Peanut Butter', '40g Blueberries'],
    instructions: [
      'In a glass jar, mix oats and whey protein isolate thoroughly.',
      'Pour in almond milk and stir until no protein clumps remain.',
      'Swirl in peanut butter and top with fresh blueberries.',
      'Refrigerate overnight (minimum 4 hours) and consume cold.'
    ]
  },
  {
    id: 'rec-3',
    name: 'Seared Wild Salmon & Asparagus Telemetry',
    category: 'Recovery',
    cals: 640,
    p: 48,
    c: 18,
    f: 42,
    prepMin: 8,
    cookMin: 14,
    cost: '$7.50',
    difficulty: 'Medium',
    reason: 'High concentration of Omega-3 EPA/DHA fatty acids to attenuate delayed-onset muscle soreness (DOMS).',
    ingredients: ['200g Wild Salmon Fillet', '150g Asparagus Spears', '15g Grass-fed Butter', '1 Lemon (sliced)', 'Dill & Sea Salt'],
    instructions: [
      'Pat salmon skin dry with paper towel to ensure crispy finish.',
      'Melt grass-fed butter in cast-iron skillet over medium-high heat.',
      'Place salmon skin-side down and cook undisturbed for 5 minutes.',
      'Flip salmon, add asparagus spears to pan, and sear for additional 4 minutes.',
      'Finish with fresh lemon juice and dill.'
    ]
  },
  {
    id: 'rec-4',
    name: 'Grass-Fed Bison & Quinoa Power Bowl',
    category: 'Meal Prep',
    cals: 710,
    p: 58,
    c: 72,
    f: 22,
    prepMin: 12,
    cookMin: 22,
    cost: '$6.20',
    difficulty: 'Medium',
    reason: 'Bison provides nutrient-dense bioavailable iron & zinc with 30% less fat than commercial beef.',
    ingredients: ['200g Lean Ground Bison (90/10)', '150g Cooked Quinoa', '80g Black Beans', '50g Avocado', 'Salsa Verde'],
    instructions: [
      'Cook quinoa in chicken bone broth for enhanced amino profile.',
      'Brown ground bison in a skillet with cumin, chili powder, and sea salt.',
      'Warm black beans in small saucepan.',
      'Layer quinoa, bison, and black beans in bowl. Garnish with sliced avocado and salsa verde.'
    ]
  },
  {
    id: 'rec-5',
    name: 'Anabolic Greek Yogurt & Walnut Parfait',
    category: 'High Protein',
    cals: 380,
    p: 38,
    c: 28,
    f: 14,
    prepMin: 3,
    cookMin: 0,
    cost: '$3.10',
    difficulty: 'Easy',
    reason: 'Sustained night-time casein release maintains anti-catabolic state through 8 hours of sleep.',
    ingredients: ['250g Plain Greek Yogurt (0% Fat)', '20g Raw Walnuts', '15g Raw Organic Honey', '1 Scoop Micellar Casein (Chocolate)'],
    instructions: [
      'Whip casein powder into Greek yogurt until smooth mousse consistency is formed.',
      'Top with crushed raw walnuts for essential alpha-linolenic fatty acids.',
      'Drizzle with raw organic honey.'
    ]
  },
  {
    id: 'rec-6',
    name: 'Low-Carb Turkey & Zucchini Pasta Noodles',
    category: 'Low Carb',
    cals: 410,
    p: 46,
    c: 16,
    f: 18,
    prepMin: 10,
    cookMin: 12,
    cost: '$4.20',
    difficulty: 'Easy',
    reason: 'Ultra low glycemic load for rest days to maximize fat oxidation while preserving nitrogen balance.',
    ingredients: ['200g Lean Ground Turkey (93/7)', '2 Large Zucchini (Spiralized)', '100g Marinara Sauce (No Added Sugar)', '10g Parmesan Cheese'],
    instructions: [
      'Spiralize zucchini into thick noodle ribbons and pat dry.',
      'Sauté ground turkey in olive oil spray until thoroughly browned.',
      'Add marinara sauce and simmer for 5 minutes.',
      'Toss zoodles into sauce for 90 seconds (keep crisp). Top with grated parmesan.'
    ]
  }
];

// ═════════════════════════════════════════════════════════════════════
// 3. GROCERY INTELLIGENCE DATABASE
// ═════════════════════════════════════════════════════════════════════
interface GroceryCategory {
  name: string;
  icon: string;
  items: { id: string; name: string; qty: string; estCost: number; isPantry: boolean }[];
}

const GROCERY_DATA: GroceryCategory[] = [
  {
    name: 'Proteins & Poultry',
    icon: '🍗',
    items: [
      { id: 'g1', name: 'Boneless Chicken Breast', qty: '1.5 kg', estCost: 14.50, isPantry: false },
      { id: 'g2', name: 'Lean Ground Beef (90/10)', qty: '1.0 kg', estCost: 12.00, isPantry: false },
      { id: 'g3', name: 'Wild Atlantic Salmon Fillets', qty: '800 g', estCost: 16.50, isPantry: false },
      { id: 'g4', name: 'Egg Whites (Carton)', qty: '2 Liters', estCost: 7.20, isPantry: true },
      { id: 'g5', name: 'Plain Greek Yogurt (0% Fat)', qty: '1.2 kg', estCost: 6.80, isPantry: false },
    ]
  },
  {
    name: 'Carbohydrates & Grains',
    icon: '🍚',
    items: [
      { id: 'g6', name: 'Organic Sweet Potatoes', qty: '2.0 kg', estCost: 5.50, isPantry: true },
      { id: 'g7', name: 'Jasmine Rice (Bulk Bag)', qty: '2.5 kg', estCost: 8.00, isPantry: true },
      { id: 'g8', name: 'Rolled Steel-Cut Oats', qty: '1.0 kg', estCost: 4.20, isPantry: true },
      { id: 'g9', name: 'Organic Quinoa', qty: '500 g', estCost: 5.00, isPantry: true },
    ]
  },
  {
    name: 'Healthy Fats & Oils',
    icon: '🥑',
    items: [
      { id: 'g10', name: 'Fresh Hass Avocados', qty: '6 Units', estCost: 6.00, isPantry: false },
      { id: 'g11', name: 'Extra Virgin Olive Oil', qty: '750 ml', estCost: 11.50, isPantry: true },
      { id: 'g12', name: 'Raw Walnuts & Almonds', qty: '400 g', estCost: 7.80, isPantry: true },
    ]
  },
  {
    name: 'Produce & Greens',
    icon: '🥦',
    items: [
      { id: 'g13', name: 'Fresh Broccoli Florets', qty: '800 g', estCost: 4.00, isPantry: false },
      { id: 'g14', name: 'Organic Baby Spinach', qty: '500 g', estCost: 4.50, isPantry: false },
      { id: 'g15', name: 'Fresh Asparagus Spears', qty: '400 g', estCost: 5.20, isPantry: false },
      { id: 'g16', name: 'Wild Blueberries (Frozen)', qty: '1.0 kg', estCost: 8.50, isPantry: true },
    ]
  }
];

// ═════════════════════════════════════════════════════════════════════
// 4. WEEKLY MEAL GRID GENERATOR & TYPES
// ═════════════════════════════════════════════════════════════════════
export interface MealItem {
  id: string;
  time: string;
  type: string;
  name: string;
  p: number;
  c: number;
  f: number;
  cals: number;
  completed: boolean;
  reason: string;
}

export type WeeklyGrid = Record<string, MealItem[]>; // Key: 'Mon' | 'Tue' | 'Wed' | 'Thu' | 'Fri' | 'Sat' | 'Sun'

function generateFullWeeklyGrid(strategy: Strategy): WeeklyGrid {
  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

  const mealPool = [
    { name: 'Pro-Glutamine Overnight Oats & Whey', p: 45, c: 65, f: 12, cals: 550, type: 'Breakfast', time: '07:00 AM', reason: 'Prepares muscle glycogen post-sleep.' },
    { name: 'Anabolic Chicken & Sweet Potato Bowl', p: 52, c: 70, f: 10, cals: 578, type: 'Pre-Workout Fuel', time: '10:30 AM', reason: 'Optimal 2:1 carbs-to-protein before heavy training.' },
    { name: 'Grass-Fed Bison & Quinoa Power Bowl', p: 58, c: 75, f: 16, cals: 676, type: 'Post-Workout Load', time: '01:30 PM', reason: 'Shuttles glucose & amino acids into muscle cells.' },
    { name: 'Greek Yogurt 0% + Almonds & Berries', p: 35, c: 30, f: 12, cals: 368, type: 'Afternoon Fuel', time: '04:30 PM', reason: 'Anti-catabolic casein drip with anti-oxidants.' },
    { name: 'Seared Wild Salmon & Asparagus', p: 48, c: 20, f: 32, cals: 560, type: 'Dinner & Recovery', time: '08:00 PM', reason: 'Omega-3 fatty acids attenuate DOMS.' },
    { name: 'Egg Whites & Avocado Spinach Toast', p: 42, c: 48, f: 14, cals: 486, type: 'Breakfast', time: '07:00 AM', reason: 'Fast leucine response with monounsaturated fats.' },
    { name: 'Turkey Breast & Jasmine Rice Bowl', p: 50, c: 68, f: 8, cals: 544, type: 'Pre-Workout Fuel', time: '10:30 AM', reason: 'Lean protein & quick-digesting clean glycogen.' },
    { name: 'Sirloin Steak & Roasted Potatoes', p: 60, c: 70, f: 20, cals: 700, type: 'Post-Workout Load', time: '01:30 PM', reason: 'Rich bioavailable iron & creatine for recovery.' },
    { name: 'Whey Isolate & Rice Cake Sandwich', p: 40, c: 35, f: 6, cals: 354, type: 'Afternoon Fuel', time: '04:30 PM', reason: 'Fast protein synthesis boost without bloating.' },
    { name: 'Baked Cod Fillet & Steamed Zucchini', p: 46, c: 15, f: 10, cals: 334, type: 'Dinner & Recovery', time: '08:00 PM', reason: 'High iodine & selenium for thyroid & metabolic health.' },
  ];

  // Scale calories and macros according to selected strategy
  const scaleRatio = strategy.cals / 2500;

  const grid: WeeklyGrid = {};
  days.forEach((day, dIdx) => {
    grid[day] = [0, 1, 2, 3, 4].map((slotIdx) => {
      const base = mealPool[(dIdx * 2 + slotIdx) % mealPool.length];
      const scaledCals = Math.round(base.cals * scaleRatio);
      const scaledP = Math.round(base.p * scaleRatio);
      const scaledC = Math.round(base.c * scaleRatio);
      const scaledF = Math.round(base.f * scaleRatio);

      return {
        id: `meal_${day}_${slotIdx}_${Math.floor(Math.random() * 10000)}`,
        time: base.time,
        type: base.type,
        name: base.name,
        p: scaledP,
        c: scaledC,
        f: scaledF,
        cals: scaledCals,
        completed: false,
        reason: base.reason,
      };
    });
  });

  return grid;
}

// ═════════════════════════════════════════════════════════════════════
// 5. MAIN MEAL PLANS PAGE COMPONENT
// ═════════════════════════════════════════════════════════════════════
export default function MealPlansPage() {
  const { profile, loading } = useUser();
  const { insights } = useAIInsights();

  // Active Strategy State
  const [activeStratId, setActiveStratId] = useState<string>('lean-bulk');
  const activeStrat = useMemo(() => STRATEGIES.find((s) => s.id === activeStratId) || STRATEGIES[0], [activeStratId]);

  // Dynamic Datetime Calculation for Current Week (Mon to Sun)
  const currentWeekDays = useMemo(() => {
    const now = new Date();
    const dayOfWeek = now.getDay(); // 0 = Sun, 1 = Mon, ..., 6 = Sat
    const distanceToMon = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
    const monday = new Date(now);
    monday.setDate(now.getDate() + distanceToMon);

    return ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((dayKey, idx) => {
      const d = new Date(monday);
      d.setDate(monday.getDate() + idx);
      const isToday = d.toDateString() === now.toDateString();
      const monthShort = d.toLocaleDateString('en-US', { month: 'short' });
      return {
        key: dayKey,
        dayName: dayKey,
        dateNum: d.getDate(),
        formattedDate: `${monthShort} ${d.getDate()}`,
        isToday,
        isoDate: d.toISOString().split('T')[0],
      };
    });
  }, []);

  const todayKey = useMemo(() => {
    const found = currentWeekDays.find((d) => d.isToday);
    return found ? found.key : 'Mon';
  }, [currentWeekDays]);

  const weekRangeLabel = useMemo(() => {
    if (currentWeekDays.length === 0) return '';
    const start = currentWeekDays[0].formattedDate;
    const end = currentWeekDays[6].formattedDate;
    const year = new Date().getFullYear();
    return `${start} – ${end}, ${year}`;
  }, [currentWeekDays]);

  // Active Section View State
  const [activeSection, setActiveSection] = useState<'planner' | 'recipes' | 'grocery' | 'prep' | 'analytics'>('planner');

  // Selected Day in Planner (Defaults to Today!)
  const [selectedDay, setSelectedDay] = useState<string>(todayKey);

  // Full 7-Day Master Meal Grid State
  const [weeklyGrid, setWeeklyGrid] = useState<WeeklyGrid>(() => generateFullWeeklyGrid(STRATEGIES[0]));

  // Grocery Purchased State
  const [purchasedIds, setPurchasedIds] = useState<Record<string, boolean>>({});

  // Recipe Modal State
  const [selectedRecipe, setSelectedRecipe] = useState<Recipe | null>(null);

  // Toast Notification
  const [toast, setToast] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3500);
  }, []);

  // Update Grid when strategy changes
  const handleSelectStrategy = (stratId: string) => {
    setActiveStratId(stratId);
    const strat = STRATEGIES.find((s) => s.id === stratId) || STRATEGIES[0];
    setWeeklyGrid(generateFullWeeklyGrid(strat));
    showToast(`🎯 Activated Strategy: ${strat.name}`);
  };

  // Currently displayed day meals (Mon to Sun)
  const currentDayMeals = useMemo(() => {
    return weeklyGrid[selectedDay] || [];
  }, [weeklyGrid, selectedDay]);

  // Recalculated total macros for selected day
  const dayTotals = useMemo(() => {
    return currentDayMeals.reduce(
      (acc, m) => ({
        cals: acc.cals + m.cals,
        p: acc.p + m.p,
        c: acc.c + m.c,
        f: acc.f + m.f,
        completedCount: acc.completedCount + (m.completed ? 1 : 0),
      }),
      { cals: 0, p: 0, c: 0, f: 0, completedCount: 0 }
    );
  }, [currentDayMeals]);

  // Toggle meal complete on selected day
  const handleToggleComplete = (mealId: string) => {
    setWeeklyGrid((prev) => {
      const updatedDayMeals = (prev[selectedDay] || []).map((m) => {
        if (m.id === mealId) {
          const nextState = !m.completed;
          showToast(nextState ? `✅ Marked "${m.name}" as Consumed!` : `↩ Unmarked "${m.name}"`);
          return { ...m, completed: nextState };
        }
        return m;
      });
      return { ...prev, [selectedDay]: updatedDayMeals };
    });
  };

  // Swap / Replace meal for selected day
  const handleReplaceMeal = (mealId: string) => {
    const randomRec = RECIPES[Math.floor(Math.random() * RECIPES.length)];
    setWeeklyGrid((prev) => {
      const updatedDayMeals = (prev[selectedDay] || []).map((m) => {
        if (m.id === mealId) {
          showToast(`⟳ Swapped meal to "${randomRec.name}"`);
          return {
            ...m,
            name: randomRec.name,
            p: randomRec.p,
            c: randomRec.c,
            f: randomRec.f,
            cals: randomRec.cals,
            reason: randomRec.reason,
          };
        }
        return m;
      });
      return { ...prev, [selectedDay]: updatedDayMeals };
    });
  };

  // Swap specific cell in 7-day grid
  const handleSwapGridCell = (dayKey: string, slotIdx: number) => {
    const randomRec = RECIPES[Math.floor(Math.random() * RECIPES.length)];
    setWeeklyGrid((prev) => {
      const dayList = [...(prev[dayKey] || [])];
      if (dayList[slotIdx]) {
        dayList[slotIdx] = {
          ...dayList[slotIdx],
          name: randomRec.name,
          p: randomRec.p,
          c: randomRec.c,
          f: randomRec.f,
          cals: randomRec.cals,
          reason: randomRec.reason,
        };
      }
      return { ...prev, [dayKey]: dayList };
    });
    showToast(`⟳ Swapped ${dayKey} meal #${slotIdx + 1} to "${randomRec.name}"`);
  };

  // Copy Monday plan to all 7 days
  const handleCopyMondayPlan = () => {
    setWeeklyGrid((prev) => {
      const monMeals = prev['Mon'] || [];
      const updated: WeeklyGrid = {};
      ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].forEach((d) => {
        updated[d] = monMeals.map((m) => ({
          ...m,
          id: `meal_${d}_${Math.random()}`,
        }));
      });
      return updated;
    });
    showToast('📋 Successfully copied Monday meal protocol across all 7 days!');
  };

  // Regenerate entire 7-day plan
  const handleRegeneratePlan = () => {
    setWeeklyGrid(generateFullWeeklyGrid(activeStrat));
    showToast(`⚡ AI Engine regenerated fresh 7-day ${activeStrat.name} meal protocols!`);
  };

  const handleAutoFillWeek = () => {
    setWeeklyGrid(generateFullWeeklyGrid(activeStrat));
    showToast(`⚡ AI Engine auto-filled fresh 7-day ${activeStrat.name} meal protocols!`);
  };

  // Toggle grocery item checkbox
  const toggleGrocery = (id: string) => {
    setPurchasedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  if (loading) {
    return (
      <div className="page-inner" style={{ color: 'var(--neon)', display: 'flex', alignItems: 'center', gap: '12px', padding: '40px' }}>
        <div className="spinner" /> INITIALIZING AI NUTRITION STRATEGIST...
      </div>
    );
  }

  return (
    <div className="mealplans-root">
      {/* ── TOP NAV BAR ── */}
      <div className="topbar">
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <span className="topbar-title">FitMind AI // Intelligent Meal Planning OS</span>
          <span className="topbar-date">● WEEK OF {weekRangeLabel.toUpperCase()}</span>
        </div>
        <div className="topbar-right">
          <button className="schedule-btn-secondary" onClick={() => setActiveSection('grocery')}>
            🛒 GROCERY INTELLIGENCE
          </button>
          <button className="schedule-btn-primary" onClick={handleRegeneratePlan}>
            ⚡ REGENERATE WEEK
          </button>
        </div>
      </div>

      <div className="page-inner">
        {/* Toast Notification Banner */}
        {toast && (
          <div className="toast-banner">
            {toast}
          </div>
        )}

        {/* ── 1. HERO NUTRITION COMMAND CENTER ── */}
        <div className="hero-command-card" data-reveal="fadeUp">
          <div className="hero-glow-bg" />
          <div className="hero-content-grid">
            {/* Left Column */}
            <div>
              <div className="hero-eyebrow">
                OPERATOR: {profile?.username?.toUpperCase() || 'ATHLETE'} // STRATEGY: {activeStrat.name.toUpperCase()} // DATETIME SYNCED
              </div>
              <h1 className="hero-title">ADAPTIVE MEAL PLANNING OS</h1>

              <div className="hero-kpi-row">
                <div className="hero-grade-box">
                  <span className="grade-score">98</span>
                  <span className="grade-lbl">AI NUTRITION GRADE</span>
                </div>
                <div className="kpi-mini-group">
                  <div className="mini-kpi">
                    <span className="mk-lbl">TARGET CALORIES</span>
                    <span className="mk-val neon">{activeStrat.cals} KCAL</span>
                  </div>
                  <div className="mini-kpi">
                    <span className="mk-lbl">MACRO SPLIT</span>
                    <span className="mk-val">{activeStrat.p}P / {activeStrat.c}C / {activeStrat.f}F</span>
                  </div>
                  <div className="mini-kpi">
                    <span className="mk-lbl">ADHERENCE RATE</span>
                    <span className="mk-val blue">94.8%</span>
                  </div>
                </div>
              </div>

              {/* AI Neural Summary */}
              <div className="neural-directive-box">
                <span className="nd-tag">⚡ NEURAL NUTRITION DIRECTIVE</span>
                <p className="nd-text">
                  &quot;Your current {activeStrat.name} protocol provides optimal amino-acid saturation for muscle tissue accretion. Carbohydrate timing is front-loaded to maximize workout performance.&quot;
                </p>
              </div>

              {/* Actions Button Bar */}
              <div className="hero-actions-row">
                <button className="hero-action-btn primary" onClick={handleRegeneratePlan}>
                  ⚡ GENERATE MEAL PLAN
                </button>
                <button className="hero-action-btn secondary" onClick={() => showToast('📥 Plan exported to PDF & Notion Calendar!')}>
                  📥 EXPORT PLAN
                </button>
                <button className="hero-action-btn secondary" onClick={() => setActiveSection('grocery')}>
                  🛒 SHOPPING LIST (${(activeStrat.cals * 0.032).toFixed(2)}/WK)
                </button>
              </div>
            </div>

            {/* Right Column: Ring Gauge & Macro Breakdown */}
            <div className="hero-macro-ring-col">
              <div className="ring-container">
                <svg className="ring-svg" viewBox="0 0 120 120">
                  <circle className="r-bg" cx="60" cy="60" r="50" />
                  <circle
                    className="r-fill"
                    cx="60"
                    cy="60"
                    r="50"
                    strokeDasharray="314"
                    strokeDashoffset={314 - (314 * Math.min(dayTotals.cals, activeStrat.cals)) / activeStrat.cals}
                  />
                </svg>
                <div className="ring-center">
                  <span className="rc-num">{dayTotals.cals}</span>
                  <span className="rc-sub">/ {activeStrat.cals} KCAL</span>
                  <span className="rc-tag">{selectedDay.toUpperCase()}&apos;S PLANNED ENERGY</span>
                </div>
              </div>

              <div className="macro-progress-list">
                <div className="mp-item">
                  <div className="mp-top">
                    <span>PROTEIN ({dayTotals.p}g / {activeStrat.p}g)</span>
                    <span className="neon">{Math.round((dayTotals.p / activeStrat.p) * 100)}%</span>
                  </div>
                  <div className="mp-bar"><div className="mp-fill neon" style={{ width: `${Math.min(100, (dayTotals.p / activeStrat.p) * 100)}%` }} /></div>
                </div>

                <div className="mp-item">
                  <div className="mp-top">
                    <span>CARBOHYDRATES ({dayTotals.c}g / {activeStrat.c}g)</span>
                    <span className="blue">{Math.round((dayTotals.c / activeStrat.c) * 100)}%</span>
                  </div>
                  <div className="mp-bar"><div className="mp-fill blue" style={{ width: `${Math.min(100, (dayTotals.c / activeStrat.c) * 100)}%` }} /></div>
                </div>

                <div className="mp-item">
                  <div className="mp-top">
                    <span>HEALTHY FATS ({dayTotals.f}g / {activeStrat.f}g)</span>
                    <span>{Math.round((dayTotals.f / activeStrat.f) * 100)}%</span>
                  </div>
                  <div className="mp-bar"><div className="mp-fill" style={{ width: `${Math.min(100, (dayTotals.f / activeStrat.f) * 100)}%` }} /></div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ── SECTION TOGGLE TABS ── */}
        <div className="section-tabs-bar" data-reveal="fadeUp">
          <button className={`sec-tab ${activeSection === 'planner' ? 'active' : ''}`} onClick={() => setActiveSection('planner')}>
            📅 WEEKLY PLANNER & TIMELINE
          </button>
          <button className={`sec-tab ${activeSection === 'recipes' ? 'active' : ''}`} onClick={() => setActiveSection('recipes')}>
            📖 RECIPE LIBRARY
          </button>
          <button className={`sec-tab ${activeSection === 'grocery' ? 'active' : ''}`} onClick={() => setActiveSection('grocery')}>
            🛒 GROCERY INTELLIGENCE
          </button>
          <button className={`sec-tab ${activeSection === 'prep' ? 'active' : ''}`} onClick={() => setActiveSection('prep')}>
            🍱 MEAL PREP DASHBOARD
          </button>
          <button className={`sec-tab ${activeSection === 'analytics' ? 'active' : ''}`} onClick={() => setActiveSection('analytics')}>
            📊 NUTRITION ANALYTICS
          </button>
        </div>

        {/* ── 2. AI NUTRITION STRATEGY SELECTOR ── */}
        <div className="card" data-reveal="fadeUp">
          <div className="card-header">
            <div>
              <span className="card-title">AI Nutrition Strategy Comparison Dashboard</span>
              <span className="card-sub-hint">Select a strategy to instantly update all daily calories, macros, and recipes</span>
            </div>
            <span className="card-badge">7 ADAPTIVE STRATEGIES</span>
          </div>

          <div className="strategies-grid">
            {STRATEGIES.map((strat) => {
              const isSel = strat.id === activeStratId;
              return (
                <div
                  key={strat.id}
                  className={`strat-card ${isSel ? 'selected' : ''}`}
                  onClick={() => handleSelectStrategy(strat.id)}
                >
                  <div className="strat-top">
                    <span className="strat-name">{strat.name}</span>
                    <span className="strat-cals" style={{ color: strat.color }}>{strat.cals} KCAL</span>
                  </div>
                  <p className="strat-tagline">{strat.tagline}</p>

                  <div className="strat-meta-grid">
                    <div className="sm-cell">
                      <span className="sm-lbl">MACROS</span>
                      <span className="sm-val">{strat.p}P / {strat.c}C / {strat.f}F</span>
                    </div>
                    <div className="sm-cell">
                      <span className="sm-lbl">MEAL FREQ</span>
                      <span className="sm-val">{strat.freq}</span>
                    </div>
                  </div>

                  <div className="strat-sub-info">
                    <div><strong>Recovery Focus:</strong> {strat.recoveryFocus}</div>
                    <div><strong>Target Progress:</strong> <span style={{ color: strat.color }}>{strat.weeklyProgress}</span></div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* ── MAIN CONDITIONAL SECTION VIEWS ── */}
        {activeSection === 'planner' && (
          <>
            {/* ── 3. DAILY MEAL TIMELINE & 6. AI COACH SIDEBAR ── */}
            <div className="content-grid-2">
              {/* Left Column: Interactive Daily Meal Cards */}
              <div className="timeline-left-col">
                <div className="card" data-reveal="fadeUp">
                  <div className="card-header">
                    <div>
                      <span className="card-title">Interactive Daily Meal Timeline</span>
                      <span className="card-sub-hint">
                        Day: {selectedDay.toUpperCase()} ({currentWeekDays.find((d) => d.key === selectedDay)?.formattedDate}) · {dayTotals.completedCount} of {currentDayMeals.length} Meals Consumed
                      </span>
                    </div>
                    <button
                      className="schedule-btn-secondary"
                      onClick={() => {
                        const randomRec = RECIPES[Math.floor(Math.random() * RECIPES.length)];
                        setWeeklyGrid((prev) => {
                          const currentList = prev[selectedDay] || [];
                          const newMeal: MealItem = {
                            id: `meal_${selectedDay}_extra_${Date.now()}`,
                            time: '09:30 PM',
                            type: 'Night Anabolic',
                            name: randomRec.name,
                            p: randomRec.p,
                            c: randomRec.c,
                            f: randomRec.f,
                            cals: randomRec.cals,
                            completed: false,
                            reason: 'Added extra meal slot for recovery.',
                          };
                          return { ...prev, [selectedDay]: [...currentList, newMeal] };
                        });
                        showToast(`➕ Added extra meal slot to ${selectedDay}!`);
                      }}
                    >
                      + ADD MEAL SLOT
                    </button>
                  </div>

                  {/* Dynamic Days Selector Pill Bar (Mon to Sun) */}
                  <div className="days-pill-bar">
                    {currentWeekDays.map((d) => (
                      <button
                        key={d.key}
                        className={`day-pill ${selectedDay === d.key ? 'active' : ''} ${d.isToday ? 'today-highlight' : ''}`}
                        onClick={() => setSelectedDay(d.key)}
                      >
                        <span>{d.dayName.toUpperCase()}</span>
                        <span className="pill-date">{d.dateNum}</span>
                        {d.isToday && <span className="pill-today-dot">● TODAY</span>}
                      </button>
                    ))}
                  </div>

                  {/* Meal Cards List */}
                  <div className="meal-cards-stack">
                    {currentDayMeals.map((meal) => (
                      <div key={meal.id} className={`meal-card ${meal.completed ? 'completed' : ''}`}>
                        <div className="mc-header">
                          <div className="mc-time-type">
                            <span className="mc-time">{meal.time}</span>
                            <span className="mc-type">{meal.type.toUpperCase()}</span>
                          </div>
                          <div className="mc-macros-inline">
                            <span>{meal.cals} KCAL</span>
                            <span className="neon">{meal.p}g P</span>
                            <span className="blue">{meal.c}g C</span>
                            <span>{meal.f}g F</span>
                          </div>
                        </div>

                        <div className="mc-body">
                          <h3 className="mc-title">{meal.name}</h3>
                          <div className="mc-reason">💡 <strong>AI Rationale:</strong> {meal.reason}</div>
                        </div>

                        <div className="mc-actions-bar">
                          <button
                            className={`mc-btn complete ${meal.completed ? 'done' : ''}`}
                            onClick={() => handleToggleComplete(meal.id)}
                          >
                            {meal.completed ? '✓ CONSUMED' : '◯ MARK CONSUMED'}
                          </button>
                          <button className="mc-btn" onClick={() => handleReplaceMeal(meal.id)}>
                            ⟳ SWAP MEAL
                          </button>
                          <button
                            className="mc-btn"
                            onClick={() => {
                              const r = RECIPES.find((x) => x.name === meal.name) || RECIPES[0];
                              setSelectedRecipe(r);
                            }}
                          >
                            📖 VIEW RECIPE
                          </button>
                          <button className="mc-btn" onClick={() => showToast(`⭐ Saved "${meal.name}" to Favorites!`)}>
                            ⭐ FAVORITE
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Right Column: AI Nutrition Coach Sidebar & Smart Suggestions */}
              <div className="sidebar-right-col">
                {/* 6. AI NUTRITION COACH */}
                <div className="card" data-reveal="fadeUp">
                  <div className="card-header">
                    <span className="card-title">AI Neural Nutrition Coach</span>
                    <span className="card-badge">REAL-TIME INSIGHTS</span>
                  </div>

                  <div className="ai-coach-feed">
                    <div className="coach-item">
                      <div className="ci-top">
                        <span className="ci-icon">⚡</span>
                        <span className="ci-title">Protein Timing Optimization</span>
                        <span className="ci-conf">98% CONF</span>
                      </div>
                      <p className="ci-text">Protein intake is evenly spaced every 3.5 hours, providing maximum mTOR activation for muscle protein synthesis.</p>
                      <div className="ci-benefit">Expected Benefit: +14% Muscle Retention</div>
                    </div>

                    <div className="coach-item">
                      <div className="ci-top">
                        <span className="ci-icon">🍚</span>
                        <span className="ci-title">Glycogen Pre-Loading</span>
                        <span className="ci-conf">95% CONF</span>
                      </div>
                      <p className="ci-text">Dinner carbohydrates have been increased to 75g to optimize muscle glycogen for tomorrow&apos;s heavy leg session.</p>
                      <div className="ci-benefit">Expected Benefit: +8% Squat Power Output</div>
                    </div>

                    <div className="coach-item">
                      <div className="ci-top">
                        <span className="ci-icon">🥑</span>
                        <span className="ci-title">Inflammatory Marker Control</span>
                        <span className="ci-conf">92% CONF</span>
                      </div>
                      <p className="ci-text">Salmon &amp; walnut fats provide 3.2g Omega-3 EPA/DHA, expediting joint recovery post-deadlift.</p>
                      <div className="ci-benefit">Expected Benefit: Reduced DOMS Severity</div>
                    </div>
                  </div>
                </div>

                {/* 7. SMART MEAL SUGGESTIONS */}
                <div className="card" style={{ marginTop: '2px' }} data-reveal="fadeUp">
                  <div className="card-header">
                    <span className="card-title">Smart AI Meal Suggestions</span>
                    <span className="card-badge">1-CLICK SWAP</span>
                  </div>

                  <div className="suggestions-list">
                    {RECIPES.slice(0, 3).map((r) => (
                      <div key={r.id} className="sugg-card">
                        <div className="sugg-top">
                          <span className="sugg-name">{r.name}</span>
                          <span className="sugg-cals">{r.cals} KCAL</span>
                        </div>
                        <div className="sugg-meta">
                          <span>{r.p}g Protein</span> · <span>{r.prepMin}m Prep</span> · <span className="neon">{r.cost}</span>
                        </div>
                        <p className="sugg-reason">{r.reason}</p>
                        <button
                          className="schedule-btn-secondary"
                          style={{ marginTop: '8px', width: '100%' }}
                          onClick={() => {
                            if (currentDayMeals.length > 0) {
                              handleReplaceMeal(currentDayMeals[0].id);
                            }
                          }}
                        >
                          + 1-CLICK REPLACE MEAL #1 ({selectedDay.toUpperCase()})
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* ── 4. WEEKLY PLANNER GRID (100% INTERACTIVE FOR EACH DAY MON TO SUN) ── */}
            <div className="card" style={{ marginTop: '2px' }} data-reveal="fadeUp">
              <div className="card-header">
                <div>
                  <span className="card-title">7-Day Master Meal Planning Grid</span>
                  <span className="card-sub-hint">
                    Dynamic Datetime Week: {weekRangeLabel} · Click any day column to view timeline or click ⟳ to swap meals
                  </span>
                </div>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <button className="schedule-btn-secondary" onClick={handleCopyMondayPlan}>
                    📋 COPY MONDAY PLAN
                  </button>
                  <button className="schedule-btn-primary" onClick={handleAutoFillWeek}>
                    ⚡ AUTO-FILL WEEK
                  </button>
                </div>
              </div>

              <div className="weekly-grid-table">
                {/* Dynamic Header Row with Actual Dates */}
                <div className="grid-hdr-row">
                  <div className="gh-cell label">MEAL SLOT</div>
                  {currentWeekDays.map((d) => (
                    <div
                      key={d.key}
                      className={`gh-cell ${selectedDay === d.key ? 'selected-day' : ''} ${d.isToday ? 'today-col' : ''}`}
                      onClick={() => setSelectedDay(d.key)}
                      style={{ cursor: 'pointer' }}
                    >
                      <div className="gh-day-name">{d.dayName.toUpperCase()}</div>
                      <div className="gh-date-num">{d.formattedDate}</div>
                      {d.isToday && <span className="today-badge">● TODAY</span>}
                    </div>
                  ))}
                </div>

                {/* Grid Body Rows (5 Meal Slots x 7 Days) */}
                {['Breakfast (07:00 AM)', 'Pre-Workout (10:30 AM)', 'Post-Workout (01:30 PM)', 'Afternoon Fuel (04:30 PM)', 'Dinner (08:00 PM)'].map((slotName, slotIdx) => (
                  <div key={slotName} className="grid-body-row">
                    <div className="gb-cell label">{slotName}</div>
                    {currentWeekDays.map((d) => {
                      const mealItem = weeklyGrid[d.key]?.[slotIdx];
                      const isSelected = selectedDay === d.key;
                      return (
                        <div
                          key={d.key}
                          className={`gb-cell card-cell ${isSelected ? 'selected-cell' : ''} ${d.isToday ? 'today-cell' : ''}`}
                          onClick={() => setSelectedDay(d.key)}
                        >
                          <div className="g-meal-title">{mealItem?.name || 'Meal Item'}</div>
                          <div className="g-meal-kcal">{mealItem?.cals || 500} kcal</div>
                          <div className="g-meal-macros">
                            <span className="neon">{mealItem?.p || 40}P</span> · <span>{mealItem?.c || 50}C</span>
                          </div>
                          <button
                            className="g-swap-btn"
                            title={`AI Swap ${d.dayName} ${slotName}`}
                            onClick={(e) => {
                              e.stopPropagation();
                              handleSwapGridCell(d.key, slotIdx);
                            }}
                          >
                            ⟳
                          </button>
                        </div>
                      );
                    })}
                  </div>
                ))}
              </div>
            </div>
          </>
        )}

        {/* ── 5. GROCERY INTELLIGENCE SECTION ── */}
        {activeSection === 'grocery' && (
          <div className="card" data-reveal="fadeUp">
            <div className="card-header">
              <div>
                <span className="card-title">AI Grocery Intelligence &amp; Pantry Planner</span>
                <span className="card-sub-hint">Automatically calculated from your 7-day {activeStrat.name} plan</span>
              </div>
              <div style={{ display: 'flex', gap: '8px' }}>
                <button className="schedule-btn-secondary" onClick={() => showToast('🖨 Sent Grocery List to Printer / PDF')}>
                  🖨 PRINT LIST
                </button>
                <button className="schedule-btn-primary" onClick={() => showToast('💰 Budget Optimized! Swapped Salmon -> Trout (-$12/wk)')}>
                  💰 AI BUDGET OPTIMIZER
                </button>
              </div>
            </div>

            <div className="grocery-overview-bar">
              <div className="gob-item">
                <span className="gob-lbl">ESTIMATED WEEKLY COST</span>
                <span className="gob-val neon">$88.50 / week</span>
              </div>
              <div className="gob-item">
                <span className="gob-lbl">TOTAL INGREDIENTS</span>
                <span className="gob-val">18 Items</span>
              </div>
              <div className="gob-item">
                <span className="gob-lbl">PANTRY ITEMS ON HAND</span>
                <span className="gob-val blue">7 Items</span>
              </div>
              <div className="gob-item">
                <span className="gob-lbl">PURCHASE PROGRESS</span>
                <span className="gob-val">
                  {Object.values(purchasedIds).filter(Boolean).length} / 18 Purchased
                </span>
              </div>
            </div>

            <div className="grocery-categories-grid">
              {GROCERY_DATA.map((cat) => (
                <div key={cat.name} className="gcat-box">
                  <div className="gcat-hdr">
                    <span>{cat.icon} {cat.name}</span>
                    <span className="gcat-tag">PRODUCE</span>
                  </div>

                  <div className="gcat-items-list">
                    {cat.items.map((item) => {
                      const isDone = purchasedIds[item.id];
                      return (
                        <div key={item.id} className={`gitem-row ${isDone ? 'purchased' : ''}`}>
                          <input
                            type="checkbox"
                            checked={!!isDone}
                            onChange={() => toggleGrocery(item.id)}
                            className="gitem-checkbox"
                          />
                          <div className="gitem-info">
                            <span className="gitem-name">{item.name}</span>
                            <span className="gitem-qty">{item.qty} {item.isPantry ? '· (Pantry Item)' : ''}</span>
                          </div>
                          <span className="gitem-cost">${item.estCost.toFixed(2)}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── 11. RECIPE LIBRARY BROWSER ── */}
        {activeSection === 'recipes' && (
          <div className="card" data-reveal="fadeUp">
            <div className="card-header">
              <div>
                <span className="card-title">Anabolic Recipe Library Browser</span>
                <span className="card-sub-hint">Macro-verified high-protein recipes engineered for athletes</span>
              </div>
              <span className="card-badge">{RECIPES.length} RECIPES AVAILABLE</span>
            </div>

            <div className="recipes-grid">
              {RECIPES.map((r) => (
                <div key={r.id} className="recipe-card">
                  <div className="rc-top">
                    <span className="rc-cat-pill">{r.category.toUpperCase()}</span>
                    <span className="rc-cals">{r.cals} KCAL</span>
                  </div>
                  <h3 className="rc-name">{r.name}</h3>

                  <div className="rc-macros-strip">
                    <span>{r.p}g Protein</span> · <span>{r.c}g Carbs</span> · <span>{r.f}g Fat</span>
                  </div>

                  <div className="rc-meta-row">
                    <span>⏱ {r.prepMin + r.cookMin} mins total</span>
                    <span>💰 {r.cost}</span>
                    <span className="neon">Diff: {r.difficulty}</span>
                  </div>

                  <p className="rc-reason">{r.reason}</p>

                  <div className="rc-actions">
                    <button className="schedule-btn-secondary" style={{ flex: 1 }} onClick={() => setSelectedRecipe(r)}>
                      📖 VIEW STEPS
                    </button>
                    <button
                      className="schedule-btn-primary"
                      style={{ flex: 1 }}
                      onClick={() => {
                        if (currentDayMeals.length > 0) {
                          handleReplaceMeal(currentDayMeals[0].id);
                          showToast(`✅ Added "${r.name}" into ${selectedDay} Meal #1!`);
                        }
                      }}
                    >
                      + ADD TO PLAN ({selectedDay.toUpperCase()})
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── 12. MEAL PREP DASHBOARD ── */}
        {activeSection === 'prep' && (
          <div className="card" data-reveal="fadeUp">
            <div className="card-header">
              <div>
                <span className="card-title">Anabolic Batch Cooking &amp; Meal Prep Dashboard</span>
                <span className="card-sub-hint">Maximize efficiency by cooking 4 days of high-protein meals in under 45 minutes</span>
              </div>
              <span className="card-badge">EFFICIENCY MODE</span>
            </div>

            <div className="prep-stats-grid">
              <div className="prep-stat-card">
                <span className="pst-lbl">ESTIMATED PREP TIME</span>
                <span className="pst-val neon">42 Mins Total</span>
              </div>
              <div className="prep-stat-card">
                <span className="pst-lbl">BATCH COOKING OPPORTUNITIES</span>
                <span className="pst-val">3 Parallel Batches</span>
              </div>
              <div className="prep-stat-card">
                <span className="pst-lbl">GLASS CONTAINERS NEEDED</span>
                <span className="pst-val blue">12 Prep Tubs</span>
              </div>
              <div className="prep-stat-card">
                <span className="pst-lbl">SAFE STORAGE DURATION</span>
                <span className="pst-val">4 Days Fridge / 30 Days Freeze</span>
              </div>
            </div>

            <div className="prep-steps-timeline" style={{ marginTop: '20px' }}>
              <h4 style={{ fontFamily: 'var(--font-headline)', color: '#ffffff', fontSize: '0.9rem', marginBottom: '12px' }}>⚡ BATCH COOKING EXECUTION PROTOCOL (SUNDAY PREP)</h4>

              {[
                { step: '01', title: 'Oven Roast Sweet Potatoes & Rice', desc: 'Dice 1.5kg sweet potatoes and set oven to 200°C. Start rice cooker for 1kg Jasmine Rice.' },
                { step: '02', title: 'Sheet-Pan Chicken Breast Sear', desc: 'Season 1.8kg chicken breast with garlic & paprika. Bake on sheet tray for 22 mins.' },
                { step: '03', title: 'Ground Bison & Turkey Skillet', desc: 'Brown bison and turkey in parallel iron skillets. Drain excess fat.' },
                { step: '04', title: 'Portion Glass Tupperware Containers', desc: 'Weigh 200g cooked carbs + 180g protein per container using digital kitchen scale.' },
              ].map((s) => (
                <div key={s.step} className="prep-step-card">
                  <div className="ps-num">{s.step}</div>
                  <div>
                    <div className="ps-title">{s.title}</div>
                    <div className="ps-desc">{s.desc}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── 8. MACRO DISTRIBUTION & 9. ADHERENCE ANALYTICS ── */}
        {activeSection === 'analytics' && (
          <div className="card" data-reveal="fadeUp">
            <div className="card-header">
              <div>
                <span className="card-title">Macro Distribution &amp; Meal Adherence Analytics</span>
                <span className="card-sub-hint">Telemetry insights comparing planned macros vs actual consumed targets</span>
              </div>
              <span className="card-badge">TELEMETRY SYNCED</span>
            </div>

            <div className="analytics-kpi-grid">
              <div className="akpi-card">
                <span className="ak-lbl">WEEKLY ADHERENCE SCORE</span>
                <span className="ak-val neon">96.4%</span>
                <span className="ak-sub">Target: &gt;90.0%</span>
              </div>
              <div className="akpi-card">
                <span className="ak-lbl">CALORIE ACCURACY</span>
                <span className="ak-val">98.2%</span>
                <span className="ak-sub">±45 kcal variance</span>
              </div>
              <div className="akpi-card">
                <span className="ak-lbl">PROTEIN TARGET HIT</span>
                <span className="ak-val blue">100.0%</span>
                <span className="ak-sub">210g Daily Average</span>
              </div>
              <div className="akpi-card">
                <span className="ak-lbl">MEAL TIMING SCORE</span>
                <span className="ak-val neon">94.0%</span>
                <span className="ak-sub">Circadian Aligned</span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* ── STEP-BY-STEP RECIPE INSTRUCTION MODAL ── */}
      {selectedRecipe && (
        <div className="modal-overlay" onClick={() => setSelectedRecipe(null)}>
          <div className="modal-content-box" onClick={(e) => e.stopPropagation()}>
            <div className="card-header">
              <div>
                <span className="card-title">FITMIND AI // RECIPE STEPS</span>
                <h2 className="modal-title">{selectedRecipe.name}</h2>
              </div>
              <button className="clear-search-btn" onClick={() => setSelectedRecipe(null)}>
                ✕
              </button>
            </div>

            <div className="modal-body" style={{ marginTop: '16px' }}>
              <div className="recipe-modal-macros">
                <span>🔥 {selectedRecipe.cals} KCAL</span>
                <span className="neon">🍗 {selectedRecipe.p}g PROTEIN</span>
                <span className="blue">🍚 {selectedRecipe.c}g CARBS</span>
                <span>🥑 {selectedRecipe.f}g FAT</span>
              </div>

              <h4 style={{ color: 'var(--neon)', fontFamily: 'var(--font-headline)', fontSize: '0.8rem', marginTop: '16px', marginBottom: '8px' }}>
                🛒 INGREDIENTS LIST
              </h4>
              <ul style={{ paddingLeft: '20px', color: '#ffffff', fontSize: '0.8rem', lineHeight: 1.6 }}>
                {selectedRecipe.ingredients.map((ing, i) => (
                  <li key={i}>{ing}</li>
                ))}
              </ul>

              <h4 style={{ color: 'var(--neon)', fontFamily: 'var(--font-headline)', fontSize: '0.8rem', marginTop: '16px', marginBottom: '8px' }}>
                👨‍🍳 COOKING INSTRUCTIONS
              </h4>
              <ol style={{ paddingLeft: '20px', color: '#ffffff', fontSize: '0.8rem', lineHeight: 1.6 }}>
                {selectedRecipe.instructions.map((step, i) => (
                  <li key={i} style={{ marginBottom: '6px' }}>{step}</li>
                ))}
              </ol>

              <button
                className="hero-action-btn primary"
                style={{ width: '100%', marginTop: '20px' }}
                onClick={() => {
                  showToast(`✅ Cooked and logged "${selectedRecipe.name}"!`);
                  setSelectedRecipe(null);
                }}
              >
                ✓ MARK COOKED &amp; LOG TO DIARY
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── STYLES ── */}
      <style jsx>{`
        .mealplans-root {
          min-height: 100vh;
          background: #06060a;
          color: #ffffff;
          padding-bottom: 60px;
        }

        .toast-banner {
          background: rgba(223, 255, 0, 0.12);
          border: 1px solid var(--neon);
          color: #ffffff;
          font-family: var(--font-headline);
          font-weight: 800;
          font-size: 0.75rem;
          letterSpacing: 0.12em;
          padding: 12px 24px;
          text-align: center;
          margin-bottom: 16px;
        }

        /* HERO COMMAND CENTER */
        .hero-command-card {
          position: relative;
          background: #09090d;
          border: 1px solid rgba(223, 255, 0, 0.2);
          padding: 32px;
          margin-bottom: 2px;
          overflow: hidden;
        }

        .hero-glow-bg {
          position: absolute;
          top: -100px;
          right: -100px;
          width: 450px;
          height: 450px;
          background: radial-gradient(circle, rgba(223, 255, 0, 0.1) 0%, transparent 70%);
          pointer-events: none;
        }

        .hero-content-grid {
          display: grid;
          grid-template-columns: 1.3fr 1fr;
          gap: 32px;
          align-items: center;
        }

        .hero-eyebrow {
          font-family: var(--font-headline);
          font-size: 0.6rem;
          letter-spacing: 0.2em;
          color: var(--on-surface-variant);
          margin-bottom: 4px;
        }

        .hero-title {
          font-family: var(--font-headline);
          font-weight: 900;
          font-size: clamp(1.4rem, 2.5vw, 2.0rem);
          color: #ffffff;
          margin-bottom: 16px;
        }

        .hero-kpi-row {
          display: flex;
          align-items: center;
          gap: 20px;
          margin-bottom: 16px;
        }

        .hero-grade-box {
          background: var(--neon);
          color: #06060a;
          padding: 8px 16px;
          display: flex;
          flex-direction: column;
          align-items: center;
        }

        .grade-score { font-family: var(--font-headline); font-weight: 900; font-size: 2.2rem; line-height: 1; }
        .grade-lbl { font-family: var(--font-headline); font-size: 0.5rem; font-weight: 800; }

        .kpi-mini-group { display: flex; gap: 16px; }
        .mini-kpi { display: flex; flex-direction: column; }
        .mk-lbl { font-family: var(--font-headline); font-size: 0.52rem; color: var(--on-surface-variant); }
        .mk-val { font-family: var(--font-headline); font-weight: 800; font-size: 0.95rem; color: #ffffff; }
        .mk-val.neon { color: var(--neon); }
        .mk-val.blue { color: #c8e8f1; }

        .neural-directive-box {
          background: #0e0e14;
          border-left: 3px solid var(--neon);
          padding: 12px 16px;
          margin-bottom: 20px;
        }

        .nd-tag { font-family: var(--font-headline); font-size: 0.58rem; color: var(--neon); font-weight: 800; letter-spacing: 0.12em; display: block; margin-bottom: 4px; }
        .nd-text { font-size: 0.78rem; color: var(--on-surface); line-height: 1.5; font-style: italic; }

        .hero-actions-row { display: flex; gap: 10px; flex-wrap: wrap; }
        .hero-action-btn {
          font-family: var(--font-headline);
          font-weight: 800;
          font-size: 0.65rem;
          letter-spacing: 0.1em;
          padding: 10px 18px;
          cursor: pointer;
          border: none;
          transition: all 0.2s ease;
        }

        .hero-action-btn.primary { background: var(--neon); color: #06060a; }
        .hero-action-btn.primary:hover { background: #e8ff47; box-shadow: 0 0 15px rgba(223, 255, 0, 0.4); }
        .hero-action-btn.secondary { background: #0e0e14; border: 1px solid rgba(240, 240, 240, 0.15); color: #ffffff; }
        .hero-action-btn.secondary:hover { border-color: var(--neon); color: var(--neon); }

        /* HERO MACRO RING */
        .hero-macro-ring-col {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 16px;
        }

        .ring-container {
          position: relative;
          width: 150px;
          height: 150px;
        }

        .ring-svg { width: 100%; height: 100%; transform: rotate(-90deg); }
        .r-bg { fill: none; stroke: rgba(255, 255, 255, 0.08); stroke-width: 8; }
        .r-fill { fill: none; stroke: var(--neon); stroke-width: 8; stroke-linecap: round; transition: stroke-dashoffset 0.4s ease; }

        .ring-center {
          position: absolute;
          inset: 0;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
        }

        .rc-num { font-family: var(--font-headline); font-weight: 900; font-size: 1.5rem; color: #ffffff; line-height: 1; }
        .rc-sub { font-family: var(--font-headline); font-size: 0.55rem; color: var(--on-surface-variant); margin-top: 2px; }
        .rc-tag { font-family: var(--font-headline); font-size: 0.48rem; color: var(--neon); margin-top: 4px; letter-spacing: 0.1em; }

        .macro-progress-list { width: 100%; display: flex; flex-direction: column; gap: 8px; }
        .mp-item { font-size: 0.65rem; }
        .mp-top { display: flex; justify-content: space-between; font-family: var(--font-headline); font-weight: 700; margin-bottom: 4px; }
        .mp-bar { height: 4px; background: rgba(255, 255, 255, 0.08); }
        .mp-fill { height: 100%; background: #ffffff; }
        .mp-fill.neon { background: var(--neon); }
        .mp-fill.blue { background: #c8e8f1; }

        /* SECTION TABS BAR */
        .section-tabs-bar {
          display: flex;
          gap: 2px;
          background: #09090d;
          margin-bottom: 2px;
          overflow-x: auto;
        }

        .sec-tab {
          background: none;
          border: none;
          border-bottom: 2px solid transparent;
          color: var(--on-surface-variant);
          font-family: var(--font-headline);
          font-weight: 800;
          font-size: 0.65rem;
          letter-spacing: 0.1em;
          padding: 14px 20px;
          cursor: pointer;
          white-space: nowrap;
          transition: all 0.2s ease;
        }

        .sec-tab:hover { color: #ffffff; }
        .sec-tab.active { color: var(--neon); border-bottom-color: var(--neon); background: rgba(223, 255, 0, 0.04); }

        /* STRATEGIES GRID */
        .strategies-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
          gap: 8px;
          margin-top: 16px;
        }

        .strat-card {
          background: #09090d;
          border: 1px solid rgba(240, 240, 240, 0.08);
          padding: 16px;
          cursor: pointer;
          transition: all 0.2s ease;
        }

        .strat-card:hover { border-color: rgba(223, 255, 0, 0.4); transform: translateY(-2px); }
        .strat-card.selected { border: 1px solid var(--neon); background: rgba(223, 255, 0, 0.04); }

        .strat-top { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 6px; }
        .strat-name { font-family: var(--font-headline); font-weight: 800; font-size: 0.85rem; color: #ffffff; }
        .strat-cals { font-family: var(--font-headline); font-weight: 900; font-size: 0.85rem; }

        .strat-tagline { font-size: 0.68rem; color: var(--on-surface-variant); margin-bottom: 12px; line-height: 1.4; }

        .strat-meta-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 6px; background: #06060a; padding: 8px; margin-bottom: 10px; }
        .sm-cell { display: flex; flex-direction: column; }
        .sm-lbl { font-family: var(--font-headline); font-size: 0.48rem; color: var(--on-surface-variant); }
        .sm-val { font-family: var(--font-headline); font-weight: 700; font-size: 0.68rem; color: #ffffff; }

        .strat-sub-info { font-size: 0.65rem; color: var(--on-surface-variant); display: flex; flex-direction: column; gap: 4px; }

        /* CONTENT GRID 2 */
        .content-grid-2 { display: grid; grid-template-columns: 1fr 380px; gap: 2px; }

        /* DAYS PILL BAR */
        .days-pill-bar { display: flex; gap: 6px; margin: 12px 0 16px; overflow-x: auto; padding-bottom: 4px; }
        .day-pill {
          background: #06060a;
          border: 1px solid rgba(240, 240, 240, 0.1);
          color: var(--on-surface-variant);
          font-family: var(--font-headline);
          font-weight: 800;
          font-size: 0.6rem;
          padding: 8px 14px;
          cursor: pointer;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 2px;
          min-width: 60px;
        }

        .day-pill.active { background: var(--neon); color: #06060a; border-color: var(--neon); }
        .day-pill.today-highlight { border: 1px solid var(--neon); }
        .pill-date { font-size: 0.8rem; font-weight: 900; }
        .pill-today-dot { font-size: 0.45rem; color: var(--neon); font-weight: 900; letter-spacing: 0.05em; }
        .day-pill.active .pill-today-dot { color: #06060a; }

        /* MEAL CARDS STACK */
        .meal-cards-stack { display: flex; flex-direction: column; gap: 10px; }
        .meal-card {
          background: #09090d;
          border: 1px solid rgba(240, 240, 240, 0.08);
          padding: 16px;
          transition: all 0.2s ease;
        }

        .meal-card.completed { border-left: 3px solid var(--neon); opacity: 0.85; }

        .mc-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px; }
        .mc-time-type { display: flex; align-items: center; gap: 10px; }
        .mc-time { font-family: var(--font-headline); font-weight: 800; font-size: 0.65rem; color: var(--neon); }
        .mc-type { font-family: var(--font-headline); font-size: 0.55rem; color: var(--on-surface-variant); background: rgba(255, 255, 255, 0.05); padding: 2px 6px; }

        .mc-macros-inline { display: flex; gap: 10px; font-family: var(--font-headline); font-weight: 700; font-size: 0.65rem; color: #ffffff; }
        .mc-macros-inline .neon { color: var(--neon); }
        .mc-macros-inline .blue { color: #c8e8f1; }

        .mc-title { font-family: var(--font-headline); font-weight: 800; font-size: 0.95rem; color: #ffffff; margin-bottom: 6px; }
        .mc-reason { font-size: 0.72rem; color: var(--on-surface-variant); line-height: 1.4; margin-bottom: 12px; }

        .mc-actions-bar { display: flex; gap: 8px; flex-wrap: wrap; }
        .mc-btn {
          background: #06060a;
          border: 1px solid rgba(240, 240, 240, 0.15);
          color: #ffffff;
          font-family: var(--font-headline);
          font-weight: 700;
          font-size: 0.58rem;
          padding: 6px 12px;
          cursor: pointer;
          transition: all 0.2s ease;
        }

        .mc-btn:hover { border-color: var(--neon); color: var(--neon); }
        .mc-btn.complete.done { background: var(--neon); color: #06060a; border-color: var(--neon); }

        /* AI COACH SIDEBAR */
        .ai-coach-feed { display: flex; flex-direction: column; gap: 10px; margin-top: 12px; }
        .coach-item { background: #09090d; border: 1px solid rgba(223, 255, 0, 0.15); padding: 12px; }
        .ci-top { display: flex; align-items: center; gap: 8px; margin-bottom: 4px; }
        .ci-title { font-family: var(--font-headline); font-weight: 800; font-size: 0.75rem; color: #ffffff; flex: 1; }
        .ci-conf { font-family: var(--font-headline); font-size: 0.52rem; color: var(--neon); background: rgba(223, 255, 0, 0.1); padding: 2px 6px; }
        .ci-text { font-size: 0.7rem; color: var(--on-surface-variant); line-height: 1.4; }
        .ci-benefit { font-family: var(--font-headline); font-size: 0.6rem; color: var(--neon); margin-top: 6px; font-weight: 700; }

        /* SMART SUGGESTIONS */
        .suggestions-list { display: flex; flex-direction: column; gap: 10px; margin-top: 12px; }
        .sugg-card { background: #09090d; border: 1px solid rgba(240, 240, 240, 0.08); padding: 12px; }
        .sugg-top { display: flex; justify-content: space-between; font-family: var(--font-headline); font-weight: 800; font-size: 0.8rem; color: #ffffff; }
        .sugg-cals { color: var(--neon); }
        .sugg-meta { font-size: 0.65rem; color: var(--on-surface-variant); margin: 4px 0; }
        .sugg-reason { font-size: 0.68rem; color: var(--on-surface-variant); line-height: 1.4; }

        /* WEEKLY PLANNER TABLE */
        .weekly-grid-table { display: flex; flex-direction: column; gap: 1px; background: rgba(240, 240, 240, 0.08); margin-top: 16px; overflow-x: auto; }
        .grid-hdr-row { display: grid; grid-template-columns: 180px repeat(7, 1fr); background: #09090d; text-align: center; }
        .gh-cell { padding: 12px; font-family: var(--font-headline); font-weight: 800; font-size: 0.65rem; color: var(--on-surface-variant); display: flex; flex-direction: column; align-items: center; justify-content: center; }
        .gh-cell.label { text-align: left; align-items: flex-start; }
        .gh-cell.selected-day { color: var(--neon); background: rgba(223, 255, 0, 0.08); }
        .gh-cell.today-col { border-bottom: 2px solid var(--neon); }
        .gh-day-name { font-weight: 900; font-size: 0.7rem; }
        .gh-date-num { font-size: 0.58rem; color: #ffffff; opacity: 0.85; margin-top: 2px; }
        .today-badge { font-size: 0.45rem; color: var(--neon); font-weight: 900; margin-top: 2px; letter-spacing: 0.08em; }

        .grid-body-row { display: grid; grid-template-columns: 180px repeat(7, 1fr); background: #06060a; }
        .gb-cell { padding: 10px; border-top: 1px solid rgba(240, 240, 240, 0.05); font-size: 0.65rem; }
        .gb-cell.label { font-family: var(--font-headline); font-weight: 700; color: #ffffff; background: #09090d; }
        .gb-cell.card-cell { position: relative; background: #06060a; border-right: 1px solid rgba(240, 240, 240, 0.03); cursor: pointer; transition: background 0.15s ease; }
        .gb-cell.card-cell:hover { background: #0e0e14; }
        .gb-cell.card-cell.selected-cell { background: rgba(223, 255, 0, 0.04); border-left: 2px solid var(--neon); }
        .gb-cell.card-cell.today-cell { border-bottom: 1px solid rgba(223, 255, 0, 0.3); }

        .g-meal-title { font-family: var(--font-headline); font-weight: 700; color: #ffffff; font-size: 0.62rem; line-height: 1.3; margin-bottom: 4px; padding-right: 14px; }
        .g-meal-kcal { color: var(--neon); font-size: 0.58rem; font-weight: 800; }
        .g-meal-macros { font-size: 0.52rem; color: var(--on-surface-variant); margin-top: 2px; }
        .g-meal-macros .neon { color: var(--neon); }
        .g-swap-btn { position: absolute; top: 6px; right: 6px; background: none; border: none; color: var(--on-surface-variant); cursor: pointer; font-size: 0.8rem; padding: 2px; }
        .g-swap-btn:hover { color: var(--neon); }

        /* GROCERY INTELLIGENCE */
        .grocery-overview-bar { display: grid; grid-template-columns: repeat(4, 1fr); gap: 2px; margin: 16px 0; background: rgba(240, 240, 240, 0.05); }
        .gob-item { background: #09090d; padding: 14px; display: flex; flex-direction: column; }
        .gob-lbl { font-family: var(--font-headline); font-size: 0.52rem; color: var(--on-surface-variant); }
        .gob-val { font-family: var(--font-headline); font-weight: 900; font-size: 1.1rem; color: #ffffff; margin-top: 2px; }
        .gob-val.neon { color: var(--neon); }
        .gob-val.blue { color: #c8e8f1; }

        .grocery-categories-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 12px; }
        .gcat-box { background: #09090d; border: 1px solid rgba(240, 240, 240, 0.08); padding: 16px; }
        .gcat-hdr { display: flex; justify-content: space-between; font-family: var(--font-headline); font-weight: 800; font-size: 0.85rem; color: #ffffff; margin-bottom: 12px; }
        .gcat-tag { font-size: 0.52rem; color: var(--neon); background: rgba(223, 255, 0, 0.08); padding: 2px 6px; }

        .gcat-items-list { display: flex; flex-direction: column; gap: 8px; }
        .gitem-row { display: flex; alignItems: center; gap: 10px; background: #06060a; padding: 10px; border: 1px solid rgba(240, 240, 240, 0.05); }
        .gitem-row.purchased { opacity: 0.5; text-decoration: line-through; }
        .gitem-checkbox { accent-color: var(--neon); width: 16px; height: 16px; cursor: pointer; }
        .gitem-info { display: flex; flex-direction: column; flex: 1; }
        .gitem-name { font-family: var(--font-headline); font-weight: 700; font-size: 0.78rem; color: #ffffff; }
        .gitem-qty { font-size: 0.65rem; color: var(--on-surface-variant); }
        .gitem-cost { font-family: var(--font-headline); font-weight: 800; font-size: 0.78rem; color: var(--neon); }

        /* RECIPES GRID */
        .recipes-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 12px; margin-top: 16px; }
        .recipe-card { background: #09090d; border: 1px solid rgba(240, 240, 240, 0.08); padding: 20px; display: flex; flex-direction: column; }
        .rc-top { display: flex; justify-content: space-between; margin-bottom: 8px; }
        .rc-cat-pill { font-family: var(--font-headline); font-size: 0.52rem; color: var(--neon); background: rgba(223, 255, 0, 0.1); padding: 2px 8px; }
        .rc-cals { font-family: var(--font-headline); font-weight: 900; font-size: 0.9rem; color: #ffffff; }
        .rc-name { font-family: var(--font-headline); font-weight: 800; font-size: 1.05rem; color: #ffffff; margin-bottom: 6px; }
        .rc-macros-strip { font-family: var(--font-headline); font-size: 0.68rem; color: var(--on-surface-variant); margin-bottom: 8px; }
        .rc-meta-row { display: flex; gap: 12px; font-family: var(--font-headline); font-size: 0.62rem; color: #ffffff; margin-bottom: 12px; }
        .rc-meta-row .neon { color: var(--neon); }
        .rc-reason { font-size: 0.72rem; color: var(--on-surface-variant); line-height: 1.4; margin-bottom: 16px; flex: 1; }
        .rc-actions { display: flex; gap: 8px; }

        /* MEAL PREP DASHBOARD */
        .prep-stats-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 8px; margin-top: 16px; }
        .prep-stat-card { background: #09090d; border: 1px solid rgba(240, 240, 240, 0.08); padding: 16px; display: flex; flex-direction: column; }
        .pst-lbl { font-family: var(--font-headline); font-size: 0.52rem; color: var(--on-surface-variant); }
        .pst-val { font-family: var(--font-headline); font-weight: 900; font-size: 1.1rem; color: #ffffff; margin-top: 4px; }
        .pst-val.neon { color: var(--neon); }
        .pst-val.blue { color: #c8e8f1; }

        .prep-step-card { display: flex; gap: 16px; background: #09090d; border: 1px solid rgba(240, 240, 240, 0.05); padding: 16px; margin-bottom: 8px; align-items: center; }
        .ps-num { font-family: var(--font-headline); font-weight: 900; font-size: 1.5rem; color: var(--neon); }
        .ps-title { font-family: var(--font-headline); font-weight: 800; font-size: 0.85rem; color: #ffffff; }
        .ps-desc { font-size: 0.72rem; color: var(--on-surface-variant); margin-top: 2px; }

        /* ANALYTICS */
        .analytics-kpi-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 8px; margin-top: 16px; }
        .akpi-card { background: #09090d; border: 1px solid rgba(240, 240, 240, 0.08); padding: 18px; display: flex; flex-direction: column; }
        .ak-lbl { font-family: var(--font-headline); font-size: 0.52rem; color: var(--on-surface-variant); }
        .ak-val { font-family: var(--font-headline); font-weight: 900; font-size: 1.8rem; color: #ffffff; margin: 4px 0; }
        .ak-val.neon { color: var(--neon); }
        .ak-val.blue { color: #c8e8f1; }
        .ak-sub { font-size: 0.65rem; color: var(--on-surface-variant); }

        /* RECIPE MODAL */
        .recipe-modal-macros { display: flex; gap: 12px; font-family: var(--font-headline); font-weight: 800; font-size: 0.8rem; background: #06060a; padding: 12px; }
        .recipe-modal-macros .neon { color: var(--neon); }
        .recipe-modal-macros .blue { color: #c8e8f1; }

        /* RESPONSIVE */
        @media (max-width: 900px) {
          .hero-content-grid { grid-template-columns: 1fr; }
          .content-grid-2 { grid-template-columns: 1fr; }
          .weekly-grid-table { font-size: 0.6rem; }
        }
      `}</style>
    </div>
  );
}
