-- Hunter System extension: 200 additional shop items with original art, class affinities,
-- weapon traits, custom daily quests and a secure character progress reset.
alter table public.item_catalog add column if not exists image_path text;
alter table public.item_catalog add column if not exists armor_role text;
alter table public.item_catalog add column if not exists trait_name text;
alter table public.item_catalog add column if not exists trait_description text;
alter table public.daily_quests add column if not exists is_custom boolean not null default false;

update public.item_catalog set image_path='items/item-' || lpad(id::text,3,'0') || '.svg' where image_path is null;
update public.item_catalog set armor_role = case name when 'Oakguard Buckler' then 'Tank' when 'Leather Scout Hood' then 'Assassin' when 'Initiate Vest' then 'Warrior' when 'Gripwrap Gloves' then 'Warrior' when 'Trailrunner Boots' then 'Assassin' when 'Aegis Half-Plate' then 'Tank' when 'Windstep Greaves' then 'Assassin' when 'Sageglass Circlet' then 'Mage' when 'Wardenplate' then 'Tank' when 'Abysswalker Mantle' then 'Mage' else armor_role end where item_type='armor' and armor_role is null;
update public.item_catalog set trait_name='Runed Edge', trait_description='A balanced starter weapon with a reliable enchanted edge.' where item_type='weapon' and trait_name is null;

insert into public.item_catalog (name,item_type,rarity,price,description,equip_slot,stat_bonus,effect,required_level,armor_role,trait_name,trait_description,image_path)
values
  ('Dawnfire Longsword of the Last Ember', 'weapon', 'Common', 140, 'Attacks have a chance to release a small fire burst, adding bonus damage.', 'weapon', '{"attack_bonus":11,"strength":1,"dexterity":1}'::jsonb, '{"weapon_trait":"elemental_burst","proc_chance":0.28,"bonus_damage":36,"lifesteal":0,"stun_chance":0,"parry_bonus":0,"trigger_action":"any_physical","stamina_restore":0}'::jsonb, 1, null, 'Emberwake', 'Attacks have a chance to release a small fire burst, adding bonus damage.', 'items/item-027.svg'),
  ('Frostwake Longsword of the Last Ember', 'weapon', 'Common', 158, 'A successful trait trigger siphons a portion of damage back as hunter health.', 'weapon', '{"attack_bonus":11,"strength":1,"dexterity":2,"critical_bonus":0.03}'::jsonb, '{"weapon_trait":"lifesteal","proc_chance":0.35,"bonus_damage":0,"lifesteal":0.12,"stun_chance":0,"parry_bonus":0,"trigger_action":"any_physical","stamina_restore":0}'::jsonb, 1, null, 'Vampiric Edge', 'A successful trait trigger siphons a portion of damage back as hunter health.', 'items/item-028.svg'),
  ('Stormcaller Longsword of the Last Ember', 'weapon', 'Common', 176, 'A chance to add cold damage and interrupt the boss, cancelling its next attack.', 'weapon', '{"attack_bonus":11,"strength":1,"dexterity":3}'::jsonb, '{"weapon_trait":"frost_stun","proc_chance":0.22,"bonus_damage":22,"lifesteal":0,"stun_chance":0.18,"parry_bonus":0,"trigger_action":"any_physical","stamina_restore":0}'::jsonb, 1, null, 'Frostbind', 'A chance to add cold damage and interrupt the boss, cancelling its next attack.', 'items/item-029.svg'),
  ('Gravebloom Longsword of the Last Ember', 'weapon', 'Common', 194, 'A chance to add lightning damage on physical attacks.', 'weapon', '{"attack_bonus":11,"strength":1,"dexterity":1}'::jsonb, '{"weapon_trait":"storm_proc","proc_chance":0.32,"bonus_damage":42,"lifesteal":0,"stun_chance":0,"parry_bonus":0,"trigger_action":"any_physical","stamina_restore":0}'::jsonb, 1, null, 'Stormcharge', 'A chance to add lightning damage on physical attacks.', 'items/item-030.svg'),
  ('Oathkeeper Longsword of the Last Ember', 'weapon', 'Common', 212, 'A measured weapon stance improves the chance of a successful parry.', 'weapon', '{"attack_bonus":11,"strength":1,"dexterity":2,"critical_bonus":0.03}'::jsonb, '{"weapon_trait":"parry_mastery","proc_chance":1.0,"bonus_damage":0,"lifesteal":0,"stun_chance":0,"parry_bonus":0.12,"trigger_action":"parry","stamina_restore":0}'::jsonb, 1, null, 'Sentinel Rune', 'A measured weapon stance improves the chance of a successful parry.', 'items/item-031.svg'),
  ('Moonfang Longsword of the Last Ember', 'weapon', 'Common', 230, 'A chance to add force damage to weapon strikes, with a stronger surge on heavy attacks.', 'weapon', '{"attack_bonus":11,"strength":1,"dexterity":3}'::jsonb, '{"weapon_trait":"soulrend","proc_chance":0.25,"bonus_damage":48,"lifesteal":0,"stun_chance":0,"parry_bonus":0,"trigger_action":"any_physical","stamina_restore":0}'::jsonb, 1, null, 'Soulrend', 'A chance to add force damage to weapon strikes, with a stronger surge on heavy attacks.', 'items/item-032.svg'),
  ('Emberfall Longsword of the Last Ember', 'weapon', 'Common', 248, 'Heavy attacks gain extra damage against powerful enemies.', 'weapon', '{"attack_bonus":11,"strength":1,"dexterity":1}'::jsonb, '{"weapon_trait":"giantbreaker","proc_chance":1.0,"bonus_damage":28,"lifesteal":0,"stun_chance":0,"parry_bonus":0,"trigger_action":"heavy_attack","stamina_restore":0}'::jsonb, 1, null, 'Giantbreaker', 'Heavy attacks gain extra damage against powerful enemies.', 'items/item-033.svg'),
  ('Starforged Longsword of the Last Ember', 'weapon', 'Common', 266, 'Quick strikes have a chance to restore stamina after landing.', 'weapon', '{"attack_bonus":11,"strength":1,"dexterity":2,"critical_bonus":0.03}'::jsonb, '{"weapon_trait":"tempo","proc_chance":0.25,"bonus_damage":0,"lifesteal":0,"stun_chance":0,"parry_bonus":0,"trigger_action":"attack","stamina_restore":12}'::jsonb, 1, null, 'Duelist’s Tempo', 'Quick strikes have a chance to restore stamina after landing.', 'items/item-034.svg'),
  ('Thornrend Longsword of the Last Ember', 'weapon', 'Common', 284, 'A chance to weaken the boss with a brief stagger.', 'weapon', '{"attack_bonus":11,"strength":1,"dexterity":3}'::jsonb, '{"weapon_trait":"dreadmark","proc_chance":0.18,"bonus_damage":16,"lifesteal":0,"stun_chance":0.14,"parry_bonus":0,"trigger_action":"any_physical","stamina_restore":0}'::jsonb, 1, null, 'Dreadmark', 'A chance to weaken the boss with a brief stagger.', 'items/item-035.svg'),
  ('Voidglass Longsword of the Last Ember', 'weapon', 'Common', 302, 'A small amount of health is restored on each trait trigger.', 'weapon', '{"attack_bonus":11,"strength":1,"dexterity":1}'::jsonb, '{"weapon_trait":"phoenix","proc_chance":0.3,"bonus_damage":0,"lifesteal":0.08,"stun_chance":0,"parry_bonus":0,"trigger_action":"any_physical","stamina_restore":0}'::jsonb, 1, null, 'Phoenix Temper', 'A small amount of health is restored on each trait trigger.', 'items/item-036.svg'),
  ('Ashen Longsword of the Last Ember', 'weapon', 'Common', 320, 'Arcane runes add a fixed burst of damage to weapon strikes.', 'weapon', '{"attack_bonus":11,"strength":1,"dexterity":2,"critical_bonus":0.03}'::jsonb, '{"weapon_trait":"rune_burst","proc_chance":0.4,"bonus_damage":30,"lifesteal":0,"stun_chance":0,"parry_bonus":0,"trigger_action":"any_physical","stamina_restore":0}'::jsonb, 1, null, 'Runebreaker', 'Arcane runes add a fixed burst of damage to weapon strikes.', 'items/item-037.svg'),
  ('Runebound Longsword of the Last Ember', 'weapon', 'Uncommon', 478, 'Successful parries restore a little health and improve defence.', 'weapon', '{"attack_bonus":14,"strength":1,"dexterity":3}'::jsonb, '{"weapon_trait":"guardian_oath","proc_chance":1.0,"bonus_damage":0,"lifesteal":0.05,"stun_chance":0,"parry_bonus":0.08,"trigger_action":"parry","stamina_restore":0}'::jsonb, 3, null, 'Oath of the Guardian', 'Successful parries restore a little health and improve defence.', 'items/item-038.svg'),
  ('Wyrmcrest Longsword of the Last Ember', 'weapon', 'Uncommon', 496, 'Attacks have a chance to release a small fire burst, adding bonus damage.', 'weapon', '{"attack_bonus":14,"strength":1,"dexterity":1}'::jsonb, '{"weapon_trait":"elemental_burst","proc_chance":0.28,"bonus_damage":36,"lifesteal":0,"stun_chance":0,"parry_bonus":0,"trigger_action":"any_physical","stamina_restore":0}'::jsonb, 3, null, 'Emberwake', 'Attacks have a chance to release a small fire burst, adding bonus damage.', 'items/item-039.svg'),
  ('Duskborne Longsword of the Last Ember', 'weapon', 'Uncommon', 514, 'A successful trait trigger siphons a portion of damage back as hunter health.', 'weapon', '{"attack_bonus":14,"strength":1,"dexterity":2,"critical_bonus":0.045}'::jsonb, '{"weapon_trait":"lifesteal","proc_chance":0.35,"bonus_damage":0,"lifesteal":0.12,"stun_chance":0,"parry_bonus":0,"trigger_action":"any_physical","stamina_restore":0}'::jsonb, 3, null, 'Vampiric Edge', 'A successful trait trigger siphons a portion of damage back as hunter health.', 'items/item-040.svg'),
  ('Ironveil Longsword of the Last Ember', 'weapon', 'Uncommon', 532, 'A chance to add cold damage and interrupt the boss, cancelling its next attack.', 'weapon', '{"attack_bonus":14,"strength":1,"dexterity":3}'::jsonb, '{"weapon_trait":"frost_stun","proc_chance":0.22,"bonus_damage":22,"lifesteal":0,"stun_chance":0.18,"parry_bonus":0,"trigger_action":"any_physical","stamina_restore":0}'::jsonb, 3, null, 'Frostbind', 'A chance to add cold damage and interrupt the boss, cancelling its next attack.', 'items/item-041.svg'),
  ('Sunbreak Longsword of the Last Ember', 'weapon', 'Uncommon', 550, 'A chance to add lightning damage on physical attacks.', 'weapon', '{"attack_bonus":14,"strength":1,"dexterity":1}'::jsonb, '{"weapon_trait":"storm_proc","proc_chance":0.32,"bonus_damage":42,"lifesteal":0,"stun_chance":0,"parry_bonus":0,"trigger_action":"any_physical","stamina_restore":0}'::jsonb, 3, null, 'Stormcharge', 'A chance to add lightning damage on physical attacks.', 'items/item-042.svg'),
  ('Nightveil Longsword of the Last Ember', 'weapon', 'Uncommon', 568, 'A measured weapon stance improves the chance of a successful parry.', 'weapon', '{"attack_bonus":14,"strength":1,"dexterity":2,"critical_bonus":0.045}'::jsonb, '{"weapon_trait":"parry_mastery","proc_chance":1.0,"bonus_damage":0,"lifesteal":0,"stun_chance":0,"parry_bonus":0.12,"trigger_action":"parry","stamina_restore":0}'::jsonb, 3, null, 'Sentinel Rune', 'A measured weapon stance improves the chance of a successful parry.', 'items/item-043.svg'),
  ('Kingsbane Longsword of the Last Ember', 'weapon', 'Uncommon', 586, 'A chance to add force damage to weapon strikes, with a stronger surge on heavy attacks.', 'weapon', '{"attack_bonus":14,"strength":1,"dexterity":3}'::jsonb, '{"weapon_trait":"soulrend","proc_chance":0.25,"bonus_damage":48,"lifesteal":0,"stun_chance":0,"parry_bonus":0,"trigger_action":"any_physical","stamina_restore":0}'::jsonb, 3, null, 'Soulrend', 'A chance to add force damage to weapon strikes, with a stronger surge on heavy attacks.', 'items/item-044.svg'),
  ('Riftwalker Longsword of the Last Ember', 'weapon', 'Uncommon', 604, 'Heavy attacks gain extra damage against powerful enemies.', 'weapon', '{"attack_bonus":14,"strength":1,"dexterity":1}'::jsonb, '{"weapon_trait":"giantbreaker","proc_chance":1.0,"bonus_damage":28,"lifesteal":0,"stun_chance":0,"parry_bonus":0,"trigger_action":"heavy_attack","stamina_restore":0}'::jsonb, 3, null, 'Giantbreaker', 'Heavy attacks gain extra damage against powerful enemies.', 'items/item-045.svg'),
  ('Bloodsong Longsword of the Last Ember', 'weapon', 'Uncommon', 622, 'Quick strikes have a chance to restore stamina after landing.', 'weapon', '{"attack_bonus":14,"strength":1,"dexterity":2,"critical_bonus":0.045}'::jsonb, '{"weapon_trait":"tempo","proc_chance":0.25,"bonus_damage":0,"lifesteal":0,"stun_chance":0,"parry_bonus":0,"trigger_action":"attack","stamina_restore":12}'::jsonb, 3, null, 'Duelist’s Tempo', 'Quick strikes have a chance to restore stamina after landing.', 'items/item-046.svg'),
  ('Dawnfire Greatsword of Quiet Thunder', 'weapon', 'Uncommon', 640, 'A chance to weaken the boss with a brief stagger.', 'weapon', '{"attack_bonus":14,"strength":1,"dexterity":3}'::jsonb, '{"weapon_trait":"dreadmark","proc_chance":0.18,"bonus_damage":16,"lifesteal":0,"stun_chance":0.14,"parry_bonus":0,"trigger_action":"any_physical","stamina_restore":0}'::jsonb, 3, null, 'Dreadmark', 'A chance to weaken the boss with a brief stagger.', 'items/item-047.svg'),
  ('Frostwake Greatsword of Quiet Thunder', 'weapon', 'Uncommon', 658, 'A small amount of health is restored on each trait trigger.', 'weapon', '{"attack_bonus":14,"strength":1,"dexterity":1}'::jsonb, '{"weapon_trait":"phoenix","proc_chance":0.3,"bonus_damage":0,"lifesteal":0.08,"stun_chance":0,"parry_bonus":0,"trigger_action":"any_physical","stamina_restore":0}'::jsonb, 3, null, 'Phoenix Temper', 'A small amount of health is restored on each trait trigger.', 'items/item-048.svg'),
  ('Stormcaller Greatsword of Quiet Thunder', 'weapon', 'Uncommon', 676, 'Arcane runes add a fixed burst of damage to weapon strikes.', 'weapon', '{"attack_bonus":14,"strength":1,"dexterity":2,"critical_bonus":0.045}'::jsonb, '{"weapon_trait":"rune_burst","proc_chance":0.4,"bonus_damage":30,"lifesteal":0,"stun_chance":0,"parry_bonus":0,"trigger_action":"any_physical","stamina_restore":0}'::jsonb, 3, null, 'Runebreaker', 'Arcane runes add a fixed burst of damage to weapon strikes.', 'items/item-049.svg'),
  ('Gravebloom Greatsword of Quiet Thunder', 'weapon', 'Rare', 1064, 'Successful parries restore a little health and improve defence.', 'weapon', '{"attack_bonus":17,"strength":2,"dexterity":3}'::jsonb, '{"weapon_trait":"guardian_oath","proc_chance":1.0,"bonus_damage":0,"lifesteal":0.05,"stun_chance":0,"parry_bonus":0.08,"trigger_action":"parry","stamina_restore":0}'::jsonb, 7, null, 'Oath of the Guardian', 'Successful parries restore a little health and improve defence.', 'items/item-050.svg'),
  ('Oathkeeper Greatsword of Quiet Thunder', 'weapon', 'Rare', 1082, 'Attacks have a chance to release a small fire burst, adding bonus damage.', 'weapon', '{"attack_bonus":17,"strength":2,"dexterity":1}'::jsonb, '{"weapon_trait":"elemental_burst","proc_chance":0.28,"bonus_damage":36,"lifesteal":0,"stun_chance":0,"parry_bonus":0,"trigger_action":"any_physical","stamina_restore":0}'::jsonb, 7, null, 'Emberwake', 'Attacks have a chance to release a small fire burst, adding bonus damage.', 'items/item-051.svg'),
  ('Moonfang Greatsword of Quiet Thunder', 'weapon', 'Rare', 1100, 'A successful trait trigger siphons a portion of damage back as hunter health.', 'weapon', '{"attack_bonus":17,"strength":2,"dexterity":2,"critical_bonus":0.06}'::jsonb, '{"weapon_trait":"lifesteal","proc_chance":0.35,"bonus_damage":0,"lifesteal":0.12,"stun_chance":0,"parry_bonus":0,"trigger_action":"any_physical","stamina_restore":0}'::jsonb, 7, null, 'Vampiric Edge', 'A successful trait trigger siphons a portion of damage back as hunter health.', 'items/item-052.svg'),
  ('Emberfall Greatsword of Quiet Thunder', 'weapon', 'Rare', 1118, 'A chance to add cold damage and interrupt the boss, cancelling its next attack.', 'weapon', '{"attack_bonus":17,"strength":2,"dexterity":3}'::jsonb, '{"weapon_trait":"frost_stun","proc_chance":0.22,"bonus_damage":22,"lifesteal":0,"stun_chance":0.18,"parry_bonus":0,"trigger_action":"any_physical","stamina_restore":0}'::jsonb, 7, null, 'Frostbind', 'A chance to add cold damage and interrupt the boss, cancelling its next attack.', 'items/item-053.svg'),
  ('Starforged Greatsword of Quiet Thunder', 'weapon', 'Rare', 1136, 'A chance to add lightning damage on physical attacks.', 'weapon', '{"attack_bonus":17,"strength":2,"dexterity":1}'::jsonb, '{"weapon_trait":"storm_proc","proc_chance":0.32,"bonus_damage":42,"lifesteal":0,"stun_chance":0,"parry_bonus":0,"trigger_action":"any_physical","stamina_restore":0}'::jsonb, 7, null, 'Stormcharge', 'A chance to add lightning damage on physical attacks.', 'items/item-054.svg'),
  ('Thornrend Greatsword of Quiet Thunder', 'weapon', 'Rare', 1154, 'A measured weapon stance improves the chance of a successful parry.', 'weapon', '{"attack_bonus":17,"strength":2,"dexterity":2,"critical_bonus":0.06}'::jsonb, '{"weapon_trait":"parry_mastery","proc_chance":1.0,"bonus_damage":0,"lifesteal":0,"stun_chance":0,"parry_bonus":0.12,"trigger_action":"parry","stamina_restore":0}'::jsonb, 7, null, 'Sentinel Rune', 'A measured weapon stance improves the chance of a successful parry.', 'items/item-055.svg'),
  ('Voidglass Greatsword of Quiet Thunder', 'weapon', 'Rare', 1172, 'A chance to add force damage to weapon strikes, with a stronger surge on heavy attacks.', 'weapon', '{"attack_bonus":17,"strength":2,"dexterity":3}'::jsonb, '{"weapon_trait":"soulrend","proc_chance":0.25,"bonus_damage":48,"lifesteal":0,"stun_chance":0,"parry_bonus":0,"trigger_action":"any_physical","stamina_restore":0}'::jsonb, 7, null, 'Soulrend', 'A chance to add force damage to weapon strikes, with a stronger surge on heavy attacks.', 'items/item-056.svg'),
  ('Ashen Greatsword of Quiet Thunder', 'weapon', 'Rare', 1190, 'Heavy attacks gain extra damage against powerful enemies.', 'weapon', '{"attack_bonus":17,"strength":2,"dexterity":1}'::jsonb, '{"weapon_trait":"giantbreaker","proc_chance":1.0,"bonus_damage":28,"lifesteal":0,"stun_chance":0,"parry_bonus":0,"trigger_action":"heavy_attack","stamina_restore":0}'::jsonb, 7, null, 'Giantbreaker', 'Heavy attacks gain extra damage against powerful enemies.', 'items/item-057.svg'),
  ('Runebound Greatsword of Quiet Thunder', 'weapon', 'Rare', 1208, 'Quick strikes have a chance to restore stamina after landing.', 'weapon', '{"attack_bonus":17,"strength":2,"dexterity":2,"critical_bonus":0.06}'::jsonb, '{"weapon_trait":"tempo","proc_chance":0.25,"bonus_damage":0,"lifesteal":0,"stun_chance":0,"parry_bonus":0,"trigger_action":"attack","stamina_restore":12}'::jsonb, 7, null, 'Duelist’s Tempo', 'Quick strikes have a chance to restore stamina after landing.', 'items/item-058.svg'),
  ('Wyrmcrest Greatsword of Quiet Thunder', 'weapon', 'Rare', 1226, 'A chance to weaken the boss with a brief stagger.', 'weapon', '{"attack_bonus":17,"strength":2,"dexterity":3}'::jsonb, '{"weapon_trait":"dreadmark","proc_chance":0.18,"bonus_damage":16,"lifesteal":0,"stun_chance":0.14,"parry_bonus":0,"trigger_action":"any_physical","stamina_restore":0}'::jsonb, 7, null, 'Dreadmark', 'A chance to weaken the boss with a brief stagger.', 'items/item-059.svg'),
  ('Duskborne Greatsword of Quiet Thunder', 'weapon', 'Rare', 1244, 'A small amount of health is restored on each trait trigger.', 'weapon', '{"attack_bonus":17,"strength":2,"dexterity":1}'::jsonb, '{"weapon_trait":"phoenix","proc_chance":0.3,"bonus_damage":0,"lifesteal":0.08,"stun_chance":0,"parry_bonus":0,"trigger_action":"any_physical","stamina_restore":0}'::jsonb, 7, null, 'Phoenix Temper', 'A small amount of health is restored on each trait trigger.', 'items/item-060.svg'),
  ('Ironveil Greatsword of Quiet Thunder', 'weapon', 'Rare', 1262, 'Arcane runes add a fixed burst of damage to weapon strikes.', 'weapon', '{"attack_bonus":17,"strength":2,"dexterity":2,"critical_bonus":0.06}'::jsonb, '{"weapon_trait":"rune_burst","proc_chance":0.4,"bonus_damage":30,"lifesteal":0,"stun_chance":0,"parry_bonus":0,"trigger_action":"any_physical","stamina_restore":0}'::jsonb, 7, null, 'Runebreaker', 'Arcane runes add a fixed burst of damage to weapon strikes.', 'items/item-061.svg'),
  ('Sunbreak Greatsword of Quiet Thunder', 'weapon', 'Rare', 1280, 'Successful parries restore a little health and improve defence.', 'weapon', '{"attack_bonus":17,"strength":2,"dexterity":3}'::jsonb, '{"weapon_trait":"guardian_oath","proc_chance":1.0,"bonus_damage":0,"lifesteal":0.05,"stun_chance":0,"parry_bonus":0.08,"trigger_action":"parry","stamina_restore":0}'::jsonb, 7, null, 'Oath of the Guardian', 'Successful parries restore a little health and improve defence.', 'items/item-062.svg'),
  ('Nightveil Greatsword of Quiet Thunder', 'weapon', 'Epic', 2098, 'Attacks have a chance to release a small fire burst, adding bonus damage.', 'weapon', '{"attack_bonus":24,"strength":3,"dexterity":1}'::jsonb, '{"weapon_trait":"elemental_burst","proc_chance":0.28,"bonus_damage":36,"lifesteal":0,"stun_chance":0,"parry_bonus":0,"trigger_action":"any_physical","stamina_restore":0}'::jsonb, 13, null, 'Emberwake', 'Attacks have a chance to release a small fire burst, adding bonus damage.', 'items/item-063.svg'),
  ('Kingsbane Greatsword of Quiet Thunder', 'weapon', 'Epic', 2116, 'A successful trait trigger siphons a portion of damage back as hunter health.', 'weapon', '{"attack_bonus":24,"strength":3,"dexterity":2,"critical_bonus":0.09}'::jsonb, '{"weapon_trait":"lifesteal","proc_chance":0.35,"bonus_damage":0,"lifesteal":0.12,"stun_chance":0,"parry_bonus":0,"trigger_action":"any_physical","stamina_restore":0}'::jsonb, 14, null, 'Vampiric Edge', 'A successful trait trigger siphons a portion of damage back as hunter health.', 'items/item-064.svg'),
  ('Riftwalker Greatsword of Quiet Thunder', 'weapon', 'Epic', 2134, 'A chance to add cold damage and interrupt the boss, cancelling its next attack.', 'weapon', '{"attack_bonus":24,"strength":3,"dexterity":3}'::jsonb, '{"weapon_trait":"frost_stun","proc_chance":0.22,"bonus_damage":22,"lifesteal":0,"stun_chance":0.18,"parry_bonus":0,"trigger_action":"any_physical","stamina_restore":0}'::jsonb, 15, null, 'Frostbind', 'A chance to add cold damage and interrupt the boss, cancelling its next attack.', 'items/item-065.svg'),
  ('Bloodsong Greatsword of Quiet Thunder', 'weapon', 'Epic', 2152, 'A chance to add lightning damage on physical attacks.', 'weapon', '{"attack_bonus":24,"strength":3,"dexterity":1}'::jsonb, '{"weapon_trait":"storm_proc","proc_chance":0.32,"bonus_damage":42,"lifesteal":0,"stun_chance":0,"parry_bonus":0,"trigger_action":"any_physical","stamina_restore":0}'::jsonb, 16, null, 'Stormcharge', 'A chance to add lightning damage on physical attacks.', 'items/item-066.svg'),
  ('Dawnfire Warhammer of the Deep Vault', 'weapon', 'Epic', 2170, 'A measured weapon stance improves the chance of a successful parry.', 'weapon', '{"attack_bonus":24,"strength":3,"dexterity":2,"critical_bonus":0.09}'::jsonb, '{"weapon_trait":"parry_mastery","proc_chance":1.0,"bonus_damage":0,"lifesteal":0,"stun_chance":0,"parry_bonus":0.12,"trigger_action":"parry","stamina_restore":0}'::jsonb, 13, null, 'Sentinel Rune', 'A measured weapon stance improves the chance of a successful parry.', 'items/item-067.svg'),
  ('Frostwake Warhammer of the Deep Vault', 'weapon', 'Epic', 2188, 'A chance to add force damage to weapon strikes, with a stronger surge on heavy attacks.', 'weapon', '{"attack_bonus":24,"strength":3,"dexterity":3}'::jsonb, '{"weapon_trait":"soulrend","proc_chance":0.25,"bonus_damage":48,"lifesteal":0,"stun_chance":0,"parry_bonus":0,"trigger_action":"any_physical","stamina_restore":0}'::jsonb, 14, null, 'Soulrend', 'A chance to add force damage to weapon strikes, with a stronger surge on heavy attacks.', 'items/item-068.svg'),
  ('Stormcaller Warhammer of the Deep Vault', 'weapon', 'Epic', 2206, 'Heavy attacks gain extra damage against powerful enemies.', 'weapon', '{"attack_bonus":24,"strength":3,"dexterity":1}'::jsonb, '{"weapon_trait":"giantbreaker","proc_chance":1.0,"bonus_damage":28,"lifesteal":0,"stun_chance":0,"parry_bonus":0,"trigger_action":"heavy_attack","stamina_restore":0}'::jsonb, 15, null, 'Giantbreaker', 'Heavy attacks gain extra damage against powerful enemies.', 'items/item-069.svg'),
  ('Gravebloom Warhammer of the Deep Vault', 'weapon', 'Epic', 2224, 'Quick strikes have a chance to restore stamina after landing.', 'weapon', '{"attack_bonus":24,"strength":3,"dexterity":2,"critical_bonus":0.09}'::jsonb, '{"weapon_trait":"tempo","proc_chance":0.25,"bonus_damage":0,"lifesteal":0,"stun_chance":0,"parry_bonus":0,"trigger_action":"attack","stamina_restore":12}'::jsonb, 16, null, 'Duelist’s Tempo', 'Quick strikes have a chance to restore stamina after landing.', 'items/item-070.svg'),
  ('Oathkeeper Warhammer of the Deep Vault', 'weapon', 'Epic', 2242, 'A chance to weaken the boss with a brief stagger.', 'weapon', '{"attack_bonus":24,"strength":3,"dexterity":3}'::jsonb, '{"weapon_trait":"dreadmark","proc_chance":0.18,"bonus_damage":16,"lifesteal":0,"stun_chance":0.14,"parry_bonus":0,"trigger_action":"any_physical","stamina_restore":0}'::jsonb, 13, null, 'Dreadmark', 'A chance to weaken the boss with a brief stagger.', 'items/item-071.svg'),
  ('Moonfang Warhammer of the Deep Vault', 'weapon', 'Epic', 2260, 'A small amount of health is restored on each trait trigger.', 'weapon', '{"attack_bonus":24,"strength":3,"dexterity":1}'::jsonb, '{"weapon_trait":"phoenix","proc_chance":0.3,"bonus_damage":0,"lifesteal":0.08,"stun_chance":0,"parry_bonus":0,"trigger_action":"any_physical","stamina_restore":0}'::jsonb, 14, null, 'Phoenix Temper', 'A small amount of health is restored on each trait trigger.', 'items/item-072.svg'),
  ('Emberfall Warhammer of the Deep Vault', 'weapon', 'Epic', 2278, 'Arcane runes add a fixed burst of damage to weapon strikes.', 'weapon', '{"attack_bonus":24,"strength":3,"dexterity":2,"critical_bonus":0.09}'::jsonb, '{"weapon_trait":"rune_burst","proc_chance":0.4,"bonus_damage":30,"lifesteal":0,"stun_chance":0,"parry_bonus":0,"trigger_action":"any_physical","stamina_restore":0}'::jsonb, 15, null, 'Runebreaker', 'Arcane runes add a fixed burst of damage to weapon strikes.', 'items/item-073.svg'),
  ('Starforged Warhammer of the Deep Vault', 'weapon', 'Legendary', 4246, 'Successful parries restore a little health and improve defence.', 'weapon', '{"attack_bonus":30,"strength":4,"dexterity":3}'::jsonb, '{"weapon_trait":"guardian_oath","proc_chance":1.0,"bonus_damage":0,"lifesteal":0.05,"stun_chance":0,"parry_bonus":0.08,"trigger_action":"parry","stamina_restore":0}'::jsonb, 24, null, 'Oath of the Guardian', 'Successful parries restore a little health and improve defence.', 'items/item-074.svg'),
  ('Thornrend Warhammer of the Deep Vault', 'weapon', 'Legendary', 4264, 'Attacks have a chance to release a small fire burst, adding bonus damage.', 'weapon', '{"attack_bonus":30,"strength":4,"dexterity":1}'::jsonb, '{"weapon_trait":"elemental_burst","proc_chance":0.28,"bonus_damage":36,"lifesteal":0,"stun_chance":0,"parry_bonus":0,"trigger_action":"any_physical","stamina_restore":0}'::jsonb, 21, null, 'Emberwake', 'Attacks have a chance to release a small fire burst, adding bonus damage.', 'items/item-075.svg'),
  ('Voidglass Warhammer of the Deep Vault', 'weapon', 'Legendary', 4282, 'A successful trait trigger siphons a portion of damage back as hunter health.', 'weapon', '{"attack_bonus":30,"strength":4,"dexterity":2,"critical_bonus":0.12}'::jsonb, '{"weapon_trait":"lifesteal","proc_chance":0.35,"bonus_damage":0,"lifesteal":0.12,"stun_chance":0,"parry_bonus":0,"trigger_action":"any_physical","stamina_restore":0}'::jsonb, 22, null, 'Vampiric Edge', 'A successful trait trigger siphons a portion of damage back as hunter health.', 'items/item-076.svg'),
  ('Ashen Warhammer of the Deep Vault', 'weapon', 'Legendary', 4300, 'A chance to add cold damage and interrupt the boss, cancelling its next attack.', 'weapon', '{"attack_bonus":30,"strength":4,"dexterity":3}'::jsonb, '{"weapon_trait":"frost_stun","proc_chance":0.22,"bonus_damage":22,"lifesteal":0,"stun_chance":0.18,"parry_bonus":0,"trigger_action":"any_physical","stamina_restore":0}'::jsonb, 23, null, 'Frostbind', 'A chance to add cold damage and interrupt the boss, cancelling its next attack.', 'items/item-077.svg'),
  ('Runebound Warhammer of the Deep Vault', 'weapon', 'Legendary', 4318, 'A chance to add lightning damage on physical attacks.', 'weapon', '{"attack_bonus":30,"strength":4,"dexterity":1}'::jsonb, '{"weapon_trait":"storm_proc","proc_chance":0.32,"bonus_damage":42,"lifesteal":0,"stun_chance":0,"parry_bonus":0,"trigger_action":"any_physical","stamina_restore":0}'::jsonb, 24, null, 'Stormcharge', 'A chance to add lightning damage on physical attacks.', 'items/item-078.svg'),
  ('Wyrmcrest Warhammer of the Deep Vault', 'weapon', 'Legendary', 4336, 'A measured weapon stance improves the chance of a successful parry.', 'weapon', '{"attack_bonus":30,"strength":4,"dexterity":2,"critical_bonus":0.12}'::jsonb, '{"weapon_trait":"parry_mastery","proc_chance":1.0,"bonus_damage":0,"lifesteal":0,"stun_chance":0,"parry_bonus":0.12,"trigger_action":"parry","stamina_restore":0}'::jsonb, 21, null, 'Sentinel Rune', 'A measured weapon stance improves the chance of a successful parry.', 'items/item-079.svg'),
  ('Duskborne Warhammer of the Deep Vault', 'weapon', 'Legendary', 4354, 'A chance to add force damage to weapon strikes, with a stronger surge on heavy attacks.', 'weapon', '{"attack_bonus":30,"strength":4,"dexterity":3}'::jsonb, '{"weapon_trait":"soulrend","proc_chance":0.25,"bonus_damage":48,"lifesteal":0,"stun_chance":0,"parry_bonus":0,"trigger_action":"any_physical","stamina_restore":0}'::jsonb, 22, null, 'Soulrend', 'A chance to add force damage to weapon strikes, with a stronger surge on heavy attacks.', 'items/item-080.svg'),
  ('Ironveil Warhammer of the Deep Vault', 'weapon', 'Legendary', 4372, 'Heavy attacks gain extra damage against powerful enemies.', 'weapon', '{"attack_bonus":30,"strength":4,"dexterity":1}'::jsonb, '{"weapon_trait":"giantbreaker","proc_chance":1.0,"bonus_damage":28,"lifesteal":0,"stun_chance":0,"parry_bonus":0,"trigger_action":"heavy_attack","stamina_restore":0}'::jsonb, 23, null, 'Giantbreaker', 'Heavy attacks gain extra damage against powerful enemies.', 'items/item-081.svg'),
  ('Sunbreak Warhammer of the Deep Vault', 'weapon', 'Legendary', 4390, 'Quick strikes have a chance to restore stamina after landing.', 'weapon', '{"attack_bonus":30,"strength":4,"dexterity":2,"critical_bonus":0.12}'::jsonb, '{"weapon_trait":"tempo","proc_chance":0.25,"bonus_damage":0,"lifesteal":0,"stun_chance":0,"parry_bonus":0,"trigger_action":"attack","stamina_restore":12}'::jsonb, 24, null, 'Duelist’s Tempo', 'Quick strikes have a chance to restore stamina after landing.', 'items/item-082.svg'),
  ('Nightveil Warhammer of the Deep Vault', 'weapon', 'Mythic', 8608, 'A chance to weaken the boss with a brief stagger.', 'weapon', '{"attack_bonus":40,"strength":5,"dexterity":3}'::jsonb, '{"weapon_trait":"dreadmark","proc_chance":0.18,"bonus_damage":16,"lifesteal":0,"stun_chance":0.14,"parry_bonus":0,"trigger_action":"any_physical","stamina_restore":0}'::jsonb, 30, null, 'Dreadmark', 'A chance to weaken the boss with a brief stagger.', 'items/item-083.svg'),
  ('Kingsbane Warhammer of the Deep Vault', 'weapon', 'Mythic', 8626, 'A small amount of health is restored on each trait trigger.', 'weapon', '{"attack_bonus":40,"strength":5,"dexterity":1}'::jsonb, '{"weapon_trait":"phoenix","proc_chance":0.3,"bonus_damage":0,"lifesteal":0.08,"stun_chance":0,"parry_bonus":0,"trigger_action":"any_physical","stamina_restore":0}'::jsonb, 31, null, 'Phoenix Temper', 'A small amount of health is restored on each trait trigger.', 'items/item-084.svg'),
  ('Riftwalker Warhammer of the Deep Vault', 'weapon', 'Mythic', 8644, 'Arcane runes add a fixed burst of damage to weapon strikes.', 'weapon', '{"attack_bonus":40,"strength":5,"dexterity":2,"critical_bonus":0.165}'::jsonb, '{"weapon_trait":"rune_burst","proc_chance":0.4,"bonus_damage":30,"lifesteal":0,"stun_chance":0,"parry_bonus":0,"trigger_action":"any_physical","stamina_restore":0}'::jsonb, 32, null, 'Runebreaker', 'Arcane runes add a fixed burst of damage to weapon strikes.', 'items/item-085.svg'),
  ('Bloodsong Warhammer of the Deep Vault', 'weapon', 'Mythic', 8662, 'Successful parries restore a little health and improve defence.', 'weapon', '{"attack_bonus":40,"strength":5,"dexterity":3}'::jsonb, '{"weapon_trait":"guardian_oath","proc_chance":1.0,"bonus_damage":0,"lifesteal":0.05,"stun_chance":0,"parry_bonus":0.08,"trigger_action":"parry","stamina_restore":0}'::jsonb, 33, null, 'Oath of the Guardian', 'Successful parries restore a little health and improve defence.', 'items/item-086.svg'),
  ('Warden Cuirass of the Stoneheart', 'armor', 'Common', 190, 'Tank-aligned armour built for hunters who favour tank tactics. Its enchanted weave reinforces chest protection.', 'chest', '{"defence":10,"vitality":2,"discipline":1}'::jsonb, '{}'::jsonb, 1, 'Tank', null, null, 'items/item-087.svg'),
  ('Duskrunner Cuirass of the Stoneheart', 'armor', 'Common', 204, 'Assassin-aligned armour built for hunters who favour assassin tactics. Its enchanted weave reinforces head protection.', 'head', '{"defence":10,"agility":2,"dexterity":1}'::jsonb, '{}'::jsonb, 1, 'Assassin', null, null, 'items/item-088.svg'),
  ('Runic Cuirass of the Stoneheart', 'armor', 'Common', 218, 'Healer-aligned armour built for hunters who favour healer tactics. Its enchanted weave reinforces legs protection.', 'legs', '{"defence":10,"intelligence":2,"focus":1,"magic_resist":0.02}'::jsonb, '{}'::jsonb, 1, 'Healer', null, null, 'items/item-089.svg'),
  ('Bastion Cuirass of the Stoneheart', 'armor', 'Common', 232, 'Warrior-aligned armour built for hunters who favour warrior tactics. Its enchanted weave reinforces hands protection.', 'hands', '{"defence":10,"strength":2,"vitality":1}'::jsonb, '{}'::jsonb, 1, 'Warrior', null, null, 'items/item-090.svg'),
  ('Gale Cuirass of the Stoneheart', 'armor', 'Common', 246, 'Mage-aligned armour built for hunters who favour mage tactics. Its enchanted weave reinforces offhand protection.', 'offhand', '{"defence":10,"intelligence":2,"focus":2}'::jsonb, '{}'::jsonb, 1, 'Mage', null, null, 'items/item-091.svg'),
  ('Ashguard Cuirass of the Stoneheart', 'armor', 'Common', 260, 'Tank-aligned armour built for hunters who favour tank tactics. Its enchanted weave reinforces head protection.', 'head', '{"defence":10,"vitality":2,"discipline":1}'::jsonb, '{}'::jsonb, 1, 'Tank', null, null, 'items/item-092.svg'),
  ('Moonlit Cuirass of the Stoneheart', 'armor', 'Common', 274, 'Assassin-aligned armour built for hunters who favour assassin tactics. Its enchanted weave reinforces legs protection.', 'legs', '{"defence":10,"agility":2,"dexterity":1}'::jsonb, '{}'::jsonb, 1, 'Assassin', null, null, 'items/item-093.svg'),
  ('Dragonhide Cuirass of the Stoneheart', 'armor', 'Common', 288, 'Healer-aligned armour built for hunters who favour healer tactics. Its enchanted weave reinforces hands protection.', 'hands', '{"defence":10,"intelligence":2,"focus":1,"magic_resist":0.02}'::jsonb, '{}'::jsonb, 1, 'Healer', null, null, 'items/item-094.svg'),
  ('Gravesteel Cuirass of the Stoneheart', 'armor', 'Common', 302, 'Warrior-aligned armour built for hunters who favour warrior tactics. Its enchanted weave reinforces offhand protection.', 'offhand', '{"defence":10,"strength":2,"vitality":1}'::jsonb, '{}'::jsonb, 1, 'Warrior', null, null, 'items/item-095.svg'),
  ('Starweave Cuirass of the Stoneheart', 'armor', 'Common', 316, 'Mage-aligned armour built for hunters who favour mage tactics. Its enchanted weave reinforces chest protection.', 'chest', '{"defence":10,"intelligence":2,"focus":2}'::jsonb, '{}'::jsonb, 1, 'Mage', null, null, 'items/item-096.svg'),
  ('Oathbound Cuirass of the Stoneheart', 'armor', 'Uncommon', 470, 'Tank-aligned armour built for hunters who favour tank tactics. Its enchanted weave reinforces legs protection.', 'legs', '{"defence":13,"vitality":3,"discipline":1}'::jsonb, '{}'::jsonb, 3, 'Tank', null, null, 'items/item-097.svg'),
  ('Warden Warplate of the Stoneheart', 'armor', 'Uncommon', 484, 'Assassin-aligned armour built for hunters who favour assassin tactics. Its enchanted weave reinforces hands protection.', 'hands', '{"defence":13,"agility":3,"dexterity":1}'::jsonb, '{}'::jsonb, 3, 'Assassin', null, null, 'items/item-098.svg'),
  ('Duskrunner Warplate of the Stoneheart', 'armor', 'Uncommon', 498, 'Healer-aligned armour built for hunters who favour healer tactics. Its enchanted weave reinforces offhand protection.', 'offhand', '{"defence":13,"intelligence":3,"focus":1,"magic_resist":0.03}'::jsonb, '{}'::jsonb, 3, 'Healer', null, null, 'items/item-099.svg'),
  ('Runic Warplate of the Stoneheart', 'armor', 'Uncommon', 512, 'Warrior-aligned armour built for hunters who favour warrior tactics. Its enchanted weave reinforces chest protection.', 'chest', '{"defence":13,"strength":3,"vitality":1}'::jsonb, '{}'::jsonb, 3, 'Warrior', null, null, 'items/item-100.svg'),
  ('Bastion Warplate of the Stoneheart', 'armor', 'Uncommon', 526, 'Mage-aligned armour built for hunters who favour mage tactics. Its enchanted weave reinforces head protection.', 'head', '{"defence":13,"intelligence":3,"focus":2}'::jsonb, '{}'::jsonb, 3, 'Mage', null, null, 'items/item-101.svg'),
  ('Gale Warplate of the Stoneheart', 'armor', 'Uncommon', 540, 'Tank-aligned armour built for hunters who favour tank tactics. Its enchanted weave reinforces hands protection.', 'hands', '{"defence":13,"vitality":3,"discipline":1}'::jsonb, '{}'::jsonb, 3, 'Tank', null, null, 'items/item-102.svg'),
  ('Ashguard Warplate of the Stoneheart', 'armor', 'Uncommon', 554, 'Assassin-aligned armour built for hunters who favour assassin tactics. Its enchanted weave reinforces offhand protection.', 'offhand', '{"defence":13,"agility":3,"dexterity":1}'::jsonb, '{}'::jsonb, 3, 'Assassin', null, null, 'items/item-103.svg'),
  ('Moonlit Warplate of the Stoneheart', 'armor', 'Uncommon', 568, 'Healer-aligned armour built for hunters who favour healer tactics. Its enchanted weave reinforces chest protection.', 'chest', '{"defence":13,"intelligence":3,"focus":1,"magic_resist":0.03}'::jsonb, '{}'::jsonb, 3, 'Healer', null, null, 'items/item-104.svg'),
  ('Dragonhide Warplate of the Stoneheart', 'armor', 'Uncommon', 582, 'Warrior-aligned armour built for hunters who favour warrior tactics. Its enchanted weave reinforces head protection.', 'head', '{"defence":13,"strength":3,"vitality":1}'::jsonb, '{}'::jsonb, 3, 'Warrior', null, null, 'items/item-105.svg'),
  ('Gravesteel Warplate of the Stoneheart', 'armor', 'Uncommon', 596, 'Mage-aligned armour built for hunters who favour mage tactics. Its enchanted weave reinforces legs protection.', 'legs', '{"defence":13,"intelligence":3,"focus":2}'::jsonb, '{}'::jsonb, 3, 'Mage', null, null, 'items/item-106.svg'),
  ('Starweave Warplate of the Stoneheart', 'armor', 'Uncommon', 610, 'Tank-aligned armour built for hunters who favour tank tactics. Its enchanted weave reinforces offhand protection.', 'offhand', '{"defence":13,"vitality":3,"discipline":1}'::jsonb, '{}'::jsonb, 3, 'Tank', null, null, 'items/item-107.svg'),
  ('Oathbound Warplate of the Stoneheart', 'armor', 'Rare', 994, 'Assassin-aligned armour built for hunters who favour assassin tactics. Its enchanted weave reinforces chest protection.', 'chest', '{"defence":16,"agility":4,"dexterity":1}'::jsonb, '{}'::jsonb, 7, 'Assassin', null, null, 'items/item-108.svg'),
  ('Warden Scale Vest of the Stoneheart', 'armor', 'Rare', 1008, 'Healer-aligned armour built for hunters who favour healer tactics. Its enchanted weave reinforces head protection.', 'head', '{"defence":16,"intelligence":4,"focus":1,"magic_resist":0.04}'::jsonb, '{}'::jsonb, 7, 'Healer', null, null, 'items/item-109.svg'),
  ('Duskrunner Scale Vest of the Stoneheart', 'armor', 'Rare', 1022, 'Warrior-aligned armour built for hunters who favour warrior tactics. Its enchanted weave reinforces legs protection.', 'legs', '{"defence":16,"strength":4,"vitality":1}'::jsonb, '{}'::jsonb, 7, 'Warrior', null, null, 'items/item-110.svg'),
  ('Runic Scale Vest of the Stoneheart', 'armor', 'Rare', 1036, 'Mage-aligned armour built for hunters who favour mage tactics. Its enchanted weave reinforces hands protection.', 'hands', '{"defence":16,"intelligence":4,"focus":2}'::jsonb, '{}'::jsonb, 7, 'Mage', null, null, 'items/item-111.svg'),
  ('Bastion Scale Vest of the Stoneheart', 'armor', 'Rare', 1050, 'Tank-aligned armour built for hunters who favour tank tactics. Its enchanted weave reinforces chest protection.', 'chest', '{"defence":16,"vitality":4,"discipline":1}'::jsonb, '{}'::jsonb, 7, 'Tank', null, null, 'items/item-112.svg'),
  ('Gale Scale Vest of the Stoneheart', 'armor', 'Rare', 1064, 'Assassin-aligned armour built for hunters who favour assassin tactics. Its enchanted weave reinforces head protection.', 'head', '{"defence":16,"agility":4,"dexterity":1}'::jsonb, '{}'::jsonb, 7, 'Assassin', null, null, 'items/item-113.svg'),
  ('Ashguard Scale Vest of the Stoneheart', 'armor', 'Rare', 1078, 'Healer-aligned armour built for hunters who favour healer tactics. Its enchanted weave reinforces legs protection.', 'legs', '{"defence":16,"intelligence":4,"focus":1,"magic_resist":0.04}'::jsonb, '{}'::jsonb, 7, 'Healer', null, null, 'items/item-114.svg'),
  ('Moonlit Scale Vest of the Stoneheart', 'armor', 'Rare', 1092, 'Warrior-aligned armour built for hunters who favour warrior tactics. Its enchanted weave reinforces hands protection.', 'hands', '{"defence":16,"strength":4,"vitality":1}'::jsonb, '{}'::jsonb, 7, 'Warrior', null, null, 'items/item-115.svg'),
  ('Dragonhide Scale Vest of the Stoneheart', 'armor', 'Rare', 1106, 'Mage-aligned armour built for hunters who favour mage tactics. Its enchanted weave reinforces offhand protection.', 'offhand', '{"defence":16,"intelligence":4,"focus":2}'::jsonb, '{}'::jsonb, 7, 'Mage', null, null, 'items/item-116.svg'),
  ('Gravesteel Scale Vest of the Stoneheart', 'armor', 'Rare', 1120, 'Tank-aligned armour built for hunters who favour tank tactics. Its enchanted weave reinforces head protection.', 'head', '{"defence":16,"vitality":4,"discipline":1}'::jsonb, '{}'::jsonb, 7, 'Tank', null, null, 'items/item-117.svg'),
  ('Starweave Scale Vest of the Stoneheart', 'armor', 'Rare', 1134, 'Assassin-aligned armour built for hunters who favour assassin tactics. Its enchanted weave reinforces legs protection.', 'legs', '{"defence":16,"agility":4,"dexterity":1}'::jsonb, '{}'::jsonb, 7, 'Assassin', null, null, 'items/item-118.svg'),
  ('Oathbound Scale Vest of the Stoneheart', 'armor', 'Rare', 1148, 'Healer-aligned armour built for hunters who favour healer tactics. Its enchanted weave reinforces hands protection.', 'hands', '{"defence":16,"intelligence":4,"focus":1,"magic_resist":0.04}'::jsonb, '{}'::jsonb, 7, 'Healer', null, null, 'items/item-119.svg'),
  ('Warden Mantle of the Stoneheart', 'armor', 'Epic', 1962, 'Warrior-aligned armour built for hunters who favour warrior tactics. Its enchanted weave reinforces offhand protection.', 'offhand', '{"defence":22,"strength":6,"vitality":1}'::jsonb, '{}'::jsonb, 13, 'Warrior', null, null, 'items/item-120.svg'),
  ('Duskrunner Mantle of the Stoneheart', 'armor', 'Epic', 1976, 'Mage-aligned armour built for hunters who favour mage tactics. Its enchanted weave reinforces chest protection.', 'chest', '{"defence":22,"intelligence":6,"focus":2}'::jsonb, '{}'::jsonb, 14, 'Mage', null, null, 'items/item-121.svg'),
  ('Runic Mantle of the Stoneheart', 'armor', 'Epic', 1990, 'Tank-aligned armour built for hunters who favour tank tactics. Its enchanted weave reinforces legs protection.', 'legs', '{"defence":22,"vitality":6,"discipline":1}'::jsonb, '{}'::jsonb, 15, 'Tank', null, null, 'items/item-122.svg'),
  ('Bastion Mantle of the Stoneheart', 'armor', 'Epic', 2004, 'Assassin-aligned armour built for hunters who favour assassin tactics. Its enchanted weave reinforces hands protection.', 'hands', '{"defence":22,"agility":6,"dexterity":1}'::jsonb, '{}'::jsonb, 13, 'Assassin', null, null, 'items/item-123.svg'),
  ('Gale Mantle of the Stoneheart', 'armor', 'Epic', 2018, 'Healer-aligned armour built for hunters who favour healer tactics. Its enchanted weave reinforces offhand protection.', 'offhand', '{"defence":22,"intelligence":6,"focus":1,"magic_resist":0.06}'::jsonb, '{}'::jsonb, 14, 'Healer', null, null, 'items/item-124.svg'),
  ('Ashguard Mantle of the Stoneheart', 'armor', 'Epic', 2032, 'Warrior-aligned armour built for hunters who favour warrior tactics. Its enchanted weave reinforces chest protection.', 'chest', '{"defence":22,"strength":6,"vitality":1}'::jsonb, '{}'::jsonb, 15, 'Warrior', null, null, 'items/item-125.svg'),
  ('Moonlit Mantle of the Stoneheart', 'armor', 'Epic', 2046, 'Mage-aligned armour built for hunters who favour mage tactics. Its enchanted weave reinforces head protection.', 'head', '{"defence":22,"intelligence":6,"focus":2}'::jsonb, '{}'::jsonb, 13, 'Mage', null, null, 'items/item-126.svg'),
  ('Dragonhide Mantle of the Stoneheart', 'armor', 'Epic', 2060, 'Tank-aligned armour built for hunters who favour tank tactics. Its enchanted weave reinforces hands protection.', 'hands', '{"defence":22,"vitality":6,"discipline":1}'::jsonb, '{}'::jsonb, 14, 'Tank', null, null, 'items/item-127.svg'),
  ('Gravesteel Mantle of the Stoneheart', 'armor', 'Epic', 2074, 'Assassin-aligned armour built for hunters who favour assassin tactics. Its enchanted weave reinforces offhand protection.', 'offhand', '{"defence":22,"agility":6,"dexterity":1}'::jsonb, '{}'::jsonb, 15, 'Assassin', null, null, 'items/item-128.svg'),
  ('Starweave Mantle of the Stoneheart', 'armor', 'Epic', 2088, 'Healer-aligned armour built for hunters who favour healer tactics. Its enchanted weave reinforces chest protection.', 'chest', '{"defence":22,"intelligence":6,"focus":1,"magic_resist":0.06}'::jsonb, '{}'::jsonb, 13, 'Healer', null, null, 'items/item-129.svg'),
  ('Oathbound Mantle of the Stoneheart', 'armor', 'Legendary', 4052, 'Warrior-aligned armour built for hunters who favour warrior tactics. Its enchanted weave reinforces head protection.', 'head', '{"defence":28,"strength":8,"vitality":1}'::jsonb, '{}'::jsonb, 22, 'Warrior', null, null, 'items/item-130.svg'),
  ('Warden Aegis Coat of the Stoneheart', 'armor', 'Legendary', 4066, 'Mage-aligned armour built for hunters who favour mage tactics. Its enchanted weave reinforces legs protection.', 'legs', '{"defence":28,"intelligence":8,"focus":2}'::jsonb, '{}'::jsonb, 23, 'Mage', null, null, 'items/item-131.svg'),
  ('Duskrunner Aegis Coat of the Stoneheart', 'armor', 'Legendary', 4080, 'Tank-aligned armour built for hunters who favour tank tactics. Its enchanted weave reinforces offhand protection.', 'offhand', '{"defence":28,"vitality":8,"discipline":1}'::jsonb, '{}'::jsonb, 21, 'Tank', null, null, 'items/item-132.svg'),
  ('Runic Aegis Coat of the Stoneheart', 'armor', 'Legendary', 4094, 'Assassin-aligned armour built for hunters who favour assassin tactics. Its enchanted weave reinforces chest protection.', 'chest', '{"defence":28,"agility":8,"dexterity":1}'::jsonb, '{}'::jsonb, 22, 'Assassin', null, null, 'items/item-133.svg'),
  ('Bastion Aegis Coat of the Stoneheart', 'armor', 'Legendary', 4108, 'Healer-aligned armour built for hunters who favour healer tactics. Its enchanted weave reinforces head protection.', 'head', '{"defence":28,"intelligence":8,"focus":1,"magic_resist":0.08}'::jsonb, '{}'::jsonb, 23, 'Healer', null, null, 'items/item-134.svg'),
  ('Gale Aegis Coat of the Stoneheart', 'armor', 'Legendary', 4122, 'Warrior-aligned armour built for hunters who favour warrior tactics. Its enchanted weave reinforces legs protection.', 'legs', '{"defence":28,"strength":8,"vitality":1}'::jsonb, '{}'::jsonb, 21, 'Warrior', null, null, 'items/item-135.svg'),
  ('Ashguard Aegis Coat of the Stoneheart', 'armor', 'Legendary', 4136, 'Mage-aligned armour built for hunters who favour mage tactics. Its enchanted weave reinforces hands protection.', 'hands', '{"defence":28,"intelligence":8,"focus":2}'::jsonb, '{}'::jsonb, 22, 'Mage', null, null, 'items/item-136.svg'),
  ('Moonlit Aegis Coat of the Stoneheart', 'armor', 'Legendary', 4150, 'Tank-aligned armour built for hunters who favour tank tactics. Its enchanted weave reinforces chest protection.', 'chest', '{"defence":28,"vitality":8,"discipline":1}'::jsonb, '{}'::jsonb, 23, 'Tank', null, null, 'items/item-137.svg'),
  ('Dragonhide Aegis Coat of the Stoneheart', 'armor', 'Mythic', 8364, 'Assassin-aligned armour built for hunters who favour assassin tactics. Its enchanted weave reinforces head protection.', 'head', '{"defence":37,"agility":11,"dexterity":1}'::jsonb, '{}'::jsonb, 30, 'Assassin', null, null, 'items/item-138.svg'),
  ('Gravesteel Aegis Coat of the Stoneheart', 'armor', 'Mythic', 8378, 'Healer-aligned armour built for hunters who favour healer tactics. Its enchanted weave reinforces legs protection.', 'legs', '{"defence":37,"intelligence":11,"focus":1,"magic_resist":0.11}'::jsonb, '{}'::jsonb, 31, 'Healer', null, null, 'items/item-139.svg'),
  ('Starweave Aegis Coat of the Stoneheart', 'armor', 'Mythic', 8392, 'Warrior-aligned armour built for hunters who favour warrior tactics. Its enchanted weave reinforces hands protection.', 'hands', '{"defence":37,"strength":11,"vitality":1}'::jsonb, '{}'::jsonb, 32, 'Warrior', null, null, 'items/item-140.svg'),
  ('Oathbound Aegis Coat of the Stoneheart', 'armor', 'Mythic', 8406, 'Mage-aligned armour built for hunters who favour mage tactics. Its enchanted weave reinforces offhand protection.', 'offhand', '{"defence":37,"intelligence":11,"focus":2}'::jsonb, '{}'::jsonb, 30, 'Mage', null, null, 'items/item-141.svg'),
  ('Sable Signet of Resolve', 'accessory', 'Common', 220, 'A finely crafted hunter relic carrying a quiet, persistent enchantment.', 'accessory_1', '{"focus":2,"intelligence":1}'::jsonb, '{}'::jsonb, 1, null, null, null, 'items/item-142.svg'),
  ('Astral Signet of Resolve', 'accessory', 'Common', 240, 'A finely crafted hunter relic carrying a quiet, persistent enchantment.', 'accessory_2', '{"agility":2,"dexterity":1}'::jsonb, '{}'::jsonb, 1, null, null, null, 'items/item-143.svg'),
  ('Ember Signet of Resolve', 'accessory', 'Common', 260, 'A finely crafted hunter relic carrying a quiet, persistent enchantment.', 'accessory_1', '{"vitality":2,"magic_resist":0.016}'::jsonb, '{}'::jsonb, 1, null, null, null, 'items/item-144.svg'),
  ('Verdant Signet of Resolve', 'accessory', 'Common', 280, 'A finely crafted hunter relic carrying a quiet, persistent enchantment.', 'accessory_2', '{"strength":2,"critical_bonus":0.02}'::jsonb, '{}'::jsonb, 1, null, null, null, 'items/item-145.svg'),
  ('Umbral Signet of Resolve', 'accessory', 'Common', 300, 'A finely crafted hunter relic carrying a quiet, persistent enchantment.', 'accessory_1', '{"focus":2,"intelligence":1}'::jsonb, '{}'::jsonb, 1, null, null, null, 'items/item-146.svg'),
  ('Runescribed Signet of Resolve', 'accessory', 'Common', 320, 'A finely crafted hunter relic carrying a quiet, persistent enchantment.', 'accessory_2', '{"agility":2,"dexterity":1}'::jsonb, '{}'::jsonb, 1, null, null, null, 'items/item-147.svg'),
  ('Tempest Signet of Resolve', 'accessory', 'Common', 340, 'A finely crafted hunter relic carrying a quiet, persistent enchantment.', 'accessory_1', '{"vitality":2,"magic_resist":0.016}'::jsonb, '{}'::jsonb, 1, null, null, null, 'items/item-148.svg'),
  ('Oracle Signet of Resolve', 'accessory', 'Uncommon', 500, 'A finely crafted hunter relic carrying a quiet, persistent enchantment.', 'accessory_2', '{"strength":3,"critical_bonus":0.03}'::jsonb, '{}'::jsonb, 3, null, null, null, 'items/item-149.svg'),
  ('Vigilant Signet of Resolve', 'accessory', 'Uncommon', 520, 'A finely crafted hunter relic carrying a quiet, persistent enchantment.', 'accessory_1', '{"focus":3,"intelligence":1}'::jsonb, '{}'::jsonb, 3, null, null, null, 'items/item-150.svg'),
  ('Hollow Signet of Resolve', 'accessory', 'Uncommon', 540, 'A finely crafted hunter relic carrying a quiet, persistent enchantment.', 'accessory_2', '{"agility":3,"dexterity":1}'::jsonb, '{}'::jsonb, 3, null, null, null, 'items/item-151.svg'),
  ('Sable Pendant of the Unseen', 'accessory', 'Uncommon', 560, 'A finely crafted hunter relic carrying a quiet, persistent enchantment.', 'accessory_1', '{"vitality":3,"magic_resist":0.024}'::jsonb, '{}'::jsonb, 3, null, null, null, 'items/item-152.svg'),
  ('Astral Pendant of the Unseen', 'accessory', 'Uncommon', 580, 'A finely crafted hunter relic carrying a quiet, persistent enchantment.', 'accessory_2', '{"strength":3,"critical_bonus":0.03}'::jsonb, '{}'::jsonb, 3, null, null, null, 'items/item-153.svg'),
  ('Ember Pendant of the Unseen', 'accessory', 'Uncommon', 600, 'A finely crafted hunter relic carrying a quiet, persistent enchantment.', 'accessory_1', '{"focus":3,"intelligence":1}'::jsonb, '{}'::jsonb, 3, null, null, null, 'items/item-154.svg'),
  ('Verdant Pendant of the Unseen', 'accessory', 'Uncommon', 620, 'A finely crafted hunter relic carrying a quiet, persistent enchantment.', 'accessory_2', '{"agility":3,"dexterity":1}'::jsonb, '{}'::jsonb, 3, null, null, null, 'items/item-155.svg'),
  ('Umbral Pendant of the Unseen', 'accessory', 'Uncommon', 640, 'A finely crafted hunter relic carrying a quiet, persistent enchantment.', 'accessory_1', '{"vitality":3,"magic_resist":0.024}'::jsonb, '{}'::jsonb, 3, null, null, null, 'items/item-156.svg'),
  ('Runescribed Pendant of the Unseen', 'accessory', 'Rare', 1030, 'A finely crafted hunter relic carrying a quiet, persistent enchantment.', 'accessory_2', '{"strength":4,"critical_bonus":0.04}'::jsonb, '{}'::jsonb, 7, null, null, null, 'items/item-157.svg'),
  ('Tempest Pendant of the Unseen', 'accessory', 'Rare', 1050, 'A finely crafted hunter relic carrying a quiet, persistent enchantment.', 'accessory_1', '{"focus":4,"intelligence":2}'::jsonb, '{}'::jsonb, 7, null, null, null, 'items/item-158.svg'),
  ('Oracle Pendant of the Unseen', 'accessory', 'Rare', 1070, 'A finely crafted hunter relic carrying a quiet, persistent enchantment.', 'accessory_2', '{"agility":4,"dexterity":1}'::jsonb, '{}'::jsonb, 7, null, null, null, 'items/item-159.svg'),
  ('Vigilant Pendant of the Unseen', 'accessory', 'Rare', 1090, 'A finely crafted hunter relic carrying a quiet, persistent enchantment.', 'accessory_1', '{"vitality":4,"magic_resist":0.032}'::jsonb, '{}'::jsonb, 7, null, null, null, 'items/item-160.svg'),
  ('Hollow Pendant of the Unseen', 'accessory', 'Rare', 1110, 'A finely crafted hunter relic carrying a quiet, persistent enchantment.', 'accessory_2', '{"strength":4,"critical_bonus":0.04}'::jsonb, '{}'::jsonb, 7, null, null, null, 'items/item-161.svg'),
  ('Sable Torque of Renewal', 'accessory', 'Rare', 1130, 'A finely crafted hunter relic carrying a quiet, persistent enchantment.', 'accessory_1', '{"focus":4,"intelligence":2}'::jsonb, '{}'::jsonb, 7, null, null, null, 'items/item-162.svg'),
  ('Astral Torque of Renewal', 'accessory', 'Rare', 1150, 'A finely crafted hunter relic carrying a quiet, persistent enchantment.', 'accessory_2', '{"agility":4,"dexterity":1}'::jsonb, '{}'::jsonb, 7, null, null, null, 'items/item-163.svg'),
  ('Ember Torque of Renewal', 'accessory', 'Rare', 1170, 'A finely crafted hunter relic carrying a quiet, persistent enchantment.', 'accessory_1', '{"vitality":4,"magic_resist":0.032}'::jsonb, '{}'::jsonb, 7, null, null, null, 'items/item-164.svg'),
  ('Verdant Torque of Renewal', 'accessory', 'Rare', 1190, 'A finely crafted hunter relic carrying a quiet, persistent enchantment.', 'accessory_2', '{"strength":4,"critical_bonus":0.04}'::jsonb, '{}'::jsonb, 7, null, null, null, 'items/item-165.svg'),
  ('Umbral Torque of Renewal', 'accessory', 'Epic', 2010, 'A finely crafted hunter relic carrying a quiet, persistent enchantment.', 'accessory_1', '{"focus":6,"intelligence":3}'::jsonb, '{}'::jsonb, 13, null, null, null, 'items/item-166.svg'),
  ('Runescribed Torque of Renewal', 'accessory', 'Epic', 2030, 'A finely crafted hunter relic carrying a quiet, persistent enchantment.', 'accessory_2', '{"agility":6,"dexterity":1}'::jsonb, '{}'::jsonb, 14, null, null, null, 'items/item-167.svg'),
  ('Tempest Torque of Renewal', 'accessory', 'Epic', 2050, 'A finely crafted hunter relic carrying a quiet, persistent enchantment.', 'accessory_1', '{"vitality":6,"magic_resist":0.048}'::jsonb, '{}'::jsonb, 15, null, null, null, 'items/item-168.svg'),
  ('Oracle Torque of Renewal', 'accessory', 'Epic', 2070, 'A finely crafted hunter relic carrying a quiet, persistent enchantment.', 'accessory_2', '{"strength":6,"critical_bonus":0.06}'::jsonb, '{}'::jsonb, 13, null, null, null, 'items/item-169.svg'),
  ('Vigilant Torque of Renewal', 'accessory', 'Epic', 2090, 'A finely crafted hunter relic carrying a quiet, persistent enchantment.', 'accessory_1', '{"focus":6,"intelligence":3}'::jsonb, '{}'::jsonb, 14, null, null, null, 'items/item-170.svg'),
  ('Hollow Torque of Renewal', 'accessory', 'Epic', 2110, 'A finely crafted hunter relic carrying a quiet, persistent enchantment.', 'accessory_2', '{"agility":6,"dexterity":1}'::jsonb, '{}'::jsonb, 15, null, null, null, 'items/item-171.svg'),
  ('Sable Charm of the Arcanum', 'accessory', 'Epic', 2130, 'A finely crafted hunter relic carrying a quiet, persistent enchantment.', 'accessory_1', '{"vitality":6,"magic_resist":0.048}'::jsonb, '{}'::jsonb, 13, null, null, null, 'items/item-172.svg'),
  ('Astral Charm of the Arcanum', 'accessory', 'Epic', 2150, 'A finely crafted hunter relic carrying a quiet, persistent enchantment.', 'accessory_2', '{"strength":6,"critical_bonus":0.06}'::jsonb, '{}'::jsonb, 14, null, null, null, 'items/item-173.svg'),
  ('Ember Charm of the Arcanum', 'accessory', 'Legendary', 4120, 'A finely crafted hunter relic carrying a quiet, persistent enchantment.', 'accessory_1', '{"focus":8,"intelligence":4}'::jsonb, '{}'::jsonb, 23, null, null, null, 'items/item-174.svg'),
  ('Verdant Charm of the Arcanum', 'accessory', 'Legendary', 4140, 'A finely crafted hunter relic carrying a quiet, persistent enchantment.', 'accessory_2', '{"agility":8,"dexterity":1}'::jsonb, '{}'::jsonb, 21, null, null, null, 'items/item-175.svg'),
  ('Umbral Charm of the Arcanum', 'accessory', 'Legendary', 4160, 'A finely crafted hunter relic carrying a quiet, persistent enchantment.', 'accessory_1', '{"vitality":8,"magic_resist":0.064}'::jsonb, '{}'::jsonb, 22, null, null, null, 'items/item-176.svg'),
  ('Runescribed Charm of the Arcanum', 'accessory', 'Legendary', 4180, 'A finely crafted hunter relic carrying a quiet, persistent enchantment.', 'accessory_2', '{"strength":8,"critical_bonus":0.08}'::jsonb, '{}'::jsonb, 23, null, null, null, 'items/item-177.svg'),
  ('Tempest Charm of the Arcanum', 'accessory', 'Legendary', 4200, 'A finely crafted hunter relic carrying a quiet, persistent enchantment.', 'accessory_1', '{"focus":8,"intelligence":4}'::jsonb, '{}'::jsonb, 21, null, null, null, 'items/item-178.svg'),
  ('Oracle Charm of the Arcanum', 'accessory', 'Mythic', 8420, 'A finely crafted hunter relic carrying a quiet, persistent enchantment.', 'accessory_2', '{"agility":11,"dexterity":1}'::jsonb, '{}'::jsonb, 31, null, null, null, 'items/item-179.svg'),
  ('Vigilant Charm of the Arcanum', 'accessory', 'Mythic', 8440, 'A finely crafted hunter relic carrying a quiet, persistent enchantment.', 'accessory_1', '{"vitality":11,"magic_resist":0.088}'::jsonb, '{}'::jsonb, 32, null, null, null, 'items/item-180.svg'),
  ('Hollow Charm of the Arcanum', 'accessory', 'Mythic', 8460, 'A finely crafted hunter relic carrying a quiet, persistent enchantment.', 'accessory_2', '{"strength":11,"critical_bonus":0.11}'::jsonb, '{}'::jsonb, 30, null, null, null, 'items/item-181.svg'),
  ('Scroll of Cinderburst I', 'scroll', 'Common', 90, 'A consumable arcane attack that releases a focused elemental or force blast.', null, '{}'::jsonb, '{"kind":"damage","power":186,"stun_chance":0}'::jsonb, 1, null, null, null, 'items/item-182.svg'),
  ('Scroll of Rime Prison I', 'scroll', 'Common', 90, 'A consumable arcane attack that releases a focused elemental or force blast.', null, '{}'::jsonb, '{"kind":"damage","power":186,"stun_chance":0.04}'::jsonb, 1, null, null, null, 'items/item-183.svg'),
  ('Scroll of Verdant Renewal I', 'scroll', 'Common', 95, 'A single-use restoration spell that returns health to its bearer.', null, '{}'::jsonb, '{"kind":"heal","power":234}'::jsonb, 1, null, null, null, 'items/item-184.svg'),
  ('Scroll of Thunderstep I', 'scroll', 'Common', 104, 'A one-use ward that reduces the damage of the next incoming attack.', null, '{}'::jsonb, '{"kind":"shield","power":0.49}'::jsonb, 1, null, null, null, 'items/item-185.svg'),
  ('Scroll of Runic Ward I', 'scroll', 'Common', 113, 'A consumable arcane attack that releases a focused elemental or force blast.', null, '{}'::jsonb, '{"kind":"damage","power":186,"stun_chance":0}'::jsonb, 1, null, null, null, 'items/item-186.svg'),
  ('Scroll of Astral Lance I', 'scroll', 'Common', 122, 'A consumable arcane attack that releases a focused elemental or force blast.', null, '{}'::jsonb, '{"kind":"damage","power":186,"stun_chance":0}'::jsonb, 1, null, null, null, 'items/item-187.svg'),
  ('Scroll of Mending Light I', 'scroll', 'Common', 131, 'A consumable arcane attack that releases a focused elemental or force blast.', null, '{}'::jsonb, '{"kind":"damage","power":186,"stun_chance":0.04}'::jsonb, 1, null, null, null, 'items/item-188.svg'),
  ('Scroll of Mirror Veil I', 'scroll', 'Common', 140, 'A single-use restoration spell that returns health to its bearer.', null, '{}'::jsonb, '{"kind":"heal","power":234}'::jsonb, 1, null, null, null, 'items/item-189.svg'),
  ('Scroll of Sunfire Sigil I', 'scroll', 'Uncommon', 226, 'A one-use ward that reduces the damage of the next incoming attack.', null, '{}'::jsonb, '{"kind":"shield","power":0.53}'::jsonb, 3, null, null, null, 'items/item-190.svg'),
  ('Scroll of Cinderburst II', 'scroll', 'Uncommon', 235, 'A consumable arcane attack that releases a focused elemental or force blast.', null, '{}'::jsonb, '{"kind":"damage","power":224,"stun_chance":0}'::jsonb, 3, null, null, null, 'items/item-191.svg'),
  ('Scroll of Rime Prison II', 'scroll', 'Uncommon', 244, 'A consumable arcane attack that releases a focused elemental or force blast.', null, '{}'::jsonb, '{"kind":"damage","power":224,"stun_chance":0}'::jsonb, 3, null, null, null, 'items/item-192.svg'),
  ('Scroll of Verdant Renewal II', 'scroll', 'Uncommon', 253, 'A consumable arcane attack that releases a focused elemental or force blast.', null, '{}'::jsonb, '{"kind":"damage","power":224,"stun_chance":0.06}'::jsonb, 3, null, null, null, 'items/item-193.svg'),
  ('Scroll of Thunderstep II', 'scroll', 'Uncommon', 262, 'A single-use restoration spell that returns health to its bearer.', null, '{}'::jsonb, '{"kind":"heal","power":276}'::jsonb, 3, null, null, null, 'items/item-194.svg'),
  ('Scroll of Runic Ward II', 'scroll', 'Uncommon', 271, 'A one-use ward that reduces the damage of the next incoming attack.', null, '{}'::jsonb, '{"kind":"shield","power":0.53}'::jsonb, 3, null, null, null, 'items/item-195.svg'),
  ('Scroll of Astral Lance II', 'scroll', 'Uncommon', 280, 'A consumable arcane attack that releases a focused elemental or force blast.', null, '{}'::jsonb, '{"kind":"damage","power":224,"stun_chance":0}'::jsonb, 3, null, null, null, 'items/item-196.svg'),
  ('Scroll of Mending Light II', 'scroll', 'Uncommon', 289, 'A consumable arcane attack that releases a focused elemental or force blast.', null, '{}'::jsonb, '{"kind":"damage","power":224,"stun_chance":0}'::jsonb, 3, null, null, null, 'items/item-197.svg'),
  ('Scroll of Mirror Veil II', 'scroll', 'Uncommon', 298, 'A consumable arcane attack that releases a focused elemental or force blast.', null, '{}'::jsonb, '{"kind":"damage","power":224,"stun_chance":0.06}'::jsonb, 3, null, null, null, 'items/item-198.svg'),
  ('Scroll of Sunfire Sigil II', 'scroll', 'Rare', 510, 'A single-use restoration spell that returns health to its bearer.', null, '{}'::jsonb, '{"kind":"heal","power":318}'::jsonb, 7, null, null, null, 'items/item-199.svg'),
  ('Scroll of Cinderburst III', 'scroll', 'Rare', 519, 'A one-use ward that reduces the damage of the next incoming attack.', null, '{}'::jsonb, '{"kind":"shield","power":0.56}'::jsonb, 7, null, null, null, 'items/item-200.svg'),
  ('Scroll of Rime Prison III', 'scroll', 'Rare', 528, 'A consumable arcane attack that releases a focused elemental or force blast.', null, '{}'::jsonb, '{"kind":"damage","power":262,"stun_chance":0}'::jsonb, 7, null, null, null, 'items/item-201.svg'),
  ('Scroll of Verdant Renewal III', 'scroll', 'Rare', 537, 'A consumable arcane attack that releases a focused elemental or force blast.', null, '{}'::jsonb, '{"kind":"damage","power":262,"stun_chance":0}'::jsonb, 7, null, null, null, 'items/item-202.svg'),
  ('Scroll of Thunderstep III', 'scroll', 'Rare', 546, 'A consumable arcane attack that releases a focused elemental or force blast.', null, '{}'::jsonb, '{"kind":"damage","power":262,"stun_chance":0.08}'::jsonb, 7, null, null, null, 'items/item-203.svg'),
  ('Scroll of Runic Ward III', 'scroll', 'Rare', 555, 'A single-use restoration spell that returns health to its bearer.', null, '{}'::jsonb, '{"kind":"heal","power":318}'::jsonb, 7, null, null, null, 'items/item-204.svg'),
  ('Scroll of Astral Lance III', 'scroll', 'Rare', 564, 'A one-use ward that reduces the damage of the next incoming attack.', null, '{}'::jsonb, '{"kind":"shield","power":0.56}'::jsonb, 7, null, null, null, 'items/item-205.svg'),
  ('Scroll of Mending Light III', 'scroll', 'Rare', 573, 'A consumable arcane attack that releases a focused elemental or force blast.', null, '{}'::jsonb, '{"kind":"damage","power":262,"stun_chance":0}'::jsonb, 7, null, null, null, 'items/item-206.svg'),
  ('Scroll of Mirror Veil III', 'scroll', 'Rare', 582, 'A consumable arcane attack that releases a focused elemental or force blast.', null, '{}'::jsonb, '{"kind":"damage","power":262,"stun_chance":0}'::jsonb, 7, null, null, null, 'items/item-207.svg'),
  ('Scroll of Sunfire Sigil III', 'scroll', 'Rare', 591, 'A consumable arcane attack that releases a focused elemental or force blast.', null, '{}'::jsonb, '{"kind":"damage","power":262,"stun_chance":0.08}'::jsonb, 7, null, null, null, 'items/item-208.svg'),
  ('Scroll of Cinderburst IV', 'scroll', 'Epic', 1040, 'A single-use restoration spell that returns health to its bearer.', null, '{}'::jsonb, '{"kind":"heal","power":402}'::jsonb, 13, null, null, null, 'items/item-209.svg'),
  ('Scroll of Rime Prison IV', 'scroll', 'Epic', 1049, 'A one-use ward that reduces the damage of the next incoming attack.', null, '{}'::jsonb, '{"kind":"shield","power":0.63}'::jsonb, 13, null, null, null, 'items/item-210.svg'),
  ('Scroll of Verdant Renewal IV', 'scroll', 'Epic', 1058, 'A consumable arcane attack that releases a focused elemental or force blast.', null, '{}'::jsonb, '{"kind":"damage","power":338,"stun_chance":0}'::jsonb, 13, null, null, null, 'items/item-211.svg'),
  ('Scroll of Thunderstep IV', 'scroll', 'Epic', 1067, 'A consumable arcane attack that releases a focused elemental or force blast.', null, '{}'::jsonb, '{"kind":"damage","power":338,"stun_chance":0}'::jsonb, 13, null, null, null, 'items/item-212.svg'),
  ('Scroll of Runic Ward IV', 'scroll', 'Epic', 1076, 'A consumable arcane attack that releases a focused elemental or force blast.', null, '{}'::jsonb, '{"kind":"damage","power":338,"stun_chance":0.12}'::jsonb, 13, null, null, null, 'items/item-213.svg'),
  ('Scroll of Astral Lance IV', 'scroll', 'Epic', 1085, 'A single-use restoration spell that returns health to its bearer.', null, '{}'::jsonb, '{"kind":"heal","power":402}'::jsonb, 13, null, null, null, 'items/item-214.svg'),
  ('Scroll of Mending Light IV', 'scroll', 'Epic', 1094, 'A one-use ward that reduces the damage of the next incoming attack.', null, '{}'::jsonb, '{"kind":"shield","power":0.63}'::jsonb, 13, null, null, null, 'items/item-215.svg'),
  ('Scroll of Mirror Veil IV', 'scroll', 'Epic', 1103, 'A consumable arcane attack that releases a focused elemental or force blast.', null, '{}'::jsonb, '{"kind":"damage","power":338,"stun_chance":0}'::jsonb, 13, null, null, null, 'items/item-216.svg'),
  ('Scroll of Sunfire Sigil IV', 'scroll', 'Epic', 1112, 'A consumable arcane attack that releases a focused elemental or force blast.', null, '{}'::jsonb, '{"kind":"damage","power":338,"stun_chance":0}'::jsonb, 13, null, null, null, 'items/item-217.svg'),
  ('Scroll of Cinderburst V', 'scroll', 'Legendary', 2194, 'A consumable arcane attack that releases a focused elemental or force blast.', null, '{}'::jsonb, '{"kind":"damage","power":414,"stun_chance":0.16}'::jsonb, 21, null, null, null, 'items/item-218.svg'),
  ('Scroll of Rime Prison V', 'scroll', 'Legendary', 2203, 'A single-use restoration spell that returns health to its bearer.', null, '{}'::jsonb, '{"kind":"heal","power":486}'::jsonb, 21, null, null, null, 'items/item-219.svg'),
  ('Scroll of Verdant Renewal V', 'scroll', 'Legendary', 2212, 'A one-use ward that reduces the damage of the next incoming attack.', null, '{}'::jsonb, '{"kind":"shield","power":0.7}'::jsonb, 21, null, null, null, 'items/item-220.svg'),
  ('Scroll of Thunderstep V', 'scroll', 'Legendary', 2221, 'A consumable arcane attack that releases a focused elemental or force blast.', null, '{}'::jsonb, '{"kind":"damage","power":414,"stun_chance":0}'::jsonb, 21, null, null, null, 'items/item-221.svg'),
  ('Scroll of Runic Ward V', 'scroll', 'Legendary', 2230, 'A consumable arcane attack that releases a focused elemental or force blast.', null, '{}'::jsonb, '{"kind":"damage","power":414,"stun_chance":0}'::jsonb, 21, null, null, null, 'items/item-222.svg'),
  ('Scroll of Astral Lance V', 'scroll', 'Legendary', 2239, 'A consumable arcane attack that releases a focused elemental or force blast.', null, '{}'::jsonb, '{"kind":"damage","power":414,"stun_chance":0.16}'::jsonb, 21, null, null, null, 'items/item-223.svg'),
  ('Scroll of Mending Light V', 'scroll', 'Mythic', 4558, 'A single-use restoration spell that returns health to its bearer.', null, '{}'::jsonb, '{"kind":"heal","power":612}'::jsonb, 30, null, null, null, 'items/item-224.svg'),
  ('Scroll of Mirror Veil V', 'scroll', 'Mythic', 4567, 'A one-use ward that reduces the damage of the next incoming attack.', null, '{}'::jsonb, '{"kind":"shield","power":0.8}'::jsonb, 30, null, null, null, 'items/item-225.svg'),
  ('Scroll of Sunfire Sigil V', 'scroll', 'Mythic', 4576, 'A consumable arcane attack that releases a focused elemental or force blast.', null, '{}'::jsonb, '{"kind":"damage","power":528,"stun_chance":0}'::jsonb, 30, null, null, null, 'items/item-226.svg')
on conflict (name) do update set
  image_path=excluded.image_path, armor_role=excluded.armor_role, trait_name=excluded.trait_name,
  trait_description=excluded.trait_description, stat_bonus=excluded.stat_bonus, effect=excluded.effect,
  price=excluded.price, required_level=excluded.required_level, description=excluded.description;

-- Securely create a one-day custom quest for the signed-in hunter.
create or replace function public.create_custom_daily_quest(
  p_title text, p_category text, p_description text,
  p_target_value integer, p_target_unit text,
  p_xp_reward integer default 25, p_gold_reward integer default 12
) returns public.daily_quests
language plpgsql security definer set search_path = public
as $$
declare uid uuid := auth.uid(); d date := (now() at time zone 'Africa/Johannesburg')::date; q public.daily_quests%rowtype;
begin
  if uid is null then raise exception 'Not authenticated'; end if;
  if length(trim(coalesce(p_title,''))) < 3 or length(p_title) > 80 then raise exception 'Quest title must be between 3 and 80 characters'; end if;
  if length(trim(coalesce(p_description,''))) < 5 or length(p_description) > 300 then raise exception 'Quest description must be between 5 and 300 characters'; end if;
  if p_category not in ('Training','Learning','Study','Creative','Recovery','Personal') then raise exception 'Choose a valid quest category'; end if;
  if p_target_unit not in ('minutes','session') then raise exception 'Quest target must be minutes or a session'; end if;
  if p_target_value is null or p_target_value < 1 or p_target_value > 1440 then raise exception 'Target must be between 1 and 1440'; end if;
  if p_target_unit='session' and p_target_value <> 1 then raise exception 'Session quests must have a target of 1'; end if;
  if p_xp_reward is null or p_xp_reward < 0 or p_xp_reward > 100 then raise exception 'XP reward must be between 0 and 100'; end if;
  if p_gold_reward is null or p_gold_reward < 0 or p_gold_reward > 50 then raise exception 'Gold reward must be between 0 and 50'; end if;
  insert into public.daily_quests(user_id,quest_date,template_id,title,category,description,target_value,target_unit,logged_value,xp_reward,gold_reward,stat_rewards,is_custom)
  values(uid,d,null,trim(p_title),p_category,trim(p_description),p_target_value,p_target_unit,
    case when p_target_unit='session' then 1 else 0 end,p_xp_reward,p_gold_reward,'{}'::jsonb,true)
  returning * into q;
  return q;
end $$;

-- Reset game progression only. The auth.users account and hunter_name are retained.
create or replace function public.reset_hunter_progress() returns jsonb
language plpgsql security definer set search_path = public
as $$
declare uid uuid := auth.uid(); keep_name text;
begin
  if uid is null then raise exception 'Not authenticated'; end if;
  select hunter_name into keep_name from public.profiles where user_id=uid for update;
  if not found then raise exception 'Hunter profile not found'; end if;
  delete from public.daily_quests where user_id=uid;
  delete from public.workout_logs where user_id=uid;
  delete from public.weekly_bosses where user_id=uid;
  delete from public.user_inventory where user_id=uid;
  delete from public.user_skills where user_id=uid;
  update public.user_side_quests set completed_at=null where user_id=uid;
  delete from public.rank_history where user_id=uid;
  delete from public.wallet_transactions where user_id=uid;
  update public.character_stats set strength=10,vitality=10,agility=10,intelligence=10,focus=10,discipline=10,dexterity=10,free_points=0 where user_id=uid;
  update public.profiles set hunter_name=keep_name,level=1,xp=0,gold=250,rank_points=0,rank_code='E',
    current_streak=0,best_streak=0,last_quest_date=null,penalty_until=null,stat_penalty=0 where user_id=uid;
  return jsonb_build_object('success',true,'message','Hunter progression reset. Your login account and hunter name were retained.');
end $$;

revoke all on function public.create_custom_daily_quest(text,text,text,integer,text,integer,integer) from public;
revoke all on function public.reset_hunter_progress() from public;
grant execute on function public.create_custom_daily_quest(text,text,text,integer,text,integer,integer) to authenticated;
grant execute on function public.reset_hunter_progress() to authenticated;
grant select on public.item_catalog to authenticated;
-- After this migration the catalogue contains 226 items: 26 starter + 200 additions.
-- Verify with: select count(*) from public.item_catalog;

-- Replace combat resolver so equipped weapon traits are active in encounters.
create or replace function public.perform_boss_action(p_action text, p_skill_id text default null, p_inventory_id uuid default null) returns jsonb
language plpgsql security definer set search_path = public
as $$
declare
  uid uuid := auth.uid(); wb public.weekly_bosses%rowtype; b public.bosses%rowtype; p public.profiles%rowtype; st public.character_stats%rowtype;
  gear jsonb := '{}'::jsonb; weapon_effect jsonb := '{}'::jsonb; attack_bonus integer := 0; defence_bonus integer := 0; magic_resist numeric := 0;
  trait_triggered boolean := false; trait_bonus_damage integer := 0; trait_lifesteal numeric := 0; trait_stun numeric := 0; trait_proc_chance numeric := 0; trait_stamina_restore integer := 0; trait_trigger_action text := 'any_physical';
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
  select coalesce(ic.effect,'{}'::jsonb) || jsonb_build_object('trait_name',coalesce(ic.trait_name,'')) into weapon_effect
  from public.user_inventory ui join public.item_catalog ic on ic.id=ui.item_id
  where ui.user_id=uid and ui.equipped and ic.item_type='weapon' limit 1;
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
      parry_success := random() < least(0.92,0.55 + st.agility*0.012 + coalesce((weapon_effect->>'parry_bonus')::numeric,0));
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
  -- Weapon traits have action-specific triggers inspired by fantasy RPG enchantments.
  trait_trigger_action := coalesce(weapon_effect->>'trigger_action','any_physical');
  if dmg > 0 and p_action in ('attack','heavy_attack','parry')
     and (trait_trigger_action='any_physical' or trait_trigger_action=p_action) then
    trait_proc_chance := coalesce((weapon_effect->>'proc_chance')::numeric,0);
    if p_action='heavy_attack' and trait_trigger_action='any_physical' and weapon_effect->>'weapon_trait'='soulrend' then
      trait_proc_chance := least(0.95,trait_proc_chance*1.5);
    end if;
    if trait_proc_chance > 0 and random() < trait_proc_chance then
      trait_triggered := true;
      trait_bonus_damage := coalesce((weapon_effect->>'bonus_damage')::integer,0);
      dmg := dmg + trait_bonus_damage;
      trait_stun := coalesce((weapon_effect->>'stun_chance')::numeric,0);
      if trait_stun > 0 and random() < trait_stun then stun := true; end if;
      trait_lifesteal := coalesce((weapon_effect->>'lifesteal')::numeric,0);
      if trait_lifesteal > 0 then
        update public.weekly_bosses set player_hp=least(max_hp,player_hp+greatest(1,round(dmg*trait_lifesteal)::integer)) where id=wb.id;
      end if;
      trait_stamina_restore := coalesce((weapon_effect->>'stamina_restore')::integer,0);
      if trait_stamina_restore > 0 then
        update public.weekly_bosses set player_stamina=least(100,player_stamina+trait_stamina_restore) where id=wb.id;
      end if;
    end if;
  end if;
  if dmg > 0 then update public.weekly_bosses set current_hp=greatest(0,current_hp-dmg) where id=wb.id; end if;
  select * into wb from public.weekly_bosses where id=wb.id;
  boss_dead := wb.current_hp <= 0;
  insert into public.battle_logs(weekly_boss_id,user_id,turn_no,actor,action,damage,details)
  values(wb.id,uid,wb.turn_no,'hunter',p_action,dmg,case when trait_triggered then 'Weapon trait triggered: '||coalesce(weapon_effect->>'weapon_trait','enchanted effect')||'. '||case when p_action='parry' and parry_success then 'Successful parry and counterattack.' else 'Hunter used '||replace(p_action,'_',' ')||'.' end when p_action='parry' and parry_success then 'Successful parry and counterattack.' when p_action='parry' then 'The timing was wrong; the attack was not fully countered.' else 'Hunter used '||replace(p_action,'_',' ')||'.' end);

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
    'parry_success',parry_success,'critical_hit',critical_hit,'victory',boss_dead,'defeat',player_dead,'reward_xp',reward_xp,'reward_gold',reward_gold,'rank',new_rank,'weapon_trait_triggered',trait_triggered,'weapon_trait',weapon_effect->>'trait_name');
end $$;

