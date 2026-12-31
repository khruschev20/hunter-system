export type RankCode = 'E' | 'D' | 'C' | 'B' | 'A' | 'S' | 'SS' | 'SSS' | 'Mythic' | 'Ascendant'

export type Profile = {
  user_id?: string
  hunter_name: string
  level: number
  xp: number
  gold: number
  rank_points: number
  rank_code: RankCode
  current_streak: number
  best_streak: number
  stat_penalty?: number
  penalty_until?: string | null
}

export type Stats = {
  strength: number
  vitality: number
  agility: number
  intelligence: number
  focus: number
  discipline: number
  dexterity: number
  free_points?: number
}

export type Quest = {
  id: string
  title: string
  category: string
  description: string
  target_value: number
  target_unit: string
  logged_value: number
  xp_reward: number
  gold_reward: number
  completed_at: string | null
}

export type Boss = {
  id: number
  rank_code: RankCode
  rank_order: number
  name: string
  epithet: string
  archetype: string
  lore: string
  base_hp: number
  base_damage: number
  defence: number
}

export type Battle = {
  id: string
  boss_id: number
  week_start: string
  status: 'active' | 'victory' | 'defeat'
  current_hp: number
  player_hp: number
  player_stamina: number
  current_intent: string
  turn_no: number
}

export type CatalogItem = {
  id: number
  name: string
  item_type: 'weapon' | 'armor' | 'accessory' | 'scroll'
  rarity: string
  price: number
  description: string
  equip_slot: string | null
  stat_bonus: Record<string, number>
  effect: Record<string, number | string>
  required_level: number
  image_path?: string | null
  armor_role?: string | null
  trait_name?: string | null
  trait_description?: string | null
}

export type InventoryItem = {
  id: string
  item_id: number
  quantity: number
  equipped: boolean
  item_catalog: CatalogItem
}

export type Skill = {
  id: string
  name: string
  branch: string
  description: string
  cost_points: number
  required_level: number
  effect: Record<string, number | string>
}

export type SideQuest = {
  side_quest_id: number
  completed_at: string | null
  side_quest_catalog: {
    id: number
    title: string
    description: string
    requirement_text: string
    reward_xp: number
    reward_gold: number
    reward_skill_id: string | null
  }
}

export type BattleLog = {
  id: number
  turn_no: number
  actor: string
  action: string
  damage: number
  details: string
  created_at: string
}
