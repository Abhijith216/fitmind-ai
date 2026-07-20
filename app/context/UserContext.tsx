'use client';
import { createContext, useContext, useEffect, useRef, useState } from 'react';
import { createClient } from '../../utils/supabase/client';

export interface UserProfile {
  id: string;
  username: string;
  current_phase: string;
  body_weight: number;
  body_fat: number;
  active_streak: number;
  height?: number;
  age?: number;
  target_weight?: number;
  activity_level?: string;
  daily_calories?: number;
  protein_target?: number;
  carbs_target?: number;
  fats_target?: number;
  workout_split?: string;
  onboarding_completed?: boolean;
}

export interface BodyStat {
  id: string;
  log_date: string;
  weight: number;
  fat_percentage: number;
  muscle_mass: number;
  hrv_score: number;
}

export interface FoodEntry {
  id: string;
  log_date: string;
  meal_type: string;
  food_name: string;
  cals: number;
  protein: number;
  carbs: number;
  fats: number;
}

export interface ScheduledProtocol {
  id: string;
  scheduled_date: string;
  protocol_name: string;
  is_completed: boolean;
}

export interface ExerciseLibrary {
  id: string;
  exercise_name: string;
  mechanic_type: string;
  muscle_group: string;
  default_sets: number;
  default_reps: number;
}

interface UserContextType {
  profile: UserProfile | null;
  statsHistory: BodyStat[];
  foodEntries: FoodEntry[];
  scheduledProtocols: ScheduledProtocol[];
  exercises: ExerciseLibrary[];
  loading: boolean;
  isOnboardingOpen: boolean;
  setIsOnboardingOpen: (open: boolean) => void;
  openOnboarding: () => void;
  refreshData: () => Promise<void>;
  logBodyStats: (stats: Partial<BodyStat>) => Promise<string | null>;
  clearBodyStatsHistory: () => Promise<string | null>;
  addFoodEntry: (entry: Partial<FoodEntry>) => Promise<void>;
  deleteFoodEntry: (id: string) => Promise<void>;
  updateFoodEntry: (id: string, updated: Partial<FoodEntry>) => Promise<void>;
  updateProfile: (updated: Partial<UserProfile>) => Promise<void>;
}

const UserContext = createContext<UserContextType | undefined>(undefined);

export function UserProvider({ children }: { children: React.ReactNode }) {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [statsHistory, setStatsHistory] = useState<BodyStat[]>([]);
  const [foodEntries, setFoodEntries] = useState<FoodEntry[]>([]);
  const [scheduledProtocols, setScheduledProtocols] = useState<ScheduledProtocol[]>([]);
  const [exercises, setExercises] = useState<ExerciseLibrary[]>([]);
  const [loading, setLoading] = useState(true);

  const supabase = createClient();

  const refreshLock = useRef(false);

  const refreshData = async () => {
    // Prevent concurrent calls which cause auth lock contention
    if (refreshLock.current) return;
    refreshLock.current = true;

    try {
      if (!profile) setLoading(true);

      // Step 1: get authenticated user
      let user;
      try {
        const { data, error } = await supabase.auth.getUser();
        if (error) throw error;
        user = data.user;
      } catch (authError) {
        // Auth token missing/expired or network error — not logged in
        console.warn('Auth check failed (user likely not signed in):', authError);
        return;
      }
      if (!user) return;

      // Step 2: fetch or create user profile (separate from parallel queries
      // because .single() throws on missing rows and would crash Promise.all)
      let profileData: UserProfile | null = null;
      const { data: existingProfile, error: profileError } = await supabase
        .from('user_profiles')
        .select('*')
        .eq('id', user.id)
        .single();

      if (existingProfile) {
        profileData = existingProfile;
      } else if (profileError && profileError.code === 'PGRST116') {
        // PGRST116 = "JSON object requested, multiple (or no) rows returned"
        // This means no profile exists — create one for the new user
        const defaultProfile = {
          id: user.id,
          username: user.email?.split('@')[0] || 'user',
          current_phase: 'cutting',
          body_weight: 80,
          body_fat: 15,
          active_streak: 0,
        };
        const { data: newProfile, error: insertError } = await supabase
          .from('user_profiles')
          .upsert(defaultProfile, { onConflict: 'id' })
          .select()
          .single();

        if (insertError) {
          console.error('Failed to create user profile:', insertError);
        } else {
          profileData = newProfile;
        }
      } else if (profileError) {
        console.error('Profile fetch error:', profileError);
      }

      // Step 3: fire remaining queries in parallel
      const [
        { data: stats },
        { data: food },
        { data: schedule },
        { data: ex },
      ] = await Promise.all([
        supabase.from('body_stats').select('*').eq('user_id', user.id).order('log_date', { ascending: false }).order('id', { ascending: false }),
        supabase.from('food_entries').select('*').eq('user_id', user.id).order('log_date', { ascending: false }),
        supabase.from('scheduled_protocols').select('*').eq('user_id', user.id).order('scheduled_date', { ascending: true }),
        supabase.from('exercise_library').select('*').eq('user_id', user.id),
      ]);

      if (profileData) {
        let finalProfile = profileData;
        try {
          const saved = localStorage.getItem(`fitmind_profile_${profileData.id}`);
          if (saved) {
            finalProfile = { ...finalProfile, ...JSON.parse(saved) };
          }
        } catch (e) {}
        setProfile(finalProfile);
      }
      if (stats) setStatsHistory(stats);
      if (food) setFoodEntries(food);
      if (schedule) setScheduledProtocols(schedule);
      if (ex) setExercises(ex);
    } catch (error) {
      console.error('Error loading secure user session:', error);
    } finally {
      setLoading(false);
      refreshLock.current = false;
    }
  };

  const logBodyStats = async (stats: Partial<BodyStat>) => {
    if (!profile) return "No profile found";

    try {
      const today = new Date().toISOString().split('T')[0];

      // Check if entry exists for today to prevent duplicates
      const { data: existingRecords, error: searchError } = await supabase
        .from('body_stats')
        .select('id')
        .eq('user_id', profile.id)
        .eq('log_date', today)
        .limit(1);

      if (searchError) return "Search Error: " + searchError.message;

      const existing = existingRecords && existingRecords.length > 0 ? existingRecords[0] : null;

      let statError = null;
      if (existing) {
        // Update the earliest existing record and cleanup others later if needed, or just update the one we caught
        const { error: err } = await supabase.from('body_stats').update({
          weight: stats.weight,
          fat_percentage: stats.fat_percentage,
          muscle_mass: stats.muscle_mass,
          hrv_score: stats.hrv_score
        }).eq('id', existing.id);
        statError = err;
      } else {
        const { error: err } = await supabase.from('body_stats').insert({
          user_id: profile.id,
          log_date: today,
          weight: stats.weight,
          fat_percentage: stats.fat_percentage,
          muscle_mass: stats.muscle_mass,
          hrv_score: stats.hrv_score
        });
        statError = err;
      }

      if (statError) return "Stat Insert/Update Error: " + statError.message;

      const { error: profError } = await supabase.from('user_profiles').update({
        body_weight: stats.weight,
        body_fat: stats.fat_percentage
      }).eq('id', profile.id);

      if (profError) return "Profile Update Error: " + profError.message;

      await refreshData();
      return null; // success
    } catch (e: any) {
      return "Unknown exception: " + e.message;
    }
  };

  const clearBodyStatsHistory = async () => {
    if (!profile) return "No profile found";
    try {
      const { error } = await supabase.from('body_stats').delete().eq('user_id', profile.id);
      if (error) return "Delete Error: " + error.message;

      // Reset the profile baseline to default as well
      await supabase.from('user_profiles').update({
        body_weight: 80,
        body_fat: 15
      }).eq('id', profile.id);

      await refreshData();
      return null;
    } catch (e: any) {
      return "Unknown exception: " + e.message;
    }
  };

  const addFoodEntry = async (entry: Partial<FoodEntry>) => {
    if (!profile) return;

    if (profile.id === 'guest') {
      const newEntry: FoodEntry = {
        id: `guest_food_${Date.now()}_${Math.random()}`,
        log_date: entry.log_date || new Date().toISOString().split('T')[0],
        meal_type: entry.meal_type || 'Breakfast',
        food_name: entry.food_name || 'Quick Entry',
        cals: entry.cals || 0,
        protein: entry.protein || 0,
        carbs: entry.carbs || 0,
        fats: entry.fats || 0,
      };
      setFoodEntries((prev) => [newEntry, ...prev]);
      return;
    }

    await supabase.from('food_entries').insert({
      user_id: profile.id,
      log_date: entry.log_date || new Date().toISOString().split('T')[0],
      meal_type: entry.meal_type,
      food_name: entry.food_name,
      cals: entry.cals || 0,
      protein: entry.protein || 0,
      carbs: entry.carbs || 0,
      fats: entry.fats || 0
    });
    await refreshData();
  };

  const deleteFoodEntry = async (id: string) => {
    if (!profile) return;
    setFoodEntries((prev) => prev.filter((item) => item.id !== id));

    if (profile.id !== 'guest') {
      try {
        await supabase.from('food_entries').delete().eq('id', id).eq('user_id', profile.id);
      } catch (err) {
        console.warn('Supabase deleteFoodEntry error:', err);
      }
    }
  };

  const updateFoodEntry = async (id: string, updated: Partial<FoodEntry>) => {
    if (!profile) return;
    setFoodEntries((prev) =>
      prev.map((item) => (item.id === id ? { ...item, ...updated } : item))
    );

    if (profile.id !== 'guest') {
      try {
        await supabase.from('food_entries').update({
          meal_type: updated.meal_type,
          food_name: updated.food_name,
          cals: updated.cals,
          protein: updated.protein,
          carbs: updated.carbs,
          fats: updated.fats,
        }).eq('id', id).eq('user_id', profile.id);
      } catch (err) {
        console.warn('Supabase updateFoodEntry error:', err);
      }
    }
  };

  const [isOnboardingOpen, setIsOnboardingOpen] = useState(false);

  const openOnboarding = () => setIsOnboardingOpen(true);

  const updateProfile = async (updated: Partial<UserProfile>) => {
    if (!profile) return;
    const merged = { ...profile, ...updated };
    setProfile(merged);

    // Persist to localStorage for client-side override & guest support
    try {
      localStorage.setItem(`fitmind_profile_${profile.id}`, JSON.stringify(merged));
    } catch (e) {
      console.warn('LocalStorage save failed:', e);
    }

    // Sync to Supabase if not guest
    if (profile.id !== 'guest') {
      try {
        await supabase.from('user_profiles').update({
          username: merged.username,
          current_phase: merged.current_phase,
          body_weight: merged.body_weight,
          body_fat: merged.body_fat,
        }).eq('id', profile.id);
      } catch (err) {
        console.warn('Supabase updateProfile error:', err);
      }
    }
  };

  useEffect(() => {
    // Check for guest mode
    const isGuest = document.cookie.split(';').some(c => c.trim().startsWith('guest_mode=true'));

    if (isGuest) {
      // Load mock data for guest users — no Supabase needed
      const today = new Date().toISOString().split('T')[0];
      const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];
      const twoDaysAgo = new Date(Date.now() - 172800000).toISOString().split('T')[0];

      let baseGuestProfile: UserProfile = {
        id: 'guest',
        username: 'Guest Operator',
        current_phase: 'cutting',
        body_weight: 78.5,
        body_fat: 14.2,
        active_streak: 5,
        daily_calories: 2500,
        protein_target: 200,
        carbs_target: 280,
        fats_target: 80,
      };

      try {
        const saved = localStorage.getItem('fitmind_profile_guest');
        if (saved) {
          baseGuestProfile = { ...baseGuestProfile, ...JSON.parse(saved) };
        }
      } catch (e) {}

      setProfile(baseGuestProfile);

      setStatsHistory([
        { id: 'g1', log_date: today, weight: baseGuestProfile.body_weight, fat_percentage: baseGuestProfile.body_fat, muscle_mass: 67.5, hrv_score: 62 },
        { id: 'g2', log_date: yesterday, weight: baseGuestProfile.body_weight + 0.3, fat_percentage: baseGuestProfile.body_fat + 0.1, muscle_mass: 67.4, hrv_score: 58 },
        { id: 'g3', log_date: twoDaysAgo, weight: baseGuestProfile.body_weight + 0.6, fat_percentage: baseGuestProfile.body_fat + 0.3, muscle_mass: 67.3, hrv_score: 55 },
      ]);
      setFoodEntries([
        { id: 'gf1', log_date: today, meal_type: 'breakfast', food_name: 'Oatmeal with berries', cals: 380, protein: 14, carbs: 58, fats: 10 },
        { id: 'gf2', log_date: today, meal_type: 'lunch', food_name: 'Grilled chicken salad', cals: 520, protein: 42, carbs: 18, fats: 28 },
        { id: 'gf3', log_date: today, meal_type: 'snack', food_name: 'Protein shake', cals: 240, protein: 30, carbs: 12, fats: 6 },
      ]);
      setScheduledProtocols([
        { id: 'gp1', scheduled_date: today, protocol_name: 'Push Day — Chest & Shoulders', is_completed: false },
        { id: 'gp2', scheduled_date: yesterday, protocol_name: 'Pull Day — Back & Biceps', is_completed: true },
      ]);
      setExercises([
        { id: 'ge1', exercise_name: 'Bench Press', mechanic_type: 'compound', muscle_group: 'chest', default_sets: 4, default_reps: 8 },
        { id: 'ge2', exercise_name: 'Overhead Press', mechanic_type: 'compound', muscle_group: 'shoulders', default_sets: 3, default_reps: 10 },
        { id: 'ge3', exercise_name: 'Barbell Row', mechanic_type: 'compound', muscle_group: 'back', default_sets: 4, default_reps: 8 },
        { id: 'ge4', exercise_name: 'Squat', mechanic_type: 'compound', muscle_group: 'legs', default_sets: 4, default_reps: 6 },
      ]);
      setLoading(false);
      return; // Skip Supabase setup for guests
    }

    // Initial data load
    refreshData();

    // Re-fetch whenever session changes (login, logout, token refresh)
    // Use a debounce to prevent rapid-fire calls from Supabase events
    let debounceTimer: NodeJS.Timeout | null = null;
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event: any, session: any) => {
      if (event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED') {
        if (debounceTimer) clearTimeout(debounceTimer);
        debounceTimer = setTimeout(() => refreshData(), 100);
      }
      if (event === 'SIGNED_OUT') {
        // Clear all state so no previous user's data leaks through
        setProfile(null);
        setStatsHistory([]);
        setFoodEntries([]);
        setScheduledProtocols([]);
        setExercises([]);
        setLoading(false);
      }
    });

    return () => {
      if (debounceTimer) clearTimeout(debounceTimer);
      subscription.unsubscribe();
    };
  }, []);

  return (
    <UserContext.Provider value={{
      profile,
      statsHistory,
      foodEntries,
      scheduledProtocols,
      exercises,
      loading,
      isOnboardingOpen,
      setIsOnboardingOpen,
      openOnboarding,
      refreshData,
      logBodyStats,
      clearBodyStatsHistory,
      addFoodEntry,
      deleteFoodEntry,
      updateFoodEntry,
      updateProfile
    }}>
      {children}
    </UserContext.Provider>
  );
}

export function useUser() {
  const context = useContext(UserContext);
  if (context === undefined) {
    throw new Error('useUser must be used within a UserProvider');
  }
  return context;
}
