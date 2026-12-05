/**
 * Mock API service layer.
 * In production this calls the Spring Boot backend over HTTPS.
 * AI analysis is only done server-side; client never sees Claude API key.
 */
import type {
  Meal, AiAnalysis, DailyGoal, DailySummary,
  WeightEntry, UserProfile, Activity, SavedMeal, User
} from '../types'

const DELAY = (ms: number) => new Promise(r => setTimeout(r, ms))

// In-memory mock state (per session). Real app: backend + PostgreSQL.
let mockUser: User | null = null
let mockMeals: Meal[] = []
let mockWeightEntries: WeightEntry[] = []
let mockSavedMeals: SavedMeal[] = []
let mockActivities: Activity[] = []

// Default goal (FR-18: vypočíta sa z profilu a cieľa, tu predvolené)
let mockGoal: DailyGoal = { kcal: 2000, protein_g: 150, carbs_g: 225, fat_g: 67 }

// Default profile (FR-37)
let mockProfile: UserProfile = {
  user_id: '1',
  sex: 'male',
  birth_date: '1985-01-01',
  height_cm: 180,
  weight_kg: 85,
  activity_factor: 1.2, // sedavé zamestnanie
}

export const api = {
  // ---------- Auth (FR-1, FR-2, FR-4) ----------
  async login(email: string, password: string): Promise<{ user: User; token: string }> {
    await DELAY(600)
    // Jediný povolený účet (seedom z env premenných v skutočnosti)
    if (email !== 'user@kaloricke.sk' || password !== 'Kaloricke2024!') {
      throw new Error('Nesprávny e-mail alebo heslo')
    }
    mockUser = { id: '1', email, name: 'Používateľ' }
    const token = 'mock-jwt-token-' + Date.now()
    localStorage.setItem('kt_token', token)
    localStorage.setItem('kt_user', JSON.stringify(mockUser))
    return { user: mockUser, token }
  },

  async logout(): Promise<void> {
    await DELAY(200)
    mockUser = null
    localStorage.removeItem('kt_token')
    localStorage.removeItem('kt_user')
  },

  async getMe(): Promise<User | null> {
    if (mockUser) return mockUser
    const stored = localStorage.getItem('kt_user')
    if (stored) {
      mockUser = JSON.parse(stored)
      return mockUser
    }
    return null
  },

  // ---------- Meals / Analysis (FR-5 .. FR-16, FR-21, FR-22, FR-26) ----------
  async analyzePhoto(_file: File, _note?: string, _dryRun = false): Promise<AiAnalysis> {
    await DELAY(2500) // simulácia AI analýzy < 10 s (NFR-8)
    // Mock AI odpoveď — v skutočnosti by to voľal backend cez Claude Vision API
    const analysis: AiAnalysis = {
      items: [
        { id: 'ai-1', name: 'Varená ryža', estimated_grams: 150, kcal: 180, protein_g: 4, carbs_g: 38, fat_g: 0.5, fiber_g: 0.5, confidence: 0.88, source: 'AI' },
        { id: 'ai-2', name: 'Pečená kuracia prsia', estimated_grams: 120, kcal: 198, protein_g: 36, carbs_g: 0, fat_g: 6, fiber_g: 0, confidence: 0.85, source: 'AI' },
        { id: 'ai-3', name: 'Čerstvý chlieb', estimated_grams: 40, kcal: 95, protein_g: 3, carbs_g: 18, fat_g: 1.2, fiber_g: 2.5, confidence: 0.82, source: 'AI' },
      ],
      total_kcal: 473,
      total_protein_g: 43,
      total_carbs_g: 56,
      total_fat_g: 8,
      total_fiber_g: 3,
      assumptions: [
        'Olie na panvici odhadnuté na 1 PL (+120 kcal)',
        'Porcia mäsa odhadnutá podľa veľkosti dlane',
        'Celá kúra chleba bola zjedená'
      ],
      range_min_kcal: 420,
      range_max_kcal: 540,
    }
    return analysis
  },

  async getMeals(date?: string): Promise<Meal[]> {
    await DELAY(300)
    if (date) {
      return mockMeals.filter(m => m.eaten_at.startsWith(date))
    }
    return [...mockMeals].sort((a, b) => b.eaten_at.localeCompare(a.eaten_at))
  },

  async createMeal(meal: Omit<Meal, 'id' | 'created_at'>): Promise<Meal> {
    await DELAY(400)
    const newMeal: Meal = {
      ...meal,
      id: 'm-' + Date.now(),
      created_at: new Date().toISOString(),
      status: 'CONFIRMED',
    }
    mockMeals.unshift(newMeal)
    return newMeal
  },

  async updateMeal(id: string, updates: Partial<Meal>): Promise<Meal> {
    await DELAY(400)
    const idx = mockMeals.findIndex(m => m.id === id)
    if (idx === -1) throw new Error('Jedlo ne nájdené')
    mockMeals[idx] = { ...mockMeals[idx], ...updates }
    return mockMeals[idx]
  },

  async deleteMeal(id: string): Promise<void> {
    await DELAY(300)
    mockMeals = mockMeals.filter(m => m.id !== id)
  },

  async saveMealAsSaved(mealId: string, name: string): Promise<SavedMeal> {
    await DELAY(400)
    const meal = mockMeals.find(m => m.id === mealId)
    if (!meal) throw new Error('Jedlo ne nájdené')
    const saved: SavedMeal = {
      id: 'sm-' + Date.now(),
      user_id: '1',
      name,
      photo_id: meal.photo_id || null,
      items_json: meal.items,
      use_count: 0,
      last_used_at: null,
    }
    mockSavedMeals.unshift(saved)
    return saved
  },

  async getSavedMeals(): Promise<SavedMeal[]> {
    await DELAY(300)
    return [...mockSavedMeals]
  },

  // ---------- Daily summary (FR-17, FR-18, FR-48) ----------
  async getDailySummary(date: string): Promise<DailySummary> {
    await DELAY(300)
    const meals = await this.getMeals(date)
    const consumed = meals.reduce(
      (acc, m) => ({
        consumed_kcal: acc.consumed_kcal + m.total_kcal,
        consumed_protein_g: acc.consumed_protein_g + m.total_protein_g,
        consumed_carbs_g: acc.consumed_carbs_g + m.total_carbs_g,
        consumed_fat_g: acc.consumed_fat_g + m.total_fat_g,
        consumed_fiber_g: acc.consumed_fiber_g + m.total_fiber_g,
      }),
      { consumed_kcal: 0, consumed_protein_g: 0, consumed_carbs_g: 0, consumed_fat_g: 0, consumed_fiber_g: 0 }
    )
    return {
      date,
      ...consumed,
      goal_kcal: mockGoal.kcal,
      goal_protein_g: mockGoal.protein_g,
      remaining_kcal: Math.max(0, mockGoal.kcal - consumed.consumed_kcal),
      remaining_protein_g: Math.max(0, mockGoal.protein_g - consumed.consumed_protein_g),
      meals,
    }
  },

  async setGoal(goal: Partial<DailyGoal>): Promise<DailyGoal> {
    await DELAY(300)
    mockGoal = { ...mockGoal, ...goal }
    return mockGoal
  },

  // ---------- Weight (FR-28, FR-29) ----------
  async getWeightEntries(): Promise<WeightEntry[]> {
    await DELAY(300)
    return [...mockWeightEntries].sort((a, b) => b.measured_on.localeCompare(a.measured_on))
  },

  async addWeightEntry(entry: Omit<WeightEntry, 'id'>): Promise<WeightEntry> {
    await DELAY(300)
    const newEntry: WeightEntry = { ...entry, id: 'w-' + Date.now() }
    mockWeightEntries.push(newEntry)
    return newEntry
  },

  // ---------- Settings / Export / Delete (FR-34, FR-35) ----------
  async getProfile(): Promise<UserProfile> {
    await DELAY(300)
    return mockProfile
  },

  async updateProfile(profile: Partial<UserProfile>): Promise<UserProfile> {
    await DELAY(300)
    mockProfile = { ...mockProfile, ...profile }
    return mockProfile
  },

  async exportData(): Promise<string> {
    await DELAY(800)
    const data = {
      user: mockUser,
      profile: mockProfile,
      goal: mockGoal,
      meals: mockMeals,
      weight_entries: mockWeightEntries,
      saved_meals: mockSavedMeals,
      activities: mockActivities,
      exported_at: new Date().toISOString(),
    }
    return JSON.stringify(data, null, 2)
  },

  async deleteAllData(): Promise<void> {
    await DELAY(800)
    mockMeals = []
    mockWeightEntries = []
    mockSavedMeals = []
    mockActivities = []
    mockGoal = { kcal: 2000, protein_g: 150, carbs_g: 225, fat_g: 67 }
  },
}