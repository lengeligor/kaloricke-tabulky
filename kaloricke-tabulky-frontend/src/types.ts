export interface User {
  id: string
  email: string
  name: string
}

export interface MealItem {
  id: string
  name: string
  estimated_grams: number
  kcal: number
  protein_g: number
  carbs_g: number
  fat_g: number
  fiber_g: number
  confidence: number
  source: 'AI' | 'USER' | 'DB' | 'SAVED'
}

export interface AiAnalysis {
  items: MealItem[]
  total_kcal: number
  total_protein_g: number
  total_carbs_g: number
  total_fat_g: number
  total_fiber_g: number
  assumptions: string[]
  range_min_kcal: number
  range_max_kcal: number
}

export interface Meal {
  id: string
  user_id: string
  eaten_at: string
  meal_type: 'breakfast' | 'lunch' | 'dinner' | 'snack'
  note: string | null
  photo_id: string | null
  items: MealItem[]
  total_kcal: number
  total_protein_g: number
  total_carbs_g: number
  total_fat_g: number
  total_fiber_g: number
  status: 'DRAFT' | 'CONFIRMED'
  ai_estimate_json: AiAnalysis | null
  created_at: string
}

export interface WeightEntry {
  id: string
  user_id: string
  measured_on: string
  kg: number
}

export interface DailyGoal {
  kcal: number
  protein_g: number
  carbs_g: number
  fat_g: number
}

export interface UserProfile {
  user_id: string
  sex: 'male' | 'female' | 'other'
  birth_date: string | null
  height_cm: number | null
  weight_kg: number | null
  activity_factor: number
}

export interface Goal {
  id: string
  user_id: string
  start_weight_kg: number
  target_weight_kg: number
  target_date: string | null
  weekly_rate_kg: number
  active: boolean
}

export interface DailySummary {
  date: string
  consumed_kcal: number
  consumed_protein_g: number
  consumed_carbs_g: number
  consumed_fat_g: number
  consumed_fiber_g: number
  goal_kcal: number
  goal_protein_g: number
  remaining_kcal: number
  remaining_protein_g: number
  meals: Meal[]
}

export interface Activity {
  id: string
  user_id: string
  type: string
  started_at: string
  duration_min: number
  distance_km: number | null
  avg_hr: number | null
  max_hr: number | null
  steps: number | null
  watch_kcal: number | null
  estimated_kcal: number
  counted_kcal: number
  source: 'MANUAL' | 'STRAVA'
}

export interface SavedMeal {
  id: string
  user_id: string
  name: string
  photo_id: string | null
  items_json: MealItem[]
  use_count: number
  last_used_at: string | null
}

export interface AuthState {
  user: User | null
  token: string | null
  isAuthenticated: boolean
  login: (email: string, password: string) => Promise<void>
  logout: () => void
}