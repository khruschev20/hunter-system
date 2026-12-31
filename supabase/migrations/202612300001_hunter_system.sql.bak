-- Hunter System RPG Planner
-- Apply this entire migration in Supabase SQL Editor as the project owner.
-- All user-owned tables use RLS; rewards and combat are changed through SECURITY DEFINER RPCs.

create extension if not exists pgcrypto;

create type public.battle_status as enum ('active', 'victory', 'defeat');
create type public.inventory_slot as enum ('weapon', 'offhand', 'head', 'chest', 'hands', 'legs', 'accessory_1', 'accessory_2');

create table public.profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  hunter_name text not null default 'Awakened Hunter',
  level integer not null default 1 check (level >= 1),
  xp integer not null default 0 check (xp >= 0),
  gold integer not null default 250 check (gold >= 0),
  rank_points integer not null default 0 check (rank_points >= 0),
  rank_code text not null default 'E',
  current_streak integer not null default 0,
  best_streak integer not null default 0,
  last_quest_date date,
  penalty_until date,
  stat_penalty integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.character_stats (
  user_id uuid primary key references public.profiles(user_id) on delete cascade,
  strength integer not null default 10,
  vitality integer not null default 10,
  agility integer not null default 10,
  intelligence integer not null default 10,
  focus integer not null default 10,
  discipline integer not null default 10,
  dexterity integer not null default 10,
  free_points integer not null default 0,
  updated_at timestamptz not null default now()
);

create table public.quest_templates (
  id integer generated always as identity primary key,
  title text not null,
  category text not null,
  description text not null,
  target_value integer not null default 1,
  target_unit text not null default 'session',
  xp_reward integer not null,
  gold_reward integer not null,
  stat_rewards jsonb not null default '{}'::jsonb,
  active boolean not null default true
);

insert into public.quest_templates (title, category, description, target_value, target_unit, xp_reward, gold_reward, stat_rewards) values
('Strength & physique training', 'Training', 'Follow the planned strength session or recovery session for the day. Log exercises, sets and reps in your workout journal.', 1, 'session', 70, 35, '{"strength":1,"vitality":1}'),
('Language learning', 'Learning', 'Complete a focused language lesson: vocabulary, listening, reading or speaking.', 25, 'minutes', 35, 20, '{"intelligence":1,"focus":1}'),
('Focused study', 'Study', 'Complete a distraction-free study block. Record the subject and what you learned.', 45, 'minutes', 55, 25, '{"intelligence":1,"discipline":1}'),
('Guitar practice', 'Creative', 'Practice chords, scales, rhythm or a song. Log the practice time and focus.', 20, 'minutes', 30, 18, '{"dexterity":1,"focus":1}'),
('Mobility & recovery', 'Recovery', 'Complete gentle mobility, stretching or a planned rest-day recovery routine.', 10, 'minutes', 20, 12, '{"vitality":1,"discipline":1}');

create table public.daily_quests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(user_id) on delete cascade,
  quest_date date not null,
  template_id integer references public.quest_templates(id),
  title text not null,
  category text not null,
  description text not null,
  target_value integer not null default 1,
  target_unit text not null default 'session',
  logged_value integer not null default 0,
  xp_reward integer not null,
  gold_reward integer not null,
  stat_rewards jsonb not null default '{}'::jsonb,
  completed_at timestamptz,
  created_at timestamptz not null default now(),
  unique(user_id, quest_date, template_id)
);

create table public.workout_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(user_id) on delete cascade,
  logged_at timestamptz not null default now(),
  exercise text not null,
  equipment text not null default 'bodyweight',
  sets integer not null default 1 check (sets > 0),
  reps integer not null default 1 check (reps > 0),
  weight_kg numeric(7,2) not null default 0 check (weight_kg >= 0),
  notes text
);

create table public.bosses (
  id integer primary key,
  rank_code text not null,
  rank_order integer not null,
  name text not null,
  epithet text not null,
  archetype text not null,
  lore text not null,
  base_hp integer not null,
  base_damage integer not null,
  defence integer not null,
  abilities jsonb not null default '[]'::jsonb,
  unique(rank_code, name)
);

-- Generate 500 original boss records: 50 per tier. Names, lore and stats are original content.
with rank_data as (
  select * from (values
    (1,'E','E-Rank',array['Cave Stalker','Tunnel Mimic','Fungal Brute','Goblin Ravager','Crypt Hound']::text[],650,20,4),
    (2,'D','D-Rank',array['Grave Brute','Marsh Troll','Bone Harrier','Cursed Revenant','Stone Basilisk']::text[],950,28,8),
    (3,'C','C-Rank',array['Frostbound Ogre','Mire Hydra','Ember Elemental','Moonfang Werewolf','Crypt Golem']::text[],1400,38,14),
    (4,'B','B-Rank',array['Ashen Wyrm','Thunder Roc','Iron Minotaur','Bloodroot Treant','Nightmare Knight']::text[],2100,52,22),
    (5,'A','A-Rank',array['Void Sentinel','Lich Arcanist','Dread Chimera','Frost Giant','Abyssal Manticore']::text[],3100,70,32),
    (6,'S','S-Rank',array['Storm Tyrant','Ancient Dracolich','Infernal Behemoth','Tempest Djinn','Soul Reaver']::text[],4500,92,44),
    (7,'SS','SS-Rank',array['Abyssal Colossus','Void Leviathan','Titan Warlord','Elder Phoenix','Plague Sovereign']::text[],6400,120,60),
    (8,'SSS','SSS-Rank',array['Eclipse Dragon','Celestial Devourer','Chaos Archon','World Serpent','Eternal Lich']::text[],9000,155,80),
    (9,'Mythic','Mythic',array['Star-Eater','Astral Titan','Reality Weaver','Primordial Hydra','Null Monarch']::text[],12800,195,105),
    (10,'Ascendant','Ascendant',array['World Ender','Eternal Devourer','Paradox Sovereign','Genesis Warden','The Last King']::text[],18000,245,135)
  ) as x(rank_order, rank_code, rank_label, creatures, base_hp, base_damage, defence)
), adjectives as (
  select array['Ashen','Gloom','Iron','Dread','Pale','Crimson','Hollow','Thorn','Obsidian','Waning']::text[] as a
), places as (
  select array['Forgotten Vault','Black Fen','Sunken Shrine','Ember Court','Whispering Pass']::text[] as p
)
insert into public.bosses (id, rank_code, rank_order, name, epithet, archetype, lore, base_hp, base_damage, defence, abilities)
select
  ((r.rank_order - 1) * 50 + n.k)::integer,
  r.rank_code,
  r.rank_order,
  (a.a[((n.k - 1) % 10) + 1] || ' ' || r.creatures[((n.k - 1) / 10) + 1] || ' of ' || p.p[((n.k - 1) / 10) + 1] || ' ' || lpad(n.k::text, 2, '0')),
  'Warden of the ' || p.p[((n.k - 1) / 10) + 1],
  r.creatures[((n.k - 1) / 10) + 1],
  'An original ' || lower(r.creatures[((n.k - 1) / 10) + 1]) || ' said to haunt the ' || p.p[((n.k - 1) / 10) + 1] || '. Its presence grows more dangerous with every rank.',
  r.base_hp + (n.k - 1) * (r.base_hp / 100),
  r.base_damage + (n.k - 1) / 4,
  r.defence + (n.k - 1) / 10,
  jsonb_build_array('Crushing Blow','Shadow Cleave','Soul Flame','Ancient Awakening')
from rank_data r cross join generate_series(1,50) as n(k) cross join adjectives a cross join places p;

create table public.weekly_bosses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(user_id) on delete cascade,
  boss_id integer not null references public.bosses(id),
  week_start date not null,
  status public.battle_status not null default 'active',
  current_hp integer not null,
  player_hp integer not null,
  player_stamina integer not null default 100,
  current_intent text not null default 'Crushing Blow',
  turn_no integer not null default 1,
  created_at timestamptz not null default now(),
  ended_at timestamptz,
  penalty_applied boolean not null default false,
  unique(user_id, week_start)
);

create table public.battle_logs (
  id bigint generated always as identity primary key,
  weekly_boss_id uuid not null references public.weekly_bosses(id) on delete cascade,
  user_id uuid not null references public.profiles(user_id) on delete cascade,
  turn_no integer not null,
  actor text not null check (actor in ('hunter','boss','system')),
  action text not null,
  damage integer not null default 0,
  details text not null,
  created_at timestamptz not null default now()
);

create table public.item_catalog (
  id integer generated always as identity primary key,
  name text not null unique,
  item_type text not null check (item_type in ('weapon','armor','accessory','scroll')),
  rarity text not null check (rarity in ('Common','Uncommon','Rare','Epic','Legendary','Mythic')),
  price integer not null check (price >= 0),
  description text not null,
  equip_slot public.inventory_slot,
  stat_bonus jsonb not null default '{}'::jsonb,
  effect jsonb not null default '{}'::jsonb,
  required_level integer not null default 1
);

insert into public.item_catalog (name,item_type,rarity,price,description,equip_slot,stat_bonus,effect,required_level) values
('Rusted Hunter Blade','weapon','Common',100,'A dependable starter blade.','weapon','{"attack_bonus":8,"strength":1}','{}',1),
('Oakguard Buckler','armor','Common',90,'A small shield for learning to defend.','offhand','{"defence":5,"vitality":1}','{}',1),
('Leather Scout Hood','armor','Common',80,'Light protection for new hunters.','head','{"defence":3,"agility":1}','{}',1),
('Initiate Vest','armor','Common',110,'Simple reinforced chest protection.','chest','{"defence":7,"vitality":1}','{}',1),
('Gripwrap Gloves','armor','Common',65,'Worn gloves that improve handling.','hands','{"strength":1,"dexterity":1}','{}',1),
('Trailrunner Boots','armor','Common',75,'Flexible boots for quick movement.','legs','{"agility":2}','{}',1),
('Copper Focus Ring','accessory','Uncommon',180,'A modest focus-enhancing ring.','accessory_1','{"intelligence":2,"focus":1}','{}',2),
('Ember Pendant','accessory','Uncommon',220,'A pendant warmed by a dormant spark.','accessory_2','{"attack_bonus":4,"strength":1}','{}',2),
('Knightfall Greatsword','weapon','Rare',550,'A heavy blade with excellent reach.','weapon','{"attack_bonus":24,"strength":4}','{}',5),
('Aegis Half-Plate','armor','Rare',520,'Balanced armour for dangerous encounters.','chest','{"defence":18,"vitality":4}','{}',5),
('Windstep Greaves','armor','Rare',390,'Greaves that favour agile hunters.','legs','{"defence":7,"agility":4}','{}',5),
('Sageglass Circlet','armor','Rare',420,'A circlet that sharpens magical focus.','head','{"defence":5,"intelligence":4}','{}',5),
('Ring of Precision','accessory','Epic',900,'A finely cut ring for precise strikes.','accessory_1','{"critical_bonus":0.12,"dexterity":5}','{}',9),
('Titanbreaker','weapon','Epic',1400,'A brutal weapon made for colossal foes.','weapon','{"attack_bonus":48,"strength":8}','{}',10),
('Wardenplate','armor','Epic',1250,'A defensive suit forged for boss hunters.','chest','{"defence":35,"vitality":8}','{}',10),
('Astral Compass','accessory','Legendary',2400,'A relic that steadies the mind.','accessory_2','{"intelligence":9,"focus":8}','{}',18),
('Dawnforged Edge','weapon','Legendary',3200,'A radiant blade of exceptional power.','weapon','{"attack_bonus":85,"strength":12,"critical_bonus":0.08}','{}',20),
('Abysswalker Mantle','armor','Legendary',3000,'A mantle resistant to hostile magic.','chest','{"defence":62,"vitality":14,"magic_resist":0.12}','{}',20),
('Crown of the First Flame','accessory','Mythic',6500,'An ancient crown humming with immense power.','head','{"intelligence":18,"focus":12,"magic_resist":0.2}','{}',30),
('Worldsplitter','weapon','Mythic',8500,'A mythic weapon with immense force.','weapon','{"attack_bonus":150,"strength":22,"critical_bonus":0.15}','{}',35),
('Scroll of Inferno','scroll','Uncommon',140,'A single-use scroll that burns the enemy.',null,'{}','{"kind":"damage","power":180,"element":"fire"}',1),
('Scroll of Lightning','scroll','Rare',260,'A single-use scroll that may stun the enemy.',null,'{}','{"kind":"damage","power":260,"element":"lightning","stun_chance":0.2}',5),
('Scroll of Restoration','scroll','Uncommon',160,'Restores a portion of your hunter HP.',null,'{}','{"kind":"heal","power":280}',1),
('Scroll of Stone Skin','scroll','Rare',240,'Reduces incoming damage for this turn.',null,'{}','{"kind":"shield","power":0.65}',4),
('Scroll of Void Lance','scroll','Epic',620,'A concentrated lance of void energy.',null,'{}','{"kind":"damage","power":620,"element":"void"}',12),
('Scroll of Phoenix Renewal','scroll','Legendary',900,'A rare restorative scroll.',null,'{}','{"kind":"heal","power":650}',18);

create table public.user_inventory (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(user_id) on delete cascade,
  item_id integer not null references public.item_catalog(id),
  quantity integer not null default 1 check (quantity >= 0),
  equipped boolean not null default false,
  purchased_at timestamptz not null default now()
);

-- Equipped-slot exclusivity is enforced transactionally by equip_inventory_item().

create table public.skills (
  id text primary key,
  name text not null,
  branch text not null,
  description text not null,
  cost_points integer not null default 1,
  required_level integer not null default 1,
  effect jsonb not null default '{}'::jsonb
);

insert into public.skills (id,name,branch,description,cost_points,required_level,effect) values
('shadow_strike','Shadow Strike','Warrior','Strike twice for two smaller hits.','2',3,'{"kind":"double_attack","multiplier":0.7}'),
('iron_body','Iron Body','Survivor','Brace your body and reduce the next hit.','2',3,'{"kind":"guard","power":0.6}'),
('berserker','Berserker','Warrior','Temporarily amplify your attack power.','3',6,'{"kind":"damage_boost","power":1.5}'),
('second_wind','Second Wind','Survivor','Recover a portion of your maximum HP.','2',4,'{"kind":"heal","power":0.25}'),
('critical_focus','Critical Focus','Assassin','A focused strike with a higher critical chance.','3',7,'{"kind":"critical","power":1.8}'),
('arcane_bolt','Arcane Bolt','Scholar','Deal intelligence-scaled magical damage.','2',4,'{"kind":"magic_damage","power":2.4}'),
('evasive_step','Evasive Step','Assassin','Reduce the next physical hit and regain stamina.','2',5,'{"kind":"evasion","power":0.55}'),
('battle_meditation','Battle Meditation','Scholar','Restore stamina and improve focus for this turn.','2',5,'{"kind":"stamina","power":35}'),
('iron_will','Iron Will','Discipline','A permanent bonus to vitality and discipline.','3',8,'{"kind":"passive","vitality":3,"discipline":3}'),
('polyglot','Polyglot','Scholar','A permanent intelligence bonus from language mastery.','3',8,'{"kind":"passive","intelligence":4}'),
('virtuoso','Virtuoso','Assassin','A permanent dexterity bonus from music mastery.','3',8,'{"kind":"passive","dexterity":4}');

create table public.user_skills (
  user_id uuid not null references public.profiles(user_id) on delete cascade,
  skill_id text not null references public.skills(id),
  unlocked_by text not null default 'skill_tree' check (unlocked_by in ('skill_tree','side_quest')),
  unlocked_at timestamptz not null default now(),
  primary key(user_id, skill_id)
);

create table public.side_quest_catalog (
  id integer generated always as identity primary key,
  title text not null,
  description text not null,
  requirement_text text not null,
  reward_xp integer not null,
  reward_gold integer not null,
  reward_skill_id text references public.skills(id),
  reward_stat jsonb not null default '{}'::jsonb
);

insert into public.side_quest_catalog (title,description,requirement_text,reward_xp,reward_gold,reward_skill_id,reward_stat) values
('Iron Will Trial','Complete seven training sessions over any fourteen-day period.','Log 7 completed workout sessions.',180,120,'iron_will','{"strength":2,"vitality":2}'),
('Polyglot Path','Build a consistent language-learning habit.','Complete 30 language-learning quests.',220,150,'polyglot','{"intelligence":2}'),
('Scholar''s Focus','Put in the hours required to master a topic.','Complete 20 focused study sessions.',220,150,'battle_meditation','{"intelligence":2,"focus":2}'),
('The Traveling Minstrel','Develop musical skill through consistent practice.','Complete 20 guitar practice quests.',180,120,'virtuoso','{"dexterity":2}'),
('First Blood','Defeat your first weekly boss.','Win one weekly boss encounter.',150,100,'shadow_strike','{"strength":1,"agility":1}'),
('Warden Breaker','Defeat five weekly bosses.','Win five weekly boss encounters.',350,250,'berserker','{"strength":3}');

create table public.user_side_quests (
  user_id uuid not null references public.profiles(user_id) on delete cascade,
  side_quest_id integer not null references public.side_quest_catalog(id),
  completed_at timestamptz,
  primary key(user_id, side_quest_id)
);

create table public.rank_history (
  id bigint generated always as identity primary key,
  user_id uuid not null references public.profiles(user_id) on delete cascade,
  old_rank text not null,
  new_rank text not null,
  reason text not null,
  created_at timestamptz not null default now()
);

create table public.wallet_transactions (
  id bigint generated always as identity primary key,
  user_id uuid not null references public.profiles(user_id) on delete cascade,
  amount integer not null,
  reason text not null,
  created_at timestamptz not null default now()
);

-- RLS: authenticated users can read and update only their own private records.
do $$
declare t text;
begin
  foreach t in array array['profiles','character_stats','daily_quests','workout_logs','weekly_bosses','battle_logs','user_inventory','user_skills','user_side_quests','rank_history','wallet_transactions'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('create policy %I on public.%I for select to authenticated using (user_id = auth.uid())', t || '_select_own', t);
  end loop;
end $$;

create policy "profile update own" on public.profiles for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "stats update own" on public.character_stats for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "workout insert own" on public.workout_logs for insert to authenticated with check (user_id = auth.uid());
create policy "workout update own" on public.workout_logs for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());

alter table public.bosses enable row level security;
create policy "boss catalogue readable" on public.bosses for select to authenticated using (true);
alter table public.item_catalog enable row level security;
create policy "item catalogue readable" on public.item_catalog for select to authenticated using (true);
alter table public.skills enable row level security;
create policy "skill catalogue readable" on public.skills for select to authenticated using (true);
alter table public.side_quest_catalog enable row level security;
create policy "side quest catalogue readable" on public.side_quest_catalog for select to authenticated using (true);
alter table public.quest_templates enable row level security;
create policy "quest templates readable" on public.quest_templates for select to authenticated using (true);

-- No direct client writes to system-managed reward tables. Mutations use RPCs below.
grant select on public.profiles, public.character_stats, public.daily_quests, public.workout_logs,
  public.bosses, public.weekly_bosses, public.battle_logs, public.item_catalog, public.user_inventory,
  public.skills, public.user_skills, public.side_quest_catalog, public.user_side_quests,
  public.rank_history, public.wallet_transactions, public.quest_templates to authenticated;
grant update (hunter_name) on public.profiles to authenticated;
grant insert, update on public.workout_logs to authenticated;

create index daily_quests_user_date_idx on public.daily_quests(user_id, quest_date);
create index weekly_bosses_user_week_idx on public.weekly_bosses(user_id, week_start);
create index battle_logs_user_created_idx on public.battle_logs(user_id, created_at desc);
create index inventory_user_idx on public.user_inventory(user_id);
create index workout_logs_user_date_idx on public.workout_logs(user_id, logged_at desc);

create or replace function public.set_updated_at() returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end $$;
create trigger profiles_updated_at before update on public.profiles for each row execute function public.set_updated_at();
create trigger stats_updated_at before update on public.character_stats for each row execute function public.set_updated_at();

create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public
as $$
begin
  insert into public.profiles(user_id, hunter_name) values(new.id, coalesce(nullif(new.raw_user_meta_data->>'hunter_name',''), 'Awakened Hunter')) on conflict do nothing;
  insert into public.character_stats(user_id) values(new.id) on conflict do nothing;
  insert into public.user_side_quests(user_id, side_quest_id) select new.id, id from public.side_quest_catalog on conflict do nothing;
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users for each row execute function public.handle_new_user();

create or replace function public.rank_for_points(p integer) returns text language sql immutable as $$
  select case
    when p >= 19000 then 'Ascendant'
    when p >= 14000 then 'Mythic'
    when p >= 10000 then 'SSS'
    when p >= 7000 then 'SS'
    when p >= 4800 then 'S'
    when p >= 3000 then 'A'
    when p >= 1800 then 'B'
    when p >= 1000 then 'C'
    when p >= 400 then 'D'
    else 'E' end
$$;

create or replace function public.ensure_daily_quests() returns setof public.daily_quests
language plpgsql security definer set search_path = public
as $$
declare uid uuid := auth.uid(); d date := (now() at time zone 'Africa/Johannesburg')::date;
begin
  if uid is null then raise exception 'Not authenticated'; end if;
  insert into public.daily_quests(user_id, quest_date, template_id, title, category, description, target_value, target_unit, xp_reward, gold_reward, stat_rewards)
  select uid, d, t.id, t.title, t.category, t.description, t.target_value, t.target_unit, t.xp_reward, t.gold_reward, t.stat_rewards
  from public.quest_templates t where t.active
  on conflict(user_id, quest_date, template_id) do nothing;
  return query select * from public.daily_quests where user_id = uid and quest_date = d order by id;
end $$;

create or replace function public.record_daily_quest_progress(p_quest_id uuid, p_amount integer) returns jsonb
language plpgsql security definer set search_path = public
as $$
declare uid uuid := auth.uid(); q public.daily_quests%rowtype; today date := (now() at time zone 'Africa/Johannesburg')::date;
begin
  if uid is null then raise exception 'Not authenticated'; end if;
  if p_amount is null or p_amount < 1 or p_amount > 1440 then raise exception 'Enter a number of minutes between 1 and 1440'; end if;
  select * into q from public.daily_quests where id=p_quest_id and user_id=uid for update;
  if not found then raise exception 'Quest not found'; end if;
  if q.quest_date <> today then raise exception 'Only today''s quests can be updated'; end if;
  if q.target_unit <> 'minutes' then raise exception 'This quest is completed as a session, not by minutes'; end if;
  if q.completed_at is not null then raise exception 'Quest already completed'; end if;
  update public.daily_quests set logged_value=least(target_value,logged_value+p_amount)
    where id=p_quest_id returning * into q;
  return jsonb_build_object('quest',to_jsonb(q),'logged_value',q.logged_value,'target_value',q.target_value);
end $$;

create or replace function public.complete_daily_quest(p_quest_id uuid) returns jsonb
language plpgsql security definer set search_path = public
as $$
declare uid uuid := auth.uid(); q public.daily_quests%rowtype; p public.profiles%rowtype; st public.character_stats%rowtype;
  r record; new_rank text; today date := (now() at time zone 'Africa/Johannesburg')::date;
begin
  if uid is null then raise exception 'Not authenticated'; end if;
  select * into q from public.daily_quests where id=p_quest_id and user_id=uid for update;
  if not found then raise exception 'Quest not found'; end if;
  if q.quest_date <> today then raise exception 'Only today''s quests can be completed'; end if;
  if q.completed_at is not null then raise exception 'Quest already completed'; end if;
  if q.logged_value < q.target_value then raise exception 'Target not reached yet: % of % %',q.logged_value,q.target_value,q.target_unit; end if;
  update public.daily_quests set completed_at=now() where id=p_quest_id;
  update public.profiles set xp=xp+q.xp_reward, gold=gold+q.gold_reward, rank_points=rank_points+q.xp_reward,
    level=greatest(1, floor((xp+q.xp_reward)::numeric / 250)::integer + 1),
    current_streak=case when last_quest_date is null or last_quest_date < today - 1 then 1 when last_quest_date=today then current_streak else current_streak+1 end,
    best_streak=greatest(best_streak, case when last_quest_date is null or last_quest_date < today - 1 then 1 when last_quest_date=today then current_streak else current_streak+1 end),
    last_quest_date=today
  where user_id=uid returning * into p;
  for r in select key, value::text::integer as amount from jsonb_each(q.stat_rewards) loop
    execute format('update public.character_stats set %I = %I + $1 where user_id = $2', r.key, r.key) using r.amount, uid;
  end loop;
  new_rank := public.rank_for_points(p.rank_points);
  if new_rank <> p.rank_code then
    insert into public.rank_history(user_id,old_rank,new_rank,reason) values(uid,p.rank_code,new_rank,'Daily quest progression');
    update public.profiles set rank_code=new_rank where user_id=uid;
  end if;
  insert into public.wallet_transactions(user_id,amount,reason) values(uid,q.gold_reward,'Quest: '||q.title);
  select * into st from public.character_stats where user_id=uid;
  return jsonb_build_object('xp_awarded',q.xp_reward,'gold_awarded',q.gold_reward,'rank',new_rank,'profile',to_jsonb(p),'stats',to_jsonb(st));
end $$;

create or replace function public.get_or_create_weekly_boss() returns jsonb
language plpgsql security definer set search_path = public
as $$
declare uid uuid := auth.uid(); p public.profiles%rowtype; st public.character_stats%rowtype; wk date := date_trunc('week', now() at time zone 'Africa/Johannesburg')::date;
  wb public.weekly_bosses%rowtype; b public.bosses%rowtype; rnk integer; gear_vitality integer := 0; missed_count integer := 0; old_rank text; new_rank text;
begin
  if uid is null then raise exception 'Not authenticated'; end if;
  -- Fail any boss from a prior week that is still active. This also acts as a safety net if cron is delayed.
  with expired as (
    update public.weekly_bosses set status='defeat', ended_at=coalesce(ended_at,now()), penalty_applied=true
    where user_id=uid and week_start < wk and status <> 'victory' and not penalty_applied
    returning user_id
  ) select count(*) into missed_count from expired;
  if missed_count > 0 then
    select rank_code into old_rank from public.profiles where user_id=uid;
    update public.profiles set rank_points=greatest(0,rank_points-(100*missed_count)), stat_penalty=3, penalty_until=wk+6,
      rank_code=public.rank_for_points(greatest(0,rank_points-(100*missed_count)))
      where user_id=uid returning rank_code into new_rank;
    if new_rank <> old_rank then
      insert into public.rank_history(user_id,old_rank,new_rank,reason)
      values(uid,old_rank,new_rank,'Missed weekly boss ('||missed_count||' week(s))');
    end if;
  end if;
  select * into wb from public.weekly_bosses where user_id=uid and week_start=wk;
  if not found then
    select * into p from public.profiles where user_id=uid;
    select * into st from public.character_stats where user_id=uid;
    select coalesce(sum(coalesce((ic.stat_bonus->>'vitality')::integer,0)),0) into gear_vitality
      from public.user_inventory ui join public.item_catalog ic on ic.id=ui.item_id where ui.user_id=uid and ui.equipped;
    rnk := case p.rank_code when 'D' then 2 when 'C' then 3 when 'B' then 4 when 'A' then 5 when 'S' then 6 when 'SS' then 7 when 'SSS' then 8 when 'Mythic' then 9 when 'Ascendant' then 10 else 1 end;
    select * into b from public.bosses where rank_order=rnk order by random() limit 1;
    insert into public.weekly_bosses(user_id,boss_id,week_start,current_hp,player_hp,player_stamina,current_intent)
    values(uid,b.id,wk,b.base_hp,100+(st.vitality+gear_vitality)*8,100,'Crushing Blow') returning * into wb;
    insert into public.battle_logs(weekly_boss_id,user_id,turn_no,actor,action,details)
    values(wb.id,uid,1,'system','Encounter started','The boss studies your stance and prepares its first attack.');
  end if;
  select * into b from public.bosses where id=wb.boss_id;
  return jsonb_build_object('battle',to_jsonb(wb),'boss',to_jsonb(b));
end $$;

create or replace function public.perform_boss_action(p_action text, p_skill_id text default null, p_inventory_id uuid default null) returns jsonb
language plpgsql security definer set search_path = public
as $$
declare
  uid uuid := auth.uid(); wb public.weekly_bosses%rowtype; b public.bosses%rowtype; p public.profiles%rowtype; st public.character_stats%rowtype;
  gear jsonb := '{}'::jsonb; attack_bonus integer := 0; defence_bonus integer := 0; magic_resist numeric := 0;
  dmg integer := 0; incoming integer := 0; max_hp integer := 1000; guard_multiplier numeric := 1; parry_success boolean := false; critical_hit boolean := false;
  skill public.skills%rowtype; inv public.user_inventory%rowtype; item public.item_catalog%rowtype; effect jsonb; skill_cost integer := 15;
  next_intents text[] := array['Crushing Blow','Shadow Cleave','Soul Flame','Ancient Awakening'];
  boss_dead boolean := false; player_dead boolean := false; stun boolean := false; reward_xp integer := 0; reward_gold integer := 0; reward_points integer := 0; new_rank text;
begin
  if uid is null then raise exception 'Not authenticated'; end if;
  if p_action not in ('attack','defend','parry','heavy_attack','special_skill','scroll') then raise exception 'Unknown action'; end if;
  select * into wb from public.weekly_bosses where user_id=uid and status='active' and week_start=date_trunc('week',now() at time zone 'Africa/Johannesburg')::date for update;
  if not found then raise exception 'No active weekly boss. Start or refresh your weekly encounter.'; end if;
  select * into b from public.bosses where id=wb.boss_id;
  select * into p from public.profiles where user_id=uid for update;
  select * into st from public.character_stats where user_id=uid;
  select coalesce(jsonb_object_agg(k,v), '{}'::jsonb) into gear from (
    select kv.key as k, sum((kv.value::text)::numeric)::text as v
    from public.user_inventory ui join public.item_catalog ic on ic.id=ui.item_id cross join lateral jsonb_each(ic.stat_bonus) kv
    where ui.user_id=uid and ui.equipped group by kv.key
  ) x;
  attack_bonus := coalesce((gear->>'attack_bonus')::integer,0);
  defence_bonus := coalesce((gear->>'defence')::integer,0);
  magic_resist := coalesce((gear->>'magic_resist')::numeric,0);
  st.strength := st.strength + coalesce((gear->>'strength')::integer,0);
  st.vitality := st.vitality + coalesce((gear->>'vitality')::integer,0);
  st.agility := st.agility + coalesce((gear->>'agility')::integer,0);
  st.intelligence := st.intelligence + coalesce((gear->>'intelligence')::integer,0);
  st.focus := st.focus + coalesce((gear->>'focus')::integer,0);
  st.discipline := st.discipline + coalesce((gear->>'discipline')::integer,0);
  st.dexterity := st.dexterity + coalesce((gear->>'dexterity')::integer,0);
  if p.penalty_until is not null and p.penalty_until >= (now() at time zone 'Africa/Johannesburg')::date then
    st.strength := greatest(1, st.strength - p.stat_penalty);
    st.vitality := greatest(1, st.vitality - p.stat_penalty);
    st.agility := greatest(1, st.agility - p.stat_penalty);
  end if;
  max_hp := 100 + st.vitality*8;
  effect := '{}'::jsonb;

  if p_action='attack' then
    critical_hit := random() < least(0.45, st.dexterity*0.004 + coalesce((gear->>'critical_bonus')::numeric,0));
    dmg := greatest(8, 45 + round(st.strength*1.4)::integer + attack_bonus - b.defence);
    if critical_hit then dmg := round(dmg*1.5)::integer; end if;
  elsif p_action='heavy_attack' then
    if wb.player_stamina < 25 then raise exception 'Not enough stamina for Heavy Attack'; end if;
    update public.weekly_bosses set player_stamina=player_stamina-25 where id=wb.id;
    dmg := greatest(12, round((45 + st.strength*1.4 + attack_bonus)*1.85)::integer - b.defence);
    critical_hit := random() < least(0.45, st.dexterity*0.004 + coalesce((gear->>'critical_bonus')::numeric,0));
    if critical_hit then dmg := round(dmg*1.5)::integer; end if;
  elsif p_action='defend' then
    guard_multiplier := 0.35;
  elsif p_action='parry' then
    if wb.current_intent in ('Crushing Blow','Shadow Cleave') then
      parry_success := random() < least(0.92,0.55 + st.agility*0.012);
      if parry_success then
        guard_multiplier := 0.05;
        dmg := greatest(10, round(35 + st.agility*1.3 + attack_bonus*0.5)::integer - b.defence/2);
      else guard_multiplier := 1.15; end if;
    else
      guard_multiplier := 1.1;
    end if;
  elsif p_action='special_skill' then
    if p_skill_id is null then raise exception 'Select an unlocked special skill'; end if;
    if not exists(select 1 from public.user_skills where user_id=uid and skill_id=p_skill_id) then raise exception 'Skill not unlocked'; end if;
    select * into skill from public.skills where id=p_skill_id;
    if wb.player_stamina < skill_cost then raise exception 'Not enough stamina for a Special Skill'; end if;
    update public.weekly_bosses set player_stamina=player_stamina-skill_cost where id=wb.id;
    effect := skill.effect;
    if effect->>'kind'='passive' then raise exception 'Passive skills cannot be activated in combat'; end if;
    if effect->>'kind'='double_attack' then
      dmg := greatest(8, round((45+st.strength*1.4+attack_bonus)*coalesce((effect->>'multiplier')::numeric,0.7))::integer-b.defence) * 2;
    elsif effect->>'kind'='guard' then guard_multiplier := 0.4;
    elsif effect->>'kind'='damage_boost' then dmg := greatest(10,round((45+st.strength*1.4+attack_bonus)*coalesce((effect->>'power')::numeric,1.5))::integer-b.defence);
    elsif effect->>'kind'='heal' then
      update public.weekly_bosses set player_hp=least(max_hp,player_hp+round(max_hp*coalesce((effect->>'power')::numeric,0.25))::integer) where id=wb.id;
    elsif effect->>'kind'='critical' then dmg := greatest(8,round((45+st.strength*1.4+attack_bonus)*coalesce((effect->>'power')::numeric,1.8))::integer-b.defence);
    elsif effect->>'kind'='magic_damage' then dmg := greatest(10, round(45 + st.intelligence*coalesce((effect->>'power')::numeric,2.4))::integer - b.defence/2);
    elsif effect->>'kind'='evasion' then guard_multiplier := 0.45; update public.weekly_bosses set player_stamina=least(100,player_stamina+15) where id=wb.id;
    elsif effect->>'kind'='stamina' then update public.weekly_bosses set player_stamina=least(100,player_stamina+coalesce((effect->>'power')::integer,35)) where id=wb.id;
    end if;
  elsif p_action='scroll' then
    if p_inventory_id is null then raise exception 'Select a scroll from your inventory'; end if;
    select * into inv from public.user_inventory where id=p_inventory_id and user_id=uid for update;
    if not found or inv.quantity < 1 then raise exception 'Scroll is not available'; end if;
    select * into item from public.item_catalog where id=inv.item_id and item_type='scroll';
    if not found then raise exception 'Selected item is not a scroll'; end if;
    effect := item.effect;
    update public.user_inventory set quantity=quantity-1 where id=inv.id;
    if effect->>'kind'='damage' then
      dmg := coalesce((effect->>'power')::integer,100) + st.intelligence*2;
      stun := random() < coalesce((effect->>'stun_chance')::numeric,0);
    elsif effect->>'kind'='heal' then update public.weekly_bosses set player_hp=least(max_hp,player_hp+coalesce((effect->>'power')::integer,200)) where id=wb.id;
    elsif effect->>'kind'='shield' then guard_multiplier := 1-coalesce((effect->>'power')::numeric,0.65);
    end if;
  end if;

  if dmg > 0 and p_action='special_skill' then dmg := round(dmg*(1+st.focus/200.0))::integer; end if;
  if dmg > 0 then update public.weekly_bosses set current_hp=greatest(0,current_hp-dmg) where id=wb.id; end if;
  select * into wb from public.weekly_bosses where id=wb.id;
  boss_dead := wb.current_hp <= 0;
  insert into public.battle_logs(weekly_boss_id,user_id,turn_no,actor,action,damage,details)
  values(wb.id,uid,wb.turn_no,'hunter',p_action,dmg,case when p_action='parry' and parry_success then 'Successful parry and counterattack.' when p_action='parry' then 'The timing was wrong; the attack was not fully countered.' else 'Hunter used '||replace(p_action,'_',' ')||'.' end);

  if not boss_dead then
    incoming := greatest(1, b.base_damage + floor(wb.turn_no*1.5)::integer - defence_bonus - st.vitality/3);
    -- Boss intent matters: heavy physical blows are dangerous, while Soul Flame is magical.
    if wb.current_intent='Crushing Blow' then incoming := round(incoming*1.5)::integer;
    elsif wb.current_intent='Shadow Cleave' then incoming := round(incoming*1.2)::integer;
    elsif wb.current_intent='Soul Flame' then incoming := greatest(1,round(incoming*1.25*(1-magic_resist))::integer);
    elsif wb.current_intent='Ancient Awakening' then incoming := round(incoming*1.75)::integer;
    end if;
    if stun then incoming := 0; end if;
    incoming := greatest(0,round(incoming*guard_multiplier)::integer);
    update public.weekly_bosses set player_hp=greatest(0,player_hp-incoming), turn_no=turn_no+1,
      player_stamina=least(100,player_stamina+10+st.discipline/5), current_intent=next_intents[1+floor(random()*array_length(next_intents,1))::integer]
      where id=wb.id;
    insert into public.battle_logs(weekly_boss_id,user_id,turn_no,actor,action,damage,details)
    values(wb.id,uid,wb.turn_no,'boss',case when stun then 'Stunned' else wb.current_intent end,incoming,
      case when stun then 'The boss is stunned and loses its action.' else wb.current_intent||' dealt '||incoming||' damage.' end);
  end if;
  select * into wb from public.weekly_bosses where id=wb.id;
  player_dead := wb.player_hp <= 0;
  if boss_dead then
    reward_xp := 120 + b.rank_order*85;
    reward_gold := 70 + b.rank_order*55;
    reward_points := 100 + b.rank_order*80;
    update public.weekly_bosses set status='victory',ended_at=now() where id=wb.id;
    update public.profiles set xp=xp+reward_xp,gold=gold+reward_gold,rank_points=rank_points+reward_points,
      level=greatest(1,floor((xp+reward_xp)::numeric/250)::integer+1),rank_code=public.rank_for_points(rank_points+reward_points)
      where user_id=uid returning rank_code into new_rank;
    if new_rank <> p.rank_code then insert into public.rank_history(user_id,old_rank,new_rank,reason) values(uid,p.rank_code,new_rank,'Weekly boss victory'); end if;
    insert into public.wallet_transactions(user_id,amount,reason) values(uid,reward_gold,'Weekly boss victory: '||b.name);
    insert into public.battle_logs(weekly_boss_id,user_id,turn_no,actor,action,details)
    values(wb.id,uid,wb.turn_no,'system','Victory','The boss has been defeated. Rewards granted.');
  elsif player_dead then
    update public.weekly_bosses set status='defeat',ended_at=now() where id=wb.id;
    insert into public.battle_logs(weekly_boss_id,user_id,turn_no,actor,action,details)
    values(wb.id,uid,wb.turn_no,'system','Defeat','Your hunter has fallen. You may try again next week.');
    new_rank := p.rank_code;
  else
    new_rank := p.rank_code;
  end if;
  select * into wb from public.weekly_bosses where id=wb.id;
  return jsonb_build_object('battle',to_jsonb(wb),'boss',to_jsonb(b),'damage_dealt',dmg,'damage_received',incoming,
    'parry_success',parry_success,'critical_hit',critical_hit,'victory',boss_dead,'defeat',player_dead,'reward_xp',reward_xp,'reward_gold',reward_gold,'rank',new_rank);
end $$;

create or replace function public.buy_shop_item(p_item_id integer) returns jsonb
language plpgsql security definer set search_path = public
as $$
declare uid uuid:=auth.uid(); p public.profiles%rowtype; i public.item_catalog%rowtype; inv public.user_inventory%rowtype;
begin
  if uid is null then raise exception 'Not authenticated'; end if;
  select * into i from public.item_catalog where id=p_item_id;
  if not found then raise exception 'Item not found'; end if;
  select * into p from public.profiles where user_id=uid for update;
  if p.gold < i.price then raise exception 'Not enough gold'; end if;
  update public.profiles set gold=gold-i.price where user_id=uid;
  insert into public.user_inventory(user_id,item_id,quantity) values(uid,i.id,1) returning * into inv;
  insert into public.wallet_transactions(user_id,amount,reason) values(uid,-i.price,'Purchased '||i.name);
  return jsonb_build_object('inventory',to_jsonb(inv),'item',to_jsonb(i),'gold_remaining',p.gold-i.price);
end $$;

create or replace function public.equip_inventory_item(p_inventory_id uuid, p_equip boolean) returns jsonb
language plpgsql security definer set search_path = public
as $$
declare uid uuid:=auth.uid(); inv public.user_inventory%rowtype; i public.item_catalog%rowtype;
begin
  if uid is null then raise exception 'Not authenticated'; end if;
  select * into inv from public.user_inventory where id=p_inventory_id and user_id=uid for update;
  if not found then raise exception 'Inventory item not found'; end if;
  select * into i from public.item_catalog where id=inv.item_id;
  if i.item_type='scroll' then raise exception 'Scrolls cannot be equipped'; end if;
  if p_equip then
    perform 1 from public.profiles where user_id=uid for update;
    if i.required_level > (select level from public.profiles where user_id=uid) then raise exception 'Your hunter level is too low'; end if;
    update public.user_inventory ui set equipped=false from public.item_catalog old where ui.item_id=old.id and ui.user_id=uid and ui.equipped and old.equip_slot=i.equip_slot;
  end if;
  update public.user_inventory set equipped=p_equip where id=p_inventory_id;
  return jsonb_build_object('success',true,'equipped',p_equip,'slot',i.equip_slot);
end $$;

create or replace function public.unlock_skill(p_skill_id text) returns jsonb
language plpgsql security definer set search_path = public
as $$
declare uid uuid:=auth.uid(); s public.skills%rowtype; p public.profiles%rowtype; cost integer;
begin
  if uid is null then raise exception 'Not authenticated'; end if;
  select * into s from public.skills where id=p_skill_id;
  if not found then raise exception 'Skill not found'; end if;
  select * into p from public.profiles where user_id=uid for update;
  if p.level < s.required_level then raise exception 'Required hunter level not reached'; end if;
  if exists(select 1 from public.user_skills where user_id=uid and skill_id=p_skill_id) then raise exception 'Skill already unlocked'; end if;
  select coalesce(sum(cost_points),0) into cost from public.user_skills us join public.skills sk on sk.id=us.skill_id where us.user_id=uid and us.unlocked_by='skill_tree';
  if cost + s.cost_points > floor(p.level/2) then raise exception 'Not enough skill points. Level up to earn more.'; end if;
  insert into public.user_skills(user_id,skill_id) values(uid,p_skill_id);
  return jsonb_build_object('success',true,'skill',to_jsonb(s));
end $$;

create or replace function public.complete_side_quest(p_side_quest_id integer) returns jsonb
language plpgsql security definer set search_path = public
as $$
declare uid uuid:=auth.uid(); sq public.side_quest_catalog%rowtype; usq public.user_side_quests%rowtype; p public.profiles%rowtype; r record; old_rank text; new_rank text;
begin
  if uid is null then raise exception 'Not authenticated'; end if;
  select * into sq from public.side_quest_catalog where id=p_side_quest_id;
  select * into usq from public.user_side_quests where user_id=uid and side_quest_id=p_side_quest_id for update;
  if not found then raise exception 'Side quest not assigned'; end if;
  if usq.completed_at is not null then raise exception 'Side quest already completed'; end if;
  -- Check objective evidence from the user's records; do not accept a client-supplied completion flag.
  if p_side_quest_id=1 and (select count(*) from public.daily_quests where user_id=uid and category='Training' and quest_date >= (now() at time zone 'Africa/Johannesburg')::date - 13 and completed_at is not null) < 7 then raise exception 'Complete 7 training quests first'; end if;
  if p_side_quest_id=2 and (select count(*) from public.daily_quests where user_id=uid and category='Learning' and completed_at is not null) < 30 then raise exception 'Complete 30 language quests first'; end if;
  if p_side_quest_id=3 and (select count(*) from public.daily_quests where user_id=uid and category='Study' and completed_at is not null) < 20 then raise exception 'Complete 20 study quests first'; end if;
  if p_side_quest_id=4 and (select count(*) from public.daily_quests where user_id=uid and category='Creative' and completed_at is not null) < 20 then raise exception 'Complete 20 guitar quests first'; end if;
  if p_side_quest_id=5 and (select count(*) from public.weekly_bosses where user_id=uid and status='victory') < 1 then raise exception 'Defeat a weekly boss first'; end if;
  if p_side_quest_id=6 and (select count(*) from public.weekly_bosses where user_id=uid and status='victory') < 5 then raise exception 'Defeat five weekly bosses first'; end if;
  update public.user_side_quests set completed_at=now() where user_id=uid and side_quest_id=p_side_quest_id;
  select * into p from public.profiles where user_id=uid for update;
  old_rank := p.rank_code;
  update public.profiles set xp=xp+sq.reward_xp,gold=gold+sq.reward_gold,rank_points=rank_points+sq.reward_xp,
    level=greatest(1,floor((xp+sq.reward_xp)::numeric/250)::integer+1),rank_code=public.rank_for_points(rank_points+sq.reward_xp)
    where user_id=uid returning rank_code into new_rank;
  if new_rank <> old_rank then insert into public.rank_history(user_id,old_rank,new_rank,reason) values(uid,old_rank,new_rank,'Side quest completion'); end if;
  if sq.reward_skill_id is not null then insert into public.user_skills(user_id,skill_id,unlocked_by) values(uid,sq.reward_skill_id,'side_quest') on conflict do nothing; end if;
  for r in select key, value::text::integer as amount from jsonb_each(sq.reward_stat) loop
    execute format('update public.character_stats set %I = %I + $1 where user_id = $2',r.key,r.key) using r.amount,uid;
  end loop;
  insert into public.wallet_transactions(user_id,amount,reason) values(uid,sq.reward_gold,'Side quest: '||sq.title);
  return jsonb_build_object('success',true,'side_quest',to_jsonb(sq),'rank',new_rank);
end $$;

create or replace function public.evaluate_expired_bosses() returns integer
language plpgsql security definer set search_path = public
as $$
declare wk date := date_trunc('week',now() at time zone 'Africa/Johannesburg')::date; affected integer;
begin
  with failed as (
    update public.weekly_bosses set status='defeat',ended_at=coalesce(ended_at,now()),penalty_applied=true
    where week_start < wk and status <> 'victory' and not penalty_applied returning user_id
  ), penalties as (
    select user_id,count(*) as n from failed group by user_id
  )
  update public.profiles p set rank_points=greatest(0,p.rank_points-(100*penalties.n)),
    rank_code=public.rank_for_points(greatest(0,p.rank_points-(100*penalties.n))),
    stat_penalty=3, penalty_until=wk+6
  from penalties where p.user_id=penalties.user_id;
  get diagnostics affected = row_count;
  return affected;
end $$;

-- Restrict public RPC access; callers must be authenticated and functions verify auth.uid().
revoke all on function public.ensure_daily_quests() from public;
revoke all on function public.record_daily_quest_progress(uuid,integer) from public;
revoke all on function public.complete_daily_quest(uuid) from public;
revoke all on function public.get_or_create_weekly_boss() from public;
revoke all on function public.perform_boss_action(text,text,uuid) from public;
revoke all on function public.buy_shop_item(integer) from public;
revoke all on function public.equip_inventory_item(uuid,boolean) from public;
revoke all on function public.unlock_skill(text) from public;
revoke all on function public.complete_side_quest(integer) from public;
revoke all on function public.evaluate_expired_bosses() from public, anon, authenticated;
grant execute on function public.ensure_daily_quests() to authenticated;
grant execute on function public.record_daily_quest_progress(uuid,integer) to authenticated;
grant execute on function public.complete_daily_quest(uuid) to authenticated;
grant execute on function public.get_or_create_weekly_boss() to authenticated;
grant execute on function public.perform_boss_action(text,text,uuid) to authenticated;
grant execute on function public.buy_shop_item(integer) to authenticated;
grant execute on function public.equip_inventory_item(uuid,boolean) to authenticated;
grant execute on function public.unlock_skill(text) to authenticated;
grant execute on function public.complete_side_quest(integer) to authenticated;
grant execute on function public.evaluate_expired_bosses() to postgres;

-- Weekly evaluation runs at 00:05 South African time (22:05 UTC Sunday).
-- Enable pg_cron in Supabase Dashboard > Integrations > Cron, then run:
-- select cron.schedule('hunter-weekly-boss-evaluation', '5 22 * * 0', $$select public.evaluate_expired_bosses();$$);
