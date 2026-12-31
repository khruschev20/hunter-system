import { useCallback, useEffect, useMemo, useState, type FormEvent, type ReactNode } from 'react'
import {
  Activity, ArrowDownRight, ArrowUpRight, Backpack, BarChart3, BookOpen, Brain,
  CalendarDays, Check, CheckCircle2, ChevronDown, ChevronRight, CircleHelp,
  Coins, Crosshair, Dumbbell, Flame, Gem, Heart, HeartPulse, Home, Languages,
  Lock, LogOut, Menu, Music2, Package, ScrollText, Shield, ShieldCheck,
  ShoppingBag, Sparkles, Swords, Target, TrendingUp, Trophy, UserRound,
  WandSparkles, X, Zap, Settings, Plus, RotateCcw, AlertTriangle, Search,
} from 'lucide-react'
import { isSupabaseConfigured, supabase } from './lib/supabase'
import type { Battle, BattleLog, Boss, CatalogItem, InventoryItem, Profile, Quest, SideQuest, Skill, Stats } from './lib/types'

type Page = 'dashboard' | 'quests' | 'battle' | 'shop' | 'inventory' | 'character' | 'skills' | 'sidequests' | 'journal' | 'settings'
type Notice = { kind: 'success' | 'error' | 'info'; text: string }

const NAV: { id: Page; label: string; icon: typeof Home }[] = [
  { id: 'dashboard', label: 'Dashboard', icon: Home },
  { id: 'quests', label: 'Daily quests', icon: CalendarDays },
  { id: 'battle', label: 'Weekly boss', icon: Swords },
  { id: 'shop', label: 'Hunter shop', icon: ShoppingBag },
  { id: 'inventory', label: 'Inventory', icon: Backpack },
  { id: 'character', label: 'Character', icon: UserRound },
  { id: 'skills', label: 'Skill tree', icon: Sparkles },
  { id: 'sidequests', label: 'Side quests', icon: ScrollText },
  { id: 'journal', label: 'Training journal', icon: Dumbbell },
  { id: 'settings', label: 'Settings', icon: Settings },
]

type TrainingExercise = {
  name: string
  equipment: string
  prescription: string
  rest: string
  cue: string
}
type TrainingDay = {
  day: string
  short: string
  title: string
  focus: string
  duration: string
  warmup: string
  exercises: TrainingExercise[]
  cooldown: string
  restDay?: boolean
}

// A balanced, low-impact weekly programme built around a barbell, dumbbells,
// bench, lat-pulldown station and ab roller. All working sets should stop with
// roughly 1–3 good reps still available; do not train through joint pain.
const TRAINING_PLAN: TrainingDay[] = [
  {
    day: 'Monday', short: 'MON', title: 'Upper-body strength', focus: 'Chest, back, shoulders and core', duration: '50–60 min',
    warmup: '5–8 minutes of brisk walking or marching, shoulder circles and light mobility. Do 2 lighter ramp-up sets before the first press.',
    exercises: [
      { name: 'Barbell bench press', equipment: 'Barbell + bench', prescription: '4 sets × 6–8 reps', rest: 'Rest 2 min', cue: 'Use a secure rack and safety stops or a spotter. Keep shoulder blades stable and lower the bar under control; use dumbbell bench press if you cannot set up safely.' },
      { name: 'One-arm dumbbell row', equipment: 'Dumbbell + bench', prescription: '4 sets × 8–12 reps per side', rest: 'Rest 90 sec', cue: 'Pull your elbow toward your hip without twisting your torso.' },
      { name: 'Dumbbell overhead press', equipment: 'Dumbbells', prescription: '3 sets × 8–10 reps', rest: 'Rest 90 sec', cue: 'Keep ribs down and use a comfortable, pain-free range.' },
      { name: 'Lat pulldown', equipment: 'Lat-pulldown station', prescription: '3 sets × 10–12 reps', rest: 'Rest 75 sec', cue: 'Pull toward the upper chest; avoid swinging backwards.' },
      { name: 'Dumbbell lateral raise', equipment: 'Dumbbells', prescription: '3 sets × 12–15 reps', rest: 'Rest 60 sec', cue: 'Use light weights and raise only to a comfortable shoulder height.' },
      { name: 'Front plank', equipment: 'Bodyweight', prescription: '3 sets × 30–45 sec', rest: 'Rest 45–60 sec', cue: 'Brace your midsection and keep your hips level.' },
    ],
    cooldown: 'Walk easily for 2–3 minutes and gently stretch the chest and lats.'
  },
  {
    day: 'Tuesday', short: 'TUE', title: 'Lower-body strength', focus: 'Quads, hamstrings, glutes and core', duration: '45–60 min',
    warmup: '5–8 minutes of brisk walking, hip hinges, ankle rocks and bodyweight squats. Add 2 lighter warm-up sets before squats.',
    exercises: [
      { name: 'Barbell back squat', equipment: 'Barbell', prescription: '4 sets × 6–8 reps', rest: 'Rest 2 min', cue: 'Only back-squat from a secure rack. If you do not have one, substitute a dumbbell goblet squat at the same sets and reps.' },
      { name: 'Barbell Romanian deadlift', equipment: 'Barbell', prescription: '3 sets × 8–10 reps', rest: 'Rest 90 sec', cue: 'Push hips back, keep the bar close and stop before your back rounds.' },
      { name: 'Dumbbell reverse lunge', equipment: 'Dumbbells', prescription: '3 sets × 8 reps per leg', rest: 'Rest 90 sec', cue: 'Step backwards and keep the front knee tracking in line with your toes.' },
      { name: 'Standing calf raise', equipment: 'Bodyweight or dumbbells', prescription: '3 sets × 12–15 reps', rest: 'Rest 60 sec', cue: 'Pause briefly at the top and lower slowly.' },
      { name: 'Ab-roller rollout', equipment: 'Ab roller', prescription: '3 sets × 6–10 reps', rest: 'Rest 60–90 sec', cue: 'Start with a short range; keep ribs tucked and stop before your lower back arches.' },
    ],
    cooldown: 'Walk easily for 2–3 minutes; gently stretch quads, glutes and hamstrings.'
  },
  {
    day: 'Wednesday', short: 'WED', title: 'Active recovery and core control', focus: 'Mobility, easy aerobic work and trunk stability', duration: '25–35 min',
    warmup: 'Begin at an easy pace. This is a recovery day, not a conditioning test.',
    exercises: [
      { name: 'Brisk walk', equipment: 'Walking', prescription: '1 session × 20–30 min', rest: 'Easy continuous pace', cue: 'You should still be able to speak in full sentences.' },
      { name: 'Hip-flexor stretch', equipment: 'Bodyweight', prescription: '2 sets × 30 sec per side', rest: 'Rest as needed', cue: 'Keep the pelvis gently tucked; do not force the stretch.' },
      { name: 'Open-book thoracic rotation', equipment: 'Bodyweight / mat', prescription: '2 sets × 8 reps per side', rest: 'Rest 30 sec', cue: 'Rotate through the upper back while keeping knees comfortably stacked.' },
      { name: 'Bird dog', equipment: 'Bodyweight / mat', prescription: '2 sets × 8 reps per side', rest: 'Rest 30 sec', cue: 'Reach long without letting the hips rotate.' },
      { name: 'Dead bug', equipment: 'Bodyweight / mat', prescription: '2 sets × 10 reps per side', rest: 'Rest 30–45 sec', cue: 'Keep the lower back gently braced against the floor.' },
    ],
    cooldown: 'Finish with relaxed breathing for 2 minutes. Keep the whole session easy.'
  },
  {
    day: 'Thursday', short: 'THU', title: 'Upper-body volume', focus: 'Chest, back, arms and shoulders', duration: '50–60 min',
    warmup: '5–8 minutes of easy walking, shoulder circles and band-free shoulder mobility. Do 1–2 lighter sets for the first two lifts.',
    exercises: [
      { name: 'Dumbbell bench press', equipment: 'Dumbbells + bench', prescription: '3 sets × 8–12 reps', rest: 'Rest 90 sec', cue: 'Use a flat bench, or a slight incline if your bench adjusts; keep wrists stacked over elbows.' },
      { name: 'Barbell bent-over row', equipment: 'Barbell', prescription: '4 sets × 8–10 reps', rest: 'Rest 90 sec', cue: 'Brace your trunk and avoid jerking the bar.' },
      { name: 'Lat pulldown', equipment: 'Lat-pulldown station', prescription: '3 sets × 10–12 reps', rest: 'Rest 75 sec', cue: 'Lead with elbows and control the return.' },
      { name: 'Dumbbell lateral raise', equipment: 'Dumbbells', prescription: '3 sets × 12–15 reps', rest: 'Rest 60 sec', cue: 'Keep the movement smooth and avoid swinging.' },
      { name: 'Dumbbell biceps curl', equipment: 'Dumbbells', prescription: '3 sets × 10–12 reps', rest: 'Rest 60 sec', cue: 'Keep elbows close to your sides and lower slowly.' },
      { name: 'Overhead dumbbell triceps extension', equipment: 'Dumbbell', prescription: '3 sets × 10–12 reps', rest: 'Rest 60 sec', cue: 'Use a comfortable elbow range and keep the upper arms steady.' },
    ],
    cooldown: 'Walk easily for 2 minutes and gently stretch chest, shoulders and arms.'
  },
  {
    day: 'Friday', short: 'FRI', title: 'Lower-body and posterior chain', focus: 'Glutes, hamstrings, legs and lateral core', duration: '45–60 min',
    warmup: '5–8 minutes of easy walking, hip hinges and ankle mobility. Build up to deadlift working weight with gradual warm-up sets.',
    exercises: [
      { name: 'Barbell deadlift', equipment: 'Barbell', prescription: '3 sets × 5 reps', rest: 'Rest 2–3 min', cue: 'Brace before lifting, keep the bar close and end the set if form deteriorates.' },
      { name: 'Dumbbell goblet squat', equipment: 'Dumbbell', prescription: '3 sets × 10–12 reps', rest: 'Rest 90 sec', cue: 'Hold the weight close and use a comfortable controlled depth.' },
      { name: 'Dumbbell hip thrust', equipment: 'Dumbbell + bench', prescription: '3 sets × 10–12 reps', rest: 'Rest 90 sec', cue: 'Pause at the top without over-arching your lower back.' },
      { name: 'Dumbbell split squat', equipment: 'Dumbbells', prescription: '2 sets × 8 reps per leg', rest: 'Rest 90 sec', cue: 'Use bodyweight first if balance or knees feel uncomfortable.' },
      { name: 'Side plank', equipment: 'Bodyweight', prescription: '3 sets × 25–40 sec per side', rest: 'Rest 45 sec', cue: 'Keep hips stacked and stop if your shoulder becomes uncomfortable.' },
    ],
    cooldown: 'Walk easily for 2–3 minutes and gently stretch glutes and hamstrings.'
  },
  {
    day: 'Saturday', short: 'SAT', title: 'Low-impact conditioning and mobility', focus: 'Aerobic base, carries and movement quality', duration: '30–45 min',
    warmup: 'Start with 3–5 minutes of easy walking and shoulder/hip circles.',
    exercises: [
      { name: 'Brisk walk', equipment: 'Walking', prescription: '1 session × 25–35 min', rest: 'Easy continuous pace', cue: 'Keep a pace that raises your breathing but still allows conversation.' },
      { name: 'Dumbbell farmer carry', equipment: 'Dumbbells', prescription: '3 sets × 30–45 sec', rest: 'Rest 60 sec', cue: 'Walk tall with shoulders relaxed; use a load you can control.' },
      { name: 'Incline push-up', equipment: 'Bench or stable surface', prescription: '2 sets × 8–12 reps', rest: 'Rest 60 sec', cue: 'Keep a straight line from head to hips; raise the hand position if needed.' },
      { name: 'Full-body mobility flow', equipment: 'Bodyweight', prescription: '1 session × 10 min', rest: 'Gentle continuous movement', cue: 'Move within comfortable ranges; no bouncing or forced stretches.' },
    ],
    cooldown: 'Finish with slow breathing and water. Keep this session comfortably easy.'
  },
  {
    day: 'Sunday', short: 'SUN', title: 'Full recovery day', focus: 'Rest and prepare for the next training week', duration: 'Rest day',
    warmup: 'No warm-up or formal workout is required today.', exercises: [],
    cooldown: 'Optional: 5–10 minutes of easy walking or gentle mobility if it feels restorative. Prioritise sleep and recovery.',
    restDay: true
  },
]

function getTodayTrainingPlan(): TrainingDay {
  const weekday = new Intl.DateTimeFormat('en-US', { weekday: 'long', timeZone: 'Africa/Johannesburg' }).format(new Date())
  return TRAINING_PLAN.find((day) => day.day === weekday) ?? TRAINING_PLAN[0]
}
function defaultEquipmentForToday(): string {
  const equipment = getTodayTrainingPlan().exercises[0]?.equipment.toLowerCase() ?? ''
  if (equipment.includes('lat-pulldown')) return 'Lat-pulldown station'
  if (equipment.includes('dumbbell')) return 'Dumbbells'
  if (equipment.includes('barbell')) return 'Barbell'
  if (equipment.includes('ab roller')) return 'Ab roller'
  if (equipment.includes('walk')) return 'Walking'
  return 'Bodyweight'
}
function isTodayInSouthAfrica(value: string): boolean {
  const dateFormat = new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Johannesburg', year: 'numeric', month: '2-digit', day: '2-digit' })
  return dateFormat.format(new Date(value)) === dateFormat.format(new Date())
}

const RANKS = [
  { code: 'E', name: 'Novice', threshold: 0, color: '#8b98aa' },
  { code: 'D', name: 'Awakened', threshold: 400, color: '#91aebc' },
  { code: 'C', name: 'Developing', threshold: 1000, color: '#6aa4c9' },
  { code: 'B', name: 'Advanced', threshold: 1800, color: '#65ad91' },
  { code: 'A', name: 'Elite', threshold: 3000, color: '#c2a66a' },
  { code: 'S', name: 'Master', threshold: 4800, color: '#d08d65' },
  { code: 'SS', name: 'Legendary', threshold: 7000, color: '#d67584' },
  { code: 'SSS', name: 'Mythic', threshold: 10000, color: '#ad8bd6' },
  { code: 'Mythic', name: 'Transcendent', threshold: 14000, color: '#7eade1' },
  { code: 'Ascendant', name: 'Apex', threshold: 19000, color: '#e2c36d' },
]

const DEMO_PROFILE: Profile = { hunter_name: 'Awakened Hunter', level: 8, xp: 1680, gold: 780, rank_points: 1680, rank_code: 'C', current_streak: 4, best_streak: 9 }
const DEMO_STATS: Stats = { strength: 18, vitality: 16, agility: 14, intelligence: 21, focus: 19, discipline: 23, dexterity: 13, free_points: 2 }
const DEMO_QUESTS: Quest[] = [
  { id: 'demo-1', title: 'Strength & physique training', category: 'Training', description: 'Follow today’s strength session or recovery session. Log your work in the training journal.', target_value: 1, target_unit: 'session', logged_value: 0, xp_reward: 70, gold_reward: 35, completed_at: null },
  { id: 'demo-2', title: 'Language learning', category: 'Learning', description: 'Complete a focused language lesson: vocabulary, listening, reading or speaking.', target_value: 25, target_unit: 'minutes', logged_value: 10, xp_reward: 35, gold_reward: 20, completed_at: null },
  { id: 'demo-3', title: 'Focused study', category: 'Study', description: 'Complete a distraction-free study block. Record what you learned.', target_value: 45, target_unit: 'minutes', logged_value: 0, xp_reward: 55, gold_reward: 25, completed_at: null },
  { id: 'demo-4', title: 'Guitar practice', category: 'Creative', description: 'Practice chords, scales, rhythm or a song.', target_value: 20, target_unit: 'minutes', logged_value: 0, xp_reward: 30, gold_reward: 18, completed_at: null },
  { id: 'demo-5', title: 'Mobility & recovery', category: 'Recovery', description: 'Complete gentle mobility, stretching or planned recovery.', target_value: 10, target_unit: 'minutes', logged_value: 0, xp_reward: 20, gold_reward: 12, completed_at: null },
]
const DEMO_BOSS: Boss = { id: 118, rank_code: 'C', rank_order: 3, name: 'Gloom Frostbound Ogre of the Sunken Shrine 18', epithet: 'Warden of the Sunken Shrine', archetype: 'Frostbound Ogre', lore: 'A brutal guardian that stalks the submerged halls beneath a forgotten shrine.', base_hp: 1400, base_damage: 38, defence: 14 }
const DEMO_CATALOG: CatalogItem[] = [
  { id: 1, name: 'Rusted Hunter Blade', item_type: 'weapon', rarity: 'Common', price: 100, description: 'A dependable starter blade.', equip_slot: 'weapon', stat_bonus: { attack_bonus: 8, strength: 1 }, effect: {}, required_level: 1 },
  { id: 2, name: 'Oakguard Buckler', item_type: 'armor', rarity: 'Common', price: 90, description: 'A small shield for learning to defend.', equip_slot: 'offhand', stat_bonus: { defence: 5, vitality: 1 }, effect: {}, required_level: 1 },
  { id: 3, name: 'Copper Focus Ring', item_type: 'accessory', rarity: 'Uncommon', price: 180, description: 'A focus-enhancing ring.', equip_slot: 'accessory_1', stat_bonus: { intelligence: 2, focus: 1 }, effect: {}, required_level: 2 },
  { id: 4, name: 'Scroll of Inferno', item_type: 'scroll', rarity: 'Uncommon', price: 140, description: 'A single-use scroll that burns the enemy.', equip_slot: null, stat_bonus: {}, effect: { kind: 'damage', power: 180 }, required_level: 1 },
  { id: 5, name: 'Scroll of Restoration', item_type: 'scroll', rarity: 'Uncommon', price: 160, description: 'Restores a portion of your hunter HP.', equip_slot: null, stat_bonus: {}, effect: { kind: 'heal', power: 280 }, required_level: 1 },
]
const DEMO_SKILLS: Skill[] = [
  { id: 'shadow_strike', name: 'Shadow Strike', branch: 'Warrior', description: 'Strike twice for two smaller hits.', cost_points: 2, required_level: 3, effect: { kind: 'double_attack' } },
  { id: 'iron_body', name: 'Iron Body', branch: 'Survivor', description: 'Reduce the next incoming hit.', cost_points: 2, required_level: 3, effect: { kind: 'guard' } },
  { id: 'berserker', name: 'Berserker', branch: 'Warrior', description: 'Temporarily amplify attack power.', cost_points: 3, required_level: 6, effect: { kind: 'damage_boost' } },
  { id: 'second_wind', name: 'Second Wind', branch: 'Survivor', description: 'Recover a portion of maximum HP.', cost_points: 2, required_level: 4, effect: { kind: 'heal' } },
  { id: 'critical_focus', name: 'Critical Focus', branch: 'Assassin', description: 'A precise strike with increased force.', cost_points: 3, required_level: 7, effect: { kind: 'critical' } },
  { id: 'arcane_bolt', name: 'Arcane Bolt', branch: 'Scholar', description: 'Deal intelligence-scaled magical damage.', cost_points: 2, required_level: 4, effect: { kind: 'magic_damage' } },
  { id: 'evasive_step', name: 'Evasive Step', branch: 'Assassin', description: 'Reduce a physical hit and regain stamina.', cost_points: 2, required_level: 5, effect: { kind: 'evasion' } },
  { id: 'battle_meditation', name: 'Battle Meditation', branch: 'Scholar', description: 'Restore stamina and sharpen focus.', cost_points: 2, required_level: 5, effect: { kind: 'stamina' } },
  { id: 'iron_will', name: 'Iron Will', branch: 'Discipline', description: 'A permanent vitality and discipline bonus.', cost_points: 3, required_level: 8, effect: { kind: 'passive' } },
  { id: 'polyglot', name: 'Polyglot', branch: 'Scholar', description: 'A permanent intelligence bonus.', cost_points: 3, required_level: 8, effect: { kind: 'passive' } },
  { id: 'virtuoso', name: 'Virtuoso', branch: 'Assassin', description: 'A permanent dexterity bonus.', cost_points: 3, required_level: 8, effect: { kind: 'passive' } },
]

function rankColor(code: string) { return RANKS.find((r) => r.code === code)?.color ?? '#9aa7b8' }
function getRankProgress(points: number) {
  const currentIndex = Math.max(0, RANKS.findIndex((r, i) => points >= r.threshold && (i === RANKS.length - 1 || points < RANKS[i + 1].threshold)))
  const current = RANKS[currentIndex]
  const next = RANKS[Math.min(currentIndex + 1, RANKS.length - 1)]
  const span = Math.max(1, next.threshold - current.threshold)
  return { current, next, percent: currentIndex === RANKS.length - 1 ? 100 : Math.min(100, Math.round(((points - current.threshold) / span) * 100)) }
}
type ArmorClassRole = 'Tank' | 'Assassin' | 'Healer' | 'Warrior' | 'Mage' | 'Unarmoured'
const ARMOR_CLASS_INFO: Record<ArmorClassRole, { title: string; subtitle: string; description: string }> = {
  Tank: { title: 'The Bulwark', subtitle: 'TANK CLASS', description: 'Your equipped armour prioritises defence, resilience and staying power.' },
  Assassin: { title: 'The Shadowblade', subtitle: 'ASSASSIN CLASS', description: 'Your equipped armour favours agility, precision and evasive movement.' },
  Healer: { title: 'The Vitalist', subtitle: 'HEALER CLASS', description: 'Your equipped armour strengthens recovery, focus and restorative magic.' },
  Warrior: { title: 'The Vanguard', subtitle: 'WARRIOR CLASS', description: 'Your equipped armour supports strength, frontline pressure and balanced protection.' },
  Mage: { title: 'The Arcanist', subtitle: 'MAGE CLASS', description: 'Your equipped armour favours intelligence, focus and magical resistance.' },
  Unarmoured: { title: 'The Unbound', subtitle: 'UNARMOURED', description: 'Equip armour to awaken a specialised hunter class.' },
}
function deriveArmorClass(items: InventoryItem[]): { role: ArmorClassRole; title: string; subtitle: string; description: string } {
  const scores: Record<ArmorClassRole, number> = { Tank: 0, Assassin: 0, Healer: 0, Warrior: 0, Mage: 0, Unarmoured: 0 }
  const slotWeight: Record<string, number> = { chest: 3, head: 2, legs: 2, hands: 1, offhand: 1 }
  for (const owned of items) {
    if (!owned.equipped || owned.item_catalog?.item_type !== 'armor') continue
    const item = owned.item_catalog
    const weight = slotWeight[item.equip_slot ?? ''] ?? 1
    let role = item.armor_role as ArmorClassRole | null | undefined
    if (!role || !(role in scores) || role === 'Unarmoured') {
      const stats = item.stat_bonus ?? {}
      const candidates: [ArmorClassRole, number][] = [
        ['Tank', Number(stats.vitality ?? 0) * 1.4 + Number(stats.defence ?? 0) * 0.12],
        ['Assassin', Number(stats.agility ?? 0) + Number(stats.dexterity ?? 0) + Number(stats.critical_bonus ?? 0) * 15],
        ['Healer', Number(stats.focus ?? 0) + Number(stats.intelligence ?? 0) * 0.65 + Number(stats.magic_resist ?? 0) * 12],
        ['Warrior', Number(stats.strength ?? 0) + Number(stats.attack_bonus ?? 0) * 0.04],
        ['Mage', Number(stats.intelligence ?? 0) + Number(stats.focus ?? 0) * 0.75 + Number(stats.magic_resist ?? 0) * 10],
      ]
      role = candidates.sort((a, b) => b[1] - a[1])[0]?.[0] ?? 'Warrior'
    }
    scores[role] += weight
  }
  const best = (Object.entries(scores) as [ArmorClassRole, number][]).filter(([role]) => role !== 'Unarmoured').sort((a, b) => b[1] - a[1])[0]
  const role: ArmorClassRole = best && best[1] > 0 ? best[0] : 'Unarmoured'
  return { role, ...ARMOR_CLASS_INFO[role] }
}
function itemImageSrc(item: CatalogItem): string {
  const fallback = `items/item-${String(Math.max(1, Math.min(226, item.id))).padStart(3, '0')}.svg`
  const relative = (item.image_path || fallback).replace(/^\/+/, '')
  return `${import.meta.env.BASE_URL}${relative}`
}

function formatNumber(n: number) { return new Intl.NumberFormat('en-ZA').format(n) }
function weekLabel(date: string) { return new Date(`${date}T00:00:00`).toLocaleDateString('en-ZA', { day: 'numeric', month: 'short' }) }
function errorMessage(error: unknown): string {
  if (error instanceof Error) return error.message
  if (typeof error === 'string') return error
  if (error && typeof error === 'object') {
    const value = error as Record<string, unknown>
    const message = typeof value.message === 'string' ? value.message : ''
    const details = typeof value.details === 'string' ? value.details : ''
    const hint = typeof value.hint === 'string' ? value.hint : ''
    const code = typeof value.code === 'string' ? value.code : ''
    const parts = [message, details ? `Details: ${details}` : '', hint ? `Hint: ${hint}` : '', code ? `Code: ${code}` : ''].filter(Boolean)
    if (parts.length) return parts.join(' · ')
    try { return JSON.stringify(error) } catch { return 'An unknown error occurred.' }
  }
  return error == null ? 'Something went wrong.' : String(error)
}

export default function App() {
  const [page, setPage] = useState<Page>('dashboard')
  const [profile, setProfile] = useState<Profile>(DEMO_PROFILE)
  const [stats, setStats] = useState<Stats>(DEMO_STATS)
  const [quests, setQuests] = useState<Quest[]>(DEMO_QUESTS)
  const [boss, setBoss] = useState<Boss>(DEMO_BOSS)
  const [battle, setBattle] = useState<Battle>({ id: 'demo-battle', boss_id: DEMO_BOSS.id, week_start: new Date().toISOString().slice(0, 10), status: 'active', current_hp: 1080, player_hp: 228, player_stamina: 80, current_intent: 'Crushing Blow', turn_no: 4 })
  const [logs, setLogs] = useState<BattleLog[]>([
    { id: 1, turn_no: 1, actor: 'system', action: 'Encounter started', damage: 0, details: 'The ogre emerges from the flooded shrine.', created_at: new Date().toISOString() },
    { id: 2, turn_no: 2, actor: 'hunter', action: 'attack', damage: 96, details: 'You strike the ogre with a measured attack.', created_at: new Date().toISOString() },
    { id: 3, turn_no: 3, actor: 'boss', action: 'Shadow Cleave', damage: 72, details: 'The ogre sweeps its weapon across the arena.', created_at: new Date().toISOString() },
  ])
  const [catalog, setCatalog] = useState<CatalogItem[]>(DEMO_CATALOG)
  const [inventory, setInventory] = useState<InventoryItem[]>([
    { id: 'demo-inv-1', item_id: 1, quantity: 1, equipped: true, item_catalog: DEMO_CATALOG[0] },
    { id: 'demo-inv-2', item_id: 2, quantity: 1, equipped: true, item_catalog: DEMO_CATALOG[1] },
    { id: 'demo-inv-3', item_id: 4, quantity: 2, equipped: false, item_catalog: DEMO_CATALOG[3] },
    { id: 'demo-inv-4', item_id: 5, quantity: 1, equipped: false, item_catalog: DEMO_CATALOG[4] },
  ])
  const [skills, setSkills] = useState<Skill[]>(DEMO_SKILLS)
  const [unlockedSkills, setUnlockedSkills] = useState<string[]>(['iron_body'])
  const [skillTreeUnlocked, setSkillTreeUnlocked] = useState<string[]>(['iron_body'])
  const [sideQuests, setSideQuests] = useState<SideQuest[]>([
    { side_quest_id: 1, completed_at: null, side_quest_catalog: { id: 1, title: 'Iron Will Trial', description: 'Build a durable training habit.', requirement_text: 'Log 7 completed workout quests.', reward_xp: 180, reward_gold: 120, reward_skill_id: 'iron_will' } },
    { side_quest_id: 2, completed_at: null, side_quest_catalog: { id: 2, title: 'Polyglot Path', description: 'Build a consistent language-learning habit.', requirement_text: 'Complete 30 language-learning quests.', reward_xp: 220, reward_gold: 150, reward_skill_id: 'polyglot' } },
    { side_quest_id: 3, completed_at: null, side_quest_catalog: { id: 3, title: 'Scholar’s Focus', description: 'Put in focused hours to master a topic.', requirement_text: 'Complete 20 study quests.', reward_xp: 220, reward_gold: 150, reward_skill_id: 'battle_meditation' } },
    { side_quest_id: 4, completed_at: null, side_quest_catalog: { id: 4, title: 'The Traveling Minstrel', description: 'Develop musical skill through practice.', requirement_text: 'Complete 20 guitar quests.', reward_xp: 180, reward_gold: 120, reward_skill_id: 'virtuoso' } },
  ])
  const [workouts, setWorkouts] = useState<any[]>([])
  const armorClass = useMemo(() => deriveArmorClass(inventory), [inventory])
  const [session, setSession] = useState<any>(null)
  const [authInitialized, setAuthInitialized] = useState(false)
  const [dataLoaded, setDataLoaded] = useState(false)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [authMode, setAuthMode] = useState<'signin' | 'signup'>('signin')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [hunterName, setHunterName] = useState('')
  const [authBusy, setAuthBusy] = useState(false)
  const [busy, setBusy] = useState(false)
  // Preview mode must be explicitly selected. Never send a production visitor
  // straight into the hard-coded demo hunter when Supabase config is missing.
  const [demoMode, setDemoMode] = useState(false)
  const [notice, setNotice] = useState<Notice | null>(null)
  const [mobileNav, setMobileNav] = useState(false)
  const [selectedSkill, setSelectedSkill] = useState('')
  const [selectedScroll, setSelectedScroll] = useState('')
  const [workoutExercise, setWorkoutExercise] = useState(() => getTodayTrainingPlan().exercises[0]?.name ?? 'Recovery day')
  const [workoutEquipment, setWorkoutEquipment] = useState(() => defaultEquipmentForToday())
  const [workoutSets, setWorkoutSets] = useState(3)
  const [workoutReps, setWorkoutReps] = useState(10)
  const [workoutWeight, setWorkoutWeight] = useState(0)
  const [workoutNotes, setWorkoutNotes] = useState('')

  const client = supabase
  const currentPage = NAV.find((n) => n.id === page)!
  const progress = getRankProgress(profile.rank_points)
  const completedCount = quests.filter((q) => q.completed_at).length
  const totalQuestXp = quests.reduce((sum, q) => sum + q.xp_reward, 0)
  const bossPercent = boss.base_hp ? Math.max(0, Math.round((battle.current_hp / boss.base_hp) * 100)) : 0
  const equippedVitality = inventory.filter((i) => i.equipped).reduce((n, i) => n + Number(i.item_catalog?.stat_bonus?.vitality ?? 0), 0)
  const playerMaxHp = 100 + (stats.vitality + equippedVitality) * 8
  const scrolls = inventory.filter((i) => i.item_catalog?.item_type === 'scroll' && i.quantity > 0)
  const unlockedSkillRows = skills.filter((s) => unlockedSkills.includes(s.id) && s.effect?.kind !== 'passive')

  const notify = useCallback((text: string, kind: Notice['kind'] = 'success') => {
    setNotice({ text, kind })
    window.setTimeout(() => setNotice(null), 4200)
  }, [])

  const loadData = useCallback(async () => {
    if (!client || !session?.user?.id) return
    setBusy(true)
    setLoadError(null)
    try {
      // Do not leave preview catalogue/inventory visible while the account data loads.
      setCatalog([])
      setInventory([])
      setSkills([])
      setUnlockedSkills([])
      setSkillTreeUnlocked([])
      setSideQuests([])
      setWorkouts([])
      setLogs([])
      const [profileRes, statsRes, questRes, battleRes, catalogRes, inventoryRes, skillRes, unlockedRes, sideRes, sideCatalogRes, logsRes, workoutRes] = await Promise.all([
        client.from('profiles').select('*').single(),
        client.from('character_stats').select('*').single(),
        client.rpc('ensure_daily_quests'),
        client.rpc('get_or_create_weekly_boss'),
        client.from('item_catalog').select('*').order('price'),
        client.from('user_inventory').select('id,item_id,quantity,equipped').order('purchased_at', { ascending: false }),
        client.from('skills').select('*').order('required_level'),
        client.from('user_skills').select('skill_id,unlocked_by'),
        client.from('user_side_quests').select('side_quest_id,completed_at'),
        client.from('side_quest_catalog').select('*').order('id'),
        client.from('battle_logs').select('*').order('created_at', { ascending: false }).limit(20),
        client.from('workout_logs').select('*').order('logged_at', { ascending: false }).limit(30),
      ])
      if (profileRes.error) throw profileRes.error
      if (statsRes.error) throw statsRes.error
      if (profileRes.data) setProfile(profileRes.data)
      if (statsRes.data) setStats(statsRes.data)
      if (!questRes.error && questRes.data) setQuests(questRes.data as Quest[])
      if (!battleRes.error && battleRes.data) {
        const b = battleRes.data as { battle: Battle; boss: Boss }
        if (b.battle && b.boss) { setBattle(b.battle); setBoss(b.boss) }
      }
      const catalogItems: CatalogItem[] = !catalogRes.error && catalogRes.data
        ? catalogRes.data as CatalogItem[]
        : []
      if (!catalogRes.error && catalogRes.data) setCatalog(catalogItems)

      // Fetch inventory rows separately from the item catalogue. This avoids
      // PostgREST's inferred one-to-many relationship array conflicting with
      // our app model, where each inventory row has exactly one catalogue item.
      if (!inventoryRes.error && inventoryRes.data) {
        const catalogById = new Map<number, CatalogItem>(catalogItems.map((item): [number, CatalogItem] => [item.id, item]))
        const inventoryRows: InventoryItem[] = inventoryRes.data.flatMap((row): InventoryItem[] => {
          const item = catalogById.get(Number(row.item_id))
          if (!item) return []
          return [{
            id: String(row.id),
            item_id: Number(row.item_id),
            quantity: Number(row.quantity),
            equipped: Boolean(row.equipped),
            item_catalog: item,
          }]
        })
        setInventory(inventoryRows)
      }
      if (!skillRes.error && skillRes.data) setSkills(skillRes.data as Skill[])
      if (!unlockedRes.error && unlockedRes.data) {
        setUnlockedSkills(unlockedRes.data.map((x: any) => x.skill_id))
        setSkillTreeUnlocked(unlockedRes.data.filter((x: any) => x.unlocked_by === 'skill_tree').map((x: any) => x.skill_id))
      }
      // Load side-quest progress and catalogue data independently, then join
      // them by ID into the single-object shape used by the UI.
      if (!sideRes.error && sideRes.data && !sideCatalogRes.error && sideCatalogRes.data) {
        const sideCatalogById = new Map<number, SideQuest['side_quest_catalog']>()
        for (const row of sideCatalogRes.data) {
          sideCatalogById.set(Number(row.id), {
            id: Number(row.id),
            title: String(row.title),
            description: String(row.description),
            requirement_text: String(row.requirement_text),
            reward_xp: Number(row.reward_xp),
            reward_gold: Number(row.reward_gold),
            reward_skill_id: row.reward_skill_id == null ? null : String(row.reward_skill_id),
          })
        }
        const sideQuestRows: SideQuest[] = sideRes.data.flatMap((row): SideQuest[] => {
          const sideQuest = sideCatalogById.get(Number(row.side_quest_id))
          if (!sideQuest) return []
          return [{
            side_quest_id: Number(row.side_quest_id),
            completed_at: row.completed_at == null ? null : String(row.completed_at),
            side_quest_catalog: sideQuest,
          }]
        })
        setSideQuests(sideQuestRows)
      }
      if (!logsRes.error && logsRes.data) setLogs(logsRes.data as BattleLog[])
      if (!workoutRes.error && workoutRes.data) setWorkouts(workoutRes.data)
    } catch (error) {
      const message = errorMessage(error)
      setLoadError(message)
      notify(`Could not load your hunter data: ${message}`, 'error')
    } finally { setBusy(false) }
  }, [client, session?.user?.id, notify])

  useEffect(() => {
    if (!client) {
      setAuthInitialized(true)
      return
    }

    let mounted = true
    client.auth.getSession()
      .then(({ data, error }) => {
        if (!mounted) return
        if (error) setLoadError(error.message)
        setSession(data.session)
        setAuthInitialized(true)
      })
      .catch((error) => {
        if (!mounted) return
        setLoadError(errorMessage(error))
        setAuthInitialized(true)
      })

    const { data: listener } = client.auth.onAuthStateChange((_event, newSession) => {
      if (!mounted) return
      setSession(newSession)
      setAuthInitialized(true)
    })

    return () => {
      mounted = false
      listener.subscription.unsubscribe()
    }
  }, [client])

  useEffect(() => {
    if (!session?.user?.id || demoMode) {
      setDataLoaded(false)
      return
    }
    let active = true
    setDataLoaded(false)
    loadData().finally(() => {
      if (active) setDataLoaded(true)
    })
    return () => { active = false }
  }, [session?.user?.id, demoMode, loadData])

  async function submitAuth(event: FormEvent) {
    event.preventDefault()
    if (!client) return
    setAuthBusy(true)
    try {
      if (authMode === 'signup') {
        // Explicitly send email-confirmation links back to the app's base path.
        // On GitHub Pages this resolves to /hunter-system/ instead of the domain root.
        const emailRedirectTo = new URL(import.meta.env.BASE_URL || '/', window.location.origin).toString()
        const { error } = await client.auth.signUp({
          email,
          password,
          options: {
            emailRedirectTo,
            data: { hunter_name: hunterName || 'Awakened Hunter' },
          },
        })
        if (error) throw error
        notify('Account created. Check your email if confirmation is enabled, then sign in.', 'success')
        setAuthMode('signin')
      } else {
        const { error } = await client.auth.signInWithPassword({ email, password })
        if (error) throw error
      }
    } catch (error) { notify(errorMessage(error), 'error') }
    finally { setAuthBusy(false) }
  }

  async function signOut() {
    if (client) await client.auth.signOut()
    setSession(null)
    setDemoMode(false)
  }

  async function recordQuestProgress(q: Quest, amount: number) {
    if (q.completed_at || q.target_unit !== 'minutes') return
    try {
      if (demoMode || !client) {
        setQuests((old) => old.map((item) => item.id === q.id ? { ...item, logged_value: Math.min(item.target_value, item.logged_value + amount) } : item))
      } else {
        const { error } = await client.rpc('record_daily_quest_progress', { p_quest_id: q.id, p_amount: amount })
        if (error) throw error
        await loadData()
      }
      notify(`Logged ${amount} minutes for ${q.title}.`)
    } catch (error) { notify(errorMessage(error), 'error') }
  }

  async function completeQuest(q: Quest) {
    if (q.completed_at) return
    try {
      if (q.category === 'Training' && !getTodayTrainingPlan().restDay && !workouts.some((workout) => isTodayInSouthAfrica(workout.logged_at))) {
        throw new Error('Log at least one exercise from today’s workout in Training Journal before claiming this quest. Record the session, then return here to complete it.')
      }
      if (demoMode || !client) {
        setQuests((old) => old.map((item) => item.id === q.id ? { ...item, completed_at: new Date().toISOString(), logged_value: item.target_value } : item))
        setProfile((old) => ({ ...old, xp: old.xp + q.xp_reward, gold: old.gold + q.gold_reward, rank_points: old.rank_points + q.xp_reward }))
        notify(`Quest complete: +${q.xp_reward} XP and +${q.gold_reward} gold.`)
      } else {
        const functionName = q.category === 'Training' ? 'complete_training_daily_quest' : 'complete_daily_quest'
        const { data, error } = await client.rpc(functionName, { p_quest_id: q.id })
        if (error) throw error
        notify(`Quest complete: +${data.xp_awarded} XP and +${data.gold_awarded} gold.`)
        await loadData()
      }
    } catch (error) { notify(errorMessage(error), 'error') }
  }

  async function performAction(action: string) {
    if (battle.status !== 'active') { notify('This weekly encounter has ended. Your next encounter begins next week.', 'info'); return }
    try {
      if (demoMode || !client) {
        const base = action === 'heavy_attack' ? 210 : action === 'special_skill' ? 170 : action === 'scroll' ? 180 : action === 'parry' ? 115 : action === 'defend' ? 0 : 100
        const parry = action === 'parry' && ['Crushing Blow', 'Shadow Cleave'].includes(battle.current_intent) && Math.random() > 0.25
        const damage = action === 'defend' ? 0 : base + Math.floor(stats.strength * 1.3)
        const received = battle.current_intent === 'Soul Flame' ? 52 : action === 'defend' ? 15 : parry ? 0 : 65
        const nextHp = Math.max(0, battle.current_hp - damage)
        const nextPlayerHp = Math.max(0, battle.player_hp - received)
        const victory = nextHp <= 0
        const defeat = nextPlayerHp <= 0 && !victory
        setBattle((old) => ({ ...old, current_hp: nextHp, player_hp: nextPlayerHp, player_stamina: Math.min(100, old.player_stamina + (action === 'heavy_attack' ? -25 : 10)), turn_no: old.turn_no + 1, current_intent: ['Crushing Blow', 'Shadow Cleave', 'Soul Flame', 'Ancient Awakening'][Math.floor(Math.random() * 4)], status: victory ? 'victory' : defeat ? 'defeat' : 'active' }))
        setLogs((old) => [{ id: Date.now(), turn_no: battle.turn_no, actor: 'hunter', action, damage, details: `${action.replace('_', ' ')} ${parry ? '— successful counter!' : '— your move resolves.'}`, created_at: new Date().toISOString() }, ...old].slice(0, 20))
        if (action === 'scroll' && selectedScroll) setInventory((old) => old.map((i) => i.id === selectedScroll ? { ...i, quantity: Math.max(0, i.quantity - 1) } : i))
        if (victory) { setProfile((old) => ({ ...old, xp: old.xp + 375, gold: old.gold + 235, rank_points: old.rank_points + 340 })); notify('Boss defeated! +375 XP · +235 gold · +340 rank points.') }
        else if (defeat) notify('Your hunter has fallen. The weekly encounter is lost.', 'error')
        else notify(`You dealt ${damage} damage and received ${received}.`, 'info')
      } else {
        const { data, error } = await client.rpc('perform_boss_action', { p_action: action, p_skill_id: action === 'special_skill' ? selectedSkill : null, p_inventory_id: action === 'scroll' ? selectedScroll : null })
        if (error) throw error
        if (data.victory) notify(`Boss defeated! +${data.reward_xp} XP · +${data.reward_gold} gold.`)
        else if (data.defeat) notify('Your hunter has fallen. The weekly encounter is lost.', 'error')
        else notify(`Turn resolved. You dealt ${data.damage_dealt} damage and received ${data.damage_received}.`, 'info')
        await loadData()
      }
    } catch (error) { notify(errorMessage(error), 'error') }
  }

  async function buyItem(item: CatalogItem) {
    try {
      if (demoMode || !client) {
        if (profile.gold < item.price) throw new Error('Not enough gold.')
        setProfile((old) => ({ ...old, gold: old.gold - item.price }))
        const newInv: InventoryItem = { id: `demo-${Date.now()}`, item_id: item.id, quantity: 1, equipped: false, item_catalog: item }
        setInventory((old) => [newInv, ...old])
      } else {
        const { error } = await client.rpc('buy_shop_item', { p_item_id: item.id })
        if (error) throw error
        await loadData()
      }
      notify(`${item.name} added to your inventory.`)
    } catch (error) { notify(errorMessage(error), 'error') }
  }

  async function equipItem(item: InventoryItem, equip: boolean) {
    try {
      if (demoMode || !client) {
        const slot = item.item_catalog.equip_slot
        setInventory((old) => old.map((i) => i.id === item.id ? { ...i, equipped: equip } : equip && slot && i.item_catalog.equip_slot === slot ? { ...i, equipped: false } : i))
      } else {
        const { error } = await client.rpc('equip_inventory_item', { p_inventory_id: item.id, p_equip: equip })
        if (error) throw error
        await loadData()
      }
      notify(equip ? `${item.item_catalog.name} equipped.` : `${item.item_catalog.name} unequipped.`)
    } catch (error) { notify(errorMessage(error), 'error') }
  }

  async function unlockSkill(skill: Skill) {
    try {
      if (demoMode || !client) {
        if (unlockedSkills.includes(skill.id)) return
        if (profile.level < skill.required_level) throw new Error(`Requires hunter level ${skill.required_level}.`)
        const points = Math.floor(profile.level / 2)
        const spent = skills.filter((s) => skillTreeUnlocked.includes(s.id)).reduce((n, s) => n + s.cost_points, 0)
        if (spent + skill.cost_points > points) throw new Error('Not enough skill points.')
        setUnlockedSkills((old) => [...old, skill.id])
        setSkillTreeUnlocked((old) => [...old, skill.id])
      } else {
        const { error } = await client.rpc('unlock_skill', { p_skill_id: skill.id })
        if (error) throw error
        await loadData()
      }
      notify(`${skill.name} unlocked.`)
    } catch (error) { notify(errorMessage(error), 'error') }
  }

  async function completeSideQuest(sq: SideQuest) {
    try {
      if (demoMode || !client) {
        if (sq.side_quest_id === 5 || sq.side_quest_id === 6) throw new Error('Complete the required boss victories first.');
        if (sq.side_quest_id === 1 && quests.filter((q) => q.category === 'Training' && q.completed_at).length < 1) throw new Error('Complete at least one training quest first.');
        setSideQuests((old) => old.map((s) => s.side_quest_id === sq.side_quest_id ? { ...s, completed_at: new Date().toISOString() } : s))
        setProfile((old) => ({ ...old, xp: old.xp + sq.side_quest_catalog.reward_xp, gold: old.gold + sq.side_quest_catalog.reward_gold, rank_points: old.rank_points + sq.side_quest_catalog.reward_xp }))
        if (sq.side_quest_catalog.reward_skill_id) setUnlockedSkills((old) => old.includes(sq.side_quest_catalog.reward_skill_id!) ? old : [...old, sq.side_quest_catalog.reward_skill_id!])
      } else {
        const { error } = await client.rpc('complete_side_quest', { p_side_quest_id: sq.side_quest_id })
        if (error) throw error
        await loadData()
      }
      notify(`Side quest completed: ${sq.side_quest_catalog.title}.`)
    } catch (error) { notify(errorMessage(error), 'error') }
  }

  async function logWorkout(event: FormEvent) {
    event.preventDefault()
    const entry = { exercise: workoutExercise, equipment: workoutEquipment, sets: workoutSets, reps: workoutReps, weight_kg: workoutWeight, notes: workoutNotes }
    try {
      if (demoMode || !client) setWorkouts((old) => [{ ...entry, id: Date.now(), logged_at: new Date().toISOString() }, ...old])
      else {
        const { error } = await client.from('workout_logs').insert(entry)
        if (error) throw error
        const { data } = await client.from('workout_logs').select('*').order('logged_at', { ascending: false }).limit(30)
        if (data) setWorkouts(data)
      }
      setWorkoutNotes('')
      notify('Training session saved to your journal.')
    } catch (error) { notify(errorMessage(error), 'error') }
  }

  async function createCustomQuest(input: { title: string; category: string; description: string; target_value: number; target_unit: string; xp_reward: number; gold_reward: number }) {
    try {
      if (demoMode || !client) {
        const nextQuest: Quest = {
          id: `custom-${globalThis.crypto?.randomUUID?.() ?? Date.now()}`,
          title: input.title.trim(), category: input.category, description: input.description.trim(),
          target_value: input.target_value, target_unit: input.target_unit,
          logged_value: input.target_unit === 'session' ? 1 : 0,
          xp_reward: input.xp_reward, gold_reward: input.gold_reward, completed_at: null,
        }
        setQuests((old) => [...old, nextQuest])
      } else {
        const { error } = await client.rpc('create_custom_daily_quest', {
          p_title: input.title, p_category: input.category, p_description: input.description,
          p_target_value: input.target_value, p_target_unit: input.target_unit,
          p_xp_reward: input.xp_reward, p_gold_reward: input.gold_reward,
        })
        if (error) throw error
        await loadData()
      }
      notify(`Custom quest added: ${input.title}.`)
    } catch (error) {
      const message = errorMessage(error)
      notify(`Could not add quest: ${message}`, 'error')
      throw error
    }
  }

  async function resetProgress() {
    try {
      if (demoMode || !client) {
        setProfile({ ...DEMO_PROFILE, hunter_name: profile.hunter_name })
        setStats(DEMO_STATS)
        setQuests(DEMO_QUESTS)
        setBoss(DEMO_BOSS)
        setBattle({ id: 'demo-battle', boss_id: DEMO_BOSS.id, week_start: new Date().toISOString().slice(0, 10), status: 'active', current_hp: DEMO_BOSS.base_hp, player_hp: 220, player_stamina: 100, current_intent: 'Crushing Blow', turn_no: 1 })
        setLogs([])
        setInventory([])
        setUnlockedSkills([])
        setSkillTreeUnlocked([])
        setSideQuests((old) => old.map((item) => ({ ...item, completed_at: null })))
        setWorkouts([])
        notify('Preview hunter progress reset.')
      } else {
        const { error } = await client.rpc('reset_hunter_progress')
        if (error) throw error
        await loadData()
        notify('Hunter progression reset. Your account and hunter name were retained.')
      }
    } catch (error) {
      const message = errorMessage(error)
      notify(`Could not reset progress: ${message}`, 'error')
      throw error
    }
  }

  function setLocalPage(next: Page) { setPage(next); setMobileNav(false) }

  // Production visitors must authenticate. Demo data is available only when
  // someone deliberately chooses preview mode from one of these entry screens.
  if (!demoMode && !isSupabaseConfigured) {
    return <SetupRequiredScreen onDemo={() => setDemoMode(true)} />
  }

  if (!demoMode && isSupabaseConfigured && !authInitialized) {
    return <LoadingScreen message="Checking your hunter credentials…" />
  }

  if (!demoMode && isSupabaseConfigured && !session) {
    return <AuthScreen authMode={authMode} setAuthMode={setAuthMode} email={email} setEmail={setEmail} password={password} setPassword={setPassword} hunterName={hunterName} setHunterName={setHunterName} busy={authBusy} onSubmit={submitAuth} onDemo={() => { setDemoMode(true); notify('Demo mode enabled.') }} notice={notice} />
  }

  if (!demoMode && session && !dataLoaded) {
    return <LoadingScreen message="Loading your hunter profile and saved progress…" />
  }

  if (!demoMode && session && loadError) {
    return <DataLoadErrorScreen message={loadError} onRetry={() => loadData()} onSignOut={signOut} />
  }

  return (
    <div className="app-shell">
      <aside className={`sidebar ${mobileNav ? 'sidebar-open' : ''}`}>
        <div className="brand"><div className="brand-mark"><Swords size={20} /></div><div><strong>HUNTER<span> SYSTEM</span></strong><small>REAL LIFE · RPG PROGRESSION</small></div><button className="icon-button mobile-close" onClick={() => setMobileNav(false)} aria-label="Close menu"><X size={18}/></button></div>
        <div className="hunter-mini"><div className="avatar-orb"><UserRound size={21}/></div><div className="hunter-mini-text"><b>{profile.hunter_name}</b><span>Level {profile.level} Hunter</span><small className="hunter-class-mini">{armorClass.role.toUpperCase()} CLASS</small></div><span className="rank-mini" style={{ color: rankColor(profile.rank_code), borderColor: `${rankColor(profile.rank_code)}55` }}>{profile.rank_code}</span></div>
        <div className="nav-label">HUNTER MENU</div>
        <nav className="nav-list">
          {NAV.map(({ id, label, icon: Icon }) => <button key={id} className={`nav-item ${page === id ? 'active' : ''}`} onClick={() => setLocalPage(id)}><Icon size={18}/><span>{label}</span>{id === 'battle' && battle.status === 'active' && <i className="nav-dot"/>}</button>)}
        </nav>
        <div className="sidebar-bottom">
          <div className="weekly-mini"><div className="weekly-mini-head"><span>WEEKLY PROGRESS</span><Flame size={14}/></div><b>{completedCount}/{quests.length} quests</b><div className="meter"><i style={{ width: `${quests.length ? completedCount / quests.length * 100 : 0}%` }}/></div><small>{profile.current_streak} day streak · Best {profile.best_streak}</small></div>
          {session && <button className="nav-item signout" onClick={signOut}><LogOut size={17}/><span>Sign out</span></button>}
        </div>
      </aside>
      {mobileNav && <button className="mobile-scrim" onClick={() => setMobileNav(false)} aria-label="Close navigation"/>}
      <main className="main-area">
        <header className="topbar">
          <button className="icon-button menu-toggle" onClick={() => setMobileNav(true)} aria-label="Open menu"><Menu size={20}/></button>
          <div className="crumb"><span>HUNTER TERMINAL</span><ChevronRight size={14}/><b>{currentPage.label.toUpperCase()}</b></div>
          <div className="topbar-right"><div className="top-stat"><Coins size={16}/><b>{formatNumber(profile.gold)}</b><span>GOLD</span></div><div className="top-stat top-xp"><Zap size={16}/><b>{formatNumber(profile.xp)}</b><span>XP</span></div><div className="top-avatar">{profile.hunter_name.slice(0,1).toUpperCase()}</div></div>
        </header>
        <div className="content-wrap">
          {demoMode && <div className="demo-banner"><CircleHelp size={15}/><span><b>Preview mode</b> — changes are temporary. Connect Supabase to save your character across devices.</span><button onClick={() => { if (isSupabaseConfigured) { setDemoMode(false); setSession(null) } else notify('Add your Supabase URL and publishable key to .env.local, then restart the dev server. See DEPLOYMENT.md.', 'info') }}>{isSupabaseConfigured ? 'CONNECT ACCOUNT' : 'SETUP BACKEND'}</button></div>}
          {busy && <div className="loading-line"><span/></div>}
          {page === 'dashboard' && <Dashboard profile={profile} stats={stats} quests={quests} boss={boss} battle={battle} completedCount={completedCount} progress={progress} armorClass={armorClass} go={setLocalPage} />}
          {page === 'quests' && <QuestsPage quests={quests} workouts={workouts} onComplete={completeQuest} onUpdateProgress={recordQuestProgress} />}
          {page === 'battle' && <BattlePage boss={boss} battle={battle} logs={logs} profile={profile} maxHp={playerMaxHp} skills={unlockedSkillRows} scrolls={scrolls} selectedSkill={selectedSkill} setSelectedSkill={setSelectedSkill} selectedScroll={selectedScroll} setSelectedScroll={setSelectedScroll} onAction={performAction} />}
          {page === 'shop' && <ShopPage catalog={catalog} profile={profile} onBuy={buyItem} />}
          {page === 'inventory' && <InventoryPage inventory={inventory} onEquip={equipItem} armorClass={armorClass} />}
          {page === 'character' && <CharacterPage profile={profile} stats={stats} progress={progress} inventory={inventory} unlockedSkills={unlockedSkills} armorClass={armorClass} />}
          {page === 'skills' && <SkillsPage skills={skills} unlocked={unlockedSkills} treeUnlocked={skillTreeUnlocked} profile={profile} onUnlock={unlockSkill} />}
          {page === 'sidequests' && <SideQuestsPage quests={sideQuests} onComplete={completeSideQuest} />}
          {page === 'journal' && <JournalPage workouts={workouts} exercise={workoutExercise} setExercise={setWorkoutExercise} equipment={workoutEquipment} setEquipment={setWorkoutEquipment} sets={workoutSets} setSets={setWorkoutSets} reps={workoutReps} setReps={setWorkoutReps} weight={workoutWeight} setWeight={setWorkoutWeight} notes={workoutNotes} setNotes={setWorkoutNotes} onSubmit={logWorkout} />}
          {page === 'settings' && <SettingsPage profile={profile} onAddQuest={createCustomQuest} onReset={resetProgress} isDemo={demoMode} />}
          <footer className="page-footer"><span>HUNTER SYSTEM <i>v1.0</i></span><span>Weekly reset · Monday 00:00 SAST</span><span>{isSupabaseConfigured && !demoMode ? 'SUPABASE CONNECTED' : 'LOCAL PREVIEW'}</span></footer>
        </div>
      </main>
      {notice && <div className={`toast toast-${notice.kind}`}><span>{notice.kind === 'error' ? <X size={16}/> : <CheckCircle2 size={16}/>}</span>{notice.text}<button onClick={() => setNotice(null)}><X size={15}/></button></div>}
    </div>
  )
}

function LoadingScreen({ message }: { message: string }) {
  return <div className="auth-shell"><div className="auth-panel" style={{ gridColumn: '1 / -1' }}><div className="auth-panel-inner" style={{ textAlign: 'center' }}><div className="brand auth-brand" style={{ justifyContent: 'center' }}><div className="brand-mark"><Swords size={20}/></div><div><strong>HUNTER<span> SYSTEM</span></strong><small>PERSONAL RPG PLANNER</small></div></div><div className="loading-line"/><h2>Opening the hunter terminal</h2><p className="muted">{message}</p></div></div></div>
}

function SetupRequiredScreen({ onDemo }: { onDemo: () => void }) {
  return <div className="auth-shell"><div className="auth-art"><div className="auth-emblem"><Swords size={46}/></div><div className="auth-kicker">YOUR LIFE IS THE DUNGEON</div><h1>RISE, <em>HUNTER.</em></h1><p>Your site is online, but it has not received the Supabase configuration. Add the two GitHub Actions repository secrets and run a fresh deployment to enable account sign-in and cloud saves.</p><div className="auth-features"><span><Lock size={16}/> ACCOUNT LOGIN</span><span><Activity size={16}/> CLOUD SAVES</span><span><ShieldCheck size={16}/> PRIVATE PROGRESS</span></div></div><div className="auth-panel"><div className="auth-panel-inner"><div className="brand auth-brand"><div className="brand-mark"><Swords size={20}/></div><div><strong>HUNTER<span> SYSTEM</span></strong><small>SUPABASE CONNECTION REQUIRED</small></div></div><span className="section-kicker">BACKEND NOT CONFIGURED</span><h2>Connect your hunter account.</h2><p className="muted">In GitHub → Settings → Secrets and variables → Actions, create these repository secrets exactly as written:</p><div className="auth-notice info"><b>VITE_SUPABASE_URL</b><br/><b>VITE_SUPABASE_PUBLISHABLE_KEY</b><br/><br/>Then run the “Deploy Hunter System to GitHub Pages” workflow again. Do not add your service-role key.</div><button className="text-button auth-demo" onClick={onDemo}>Explore preview mode instead</button><small className="auth-security"><Lock size={12}/> Preview progress is temporary and is not saved.</small></div></div></div>
}

function DataLoadErrorScreen({ message, onRetry, onSignOut }: { message: string; onRetry: () => void; onSignOut: () => void }) {
  return <div className="auth-shell"><div className="auth-panel" style={{ gridColumn: '1 / -1' }}><div className="auth-panel-inner"><div className="brand auth-brand"><div className="brand-mark"><Swords size={20}/></div><div><strong>HUNTER<span> SYSTEM</span></strong><small>PROFILE SYNC</small></div></div><span className="section-kicker">HUNTER DATA UNAVAILABLE</span><h2>We couldn't load your saved character.</h2><p className="muted">Your session is active, but the profile data could not be loaded. We have kept the preview values off-screen so they cannot be mistaken for your saved progress.</p><div className="auth-notice error">{message}</div><button className="primary-button full-button" onClick={onRetry}>RETRY LOADING</button><button className="text-button auth-demo" onClick={onSignOut}>SIGN OUT</button></div></div></div>
}

function AuthScreen(props: any) {
  return <div className="auth-shell"><div className="auth-art"><div className="auth-emblem"><Swords size={46}/></div><div className="auth-kicker">YOUR LIFE IS THE DUNGEON</div><h1>RISE, <em>HUNTER.</em></h1><p>Turn discipline into progression. Train your body, sharpen your mind and defeat the challenges waiting each week.</p><div className="auth-features"><span><Dumbbell size={16}/> DAILY QUESTS</span><span><Swords size={16}/> TURN-BASED BOSSES</span><span><Trophy size={16}/> HUNTER RANKS</span></div><div className="auth-orbit orbit-one"/><div className="auth-orbit orbit-two"/></div><div className="auth-panel"><div className="auth-panel-inner"><div className="brand auth-brand"><div className="brand-mark"><Swords size={20}/></div><div><strong>HUNTER<span> SYSTEM</span></strong><small>PERSONAL RPG PLANNER</small></div></div><span className="section-kicker">ACCESS THE SYSTEM</span><h2>{props.authMode === 'signin' ? 'Welcome back, Hunter.' : 'Begin your awakening.'}</h2><p className="muted">{props.authMode === 'signin' ? 'Enter your credentials to continue your progression.' : 'Create your account and begin your hunter journey.'}</p><form className="auth-form" onSubmit={props.onSubmit}>{props.authMode === 'signup' && <label>Hunter name<input value={props.hunterName} onChange={(e) => props.setHunterName(e.target.value)} placeholder="Your hunter name"/></label>}<label>Email address<input type="email" value={props.email} onChange={(e) => props.setEmail(e.target.value)} placeholder="you@example.com" required/></label><label>Password<input type="password" value={props.password} onChange={(e) => props.setPassword(e.target.value)} placeholder="At least 6 characters" minLength={6} required/></label><button className="primary-button full-button" disabled={props.busy}>{props.busy ? 'PLEASE WAIT…' : props.authMode === 'signin' ? 'ENTER THE SYSTEM' : 'CREATE HUNTER ACCOUNT'}<ChevronRight size={17}/></button></form><div className="auth-switch">{props.authMode === 'signin' ? 'New to the system?' : 'Already awakened?'} <button onClick={() => props.setAuthMode(props.authMode === 'signin' ? 'signup' : 'signin')}>{props.authMode === 'signin' ? 'Create account' : 'Sign in'}</button></div><button className="text-button auth-demo" onClick={props.onDemo}>Explore preview mode instead</button>{props.notice && <div className={`auth-notice ${props.notice.kind}`}>{props.notice.text}</div>}<small className="auth-security"><Lock size={12}/> Your character data is private to your account.</small></div></div></div>
}

function PageHeading({ eyebrow, title, subtitle, action }: { eyebrow: string; title: string; subtitle: string; action?: ReactNode }) {
  return <div className="page-heading"><div><span className="section-kicker">{eyebrow}</span><h1>{title}</h1><p>{subtitle}</p></div>{action}</div>
}
function Panel({ title, eyebrow, action, children, className = '' }: { title: string; eyebrow?: string; action?: ReactNode; children: ReactNode; className?: string }) {
  return <section className={`panel ${className}`}><div className="panel-heading"><div>{eyebrow && <span className="section-kicker">{eyebrow}</span>}<h3>{title}</h3></div>{action}</div>{children}</section>
}
function Meter({ value, max, color = 'blue' }: { value: number; max: number; color?: string }) { return <div className={`meter meter-${color}`}><i style={{ width: `${Math.max(0, Math.min(100, max > 0 ? value / max * 100 : 0))}%` }}/></div> }
function RankPill({ rank }: { rank: string }) { return <span className="rank-pill" style={{ color: rankColor(rank), borderColor: `${rankColor(rank)}60`, background: `${rankColor(rank)}14` }}>{rank} RANK</span> }

function Dashboard({ profile, stats, quests, boss, battle, completedCount, progress, armorClass, go }: any) {
  const today = new Date().toLocaleDateString('en-ZA', { weekday: 'long', day: 'numeric', month: 'long' })
  const nextQuest = quests.find((q: Quest) => !q.completed_at)
  return <>
    <div className="welcome-line"><div><span className="section-kicker">{today.toUpperCase()} · DAILY BRIEFING</span><h1>Welcome back, <em>{profile.hunter_name}.</em></h1><p>Your next level is earned one decision at a time. Keep moving forward.</p></div><div className="welcome-mark"><Crosshair size={28}/><span>HUNTER<br/>PROTOCOL</span></div></div>
    <ClassRoleBanner armorClass={armorClass} compact />
    <div className="hero-grid">
      <div className="rank-hero"><div className="hero-glow"/><div className="rank-hero-top"><span className="section-kicker">CURRENT HUNTER STATUS</span><RankPill rank={profile.rank_code}/></div><div className="rank-letter" style={{ color: rankColor(profile.rank_code) }}>{profile.rank_code}</div><div className="rank-title">{progress.current.name} Hunter</div><div className="rank-xp"><span>RANK EXPERIENCE</span><b>{formatNumber(profile.rank_points)} <small>RP</small></b></div><Meter value={profile.rank_points - progress.current.threshold} max={progress.next.threshold - progress.current.threshold} color="gold"/><div className="rank-next"><span>{progress.percent}% TO NEXT RANK</span><span>{progress.next.code === profile.rank_code ? 'MAX RANK' : `${formatNumber(Math.max(0, progress.next.threshold - profile.rank_points))} RP REMAINING`}</span></div><div className="rank-hero-bottom"><div><small>HUNTER LEVEL</small><b>{profile.level}</b></div><div><small>WEEKLY STREAK</small><b><Flame size={17}/>{profile.current_streak} days</b></div><div><small>BEST STREAK</small><b>{profile.best_streak} days</b></div></div></div>
      <div className="hero-stats"><div className="stat-tile"><div className="stat-icon gold"><Coins size={19}/></div><span>AVAILABLE GOLD</span><b>{formatNumber(profile.gold)}</b><small>Spend in the hunter shop</small></div><div className="stat-tile"><div className="stat-icon violet"><Zap size={19}/></div><span>TOTAL EXPERIENCE</span><b>{formatNumber(profile.xp)}</b><small>Level progression</small></div><div className="stat-tile"><div className="stat-icon green"><CheckCircle2 size={19}/></div><span>TODAY'S QUESTS</span><b>{completedCount}<small> / {quests.length}</small></b><small>{quests.length - completedCount} remaining today</small></div><div className="stat-tile"><div className="stat-icon red"><Swords size={19}/></div><span>WEEKLY ENCOUNTER</span><b>{battle.status === 'active' ? 'ACTIVE' : battle.status.toUpperCase()}</b><small>{battle.status === 'active' ? `${Math.max(0, Math.round(battle.current_hp / boss.base_hp * 100))}% boss HP remains` : 'Weekly encounter resolved'}</small></div></div>
    </div>
    <div className="dashboard-grid">
      <Panel title="Today's objectives" eyebrow="DAILY QUEST LOG" action={<button className="subtle-button" onClick={() => go('quests')}>VIEW ALL <ChevronRight size={14}/></button>}>
        <div className="quest-preview-list">{quests.slice(0, 4).map((q: Quest) => <div className={`quest-preview ${q.completed_at ? 'done' : ''}`} key={q.id}><div className="quest-check">{q.completed_at ? <Check size={16}/> : <span/>}</div><div className="quest-preview-copy"><b>{q.title}</b><small>{q.category} · {q.target_value} {q.target_unit}</small></div><div className="quest-reward"><b>+{q.xp_reward}</b><small>XP</small></div></div>)}</div>
        <button className="wide-outline" onClick={() => go('quests')}>{nextQuest ? 'CONTINUE DAILY QUESTS' : 'ALL DAILY QUESTS COMPLETE'} <ArrowUpRight size={15}/></button>
      </Panel>
      <Panel title="Weekly boss encounter" eyebrow="ACTIVE THREAT" action={<button className="subtle-button" onClick={() => go('battle')}>ENTER BATTLE <ChevronRight size={14}/></button>}>
        <div className="boss-card-small"><div className="boss-emblem"><Swords size={32}/><span>{boss.rank_code}</span></div><div className="boss-small-copy"><span className="section-kicker">{boss.archetype.toUpperCase()}</span><h4>{boss.name}</h4><p>{boss.epithet}</p><RankPill rank={boss.rank_code}/></div></div><div className="boss-mini-health"><div><span>REMAINING BOSS HP</span><b>{formatNumber(battle.current_hp)} / {formatNumber(boss.base_hp)}</b></div><Meter value={battle.current_hp} max={boss.base_hp} color="red"/></div><div className="boss-footer-note"><span><Flame size={14}/> Turn {battle.turn_no}</span><span>Deadline: Sunday · 23:59 SAST</span></div>
      </Panel>
      <Panel title="Attribute overview" eyebrow="CHARACTER DEVELOPMENT" action={<button className="subtle-button" onClick={() => go('character')}>CHARACTER <ChevronRight size={14}/></button>} className="attribute-panel">
        <div className="attribute-mini-grid">{Object.entries(stats).filter(([k]) => !['free_points'].includes(k)).map(([key, val]) => <div className="attribute-mini" key={key}><span>{key}</span><b>{val as number}</b><Meter value={val as number} max={50}/></div>)}</div>
      </Panel>
      <Panel title="Next action" eyebrow="SYSTEM RECOMMENDATION" className="next-action-panel"><div className="next-action"><div className="next-action-icon"><Target size={23}/></div><div><b>{nextQuest ? nextQuest.title : 'Daily objectives complete'}</b><p>{nextQuest ? nextQuest.description : 'You have completed today’s planned quests. Protect your recovery and prepare for the weekly boss.'}</p></div></div><div className="action-rewards"><span><Zap size={14}/> {nextQuest?.xp_reward ?? 0} XP</span><span><Coins size={14}/> {nextQuest?.gold_reward ?? 0} GOLD</span></div><button className="primary-button full-button" onClick={() => go(nextQuest ? 'quests' : 'battle')}>{nextQuest ? 'OPEN QUESTS' : 'PREPARE FOR BATTLE'} <ChevronRight size={16}/></button></Panel>
    </div>
  </>
}

function TrainingPlanDetails({ plan, compact = false }: { plan: TrainingDay; compact?: boolean }) {
  return <div className={`training-detail-panel ${compact ? 'training-detail-compact' : ''}`}>
    <div className="training-detail-heading">
      <div><span className="section-kicker">TODAY'S PRESCRIBED SESSION · {plan.duration.toUpperCase()}</span><h4>{plan.title}</h4><p>{plan.focus}</p></div>
      {plan.restDay && <span className="rest-day-pill">REST DAY</span>}
    </div>
    <p className="training-warmup"><b>Warm-up:</b> {plan.warmup}</p>
    {plan.restDay ? <div className="training-rest-note"><CheckCircle2 size={16}/><span>Recovery is today's assignment. No strength workout is required.</span></div> : <div className="training-exercise-list">
      {plan.exercises.map((exercise, index) => <div className="training-exercise" key={`${plan.day}-${exercise.name}`}>
        <span className="training-exercise-number">{index + 1}</span>
        <div className="training-exercise-main"><b>{exercise.name}</b><small>{exercise.equipment} · {exercise.rest}</small><p>{exercise.cue}</p></div>
        <strong>{exercise.prescription}</strong>
      </div>)}
    </div>}
    <p className="training-cooldown"><b>Finish:</b> {plan.cooldown}</p>
    {!plan.restDay && <p className="training-log-hint">Log your completed exercises in Training Journal. At least one entry from today's session is required before claiming the training quest.</p>}
    <p className="training-safety-note">Training rule: use controlled reps, keep 1–3 good reps in reserve, and stop or substitute any movement that causes pain. No jumping is required.</p>
  </div>
}

function QuestsPage({ quests, workouts, onComplete, onUpdateProgress }: { quests: Quest[]; workouts: any[]; onComplete: (q: Quest) => void; onUpdateProgress: (q: Quest, amount: number) => void }) {
  const categories = ['Training', 'Learning', 'Study', 'Creative', 'Recovery', 'Personal']
  const [amounts, setAmounts] = useState<Record<string, number>>({})
  const todayPlan = getTodayTrainingPlan()
  const hasWorkoutLoggedToday = workouts.some((workout) => workout.logged_at && isTodayInSouthAfrica(workout.logged_at))
  return <><PageHeading eyebrow="DAILY PROGRESSION" title="Daily quests" subtitle="Small actions, repeated consistently, become permanent character progression." action={<div className="heading-counter"><b>{quests.filter((q) => q.completed_at).length}/{quests.length}</b><span>COMPLETED</span></div>}/><div className="quest-page-grid">{categories.map((cat) => { const rows = quests.filter((q) => q.category === cat); if (!rows.length) return null; return <div className="quest-category" key={cat}><div className="category-heading"><span>{cat}</span><small>{rows.filter((q) => q.completed_at).length}/{rows.length} complete</small></div>{rows.map((q) => {
    const isTimed = q.target_unit === 'minutes'
    const isTraining = q.category === 'Training'
    const remaining = Math.max(1, q.target_value - q.logged_value)
    const amount = Math.min(remaining, Math.max(1, amounts[q.id] ?? Math.min(10, remaining)))
    const sessionReady = isTraining && (todayPlan.restDay || hasWorkoutLoggedToday)
    const targetReached = isTimed ? q.logged_value >= q.target_value : isTraining ? sessionReady : q.logged_value >= q.target_value
    const targetLabel = isTraining ? (todayPlan.restDay ? 'PLANNED REST DAY' : hasWorkoutLoggedToday ? 'WORKOUT LOGGED' : 'WORKOUT NOT LOGGED') : isTimed ? 'TIME LOGGED' : 'TARGET'
    const targetValue = isTraining ? (todayPlan.restDay ? 'Recovery session' : hasWorkoutLoggedToday ? 'Session ready to claim' : 'Log session in Training Journal') : isTimed ? `${q.logged_value} / ${q.target_value} ${q.target_unit}` : `${q.target_value} ${q.target_unit}`
    return <div className={`quest-card ${q.completed_at ? 'quest-complete' : ''}`} key={q.id}>
      <div className="quest-card-top"><div className={`quest-type-icon type-${cat.toLowerCase()}`}>{cat === 'Training' ? <Dumbbell size={19}/> : cat === 'Learning' ? <Languages size={19}/> : cat === 'Study' ? <BookOpen size={19}/> : cat === 'Creative' ? <Music2 size={19}/> : cat === 'Personal' ? <Target size={19}/> : <HeartPulse size={19}/>}</div><div className="quest-card-text"><h3>{q.title}</h3><p>{q.description}</p></div><span className={`quest-status ${q.completed_at ? 'status-done' : ''}`}>{q.completed_at ? 'COMPLETE' : targetReached ? 'READY TO CLAIM' : 'ACTIVE'}</span></div>
      {isTraining && <TrainingPlanDetails plan={todayPlan} compact/>}
      <div className="quest-card-bottom"><div className="quest-target"><span>{targetLabel}</span><b>{targetValue}</b></div><div className="quest-prizes"><span><Zap size={13}/> +{q.xp_reward} XP</span><span><Coins size={13}/> +{q.gold_reward} G</span></div>
        {isTimed && <div className="quest-time-progress"><div className="meter"><i style={{ width: `${Math.min(100, q.logged_value / q.target_value * 100)}%` }}/></div>{!q.completed_at && <div className="quest-time-entry"><label>ADD MINUTES<input type="number" min="1" max={remaining} value={amount} onChange={(e) => setAmounts((old) => ({ ...old, [q.id]: Math.max(1, Number(e.target.value) || 1) }))}/></label><button className="log-time-button" disabled={targetReached} onClick={() => onUpdateProgress(q, amount)}>LOG TIME</button></div>}</div>}
        <button disabled={Boolean(q.completed_at) || (!targetReached && (isTimed || isTraining))} className={q.completed_at ? 'completed-button' : 'complete-button'} onClick={() => onComplete(q)}>{q.completed_at ? <><Check size={15}/> CLAIMED</> : isTraining && !targetReached ? <>LOG WORKOUT FIRST <ChevronRight size={15}/></> : <>COMPLETE QUEST <ChevronRight size={15}/></>}</button>
      </div>
    </div>
  })}</div>})}</div><div className="info-strip"><CircleHelp size={17}/><p>Log minutes for language, study, guitar and recovery targets before claiming those quests. For training, follow today's prescribed session and save your workout in <b>Training Journal</b> before claiming the reward. Sunday is a planned full recovery day.</p></div></>
}

function BattlePage({ boss, battle, logs, profile, maxHp, skills, scrolls, selectedSkill, setSelectedSkill, selectedScroll, setSelectedScroll, onAction }: any) {
  const [actionConfirm, setActionConfirm] = useState('')
  const ended = battle.status !== 'active'
  const scrollInventory = scrolls.find((s: InventoryItem) => s.id === selectedScroll)
  const actions = [
    { id: 'attack', label: 'Attack', description: 'Reliable standard damage', icon: Swords, tone: 'attack', cost: 'NO COST' },
    { id: 'defend', label: 'Defend', description: 'Reduce most incoming damage', icon: Shield, tone: 'defend', cost: 'GUARD' },
    { id: 'parry', label: 'Parry', description: 'Counter physical attacks', icon: ShieldCheck, tone: 'parry', cost: 'TIMING' },
    { id: 'heavy_attack', label: 'Heavy Attack', description: 'High damage · 25 stamina', icon: Zap, tone: 'heavy', cost: '25 STAMINA' },
    { id: 'special_skill', label: 'Special Skill', description: 'Unlocked ability · costs stamina', icon: Sparkles, tone: 'skill', cost: '15 STAMINA' },
    { id: 'scroll', label: 'Scrolls', description: 'Consume a purchased spell scroll', icon: ScrollText, tone: 'scroll', cost: 'CONSUMABLE' },
  ]
  function act(id: string) { if ((id === 'special_skill' && !selectedSkill) || (id === 'scroll' && !selectedScroll)) { setActionConfirm(id); return } onAction(id) }
  return <><PageHeading eyebrow="WEEKLY DUNGEON · TURN-BASED ENCOUNTER" title="Boss battle" subtitle="Read the enemy's intent, choose your action and survive the encounter." action={<RankPill rank={boss.rank_code}/>}/><div className="battle-arena"><div className="battle-arena-bg"/><div className="battle-topline"><span><span className="live-dot"/> {ended ? `ENCOUNTER ${battle.status.toUpperCase()}` : 'LIVE ENCOUNTER'}</span><span>WEEK OF {weekLabel(battle.week_start)} · TURN {battle.turn_no}</span></div><div className="battle-monster"><div className="monster-rune"><Swords size={52}/><span className="rune-rank">{boss.rank_code}</span></div><div className="monster-info"><span className="section-kicker">{boss.archetype.toUpperCase()} · {boss.epithet.toUpperCase()}</span><h2>{boss.name}</h2><p>{boss.lore}</p><div className="monster-hp"><div><span>ENEMY VITALITY</span><b>{formatNumber(battle.current_hp)} <small>/ {formatNumber(boss.base_hp)}</small></b></div><Meter value={battle.current_hp} max={boss.base_hp} color="red"/></div></div></div><div className="intent-banner"><div className="intent-icon"><Activity size={19}/></div><div><span>ENEMY INTENT · NEXT ATTACK</span><b>{ended ? 'Encounter resolved' : battle.current_intent}</b><small>{battle.current_intent === 'Soul Flame' ? 'A magical attack is gathering. Physical parries will not help.' : battle.current_intent === 'Ancient Awakening' ? 'The boss is gathering ancient power.' : 'A physical strike is being prepared. Consider a parry or defence.'}</small></div><div className="intent-turn">{ended ? '—' : 'INCOMING'}</div></div><div className="hunter-combat-stats"><div className="combat-stat"><div className="combat-stat-label"><span><Heart size={14}/> HUNTER HP</span><b>{battle.player_hp} / {maxHp}</b></div><Meter value={battle.player_hp} max={maxHp} color="green"/></div><div className="combat-stat"><div className="combat-stat-label"><span><Zap size={14}/> STAMINA</span><b>{battle.player_stamina} / 100</b></div><Meter value={battle.player_stamina} max={100} color="gold"/></div></div></div>
    <div className="battle-lower-grid"><Panel title="Choose your action" eyebrow="HUNTER TURN · ONE ACTION PER TURN" className="combat-actions-panel"><div className="combat-action-grid">{actions.map(({ id, label, description, icon: Icon, tone, cost }) => <button key={id} className={`combat-action action-${tone}`} disabled={ended || (id === 'heavy_attack' && battle.player_stamina < 25) || (id === 'special_skill' && (!skills.length || battle.player_stamina < 15)) || (id === 'scroll' && !scrolls.length)} onClick={() => act(id)}><span className="combat-action-icon"><Icon size={21}/></span><b>{label}</b><small>{description}</small><em>{cost}</em></button>)}</div>{actionConfirm === 'special_skill' && <div className="selection-row"><label>Choose special skill<select value={selectedSkill} onChange={(e) => setSelectedSkill(e.target.value)}><option value="">Select a skill…</option>{skills.map((s: Skill) => <option value={s.id} key={s.id}>{s.name}</option>)}</select></label><button className="primary-button" disabled={!selectedSkill} onClick={() => { onAction('special_skill'); setActionConfirm('') }}>USE SKILL</button></div>}{actionConfirm === 'scroll' && <div className="selection-row"><label>Choose a scroll<select value={selectedScroll} onChange={(e) => setSelectedScroll(e.target.value)}><option value="">Select a scroll…</option>{scrolls.map((s: InventoryItem) => <option value={s.id} key={s.id}>{s.item_catalog.name} × {s.quantity}</option>)}</select></label><button className="primary-button" disabled={!selectedScroll} onClick={() => { onAction('scroll'); setActionConfirm('') }}>CAST SCROLL</button></div>}{!ended && <p className="combat-hint"><CircleHelp size={14}/> Parry is strongest against physical intent. Defend is safer against unfamiliar or magical attacks.</p>}{ended && <div className={`battle-ended ${battle.status}`}><Trophy size={20}/><div><b>{battle.status === 'victory' ? 'Victory is yours.' : 'The encounter has ended.'}</b><span>{battle.status === 'victory' ? 'Your rewards have been added to your hunter profile.' : 'The next weekly encounter will be assigned after the weekly reset.'}</span></div></div>}</Panel><Panel title="Combat log" eyebrow="RECENT EVENTS"><div className="combat-log">{logs.slice(0, 8).map((log: BattleLog, i: number) => <div className={`combat-log-row log-${log.actor}`} key={`${log.id}-${i}`}><span className="log-turn">{String(log.turn_no).padStart(2, '0')}</span><div><b>{log.actor === 'hunter' ? 'HUNTER' : log.actor === 'boss' ? 'BOSS' : 'SYSTEM'} · {log.action.replaceAll('_', ' ').toUpperCase()}</b><p>{log.details}</p></div>{log.damage > 0 && <strong>-{log.damage}</strong>}</div>)}</div></Panel></div><div className="info-strip"><ShieldCheck size={17}/><p>Combat is turn-based. Your choice resolves first, then the boss executes its telegraphed attack if it survives. Heavy Attack costs stamina; special skills must be unlocked; scrolls are consumed when used.</p></div></>
}

function ShopPage({ catalog, profile, onBuy }: any) {
  const [filter, setFilter] = useState('all')
  const [search, setSearch] = useState('')
  const [rarity, setRarity] = useState('all')
  const filtered = catalog.filter((item: CatalogItem) => {
    const matchesType = filter === 'all' || item.item_type === filter
    const matchesRarity = rarity === 'all' || item.rarity === rarity
    const term = search.trim().toLowerCase()
    const matchesSearch = !term || [item.name, item.description, item.trait_name, item.armor_role].filter(Boolean).some((v) => String(v).toLowerCase().includes(term))
    return matchesType && matchesRarity && matchesSearch
  })
  const specialWeapons = catalog.filter((item: CatalogItem) => item.item_type === 'weapon' && item.trait_name).length
  return <>
    <PageHeading eyebrow="HUNTER MARKETPLACE" title="Hunter shop" subtitle="226+ enchanted weapons, armour pieces, relics and consumable spells. Each catalogue entry has its own item artwork." action={<div className="gold-wallet"><Coins size={17}/><b>{formatNumber(profile.gold)}</b><span>AVAILABLE GOLD</span></div>}/>
    <div className="shop-summary-strip"><span><Package size={15}/> <b>{catalog.length}</b> ITEMS IN CATALOGUE</span><span><Swords size={15}/> <b>{specialWeapons}</b> WEAPON TRAITS</span><span><Sparkles size={15}/> SIX RARITY TIERS</span></div>
    <div className="shop-tools"><div className="shop-search"><Search size={16}/><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search items, traits or armour classes" aria-label="Search shop items"/></div><select value={rarity} onChange={(e) => setRarity(e.target.value)} aria-label="Filter by rarity"><option value="all">All rarities</option>{['Common','Uncommon','Rare','Epic','Legendary','Mythic'].map((r) => <option key={r}>{r}</option>)}</select></div>
    <div className="shop-filters">{[['all','All items'],['weapon','Weapons'],['armor','Armour'],['accessory','Accessories'],['scroll','Spell scrolls']].map(([id,label]) => <button key={id} className={filter === id ? 'filter-active' : ''} onClick={() => setFilter(id)}>{label}</button>)}</div>
    <div className="shop-result-count">SHOWING {filtered.length} OF {catalog.length} ITEMS</div>
    {filtered.length ? <div className="shop-grid">{filtered.map((item: CatalogItem) => <div className="shop-card" key={item.id}>
      <div className={`item-art art-${item.item_type} rarity-${item.rarity.toLowerCase()}`}>
        <img src={itemImageSrc(item)} alt={`${item.name} artwork`} loading="lazy" onError={(e) => { e.currentTarget.src = `${import.meta.env.BASE_URL}items/item-placeholder.svg` }}/>
        <span>{item.rarity}</span>
      </div>
      <div className="shop-item-copy">
        <h3>{item.name}</h3>
        <p className="shop-item-description">{item.description || 'A useful addition to any hunter’s equipment.'}</p>
      </div>
      <div className="shop-card-body">
        <div className="shop-item-type">{item.item_type.toUpperCase()} {item.equip_slot && `· ${item.equip_slot.replace('_',' ')}`}</div>
        {item.trait_name && <div className="item-trait"><div><Sparkles size={13}/><b>{item.trait_name}</b></div><small>{item.trait_description || 'An enchanted weapon trait.'}</small><small className="trait-mechanics">{typeof item.effect?.proc_chance === 'number' && item.effect.proc_chance > 0 ? `${Math.round(item.effect.proc_chance * 100)}% trigger chance` : 'Passive trait'}{item.effect?.trigger_action ? ` · ${String(item.effect.trigger_action).replaceAll('_',' ')}` : ''}{Number(item.effect?.stamina_restore ?? 0) > 0 ? ` · +${item.effect.stamina_restore} stamina` : ''}{Number(item.effect?.parry_bonus ?? 0) > 0 ? ` · +${Math.round(Number(item.effect.parry_bonus) * 100)}% parry` : ''}</small></div>}
        {item.armor_role && <div className="armor-affinity-tag"><Shield size={12}/> {item.armor_role} armour affinity</div>}
        <div className="item-bonuses">{Object.entries(item.stat_bonus ?? {}).map(([k,v]) => <span key={k}>+{String(v)} {k.replace('_',' ')}</span>)}{item.effect?.kind && <span>{String(item.effect.kind)} · {String(item.effect.power ?? '')}</span>}</div>
        <div className="shop-card-bottom"><div className="item-price"><Coins size={15}/><b>{formatNumber(item.price)}</b></div><button className="buy-button" disabled={profile.gold < item.price} onClick={() => onBuy(item)}>BUY <ShoppingBag size={14}/></button></div>
        {item.required_level > profile.level && <div className="level-lock"><Lock size={12}/> Requires level {item.required_level} to equip</div>}
      </div>
    </div>)}</div> : <div className="empty-state shop-empty"><Search size={27}/><b>No matching items.</b><span>Try another search or remove a filter.</span></div>}
  </>
}

function InventoryPage({ inventory, onEquip, armorClass }: any) {
  const equipped = inventory.filter((i: InventoryItem) => i.equipped)
  const owned = inventory.filter((i: InventoryItem) => !i.equipped)
  return <><PageHeading eyebrow="HUNTER LOADOUT" title="Inventory" subtitle="Equip weapons, armour and accessories. Keep spell scrolls ready for the next encounter." action={<div className="heading-counter"><b>{inventory.reduce((n: number, i: InventoryItem) => n + i.quantity, 0)}</b><span>ITEMS OWNED</span></div>}/><ClassRoleBanner armorClass={armorClass} compact/><div className="inventory-overview"><div className="equipment-slots"><div className="slot-header"><span>ACTIVE LOADOUT</span><span>{equipped.length} SLOTS USED</span></div><div className="slot-grid">{['weapon','offhand','head','chest','hands','legs','accessory_1','accessory_2'].map((slot) => { const item = equipped.find((i: InventoryItem) => i.item_catalog?.equip_slot === slot); return <div className={`equipment-slot ${item ? 'slot-filled' : ''}`} key={slot}><div className="slot-art">{item?.item_catalog?.image_path ? <img src={itemImageSrc(item.item_catalog)} alt=""/> : slot === 'weapon' ? <Swords/> : slot === 'offhand' ? <Shield/> : slot.startsWith('accessory') ? <Gem/> : <Package/>}</div><div><small>{slot.replace('_',' ').toUpperCase()}</small><b>{item?.item_catalog?.name ?? 'Empty slot'}</b></div>{item && <button onClick={() => onEquip(item,false)} title="Unequip"><X size={14}/></button>}</div>})}</div></div><div className="inventory-side"><div className="inventory-side-icon"><Backpack size={32}/></div><b>Hunter's pack</b><p>Your equipment directly improves your combat attributes. Scrolls are consumed on use and cannot be equipped.</p><div className="inventory-side-stat"><span>Equipped items</span><b>{equipped.length}</b></div><div className="inventory-side-stat"><span>Unequipped items</span><b>{owned.length}</b></div></div></div><Panel title="Owned items" eyebrow="PACK CONTENTS"><div className="inventory-list">{inventory.length ? inventory.map((item: InventoryItem) => <div className="inventory-row" key={item.id}><div className={`inventory-item-icon rarity-${item.item_catalog.rarity.toLowerCase()}`}>{item.item_catalog.image_path ? <img src={itemImageSrc(item.item_catalog)} alt={`${item.item_catalog.name} artwork`} loading="lazy"/> : item.item_catalog.item_type === 'weapon' ? <Swords/> : item.item_catalog.item_type === 'scroll' ? <ScrollText/> : item.item_catalog.item_type === 'armor' ? <Shield/> : <Gem/>}</div><div className="inventory-copy"><b>{item.item_catalog.name}</b><span>{item.item_catalog.rarity} · {item.item_catalog.item_type} · Qty {item.quantity}</span><small>{item.item_catalog.description}</small>{item.item_catalog.trait_name && <em className="inventory-trait">{item.item_catalog.trait_name}: {item.item_catalog.trait_description}</em>}</div><div className="inventory-item-bonuses">{Object.entries(item.item_catalog.stat_bonus ?? {}).map(([k,v]) => <span key={k}>+{String(v)} {k.replace('_',' ')}</span>)}</div>{item.item_catalog.item_type === 'scroll' ? <span className="consumable-tag">CONSUMABLE</span> : <button className={`equip-button ${item.equipped ? 'is-equipped' : ''}`} onClick={() => onEquip(item,!item.equipped)}>{item.equipped ? 'EQUIPPED' : 'EQUIP'}</button>}</div>) : <div className="empty-state"><Backpack size={32}/><b>Your inventory is empty.</b><span>Visit the Hunter Shop to purchase your first item.</span></div>}</div></Panel></>
}

function CharacterPage({ profile, stats, progress, inventory, unlockedSkills, armorClass }: any) {
  const gearBonus = inventory.filter((i: InventoryItem) => i.equipped).reduce((all: Record<string, number>, item: InventoryItem) => { Object.entries(item.item_catalog?.stat_bonus ?? {}).forEach(([k, v]) => { all[k] = (all[k] ?? 0) + Number(v) }); return all }, {})
  const statInfo = [
    ['strength','Strength','Physical and heavy attack damage',Dumbbell],['vitality','Vitality','Maximum HP and survivability',HeartPulse],['agility','Agility','Parry effectiveness and evasion',Activity],['intelligence','Intelligence','Magical damage and scroll effectiveness',Brain],['focus','Focus','Special skill efficiency',Crosshair],['discipline','Discipline','Consistency and recovery bonuses',ShieldCheck],['dexterity','Dexterity','Critical hits and precision',Target],
  ] as const
  return <><PageHeading eyebrow="HUNTER PROFILE" title="Character" subtitle="Your character is shaped by the skills, habits and consistency you build in the real world."/><ClassRoleBanner armorClass={armorClass}/><div className="character-hero"><div className="character-portrait"><div className="portrait-ring"><UserRound size={54}/></div><span>HUNTER LVL {profile.level}</span></div><div className="character-info"><span className="section-kicker">AWAKENED INDIVIDUAL</span><h2>{profile.hunter_name}</h2><RankPill rank={profile.rank_code}/><p>Rank progression is earned through daily quests, milestones and weekly boss victories.</p><div className="character-xp"><span>EXPERIENCE</span><b>{formatNumber(profile.xp)} XP</b></div><Meter value={profile.xp % 250} max={250} color="violet"/><small>{250 - (profile.xp % 250)} XP until next level</small></div><div className="character-equipment-summary"><span>ACTIVE GEAR</span><b>{inventory.filter((i: InventoryItem) => i.equipped).length} items</b><b>{unlockedSkills.length} skills unlocked</b><small>Equipment bonuses are applied in combat.</small></div></div><div className="character-stat-grid">{statInfo.map(([key,label,description,Icon]) => <div className="character-stat-card" key={key}><div className="character-stat-top"><div className="attribute-icon"><Icon size={18}/></div><span>{label.toUpperCase()}</span><b>{stats[key] + (gearBonus[key] ?? 0)}</b></div><Meter value={stats[key] + (gearBonus[key] ?? 0)} max={60}/><p>{description}</p></div>)}</div><div className="rank-ladder"><div className="panel-heading"><div><span className="section-kicker">LONG-TERM PROGRESSION</span><h3>Hunter rank ladder</h3></div></div><div className="rank-ladder-grid">{RANKS.map((r, i) => <div className={`rank-ladder-item ${profile.rank_points >= r.threshold ? 'rank-reached' : ''}`} key={r.code}><span style={{ color: r.color }}>{r.code}</span><small>{r.name}</small><i>{i === 0 ? 'START' : `${formatNumber(r.threshold)} RP`}</i></div>)}</div></div></>
}

function ClassRoleBanner({ armorClass, compact = false }: { armorClass: ReturnType<typeof deriveArmorClass>; compact?: boolean }) {
  const roleIcon = armorClass.role === 'Tank' ? <ShieldCheck size={19}/> : armorClass.role === 'Assassin' ? <Crosshair size={19}/> : armorClass.role === 'Healer' ? <HeartPulse size={19}/> : armorClass.role === 'Warrior' ? <Swords size={19}/> : armorClass.role === 'Mage' ? <WandSparkles size={19}/> : <UserRound size={19}/>
  return <div className={`class-role-banner class-role-${armorClass.role.toLowerCase()} ${compact ? 'class-role-compact' : ''}`}>
    <div className="class-role-icon">{roleIcon}</div><div className="class-role-copy"><span>{armorClass.subtitle}</span><b>{armorClass.title}</b><small>{armorClass.description}</small></div><div className="class-role-source"><span>ARMOUR-BASED</span><b>{armorClass.role === 'Unarmoured' ? 'NO CLASS' : `${armorClass.role.toUpperCase()} HUNTER`}</b></div>
  </div>
}

function SettingsPage({ profile, onAddQuest, onReset, isDemo }: any) {
  const [title, setTitle] = useState('')
  const [category, setCategory] = useState('Personal')
  const [description, setDescription] = useState('')
  const [targetUnit, setTargetUnit] = useState('minutes')
  const [targetValue, setTargetValue] = useState(20)
  const [xpReward, setXpReward] = useState(25)
  const [goldReward, setGoldReward] = useState(12)
  const [savingQuest, setSavingQuest] = useState(false)
  const [resetPhrase, setResetPhrase] = useState('')
  const [resetting, setResetting] = useState(false)
  const [showReset, setShowReset] = useState(false)

  async function submitQuest(event: FormEvent) {
    event.preventDefault()
    setSavingQuest(true)
    try {
      await onAddQuest({ title, category, description, target_value: targetUnit === 'session' ? 1 : targetValue, target_unit: targetUnit, xp_reward: xpReward, gold_reward: goldReward })
      setTitle(''); setDescription(''); setTargetValue(20)
    } finally { setSavingQuest(false) }
  }
  async function submitReset() {
    if (resetPhrase !== 'RESET MY HUNTER') return
    const confirmed = window.confirm('This permanently deletes your quests, workout history, boss battles, gold, inventory, skills and character progression. Your login and hunter name remain. Continue?')
    if (!confirmed) return
    setResetting(true)
    try { await onReset(); setResetPhrase(''); setShowReset(false) }
    finally { setResetting(false) }
  }

  return <><PageHeading eyebrow="SYSTEM CONFIGURATION" title="Settings" subtitle="Personalise your daily objectives and manage your hunter data."/>
    <div className="settings-grid">
      <Panel title="Create a daily quest" eyebrow="PERSONAL QUEST BUILDER">
        <form className="settings-quest-form" onSubmit={submitQuest}>
          <label>Quest title<input value={title} onChange={(e) => setTitle(e.target.value)} required minLength={3} maxLength={80} placeholder="e.g. Read a technical chapter"/></label>
          <label>Category<select value={category} onChange={(e) => setCategory(e.target.value)}>{['Training','Learning','Study','Creative','Recovery','Personal'].map((value) => <option key={value}>{value}</option>)}</select></label>
          <label>Description<textarea value={description} onChange={(e) => setDescription(e.target.value)} required minLength={5} maxLength={300} rows={3} placeholder="Describe what you need to complete."/></label>
          <div className="settings-form-row"><label>Target type<select value={targetUnit} onChange={(e) => setTargetUnit(e.target.value)}><option value="minutes">Minutes</option><option value="session">One session</option></select></label>{targetUnit === 'minutes' && <label>Target minutes<input type="number" min={1} max={1440} value={targetValue} onChange={(e) => setTargetValue(Number(e.target.value))}/></label>}</div>
          <div className="settings-form-row"><label>XP reward<input type="number" min={0} max={100} value={xpReward} onChange={(e) => setXpReward(Number(e.target.value))}/></label><label>Gold reward<input type="number" min={0} max={50} value={goldReward} onChange={(e) => setGoldReward(Number(e.target.value))}/></label></div>
          <div className="settings-reward-note"><Zap size={14}/> Custom quest rewards are capped at 100 XP and 50 gold to protect progression balance.</div>
          <button className="primary-button full-button" disabled={savingQuest}>{savingQuest ? 'ADDING QUEST…' : 'ADD QUEST TO TODAY'} <Plus size={16}/></button>
        </form>
      </Panel>
      <div className="settings-side-column">
        <Panel title="Hunter account" eyebrow="PROFILE DETAILS">
          <div className="settings-profile-row"><div className="settings-avatar"><UserRound size={23}/></div><div><b>{profile.hunter_name}</b><small>Level {profile.level} · {profile.rank_code} rank</small></div></div>
          <div className="settings-profile-facts"><span>Mode<b>{isDemo ? 'Preview (temporary)' : 'Supabase cloud save'}</b></span><span>Gold<b>{formatNumber(profile.gold)}</b></span><span>Experience<b>{formatNumber(profile.xp)} XP</b></span></div>
        </Panel>
        <Panel title="Reset hunter progress" eyebrow="DANGER ZONE" className="settings-danger-panel">
          <div className="settings-danger-copy"><AlertTriangle size={20}/><p>This removes your daily quest history, workout journal, boss encounters, wallet history, purchased inventory, unlocked skills and progression. Your Supabase login and hunter name are retained.</p></div>
          {!showReset ? <button className="danger-button" onClick={() => setShowReset(true)}><RotateCcw size={15}/> RESET ALL PROGRESS</button> : <div className="reset-confirm-box"><b>Confirm permanent reset</b><p>Type <strong>RESET MY HUNTER</strong> to enable the reset.</p><input value={resetPhrase} onChange={(e) => setResetPhrase(e.target.value)} placeholder="RESET MY HUNTER"/><div className="reset-confirm-actions"><button className="subtle-button" onClick={() => { setShowReset(false); setResetPhrase('') }}>CANCEL</button><button className="danger-button" disabled={resetPhrase !== 'RESET MY HUNTER' || resetting} onClick={submitReset}>{resetting ? 'RESETTING…' : 'CONFIRM RESET'}</button></div></div>}
        </Panel>
      </div>
    </div>
    <div className="info-strip"><ShieldCheck size={16}/><p>Custom quests are added to today's list. They do not automatically repeat tomorrow. Add a new quest again when you want to schedule it for another day. Resetting progress does not delete your Hunter System login.</p></div>
  </>
}

function SkillsPage({ skills, unlocked, treeUnlocked, profile, onUnlock }: any) {
  const branches = ['Warrior','Assassin','Scholar','Survivor','Discipline']
  const points = Math.floor(profile.level / 2)
  const spent = skills.filter((s: Skill) => treeUnlocked.includes(s.id)).reduce((n: number, s: Skill) => n + s.cost_points, 0)
  return <><PageHeading eyebrow="HUNTER DEVELOPMENT" title="Skill tree" subtitle="Unlock combat abilities with skill points earned through hunter levels and milestones." action={<div className="skill-points"><Sparkles size={16}/><b>{Math.max(0, points - spent)}</b><span>AVAILABLE POINTS</span></div>}/><div className="skill-branches">{branches.map((branch) => <div className="skill-branch" key={branch}><div className="branch-title"><div className={`branch-symbol branch-${branch.toLowerCase()}`}>{branch === 'Warrior' ? <Swords/> : branch === 'Assassin' ? <Crosshair/> : branch === 'Scholar' ? <Brain/> : branch === 'Survivor' ? <Shield/> : <Flame/>}</div><div><b>{branch}</b><small>{skills.filter((s: Skill) => s.branch === branch && unlocked.includes(s.id)).length} / {skills.filter((s: Skill) => s.branch === branch).length} unlocked</small></div></div><div className="skill-node-list">{skills.filter((s: Skill) => s.branch === branch).map((skill: Skill) => { const isUnlocked = unlocked.includes(skill.id); const canUnlock = profile.level >= skill.required_level && points - spent >= skill.cost_points; return <div className={`skill-node ${isUnlocked ? 'node-unlocked' : ''}`} key={skill.id}><div className="skill-node-mark">{isUnlocked ? <Check size={18}/> : <Lock size={16}/>}</div><div className="skill-node-copy"><b>{skill.name}</b><p>{skill.description}</p><span>LEVEL {skill.required_level} · {skill.cost_points} SKILL POINTS</span></div>{isUnlocked ? <span className="unlocked-tag">UNLOCKED</span> : <button className="unlock-button" disabled={!canUnlock} onClick={() => onUnlock(skill)}>UNLOCK</button>}</div>})}</div></div>)}</div><div className="info-strip"><Sparkles size={17}/><p>Some special abilities are awarded directly through side quests. Passive rewards and combat skills are both tracked in your hunter profile.</p></div></>
}

function SideQuestsPage({ quests, onComplete }: any) {
  return <><PageHeading eyebrow="OPTIONAL CHALLENGES" title="Side quests" subtitle="Longer milestones award larger rewards and may unlock unique special skills."/><div className="sidequest-grid">{quests.map((sq: SideQuest) => <div className={`sidequest-card ${sq.completed_at ? 'sidequest-done' : ''}`} key={sq.side_quest_id}><div className="sidequest-top"><div className="sidequest-icon"><Trophy size={22}/></div><span className={`quest-status ${sq.completed_at ? 'status-done' : ''}`}>{sq.completed_at ? 'COMPLETED' : 'AVAILABLE'}</span></div><h3>{sq.side_quest_catalog.title}</h3><p>{sq.side_quest_catalog.description}</p><div className="sidequest-requirement"><span>REQUIREMENT</span><b>{sq.side_quest_catalog.requirement_text}</b></div><div className="sidequest-rewards"><span><Zap size={14}/> +{sq.side_quest_catalog.reward_xp} XP</span><span><Coins size={14}/> +{sq.side_quest_catalog.reward_gold} GOLD</span>{sq.side_quest_catalog.reward_skill_id && <span><Sparkles size={14}/> {sq.side_quest_catalog.reward_skill_id.replaceAll('_',' ')}</span>}</div><button className={sq.completed_at ? 'completed-button' : 'complete-button'} disabled={Boolean(sq.completed_at)} onClick={() => onComplete(sq)}>{sq.completed_at ? <><Check size={15}/> REWARD CLAIMED</> : <>CLAIM REWARD <ChevronRight size={15}/></>}</button></div>)}</div><div className="info-strip"><ShieldCheck size={17}/><p>Side quest completion is validated against your logged quest and boss history in Supabase. The preview mode simulates some rewards locally and is not persistent.</p></div></>
}

function JournalPage(props: any) {
  const todayPlan = getTodayTrainingPlan()
  return <><PageHeading eyebrow="PHYSICAL DEVELOPMENT" title="Training journal" subtitle="Follow the exact day-by-day programme, then record your exercises, sets, reps and working weights."/><div className="journal-grid"><Panel title="Log a training exercise" eyebrow="WORKOUT TRACKER" className="journal-form-panel"><form onSubmit={props.onSubmit} className="workout-form"><label>Exercise<input list="today-training-exercises" value={props.exercise} onChange={(e) => props.setExercise(e.target.value)} required placeholder="Choose or enter an exercise"/><datalist id="today-training-exercises">{todayPlan.exercises.map((exercise) => <option key={exercise.name} value={exercise.name}/>)}</datalist></label><p className="journal-form-hint">Today's programme: {todayPlan.title}. Log each exercise separately. For timed work such as walks or planks, put the duration in Reps and specify minutes or seconds in Notes. At least one saved entry unlocks the training quest reward.</p><label>Equipment<select value={props.equipment} onChange={(e) => props.setEquipment(e.target.value)}><option>Barbell</option><option>Dumbbells</option><option>Lat-pulldown station</option><option>Ab roller</option><option>Bench</option><option>Walking</option><option>Bodyweight</option><option>Other</option></select></label><div className="form-three"><label>Sets<input type="number" min="1" max="20" value={props.sets} onChange={(e) => props.setSets(Number(e.target.value))}/></label><label>Reps<input type="number" min="1" max="100" value={props.reps} onChange={(e) => props.setReps(Number(e.target.value))}/></label><label>Weight (kg)<input type="number" min="0" step="0.5" value={props.weight} onChange={(e) => props.setWeight(Number(e.target.value))}/></label></div><label>Notes <textarea value={props.notes} onChange={(e) => props.setNotes(e.target.value)} placeholder="Record the effort, range of motion, or any adjustment." rows={3}/></label><button className="primary-button full-button">SAVE TRAINING LOG <Check size={16}/></button></form></Panel><Panel title="Today's exact programme" eyebrow={`${todayPlan.short} · ${todayPlan.duration}`}><TrainingPlanDetails plan={todayPlan}/></Panel></div><Panel title="Weekly training split" eyebrow="THE SEVEN-DAY PROGRAMME"><div className="weekly-training-list">{TRAINING_PLAN.map((day) => <div className={`weekly-training-day ${day.day === todayPlan.day ? 'weekly-training-today' : ''}`} key={day.day}><div className="weekly-training-day-header"><span>{day.short}</span><div><b>{day.title}</b><small>{day.focus} · {day.duration}</small></div>{day.day === todayPlan.day && <em>TODAY</em>}</div>{day.restDay ? <p className="weekly-training-rest">Full rest. Optional 5–10 minutes gentle mobility only.</p> : <ul>{day.exercises.map((exercise) => <li key={exercise.name}><b>{exercise.name}</b><span>{exercise.prescription}</span></li>)}</ul>}</div>)}</div></Panel><Panel title="Recent sessions" eyebrow="TRAINING HISTORY"><div className="workout-table">{props.workouts.length ? props.workouts.map((w: any) => <div className="workout-row" key={w.id}><div className="workout-row-icon"><Dumbbell size={17}/></div><div className="workout-row-main"><b>{w.exercise}</b><span>{w.equipment} · {new Date(w.logged_at).toLocaleDateString('en-ZA')}</span>{w.notes && <small>{w.notes}</small>}</div><div className="workout-row-data"><b>{w.sets} × {w.reps}</b><span>{w.weight_kg} kg</span></div></div>) : <div className="empty-state"><Activity size={30}/><b>No training logs yet.</b><span>Your completed training sessions will appear here.</span></div>}</div></Panel><div className="info-strip"><HeartPulse size={17}/><p>Use a load that leaves 1–3 good reps in reserve. Add a small amount of weight only after you can complete the top of the rep range with steady form. This plan is low-impact and contains no jumping; substitute any movement that causes pain.</p></div></>
}
