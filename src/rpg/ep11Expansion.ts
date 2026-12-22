// Pre-Renewal Ragnarok Online Expansion up to Episode 11.3 (Rachel, Veins, Nameless Island, Schwaltzvalt, Eastern Islands & All Classic Dungeons)
import type { CardEffectDef } from './cards';
import type { ItemDef, MapDef, MonsterDef } from './types';
import type { KafraTeleportDest, TownNpcDef } from './database';

export const EP11_CARDS: Record<number, CardEffectDef> = {
  4017: { id: 4017, compoundSlot: 'footgear', summary: "HP Recovery +20%, MaxHP +50.", ...{"bonusMaxHp":50} },
  4038: { id: 4038, compoundSlot: 'weapon', summary: "ATK +10, 2% chance de Atordoar.", ...{"bonusAtk":10,"onHitStatus":{"status":"stun","chance":0.02}} },
  4043: { id: 4043, compoundSlot: 'accessory', summary: "ATK +5, DEX +1, chance de Zeny extra.", ...{"bonusAtk":5,"bonusStats":{"dex":1},"bonusZenyOnKillChance":0.1,"bonusZenyOnKillAmount":25} },
  4049: { id: 4049, compoundSlot: 'shield', summary: "DEF +1, -5% dano de Terra e Morto-Vivo.", ...{"bonusDef":1,"resistElement":{"earth":5},"resistRace":{"Undead":5}} },
  4053: { id: 4053, compoundSlot: 'accessory', summary: "VIT +1, ATK +8, 3% chance de Atordoar.", ...{"bonusStats":{"vit":1},"bonusAtk":8,"onHitStatus":{"status":"stun","chance":0.03}} },
  4055: { id: 4055, compoundSlot: 'footgear', summary: "MaxHP +8%, MaxSP +8%.", ...{"bonusMaxHpPct":8,"bonusMaxSpPct":8} },
  4058: { id: 4058, compoundSlot: 'weapon', summary: "HIT +20.", ...{"bonusHit":20} },
  4061: { id: 4061, compoundSlot: 'weapon', summary: "ATK +15, DEX +2 (+10% dano à distância).", ...{"bonusAtk":15,"bonusStats":{"dex":2}} },
  4063: { id: 4063, compoundSlot: 'weapon', summary: "CRIT +9.", ...{"bonusCrit":9} },
  4073: { id: 4073, compoundSlot: 'garment', summary: "FLEE +20.", ...{"bonusFlee":20} },
  4080: { id: 4080, compoundSlot: 'garment', summary: "FLEE +5, -30% dano Fantasma.", ...{"bonusFlee":5,"resistElement":{"ghost":30}} },
  4086: { id: 4086, compoundSlot: 'garment', summary: "FLEE +5, -30% dano Fogo.", ...{"bonusFlee":5,"resistElement":{"fire":30}} },
  4089: { id: 4089, compoundSlot: 'headgear', summary: "DEF +1, -20% dano Veneno.", ...{"bonusDef":1,"resistElement":{"poison":20}} },
  4090: { id: 4090, compoundSlot: 'headgear', summary: "AGI +1, imunidade a Sono.", ...{"bonusStats":{"agi":1}} },
  4092: { id: 4092, compoundSlot: 'footgear', summary: "MaxHP +10%, AGI +1.", ...{"bonusMaxHpPct":10,"bonusStats":{"agi":1}} },
  4093: { id: 4093, compoundSlot: 'headgear', summary: "INT +1, MDEF +5 (Imunidade a Silêncio).", ...{"bonusStats":{"int":1},"bonusMdef":5} },
  4094: { id: 4094, compoundSlot: 'footgear', summary: "MaxSP +15%, Regeneração de SP +3%.", ...{"bonusMaxSpPct":15,"spRegenPct":3} },
  4095: { id: 4095, compoundSlot: 'armor', summary: "Encanta Armadura com propriedade Sombrio.", ...{"armorElement":"shadow"} },
  4097: { id: 4097, compoundSlot: 'weapon', summary: "+15% dano contra monstros Grandes, ATK +5.", ...{"bonusAtk":5,"dmgVsSize":{"Large":15}} },
  4100: { id: 4100, compoundSlot: 'armor', summary: "Encanta Armadura com propriedade Fogo, DEF +1.", ...{"armorElement":"fire","bonusDef":1} },
  4102: { id: 4102, compoundSlot: 'armor', summary: "INT +1, DEF +1, encanta Armadura com Morto-Vivo.", ...{"bonusStats":{"int":1},"bonusDef":1,"armorElement":"undead"} },
  4103: { id: 4103, compoundSlot: 'garment', summary: "-20% dano de propriedade Neutro.", ...{"resistElement":{"neutral":20}} },
  4104: { id: 4104, compoundSlot: 'weapon', summary: "+25% dano contra Chefes/Grandes, ATK +15.", ...{"bonusAtk":15,"dmgVsSize":{"Large":20}} },
  4106: { id: 4106, compoundSlot: 'shield', summary: "-15% dano de monstros Demônio.", ...{"resistRace":{"Demon":15}} },
  4107: { id: 4107, compoundSlot: 'shield', summary: "-30% dano de monstros Anjo.", ...{"resistRace":{"Angel":30}} },
  4109: { id: 4109, compoundSlot: 'accessory', summary: "Taxa de Drop +8%, LUK +2.", ...{"bonusDropChancePct":8,"bonusStats":{"luk":2}} },
  4111: { id: 4111, compoundSlot: 'headgear', summary: "INT +1, MDEF +3, Regeneração de SP +5%.", ...{"bonusStats":{"int":1},"bonusMdef":3,"spRegenPct":5} },
  4112: { id: 4112, compoundSlot: 'footgear', summary: "VIT +1, MaxHP +300.", ...{"bonusStats":{"vit":1},"bonusMaxHp":300} },
  4113: { id: 4113, compoundSlot: 'armor', summary: "DEF +3, VIT +1.", ...{"bonusDef":3,"bonusStats":{"vit":1}} },
  4116: { id: 4116, compoundSlot: 'garment', summary: "FLEE +8, AGI +1.", ...{"bonusFlee":8,"bonusStats":{"agi":1}} },
  4118: { id: 4118, compoundSlot: 'armor', summary: "DEX +1, HIT +10.", ...{"bonusStats":{"dex":1},"bonusHit":10} },
  4119: { id: 4119, compoundSlot: 'shield', summary: "-30% dano de monstros Amorfo.", ...{"resistRace":{"Formless":30}} },
  4122: { id: 4122, compoundSlot: 'weapon', summary: "CRIT +7, Dano Crítico +10%.", ...{"bonusCrit":7,"critDmgPct":10} },
  4124: { id: 4124, compoundSlot: 'headgear', summary: "Taxa de Drop +6%, LUK +2.", ...{"bonusDropChancePct":6,"bonusStats":{"luk":2}} },
  4125: { id: 4125, compoundSlot: 'accessory', summary: "LUK +2, +10% dano Sagrado.", ...{"bonusStats":{"luk":2},"dmgVsElement":{"holy":10}} },
  4126: { id: 4126, compoundSlot: 'accessory', summary: "-5% dano de ataques à distância.", ...{"resistRangedPct":5} },
  4127: { id: 4127, compoundSlot: 'weapon', summary: "HIT +10, FLEE +3, +10% dano vs Demônio/Morto-Vivo.", ...{"bonusHit":10,"bonusFlee":3,"dmgVsRace":{"Demon":10,"Undead":10}} },
  4129: { id: 4129, compoundSlot: 'garment', summary: "ATK +10, -10% dano à distância.", ...{"bonusAtk":10,"resistRangedPct":10} },
  4130: { id: 4130, compoundSlot: 'garment', summary: "FLEE +20, AGI +1.", ...{"bonusFlee":20,"bonusStats":{"agi":1}} },
  4131: { id: 4131, compoundSlot: 'footgear', summary: "MVP: AGI +3, FLEE +15, MaxHP +5%.", ...{"bonusStats":{"agi":3},"bonusFlee":15,"bonusMaxHpPct":5} },
  4134: { id: 4134, compoundSlot: 'weapon', summary: "MVP: Anula penalidade de tamanho, ATK +20.", ...{"bonusAtk":20,"dmgVsSize":{"Small":10,"Medium":10,"Large":15}} },
  4136: { id: 4136, compoundSlot: 'accessory', summary: "MVP: STR +2, AGI +2, MaxHP +10%, MaxSP +10%.", ...{"bonusStats":{"str":2,"agi":2},"bonusMaxHpPct":10,"bonusMaxSpPct":10} },
  4137: { id: 4137, compoundSlot: 'weapon', summary: "MVP: AGI +4, ATK +18, CRIT +6.", ...{"bonusStats":{"agi":4},"bonusAtk":18,"bonusCrit":6} },
  4142: { id: 4142, compoundSlot: 'weapon', summary: "MVP: HIT +10, ATK +25, +10% vs Humanoide.", ...{"bonusHit":10,"bonusAtk":25,"dmgVsRace":{"Demi-Human":10}} },
  4144: { id: 4144, compoundSlot: 'headgear', summary: "MVP: Reduz consumo de SP em 30%.", ...{"spCostPct":-30} },
  4145: { id: 4145, compoundSlot: 'shield', summary: "MVP: MDEF +10, -10% dano elemental.", ...{"bonusMdef":10,"resistElement":{"fire":10,"water":10,"wind":10,"earth":10}} },
  4146: { id: 4146, compoundSlot: 'footgear', summary: "MVP: MaxHP +20%, MaxSP +20%.", ...{"bonusMaxHpPct":20,"bonusMaxSpPct":20} },
  4147: { id: 4147, compoundSlot: 'weapon', summary: "MVP: ATK +18, +15% dano Água, 5% Atordoar.", ...{"bonusAtk":18,"dmgVsElement":{"water":15},"onHitStatus":{"status":"stun","chance":0.05}} },
  4148: { id: 4148, compoundSlot: 'weapon', summary: "MVP: ATK +25, +15% dano físico geral.", ...{"bonusAtk":25,"dmgVsSize":{"Small":15,"Medium":15,"Large":15}} },
  4168: { id: 4168, compoundSlot: 'weapon', summary: "MVP: ATK +22, 6% Maldição ao atacar.", ...{"bonusAtk":22,"onHitStatus":{"status":"curse","chance":0.06}} },
  4169: { id: 4169, compoundSlot: 'weapon', summary: "CRIT +7, Dano Crítico +10%, +10% vs Dragão.", ...{"bonusCrit":7,"critDmgPct":10,"dmgVsRace":{"Dragon":10}} },
  4170: { id: 4170, compoundSlot: 'armor', summary: "MaxHP +5%, VIT +2, MDEF +4.", ...{"bonusMaxHpPct":5,"bonusStats":{"vit":2},"bonusMdef":4} },
  4172: { id: 4172, compoundSlot: 'weapon', summary: "CRIT +7, Dano Crítico +10%, +10% vs Humanoide.", ...{"bonusCrit":7,"critDmgPct":10,"dmgVsRace":{"Demi-Human":10}} },
  4173: { id: 4173, compoundSlot: 'footgear', summary: "MaxHP +300, STR +2.", ...{"bonusMaxHp":300,"bonusStats":{"str":2}} },
  4175: { id: 4175, compoundSlot: 'accessory', summary: "CRIT +3, Esquiva Perfeita +3.", ...{"bonusCrit":3,"bonusPerfectDodge":3} },
  4177: { id: 4177, compoundSlot: 'headgear', summary: "-10% dano de Terra, VIT +1.", ...{"resistElement":{"earth":10},"bonusStats":{"vit":1}} },
  4180: { id: 4180, compoundSlot: 'headgear', summary: "DEF +2, VIT +1.", ...{"bonusDef":2,"bonusStats":{"vit":1}} },
  4185: { id: 4185, compoundSlot: 'garment', summary: "-15% dano Neutro, MDEF +3.", ...{"resistElement":{"neutral":15},"bonusMdef":3} },
  4188: { id: 4188, compoundSlot: 'weapon', summary: "ATK +12, 4% Sono ao atacar.", ...{"bonusAtk":12,"onHitStatus":{"status":"sleep","chance":0.04}} },
  4190: { id: 4190, compoundSlot: 'armor', summary: "DEF +2, MDEF +5.", ...{"bonusDef":2,"bonusMdef":5} },
  4191: { id: 4191, compoundSlot: 'headgear', summary: "VIT +1, MaxHP +150.", ...{"bonusStats":{"vit":1},"bonusMaxHp":150} },
  4193: { id: 4193, compoundSlot: 'accessory', summary: "INT +1, +10% dano Fogo.", ...{"bonusStats":{"int":1},"dmgVsElement":{"fire":10}} },
  4194: { id: 4194, compoundSlot: 'armor', summary: "AGI +2, FLEE +5.", ...{"bonusStats":{"agi":2},"bonusFlee":5} },
  4195: { id: 4195, compoundSlot: 'footgear', summary: "STR +2, MaxHP +10%, MaxSP +10%.", ...{"bonusStats":{"str":2},"bonusMaxHpPct":10,"bonusMaxSpPct":10} },
  4197: { id: 4197, compoundSlot: 'footgear', summary: "MaxSP +10%, INT +1.", ...{"bonusMaxSpPct":10,"bonusStats":{"int":1}} },
  4198: { id: 4198, compoundSlot: 'accessory', summary: "AGI +1, FLEE +5.", ...{"bonusStats":{"agi":1},"bonusFlee":5} },
  4199: { id: 4199, compoundSlot: 'shield', summary: "MDEF +4, MaxHP +100.", ...{"bonusMdef":4,"bonusMaxHp":100} },
  4200: { id: 4200, compoundSlot: 'headgear', summary: "INT +1, MaxSP +50.", ...{"bonusStats":{"int":1},"bonusMaxSp":50} },
  4201: { id: 4201, compoundSlot: 'headgear', summary: "-10% dano Água, AGI +1.", ...{"resistElement":{"water":10},"bonusStats":{"agi":1}} },
  4202: { id: 4202, compoundSlot: 'shield', summary: "DEF +2, -10% dano Neutro.", ...{"bonusDef":2,"resistElement":{"neutral":10}} },
  4203: { id: 4203, compoundSlot: 'armor', summary: "ATK +25, DEF -5.", ...{"bonusAtk":25,"bonusDef":-5} },
  4204: { id: 4204, compoundSlot: 'weapon', summary: "ATK +12, 3% chance de Atordoar.", ...{"bonusAtk":12,"onHitStatus":{"status":"stun","chance":0.03}} },
  4205: { id: 4205, compoundSlot: 'shield', summary: "-30% dano de Morto-Vivo.", ...{"resistRace":{"Undead":30}} },
  4206: { id: 4206, compoundSlot: 'weapon', summary: "INT +1, +10% dano Terra.", ...{"bonusStats":{"int":1},"dmgVsElement":{"earth":10}} },
  4208: { id: 4208, compoundSlot: 'armor', summary: "MaxHP +800.", ...{"bonusMaxHp":800} },
  4209: { id: 4209, compoundSlot: 'footgear', summary: "VIT +1, MaxHP +10%.", ...{"bonusStats":{"vit":1},"bonusMaxHpPct":10} },
  4212: { id: 4212, compoundSlot: 'headgear', summary: "MaxHP +40, MaxSP +40, Reg. SP +5%.", ...{"bonusMaxHp":40,"bonusMaxSp":40,"spRegenPct":5} },
  4213: { id: 4213, compoundSlot: 'weapon', summary: "MVP: ATK +25, +15% dano Sombrio/Morto-Vivo.", ...{"bonusAtk":25,"dmgVsElement":{"shadow":15,"undead":15}} },
  4214: { id: 4214, compoundSlot: 'accessory', summary: "+20% dano Água, Tempo de Conjuração -10%.", ...{"dmgVsElement":{"water":20},"castTimePct":-10} },
  4215: { id: 4215, compoundSlot: 'accessory', summary: "VIT +1, MaxHP +120, Drop +5%.", ...{"bonusStats":{"vit":1},"bonusMaxHp":120,"bonusDropChancePct":5} },
  4216: { id: 4216, compoundSlot: 'footgear', summary: "VIT +2, DEF +2, -10% dano Água.", ...{"bonusStats":{"vit":2},"bonusDef":2,"resistElement":{"water":10}} },
  4217: { id: 4217, compoundSlot: 'headgear', summary: "STR +2, CRIT +5.", ...{"bonusStats":{"str":2},"bonusCrit":5} },
  4218: { id: 4218, compoundSlot: 'headgear', summary: "INT +2, Conjuração -15%, FLEE +10.", ...{"bonusStats":{"int":2},"castTimePct":-15,"bonusFlee":10} },
  4219: { id: 4219, compoundSlot: 'shield', summary: "-15% dano Humanoide/Demônio/Bruto.", ...{"resistRace":{"Demi-Human":15,"Demon":15,"Brute":15}} },
  4220: { id: 4220, compoundSlot: 'garment', summary: "FLEE +5, Esquiva Perfeita +3, +10% vs Água.", ...{"bonusFlee":5,"bonusPerfectDodge":3,"dmgVsElement":{"water":10}} },
  4221: { id: 4221, compoundSlot: 'weapon', summary: "CRIT +15.", ...{"bonusCrit":15} },
  4222: { id: 4222, compoundSlot: 'weapon', summary: "+10% dano Vento, Custo de SP -5%.", ...{"dmgVsElement":{"wind":10},"spCostPct":-5} },
  4224: { id: 4224, compoundSlot: 'accessory', summary: "+20% dano Fogo, Tempo de Conjuração -10%.", ...{"dmgVsElement":{"fire":20},"castTimePct":-10} },
  4225: { id: 4225, compoundSlot: 'garment', summary: "+15% dano Fogo, MDEF +5.", ...{"dmgVsElement":{"fire":15},"bonusMdef":5} },
  4226: { id: 4226, compoundSlot: 'garment', summary: "+30% dano Fogo (Meteor Storm / Fire).", ...{"dmgVsElement":{"fire":30}} },
  4227: { id: 4227, compoundSlot: 'headgear', summary: "MaxSP +100, +15% dano Fantasma/Sombrio.", ...{"bonusMaxSp":100,"dmgVsElement":{"ghost":15,"shadow":15}} },
  4228: { id: 4228, compoundSlot: 'weapon', summary: "INT +1, +10% dano Morto-Vivo/Demônio.", ...{"bonusStats":{"int":1},"dmgVsRace":{"Undead":10,"Demon":10}} },
  4229: { id: 4229, compoundSlot: 'footgear', summary: "MVP: INT +5, MaxSP +10%, +25% vs Humanoide/Anjo.", ...{"bonusStats":{"int":5},"bonusMaxSpPct":10,"dmgVsRace":{"Demi-Human":25,"Angel":25}} },
};

export const EP11_CARD_ITEMS: Record<number, ItemDef> = {
  4017: { id: 4017, name: "Zombie Card", category: 'card', icon: './src/assets/items/item_4017.gif', weight: 1, buyPrice: 20, sellPrice: 10, description: "Carta de monstro (Zombie Card). HP Recovery +20%, MaxHP +50. Compound on: Footgear." },
  4038: { id: 4038, name: "Skeleton Card", category: 'card', icon: './src/assets/items/item_4038.gif', weight: 1, buyPrice: 20, sellPrice: 10, description: "Carta de monstro (Skeleton Card). ATK +10, 2% chance de Atordoar. Compound on: Weapon." },
  4043: { id: 4043, name: "Pirate Skeleton Card", category: 'card', icon: './src/assets/items/item_4043.gif', weight: 1, buyPrice: 20, sellPrice: 10, description: "Carta de monstro (Pirate Skeleton Card). ATK +5, DEX +1, chance de Zeny extra. Compound on: Accessory." },
  4049: { id: 4049, name: "Munak Card", category: 'card', icon: './src/assets/items/item_4049.gif', weight: 1, buyPrice: 20, sellPrice: 10, description: "Carta de monstro (Munak Card). DEF +1, -5% dano de Terra e Morto-Vivo. Compound on: Shield." },
  4053: { id: 4053, name: "Bongun Card", category: 'card', icon: './src/assets/items/item_4053.gif', weight: 1, buyPrice: 20, sellPrice: 10, description: "Carta de monstro (Bongun Card). VIT +1, ATK +8, 3% chance de Atordoar. Compound on: Accessory." },
  4055: { id: 4055, name: "Verit Card", category: 'card', icon: './src/assets/items/item_4055.gif', weight: 1, buyPrice: 20, sellPrice: 10, description: "Carta de monstro (Verit Card). MaxHP +8%, MaxSP +8%. Compound on: Footgear." },
  4058: { id: 4058, name: "Mummy Card", category: 'card', icon: './src/assets/items/item_4058.gif', weight: 1, buyPrice: 20, sellPrice: 10, description: "Carta de monstro (Mummy Card). HIT +20. Compound on: Weapon." },
  4061: { id: 4061, name: "Archer Skeleton Card", category: 'card', icon: './src/assets/items/item_4061.gif', weight: 1, buyPrice: 20, sellPrice: 10, description: "Carta de monstro (Archer Skeleton Card). ATK +15, DEX +2 (+10% dano à distância). Compound on: Weapon." },
  4063: { id: 4063, name: "Soldier Skeleton Card", category: 'card', icon: './src/assets/items/item_4063.gif', weight: 1, buyPrice: 20, sellPrice: 10, description: "Carta de monstro (Soldier Skeleton Card). CRIT +9. Compound on: Weapon." },
  4073: { id: 4073, name: "Whisper Card", category: 'card', icon: './src/assets/items/item_4073.gif', weight: 1, buyPrice: 20, sellPrice: 10, description: "Carta de monstro (Whisper Card). FLEE +20. Compound on: Garment." },
  4080: { id: 4080, name: "Marionette Card", category: 'card', icon: './src/assets/items/item_4080.gif', weight: 1, buyPrice: 20, sellPrice: 10, description: "Carta de monstro (Marionette Card). FLEE +5, -30% dano Fantasma. Compound on: Garment." },
  4086: { id: 4086, name: "Jakk Card", category: 'card', icon: './src/assets/items/item_4086.gif', weight: 1, buyPrice: 20, sellPrice: 10, description: "Carta de monstro (Jakk Card). FLEE +5, -30% dano Fogo. Compound on: Garment." },
  4089: { id: 4089, name: "Ghoul Card", category: 'card', icon: './src/assets/items/item_4089.gif', weight: 1, buyPrice: 20, sellPrice: 10, description: "Carta de monstro (Ghoul Card). DEF +1, -20% dano Veneno. Compound on: Headgear." },
  4090: { id: 4090, name: "Nightmare Card", category: 'card', icon: './src/assets/items/item_4090.gif', weight: 1, buyPrice: 20, sellPrice: 10, description: "Carta de monstro (Nightmare Card). AGI +1, imunidade a Sono. Compound on: Headgear." },
  4092: { id: 4092, name: "Matyr Card", category: 'card', icon: './src/assets/items/item_4092.gif', weight: 1, buyPrice: 20, sellPrice: 10, description: "Carta de monstro (Matyr Card). MaxHP +10%, AGI +1. Compound on: Footgear." },
  4093: { id: 4093, name: "Marduk Card", category: 'card', icon: './src/assets/items/item_4093.gif', weight: 1, buyPrice: 20, sellPrice: 10, description: "Carta de monstro (Marduk Card). INT +1, MDEF +5 (Imunidade a Silêncio). Compound on: Headgear." },
  4094: { id: 4094, name: "Sohee Card", category: 'card', icon: './src/assets/items/item_4094.gif', weight: 1, buyPrice: 20, sellPrice: 10, description: "Carta de monstro (Sohee Card). MaxSP +15%, Regeneração de SP +3%. Compound on: Footgear." },
  4095: { id: 4095, name: "Bathory Card", category: 'card', icon: './src/assets/items/item_4095.gif', weight: 1, buyPrice: 20, sellPrice: 10, description: "Carta de monstro (Bathory Card). Encanta Armadura com propriedade Sombrio. Compound on: Armor." },
  4097: { id: 4097, name: "Minorous Card", category: 'card', icon: './src/assets/items/item_4097.gif', weight: 1, buyPrice: 20, sellPrice: 10, description: "Carta de monstro (Minorous Card). +15% dano contra monstros Grandes, ATK +5. Compound on: Weapon." },
  4100: { id: 4100, name: "Pasana Card", category: 'card', icon: './src/assets/items/item_4100.gif', weight: 1, buyPrice: 20, sellPrice: 10, description: "Carta de monstro (Pasana Card). Encanta Armadura com propriedade Fogo, DEF +1. Compound on: Armor." },
  4102: { id: 4102, name: "Evil Druid Card", category: 'card', icon: './src/assets/items/item_4102.gif', weight: 1, buyPrice: 20, sellPrice: 10, description: "Carta de monstro (Evil Druid Card). INT +1, DEF +1, encanta Armadura com Morto-Vivo. Compound on: Armor." },
  4103: { id: 4103, name: "Raydric Card", category: 'card', icon: './src/assets/items/item_4103.gif', weight: 1, buyPrice: 20, sellPrice: 10, description: "Carta de monstro (Raydric Card). -20% dano de propriedade Neutro. Compound on: Garment." },
  4104: { id: 4104, name: "Abysmal Knight Card", category: 'card', icon: './src/assets/items/item_4104.gif', weight: 1, buyPrice: 20, sellPrice: 10, description: "Carta de monstro (Abysmal Knight Card). +25% dano contra Chefes/Grandes, ATK +15. Compound on: Weapon." },
  4106: { id: 4106, name: "Medusa Card", category: 'card', icon: './src/assets/items/item_4106.gif', weight: 1, buyPrice: 20, sellPrice: 10, description: "Carta de monstro (Medusa Card). -15% dano de monstros Demônio. Compound on: Shield." },
  4107: { id: 4107, name: "Anubis Card", category: 'card', icon: './src/assets/items/item_4107.gif', weight: 1, buyPrice: 20, sellPrice: 10, description: "Carta de monstro (Anubis Card). -30% dano de monstros Anjo. Compound on: Shield." },
  4109: { id: 4109, name: "Mimic Card", category: 'card', icon: './src/assets/items/item_4109.gif', weight: 1, buyPrice: 20, sellPrice: 10, description: "Carta de monstro (Mimic Card). Taxa de Drop +8%, LUK +2. Compound on: Accessory." },
  4111: { id: 4111, name: "Rideword Card", category: 'card', icon: './src/assets/items/item_4111.gif', weight: 1, buyPrice: 20, sellPrice: 10, description: "Carta de monstro (Rideword Card). INT +1, MDEF +3, Regeneração de SP +5%. Compound on: Headgear." },
  4112: { id: 4112, name: "Alarm Card", category: 'card', icon: './src/assets/items/item_4112.gif', weight: 1, buyPrice: 20, sellPrice: 10, description: "Carta de monstro (Alarm Card). VIT +1, MaxHP +300. Compound on: Footgear." },
  4113: { id: 4113, name: "Clock Card", category: 'card', icon: './src/assets/items/item_4113.gif', weight: 1, buyPrice: 20, sellPrice: 10, description: "Carta de monstro (Clock Card). DEF +3, VIT +1. Compound on: Armor." },
  4116: { id: 4116, name: "Punk Card", category: 'card', icon: './src/assets/items/item_4116.gif', weight: 1, buyPrice: 20, sellPrice: 10, description: "Carta de monstro (Punk Card). FLEE +8, AGI +1. Compound on: Garment." },
  4118: { id: 4118, name: "Anolian Card", category: 'card', icon: './src/assets/items/item_4118.gif', weight: 1, buyPrice: 20, sellPrice: 10, description: "Carta de monstro (Anolian Card). DEX +1, HIT +10. Compound on: Armor." },
  4119: { id: 4119, name: "Penomena Card", category: 'card', icon: './src/assets/items/item_4119.gif', weight: 1, buyPrice: 20, sellPrice: 10, description: "Carta de monstro (Penomena Card). -30% dano de monstros Amorfo. Compound on: Shield." },
  4122: { id: 4122, name: "Cruiser Card", category: 'card', icon: './src/assets/items/item_4122.gif', weight: 1, buyPrice: 20, sellPrice: 10, description: "Carta de monstro (Cruiser Card). CRIT +7, Dano Crítico +10%. Compound on: Weapon." },
  4124: { id: 4124, name: "Myst Case Card", category: 'card', icon: './src/assets/items/item_4124.gif', weight: 1, buyPrice: 20, sellPrice: 10, description: "Carta de monstro (Myst Case Card). Taxa de Drop +6%, LUK +2. Compound on: Headgear." },
  4125: { id: 4125, name: "Cookie Card", category: 'card', icon: './src/assets/items/item_4125.gif', weight: 1, buyPrice: 20, sellPrice: 10, description: "Carta de monstro (Cookie Card). LUK +2, +10% dano Sagrado. Compound on: Accessory." },
  4126: { id: 4126, name: "Alligator Card", category: 'card', icon: './src/assets/items/item_4126.gif', weight: 1, buyPrice: 20, sellPrice: 10, description: "Carta de monstro (Alligator Card). -5% dano de ataques à distância. Compound on: Accessory." },
  4127: { id: 4127, name: "Fur Seal Card", category: 'card', icon: './src/assets/items/item_4127.gif', weight: 1, buyPrice: 20, sellPrice: 10, description: "Carta de monstro (Fur Seal Card). HIT +10, FLEE +3, +10% dano vs Demônio/Morto-Vivo. Compound on: Weapon." },
  4129: { id: 4129, name: "Raydric Archer Card", category: 'card', icon: './src/assets/items/item_4129.gif', weight: 1, buyPrice: 20, sellPrice: 10, description: "Carta de monstro (Raydric Archer Card). ATK +10, -10% dano à distância. Compound on: Garment." },
  4130: { id: 4130, name: "Wanderer Card", category: 'card', icon: './src/assets/items/item_4130.gif', weight: 1, buyPrice: 20, sellPrice: 10, description: "Carta de monstro (Wanderer Card). FLEE +20, AGI +1. Compound on: Garment." },
  4131: { id: 4131, name: "Moonlight Flower Card", category: 'card', icon: './src/assets/items/item_4131.gif', weight: 1, buyPrice: 20, sellPrice: 10, description: "Carta de monstro (Moonlight Flower Card). MVP: AGI +3, FLEE +15, MaxHP +5%. Compound on: Footgear." },
  4134: { id: 4134, name: "Drake Card", category: 'card', icon: './src/assets/items/item_4134.gif', weight: 1, buyPrice: 20, sellPrice: 10, description: "Carta de monstro (Drake Card). MVP: Anula penalidade de tamanho, ATK +20. Compound on: Weapon." },
  4136: { id: 4136, name: "Osiris Card", category: 'card', icon: './src/assets/items/item_4136.gif', weight: 1, buyPrice: 20, sellPrice: 10, description: "Carta de monstro (Osiris Card). MVP: STR +2, AGI +2, MaxHP +10%, MaxSP +10%. Compound on: Accessory." },
  4137: { id: 4137, name: "Doppelganger Card", category: 'card', icon: './src/assets/items/item_4137.gif', weight: 1, buyPrice: 20, sellPrice: 10, description: "Carta de monstro (Doppelganger Card). MVP: AGI +4, ATK +18, CRIT +6. Compound on: Weapon." },
  4142: { id: 4142, name: "Baphomet Card", category: 'card', icon: './src/assets/items/item_4142.gif', weight: 1, buyPrice: 20, sellPrice: 10, description: "Carta de monstro (Baphomet Card). MVP: HIT +10, ATK +25, +10% vs Humanoide. Compound on: Weapon." },
  4144: { id: 4144, name: "Pharaoh Card", category: 'card', icon: './src/assets/items/item_4144.gif', weight: 1, buyPrice: 20, sellPrice: 10, description: "Carta de monstro (Pharaoh Card). MVP: Reduz consumo de SP em 30%. Compound on: Headgear." },
  4145: { id: 4145, name: "Maya Card", category: 'card', icon: './src/assets/items/item_4145.gif', weight: 1, buyPrice: 20, sellPrice: 10, description: "Carta de monstro (Maya Card). MVP: MDEF +10, -10% dano elemental. Compound on: Shield." },
  4146: { id: 4146, name: "Dark Lord Card", category: 'card', icon: './src/assets/items/item_4146.gif', weight: 1, buyPrice: 20, sellPrice: 10, description: "Carta de monstro (Dark Lord Card). MVP: MaxHP +20%, MaxSP +20%. Compound on: Footgear." },
  4147: { id: 4147, name: "Stormy Knight Card", category: 'card', icon: './src/assets/items/item_4147.gif', weight: 1, buyPrice: 20, sellPrice: 10, description: "Carta de monstro (Stormy Knight Card). MVP: ATK +18, +15% dano Água, 5% Atordoar. Compound on: Weapon." },
  4148: { id: 4148, name: "Turtle General Card", category: 'card', icon: './src/assets/items/item_4148.gif', weight: 1, buyPrice: 20, sellPrice: 10, description: "Carta de monstro (Turtle General Card). MVP: ATK +25, +15% dano físico geral. Compound on: Weapon." },
  4168: { id: 4168, name: "Lord of Death Card", category: 'card', icon: './src/assets/items/item_4168.gif', weight: 1, buyPrice: 20, sellPrice: 10, description: "Carta de monstro (Lord of Death Card). MVP: ATK +22, 6% Maldição ao atacar. Compound on: Weapon." },
  4169: { id: 4169, name: "Dullahan Card", category: 'card', icon: './src/assets/items/item_4169.gif', weight: 1, buyPrice: 20, sellPrice: 10, description: "Carta de monstro (Dullahan Card). CRIT +7, Dano Crítico +10%, +10% vs Dragão. Compound on: Weapon." },
  4170: { id: 4170, name: "Loli Ruri Card", category: 'card', icon: './src/assets/items/item_4170.gif', weight: 1, buyPrice: 20, sellPrice: 10, description: "Carta de monstro (Loli Ruri Card). MaxHP +5%, VIT +2, MDEF +4. Compound on: Armor." },
  4172: { id: 4172, name: "Assaulter Card", category: 'card', icon: './src/assets/items/item_4172.gif', weight: 1, buyPrice: 20, sellPrice: 10, description: "Carta de monstro (Assaulter Card). CRIT +7, Dano Crítico +10%, +10% vs Humanoide. Compound on: Weapon." },
  4173: { id: 4173, name: "Freezer Card", category: 'card', icon: './src/assets/items/item_4173.gif', weight: 1, buyPrice: 20, sellPrice: 10, description: "Carta de monstro (Freezer Card). MaxHP +300, STR +2. Compound on: Footgear." },
  4175: { id: 4175, name: "Heater Card", category: 'card', icon: './src/assets/items/item_4175.gif', weight: 1, buyPrice: 20, sellPrice: 10, description: "Carta de monstro (Heater Card). CRIT +3, Esquiva Perfeita +3. Compound on: Accessory." },
  4177: { id: 4177, name: "Dryad Card", category: 'card', icon: './src/assets/items/item_4177.gif', weight: 1, buyPrice: 20, sellPrice: 10, description: "Carta de monstro (Dryad Card). -10% dano de Terra, VIT +1. Compound on: Headgear." },
  4180: { id: 4180, name: "Wootan Fighter Card", category: 'card', icon: './src/assets/items/item_4180.gif', weight: 1, buyPrice: 20, sellPrice: 10, description: "Carta de monstro (Wootan Fighter Card). DEF +2, VIT +1. Compound on: Headgear." },
  4185: { id: 4185, name: "Harpy Card", category: 'card', icon: './src/assets/items/item_4185.gif', weight: 1, buyPrice: 20, sellPrice: 10, description: "Carta de monstro (Harpy Card). -15% dano Neutro, MDEF +3. Compound on: Garment." },
  4188: { id: 4188, name: "Sleeper Card", category: 'card', icon: './src/assets/items/item_4188.gif', weight: 1, buyPrice: 20, sellPrice: 10, description: "Carta de monstro (Sleeper Card). ATK +12, 4% Sono ao atacar. Compound on: Weapon." },
  4190: { id: 4190, name: "Goat Card", category: 'card', icon: './src/assets/items/item_4190.gif', weight: 1, buyPrice: 20, sellPrice: 10, description: "Carta de monstro (Goat Card). DEF +2, MDEF +5. Compound on: Armor." },
  4191: { id: 4191, name: "Grand Peco Card", category: 'card', icon: './src/assets/items/item_4191.gif', weight: 1, buyPrice: 20, sellPrice: 10, description: "Carta de monstro (Grand Peco Card). VIT +1, MaxHP +150. Compound on: Headgear." },
  4193: { id: 4193, name: "Blazer Card", category: 'card', icon: './src/assets/items/item_4193.gif', weight: 1, buyPrice: 20, sellPrice: 10, description: "Carta de monstro (Blazer Card). INT +1, +10% dano Fogo. Compound on: Accessory." },
  4194: { id: 4194, name: "Nightmare Terror Card", category: 'card', icon: './src/assets/items/item_4194.gif', weight: 1, buyPrice: 20, sellPrice: 10, description: "Carta de monstro (Nightmare Terror Card). AGI +2, FLEE +5. Compound on: Armor." },
  4195: { id: 4195, name: "Antique Firelock Card", category: 'card', icon: './src/assets/items/item_4195.gif', weight: 1, buyPrice: 20, sellPrice: 10, description: "Carta de monstro (Antique Firelock Card). STR +2, MaxHP +10%, MaxSP +10%. Compound on: Footgear." },
  4197: { id: 4197, name: "Miyabi Doll Card", category: 'card', icon: './src/assets/items/item_4197.gif', weight: 1, buyPrice: 20, sellPrice: 10, description: "Carta de monstro (Miyabi Doll Card). MaxSP +10%, INT +1. Compound on: Footgear." },
  4198: { id: 4198, name: "Shinobi Card", category: 'card', icon: './src/assets/items/item_4198.gif', weight: 1, buyPrice: 20, sellPrice: 10, description: "Carta de monstro (Shinobi Card). AGI +1, FLEE +5. Compound on: Accessory." },
  4199: { id: 4199, name: "Enchanted Peach Tree Card", category: 'card', icon: './src/assets/items/item_4199.gif', weight: 1, buyPrice: 20, sellPrice: 10, description: "Carta de monstro (Enchanted Peach Tree Card). MDEF +4, MaxHP +100. Compound on: Shield." },
  4200: { id: 4200, name: "Evil Nymph Card", category: 'card', icon: './src/assets/items/item_4200.gif', weight: 1, buyPrice: 20, sellPrice: 10, description: "Carta de monstro (Evil Nymph Card). INT +1, MaxSP +50. Compound on: Headgear." },
  4201: { id: 4201, name: "Leaf Cat Card", category: 'card', icon: './src/assets/items/item_4201.gif', weight: 1, buyPrice: 20, sellPrice: 10, description: "Carta de monstro (Leaf Cat Card). -10% dano Água, AGI +1. Compound on: Headgear." },
  4202: { id: 4202, name: "Tamruan Card", category: 'card', icon: './src/assets/items/item_4202.gif', weight: 1, buyPrice: 20, sellPrice: 10, description: "Carta de monstro (Tamruan Card). DEF +2, -10% dano Neutro. Compound on: Shield." },
  4203: { id: 4203, name: "Porcellio Card", category: 'card', icon: './src/assets/items/item_4203.gif', weight: 1, buyPrice: 20, sellPrice: 10, description: "Carta de monstro (Porcellio Card). ATK +25, DEF -5. Compound on: Armor." },
  4204: { id: 4204, name: "Metaling Card", category: 'card', icon: './src/assets/items/item_4204.gif', weight: 1, buyPrice: 20, sellPrice: 10, description: "Carta de monstro (Metaling Card). ATK +12, 3% chance de Atordoar. Compound on: Weapon." },
  4205: { id: 4205, name: "Teddy Bear Card", category: 'card', icon: './src/assets/items/item_4205.gif', weight: 1, buyPrice: 20, sellPrice: 10, description: "Carta de monstro (Teddy Bear Card). -30% dano de Morto-Vivo. Compound on: Shield." },
  4206: { id: 4206, name: "Pitman Card", category: 'card', icon: './src/assets/items/item_4206.gif', weight: 1, buyPrice: 20, sellPrice: 10, description: "Carta de monstro (Pitman Card). INT +1, +10% dano Terra. Compound on: Weapon." },
  4208: { id: 4208, name: "Remover Card", category: 'card', icon: './src/assets/items/item_4208.gif', weight: 1, buyPrice: 20, sellPrice: 10, description: "Carta de monstro (Remover Card). MaxHP +800. Compound on: Armor." },
  4209: { id: 4209, name: "Ferus Card", category: 'card', icon: './src/assets/items/item_4209.gif', weight: 1, buyPrice: 20, sellPrice: 10, description: "Carta de monstro (Ferus Card). VIT +1, MaxHP +10%. Compound on: Footgear." },
  4212: { id: 4212, name: "Acidus Card", category: 'card', icon: './src/assets/items/item_4212.gif', weight: 1, buyPrice: 20, sellPrice: 10, description: "Carta de monstro (Acidus Card). MaxHP +40, MaxSP +40, Reg. SP +5%. Compound on: Headgear." },
  4213: { id: 4213, name: "Valkyrie Randgris Card", category: 'card', icon: './src/assets/items/item_4213.gif', weight: 1, buyPrice: 20, sellPrice: 10, description: "Carta de monstro (Valkyrie Randgris Card). MVP: ATK +25, +15% dano Sombrio/Morto-Vivo. Compound on: Weapon." },
  4214: { id: 4214, name: "Siroma Card", category: 'card', icon: './src/assets/items/item_4214.gif', weight: 1, buyPrice: 20, sellPrice: 10, description: "Carta de monstro (Siroma Card). +20% dano Água, Tempo de Conjuração -10%. Compound on: Accessory." },
  4215: { id: 4215, name: "Snowier Card", category: 'card', icon: './src/assets/items/item_4215.gif', weight: 1, buyPrice: 20, sellPrice: 10, description: "Carta de monstro (Snowier Card). VIT +1, MaxHP +120, Drop +5%. Compound on: Accessory." },
  4216: { id: 4216, name: "Ice Titan Card", category: 'card', icon: './src/assets/items/item_4216.gif', weight: 1, buyPrice: 20, sellPrice: 10, description: "Carta de monstro (Ice Titan Card). VIT +2, DEF +2, -10% dano Água. Compound on: Footgear." },
  4217: { id: 4217, name: "Vanberk Card", category: 'card', icon: './src/assets/items/item_4217.gif', weight: 1, buyPrice: 20, sellPrice: 10, description: "Carta de monstro (Vanberk Card). STR +2, CRIT +5. Compound on: Headgear." },
  4218: { id: 4218, name: "Isilla Card", category: 'card', icon: './src/assets/items/item_4218.gif', weight: 1, buyPrice: 20, sellPrice: 10, description: "Carta de monstro (Isilla Card). INT +2, Conjuração -15%, FLEE +10. Compound on: Headgear." },
  4219: { id: 4219, name: "Hodremlin Card", category: 'card', icon: './src/assets/items/item_4219.gif', weight: 1, buyPrice: 20, sellPrice: 10, description: "Carta de monstro (Hodremlin Card). -15% dano Humanoide/Demônio/Bruto. Compound on: Shield." },
  4220: { id: 4220, name: "Roween Card", category: 'card', icon: './src/assets/items/item_4220.gif', weight: 1, buyPrice: 20, sellPrice: 10, description: "Carta de monstro (Roween Card). FLEE +5, Esquiva Perfeita +3, +10% vs Água. Compound on: Garment." },
  4221: { id: 4221, name: "Drosera Card", category: 'card', icon: './src/assets/items/item_4221.gif', weight: 1, buyPrice: 20, sellPrice: 10, description: "Carta de monstro (Drosera Card). CRIT +15. Compound on: Weapon." },
  4222: { id: 4222, name: "Hill Wind Card", category: 'card', icon: './src/assets/items/item_4222.gif', weight: 1, buyPrice: 20, sellPrice: 10, description: "Carta de monstro (Hill Wind Card). +10% dano Vento, Custo de SP -5%. Compound on: Weapon." },
  4224: { id: 4224, name: "Imp Card", category: 'card', icon: './src/assets/items/item_4224.gif', weight: 1, buyPrice: 20, sellPrice: 10, description: "Carta de monstro (Imp Card). +20% dano Fogo, Tempo de Conjuração -10%. Compound on: Accessory." },
  4225: { id: 4225, name: "Kasa Card", category: 'card', icon: './src/assets/items/item_4225.gif', weight: 1, buyPrice: 20, sellPrice: 10, description: "Carta de monstro (Kasa Card). +15% dano Fogo, MDEF +5. Compound on: Garment." },
  4226: { id: 4226, name: "Salamander Card", category: 'card', icon: './src/assets/items/item_4226.gif', weight: 1, buyPrice: 20, sellPrice: 10, description: "Carta de monstro (Salamander Card). +30% dano Fogo (Meteor Storm / Fire). Compound on: Garment." },
  4227: { id: 4227, name: "Banshee Card", category: 'card', icon: './src/assets/items/item_4227.gif', weight: 1, buyPrice: 20, sellPrice: 10, description: "Carta de monstro (Banshee Card). MaxSP +100, +15% dano Fantasma/Sombrio. Compound on: Headgear." },
  4228: { id: 4228, name: "Necromancer Card", category: 'card', icon: './src/assets/items/item_4228.gif', weight: 1, buyPrice: 20, sellPrice: 10, description: "Carta de monstro (Necromancer Card). INT +1, +10% dano Morto-Vivo/Demônio. Compound on: Weapon." },
  4229: { id: 4229, name: "Fallen Bishop Hibram Card", category: 'card', icon: './src/assets/items/item_4229.gif', weight: 1, buyPrice: 20, sellPrice: 10, description: "Carta de monstro (Fallen Bishop Hibram Card). MVP: INT +5, MaxSP +10%, +25% vs Humanoide/Anjo. Compound on: Footgear." },
};

export const EP11_MONSTERS: Record<number, MonsterDef> = {
  1015: {
    id: 1015, name: "Zombie", level: 15, hp: 534, baseExp: 50, jobExp: 33,
    atkMin: 27, atkMax: 36, def: 0, mdef: 10,
    stats: {"str":14,"agi":13,"vit":14,"int":12,"dex":17,"luk":10}, size: 'Medium', race: 'Undead', element: 'undead', elementLevel: 1,
    attackRange: 1.4, walkSpeed: 350, attackDelayMs: 2400, behavior: ["Aggressive"],
    sheetUrl: './src/assets/mobs/sheet_mob_1015.png', sheetFrames: 12, cellW: 56, cellH: 89,
    skills: [{"name":"Undead Strike","element":"undead","mult":1.35,"chance":0.18}], drops: [{"itemId":909,"baseRate":45},{"itemId":501,"baseRate":15},{"itemId":1010,"baseRate":3},{"itemId":717,"baseRate":3.5},{"itemId":4017,"baseRate":0.02,"stealProtected":true}],
  },
  1076: {
    id: 1076, name: "Skeleton", level: 10, hp: 234, baseExp: 27, jobExp: 16,
    atkMin: 17, atkMax: 22, def: 5, mdef: 0,
    stats: {"str":10,"agi":10,"vit":10,"int":10,"dex":15,"luk":10}, size: 'Medium', race: 'Undead', element: 'undead', elementLevel: 1,
    attackRange: 1.4, walkSpeed: 280, attackDelayMs: 1900, behavior: ["Aggressive"],
    sheetUrl: './src/assets/mobs/sheet_mob_1076.png', sheetFrames: 10, cellW: 78, cellH: 89,
    skills: [{"name":"Undead Strike","element":"undead","mult":1.35,"chance":0.18}], drops: [{"itemId":909,"baseRate":45},{"itemId":501,"baseRate":15},{"itemId":1010,"baseRate":3},{"itemId":717,"baseRate":3.5},{"itemId":4038,"baseRate":0.02,"stealProtected":true}],
  },
  1028: {
    id: 1028, name: "Soldier Skeleton", level: 29, hp: 2334, baseExp: 373, jobExp: 262,
    atkMin: 155, atkMax: 193, def: 10, mdef: 5,
    stats: {"str":26,"agi":25,"vit":28,"int":23,"dex":32,"luk":15}, size: 'Medium', race: 'Undead', element: 'undead', elementLevel: 1,
    attackRange: 1.4, walkSpeed: 220, attackDelayMs: 1700, behavior: ["Aggressive"],
    sheetUrl: './src/assets/mobs/sheet_mob_1028.png', sheetFrames: 10, cellW: 70, cellH: 89,
    skills: [{"name":"Undead Strike","element":"undead","mult":1.35,"chance":0.18}], drops: [{"itemId":911,"baseRate":40},{"itemId":502,"baseRate":12},{"itemId":756,"baseRate":2.5},{"itemId":757,"baseRate":2.5},{"itemId":717,"baseRate":3.5},{"itemId":4063,"baseRate":0.02,"stealProtected":true}],
  },
  1016: {
    id: 1016, name: "Archer Skeleton", level: 31, hp: 3200, baseExp: 483, jobExp: 283,
    atkMin: 168, atkMax: 215, def: 10, mdef: 15,
    stats: {"str":28,"agi":26,"vit":29,"int":25,"dex":34,"luk":16}, size: 'Medium', race: 'Undead', element: 'undead', elementLevel: 1,
    attackRange: 5.2, walkSpeed: 240, attackDelayMs: 1850, behavior: ["Aggressive"],
    sheetUrl: './src/assets/mobs/sheet_mob_1016.png', sheetFrames: 6, cellW: 59, cellH: 88,
    skills: [{"name":"Undead Strike","element":"undead","mult":1.35,"chance":0.18}], drops: [{"itemId":911,"baseRate":40},{"itemId":502,"baseRate":12},{"itemId":756,"baseRate":2.5},{"itemId":757,"baseRate":2.5},{"itemId":717,"baseRate":3.5},{"itemId":4061,"baseRate":0.02,"stealProtected":true}],
  },
  1026: {
    id: 1026, name: "Munak", level: 30, hp: 2872, baseExp: 418, jobExp: 229,
    atkMin: 144, atkMax: 183, def: 5, mdef: 15,
    stats: {"str":27,"agi":26,"vit":29,"int":24,"dex":33,"luk":15}, size: 'Medium', race: 'Undead', element: 'undead', elementLevel: 1,
    attackRange: 1.4, walkSpeed: 270, attackDelayMs: 1900, behavior: ["Aggressive"],
    sheetUrl: './src/assets/mobs/sheet_mob_1026.png', sheetFrames: 9, cellW: 59, cellH: 105,
    skills: [{"name":"Undead Strike","element":"undead","mult":1.35,"chance":0.18}], drops: [{"itemId":911,"baseRate":40},{"itemId":502,"baseRate":12},{"itemId":756,"baseRate":2.5},{"itemId":757,"baseRate":2.5},{"itemId":717,"baseRate":3.5},{"itemId":4049,"baseRate":0.02,"stealProtected":true}],
  },
  1188: {
    id: 1188, name: "Bongun", level: 32, hp: 3340, baseExp: 489, jobExp: 302,
    atkMin: 175, atkMax: 212, def: 15, mdef: 20,
    stats: {"str":29,"agi":27,"vit":30,"int":26,"dex":35,"luk":16}, size: 'Medium', race: 'Undead', element: 'undead', elementLevel: 1,
    attackRange: 1.4, walkSpeed: 250, attackDelayMs: 1800, behavior: ["Aggressive"],
    sheetUrl: './src/assets/mobs/sheet_mob_1188.png', sheetFrames: 8, cellW: 36, cellH: 91,
    skills: [{"name":"Undead Strike","element":"undead","mult":1.35,"chance":0.18}], drops: [{"itemId":911,"baseRate":40},{"itemId":502,"baseRate":12},{"itemId":756,"baseRate":2.5},{"itemId":757,"baseRate":2.5},{"itemId":717,"baseRate":3.5},{"itemId":4053,"baseRate":0.02,"stealProtected":true}],
  },
  1170: {
    id: 1170, name: "Sohee", level: 33, hp: 3890, baseExp: 715, jobExp: 530,
    atkMin: 192, atkMax: 235, def: 5, mdef: 40,
    stats: {"str":30,"agi":28,"vit":31,"int":26,"dex":36,"luk":17}, size: 'Medium', race: 'Demon', element: 'water', elementLevel: 1,
    attackRange: 1.6, walkSpeed: 230, attackDelayMs: 1750, behavior: ["Passive"],
    sheetUrl: './src/assets/mobs/sheet_mob_1170.png', sheetFrames: 5, cellW: 110, cellH: 107,
    skills: [{"name":"Water Strike","element":"water","mult":1.35,"chance":0.18}], drops: [{"itemId":911,"baseRate":40},{"itemId":502,"baseRate":12},{"itemId":756,"baseRate":2.5},{"itemId":757,"baseRate":2.5},{"itemId":991,"baseRate":4},{"itemId":4094,"baseRate":0.02,"stealProtected":true}],
  },
  1071: {
    id: 1071, name: "Pirate Skeleton", level: 22, hp: 1150, baseExp: 220, jobExp: 145,
    atkMin: 84, atkMax: 112, def: 8, mdef: 5,
    stats: {"str":20,"agi":19,"vit":21,"int":18,"dex":24,"luk":11}, size: 'Medium', race: 'Undead', element: 'undead', elementLevel: 1,
    attackRange: 1.4, walkSpeed: 240, attackDelayMs: 1750, behavior: ["Aggressive"],
    sheetUrl: './src/assets/mobs/sheet_mob_1071.png', sheetFrames: 7, cellW: 48, cellH: 92,
    skills: [{"name":"Undead Strike","element":"undead","mult":1.35,"chance":0.18}], drops: [{"itemId":909,"baseRate":45},{"itemId":501,"baseRate":15},{"itemId":1010,"baseRate":3},{"itemId":717,"baseRate":3.5},{"itemId":4043,"baseRate":0.02,"stealProtected":true}],
  },
  1179: {
    id: 1179, name: "Whisper", level: 34, hp: 1796, baseExp: 582, jobExp: 630,
    atkMin: 152, atkMax: 188, def: 0, mdef: 20,
    stats: {"str":31,"agi":29,"vit":32,"int":27,"dex":37,"luk":17}, size: 'Small', race: 'Demon', element: 'ghost', elementLevel: 3,
    attackRange: 1.6, walkSpeed: 180, attackDelayMs: 1550, behavior: ["Aggressive"],
    sheetUrl: './src/assets/mobs/sheet_mob_1179.png', sheetFrames: 5, cellW: 35, cellH: 43,
    skills: [{"name":"Ghost Strike","element":"ghost","mult":1.35,"chance":0.18}], drops: [{"itemId":911,"baseRate":40},{"itemId":502,"baseRate":12},{"itemId":756,"baseRate":2.5},{"itemId":757,"baseRate":2.5},{"itemId":4073,"baseRate":0.02,"stealProtected":true}],
  },
  1143: {
    id: 1143, name: "Marionette", level: 45, hp: 5192, baseExp: 1654, jobExp: 1254,
    atkMin: 321, atkMax: 395, def: 12, mdef: 45,
    stats: {"str":41,"agi":38,"vit":43,"int":36,"dex":50,"luk":23}, size: 'Small', race: 'Demon', element: 'ghost', elementLevel: 3,
    attackRange: 1.8, walkSpeed: 210, attackDelayMs: 1650, behavior: ["Aggressive"],
    sheetUrl: './src/assets/mobs/sheet_mob_1143.png', sheetFrames: 6, cellW: 63, cellH: 109,
    skills: [{"name":"Ghost Strike","element":"ghost","mult":1.35,"chance":0.18}], drops: [{"itemId":912,"baseRate":38},{"itemId":503,"baseRate":12},{"itemId":756,"baseRate":4},{"itemId":757,"baseRate":4},{"itemId":504,"baseRate":5},{"itemId":4080,"baseRate":0.02,"stealProtected":true}],
  },
  1130: {
    id: 1130, name: "Jakk", level: 40, hp: 4438, baseExp: 1180, jobExp: 745,
    atkMin: 274, atkMax: 342, def: 10, mdef: 30,
    stats: {"str":36,"agi":34,"vit":38,"int":32,"dex":44,"luk":20}, size: 'Medium', race: 'Formless', element: 'fire', elementLevel: 2,
    attackRange: 1.6, walkSpeed: 210, attackDelayMs: 1700, behavior: ["Aggressive"],
    sheetUrl: './src/assets/mobs/sheet_mob_1130.png', sheetFrames: 3, cellW: 67, cellH: 96,
    skills: [{"name":"Fire Strike","element":"fire","mult":1.35,"chance":0.18}], drops: [{"itemId":911,"baseRate":40},{"itemId":502,"baseRate":12},{"itemId":756,"baseRate":2.5},{"itemId":757,"baseRate":2.5},{"itemId":4086,"baseRate":0.02,"stealProtected":true}],
  },
  1036: {
    id: 1036, name: "Ghoul", level: 40, hp: 5418, baseExp: 1088, jobExp: 621,
    atkMin: 340, atkMax: 415, def: 10, mdef: 20,
    stats: {"str":36,"agi":34,"vit":38,"int":32,"dex":44,"luk":20}, size: 'Medium', race: 'Undead', element: 'undead', elementLevel: 2,
    attackRange: 1.4, walkSpeed: 270, attackDelayMs: 1850, behavior: ["Aggressive"],
    sheetUrl: './src/assets/mobs/sheet_mob_1036.png', sheetFrames: 12, cellW: 56, cellH: 89,
    skills: [{"name":"Undead Strike","element":"undead","mult":1.35,"chance":0.18}], drops: [{"itemId":911,"baseRate":40},{"itemId":502,"baseRate":12},{"itemId":756,"baseRate":2.5},{"itemId":757,"baseRate":2.5},{"itemId":717,"baseRate":3.5},{"itemId":4089,"baseRate":0.02,"stealProtected":true}],
  },
  1061: {
    id: 1061, name: "Nightmare", level: 49, hp: 4437, baseExp: 2088, jobExp: 1620,
    atkMin: 382, atkMax: 462, def: 15, mdef: 40,
    stats: {"str":44,"agi":42,"vit":47,"int":39,"dex":54,"luk":25}, size: 'Large', race: 'Demon', element: 'ghost', elementLevel: 3,
    attackRange: 1.6, walkSpeed: 160, attackDelayMs: 1550, behavior: ["Aggressive"],
    sheetUrl: './src/assets/mobs/sheet_mob_1061.png', sheetFrames: 10, cellW: 113, cellH: 129,
    skills: [{"name":"Ghost Strike","element":"ghost","mult":1.35,"chance":0.18}], drops: [{"itemId":912,"baseRate":38},{"itemId":503,"baseRate":12},{"itemId":756,"baseRate":4},{"itemId":757,"baseRate":4},{"itemId":504,"baseRate":5},{"itemId":4090,"baseRate":0.02,"stealProtected":true}],
  },
  1046: {
    id: 1046, name: "Doppelganger", level: 72, hp: 249000, baseExp: 51480, jobExp: 10725,
    atkMin: 1120, atkMax: 1560, def: 60, mdef: 35,
    stats: {"str":65,"agi":61,"vit":68,"int":58,"dex":79,"luk":36}, size: 'Medium', race: 'Demon', element: 'shadow', elementLevel: 3,
    attackRange: 1.8, walkSpeed: 140, attackDelayMs: 1150, behavior: ["Aggressive","MVP Boss"],
    sheetUrl: './src/assets/mobs/sheet_mob_1046.png', sheetFrames: 8, cellW: 39, cellH: 98,
    skills: [{"name":"Shadow Strike","element":"shadow","mult":1.75,"chance":0.28}], drops: [{"itemId":912,"baseRate":35},{"itemId":504,"baseRate":14},{"itemId":505,"baseRate":4},{"itemId":984,"baseRate":2.2},{"itemId":985,"baseRate":2.2},{"itemId":717,"baseRate":3.5},{"itemId":603,"baseRate":35},{"itemId":607,"baseRate":25},{"itemId":984,"baseRate":45},{"itemId":985,"baseRate":45},{"itemId":969,"baseRate":30},{"itemId":4137,"baseRate":0.05,"stealProtected":true}],
  },
  1112: {
    id: 1112, name: "Drake", level: 70, hp: 198000, baseExp: 32400, jobExp: 25600,
    atkMin: 980, atkMax: 1320, def: 30, mdef: 45,
    stats: {"str":63,"agi":60,"vit":67,"int":56,"dex":77,"luk":35}, size: 'Medium', race: 'Undead', element: 'undead', elementLevel: 1,
    attackRange: 1.8, walkSpeed: 200, attackDelayMs: 1450, behavior: ["Aggressive","MVP Boss"],
    sheetUrl: './src/assets/mobs/sheet_mob_1112.png', sheetFrames: 7, cellW: 60, cellH: 119,
    skills: [{"name":"Undead Strike","element":"undead","mult":1.75,"chance":0.28}], drops: [{"itemId":912,"baseRate":35},{"itemId":504,"baseRate":14},{"itemId":505,"baseRate":4},{"itemId":984,"baseRate":2.2},{"itemId":985,"baseRate":2.2},{"itemId":717,"baseRate":3.5},{"itemId":603,"baseRate":35},{"itemId":607,"baseRate":25},{"itemId":984,"baseRate":45},{"itemId":985,"baseRate":45},{"itemId":969,"baseRate":30},{"itemId":4134,"baseRate":0.05,"stealProtected":true}],
  },
  1150: {
    id: 1150, name: "Moonlight Flower", level: 67, hp: 120000, baseExp: 27500, jobExp: 19200,
    atkMin: 720, atkMax: 980, def: 10, mdef: 55,
    stats: {"str":60,"agi":57,"vit":64,"int":54,"dex":74,"luk":34}, size: 'Medium', race: 'Demon', element: 'fire', elementLevel: 3,
    attackRange: 2, walkSpeed: 150, attackDelayMs: 1350, behavior: ["Aggressive","MVP Boss"],
    sheetUrl: './src/assets/mobs/sheet_mob_1150.png', sheetFrames: 6, cellW: 81, cellH: 90,
    skills: [{"name":"Fire Strike","element":"fire","mult":1.75,"chance":0.28}], drops: [{"itemId":912,"baseRate":35},{"itemId":504,"baseRate":14},{"itemId":505,"baseRate":4},{"itemId":984,"baseRate":2.2},{"itemId":985,"baseRate":2.2},{"itemId":603,"baseRate":35},{"itemId":607,"baseRate":25},{"itemId":984,"baseRate":45},{"itemId":985,"baseRate":45},{"itemId":969,"baseRate":30},{"itemId":4131,"baseRate":0.05,"stealProtected":true}],
  },
  1041: {
    id: 1041, name: "Mummy", level: 37, hp: 5176, baseExp: 1050, jobExp: 625,
    atkMin: 295, atkMax: 358, def: 10, mdef: 20,
    stats: {"str":33,"agi":31,"vit":35,"int":30,"dex":41,"luk":19}, size: 'Medium', race: 'Undead', element: 'undead', elementLevel: 2,
    attackRange: 1.4, walkSpeed: 280, attackDelayMs: 1900, behavior: ["Aggressive"],
    sheetUrl: './src/assets/mobs/sheet_mob_1041.png', sheetFrames: 6, cellW: 50, cellH: 87,
    skills: [{"name":"Undead Strike","element":"undead","mult":1.35,"chance":0.18}], drops: [{"itemId":911,"baseRate":40},{"itemId":502,"baseRate":12},{"itemId":756,"baseRate":2.5},{"itemId":757,"baseRate":2.5},{"itemId":717,"baseRate":3.5},{"itemId":4058,"baseRate":0.02,"stealProtected":true}],
  },
  1032: {
    id: 1032, name: "Verit", level: 38, hp: 5272, baseExp: 1104, jobExp: 631,
    atkMin: 326, atkMax: 389, def: 12, mdef: 15,
    stats: {"str":34,"agi":32,"vit":36,"int":30,"dex":42,"luk":19}, size: 'Medium', race: 'Undead', element: 'undead', elementLevel: 1,
    attackRange: 1.4, walkSpeed: 230, attackDelayMs: 1750, behavior: ["Looter"],
    sheetUrl: './src/assets/mobs/sheet_mob_1032.png', sheetFrames: 8, cellW: 71, cellH: 70,
    skills: [{"name":"Undead Strike","element":"undead","mult":1.35,"chance":0.18}], drops: [{"itemId":911,"baseRate":40},{"itemId":502,"baseRate":12},{"itemId":756,"baseRate":2.5},{"itemId":757,"baseRate":2.5},{"itemId":717,"baseRate":3.5},{"itemId":4055,"baseRate":0.02,"stealProtected":true}],
  },
  1029: {
    id: 1029, name: "Isis", level: 47, hp: 7945, baseExp: 2130, jobExp: 1268,
    atkMin: 452, atkMax: 554, def: 15, mdef: 35,
    stats: {"str":42,"agi":40,"vit":45,"int":38,"dex":52,"luk":24}, size: 'Large', race: 'Demon', element: 'shadow', elementLevel: 1,
    attackRange: 1.8, walkSpeed: 210, attackDelayMs: 1650, behavior: ["Aggressive"],
    sheetUrl: './src/assets/mobs/sheet_mob_1029.png', sheetFrames: 7, cellW: 92, cellH: 108,
    skills: [{"name":"Shadow Strike","element":"shadow","mult":1.35,"chance":0.18}], drops: [{"itemId":912,"baseRate":38},{"itemId":503,"baseRate":12},{"itemId":756,"baseRate":4},{"itemId":757,"baseRate":4},{"itemId":504,"baseRate":5},{"itemId":717,"baseRate":3.5},{"itemId":4117,"baseRate":0.02,"stealProtected":true}],
  },
  1149: {
    id: 1149, name: "Minorous", level: 52, hp: 9605, baseExp: 3145, jobExp: 1695,
    atkMin: 585, atkMax: 710, def: 25, mdef: 15,
    stats: {"str":47,"agi":44,"vit":49,"int":42,"dex":57,"luk":26}, size: 'Large', race: 'Brute', element: 'fire', elementLevel: 2,
    attackRange: 1.8, walkSpeed: 220, attackDelayMs: 1750, behavior: ["Aggressive"],
    sheetUrl: './src/assets/mobs/sheet_mob_1149.png', sheetFrames: 7, cellW: 120, cellH: 126,
    skills: [{"name":"Fire Strike","element":"fire","mult":1.35,"chance":0.18}], drops: [{"itemId":912,"baseRate":38},{"itemId":503,"baseRate":12},{"itemId":756,"baseRate":4},{"itemId":757,"baseRate":4},{"itemId":504,"baseRate":5},{"itemId":4097,"baseRate":0.02,"stealProtected":true}],
  },
  1154: {
    id: 1154, name: "Pasana", level: 61, hp: 11510, baseExp: 4180, jobExp: 2610,
    atkMin: 640, atkMax: 785, def: 22, mdef: 25,
    stats: {"str":55,"agi":52,"vit":58,"int":49,"dex":67,"luk":31}, size: 'Medium', race: 'Demi-Human', element: 'fire', elementLevel: 2,
    attackRange: 1.6, walkSpeed: 190, attackDelayMs: 1550, behavior: ["Aggressive"],
    sheetUrl: './src/assets/mobs/sheet_mob_1154.png', sheetFrames: 8, cellW: 85, cellH: 91,
    skills: [{"name":"Fire Strike","element":"fire","mult":1.35,"chance":0.18}], drops: [{"itemId":912,"baseRate":38},{"itemId":503,"baseRate":12},{"itemId":756,"baseRate":4},{"itemId":757,"baseRate":4},{"itemId":504,"baseRate":5},{"itemId":4100,"baseRate":0.02,"stealProtected":true}],
  },
  1098: {
    id: 1098, name: "Anubis", level: 75, hp: 38000, baseExp: 28000, jobExp: 22000,
    atkMin: 1050, atkMax: 1420, def: 25, mdef: 50,
    stats: {"str":68,"agi":64,"vit":71,"int":60,"dex":83,"luk":38}, size: 'Large', race: 'Demi-Human', element: 'undead', elementLevel: 4,
    attackRange: 2, walkSpeed: 210, attackDelayMs: 1650, behavior: ["Aggressive"],
    sheetUrl: './src/assets/mobs/sheet_mob_1098.png', sheetFrames: 7, cellW: 140, cellH: 190,
    skills: [{"name":"Undead Strike","element":"undead","mult":1.35,"chance":0.18}], drops: [{"itemId":912,"baseRate":35},{"itemId":504,"baseRate":14},{"itemId":505,"baseRate":4},{"itemId":984,"baseRate":2.2},{"itemId":985,"baseRate":2.2},{"itemId":717,"baseRate":3.5},{"itemId":4107,"baseRate":0.02,"stealProtected":true}],
  },
  1140: {
    id: 1140, name: "Marduk", level: 54, hp: 8450, baseExp: 3300, jobExp: 2140,
    atkMin: 420, atkMax: 535, def: 15, mdef: 45,
    stats: {"str":49,"agi":46,"vit":51,"int":43,"dex":59,"luk":27}, size: 'Large', race: 'Demi-Human', element: 'fire', elementLevel: 1,
    attackRange: 2.2, walkSpeed: 220, attackDelayMs: 1700, behavior: ["Aggressive"],
    sheetUrl: './src/assets/mobs/sheet_mob_1140.png', sheetFrames: 6, cellW: 85, cellH: 131,
    skills: [{"name":"Fire Strike","element":"fire","mult":1.35,"chance":0.18}], drops: [{"itemId":912,"baseRate":38},{"itemId":503,"baseRate":12},{"itemId":756,"baseRate":4},{"itemId":757,"baseRate":4},{"itemId":504,"baseRate":5},{"itemId":4093,"baseRate":0.02,"stealProtected":true}],
  },
  1146: {
    id: 1146, name: "Matyr", level: 35, hp: 3420, baseExp: 910, jobExp: 590,
    atkMin: 265, atkMax: 335, def: 12, mdef: 15,
    stats: {"str":32,"agi":30,"vit":33,"int":28,"dex":39,"luk":18}, size: 'Medium', race: 'Brute', element: 'shadow', elementLevel: 2,
    attackRange: 1.4, walkSpeed: 170, attackDelayMs: 1500, behavior: ["Aggressive"],
    sheetUrl: './src/assets/mobs/sheet_mob_1146.png', sheetFrames: 5, cellW: 85, cellH: 41,
    skills: [{"name":"Shadow Strike","element":"shadow","mult":1.35,"chance":0.18}], drops: [{"itemId":911,"baseRate":40},{"itemId":502,"baseRate":12},{"itemId":756,"baseRate":2.5},{"itemId":757,"baseRate":2.5},{"itemId":717,"baseRate":3.5},{"itemId":4092,"baseRate":0.02,"stealProtected":true}],
  },
  1038: {
    id: 1038, name: "Osiris", level: 78, hp: 415400, baseExp: 71500, jobExp: 28600,
    atkMin: 1450, atkMax: 2100, def: 25, mdef: 40,
    stats: {"str":70,"agi":66,"vit":74,"int":62,"dex":86,"luk":39}, size: 'Medium', race: 'Undead', element: 'undead', elementLevel: 4,
    attackRange: 2, walkSpeed: 160, attackDelayMs: 1300, behavior: ["Aggressive","MVP Boss"],
    sheetUrl: './src/assets/mobs/sheet_mob_1038.png', sheetFrames: 6, cellW: 50, cellH: 93,
    skills: [{"name":"Undead Strike","element":"undead","mult":1.75,"chance":0.28}], drops: [{"itemId":912,"baseRate":35},{"itemId":504,"baseRate":14},{"itemId":505,"baseRate":4},{"itemId":984,"baseRate":2.2},{"itemId":985,"baseRate":2.2},{"itemId":717,"baseRate":3.5},{"itemId":603,"baseRate":35},{"itemId":607,"baseRate":25},{"itemId":984,"baseRate":45},{"itemId":985,"baseRate":45},{"itemId":969,"baseRate":30},{"itemId":4136,"baseRate":0.05,"stealProtected":true}],
  },
  1157: {
    id: 1157, name: "Pharaoh", level: 85, hp: 445997, baseExp: 84500, jobExp: 49200,
    atkMin: 1520, atkMax: 2280, def: 35, mdef: 55,
    stats: {"str":77,"agi":72,"vit":81,"int":68,"dex":94,"luk":43}, size: 'Large', race: 'Demi-Human', element: 'shadow', elementLevel: 3,
    attackRange: 2.2, walkSpeed: 175, attackDelayMs: 1350, behavior: ["Aggressive","MVP Boss"],
    sheetUrl: './src/assets/mobs/sheet_mob_1157.png', sheetFrames: 9, cellW: 39, cellH: 144,
    skills: [{"name":"Shadow Strike","element":"shadow","mult":1.75,"chance":0.28}], drops: [{"itemId":912,"baseRate":35},{"itemId":504,"baseRate":14},{"itemId":505,"baseRate":4},{"itemId":984,"baseRate":2.2},{"itemId":985,"baseRate":2.2},{"itemId":717,"baseRate":3.5},{"itemId":603,"baseRate":35},{"itemId":607,"baseRate":25},{"itemId":984,"baseRate":45},{"itemId":985,"baseRate":45},{"itemId":969,"baseRate":30},{"itemId":4144,"baseRate":0.05,"stealProtected":true}],
  },
  1147: {
    id: 1147, name: "Maya", level: 81, hp: 169000, baseExp: 42900, jobExp: 16100,
    atkMin: 1180, atkMax: 1650, def: 45, mdef: 35,
    stats: {"str":73,"agi":69,"vit":77,"int":65,"dex":89,"luk":41}, size: 'Large', race: 'Insect', element: 'earth', elementLevel: 4,
    attackRange: 1.8, walkSpeed: 180, attackDelayMs: 1350, behavior: ["Aggressive","MVP Boss"],
    sheetUrl: './src/assets/mobs/sheet_mob_1147.png', sheetFrames: 6, cellW: 130, cellH: 167,
    skills: [{"name":"Earth Strike","element":"earth","mult":1.75,"chance":0.28}], drops: [{"itemId":912,"baseRate":35},{"itemId":504,"baseRate":14},{"itemId":505,"baseRate":4},{"itemId":984,"baseRate":2.2},{"itemId":985,"baseRate":2.2},{"itemId":993,"baseRate":4},{"itemId":603,"baseRate":35},{"itemId":607,"baseRate":25},{"itemId":984,"baseRate":45},{"itemId":985,"baseRate":45},{"itemId":969,"baseRate":30},{"itemId":4145,"baseRate":0.05,"stealProtected":true}],
  },
  1163: {
    id: 1163, name: "Raydric", level: 61, hp: 12352, baseExp: 4005, jobExp: 2130,
    atkMin: 720, atkMax: 890, def: 40, mdef: 20,
    stats: {"str":55,"agi":52,"vit":58,"int":49,"dex":67,"luk":31}, size: 'Large', race: 'Demi-Human', element: 'shadow', elementLevel: 2,
    attackRange: 1.8, walkSpeed: 200, attackDelayMs: 1600, behavior: ["Aggressive"],
    sheetUrl: './src/assets/mobs/sheet_mob_1163.png', sheetFrames: 6, cellW: 39, cellH: 108,
    skills: [{"name":"Shadow Strike","element":"shadow","mult":1.35,"chance":0.18}], drops: [{"itemId":912,"baseRate":38},{"itemId":503,"baseRate":12},{"itemId":756,"baseRate":4},{"itemId":757,"baseRate":4},{"itemId":504,"baseRate":5},{"itemId":717,"baseRate":3.5},{"itemId":4103,"baseRate":0.02,"stealProtected":true}],
  },
  1276: {
    id: 1276, name: "Raydric Archer", level: 55, hp: 7510, baseExp: 2750, jobExp: 1715,
    atkMin: 515, atkMax: 650, def: 20, mdef: 20,
    stats: {"str":50,"agi":47,"vit":52,"int":44,"dex":61,"luk":28}, size: 'Medium', race: 'Demi-Human', element: 'shadow', elementLevel: 2,
    attackRange: 5.4, walkSpeed: 210, attackDelayMs: 1700, behavior: ["Aggressive"],
    sheetUrl: './src/assets/mobs/sheet_mob_1276.png', sheetFrames: 6, cellW: 51, cellH: 100,
    skills: [{"name":"Shadow Strike","element":"shadow","mult":1.35,"chance":0.18}], drops: [{"itemId":912,"baseRate":38},{"itemId":503,"baseRate":12},{"itemId":756,"baseRate":4},{"itemId":757,"baseRate":4},{"itemId":504,"baseRate":5},{"itemId":717,"baseRate":3.5},{"itemId":4129,"baseRate":0.02,"stealProtected":true}],
  },
  1219: {
    id: 1219, name: "Abysmal Knight", level: 74, hp: 31660, baseExp: 10950, jobExp: 6250,
    atkMin: 1220, atkMax: 1640, def: 45, mdef: 35,
    stats: {"str":67,"agi":63,"vit":70,"int":59,"dex":81,"luk":37}, size: 'Large', race: 'Demi-Human', element: 'shadow', elementLevel: 4,
    attackRange: 2, walkSpeed: 175, attackDelayMs: 1450, behavior: ["Aggressive"],
    sheetUrl: './src/assets/mobs/sheet_mob_1219.png', sheetFrames: 10, cellW: 184, cellH: 287,
    skills: [{"name":"Shadow Strike","element":"shadow","mult":1.35,"chance":0.18}], drops: [{"itemId":912,"baseRate":35},{"itemId":504,"baseRate":14},{"itemId":505,"baseRate":4},{"itemId":984,"baseRate":2.2},{"itemId":985,"baseRate":2.2},{"itemId":717,"baseRate":3.5},{"itemId":4104,"baseRate":0.02,"stealProtected":true}],
  },
  1117: {
    id: 1117, name: "Evil Druid", level: 57, hp: 10845, baseExp: 3410, jobExp: 2870,
    atkMin: 510, atkMax: 635, def: 20, mdef: 45,
    stats: {"str":51,"agi":48,"vit":54,"int":46,"dex":63,"luk":29}, size: 'Medium', race: 'Undead', element: 'undead', elementLevel: 4,
    attackRange: 2, walkSpeed: 220, attackDelayMs: 1650, behavior: ["Aggressive"],
    sheetUrl: './src/assets/mobs/sheet_mob_1117.png', sheetFrames: 8, cellW: 107, cellH: 147,
    skills: [{"name":"Undead Strike","element":"undead","mult":1.35,"chance":0.18}], drops: [{"itemId":912,"baseRate":38},{"itemId":503,"baseRate":12},{"itemId":756,"baseRate":4},{"itemId":757,"baseRate":4},{"itemId":504,"baseRate":5},{"itemId":717,"baseRate":3.5},{"itemId":4102,"baseRate":0.02,"stealProtected":true}],
  },
  1191: {
    id: 1191, name: "Mimic", level: 56, hp: 6120, baseExp: 2720, jobExp: 2720,
    atkMin: 480, atkMax: 695, def: 25, mdef: 35,
    stats: {"str":50,"agi":48,"vit":53,"int":45,"dex":62,"luk":28}, size: 'Medium', race: 'Formless', element: 'neutral', elementLevel: 3,
    attackRange: 1.5, walkSpeed: 140, attackDelayMs: 1350, behavior: ["Aggressive"],
    sheetUrl: './src/assets/mobs/sheet_mob_1191.png', sheetFrames: 2, cellW: 37, cellH: 39,
    skills: [{"name":"Heavy Blow","element":"neutral","mult":1.3,"chance":0.16}], drops: [{"itemId":912,"baseRate":38},{"itemId":503,"baseRate":12},{"itemId":756,"baseRate":4},{"itemId":757,"baseRate":4},{"itemId":504,"baseRate":5},{"itemId":4109,"baseRate":0.02,"stealProtected":true}],
  },
  1195: {
    id: 1195, name: "Rideword", level: 53, hp: 7890, baseExp: 2640, jobExp: 2950,
    atkMin: 515, atkMax: 640, def: 15, mdef: 35,
    stats: {"str":48,"agi":45,"vit":50,"int":42,"dex":58,"luk":27}, size: 'Small', race: 'Formless', element: 'neutral', elementLevel: 3,
    attackRange: 1.6, walkSpeed: 180, attackDelayMs: 1550, behavior: ["Aggressive"],
    sheetUrl: './src/assets/mobs/sheet_mob_1195.png', sheetFrames: 4, cellW: 40, cellH: 35,
    skills: [{"name":"Heavy Blow","element":"neutral","mult":1.3,"chance":0.16}], drops: [{"itemId":912,"baseRate":38},{"itemId":503,"baseRate":12},{"itemId":756,"baseRate":4},{"itemId":757,"baseRate":4},{"itemId":504,"baseRate":5},{"itemId":4111,"baseRate":0.02,"stealProtected":true}],
  },
  1197: {
    id: 1197, name: "Zombie Prisoner", level: 53, hp: 9320, baseExp: 2850, jobExp: 1520,
    atkMin: 565, atkMax: 685, def: 15, mdef: 20,
    stats: {"str":48,"agi":45,"vit":50,"int":42,"dex":58,"luk":27}, size: 'Medium', race: 'Undead', element: 'undead', elementLevel: 2,
    attackRange: 1.4, walkSpeed: 240, attackDelayMs: 1800, behavior: ["Aggressive"],
    sheetUrl: './src/assets/mobs/sheet_mob_1197.png', sheetFrames: 6, cellW: 83, cellH: 87,
    skills: [{"name":"Undead Strike","element":"undead","mult":1.35,"chance":0.18}], drops: [{"itemId":912,"baseRate":38},{"itemId":503,"baseRate":12},{"itemId":756,"baseRate":4},{"itemId":757,"baseRate":4},{"itemId":504,"baseRate":5},{"itemId":717,"baseRate":3.5},{"itemId":4017,"baseRate":0.02,"stealProtected":true}],
  },
  1196: {
    id: 1196, name: "Skeleton Prisoner", level: 51, hp: 8290, baseExp: 2480, jobExp: 1410,
    atkMin: 510, atkMax: 625, def: 18, mdef: 15,
    stats: {"str":46,"agi":43,"vit":48,"int":41,"dex":56,"luk":26}, size: 'Medium', race: 'Undead', element: 'undead', elementLevel: 2,
    attackRange: 1.4, walkSpeed: 210, attackDelayMs: 1650, behavior: ["Aggressive"],
    sheetUrl: './src/assets/mobs/sheet_mob_1196.png', sheetFrames: 6, cellW: 56, cellH: 104,
    skills: [{"name":"Undead Strike","element":"undead","mult":1.35,"chance":0.18}], drops: [{"itemId":912,"baseRate":38},{"itemId":503,"baseRate":12},{"itemId":756,"baseRate":4},{"itemId":757,"baseRate":4},{"itemId":504,"baseRate":5},{"itemId":717,"baseRate":3.5},{"itemId":4063,"baseRate":0.02,"stealProtected":true}],
  },
  1208: {
    id: 1208, name: "Wanderer", level: 67, hp: 18360, baseExp: 5720, jobExp: 4580,
    atkMin: 910, atkMax: 1210, def: 30, mdef: 35,
    stats: {"str":60,"agi":57,"vit":64,"int":54,"dex":74,"luk":34}, size: 'Medium', race: 'Demon', element: 'wind', elementLevel: 2,
    attackRange: 1.8, walkSpeed: 145, attackDelayMs: 1350, behavior: ["Aggressive"],
    sheetUrl: './src/assets/mobs/sheet_mob_1208.png', sheetFrames: 7, cellW: 91, cellH: 115,
    skills: [{"name":"Wind Strike","element":"wind","mult":1.35,"chance":0.18}], drops: [{"itemId":912,"baseRate":35},{"itemId":504,"baseRate":14},{"itemId":505,"baseRate":4},{"itemId":984,"baseRate":2.2},{"itemId":985,"baseRate":2.2},{"itemId":4130,"baseRate":0.02,"stealProtected":true}],
  },
  1272: {
    id: 1272, name: "Dark Lord", level: 80, hp: 720000, baseExp: 95800, jobExp: 52000,
    atkMin: 1920, atkMax: 2750, def: 35, mdef: 65,
    stats: {"str":72,"agi":68,"vit":76,"int":64,"dex":88,"luk":40}, size: 'Large', race: 'Demon', element: 'undead', elementLevel: 4,
    attackRange: 2.2, walkSpeed: 170, attackDelayMs: 1350, behavior: ["Aggressive","MVP Boss"],
    sheetUrl: './src/assets/mobs/sheet_mob_1272.png', sheetFrames: 6, cellW: 153, cellH: 215,
    skills: [{"name":"Undead Strike","element":"undead","mult":1.75,"chance":0.28}], drops: [{"itemId":912,"baseRate":35},{"itemId":504,"baseRate":14},{"itemId":505,"baseRate":4},{"itemId":984,"baseRate":2.2},{"itemId":985,"baseRate":2.2},{"itemId":717,"baseRate":3.5},{"itemId":603,"baseRate":35},{"itemId":607,"baseRate":25},{"itemId":984,"baseRate":45},{"itemId":985,"baseRate":45},{"itemId":969,"baseRate":30},{"itemId":4146,"baseRate":0.05,"stealProtected":true}],
  },
  1039: {
    id: 1039, name: "Baphomet", level: 81, hp: 668000, baseExp: 107250, jobExp: 37895,
    atkMin: 2150, atkMax: 3120, def: 35, mdef: 45,
    stats: {"str":73,"agi":69,"vit":77,"int":65,"dex":89,"luk":41}, size: 'Large', race: 'Demon', element: 'shadow', elementLevel: 3,
    attackRange: 2.2, walkSpeed: 140, attackDelayMs: 1250, behavior: ["Aggressive","MVP Boss"],
    sheetUrl: './src/assets/mobs/sheet_mob_1039.png', sheetFrames: 8, cellW: 99, cellH: 120,
    skills: [{"name":"Shadow Strike","element":"shadow","mult":1.75,"chance":0.28}], drops: [{"itemId":912,"baseRate":35},{"itemId":504,"baseRate":14},{"itemId":505,"baseRate":4},{"itemId":984,"baseRate":2.2},{"itemId":985,"baseRate":2.2},{"itemId":717,"baseRate":3.5},{"itemId":603,"baseRate":35},{"itemId":607,"baseRate":25},{"itemId":984,"baseRate":45},{"itemId":985,"baseRate":45},{"itemId":969,"baseRate":30},{"itemId":4142,"baseRate":0.05,"stealProtected":true}],
  },
  1193: {
    id: 1193, name: "Alarm", level: 58, hp: 10647, baseExp: 3987, jobExp: 2300,
    atkMin: 520, atkMax: 665, def: 25, mdef: 20,
    stats: {"str":52,"agi":49,"vit":55,"int":46,"dex":64,"luk":29}, size: 'Medium', race: 'Formless', element: 'neutral', elementLevel: 3,
    attackRange: 1.6, walkSpeed: 230, attackDelayMs: 1700, behavior: ["Aggressive"],
    sheetUrl: './src/assets/mobs/sheet_mob_1193.png', sheetFrames: 6, cellW: 99, cellH: 123,
    skills: [{"name":"Heavy Blow","element":"neutral","mult":1.3,"chance":0.16}], drops: [{"itemId":912,"baseRate":38},{"itemId":503,"baseRate":12},{"itemId":756,"baseRate":4},{"itemId":757,"baseRate":4},{"itemId":504,"baseRate":5},{"itemId":4112,"baseRate":0.02,"stealProtected":true}],
  },
  1269: {
    id: 1269, name: "Clock", level: 61, hp: 14860, baseExp: 4410, jobExp: 2790,
    atkMin: 645, atkMax: 820, def: 30, mdef: 25,
    stats: {"str":55,"agi":52,"vit":58,"int":49,"dex":67,"luk":31}, size: 'Medium', race: 'Formless', element: 'earth', elementLevel: 2,
    attackRange: 1.6, walkSpeed: 220, attackDelayMs: 1650, behavior: ["Aggressive"],
    sheetUrl: './src/assets/mobs/sheet_mob_1269.png', sheetFrames: 6, cellW: 68, cellH: 119,
    skills: [{"name":"Earth Strike","element":"earth","mult":1.35,"chance":0.18}], drops: [{"itemId":912,"baseRate":38},{"itemId":503,"baseRate":12},{"itemId":756,"baseRate":4},{"itemId":757,"baseRate":4},{"itemId":504,"baseRate":5},{"itemId":993,"baseRate":4},{"itemId":4113,"baseRate":0.02,"stealProtected":true}],
  },
  1199: {
    id: 1199, name: "Punk", level: 46, hp: 5630, baseExp: 1750, jobExp: 1410,
    atkMin: 340, atkMax: 420, def: 10, mdef: 25,
    stats: {"str":41,"agi":39,"vit":44,"int":37,"dex":51,"luk":23}, size: 'Small', race: 'Demon', element: 'wind', elementLevel: 1,
    attackRange: 1.6, walkSpeed: 185, attackDelayMs: 1550, behavior: ["Aggressive"],
    sheetUrl: './src/assets/mobs/sheet_mob_1199.png', sheetFrames: 4, cellW: 40, cellH: 39,
    skills: [{"name":"Wind Strike","element":"wind","mult":1.35,"chance":0.18}], drops: [{"itemId":912,"baseRate":38},{"itemId":503,"baseRate":12},{"itemId":756,"baseRate":4},{"itemId":757,"baseRate":4},{"itemId":504,"baseRate":5},{"itemId":4116,"baseRate":0.02,"stealProtected":true}],
  },
  1102: {
    id: 1102, name: "Bathory", level: 54, hp: 6190, baseExp: 2420, jobExp: 1760,
    atkMin: 410, atkMax: 520, def: 10, mdef: 45,
    stats: {"str":49,"agi":46,"vit":51,"int":43,"dex":59,"luk":27}, size: 'Medium', race: 'Demi-Human', element: 'shadow', elementLevel: 1,
    attackRange: 1.8, walkSpeed: 200, attackDelayMs: 1600, behavior: ["Aggressive"],
    sheetUrl: './src/assets/mobs/sheet_mob_1102.png', sheetFrames: 7, cellW: 93, cellH: 97,
    skills: [{"name":"Shadow Strike","element":"shadow","mult":1.35,"chance":0.18}], drops: [{"itemId":912,"baseRate":38},{"itemId":503,"baseRate":12},{"itemId":756,"baseRate":4},{"itemId":757,"baseRate":4},{"itemId":504,"baseRate":5},{"itemId":717,"baseRate":3.5},{"itemId":4095,"baseRate":0.02,"stealProtected":true}],
  },
  1206: {
    id: 1206, name: "Anolian", level: 64, hp: 13200, baseExp: 4860, jobExp: 3120,
    atkMin: 760, atkMax: 940, def: 35, mdef: 25,
    stats: {"str":58,"agi":54,"vit":61,"int":51,"dex":70,"luk":32}, size: 'Medium', race: 'Fish', element: 'water', elementLevel: 2,
    attackRange: 1.6, walkSpeed: 195, attackDelayMs: 1550, behavior: ["Aggressive"],
    sheetUrl: './src/assets/mobs/sheet_mob_1206.png', sheetFrames: 5, cellW: 89, cellH: 80,
    skills: [{"name":"Water Strike","element":"water","mult":1.35,"chance":0.18}], drops: [{"itemId":912,"baseRate":38},{"itemId":503,"baseRate":12},{"itemId":756,"baseRate":4},{"itemId":757,"baseRate":4},{"itemId":504,"baseRate":5},{"itemId":991,"baseRate":4},{"itemId":4118,"baseRate":0.02,"stealProtected":true}],
  },
  1216: {
    id: 1216, name: "Penomena", level: 57, hp: 10440, baseExp: 3670, jobExp: 2590,
    atkMin: 540, atkMax: 680, def: 15, mdef: 40,
    stats: {"str":51,"agi":48,"vit":54,"int":46,"dex":63,"luk":29}, size: 'Medium', race: 'Formless', element: 'poison', elementLevel: 2,
    attackRange: 1.8, walkSpeed: 220, attackDelayMs: 1650, behavior: ["Aggressive"],
    sheetUrl: './src/assets/mobs/sheet_mob_1216.png', sheetFrames: 6, cellW: 71, cellH: 67,
    skills: [{"name":"Poison Strike","element":"poison","mult":1.35,"chance":0.18}], drops: [{"itemId":912,"baseRate":38},{"itemId":503,"baseRate":12},{"itemId":756,"baseRate":4},{"itemId":757,"baseRate":4},{"itemId":504,"baseRate":5},{"itemId":4119,"baseRate":0.02,"stealProtected":true}],
  },
  1243: {
    id: 1243, name: "Sasquatch", level: 44, hp: 5890, baseExp: 1720, jobExp: 980,
    atkMin: 335, atkMax: 425, def: 18, mdef: 15,
    stats: {"str":40,"agi":37,"vit":42,"int":35,"dex":48,"luk":22}, size: 'Large', race: 'Brute', element: 'water', elementLevel: 2,
    attackRange: 1.6, walkSpeed: 220, attackDelayMs: 1700, behavior: ["Passive"],
    sheetUrl: './src/assets/mobs/sheet_mob_1243.png', sheetFrames: 8, cellW: 78, cellH: 112,
    skills: [{"name":"Water Strike","element":"water","mult":1.35,"chance":0.18}], drops: [{"itemId":911,"baseRate":40},{"itemId":502,"baseRate":12},{"itemId":756,"baseRate":2.5},{"itemId":757,"baseRate":2.5},{"itemId":991,"baseRate":4},{"itemId":4216,"baseRate":0.02,"stealProtected":true}],
  },
  1245: {
    id: 1245, name: "Cruiser", level: 43, hp: 4936, baseExp: 1580, jobExp: 1190,
    atkMin: 320, atkMax: 410, def: 12, mdef: 20,
    stats: {"str":39,"agi":37,"vit":41,"int":34,"dex":47,"luk":22}, size: 'Medium', race: 'Formless', element: 'neutral', elementLevel: 2,
    attackRange: 4.5, walkSpeed: 210, attackDelayMs: 1650, behavior: ["Aggressive"],
    sheetUrl: './src/assets/mobs/sheet_mob_1245.png', sheetFrames: 11, cellW: 75, cellH: 95,
    skills: [{"name":"Heavy Blow","element":"neutral","mult":1.3,"chance":0.16}], drops: [{"itemId":911,"baseRate":40},{"itemId":502,"baseRate":12},{"itemId":756,"baseRate":2.5},{"itemId":757,"baseRate":2.5},{"itemId":4122,"baseRate":0.02,"stealProtected":true}],
  },
  1246: {
    id: 1246, name: "Myst Case", level: 45, hp: 5760, baseExp: 1850, jobExp: 1420,
    atkMin: 350, atkMax: 445, def: 20, mdef: 25,
    stats: {"str":41,"agi":38,"vit":43,"int":36,"dex":50,"luk":23}, size: 'Medium', race: 'Formless', element: 'neutral', elementLevel: 2,
    attackRange: 1.6, walkSpeed: 210, attackDelayMs: 1650, behavior: ["Looter"],
    sheetUrl: './src/assets/mobs/sheet_mob_1246.png', sheetFrames: 2, cellW: 32, cellH: 57,
    skills: [{"name":"Heavy Blow","element":"neutral","mult":1.3,"chance":0.16}], drops: [{"itemId":912,"baseRate":38},{"itemId":503,"baseRate":12},{"itemId":756,"baseRate":4},{"itemId":757,"baseRate":4},{"itemId":504,"baseRate":5},{"itemId":4124,"baseRate":0.02,"stealProtected":true}],
  },
  1265: {
    id: 1265, name: "Cookie", level: 35, hp: 2950, baseExp: 820, jobExp: 640,
    atkMin: 210, atkMax: 275, def: 10, mdef: 20,
    stats: {"str":32,"agi":30,"vit":33,"int":28,"dex":39,"luk":18}, size: 'Small', race: 'Demi-Human', element: 'holy', elementLevel: 1,
    attackRange: 1.4, walkSpeed: 200, attackDelayMs: 1600, behavior: ["Passive"],
    sheetUrl: './src/assets/mobs/sheet_mob_1265.png', sheetFrames: 2, cellW: 32, cellH: 57,
    skills: [{"name":"Holy Strike","element":"holy","mult":1.35,"chance":0.18}], drops: [{"itemId":911,"baseRate":40},{"itemId":502,"baseRate":12},{"itemId":756,"baseRate":2.5},{"itemId":757,"baseRate":2.5},{"itemId":4125,"baseRate":0.02,"stealProtected":true}],
  },
  1251: {
    id: 1251, name: "Stormy Knight", level: 77, hp: 328000, baseExp: 66000, jobExp: 41200,
    atkMin: 1520, atkMax: 2150, def: 40, mdef: 45,
    stats: {"str":69,"agi":65,"vit":73,"int":62,"dex":85,"luk":39}, size: 'Large', race: 'Formless', element: 'wind', elementLevel: 4,
    attackRange: 2, walkSpeed: 165, attackDelayMs: 1350, behavior: ["Aggressive","MVP Boss"],
    sheetUrl: './src/assets/mobs/sheet_mob_1251.png', sheetFrames: 7, cellW: 152, cellH: 140,
    skills: [{"name":"Wind Strike","element":"wind","mult":1.75,"chance":0.28}], drops: [{"itemId":912,"baseRate":35},{"itemId":504,"baseRate":14},{"itemId":505,"baseRate":4},{"itemId":984,"baseRate":2.2},{"itemId":985,"baseRate":2.2},{"itemId":603,"baseRate":35},{"itemId":607,"baseRate":25},{"itemId":984,"baseRate":45},{"itemId":985,"baseRate":45},{"itemId":969,"baseRate":30},{"itemId":4147,"baseRate":0.05,"stealProtected":true}],
  },
  1271: {
    id: 1271, name: "Alligator", level: 49, hp: 7320, baseExp: 2140, jobExp: 1360,
    atkMin: 390, atkMax: 485, def: 22, mdef: 15,
    stats: {"str":44,"agi":42,"vit":47,"int":39,"dex":54,"luk":25}, size: 'Medium', race: 'Brute', element: 'water', elementLevel: 1,
    attackRange: 4, walkSpeed: 220, attackDelayMs: 1700, behavior: ["Passive"],
    sheetUrl: './src/assets/mobs/sheet_mob_1271.png', sheetFrames: 5, cellW: 83, cellH: 79,
    skills: [{"name":"Water Strike","element":"water","mult":1.35,"chance":0.18}], drops: [{"itemId":912,"baseRate":38},{"itemId":503,"baseRate":12},{"itemId":756,"baseRate":4},{"itemId":757,"baseRate":4},{"itemId":504,"baseRate":5},{"itemId":991,"baseRate":4},{"itemId":4126,"baseRate":0.02,"stealProtected":true}],
  },
  1317: {
    id: 1317, name: "Fur Seal", level: 53, hp: 8640, baseExp: 2850, jobExp: 1890,
    atkMin: 475, atkMax: 585, def: 18, mdef: 20,
    stats: {"str":48,"agi":45,"vit":50,"int":42,"dex":58,"luk":27}, size: 'Medium', race: 'Brute', element: 'water', elementLevel: 2,
    attackRange: 1.6, walkSpeed: 200, attackDelayMs: 1600, behavior: ["Passive"],
    sheetUrl: './src/assets/mobs/sheet_mob_1317.png', sheetFrames: 6, cellW: 62, cellH: 72,
    skills: [{"name":"Water Strike","element":"water","mult":1.35,"chance":0.18}], drops: [{"itemId":912,"baseRate":38},{"itemId":503,"baseRate":12},{"itemId":756,"baseRate":4},{"itemId":757,"baseRate":4},{"itemId":504,"baseRate":5},{"itemId":991,"baseRate":4},{"itemId":4127,"baseRate":0.02,"stealProtected":true}],
  },
  1148: {
    id: 1148, name: "Medusa", level: 58, hp: 9540, baseExp: 3420, jobExp: 2150,
    atkMin: 565, atkMax: 710, def: 20, mdef: 45,
    stats: {"str":52,"agi":49,"vit":55,"int":46,"dex":64,"luk":29}, size: 'Medium', race: 'Demon', element: 'neutral', elementLevel: 2,
    attackRange: 1.8, walkSpeed: 200, attackDelayMs: 1650, behavior: ["Aggressive"],
    sheetUrl: './src/assets/mobs/sheet_mob_1148.png', sheetFrames: 6, cellW: 85, cellH: 105,
    skills: [{"name":"Heavy Blow","element":"neutral","mult":1.3,"chance":0.16}], drops: [{"itemId":912,"baseRate":38},{"itemId":503,"baseRate":12},{"itemId":756,"baseRate":4},{"itemId":757,"baseRate":4},{"itemId":504,"baseRate":5},{"itemId":4106,"baseRate":0.02,"stealProtected":true}],
  },
  1497: {
    id: 1497, name: "Wootan Fighter", level: 53, hp: 8910, baseExp: 2920, jobExp: 1680,
    atkMin: 530, atkMax: 660, def: 25, mdef: 15,
    stats: {"str":48,"agi":45,"vit":50,"int":42,"dex":58,"luk":27}, size: 'Medium', race: 'Demi-Human', element: 'neutral', elementLevel: 2,
    attackRange: 1.6, walkSpeed: 195, attackDelayMs: 1600, behavior: ["Aggressive"],
    sheetUrl: './src/assets/mobs/sheet_mob_1497.png', sheetFrames: 12, cellW: 93, cellH: 134,
    skills: [{"name":"Heavy Blow","element":"neutral","mult":1.3,"chance":0.16}], drops: [{"itemId":912,"baseRate":38},{"itemId":503,"baseRate":12},{"itemId":756,"baseRate":4},{"itemId":757,"baseRate":4},{"itemId":504,"baseRate":5},{"itemId":4180,"baseRate":0.02,"stealProtected":true}],
  },
  1498: {
    id: 1498, name: "Wootan Shooter", level: 50, hp: 6720, baseExp: 2310, jobExp: 1540,
    atkMin: 460, atkMax: 575, def: 15, mdef: 20,
    stats: {"str":45,"agi":43,"vit":48,"int":40,"dex":55,"luk":25}, size: 'Medium', race: 'Demi-Human', element: 'neutral', elementLevel: 2,
    attackRange: 5, walkSpeed: 205, attackDelayMs: 1650, behavior: ["Aggressive"],
    sheetUrl: './src/assets/mobs/sheet_mob_1498.png', sheetFrames: 9, cellW: 128, cellH: 140,
    skills: [{"name":"Heavy Blow","element":"neutral","mult":1.3,"chance":0.16}], drops: [{"itemId":912,"baseRate":38},{"itemId":503,"baseRate":12},{"itemId":756,"baseRate":4},{"itemId":757,"baseRate":4},{"itemId":504,"baseRate":5},{"itemId":4180,"baseRate":0.02,"stealProtected":true}],
  },
  1493: {
    id: 1493, name: "Dryad", level: 52, hp: 7940, baseExp: 2640, jobExp: 1820,
    atkMin: 445, atkMax: 565, def: 15, mdef: 35,
    stats: {"str":47,"agi":44,"vit":49,"int":42,"dex":57,"luk":26}, size: 'Medium', race: 'Plant', element: 'earth', elementLevel: 3,
    attackRange: 1.8, walkSpeed: 210, attackDelayMs: 1650, behavior: ["Passive"],
    sheetUrl: './src/assets/mobs/sheet_mob_1493.png', sheetFrames: 6, cellW: 120, cellH: 160,
    skills: [{"name":"Earth Strike","element":"earth","mult":1.35,"chance":0.18}], drops: [{"itemId":912,"baseRate":38},{"itemId":503,"baseRate":12},{"itemId":756,"baseRate":4},{"itemId":757,"baseRate":4},{"itemId":504,"baseRate":5},{"itemId":993,"baseRate":4},{"itemId":4177,"baseRate":0.02,"stealProtected":true}],
  },
  1505: {
    id: 1505, name: "Loli Ruri", level: 71, hp: 19640, baseExp: 6250, jobExp: 4890,
    atkMin: 910, atkMax: 1180, def: 25, mdef: 55,
    stats: {"str":64,"agi":60,"vit":67,"int":57,"dex":78,"luk":36}, size: 'Medium', race: 'Demon', element: 'shadow', elementLevel: 3,
    attackRange: 2, walkSpeed: 180, attackDelayMs: 1500, behavior: ["Aggressive"],
    sheetUrl: './src/assets/mobs/sheet_mob_1505.png', sheetFrames: 8, cellW: 100, cellH: 126,
    skills: [{"name":"Shadow Strike","element":"shadow","mult":1.35,"chance":0.18}], drops: [{"itemId":912,"baseRate":35},{"itemId":504,"baseRate":14},{"itemId":505,"baseRate":4},{"itemId":984,"baseRate":2.2},{"itemId":985,"baseRate":2.2},{"itemId":717,"baseRate":3.5},{"itemId":4170,"baseRate":0.02,"stealProtected":true}],
  },
  1504: {
    id: 1504, name: "Dullahan", level: 66, hp: 15800, baseExp: 5120, jobExp: 3240,
    atkMin: 860, atkMax: 1110, def: 30, mdef: 30,
    stats: {"str":59,"agi":56,"vit":63,"int":53,"dex":73,"luk":33}, size: 'Large', race: 'Undead', element: 'shadow', elementLevel: 2,
    attackRange: 1.8, walkSpeed: 185, attackDelayMs: 1550, behavior: ["Aggressive"],
    sheetUrl: './src/assets/mobs/sheet_mob_1504.png', sheetFrames: 10, cellW: 114, cellH: 120,
    skills: [{"name":"Shadow Strike","element":"shadow","mult":1.35,"chance":0.18}], drops: [{"itemId":912,"baseRate":35},{"itemId":504,"baseRate":14},{"itemId":505,"baseRate":4},{"itemId":984,"baseRate":2.2},{"itemId":985,"baseRate":2.2},{"itemId":717,"baseRate":3.5},{"itemId":4169,"baseRate":0.02,"stealProtected":true}],
  },
  1503: {
    id: 1503, name: "Gibbet", level: 63, hp: 13950, baseExp: 4350, jobExp: 2760,
    atkMin: 720, atkMax: 910, def: 20, mdef: 35,
    stats: {"str":57,"agi":54,"vit":60,"int":50,"dex":69,"luk":32}, size: 'Large', race: 'Demon', element: 'shadow', elementLevel: 2,
    attackRange: 1.8, walkSpeed: 210, attackDelayMs: 1650, behavior: ["Aggressive"],
    sheetUrl: './src/assets/mobs/sheet_mob_1503.png', sheetFrames: 6, cellW: 86, cellH: 121,
    skills: [{"name":"Shadow Strike","element":"shadow","mult":1.35,"chance":0.18}], drops: [{"itemId":912,"baseRate":38},{"itemId":503,"baseRate":12},{"itemId":756,"baseRate":4},{"itemId":757,"baseRate":4},{"itemId":504,"baseRate":5},{"itemId":717,"baseRate":3.5},{"itemId":4170,"baseRate":0.02,"stealProtected":true}],
  },
  1508: {
    id: 1508, name: "Quve", level: 59, hp: 10200, baseExp: 3580, jobExp: 2480,
    atkMin: 610, atkMax: 770, def: 15, mdef: 35,
    stats: {"str":53,"agi":50,"vit":56,"int":47,"dex":65,"luk":30}, size: 'Small', race: 'Demon', element: 'ghost', elementLevel: 2,
    attackRange: 1.6, walkSpeed: 175, attackDelayMs: 1500, behavior: ["Aggressive"],
    sheetUrl: './src/assets/mobs/sheet_mob_1508.png', sheetFrames: 12, cellW: 47, cellH: 52,
    skills: [{"name":"Ghost Strike","element":"ghost","mult":1.35,"chance":0.18}], drops: [{"itemId":912,"baseRate":38},{"itemId":503,"baseRate":12},{"itemId":756,"baseRate":4},{"itemId":757,"baseRate":4},{"itemId":504,"baseRate":5},{"itemId":4073,"baseRate":0.02,"stealProtected":true}],
  },
  1506: {
    id: 1506, name: "Disguise", level: 62, hp: 12650, baseExp: 4180, jobExp: 2950,
    atkMin: 680, atkMax: 865, def: 20, mdef: 35,
    stats: {"str":56,"agi":53,"vit":59,"int":50,"dex":68,"luk":31}, size: 'Medium', race: 'Demon', element: 'shadow', elementLevel: 2,
    attackRange: 1.6, walkSpeed: 185, attackDelayMs: 1550, behavior: ["Aggressive"],
    sheetUrl: './src/assets/mobs/sheet_mob_1506.png', sheetFrames: 9, cellW: 75, cellH: 69,
    skills: [{"name":"Shadow Strike","element":"shadow","mult":1.35,"chance":0.18}], drops: [{"itemId":912,"baseRate":38},{"itemId":503,"baseRate":12},{"itemId":756,"baseRate":4},{"itemId":757,"baseRate":4},{"itemId":504,"baseRate":5},{"itemId":717,"baseRate":3.5},{"itemId":4169,"baseRate":0.02,"stealProtected":true}],
  },
  1373: {
    id: 1373, name: "Lord of Death", level: 94, hp: 768000, baseExp: 145000, jobExp: 98000,
    atkMin: 2450, atkMax: 3500, def: 45, mdef: 65,
    stats: {"str":85,"agi":80,"vit":89,"int":75,"dex":103,"luk":47}, size: 'Large', race: 'Demon', element: 'shadow', elementLevel: 3,
    attackRange: 2.2, walkSpeed: 165, attackDelayMs: 1300, behavior: ["Aggressive","MVP Boss"],
    sheetUrl: './src/assets/mobs/sheet_mob_1373.png', sheetFrames: 12, cellW: 224, cellH: 260,
    skills: [{"name":"Shadow Strike","element":"shadow","mult":1.75,"chance":0.28}], drops: [{"itemId":912,"baseRate":35},{"itemId":504,"baseRate":14},{"itemId":505,"baseRate":4},{"itemId":984,"baseRate":2.2},{"itemId":985,"baseRate":2.2},{"itemId":717,"baseRate":3.5},{"itemId":603,"baseRate":35},{"itemId":607,"baseRate":25},{"itemId":984,"baseRate":45},{"itemId":985,"baseRate":45},{"itemId":969,"baseRate":30},{"itemId":4168,"baseRate":0.05,"stealProtected":true}],
  },
  1314: {
    id: 1314, name: "Permeter", level: 62, hp: 12150, baseExp: 4320, jobExp: 2750,
    atkMin: 670, atkMax: 840, def: 35, mdef: 20,
    stats: {"str":56,"agi":53,"vit":59,"int":50,"dex":68,"luk":31}, size: 'Medium', race: 'Brute', element: 'water', elementLevel: 2,
    attackRange: 1.6, walkSpeed: 210, attackDelayMs: 1650, behavior: ["Passive"],
    sheetUrl: './src/assets/mobs/sheet_mob_1314.png', sheetFrames: 4, cellW: 59, cellH: 75,
    skills: [{"name":"Water Strike","element":"water","mult":1.35,"chance":0.18}], drops: [{"itemId":912,"baseRate":38},{"itemId":503,"baseRate":12},{"itemId":756,"baseRate":4},{"itemId":757,"baseRate":4},{"itemId":504,"baseRate":5},{"itemId":991,"baseRate":4},{"itemId":4173,"baseRate":0.02,"stealProtected":true}],
  },
  1316: {
    id: 1316, name: "Solider", level: 63, hp: 13450, baseExp: 4680, jobExp: 2940,
    atkMin: 740, atkMax: 930, def: 38, mdef: 20,
    stats: {"str":57,"agi":54,"vit":60,"int":50,"dex":69,"luk":32}, size: 'Medium', race: 'Brute', element: 'earth', elementLevel: 2,
    attackRange: 1.6, walkSpeed: 200, attackDelayMs: 1600, behavior: ["Aggressive"],
    sheetUrl: './src/assets/mobs/sheet_mob_1316.png', sheetFrames: 4, cellW: 58, cellH: 68,
    skills: [{"name":"Earth Strike","element":"earth","mult":1.35,"chance":0.18}], drops: [{"itemId":912,"baseRate":38},{"itemId":503,"baseRate":12},{"itemId":756,"baseRate":4},{"itemId":757,"baseRate":4},{"itemId":504,"baseRate":5},{"itemId":993,"baseRate":4},{"itemId":4175,"baseRate":0.02,"stealProtected":true}],
  },
  1318: {
    id: 1318, name: "Heater", level: 64, hp: 14200, baseExp: 4910, jobExp: 3120,
    atkMin: 760, atkMax: 960, def: 35, mdef: 25,
    stats: {"str":58,"agi":54,"vit":61,"int":51,"dex":70,"luk":32}, size: 'Medium', race: 'Brute', element: 'fire', elementLevel: 2,
    attackRange: 1.8, walkSpeed: 200, attackDelayMs: 1600, behavior: ["Aggressive"],
    sheetUrl: './src/assets/mobs/sheet_mob_1318.png', sheetFrames: 4, cellW: 60, cellH: 51,
    skills: [{"name":"Fire Strike","element":"fire","mult":1.35,"chance":0.18}], drops: [{"itemId":912,"baseRate":38},{"itemId":503,"baseRate":12},{"itemId":756,"baseRate":4},{"itemId":757,"baseRate":4},{"itemId":504,"baseRate":5},{"itemId":4175,"baseRate":0.02,"stealProtected":true}],
  },
  1319: {
    id: 1319, name: "Freezer", level: 65, hp: 14950, baseExp: 5180, jobExp: 3360,
    atkMin: 790, atkMax: 990, def: 38, mdef: 25,
    stats: {"str":59,"agi":55,"vit":62,"int":52,"dex":72,"luk":33}, size: 'Medium', race: 'Brute', element: 'water', elementLevel: 2,
    attackRange: 1.8, walkSpeed: 200, attackDelayMs: 1600, behavior: ["Aggressive"],
    sheetUrl: './src/assets/mobs/sheet_mob_1319.png', sheetFrames: 4, cellW: 58, cellH: 57,
    skills: [{"name":"Water Strike","element":"water","mult":1.35,"chance":0.18}], drops: [{"itemId":912,"baseRate":35},{"itemId":504,"baseRate":14},{"itemId":505,"baseRate":4},{"itemId":984,"baseRate":2.2},{"itemId":985,"baseRate":2.2},{"itemId":991,"baseRate":4},{"itemId":4173,"baseRate":0.02,"stealProtected":true}],
  },
  1315: {
    id: 1315, name: "Assaulter", level: 68, hp: 16250, baseExp: 5840, jobExp: 3820,
    atkMin: 890, atkMax: 1150, def: 32, mdef: 25,
    stats: {"str":61,"agi":58,"vit":65,"int":54,"dex":75,"luk":34}, size: 'Medium', race: 'Brute', element: 'wind', elementLevel: 2,
    attackRange: 1.6, walkSpeed: 160, attackDelayMs: 1400, behavior: ["Aggressive"],
    sheetUrl: './src/assets/mobs/sheet_mob_1315.png', sheetFrames: 4, cellW: 50, cellH: 68,
    skills: [{"name":"Wind Strike","element":"wind","mult":1.35,"chance":0.18}], drops: [{"itemId":912,"baseRate":35},{"itemId":504,"baseRate":14},{"itemId":505,"baseRate":4},{"itemId":984,"baseRate":2.2},{"itemId":985,"baseRate":2.2},{"itemId":4172,"baseRate":0.02,"stealProtected":true}],
  },
  1312: {
    id: 1312, name: "Turtle General", level: 97, hp: 320700, baseExp: 89200, jobExp: 52400,
    atkMin: 1850, atkMax: 2750, def: 50, mdef: 40,
    stats: {"str":87,"agi":82,"vit":92,"int":78,"dex":107,"luk":49}, size: 'Large', race: 'Brute', element: 'earth', elementLevel: 2,
    attackRange: 2, walkSpeed: 165, attackDelayMs: 1300, behavior: ["Aggressive","MVP Boss"],
    sheetUrl: './src/assets/mobs/sheet_mob_1312.png', sheetFrames: 4, cellW: 78, cellH: 102,
    skills: [{"name":"Earth Strike","element":"earth","mult":1.75,"chance":0.28}], drops: [{"itemId":912,"baseRate":35},{"itemId":504,"baseRate":14},{"itemId":505,"baseRate":4},{"itemId":984,"baseRate":2.2},{"itemId":985,"baseRate":2.2},{"itemId":993,"baseRate":4},{"itemId":603,"baseRate":35},{"itemId":607,"baseRate":25},{"itemId":984,"baseRate":45},{"itemId":985,"baseRate":45},{"itemId":969,"baseRate":30},{"itemId":4148,"baseRate":0.05,"stealProtected":true}],
  },
  1386: {
    id: 1386, name: "Sleeper", level: 62, hp: 11800, baseExp: 4250, jobExp: 2610,
    atkMin: 640, atkMax: 810, def: 35, mdef: 25,
    stats: {"str":56,"agi":53,"vit":59,"int":50,"dex":68,"luk":31}, size: 'Medium', race: 'Formless', element: 'earth', elementLevel: 2,
    attackRange: 1.6, walkSpeed: 215, attackDelayMs: 1650, behavior: ["Passive"],
    sheetUrl: './src/assets/mobs/sheet_mob_1386.png', sheetFrames: 5, cellW: 42, cellH: 54,
    skills: [{"name":"Earth Strike","element":"earth","mult":1.35,"chance":0.18}], drops: [{"itemId":912,"baseRate":38},{"itemId":503,"baseRate":12},{"itemId":756,"baseRate":4},{"itemId":757,"baseRate":4},{"itemId":504,"baseRate":5},{"itemId":993,"baseRate":4},{"itemId":4188,"baseRate":0.02,"stealProtected":true}],
  },
  1372: {
    id: 1372, name: "Goat", level: 57, hp: 9420, baseExp: 3280, jobExp: 2040,
    atkMin: 540, atkMax: 680, def: 20, mdef: 30,
    stats: {"str":51,"agi":48,"vit":54,"int":46,"dex":63,"luk":29}, size: 'Medium', race: 'Brute', element: 'fire', elementLevel: 1,
    attackRange: 1.6, walkSpeed: 195, attackDelayMs: 1600, behavior: ["Passive"],
    sheetUrl: './src/assets/mobs/sheet_mob_1372.png', sheetFrames: 8, cellW: 90, cellH: 90,
    skills: [{"name":"Fire Strike","element":"fire","mult":1.35,"chance":0.18}], drops: [{"itemId":912,"baseRate":38},{"itemId":503,"baseRate":12},{"itemId":756,"baseRate":4},{"itemId":757,"baseRate":4},{"itemId":504,"baseRate":5},{"itemId":4190,"baseRate":0.02,"stealProtected":true}],
  },
  1376: {
    id: 1376, name: "Harpy", level: 60, hp: 10450, baseExp: 3890, jobExp: 2680,
    atkMin: 590, atkMax: 745, def: 20, mdef: 35,
    stats: {"str":54,"agi":51,"vit":57,"int":48,"dex":66,"luk":30}, size: 'Medium', race: 'Demon', element: 'wind', elementLevel: 3,
    attackRange: 1.8, walkSpeed: 175, attackDelayMs: 1500, behavior: ["Aggressive"],
    sheetUrl: './src/assets/mobs/sheet_mob_1376.png', sheetFrames: 8, cellW: 130, cellH: 170,
    skills: [{"name":"Wind Strike","element":"wind","mult":1.35,"chance":0.18}], drops: [{"itemId":912,"baseRate":38},{"itemId":503,"baseRate":12},{"itemId":756,"baseRate":4},{"itemId":757,"baseRate":4},{"itemId":504,"baseRate":5},{"itemId":4185,"baseRate":0.02,"stealProtected":true}],
  },
  1369: {
    id: 1369, name: "Grand Peco", level: 58, hp: 9860, baseExp: 3420, jobExp: 2190,
    atkMin: 565, atkMax: 710, def: 25, mdef: 20,
    stats: {"str":52,"agi":49,"vit":55,"int":46,"dex":64,"luk":29}, size: 'Large', race: 'Brute', element: 'fire', elementLevel: 2,
    attackRange: 1.6, walkSpeed: 185, attackDelayMs: 1550, behavior: ["Assist"],
    sheetUrl: './src/assets/mobs/sheet_mob_1369.png', sheetFrames: 3, cellW: 92, cellH: 95,
    skills: [{"name":"Fire Strike","element":"fire","mult":1.35,"chance":0.18}], drops: [{"itemId":912,"baseRate":38},{"itemId":503,"baseRate":12},{"itemId":756,"baseRate":4},{"itemId":757,"baseRate":4},{"itemId":504,"baseRate":5},{"itemId":4191,"baseRate":0.02,"stealProtected":true}],
  },
  1383: {
    id: 1383, name: "Explosion", level: 66, hp: 14600, baseExp: 5120, jobExp: 3250,
    atkMin: 820, atkMax: 1040, def: 25, mdef: 30,
    stats: {"str":59,"agi":56,"vit":63,"int":53,"dex":73,"luk":33}, size: 'Medium', race: 'Brute', element: 'fire', elementLevel: 3,
    attackRange: 1.8, walkSpeed: 185, attackDelayMs: 1550, behavior: ["Aggressive"],
    sheetUrl: './src/assets/mobs/sheet_mob_1383.png', sheetFrames: 8, cellW: 88, cellH: 78,
    skills: [{"name":"Fire Strike","element":"fire","mult":1.35,"chance":0.18}], drops: [{"itemId":912,"baseRate":35},{"itemId":504,"baseRate":14},{"itemId":505,"baseRate":4},{"itemId":984,"baseRate":2.2},{"itemId":985,"baseRate":2.2},{"itemId":4193,"baseRate":0.02,"stealProtected":true}],
  },
  1367: {
    id: 1367, name: "Blazer", level: 68, hp: 15900, baseExp: 5640, jobExp: 3680,
    atkMin: 870, atkMax: 1120, def: 20, mdef: 40,
    stats: {"str":61,"agi":58,"vit":65,"int":54,"dex":75,"luk":34}, size: 'Medium', race: 'Demon', element: 'fire', elementLevel: 3,
    attackRange: 2, walkSpeed: 190, attackDelayMs: 1550, behavior: ["Aggressive"],
    sheetUrl: './src/assets/mobs/sheet_mob_1367.png', sheetFrames: 4, cellW: 49, cellH: 53,
    skills: [{"name":"Fire Strike","element":"fire","mult":1.35,"chance":0.18}], drops: [{"itemId":912,"baseRate":35},{"itemId":504,"baseRate":14},{"itemId":505,"baseRate":4},{"itemId":984,"baseRate":2.2},{"itemId":985,"baseRate":2.2},{"itemId":4193,"baseRate":0.02,"stealProtected":true}],
  },
  1379: {
    id: 1379, name: "Nightmare Terror", level: 72, hp: 21200, baseExp: 7450, jobExp: 5120,
    atkMin: 1080, atkMax: 1410, def: 30, mdef: 45,
    stats: {"str":65,"agi":61,"vit":68,"int":58,"dex":79,"luk":36}, size: 'Large', race: 'Demon', element: 'shadow', elementLevel: 3,
    attackRange: 1.8, walkSpeed: 160, attackDelayMs: 1450, behavior: ["Aggressive"],
    sheetUrl: './src/assets/mobs/sheet_mob_1379.png', sheetFrames: 4, cellW: 98, cellH: 129,
    skills: [{"name":"Shadow Strike","element":"shadow","mult":1.35,"chance":0.18}], drops: [{"itemId":912,"baseRate":35},{"itemId":504,"baseRate":14},{"itemId":505,"baseRate":4},{"itemId":984,"baseRate":2.2},{"itemId":985,"baseRate":2.2},{"itemId":717,"baseRate":3.5},{"itemId":4194,"baseRate":0.02,"stealProtected":true}],
  },
  1613: {
    id: 1613, name: "Metaling", level: 45, hp: 5120, baseExp: 1640, jobExp: 1080,
    atkMin: 310, atkMax: 395, def: 25, mdef: 15,
    stats: {"str":41,"agi":38,"vit":43,"int":36,"dex":50,"luk":23}, size: 'Medium', race: 'Formless', element: 'neutral', elementLevel: 1,
    attackRange: 1.4, walkSpeed: 225, attackDelayMs: 1750, behavior: ["Passive"],
    sheetUrl: './src/assets/mobs/sheet_mob_1613.png', sheetFrames: 4, cellW: 47, cellH: 45,
    skills: [{"name":"Heavy Blow","element":"neutral","mult":1.3,"chance":0.16}], drops: [{"itemId":912,"baseRate":38},{"itemId":503,"baseRate":12},{"itemId":756,"baseRate":4},{"itemId":757,"baseRate":4},{"itemId":504,"baseRate":5},{"itemId":4204,"baseRate":0.02,"stealProtected":true}],
  },
  1619: {
    id: 1619, name: "Porcellio", level: 48, hp: 5980, baseExp: 2040, jobExp: 1320,
    atkMin: 375, atkMax: 470, def: 22, mdef: 15,
    stats: {"str":43,"agi":41,"vit":46,"int":38,"dex":53,"luk":24}, size: 'Small', race: 'Insect', element: 'earth', elementLevel: 1,
    attackRange: 1.4, walkSpeed: 205, attackDelayMs: 1650, behavior: ["Passive"],
    sheetUrl: './src/assets/mobs/sheet_mob_1619.png', sheetFrames: 5, cellW: 36, cellH: 32,
    skills: [{"name":"Earth Strike","element":"earth","mult":1.35,"chance":0.18}], drops: [{"itemId":912,"baseRate":38},{"itemId":503,"baseRate":12},{"itemId":756,"baseRate":4},{"itemId":757,"baseRate":4},{"itemId":504,"baseRate":5},{"itemId":993,"baseRate":4},{"itemId":4203,"baseRate":0.02,"stealProtected":true}],
  },
  1622: {
    id: 1622, name: "Teddy Bear", level: 56, hp: 8950, baseExp: 3180, jobExp: 2140,
    atkMin: 510, atkMax: 645, def: 18, mdef: 30,
    stats: {"str":50,"agi":48,"vit":53,"int":45,"dex":62,"luk":28}, size: 'Small', race: 'Formless', element: 'neutral', elementLevel: 3,
    attackRange: 1.6, walkSpeed: 200, attackDelayMs: 1600, behavior: ["Passive"],
    sheetUrl: './src/assets/mobs/sheet_mob_1622.png', sheetFrames: 6, cellW: 24, cellH: 43,
    skills: [{"name":"Heavy Blow","element":"neutral","mult":1.3,"chance":0.16}], drops: [{"itemId":912,"baseRate":38},{"itemId":503,"baseRate":12},{"itemId":756,"baseRate":4},{"itemId":757,"baseRate":4},{"itemId":504,"baseRate":5},{"itemId":4205,"baseRate":0.02,"stealProtected":true}],
  },
  1614: {
    id: 1614, name: "Mineral", level: 63, hp: 13400, baseExp: 4520, jobExp: 2950,
    atkMin: 710, atkMax: 890, def: 45, mdef: 25,
    stats: {"str":57,"agi":54,"vit":60,"int":50,"dex":69,"luk":32}, size: 'Small', race: 'Formless', element: 'earth', elementLevel: 3,
    attackRange: 1.6, walkSpeed: 210, attackDelayMs: 1650, behavior: ["Aggressive"],
    sheetUrl: './src/assets/mobs/sheet_mob_1614.png', sheetFrames: 9, cellW: 100, cellH: 100,
    skills: [{"name":"Earth Strike","element":"earth","mult":1.35,"chance":0.18}], drops: [{"itemId":912,"baseRate":38},{"itemId":503,"baseRate":12},{"itemId":756,"baseRate":4},{"itemId":757,"baseRate":4},{"itemId":504,"baseRate":5},{"itemId":993,"baseRate":4},{"itemId":4206,"baseRate":0.02,"stealProtected":true}],
  },
  1616: {
    id: 1616, name: "Pitman", level: 61, hp: 11900, baseExp: 4180, jobExp: 2640,
    atkMin: 660, atkMax: 835, def: 30, mdef: 20,
    stats: {"str":55,"agi":52,"vit":58,"int":49,"dex":67,"luk":31}, size: 'Medium', race: 'Undead', element: 'earth', elementLevel: 2,
    attackRange: 1.6, walkSpeed: 210, attackDelayMs: 1650, behavior: ["Aggressive"],
    sheetUrl: './src/assets/mobs/sheet_mob_1616.png', sheetFrames: 8, cellW: 78, cellH: 101,
    skills: [{"name":"Earth Strike","element":"earth","mult":1.35,"chance":0.18}], drops: [{"itemId":912,"baseRate":38},{"itemId":503,"baseRate":12},{"itemId":756,"baseRate":4},{"itemId":757,"baseRate":4},{"itemId":504,"baseRate":5},{"itemId":993,"baseRate":4},{"itemId":4206,"baseRate":0.02,"stealProtected":true}],
  },
  1682: {
    id: 1682, name: "Remover", level: 64, hp: 14850, baseExp: 4860, jobExp: 3180,
    atkMin: 740, atkMax: 950, def: 20, mdef: 25,
    stats: {"str":58,"agi":54,"vit":61,"int":51,"dex":70,"luk":32}, size: 'Medium', race: 'Undead', element: 'undead', elementLevel: 2,
    attackRange: 1.6, walkSpeed: 215, attackDelayMs: 1650, behavior: ["Aggressive"],
    sheetUrl: './src/assets/mobs/sheet_mob_1682.png', sheetFrames: 8, cellW: 61, cellH: 105,
    skills: [{"name":"Undead Strike","element":"undead","mult":1.35,"chance":0.18}], drops: [{"itemId":912,"baseRate":38},{"itemId":503,"baseRate":12},{"itemId":756,"baseRate":4},{"itemId":757,"baseRate":4},{"itemId":504,"baseRate":5},{"itemId":717,"baseRate":3.5},{"itemId":4208,"baseRate":0.02,"stealProtected":true}],
  },
  1634: {
    id: 1634, name: "Seyren Windsor", level: 91, hp: 68420, baseExp: 48200, jobExp: 34800,
    atkMin: 1820, atkMax: 2540, def: 45, mdef: 35,
    stats: {"str":82,"agi":77,"vit":86,"int":73,"dex":100,"luk":46}, size: 'Medium', race: 'Demi-Human', element: 'fire', elementLevel: 3,
    attackRange: 1.8, walkSpeed: 145, attackDelayMs: 1300, behavior: ["Aggressive"],
    sheetUrl: './src/assets/mobs/sheet_mob_1634.png', sheetFrames: 6, cellW: 80, cellH: 110,
    skills: [{"name":"Fire Strike","element":"fire","mult":1.35,"chance":0.18}], drops: [{"itemId":912,"baseRate":35},{"itemId":504,"baseRate":14},{"itemId":505,"baseRate":4},{"itemId":984,"baseRate":2.2},{"itemId":985,"baseRate":2.2},{"itemId":4104,"baseRate":0.02,"stealProtected":true}],
  },
  1639: {
    id: 1639, name: "Cecil Damon", level: 90, hp: 54200, baseExp: 44500, jobExp: 33100,
    atkMin: 1680, atkMax: 2320, def: 30, mdef: 35,
    stats: {"str":81,"agi":77,"vit":86,"int":72,"dex":99,"luk":45}, size: 'Medium', race: 'Demi-Human', element: 'wind', elementLevel: 3,
    attackRange: 5.8, walkSpeed: 150, attackDelayMs: 1350, behavior: ["Aggressive"],
    sheetUrl: './src/assets/mobs/sheet_mob_1639.png', sheetFrames: 6, cellW: 80, cellH: 110,
    skills: [{"name":"Wind Strike","element":"wind","mult":1.35,"chance":0.18}], drops: [{"itemId":912,"baseRate":35},{"itemId":504,"baseRate":14},{"itemId":505,"baseRate":4},{"itemId":984,"baseRate":2.2},{"itemId":985,"baseRate":2.2},{"itemId":4129,"baseRate":0.02,"stealProtected":true}],
  },
  1715: {
    id: 1715, name: "Novus", level: 68, hp: 16200, baseExp: 5680, jobExp: 3620,
    atkMin: 840, atkMax: 1080, def: 30, mdef: 30,
    stats: {"str":61,"agi":58,"vit":65,"int":54,"dex":75,"luk":34}, size: 'Large', race: 'Dragon', element: 'fire', elementLevel: 2,
    attackRange: 1.8, walkSpeed: 185, attackDelayMs: 1550, behavior: ["Aggressive"],
    sheetUrl: './src/assets/mobs/sheet_mob_1715.png', sheetFrames: 8, cellW: 70, cellH: 150,
    skills: [{"name":"Fire Strike","element":"fire","mult":1.35,"chance":0.18}], drops: [{"itemId":912,"baseRate":35},{"itemId":504,"baseRate":14},{"itemId":505,"baseRate":4},{"itemId":984,"baseRate":2.2},{"itemId":985,"baseRate":2.2},{"itemId":4209,"baseRate":0.02,"stealProtected":true}],
  },
  1714: {
    id: 1714, name: "Ferus", level: 74, hp: 23600, baseExp: 8420, jobExp: 5480,
    atkMin: 1150, atkMax: 1490, def: 38, mdef: 35,
    stats: {"str":67,"agi":63,"vit":70,"int":59,"dex":81,"luk":37}, size: 'Large', race: 'Dragon', element: 'fire', elementLevel: 3,
    attackRange: 1.8, walkSpeed: 175, attackDelayMs: 1500, behavior: ["Aggressive"],
    sheetUrl: './src/assets/mobs/sheet_mob_1714.png', sheetFrames: 6, cellW: 120, cellH: 100,
    skills: [{"name":"Fire Strike","element":"fire","mult":1.35,"chance":0.18}], drops: [{"itemId":912,"baseRate":35},{"itemId":504,"baseRate":14},{"itemId":505,"baseRate":4},{"itemId":984,"baseRate":2.2},{"itemId":985,"baseRate":2.2},{"itemId":4209,"baseRate":0.02,"stealProtected":true}],
  },
  1716: {
    id: 1716, name: "Acidus", level: 78, hp: 31200, baseExp: 11450, jobExp: 7650,
    atkMin: 1340, atkMax: 1760, def: 35, mdef: 45,
    stats: {"str":70,"agi":66,"vit":74,"int":62,"dex":86,"luk":39}, size: 'Large', race: 'Dragon', element: 'holy', elementLevel: 3,
    attackRange: 2, walkSpeed: 170, attackDelayMs: 1450, behavior: ["Aggressive"],
    sheetUrl: './src/assets/mobs/sheet_mob_1716.png', sheetFrames: 8, cellW: 139, cellH: 122,
    skills: [{"name":"Holy Strike","element":"holy","mult":1.35,"chance":0.18}], drops: [{"itemId":912,"baseRate":35},{"itemId":504,"baseRate":14},{"itemId":505,"baseRate":4},{"itemId":984,"baseRate":2.2},{"itemId":985,"baseRate":2.2},{"itemId":4212,"baseRate":0.02,"stealProtected":true}],
  },
  1752: {
    id: 1752, name: "Skogul", level: 81, hp: 34600, baseExp: 12850, jobExp: 8920,
    atkMin: 1450, atkMax: 1920, def: 30, mdef: 50,
    stats: {"str":73,"agi":69,"vit":77,"int":65,"dex":89,"luk":41}, size: 'Medium', race: 'Demon', element: 'shadow', elementLevel: 3,
    attackRange: 1.8, walkSpeed: 165, attackDelayMs: 1450, behavior: ["Aggressive"],
    sheetUrl: './src/assets/mobs/sheet_mob_1752.png', sheetFrames: 10, cellW: 72, cellH: 130,
    skills: [{"name":"Shadow Strike","element":"shadow","mult":1.35,"chance":0.18}], drops: [{"itemId":912,"baseRate":35},{"itemId":504,"baseRate":14},{"itemId":505,"baseRate":4},{"itemId":984,"baseRate":2.2},{"itemId":985,"baseRate":2.2},{"itemId":717,"baseRate":3.5},{"itemId":4213,"baseRate":0.02,"stealProtected":true}],
  },
  1753: {
    id: 1753, name: "Frus", level: 82, hp: 36100, baseExp: 13600, jobExp: 9450,
    atkMin: 1480, atkMax: 1980, def: 30, mdef: 55,
    stats: {"str":74,"agi":70,"vit":78,"int":66,"dex":90,"luk":41}, size: 'Medium', race: 'Demon', element: 'shadow', elementLevel: 3,
    attackRange: 2, walkSpeed: 165, attackDelayMs: 1450, behavior: ["Aggressive"],
    sheetUrl: './src/assets/mobs/sheet_mob_1753.png', sheetFrames: 5, cellW: 110, cellH: 115,
    skills: [{"name":"Shadow Strike","element":"shadow","mult":1.35,"chance":0.18}], drops: [{"itemId":912,"baseRate":35},{"itemId":504,"baseRate":14},{"itemId":505,"baseRate":4},{"itemId":984,"baseRate":2.2},{"itemId":985,"baseRate":2.2},{"itemId":717,"baseRate":3.5},{"itemId":4213,"baseRate":0.02,"stealProtected":true}],
  },
  1751: {
    id: 1751, name: "Valkyrie Randgris", level: 99, hp: 1150000, baseExp: 245000, jobExp: 168000,
    atkMin: 3200, atkMax: 4600, def: 55, mdef: 70,
    stats: {"str":89,"agi":84,"vit":94,"int":79,"dex":109,"luk":50}, size: 'Large', race: 'Angel', element: 'holy', elementLevel: 4,
    attackRange: 2.4, walkSpeed: 150, attackDelayMs: 1250, behavior: ["Aggressive","MVP Boss"],
    sheetUrl: './src/assets/mobs/sheet_mob_1751.png', sheetFrames: 6, cellW: 172, cellH: 148,
    skills: [{"name":"Holy Strike","element":"holy","mult":1.75,"chance":0.28}], drops: [{"itemId":912,"baseRate":35},{"itemId":504,"baseRate":14},{"itemId":505,"baseRate":4},{"itemId":984,"baseRate":2.2},{"itemId":985,"baseRate":2.2},{"itemId":603,"baseRate":35},{"itemId":607,"baseRate":25},{"itemId":984,"baseRate":45},{"itemId":985,"baseRate":45},{"itemId":969,"baseRate":30},{"itemId":4213,"baseRate":0.05,"stealProtected":true}],
  },
  1400: {
    id: 1400, name: "Karakasa", level: 47, hp: 6450, baseExp: 2180, jobExp: 1460,
    atkMin: 385, atkMax: 485, def: 15, mdef: 25,
    stats: {"str":42,"agi":40,"vit":45,"int":38,"dex":52,"luk":24}, size: 'Medium', race: 'Formless', element: 'wind', elementLevel: 1,
    attackRange: 1.6, walkSpeed: 195, attackDelayMs: 1600, behavior: ["Passive"],
    sheetUrl: './src/assets/mobs/sheet_mob_1400.png', sheetFrames: 8, cellW: 49, cellH: 67,
    skills: [{"name":"Wind Strike","element":"wind","mult":1.35,"chance":0.18}], drops: [{"itemId":912,"baseRate":38},{"itemId":503,"baseRate":12},{"itemId":756,"baseRate":4},{"itemId":757,"baseRate":4},{"itemId":504,"baseRate":5},{"itemId":4198,"baseRate":0.02,"stealProtected":true}],
  },
  1404: {
    id: 1404, name: "Miyabi Doll", level: 54, hp: 8450, baseExp: 3120, jobExp: 2180,
    atkMin: 485, atkMax: 610, def: 15, mdef: 35,
    stats: {"str":49,"agi":46,"vit":51,"int":43,"dex":59,"luk":27}, size: 'Medium', race: 'Demi-Human', element: 'water', elementLevel: 1,
    attackRange: 1.6, walkSpeed: 195, attackDelayMs: 1600, behavior: ["Passive"],
    sheetUrl: './src/assets/mobs/sheet_mob_1404.png', sheetFrames: 8, cellW: 86, cellH: 98,
    skills: [{"name":"Water Strike","element":"water","mult":1.35,"chance":0.18}], drops: [{"itemId":912,"baseRate":38},{"itemId":503,"baseRate":12},{"itemId":756,"baseRate":4},{"itemId":757,"baseRate":4},{"itemId":504,"baseRate":5},{"itemId":991,"baseRate":4},{"itemId":4197,"baseRate":0.02,"stealProtected":true}],
  },
  1401: {
    id: 1401, name: "Shinobi", level: 60, hp: 11600, baseExp: 4180, jobExp: 2950,
    atkMin: 650, atkMax: 840, def: 22, mdef: 30,
    stats: {"str":54,"agi":51,"vit":57,"int":48,"dex":66,"luk":30}, size: 'Medium', race: 'Demi-Human', element: 'shadow', elementLevel: 2,
    attackRange: 1.6, walkSpeed: 160, attackDelayMs: 1450, behavior: ["Aggressive"],
    sheetUrl: './src/assets/mobs/sheet_mob_1401.png', sheetFrames: 8, cellW: 117, cellH: 142,
    skills: [{"name":"Shadow Strike","element":"shadow","mult":1.35,"chance":0.18}], drops: [{"itemId":912,"baseRate":38},{"itemId":503,"baseRate":12},{"itemId":756,"baseRate":4},{"itemId":757,"baseRate":4},{"itemId":504,"baseRate":5},{"itemId":717,"baseRate":3.5},{"itemId":4198,"baseRate":0.02,"stealProtected":true}],
  },
  1403: {
    id: 1403, name: "Antique Firelock", level: 57, hp: 10250, baseExp: 3680, jobExp: 2450,
    atkMin: 585, atkMax: 735, def: 28, mdef: 20,
    stats: {"str":51,"agi":48,"vit":54,"int":46,"dex":63,"luk":29}, size: 'Medium', race: 'Demi-Human', element: 'fire', elementLevel: 2,
    attackRange: 4.4, walkSpeed: 195, attackDelayMs: 1600, behavior: ["Aggressive"],
    sheetUrl: './src/assets/mobs/sheet_mob_1403.png', sheetFrames: 6, cellW: 62, cellH: 92,
    skills: [{"name":"Fire Strike","element":"fire","mult":1.35,"chance":0.18}], drops: [{"itemId":912,"baseRate":38},{"itemId":503,"baseRate":12},{"itemId":756,"baseRate":4},{"itemId":757,"baseRate":4},{"itemId":504,"baseRate":5},{"itemId":4195,"baseRate":0.02,"stealProtected":true}],
  },
  1410: {
    id: 1410, name: "Enchanted Peach Tree", level: 55, hp: 9120, baseExp: 3340, jobExp: 2240,
    atkMin: 515, atkMax: 650, def: 22, mdef: 35,
    stats: {"str":50,"agi":47,"vit":52,"int":44,"dex":61,"luk":28}, size: 'Medium', race: 'Plant', element: 'earth', elementLevel: 2,
    attackRange: 1.8, walkSpeed: 210, attackDelayMs: 1650, behavior: ["Passive"],
    sheetUrl: './src/assets/mobs/sheet_mob_1410.png', sheetFrames: 7, cellW: 112, cellH: 116,
    skills: [{"name":"Earth Strike","element":"earth","mult":1.35,"chance":0.18}], drops: [{"itemId":912,"baseRate":38},{"itemId":503,"baseRate":12},{"itemId":756,"baseRate":4},{"itemId":757,"baseRate":4},{"itemId":504,"baseRate":5},{"itemId":993,"baseRate":4},{"itemId":4199,"baseRate":0.02,"stealProtected":true}],
  },
  1416: {
    id: 1416, name: "Evil Nymph", level: 64, hp: 14200, baseExp: 5180, jobExp: 3650,
    atkMin: 740, atkMax: 945, def: 20, mdef: 45,
    stats: {"str":58,"agi":54,"vit":61,"int":51,"dex":70,"luk":32}, size: 'Medium', race: 'Demon', element: 'shadow', elementLevel: 3,
    attackRange: 2, walkSpeed: 185, attackDelayMs: 1550, behavior: ["Aggressive"],
    sheetUrl: './src/assets/mobs/sheet_mob_1416.png', sheetFrames: 12, cellW: 99, cellH: 150,
    skills: [{"name":"Shadow Strike","element":"shadow","mult":1.35,"chance":0.18}], drops: [{"itemId":912,"baseRate":38},{"itemId":503,"baseRate":12},{"itemId":756,"baseRate":4},{"itemId":757,"baseRate":4},{"itemId":504,"baseRate":5},{"itemId":717,"baseRate":3.5},{"itemId":4200,"baseRate":0.02,"stealProtected":true}],
  },
  1516: {
    id: 1516, name: "Mi Gao", level: 52, hp: 8240, baseExp: 2960, jobExp: 1890,
    atkMin: 465, atkMax: 585, def: 28, mdef: 15,
    stats: {"str":47,"agi":44,"vit":49,"int":42,"dex":57,"luk":26}, size: 'Medium', race: 'Formless', element: 'earth', elementLevel: 2,
    attackRange: 1.6, walkSpeed: 210, attackDelayMs: 1650, behavior: ["Passive"],
    sheetUrl: './src/assets/mobs/sheet_mob_1516.png', sheetFrames: 6, cellW: 60, cellH: 60,
    skills: [{"name":"Earth Strike","element":"earth","mult":1.35,"chance":0.18}], drops: [{"itemId":912,"baseRate":38},{"itemId":503,"baseRate":12},{"itemId":756,"baseRate":4},{"itemId":757,"baseRate":4},{"itemId":504,"baseRate":5},{"itemId":993,"baseRate":4},{"itemId":4199,"baseRate":0.02,"stealProtected":true}],
  },
  1513: {
    id: 1513, name: "Mao Guai", level: 58, hp: 10850, baseExp: 3850, jobExp: 2560,
    atkMin: 610, atkMax: 775, def: 24, mdef: 25,
    stats: {"str":52,"agi":49,"vit":55,"int":46,"dex":64,"luk":29}, size: 'Medium', race: 'Demon', element: 'ghost', elementLevel: 2,
    attackRange: 1.6, walkSpeed: 195, attackDelayMs: 1600, behavior: ["Aggressive"],
    sheetUrl: './src/assets/mobs/sheet_mob_1513.png', sheetFrames: 6, cellW: 39, cellH: 92,
    skills: [{"name":"Ghost Strike","element":"ghost","mult":1.35,"chance":0.18}], drops: [{"itemId":912,"baseRate":38},{"itemId":503,"baseRate":12},{"itemId":756,"baseRate":4},{"itemId":757,"baseRate":4},{"itemId":504,"baseRate":5},{"itemId":4200,"baseRate":0.02,"stealProtected":true}],
  },
  1586: {
    id: 1586, name: "Leaf Cat", level: 46, hp: 5680, baseExp: 1920, jobExp: 1340,
    atkMin: 340, atkMax: 435, def: 12, mdef: 25,
    stats: {"str":41,"agi":39,"vit":44,"int":37,"dex":51,"luk":23}, size: 'Small', race: 'Brute', element: 'water', elementLevel: 1,
    attackRange: 1.5, walkSpeed: 190, attackDelayMs: 1550, behavior: ["Passive"],
    sheetUrl: './src/assets/mobs/sheet_mob_1586.png', sheetFrames: 4, cellW: 51, cellH: 69,
    skills: [{"name":"Water Strike","element":"water","mult":1.35,"chance":0.18}], drops: [{"itemId":912,"baseRate":38},{"itemId":503,"baseRate":12},{"itemId":756,"baseRate":4},{"itemId":757,"baseRate":4},{"itemId":504,"baseRate":5},{"itemId":991,"baseRate":4},{"itemId":4201,"baseRate":0.02,"stealProtected":true}],
  },
  1584: {
    id: 1584, name: "Tamruan", level: 60, hp: 12450, baseExp: 4380, jobExp: 2850,
    atkMin: 670, atkMax: 845, def: 35, mdef: 25,
    stats: {"str":54,"agi":51,"vit":57,"int":48,"dex":66,"luk":30}, size: 'Large', race: 'Demon', element: 'neutral', elementLevel: 3,
    attackRange: 1.8, walkSpeed: 195, attackDelayMs: 1600, behavior: ["Aggressive"],
    sheetUrl: './src/assets/mobs/sheet_mob_1584.png', sheetFrames: 10, cellW: 74, cellH: 130,
    skills: [{"name":"Heavy Blow","element":"neutral","mult":1.3,"chance":0.16}], drops: [{"itemId":912,"baseRate":38},{"itemId":503,"baseRate":12},{"itemId":756,"baseRate":4},{"itemId":757,"baseRate":4},{"itemId":504,"baseRate":5},{"itemId":4202,"baseRate":0.02,"stealProtected":true}],
  },
  1782: {
    id: 1782, name: "Roween", level: 66, hp: 14200, baseExp: 5420, jobExp: 3860,
    atkMin: 760, atkMax: 965, def: 20, mdef: 35,
    stats: {"str":59,"agi":56,"vit":63,"int":53,"dex":73,"luk":33}, size: 'Medium', race: 'Brute', element: 'wind', elementLevel: 2,
    attackRange: 1.6, walkSpeed: 175, attackDelayMs: 1500, behavior: ["Aggressive"],
    sheetUrl: './src/assets/mobs/sheet_mob_1782.png', sheetFrames: 11, cellW: 34, cellH: 70,
    skills: [{"name":"Wind Strike","element":"wind","mult":1.35,"chance":0.18}], drops: [{"itemId":912,"baseRate":35},{"itemId":504,"baseRate":14},{"itemId":505,"baseRate":4},{"itemId":984,"baseRate":2.2},{"itemId":985,"baseRate":2.2},{"itemId":4220,"baseRate":0.02,"stealProtected":true}],
  },
  1776: {
    id: 1776, name: "Siroma", level: 55, hp: 8950, baseExp: 3360, jobExp: 2420,
    atkMin: 490, atkMax: 620, def: 18, mdef: 35,
    stats: {"str":50,"agi":47,"vit":52,"int":44,"dex":61,"luk":28}, size: 'Small', race: 'Formless', element: 'water', elementLevel: 3,
    attackRange: 1.6, walkSpeed: 200, attackDelayMs: 1600, behavior: ["Passive"],
    sheetUrl: './src/assets/mobs/sheet_mob_1776.png', sheetFrames: 6, cellW: 68, cellH: 64,
    skills: [{"name":"Water Strike","element":"water","mult":1.35,"chance":0.18}], drops: [{"itemId":912,"baseRate":38},{"itemId":503,"baseRate":12},{"itemId":756,"baseRate":4},{"itemId":757,"baseRate":4},{"itemId":504,"baseRate":5},{"itemId":991,"baseRate":4},{"itemId":4214,"baseRate":0.02,"stealProtected":true}],
  },
  1775: {
    id: 1775, name: "Snowier", level: 67, hp: 16800, baseExp: 5940, jobExp: 3980,
    atkMin: 820, atkMax: 1050, def: 32, mdef: 35,
    stats: {"str":60,"agi":57,"vit":64,"int":54,"dex":74,"luk":34}, size: 'Large', race: 'Formless', element: 'water', elementLevel: 3,
    attackRange: 1.8, walkSpeed: 195, attackDelayMs: 1600, behavior: ["Aggressive"],
    sheetUrl: './src/assets/mobs/sheet_mob_1775.png', sheetFrames: 12, cellW: 116, cellH: 155,
    skills: [{"name":"Water Strike","element":"water","mult":1.35,"chance":0.18}], drops: [{"itemId":912,"baseRate":35},{"itemId":504,"baseRate":14},{"itemId":505,"baseRate":4},{"itemId":984,"baseRate":2.2},{"itemId":985,"baseRate":2.2},{"itemId":991,"baseRate":4},{"itemId":4215,"baseRate":0.02,"stealProtected":true}],
  },
  1778: {
    id: 1778, name: "Gazeti", level: 72, hp: 22400, baseExp: 8250, jobExp: 5640,
    atkMin: 1040, atkMax: 1360, def: 28, mdef: 45,
    stats: {"str":65,"agi":61,"vit":68,"int":58,"dex":79,"luk":36}, size: 'Medium', race: 'Demon', element: 'water', elementLevel: 3,
    attackRange: 2, walkSpeed: 180, attackDelayMs: 1500, behavior: ["Aggressive"],
    sheetUrl: './src/assets/mobs/sheet_mob_1778.png', sheetFrames: 8, cellW: 115, cellH: 119,
    skills: [{"name":"Water Strike","element":"water","mult":1.35,"chance":0.18}], drops: [{"itemId":912,"baseRate":35},{"itemId":504,"baseRate":14},{"itemId":505,"baseRate":4},{"itemId":984,"baseRate":2.2},{"itemId":985,"baseRate":2.2},{"itemId":991,"baseRate":4},{"itemId":4214,"baseRate":0.02,"stealProtected":true}],
  },
  1777: {
    id: 1777, name: "Ice Titan", level: 77, hp: 31500, baseExp: 11800, jobExp: 7950,
    atkMin: 1320, atkMax: 1740, def: 48, mdef: 40,
    stats: {"str":69,"agi":65,"vit":73,"int":62,"dex":85,"luk":39}, size: 'Large', race: 'Formless', element: 'water', elementLevel: 3,
    attackRange: 1.8, walkSpeed: 200, attackDelayMs: 1600, behavior: ["Aggressive"],
    sheetUrl: './src/assets/mobs/sheet_mob_1777.png', sheetFrames: 12, cellW: 181, cellH: 162,
    skills: [{"name":"Water Strike","element":"water","mult":1.35,"chance":0.18}], drops: [{"itemId":912,"baseRate":35},{"itemId":504,"baseRate":14},{"itemId":505,"baseRate":4},{"itemId":984,"baseRate":2.2},{"itemId":985,"baseRate":2.2},{"itemId":991,"baseRate":4},{"itemId":4216,"baseRate":0.02,"stealProtected":true}],
  },
  1771: {
    id: 1771, name: "Vanberk", level: 73, hp: 21800, baseExp: 8140, jobExp: 5620,
    atkMin: 1120, atkMax: 1450, def: 35, mdef: 30,
    stats: {"str":66,"agi":62,"vit":69,"int":58,"dex":80,"luk":37}, size: 'Medium', race: 'Demi-Human', element: 'neutral', elementLevel: 3,
    attackRange: 1.6, walkSpeed: 175, attackDelayMs: 1500, behavior: ["Aggressive"],
    sheetUrl: './src/assets/mobs/sheet_mob_1771.png', sheetFrames: 4, cellW: 55, cellH: 83,
    skills: [{"name":"Heavy Blow","element":"neutral","mult":1.3,"chance":0.16}], drops: [{"itemId":912,"baseRate":35},{"itemId":504,"baseRate":14},{"itemId":505,"baseRate":4},{"itemId":984,"baseRate":2.2},{"itemId":985,"baseRate":2.2},{"itemId":4217,"baseRate":0.02,"stealProtected":true}],
  },
  1772: {
    id: 1772, name: "Isilla", level: 72, hp: 19200, baseExp: 7650, jobExp: 5840,
    atkMin: 980, atkMax: 1280, def: 22, mdef: 55,
    stats: {"str":65,"agi":61,"vit":68,"int":58,"dex":79,"luk":36}, size: 'Medium', race: 'Demi-Human', element: 'neutral', elementLevel: 3,
    attackRange: 2.2, walkSpeed: 180, attackDelayMs: 1500, behavior: ["Aggressive"],
    sheetUrl: './src/assets/mobs/sheet_mob_1772.png', sheetFrames: 4, cellW: 57, cellH: 85,
    skills: [{"name":"Heavy Blow","element":"neutral","mult":1.3,"chance":0.16}], drops: [{"itemId":912,"baseRate":35},{"itemId":504,"baseRate":14},{"itemId":505,"baseRate":4},{"itemId":984,"baseRate":2.2},{"itemId":985,"baseRate":2.2},{"itemId":4218,"baseRate":0.02,"stealProtected":true}],
  },
  1773: {
    id: 1773, name: "Hodremlin", level: 75, hp: 26400, baseExp: 9850, jobExp: 6920,
    atkMin: 1240, atkMax: 1620, def: 32, mdef: 45,
    stats: {"str":68,"agi":64,"vit":71,"int":60,"dex":83,"luk":38}, size: 'Medium', race: 'Demon', element: 'shadow', elementLevel: 3,
    attackRange: 1.8, walkSpeed: 175, attackDelayMs: 1500, behavior: ["Aggressive"],
    sheetUrl: './src/assets/mobs/sheet_mob_1773.png', sheetFrames: 12, cellW: 128, cellH: 85,
    skills: [{"name":"Shadow Strike","element":"shadow","mult":1.35,"chance":0.18}], drops: [{"itemId":912,"baseRate":35},{"itemId":504,"baseRate":14},{"itemId":505,"baseRate":4},{"itemId":984,"baseRate":2.2},{"itemId":985,"baseRate":2.2},{"itemId":717,"baseRate":3.5},{"itemId":4219,"baseRate":0.02,"stealProtected":true}],
  },
  1781: {
    id: 1781, name: "Drosera", level: 58, hp: 9850, baseExp: 3480, jobExp: 2350,
    atkMin: 520, atkMax: 665, def: 18, mdef: 25,
    stats: {"str":52,"agi":49,"vit":55,"int":46,"dex":64,"luk":29}, size: 'Medium', race: 'Plant', element: 'fire', elementLevel: 2,
    attackRange: 4.2, walkSpeed: 230, attackDelayMs: 1700, behavior: ["Passive"],
    sheetUrl: './src/assets/mobs/sheet_mob_1781.png', sheetFrames: 6, cellW: 51, cellH: 48,
    skills: [{"name":"Fire Strike","element":"fire","mult":1.35,"chance":0.18}], drops: [{"itemId":912,"baseRate":38},{"itemId":503,"baseRate":12},{"itemId":756,"baseRate":4},{"itemId":757,"baseRate":4},{"itemId":504,"baseRate":5},{"itemId":4221,"baseRate":0.02,"stealProtected":true}],
  },
  1780: {
    id: 1780, name: "Muscipular", level: 60, hp: 10650, baseExp: 3780, jobExp: 2540,
    atkMin: 560, atkMax: 715, def: 20, mdef: 30,
    stats: {"str":54,"agi":51,"vit":57,"int":48,"dex":66,"luk":30}, size: 'Medium', race: 'Plant', element: 'earth', elementLevel: 2,
    attackRange: 2, walkSpeed: 230, attackDelayMs: 1700, behavior: ["Passive"],
    sheetUrl: './src/assets/mobs/sheet_mob_1780.png', sheetFrames: 7, cellW: 46, cellH: 56,
    skills: [{"name":"Earth Strike","element":"earth","mult":1.35,"chance":0.18}], drops: [{"itemId":912,"baseRate":38},{"itemId":503,"baseRate":12},{"itemId":756,"baseRate":4},{"itemId":757,"baseRate":4},{"itemId":504,"baseRate":5},{"itemId":993,"baseRate":4},{"itemId":4221,"baseRate":0.02,"stealProtected":true}],
  },
  1784: {
    id: 1784, name: "Stapo", level: 53, hp: 7950, baseExp: 2720, jobExp: 1820,
    atkMin: 435, atkMax: 545, def: 25, mdef: 15,
    stats: {"str":48,"agi":45,"vit":50,"int":42,"dex":58,"luk":27}, size: 'Medium', race: 'Plant', element: 'earth', elementLevel: 2,
    attackRange: 1.5, walkSpeed: 220, attackDelayMs: 1700, behavior: ["Passive"],
    sheetUrl: './src/assets/mobs/sheet_mob_1784.png', sheetFrames: 12, cellW: 53, cellH: 61,
    skills: [{"name":"Earth Strike","element":"earth","mult":1.35,"chance":0.18}], drops: [{"itemId":912,"baseRate":38},{"itemId":503,"baseRate":12},{"itemId":756,"baseRate":4},{"itemId":757,"baseRate":4},{"itemId":504,"baseRate":5},{"itemId":993,"baseRate":4},{"itemId":4203,"baseRate":0.02,"stealProtected":true}],
  },
  1629: {
    id: 1629, name: "Hill Wind", level: 51, hp: 7120, baseExp: 2480, jobExp: 1760,
    atkMin: 415, atkMax: 525, def: 15, mdef: 25,
    stats: {"str":46,"agi":43,"vit":48,"int":41,"dex":56,"luk":26}, size: 'Medium', race: 'Brute', element: 'wind', elementLevel: 3,
    attackRange: 1.6, walkSpeed: 180, attackDelayMs: 1550, behavior: ["Aggressive"],
    sheetUrl: './src/assets/mobs/sheet_mob_1629.png', sheetFrames: 5, cellW: 70, cellH: 90,
    skills: [{"name":"Wind Strike","element":"wind","mult":1.35,"chance":0.18}], drops: [{"itemId":912,"baseRate":38},{"itemId":503,"baseRate":12},{"itemId":756,"baseRate":4},{"itemId":757,"baseRate":4},{"itemId":504,"baseRate":5},{"itemId":4222,"baseRate":0.02,"stealProtected":true}],
  },
  1833: {
    id: 1833, name: "Kasa", level: 86, hp: 48500, baseExp: 22400, jobExp: 15800,
    atkMin: 1680, atkMax: 2280, def: 38, mdef: 50,
    stats: {"str":77,"agi":73,"vit":82,"int":69,"dex":95,"luk":43}, size: 'Large', race: 'Formless', element: 'fire', elementLevel: 3,
    attackRange: 2, walkSpeed: 170, attackDelayMs: 1450, behavior: ["Aggressive"],
    sheetUrl: './src/assets/mobs/sheet_mob_1833.png', sheetFrames: 5, cellW: 170, cellH: 170,
    skills: [{"name":"Fire Strike","element":"fire","mult":1.35,"chance":0.18}], drops: [{"itemId":912,"baseRate":35},{"itemId":504,"baseRate":14},{"itemId":505,"baseRate":4},{"itemId":984,"baseRate":2.2},{"itemId":985,"baseRate":2.2},{"itemId":4225,"baseRate":0.02,"stealProtected":true}],
  },
  1831: {
    id: 1831, name: "Salamander", level: 89, hp: 62400, baseExp: 31200, jobExp: 21500,
    atkMin: 1950, atkMax: 2680, def: 45, mdef: 45,
    stats: {"str":80,"agi":76,"vit":85,"int":71,"dex":98,"luk":45}, size: 'Large', race: 'Dragon', element: 'fire', elementLevel: 4,
    attackRange: 2, walkSpeed: 165, attackDelayMs: 1400, behavior: ["Aggressive"],
    sheetUrl: './src/assets/mobs/sheet_mob_1831.png', sheetFrames: 6, cellW: 170, cellH: 150,
    skills: [{"name":"Fire Strike","element":"fire","mult":1.35,"chance":0.18}], drops: [{"itemId":912,"baseRate":35},{"itemId":504,"baseRate":14},{"itemId":505,"baseRate":4},{"itemId":984,"baseRate":2.2},{"itemId":985,"baseRate":2.2},{"itemId":4226,"baseRate":0.02,"stealProtected":true}],
  },
  1837: {
    id: 1837, name: "Imp", level: 82, hp: 36800, baseExp: 15400, jobExp: 11200,
    atkMin: 1420, atkMax: 1890, def: 28, mdef: 50,
    stats: {"str":74,"agi":70,"vit":78,"int":66,"dex":90,"luk":41}, size: 'Small', race: 'Demon', element: 'fire', elementLevel: 3,
    attackRange: 1.8, walkSpeed: 165, attackDelayMs: 1450, behavior: ["Aggressive"],
    sheetUrl: './src/assets/mobs/sheet_mob_1837.png', sheetFrames: 8, cellW: 85, cellH: 95,
    skills: [{"name":"Fire Strike","element":"fire","mult":1.35,"chance":0.18}], drops: [{"itemId":912,"baseRate":35},{"itemId":504,"baseRate":14},{"itemId":505,"baseRate":4},{"itemId":984,"baseRate":2.2},{"itemId":985,"baseRate":2.2},{"itemId":4224,"baseRate":0.02,"stealProtected":true}],
  },
  1865: {
    id: 1865, name: "Ragged Zombie", level: 78, hp: 29800, baseExp: 11600, jobExp: 7850,
    atkMin: 1320, atkMax: 1720, def: 32, mdef: 30,
    stats: {"str":70,"agi":66,"vit":74,"int":62,"dex":86,"luk":39}, size: 'Medium', race: 'Undead', element: 'undead', elementLevel: 3,
    attackRange: 1.6, walkSpeed: 185, attackDelayMs: 1550, behavior: ["Aggressive"],
    sheetUrl: './src/assets/mobs/sheet_mob_1865.png', sheetFrames: 12, cellW: 170, cellH: 180,
    skills: [{"name":"Undead Strike","element":"undead","mult":1.35,"chance":0.18}], drops: [{"itemId":912,"baseRate":35},{"itemId":504,"baseRate":14},{"itemId":505,"baseRate":4},{"itemId":984,"baseRate":2.2},{"itemId":985,"baseRate":2.2},{"itemId":717,"baseRate":3.5},{"itemId":4228,"baseRate":0.02,"stealProtected":true}],
  },
  1867: {
    id: 1867, name: "Banshee", level: 83, hp: 38400, baseExp: 16200, jobExp: 12400,
    atkMin: 1480, atkMax: 1980, def: 25, mdef: 60,
    stats: {"str":75,"agi":71,"vit":79,"int":66,"dex":91,"luk":42}, size: 'Medium', race: 'Demon', element: 'shadow', elementLevel: 3,
    attackRange: 2.2, walkSpeed: 175, attackDelayMs: 1500, behavior: ["Aggressive"],
    sheetUrl: './src/assets/mobs/sheet_mob_1867.png', sheetFrames: 6, cellW: 120, cellH: 150,
    skills: [{"name":"Shadow Strike","element":"shadow","mult":1.35,"chance":0.18}], drops: [{"itemId":912,"baseRate":35},{"itemId":504,"baseRate":14},{"itemId":505,"baseRate":4},{"itemId":984,"baseRate":2.2},{"itemId":985,"baseRate":2.2},{"itemId":717,"baseRate":3.5},{"itemId":4227,"baseRate":0.02,"stealProtected":true}],
  },
  1870: {
    id: 1870, name: "Necromancer", level: 88, hp: 58200, baseExp: 29500, jobExp: 22400,
    atkMin: 1840, atkMax: 2520, def: 35, mdef: 65,
    stats: {"str":79,"agi":75,"vit":84,"int":70,"dex":97,"luk":44}, size: 'Medium', race: 'Undead', element: 'undead', elementLevel: 3,
    attackRange: 2.4, walkSpeed: 180, attackDelayMs: 1500, behavior: ["Aggressive"],
    sheetUrl: './src/assets/mobs/sheet_mob_1870.png', sheetFrames: 12, cellW: 170, cellH: 180,
    skills: [{"name":"Undead Strike","element":"undead","mult":1.35,"chance":0.18}], drops: [{"itemId":912,"baseRate":35},{"itemId":504,"baseRate":14},{"itemId":505,"baseRate":4},{"itemId":984,"baseRate":2.2},{"itemId":985,"baseRate":2.2},{"itemId":717,"baseRate":3.5},{"itemId":4228,"baseRate":0.02,"stealProtected":true}],
  },
  1871: {
    id: 1871, name: "Fallen Bishop Hibram", level: 98, hp: 980000, baseExp: 225000, jobExp: 158000,
    atkMin: 2950, atkMax: 4250, def: 50, mdef: 75,
    stats: {"str":88,"agi":83,"vit":93,"int":78,"dex":108,"luk":49}, size: 'Medium', race: 'Demon', element: 'shadow', elementLevel: 4,
    attackRange: 2.4, walkSpeed: 155, attackDelayMs: 1250, behavior: ["Aggressive","MVP Boss"],
    sheetUrl: './src/assets/mobs/sheet_mob_1871.png', sheetFrames: 8, cellW: 190, cellH: 160,
    skills: [{"name":"Shadow Strike","element":"shadow","mult":1.75,"chance":0.28}], drops: [{"itemId":912,"baseRate":35},{"itemId":504,"baseRate":14},{"itemId":505,"baseRate":4},{"itemId":984,"baseRate":2.2},{"itemId":985,"baseRate":2.2},{"itemId":717,"baseRate":3.5},{"itemId":603,"baseRate":35},{"itemId":607,"baseRate":25},{"itemId":984,"baseRate":45},{"itemId":985,"baseRate":45},{"itemId":969,"baseRate":30},{"itemId":4229,"baseRate":0.05,"stealProtected":true}],
  },
};

export const EP11_MAPS: Record<string, MapDef> = {
  prt_maze01: {"id":"prt_maze01","name":"Labyrinth Forest F1","subtitle":"Floresta do Labirinto — 1º Andar","isTown":false,"isDungeon":true,"parentMapId":"prt_fild01","bgUrl":"./src/assets/images/ro_bg_gef_woods.jpg","minimapUrl":"./src/assets/maps/minimap_prt_maze01.png","explorationGoal":440,"adjacentMaps":[{"id":"prt_fild01","name":"Prontera Field 01","explorationCost":0},{"id":"prt_maze02","name":"Labyrinth Forest F2","explorationCost":100}],"spawns":[{"mobId":1166,"weight":22},{"mobId":1139,"weight":20},{"mobId":1056,"weight":18},{"mobId":1057,"weight":15},{"mobId":1013,"weight":15},{"mobId":1035,"weight":10}],"countWeights":[{"count":1,"weight":35},{"count":2,"weight":40},{"count":3,"weight":25}],"worldMapPos":{"xPct":51.05,"yPct":59.88},"worldMapRect":{"xPct":48.92,"yPct":57.03,"wPct":4.25,"hPct":5.69}},
  prt_maze02: {"id":"prt_maze02","name":"Labyrinth Forest F2","subtitle":"Floresta do Labirinto — 2º Andar","isTown":false,"isDungeon":true,"parentMapId":"prt_fild01","bgUrl":"./src/assets/images/ro_bg_gef_woods.jpg","minimapUrl":"./src/assets/maps/minimap_prt_maze02.png","explorationGoal":460,"adjacentMaps":[{"id":"prt_maze01","name":"Labyrinth Forest F1","explorationCost":90},{"id":"prt_maze03","name":"Labyrinth Forest F3","explorationCost":110}],"spawns":[{"mobId":1166,"weight":20},{"mobId":1035,"weight":20},{"mobId":1037,"weight":18},{"mobId":1155,"weight":15},{"mobId":1214,"weight":15},{"mobId":1099,"weight":12}],"countWeights":[{"count":1,"weight":35},{"count":2,"weight":40},{"count":3,"weight":25}],"worldMapPos":{"xPct":51.05,"yPct":59.88},"worldMapRect":{"xPct":48.92,"yPct":57.03,"wPct":4.25,"hPct":5.69}},
  prt_maze03: {"id":"prt_maze03","name":"Labyrinth Forest F3","subtitle":"Floresta do Labirinto — Covil de Baphomet","isTown":false,"isDungeon":true,"parentMapId":"prt_fild01","bgUrl":"./src/assets/images/ro_bg_gef_woods.jpg","minimapUrl":"./src/assets/maps/minimap_prt_maze03.png","explorationGoal":540,"adjacentMaps":[{"id":"prt_maze02","name":"Labyrinth Forest F2","explorationCost":100}],"spawns":[{"mobId":1035,"weight":24},{"mobId":1037,"weight":22},{"mobId":1155,"weight":20},{"mobId":1214,"weight":18},{"mobId":1117,"weight":12},{"mobId":1039,"weight":4}],"countWeights":[{"count":1,"weight":35},{"count":2,"weight":40},{"count":3,"weight":25}],"worldMapPos":{"xPct":51.05,"yPct":59.88},"worldMapRect":{"xPct":48.92,"yPct":57.03,"wPct":4.25,"hPct":5.69}},
  mjo_dun01: {"id":"mjo_dun01","name":"Mjolnir Dead Pit F1","subtitle":"Mina de Carvão — 1º Nível","isTown":false,"isDungeon":true,"parentMapId":"mjolnir_02","bgUrl":"./src/assets/images/ro_bg_orcsdun01.jpg","minimapUrl":"./src/assets/maps/minimap_mjo_dun01.png","explorationGoal":320,"adjacentMaps":[{"id":"mjolnir_02","name":"Mt. Mjolnir 02","explorationCost":0},{"id":"mjo_dun02","name":"Mjolnir Dead Pit F2","explorationCost":90}],"spawns":[{"mobId":1005,"weight":25},{"mobId":1175,"weight":20},{"mobId":1014,"weight":20},{"mobId":1077,"weight":15},{"mobId":1111,"weight":12},{"mobId":1042,"weight":8}],"countWeights":[{"count":1,"weight":35},{"count":2,"weight":40},{"count":3,"weight":25}],"worldMapPos":{"xPct":34.05,"yPct":42.8},"worldMapRect":{"xPct":31.92,"yPct":39.96,"wPct":4.25,"hPct":5.69}},
  mjo_dun02: {"id":"mjo_dun02","name":"Mjolnir Dead Pit F2","subtitle":"Mina de Carvão — 2º Nível","isTown":false,"isDungeon":true,"parentMapId":"mjolnir_02","bgUrl":"./src/assets/images/ro_bg_orcsdun01.jpg","minimapUrl":"./src/assets/maps/minimap_mjo_dun02.png","explorationGoal":420,"adjacentMaps":[{"id":"mjo_dun01","name":"Mjolnir Dead Pit F1","explorationCost":60},{"id":"mjo_dun03","name":"Mjolnir Dead Pit F3","explorationCost":100}],"spawns":[{"mobId":1111,"weight":22},{"mobId":1126,"weight":18},{"mobId":1028,"weight":20},{"mobId":1016,"weight":18},{"mobId":1209,"weight":12},{"mobId":1036,"weight":10}],"countWeights":[{"count":1,"weight":35},{"count":2,"weight":40},{"count":3,"weight":25}],"worldMapPos":{"xPct":34.05,"yPct":42.8},"worldMapRect":{"xPct":31.92,"yPct":39.96,"wPct":4.25,"hPct":5.69}},
  mjo_dun03: {"id":"mjo_dun03","name":"Mjolnir Dead Pit F3","subtitle":"Mina de Carvão — 3º Nível","isTown":false,"isDungeon":true,"parentMapId":"mjolnir_02","bgUrl":"./src/assets/images/ro_bg_orcsdun02.jpg","minimapUrl":"./src/assets/maps/minimap_mjo_dun03.png","explorationGoal":480,"adjacentMaps":[{"id":"mjo_dun02","name":"Mjolnir Dead Pit F2","explorationCost":90}],"spawns":[{"mobId":1028,"weight":22},{"mobId":1016,"weight":22},{"mobId":1036,"weight":20},{"mobId":1209,"weight":18},{"mobId":1191,"weight":10},{"mobId":1616,"weight":8}],"countWeights":[{"count":1,"weight":35},{"count":2,"weight":40},{"count":3,"weight":25}],"worldMapPos":{"xPct":34.05,"yPct":42.8},"worldMapRect":{"xPct":31.92,"yPct":39.96,"wPct":4.25,"hPct":5.69}},
  gef_dun00: {"id":"gef_dun00","name":"Geffen Dungeon F1","subtitle":"Torre de Geffen — Subsolo 1","isTown":false,"isDungeon":true,"parentMapId":"geffen","bgUrl":"./src/assets/images/ro_bg_prt_sewb3_iso.jpg","minimapUrl":"./src/assets/maps/minimap_gef_dun00.png","explorationGoal":280,"adjacentMaps":[{"id":"geffen","name":"Geffen","explorationCost":0},{"id":"gef_dun01","name":"Geffen Dungeon F2","explorationCost":90}],"spawns":[{"mobId":1077,"weight":26},{"mobId":1005,"weight":22},{"mobId":1015,"weight":20},{"mobId":1076,"weight":18},{"mobId":1111,"weight":14}],"countWeights":[{"count":1,"weight":35},{"count":2,"weight":40},{"count":3,"weight":25}],"worldMapPos":{"xPct":34.05,"yPct":54.19},"worldMapRect":{"xPct":31.92,"yPct":51.34,"wPct":4.25,"hPct":5.69}},
  gef_dun01: {"id":"gef_dun01","name":"Geffen Dungeon F2","subtitle":"Torre de Geffen — Subsolo 2","isTown":false,"isDungeon":true,"parentMapId":"geffen","bgUrl":"./src/assets/images/ro_bg_prt_sewb3_iso.jpg","minimapUrl":"./src/assets/maps/minimap_gef_dun01.png","explorationGoal":440,"adjacentMaps":[{"id":"gef_dun00","name":"Geffen Dungeon F1","explorationCost":60},{"id":"gef_dun02","name":"Geffen Dungeon F3","explorationCost":110}],"spawns":[{"mobId":1179,"weight":22},{"mobId":1130,"weight":22},{"mobId":1036,"weight":20},{"mobId":1143,"weight":18},{"mobId":1111,"weight":12},{"mobId":1028,"weight":6}],"countWeights":[{"count":1,"weight":35},{"count":2,"weight":40},{"count":3,"weight":25}],"worldMapPos":{"xPct":34.05,"yPct":54.19},"worldMapRect":{"xPct":31.92,"yPct":51.34,"wPct":4.25,"hPct":5.69}},
  gef_dun02: {"id":"gef_dun02","name":"Geffen Dungeon F3","subtitle":"Torre de Geffen — Subsolo 3 (Doppelganger)","isTown":false,"isDungeon":true,"parentMapId":"geffen","bgUrl":"./src/assets/images/ro_bg_prt_sewb3_iso.jpg","minimapUrl":"./src/assets/maps/minimap_gef_dun02.png","explorationGoal":540,"adjacentMaps":[{"id":"gef_dun01","name":"Geffen Dungeon F2","explorationCost":90},{"id":"gef_dun03","name":"Geffenia Ruins","explorationCost":140}],"spawns":[{"mobId":1143,"weight":22},{"mobId":1061,"weight":24},{"mobId":1036,"weight":20},{"mobId":1179,"weight":18},{"mobId":1117,"weight":12},{"mobId":1046,"weight":4}],"countWeights":[{"count":1,"weight":35},{"count":2,"weight":40},{"count":3,"weight":25}],"worldMapPos":{"xPct":34.05,"yPct":54.19},"worldMapRect":{"xPct":31.92,"yPct":51.34,"wPct":4.25,"hPct":5.69}},
  gef_dun03: {"id":"gef_dun03","name":"Geffenia Ruins","subtitle":"Geffenia — Cidade Subterrânea","isTown":false,"isDungeon":true,"parentMapId":"geffen","bgUrl":"./src/assets/images/ro_bg_abbey.jpg","minimapUrl":"./src/assets/maps/minimap_gef_dun03.png","explorationGoal":660,"adjacentMaps":[{"id":"gef_dun02","name":"Geffen Dungeon F3","explorationCost":110}],"spawns":[{"mobId":1143,"weight":18},{"mobId":1061,"weight":22},{"mobId":1219,"weight":18},{"mobId":1752,"weight":18},{"mobId":1753,"weight":16},{"mobId":1046,"weight":8}],"countWeights":[{"count":1,"weight":35},{"count":2,"weight":40},{"count":3,"weight":25}],"worldMapPos":{"xPct":34.05,"yPct":54.19},"worldMapRect":{"xPct":31.92,"yPct":51.34,"wPct":4.25,"hPct":5.69}},
  glast_01: {"id":"glast_01","name":"Glast Heim","subtitle":"Antiga Capital Amaldiçoada","isTown":false,"bgUrl":"./src/assets/images/ro_bg_abbey.jpg","minimapUrl":"./src/assets/maps/minimap_glast_01.png","explorationGoal":580,"adjacentMaps":[{"id":"gef_fild06","name":"Geffen Field 06","explorationCost":0},{"id":"gl_knt01","name":"Glast Heim Chivalry F1","explorationCost":130},{"id":"gl_cas01","name":"Glast Heim Castle F1","explorationCost":120},{"id":"gl_chyard","name":"Glast Heim Churchyard","explorationCost":130},{"id":"gl_prison","name":"Glast Heim Underprison","explorationCost":110}],"spawns":[{"mobId":1195,"weight":22},{"mobId":1191,"weight":18},{"mobId":1163,"weight":20},{"mobId":1276,"weight":16},{"mobId":1117,"weight":14},{"mobId":1197,"weight":10}],"countWeights":[{"count":1,"weight":30},{"count":2,"weight":42},{"count":3,"weight":23},{"count":4,"weight":5}],"worldMapPos":{"xPct":21.3,"yPct":48.49},"worldMapRect":{"xPct":19.17,"yPct":45.65,"wPct":4.25,"hPct":5.69}},
  gl_knt01: {"id":"gl_knt01","name":"Glast Heim Chivalry F1","subtitle":"Cavalaria de Glast Heim — 1º Andar","isTown":false,"isDungeon":true,"parentMapId":"glast_01","bgUrl":"./src/assets/images/ro_bg_abbey.jpg","minimapUrl":"./src/assets/maps/minimap_gl_knt01.png","explorationGoal":600,"adjacentMaps":[{"id":"glast_01","name":"Glast Heim","explorationCost":0},{"id":"gl_knt02","name":"Glast Heim Chivalry F2","explorationCost":130}],"spawns":[{"mobId":1163,"weight":34},{"mobId":1276,"weight":24},{"mobId":1191,"weight":16},{"mobId":1195,"weight":14},{"mobId":1219,"weight":12}],"countWeights":[{"count":1,"weight":35},{"count":2,"weight":40},{"count":3,"weight":25}],"worldMapPos":{"xPct":21.3,"yPct":48.49},"worldMapRect":{"xPct":19.17,"yPct":45.65,"wPct":4.25,"hPct":5.69}},
  gl_knt02: {"id":"gl_knt02","name":"Glast Heim Chivalry F2","subtitle":"Cavalaria de Glast Heim — 2º Andar","isTown":false,"isDungeon":true,"parentMapId":"glast_01","bgUrl":"./src/assets/images/ro_bg_abbey.jpg","minimapUrl":"./src/assets/maps/minimap_gl_knt02.png","explorationGoal":620,"adjacentMaps":[{"id":"gl_knt01","name":"Glast Heim Chivalry F1","explorationCost":130}],"spawns":[{"mobId":1163,"weight":30},{"mobId":1219,"weight":28},{"mobId":1276,"weight":20},{"mobId":1208,"weight":14},{"mobId":1191,"weight":8}],"countWeights":[{"count":1,"weight":35},{"count":2,"weight":40},{"count":3,"weight":25}],"worldMapPos":{"xPct":21.3,"yPct":48.49},"worldMapRect":{"xPct":19.17,"yPct":45.65,"wPct":4.25,"hPct":5.69}},
  gl_cas01: {"id":"gl_cas01","name":"Glast Heim Castle F1","subtitle":"Castelo de Glast Heim — 1º Andar","isTown":false,"isDungeon":true,"parentMapId":"glast_01","bgUrl":"./src/assets/images/ro_bg_abbey.jpg","minimapUrl":"./src/assets/maps/minimap_gl_cas01.png","explorationGoal":580,"adjacentMaps":[{"id":"glast_01","name":"Glast Heim","explorationCost":0},{"id":"gl_cas02","name":"Glast Heim Castle F2","explorationCost":130}],"spawns":[{"mobId":1195,"weight":26},{"mobId":1163,"weight":24},{"mobId":1276,"weight":20},{"mobId":1117,"weight":16},{"mobId":1191,"weight":14}],"countWeights":[{"count":1,"weight":35},{"count":2,"weight":40},{"count":3,"weight":25}],"worldMapPos":{"xPct":21.3,"yPct":48.49},"worldMapRect":{"xPct":19.17,"yPct":45.65,"wPct":4.25,"hPct":5.69}},
  gl_cas02: {"id":"gl_cas02","name":"Glast Heim Castle F2","subtitle":"Castelo de Glast Heim — 2º Andar","isTown":false,"isDungeon":true,"parentMapId":"glast_01","bgUrl":"./src/assets/images/ro_bg_abbey.jpg","minimapUrl":"./src/assets/maps/minimap_gl_cas02.png","explorationGoal":640,"adjacentMaps":[{"id":"gl_cas01","name":"Glast Heim Castle F1","explorationCost":120}],"spawns":[{"mobId":1163,"weight":26},{"mobId":1219,"weight":24},{"mobId":1208,"weight":22},{"mobId":1117,"weight":16},{"mobId":1191,"weight":12}],"countWeights":[{"count":1,"weight":35},{"count":2,"weight":40},{"count":3,"weight":25}],"worldMapPos":{"xPct":21.3,"yPct":48.49},"worldMapRect":{"xPct":19.17,"yPct":45.65,"wPct":4.25,"hPct":5.69}},
  gl_chyard: {"id":"gl_chyard","name":"Glast Heim Churchyard","subtitle":"Cemitério de Glast Heim (Dark Lord)","isTown":false,"isDungeon":true,"parentMapId":"glast_01","bgUrl":"./src/assets/images/ro_bg_nameless.jpg","minimapUrl":"./src/assets/maps/minimap_gl_chyard.png","explorationGoal":600,"adjacentMaps":[{"id":"glast_01","name":"Glast Heim","explorationCost":0},{"id":"gl_dun02","name":"Glast Heim Lowest Cave","explorationCost":120}],"spawns":[{"mobId":1117,"weight":28},{"mobId":1197,"weight":24},{"mobId":1196,"weight":20},{"mobId":1191,"weight":14},{"mobId":1163,"weight":10},{"mobId":1272,"weight":4}],"countWeights":[{"count":1,"weight":35},{"count":2,"weight":40},{"count":3,"weight":25}],"worldMapPos":{"xPct":21.3,"yPct":48.49},"worldMapRect":{"xPct":19.17,"yPct":45.65,"wPct":4.25,"hPct":5.69}},
  gl_prison: {"id":"gl_prison","name":"Glast Heim Underprison","subtitle":"Prisão Subterrânea de Glast Heim","isTown":false,"isDungeon":true,"parentMapId":"glast_01","bgUrl":"./src/assets/images/ro_bg_prt_sewb3_iso.jpg","minimapUrl":"./src/assets/maps/minimap_gl_prison.png","explorationGoal":540,"adjacentMaps":[{"id":"glast_01","name":"Glast Heim","explorationCost":0},{"id":"gl_dun02","name":"Glast Heim Lowest Cave","explorationCost":120}],"spawns":[{"mobId":1197,"weight":32},{"mobId":1196,"weight":30},{"mobId":1036,"weight":18},{"mobId":1191,"weight":12},{"mobId":1195,"weight":8}],"countWeights":[{"count":1,"weight":35},{"count":2,"weight":40},{"count":3,"weight":25}],"worldMapPos":{"xPct":21.3,"yPct":48.49},"worldMapRect":{"xPct":19.17,"yPct":45.65,"wPct":4.25,"hPct":5.69}},
  gl_dun02: {"id":"gl_dun02","name":"Glast Heim Lowest Cave","subtitle":"Caverna Profunda de Glast Heim","isTown":false,"isDungeon":true,"parentMapId":"glast_01","bgUrl":"./src/assets/images/ro_bg_orcsdun02.jpg","minimapUrl":"./src/assets/maps/minimap_gl_dun02.png","explorationGoal":600,"adjacentMaps":[{"id":"gl_chyard","name":"Glast Heim Churchyard","explorationCost":130},{"id":"gl_prison","name":"Glast Heim Underprison","explorationCost":110}],"spawns":[{"mobId":1208,"weight":26},{"mobId":1219,"weight":22},{"mobId":1278,"weight":20},{"mobId":1117,"weight":18},{"mobId":1191,"weight":14}],"countWeights":[{"count":1,"weight":35},{"count":2,"weight":40},{"count":3,"weight":25}],"worldMapPos":{"xPct":21.3,"yPct":48.49},"worldMapRect":{"xPct":19.17,"yPct":45.65,"wPct":4.25,"hPct":5.69}},
  moc_ruins: {"id":"moc_ruins","name":"Morroc Ruins","subtitle":"Ruínas de Morroc — Portal das Pirâmides","isTown":false,"bgUrl":"./src/assets/images/ro_bg_sograt_desert.jpg","minimapUrl":"./src/assets/maps/minimap_moc_ruins.png","explorationGoal":440,"adjacentMaps":[{"id":"morocc","name":"Morroc","explorationCost":0},{"id":"moc_fild07","name":"Sograt Desert 07","explorationCost":0},{"id":"moc_fild19","name":"Sograt Desert 19","explorationCost":0},{"id":"moc_pryd01","name":"Pyramid F1","explorationCost":70}],"spawns":[{"mobId":1041,"weight":24},{"mobId":1032,"weight":22},{"mobId":1146,"weight":20},{"mobId":1001,"weight":18},{"mobId":1106,"weight":16}],"countWeights":[{"count":1,"weight":30},{"count":2,"weight":42},{"count":3,"weight":23},{"count":4,"weight":5}],"worldMapPos":{"xPct":31.38,"yPct":80.3},"worldMapRect":{"xPct":29.25,"yPct":77.46,"wPct":4.25,"hPct":5.69}},
  moc_pryd01: {"id":"moc_pryd01","name":"Pyramid F1","subtitle":"Pirâmide de Morroc — 1º Andar","isTown":false,"isDungeon":true,"parentMapId":"moc_ruins","bgUrl":"./src/assets/images/ro_bg_orcsdun01.jpg","minimapUrl":"./src/assets/maps/minimap_moc_pryd01.png","explorationGoal":340,"adjacentMaps":[{"id":"moc_ruins","name":"Morroc Ruins","explorationCost":0},{"id":"moc_pryd02","name":"Pyramid F2","explorationCost":80},{"id":"moc_pryd05","name":"Pyramid B1","explorationCost":90}],"spawns":[{"mobId":1076,"weight":20},{"mobId":1005,"weight":20},{"mobId":1028,"weight":22},{"mobId":1016,"weight":20},{"mobId":1041,"weight":18}],"countWeights":[{"count":1,"weight":35},{"count":2,"weight":40},{"count":3,"weight":25}],"worldMapPos":{"xPct":31.38,"yPct":80.3},"worldMapRect":{"xPct":29.25,"yPct":77.46,"wPct":4.25,"hPct":5.69}},
  moc_pryd02: {"id":"moc_pryd02","name":"Pyramid F2","subtitle":"Pirâmide de Morroc — 2º Andar","isTown":false,"isDungeon":true,"parentMapId":"moc_ruins","bgUrl":"./src/assets/images/ro_bg_orcsdun01.jpg","minimapUrl":"./src/assets/maps/minimap_moc_pryd02.png","explorationGoal":420,"adjacentMaps":[{"id":"moc_pryd01","name":"Pyramid F1","explorationCost":70},{"id":"moc_pryd03","name":"Pyramid F3","explorationCost":100}],"spawns":[{"mobId":1028,"weight":24},{"mobId":1016,"weight":24},{"mobId":1041,"weight":24},{"mobId":1032,"weight":16},{"mobId":1146,"weight":12}],"countWeights":[{"count":1,"weight":35},{"count":2,"weight":40},{"count":3,"weight":25}],"worldMapPos":{"xPct":31.38,"yPct":80.3},"worldMapRect":{"xPct":29.25,"yPct":77.46,"wPct":4.25,"hPct":5.69}},
  moc_pryd03: {"id":"moc_pryd03","name":"Pyramid F3","subtitle":"Pirâmide de Morroc — 3º Andar","isTown":false,"isDungeon":true,"parentMapId":"moc_ruins","bgUrl":"./src/assets/images/ro_bg_orcsdun02.jpg","minimapUrl":"./src/assets/maps/minimap_moc_pryd03.png","explorationGoal":480,"adjacentMaps":[{"id":"moc_pryd02","name":"Pyramid F2","explorationCost":80},{"id":"moc_pryd04","name":"Pyramid F4","explorationCost":120}],"spawns":[{"mobId":1041,"weight":24},{"mobId":1032,"weight":24},{"mobId":1029,"weight":26},{"mobId":1146,"weight":14},{"mobId":1149,"weight":12}],"countWeights":[{"count":1,"weight":35},{"count":2,"weight":40},{"count":3,"weight":25}],"worldMapPos":{"xPct":31.38,"yPct":80.3},"worldMapRect":{"xPct":29.25,"yPct":77.46,"wPct":4.25,"hPct":5.69}},
  moc_pryd04: {"id":"moc_pryd04","name":"Pyramid F4","subtitle":"Pirâmide de Morroc — Câmara de Osíris","isTown":false,"isDungeon":true,"parentMapId":"moc_ruins","bgUrl":"./src/assets/images/ro_bg_orcsdun02.jpg","minimapUrl":"./src/assets/maps/minimap_moc_pryd04.png","explorationGoal":600,"adjacentMaps":[{"id":"moc_pryd03","name":"Pyramid F3","explorationCost":100}],"spawns":[{"mobId":1029,"weight":28},{"mobId":1041,"weight":22},{"mobId":1149,"weight":22},{"mobId":1098,"weight":24},{"mobId":1038,"weight":4}],"countWeights":[{"count":1,"weight":35},{"count":2,"weight":40},{"count":3,"weight":25}],"worldMapPos":{"xPct":31.38,"yPct":80.3},"worldMapRect":{"xPct":29.25,"yPct":77.46,"wPct":4.25,"hPct":5.69}},
  moc_pryd05: {"id":"moc_pryd05","name":"Pyramid B1","subtitle":"Pirâmide Subsolo 1 — Labirinto dos Minotauros","isTown":false,"isDungeon":true,"parentMapId":"moc_ruins","bgUrl":"./src/assets/images/ro_bg_orcsdun02.jpg","minimapUrl":"./src/assets/maps/minimap_moc_pryd05.png","explorationGoal":460,"adjacentMaps":[{"id":"moc_pryd01","name":"Pyramid F1","explorationCost":70},{"id":"moc_pryd06","name":"Pyramid B2","explorationCost":120}],"spawns":[{"mobId":1149,"weight":40},{"mobId":1032,"weight":22},{"mobId":1041,"weight":20},{"mobId":1146,"weight":18}],"countWeights":[{"count":1,"weight":35},{"count":2,"weight":40},{"count":3,"weight":25}],"worldMapPos":{"xPct":31.38,"yPct":80.3},"worldMapRect":{"xPct":29.25,"yPct":77.46,"wPct":4.25,"hPct":5.69}},
  moc_pryd06: {"id":"moc_pryd06","name":"Pyramid B2","subtitle":"Pirâmide Subsolo 2 — Salão de Anúbis","isTown":false,"isDungeon":true,"parentMapId":"moc_ruins","bgUrl":"./src/assets/images/ro_bg_orcsdun02.jpg","minimapUrl":"./src/assets/maps/minimap_moc_pryd06.png","explorationGoal":600,"adjacentMaps":[{"id":"moc_pryd05","name":"Pyramid B1","explorationCost":90}],"spawns":[{"mobId":1098,"weight":36},{"mobId":1149,"weight":28},{"mobId":1029,"weight":20},{"mobId":1191,"weight":16}],"countWeights":[{"count":1,"weight":35},{"count":2,"weight":40},{"count":3,"weight":25}],"worldMapPos":{"xPct":31.38,"yPct":80.3},"worldMapRect":{"xPct":29.25,"yPct":77.46,"wPct":4.25,"hPct":5.69}},
  in_sphinx1: {"id":"in_sphinx1","name":"Sphinx F1","subtitle":"Esfinge — 1º Andar","isTown":false,"isDungeon":true,"parentMapId":"moc_fild19","bgUrl":"./src/assets/images/ro_bg_sograt_desert.jpg","minimapUrl":"./src/assets/maps/minimap_in_sphinx1.png","explorationGoal":440,"adjacentMaps":[{"id":"moc_fild19","name":"Sograt Desert 19","explorationCost":0},{"id":"in_sphinx2","name":"Sphinx F2","explorationCost":100}],"spawns":[{"mobId":1146,"weight":28},{"mobId":1032,"weight":24},{"mobId":1041,"weight":22},{"mobId":1111,"weight":16},{"mobId":1029,"weight":10}],"countWeights":[{"count":1,"weight":35},{"count":2,"weight":40},{"count":3,"weight":25}],"worldMapPos":{"xPct":35.63,"yPct":86},"worldMapRect":{"xPct":33.5,"yPct":83.15,"wPct":4.25,"hPct":5.69}},
  in_sphinx2: {"id":"in_sphinx2","name":"Sphinx F2","subtitle":"Esfinge — 2º Andar","isTown":false,"isDungeon":true,"parentMapId":"moc_fild19","bgUrl":"./src/assets/images/ro_bg_sograt_desert.jpg","minimapUrl":"./src/assets/maps/minimap_in_sphinx2.png","explorationGoal":500,"adjacentMaps":[{"id":"in_sphinx1","name":"Sphinx F1","explorationCost":90},{"id":"in_sphinx3","name":"Sphinx F3","explorationCost":120}],"spawns":[{"mobId":1146,"weight":24},{"mobId":1029,"weight":26},{"mobId":1041,"weight":22},{"mobId":1140,"weight":16},{"mobId":1149,"weight":12}],"countWeights":[{"count":1,"weight":35},{"count":2,"weight":40},{"count":3,"weight":25}],"worldMapPos":{"xPct":35.63,"yPct":86},"worldMapRect":{"xPct":33.5,"yPct":83.15,"wPct":4.25,"hPct":5.69}},
  in_sphinx3: {"id":"in_sphinx3","name":"Sphinx F3","subtitle":"Esfinge — 3º Andar","isTown":false,"isDungeon":true,"parentMapId":"moc_fild19","bgUrl":"./src/assets/images/ro_bg_orcsdun02.jpg","minimapUrl":"./src/assets/maps/minimap_in_sphinx3.png","explorationGoal":560,"adjacentMaps":[{"id":"in_sphinx2","name":"Sphinx F2","explorationCost":100},{"id":"in_sphinx4","name":"Sphinx F4","explorationCost":130}],"spawns":[{"mobId":1140,"weight":28},{"mobId":1149,"weight":26},{"mobId":1154,"weight":26},{"mobId":1029,"weight":20}],"countWeights":[{"count":1,"weight":35},{"count":2,"weight":40},{"count":3,"weight":25}],"worldMapPos":{"xPct":35.63,"yPct":86},"worldMapRect":{"xPct":33.5,"yPct":83.15,"wPct":4.25,"hPct":5.69}},
  in_sphinx4: {"id":"in_sphinx4","name":"Sphinx F4","subtitle":"Esfinge — 4º Andar","isTown":false,"isDungeon":true,"parentMapId":"moc_fild19","bgUrl":"./src/assets/images/ro_bg_orcsdun02.jpg","minimapUrl":"./src/assets/maps/minimap_in_sphinx4.png","explorationGoal":620,"adjacentMaps":[{"id":"in_sphinx3","name":"Sphinx F3","explorationCost":120},{"id":"in_sphinx5","name":"Sphinx F5","explorationCost":140}],"spawns":[{"mobId":1154,"weight":32},{"mobId":1140,"weight":26},{"mobId":1149,"weight":22},{"mobId":1098,"weight":20}],"countWeights":[{"count":1,"weight":35},{"count":2,"weight":40},{"count":3,"weight":25}],"worldMapPos":{"xPct":35.63,"yPct":86},"worldMapRect":{"xPct":33.5,"yPct":83.15,"wPct":4.25,"hPct":5.69}},
  in_sphinx5: {"id":"in_sphinx5","name":"Sphinx F5","subtitle":"Esfinge — Santuário do Faraó","isTown":false,"isDungeon":true,"parentMapId":"moc_fild19","bgUrl":"./src/assets/images/ro_bg_orcsdun02.jpg","minimapUrl":"./src/assets/maps/minimap_in_sphinx5.png","explorationGoal":660,"adjacentMaps":[{"id":"in_sphinx4","name":"Sphinx F4","explorationCost":130}],"spawns":[{"mobId":1154,"weight":30},{"mobId":1098,"weight":30},{"mobId":1140,"weight":22},{"mobId":1191,"weight":14},{"mobId":1157,"weight":4}],"countWeights":[{"count":1,"weight":35},{"count":2,"weight":40},{"count":3,"weight":25}],"worldMapPos":{"xPct":35.63,"yPct":86},"worldMapRect":{"xPct":33.5,"yPct":83.15,"wPct":4.25,"hPct":5.69}},
  anthell01: {"id":"anthell01","name":"Ant Hell F1","subtitle":"Formigueiro Infernal — 1º Andar","isTown":false,"isDungeon":true,"parentMapId":"moc_fild15","bgUrl":"./src/assets/images/ro_bg_orcsdun01.jpg","minimapUrl":"./src/assets/maps/minimap_anthell01.png","explorationGoal":360,"adjacentMaps":[{"id":"moc_fild15","name":"Sograt Desert 15","explorationCost":0},{"id":"anthell02","name":"Ant Hell F2","explorationCost":110}],"spawns":[{"mobId":1097,"weight":18},{"mobId":1095,"weight":24},{"mobId":1105,"weight":22},{"mobId":1160,"weight":22},{"mobId":1005,"weight":14}],"countWeights":[{"count":1,"weight":35},{"count":2,"weight":40},{"count":3,"weight":25}],"worldMapPos":{"xPct":44.13,"yPct":86},"worldMapRect":{"xPct":42,"yPct":83.15,"wPct":4.25,"hPct":5.69}},
  anthell02: {"id":"anthell02","name":"Ant Hell F2","subtitle":"Formigueiro Infernal — Rainha Maya","isTown":false,"isDungeon":true,"parentMapId":"moc_fild15","bgUrl":"./src/assets/images/ro_bg_orcsdun02.jpg","minimapUrl":"./src/assets/maps/minimap_anthell02.png","explorationGoal":520,"adjacentMaps":[{"id":"anthell01","name":"Ant Hell F1","explorationCost":70}],"spawns":[{"mobId":1095,"weight":24},{"mobId":1105,"weight":24},{"mobId":1160,"weight":24},{"mobId":1032,"weight":14},{"mobId":1149,"weight":10},{"mobId":1147,"weight":4}],"countWeights":[{"count":1,"weight":35},{"count":2,"weight":40},{"count":3,"weight":25}],"worldMapPos":{"xPct":44.13,"yPct":86},"worldMapRect":{"xPct":42,"yPct":83.15,"wPct":4.25,"hPct":5.69}},
  pay_arche: {"id":"pay_arche","name":"Payon Archer Village","subtitle":"Vila dos Arqueiros — Entrada da Caverna de Payon","isTown":true,"bgUrl":"./src/assets/images/ro_bg_payon.jpg","minimapUrl":"./src/assets/maps/minimap_pay_arche.png","explorationGoal":0,"adjacentMaps":[{"id":"payon","name":"Payon","explorationCost":0},{"id":"pay_dun00","name":"Payon Cave F1","explorationCost":60}],"spawns":[],"countWeights":[{"count":1,"weight":100}],"worldMapPos":{"xPct":62.05,"yPct":71.38},"worldMapRect":{"xPct":59.92,"yPct":68.53,"wPct":4.25,"hPct":5.69}},
  pay_dun00: {"id":"pay_dun00","name":"Payon Cave F1","subtitle":"Caverna de Payon — 1º Andar","isTown":false,"isDungeon":true,"parentMapId":"pay_arche","bgUrl":"./src/assets/images/ro_bg_orcsdun01.jpg","minimapUrl":"./src/assets/maps/minimap_pay_dun00.png","explorationGoal":300,"adjacentMaps":[{"id":"pay_arche","name":"Payon Archer Village","explorationCost":0},{"id":"pay_dun01","name":"Payon Cave F2","explorationCost":80}],"spawns":[{"mobId":1015,"weight":28},{"mobId":1076,"weight":26},{"mobId":1014,"weight":22},{"mobId":1005,"weight":14},{"mobId":1011,"weight":10}],"countWeights":[{"count":1,"weight":35},{"count":2,"weight":40},{"count":3,"weight":25}],"worldMapPos":{"xPct":62.05,"yPct":71.38},"worldMapRect":{"xPct":59.92,"yPct":68.53,"wPct":4.25,"hPct":5.69}},
  pay_dun01: {"id":"pay_dun01","name":"Payon Cave F2","subtitle":"Caverna de Payon — 2º Andar","isTown":false,"isDungeon":true,"parentMapId":"pay_arche","bgUrl":"./src/assets/images/ro_bg_orcsdun01.jpg","minimapUrl":"./src/assets/maps/minimap_pay_dun01.png","explorationGoal":400,"adjacentMaps":[{"id":"pay_dun00","name":"Payon Cave F1","explorationCost":60},{"id":"pay_dun02","name":"Payon Cave F3","explorationCost":80}],"spawns":[{"mobId":1028,"weight":26},{"mobId":1016,"weight":26},{"mobId":1116,"weight":20},{"mobId":1026,"weight":18},{"mobId":1111,"weight":10}],"countWeights":[{"count":1,"weight":35},{"count":2,"weight":40},{"count":3,"weight":25}],"worldMapPos":{"xPct":62.05,"yPct":71.38},"worldMapRect":{"xPct":59.92,"yPct":68.53,"wPct":4.25,"hPct":5.69}},
  pay_dun02: {"id":"pay_dun02","name":"Payon Cave F3","subtitle":"Caverna de Payon — 3º Andar","isTown":false,"isDungeon":true,"parentMapId":"pay_arche","bgUrl":"./src/assets/images/ro_bg_orcsdun02.jpg","minimapUrl":"./src/assets/maps/minimap_pay_dun02.png","explorationGoal":400,"adjacentMaps":[{"id":"pay_dun01","name":"Payon Cave F2","explorationCost":80},{"id":"pay_dun03","name":"Payon Cave F4","explorationCost":90}],"spawns":[{"mobId":1026,"weight":30},{"mobId":1188,"weight":28},{"mobId":1016,"weight":22},{"mobId":1170,"weight":20}],"countWeights":[{"count":1,"weight":35},{"count":2,"weight":40},{"count":3,"weight":25}],"worldMapPos":{"xPct":62.05,"yPct":71.38},"worldMapRect":{"xPct":59.92,"yPct":68.53,"wPct":4.25,"hPct":5.69}},
  pay_dun03: {"id":"pay_dun03","name":"Payon Cave F4","subtitle":"Caverna de Payon — 4º Andar","isTown":false,"isDungeon":true,"parentMapId":"pay_arche","bgUrl":"./src/assets/images/ro_bg_orcsdun02.jpg","minimapUrl":"./src/assets/maps/minimap_pay_dun03.png","explorationGoal":440,"adjacentMaps":[{"id":"pay_dun02","name":"Payon Cave F3","explorationCost":80},{"id":"pay_dun04","name":"Payon Cave F5","explorationCost":100}],"spawns":[{"mobId":1170,"weight":32},{"mobId":1188,"weight":22},{"mobId":1110,"weight":22},{"mobId":1180,"weight":24}],"countWeights":[{"count":1,"weight":35},{"count":2,"weight":40},{"count":3,"weight":25}],"worldMapPos":{"xPct":62.05,"yPct":71.38},"worldMapRect":{"xPct":59.92,"yPct":68.53,"wPct":4.25,"hPct":5.69}},
  pay_dun04: {"id":"pay_dun04","name":"Payon Cave F5","subtitle":"Caverna de Payon — Templo da Flor do Luar","isTown":false,"isDungeon":true,"parentMapId":"pay_arche","bgUrl":"./src/assets/images/ro_bg_orcsdun02.jpg","minimapUrl":"./src/assets/maps/minimap_pay_dun04.png","explorationGoal":500,"adjacentMaps":[{"id":"pay_dun03","name":"Payon Cave F4","explorationCost":90}],"spawns":[{"mobId":1180,"weight":34},{"mobId":1170,"weight":24},{"mobId":1110,"weight":22},{"mobId":1130,"weight":16},{"mobId":1150,"weight":4}],"countWeights":[{"count":1,"weight":35},{"count":2,"weight":40},{"count":3,"weight":25}],"worldMapPos":{"xPct":62.05,"yPct":71.38},"worldMapRect":{"xPct":59.92,"yPct":68.53,"wPct":4.25,"hPct":5.69}},
  alberta: {"id":"alberta","name":"Alberta","subtitle":"Cidade Portuária dos Mercadores","isTown":true,"bgUrl":"./src/assets/images/ro_bg_alberta.jpg","minimapUrl":"./src/assets/maps/minimap_alberta.png","explorationGoal":0,"adjacentMaps":[{"id":"pay_fild03","name":"Payon Forest 03","explorationCost":0},{"id":"alb2trea","name":"Alberta Island","explorationCost":80},{"id":"tur_dun01","name":"Turtle Island","explorationCost":130},{"id":"amatsu","name":"Amatsu","explorationCost":0},{"id":"gonryun","name":"Gonryun (Kunlun)","explorationCost":0},{"id":"louyang","name":"Louyang","explorationCost":0},{"id":"ayothaya","name":"Ayothaya","explorationCost":0}],"spawns":[],"countWeights":[{"count":1,"weight":100}],"worldMapPos":{"xPct":70.55,"yPct":88.44},"worldMapRect":{"xPct":68.42,"yPct":85.6,"wPct":4.25,"hPct":5.69}},
  alb2trea: {"id":"alb2trea","name":"Alberta Island","subtitle":"Ilha do Navio Fantasma","isTown":false,"bgUrl":"./src/assets/images/ro_bg_izlu2dun.jpg","minimapUrl":"./src/assets/maps/minimap_alb2trea.png","explorationGoal":380,"adjacentMaps":[{"id":"alberta","name":"Alberta","explorationCost":0},{"id":"treasure01","name":"Sunken Ship F1","explorationCost":70}],"spawns":[{"mobId":1071,"weight":28},{"mobId":1066,"weight":24},{"mobId":1068,"weight":20},{"mobId":1070,"weight":18},{"mobId":1161,"weight":10}],"countWeights":[{"count":1,"weight":30},{"count":2,"weight":42},{"count":3,"weight":23},{"count":4,"weight":5}],"worldMapPos":{"xPct":74.8,"yPct":90.34},"worldMapRect":{"xPct":72.67,"yPct":87.5,"wPct":4.25,"hPct":5.69}},
  treasure01: {"id":"treasure01","name":"Sunken Ship F1","subtitle":"Navio Fantasma — Convés 1","isTown":false,"isDungeon":true,"parentMapId":"alb2trea","bgUrl":"./src/assets/images/ro_bg_prt_sewb2_iso.jpg","minimapUrl":"./src/assets/maps/minimap_treasure01.png","explorationGoal":340,"adjacentMaps":[{"id":"alb2trea","name":"Alberta Island","explorationCost":0},{"id":"treasure02","name":"Sunken Ship F2","explorationCost":100}],"spawns":[{"mobId":1071,"weight":32},{"mobId":1068,"weight":22},{"mobId":1179,"weight":22},{"mobId":1161,"weight":14},{"mobId":1015,"weight":10}],"countWeights":[{"count":1,"weight":35},{"count":2,"weight":40},{"count":3,"weight":25}],"worldMapPos":{"xPct":74.8,"yPct":90.34},"worldMapRect":{"xPct":72.67,"yPct":87.5,"wPct":4.25,"hPct":5.69}},
  treasure02: {"id":"treasure02","name":"Sunken Ship F2","subtitle":"Navio Fantasma — Cabine de Drake","isTown":false,"isDungeon":true,"parentMapId":"alb2trea","bgUrl":"./src/assets/images/ro_bg_prt_sewb3_iso.jpg","minimapUrl":"./src/assets/maps/minimap_treasure02.png","explorationGoal":500,"adjacentMaps":[{"id":"treasure01","name":"Sunken Ship F1","explorationCost":70}],"spawns":[{"mobId":1071,"weight":24},{"mobId":1179,"weight":26},{"mobId":1191,"weight":22},{"mobId":1065,"weight":24},{"mobId":1112,"weight":4}],"countWeights":[{"count":1,"weight":35},{"count":2,"weight":40},{"count":3,"weight":25}],"worldMapPos":{"xPct":74.8,"yPct":90.34},"worldMapRect":{"xPct":72.67,"yPct":87.5,"wPct":4.25,"hPct":5.69}},
  tur_dun01: {"id":"tur_dun01","name":"Turtle Island","subtitle":"Ilha das Tartarugas — Costa","isTown":false,"bgUrl":"./src/assets/images/ro_bg_jawaii.jpg","minimapUrl":"./src/assets/maps/minimap_tur_dun01.png","explorationGoal":640,"adjacentMaps":[{"id":"alberta","name":"Alberta","explorationCost":0},{"id":"tur_dun02","name":"Turtle Island Dungeon F1","explorationCost":130}],"spawns":[{"mobId":1314,"weight":32},{"mobId":1316,"weight":28},{"mobId":1318,"weight":22},{"mobId":1319,"weight":18}],"countWeights":[{"count":1,"weight":30},{"count":2,"weight":42},{"count":3,"weight":23},{"count":4,"weight":5}],"worldMapPos":{"xPct":76.45,"yPct":96.48},"worldMapRect":{"xPct":74.33,"yPct":93.64,"wPct":4.25,"hPct":5.69}},
  tur_dun02: {"id":"tur_dun02","name":"Turtle Island Dungeon F1","subtitle":"Calabouço das Tartarugas — 1º Andar","isTown":false,"isDungeon":true,"parentMapId":"tur_dun01","bgUrl":"./src/assets/images/ro_bg_orcsdun01.jpg","minimapUrl":"./src/assets/maps/minimap_tur_dun02.png","explorationGoal":640,"adjacentMaps":[{"id":"tur_dun01","name":"Turtle Island","explorationCost":0},{"id":"tur_dun03","name":"Good Turtles Village","explorationCost":130}],"spawns":[{"mobId":1314,"weight":26},{"mobId":1316,"weight":26},{"mobId":1318,"weight":24},{"mobId":1319,"weight":24}],"countWeights":[{"count":1,"weight":35},{"count":2,"weight":40},{"count":3,"weight":25}],"worldMapPos":{"xPct":76.45,"yPct":96.48},"worldMapRect":{"xPct":74.33,"yPct":93.64,"wPct":4.25,"hPct":5.69}},
  tur_dun03: {"id":"tur_dun03","name":"Good Turtles Village","subtitle":"Vila das Boas Tartarugas","isTown":false,"isDungeon":true,"parentMapId":"tur_dun01","bgUrl":"./src/assets/images/ro_bg_pay_fild.jpg","minimapUrl":"./src/assets/maps/minimap_tur_dun03.png","explorationGoal":640,"adjacentMaps":[{"id":"tur_dun02","name":"Turtle Island Dungeon F1","explorationCost":130},{"id":"tur_dun04","name":"Turtle Palace","explorationCost":140}],"spawns":[{"mobId":1315,"weight":34},{"mobId":1319,"weight":24},{"mobId":1318,"weight":22},{"mobId":1316,"weight":20}],"countWeights":[{"count":1,"weight":35},{"count":2,"weight":40},{"count":3,"weight":25}],"worldMapPos":{"xPct":76.45,"yPct":96.48},"worldMapRect":{"xPct":74.33,"yPct":93.64,"wPct":4.25,"hPct":5.69}},
  tur_dun04: {"id":"tur_dun04","name":"Turtle Palace","subtitle":"Palácio das Tartarugas — General Tartaruga","isTown":false,"isDungeon":true,"parentMapId":"tur_dun01","bgUrl":"./src/assets/images/ro_bg_orcsdun02.jpg","minimapUrl":"./src/assets/maps/minimap_tur_dun04.png","explorationGoal":700,"adjacentMaps":[{"id":"tur_dun03","name":"Good Turtles Village","explorationCost":130}],"spawns":[{"mobId":1315,"weight":36},{"mobId":1319,"weight":24},{"mobId":1318,"weight":22},{"mobId":1316,"weight":14},{"mobId":1312,"weight":4}],"countWeights":[{"count":1,"weight":35},{"count":2,"weight":40},{"count":3,"weight":25}],"worldMapPos":{"xPct":76.45,"yPct":96.48},"worldMapRect":{"xPct":74.33,"yPct":93.64,"wPct":4.25,"hPct":5.69}},
  jawaii: {"id":"jawaii","name":"Jawaii","subtitle":"Ilha Paradisíaca de Lua de Mel","isTown":true,"bgUrl":"./src/assets/images/ro_bg_jawaii.jpg","minimapUrl":"./src/assets/maps/minimap_jawaii.png","explorationGoal":0,"adjacentMaps":[{"id":"izlude","name":"Izlude Town","explorationCost":0}],"spawns":[],"countWeights":[{"count":1,"weight":100}],"worldMapPos":{"xPct":68.63,"yPct":60.32},"worldMapRect":{"xPct":66.5,"yPct":57.48,"wPct":4.25,"hPct":5.69}},
  aldebaran: {"id":"aldebaran","name":"Al De Baran","subtitle":"Cidade dos Canais & Guilda dos Alquimistas","isTown":true,"bgUrl":"./src/assets/images/ro_bg_aldebaran.jpg","minimapUrl":"./src/assets/maps/minimap_aldebaran.png","explorationGoal":0,"adjacentMaps":[{"id":"mjolnir_12","name":"Mt. Mjolnir 12","explorationCost":0},{"id":"yuno_fild01","name":"Border Checkpoint","explorationCost":120},{"id":"c_tower1","name":"Clock Tower F1","explorationCost":120},{"id":"alde_dun01","name":"Clock Tower B1","explorationCost":90},{"id":"xmas","name":"Lutie","explorationCost":0}],"spawns":[],"countWeights":[{"count":1,"weight":100}],"worldMapPos":{"xPct":51.05,"yPct":31.41},"worldMapRect":{"xPct":48.92,"yPct":28.57,"wPct":4.25,"hPct":5.69}},
  c_tower1: {"id":"c_tower1","name":"Clock Tower F1","subtitle":"Torre do Relógio — 1º Andar","isTown":false,"isDungeon":true,"parentMapId":"aldebaran","bgUrl":"./src/assets/images/ro_bg_abbey.jpg","minimapUrl":"./src/assets/maps/minimap_c_tower1.png","explorationGoal":560,"adjacentMaps":[{"id":"aldebaran","name":"Al De Baran","explorationCost":0},{"id":"c_tower2","name":"Clock Tower F2","explorationCost":120}],"spawns":[{"mobId":1199,"weight":32},{"mobId":1195,"weight":28},{"mobId":1193,"weight":24},{"mobId":1191,"weight":16}],"countWeights":[{"count":1,"weight":35},{"count":2,"weight":40},{"count":3,"weight":25}],"worldMapPos":{"xPct":51.05,"yPct":31.41},"worldMapRect":{"xPct":48.92,"yPct":28.57,"wPct":4.25,"hPct":5.69}},
  c_tower2: {"id":"c_tower2","name":"Clock Tower F2","subtitle":"Torre do Relógio — 2º Andar","isTown":false,"isDungeon":true,"parentMapId":"aldebaran","bgUrl":"./src/assets/images/ro_bg_abbey.jpg","minimapUrl":"./src/assets/maps/minimap_c_tower2.png","explorationGoal":580,"adjacentMaps":[{"id":"c_tower1","name":"Clock Tower F1","explorationCost":120},{"id":"c_tower3","name":"Clock Tower F3","explorationCost":120}],"spawns":[{"mobId":1269,"weight":34},{"mobId":1193,"weight":30},{"mobId":1195,"weight":20},{"mobId":1191,"weight":16}],"countWeights":[{"count":1,"weight":35},{"count":2,"weight":40},{"count":3,"weight":25}],"worldMapPos":{"xPct":51.05,"yPct":31.41},"worldMapRect":{"xPct":48.92,"yPct":28.57,"wPct":4.25,"hPct":5.69}},
  c_tower3: {"id":"c_tower3","name":"Clock Tower F3","subtitle":"Torre do Relógio — 3º Andar","isTown":false,"isDungeon":true,"parentMapId":"aldebaran","bgUrl":"./src/assets/images/ro_bg_abbey.jpg","minimapUrl":"./src/assets/maps/minimap_c_tower3.png","explorationGoal":580,"adjacentMaps":[{"id":"c_tower2","name":"Clock Tower F2","explorationCost":120},{"id":"c_tower4","name":"Clock Tower F4","explorationCost":130}],"spawns":[{"mobId":1193,"weight":40},{"mobId":1269,"weight":28},{"mobId":1195,"weight":18},{"mobId":1191,"weight":14}],"countWeights":[{"count":1,"weight":35},{"count":2,"weight":40},{"count":3,"weight":25}],"worldMapPos":{"xPct":51.05,"yPct":31.41},"worldMapRect":{"xPct":48.92,"yPct":28.57,"wPct":4.25,"hPct":5.69}},
  c_tower4: {"id":"c_tower4","name":"Clock Tower F4","subtitle":"Torre do Relógio — 4º Andar","isTown":false,"isDungeon":true,"parentMapId":"aldebaran","bgUrl":"./src/assets/images/ro_bg_abbey.jpg","minimapUrl":"./src/assets/maps/minimap_c_tower4.png","explorationGoal":620,"adjacentMaps":[{"id":"c_tower3","name":"Clock Tower F3","explorationCost":120}],"spawns":[{"mobId":1269,"weight":32},{"mobId":1193,"weight":30},{"mobId":1191,"weight":20},{"mobId":1208,"weight":18}],"countWeights":[{"count":1,"weight":35},{"count":2,"weight":40},{"count":3,"weight":25}],"worldMapPos":{"xPct":51.05,"yPct":31.41},"worldMapRect":{"xPct":48.92,"yPct":28.57,"wPct":4.25,"hPct":5.69}},
  alde_dun01: {"id":"alde_dun01","name":"Clock Tower B1","subtitle":"Torre do Relógio — Subsolo 1 (Arclouze/Drainliar)","isTown":false,"isDungeon":true,"parentMapId":"aldebaran","bgUrl":"./src/assets/images/ro_bg_prt_sewb2_iso.jpg","minimapUrl":"./src/assets/maps/minimap_alde_dun01.png","explorationGoal":460,"adjacentMaps":[{"id":"aldebaran","name":"Al De Baran","explorationCost":0},{"id":"alde_dun02","name":"Clock Tower B2","explorationCost":100}],"spawns":[{"mobId":1099,"weight":28},{"mobId":1111,"weight":24},{"mobId":1209,"weight":26},{"mobId":1199,"weight":22}],"countWeights":[{"count":1,"weight":35},{"count":2,"weight":40},{"count":3,"weight":25}],"worldMapPos":{"xPct":51.05,"yPct":31.41},"worldMapRect":{"xPct":48.92,"yPct":28.57,"wPct":4.25,"hPct":5.69}},
  alde_dun02: {"id":"alde_dun02","name":"Clock Tower B2","subtitle":"Torre do Relógio — Subsolo 2 (High Orcs)","isTown":false,"isDungeon":true,"parentMapId":"aldebaran","bgUrl":"./src/assets/images/ro_bg_prt_sewb3_iso.jpg","minimapUrl":"./src/assets/maps/minimap_alde_dun02.png","explorationGoal":500,"adjacentMaps":[{"id":"alde_dun01","name":"Clock Tower B1","explorationCost":90},{"id":"alde_dun03","name":"Clock Tower B3","explorationCost":100}],"spawns":[{"mobId":1213,"weight":44},{"mobId":1189,"weight":26},{"mobId":1209,"weight":18},{"mobId":1191,"weight":12}],"countWeights":[{"count":1,"weight":35},{"count":2,"weight":40},{"count":3,"weight":25}],"worldMapPos":{"xPct":51.05,"yPct":31.41},"worldMapRect":{"xPct":48.92,"yPct":28.57,"wPct":4.25,"hPct":5.69}},
  alde_dun03: {"id":"alde_dun03","name":"Clock Tower B3","subtitle":"Torre do Relógio — Subsolo 3 (Penomena)","isTown":false,"isDungeon":true,"parentMapId":"aldebaran","bgUrl":"./src/assets/images/ro_bg_iz_dun04.jpg","minimapUrl":"./src/assets/maps/minimap_alde_dun03.png","explorationGoal":500,"adjacentMaps":[{"id":"alde_dun02","name":"Clock Tower B2","explorationCost":100},{"id":"alde_dun04","name":"Clock Tower B4","explorationCost":100}],"spawns":[{"mobId":1216,"weight":44},{"mobId":1209,"weight":24},{"mobId":1111,"weight":16},{"mobId":1191,"weight":16}],"countWeights":[{"count":1,"weight":35},{"count":2,"weight":40},{"count":3,"weight":25}],"worldMapPos":{"xPct":51.05,"yPct":31.41},"worldMapRect":{"xPct":48.92,"yPct":28.57,"wPct":4.25,"hPct":5.69}},
  alde_dun04: {"id":"alde_dun04","name":"Clock Tower B4","subtitle":"Torre do Relógio — Subsolo 4 (Bathory)","isTown":false,"isDungeon":true,"parentMapId":"aldebaran","bgUrl":"./src/assets/images/ro_bg_prt_sewb3_iso.jpg","minimapUrl":"./src/assets/maps/minimap_alde_dun04.png","explorationGoal":500,"adjacentMaps":[{"id":"alde_dun03","name":"Clock Tower B3","explorationCost":100}],"spawns":[{"mobId":1102,"weight":46},{"mobId":1130,"weight":22},{"mobId":1179,"weight":18},{"mobId":1191,"weight":14}],"countWeights":[{"count":1,"weight":35},{"count":2,"weight":40},{"count":3,"weight":25}],"worldMapPos":{"xPct":51.05,"yPct":31.41},"worldMapRect":{"xPct":48.92,"yPct":28.57,"wPct":4.25,"hPct":5.69}},
  xmas: {"id":"xmas","name":"Lutie","subtitle":"Vila Nevada do Natal Eterno","isTown":true,"bgUrl":"./src/assets/images/ro_bg_lutie.jpg","minimapUrl":"./src/assets/maps/minimap_xmas.png","explorationGoal":0,"adjacentMaps":[{"id":"aldebaran","name":"Al De Baran","explorationCost":0},{"id":"xmas_fild01","name":"Lutie Snow Field","explorationCost":90},{"id":"xmas_dun01","name":"Toy Factory F1","explorationCost":100}],"spawns":[],"countWeights":[{"count":1,"weight":100}],"worldMapPos":{"xPct":59.55,"yPct":2.85},"worldMapRect":{"xPct":57.42,"yPct":0,"wPct":4.25,"hPct":5.69}},
  xmas_fild01: {"id":"xmas_fild01","name":"Lutie Snow Field","subtitle":"Planície Gelada de Lutie","isTown":false,"bgUrl":"./src/assets/images/ro_bg_lutie.jpg","minimapUrl":"./src/assets/maps/minimap_xmas_fild01.png","explorationGoal":460,"adjacentMaps":[{"id":"xmas","name":"Lutie","explorationCost":0}],"spawns":[{"mobId":1242,"weight":26},{"mobId":1243,"weight":32},{"mobId":1265,"weight":24},{"mobId":1245,"weight":18}],"countWeights":[{"count":1,"weight":30},{"count":2,"weight":42},{"count":3,"weight":23},{"count":4,"weight":5}],"worldMapPos":{"xPct":59.55,"yPct":8.54},"worldMapRect":{"xPct":57.42,"yPct":5.69,"wPct":4.25,"hPct":5.69}},
  xmas_dun01: {"id":"xmas_dun01","name":"Toy Factory F1","subtitle":"Fábrica de Brinquedos — 1º Andar","isTown":false,"isDungeon":true,"parentMapId":"xmas","bgUrl":"./src/assets/images/ro_bg_lutie.jpg","minimapUrl":"./src/assets/maps/minimap_xmas_dun01.png","explorationGoal":460,"adjacentMaps":[{"id":"xmas","name":"Lutie","explorationCost":0},{"id":"xmas_dun02","name":"Toy Factory F2","explorationCost":110}],"spawns":[{"mobId":1265,"weight":30},{"mobId":1246,"weight":32},{"mobId":1245,"weight":26},{"mobId":1242,"weight":12}],"countWeights":[{"count":1,"weight":35},{"count":2,"weight":40},{"count":3,"weight":25}],"worldMapPos":{"xPct":59.55,"yPct":2.85},"worldMapRect":{"xPct":57.42,"yPct":0,"wPct":4.25,"hPct":5.69}},
  xmas_dun02: {"id":"xmas_dun02","name":"Toy Factory F2","subtitle":"Fábrica de Brinquedos — Cavaleiro da Tempestade","isTown":false,"isDungeon":true,"parentMapId":"xmas","bgUrl":"./src/assets/images/ro_bg_lutie.jpg","minimapUrl":"./src/assets/maps/minimap_xmas_dun02.png","explorationGoal":540,"adjacentMaps":[{"id":"xmas_dun01","name":"Toy Factory F1","explorationCost":100}],"spawns":[{"mobId":1245,"weight":32},{"mobId":1246,"weight":32},{"mobId":1265,"weight":22},{"mobId":1191,"weight":10},{"mobId":1251,"weight":4}],"countWeights":[{"count":1,"weight":35},{"count":2,"weight":40},{"count":3,"weight":25}],"worldMapPos":{"xPct":59.55,"yPct":2.85},"worldMapRect":{"xPct":57.42,"yPct":0,"wPct":4.25,"hPct":5.69}},
  comodo: {"id":"comodo","name":"Comodo","subtitle":"Cidade-Caverna Tropical da Dança","isTown":true,"bgUrl":"./src/assets/images/ro_bg_comodo.jpg","minimapUrl":"./src/assets/maps/minimap_comodo.png","explorationGoal":0,"adjacentMaps":[{"id":"um_fild02","name":"Hoomga Forest","explorationCost":110},{"id":"cmd_fild01","name":"Papuchicha Forest","explorationCost":90},{"id":"beach_dun","name":"Karu West Cave","explorationCost":100},{"id":"beach_dun2","name":"Ruande North Cave","explorationCost":110},{"id":"beach_dun3","name":"Mao East Cave","explorationCost":100}],"spawns":[],"countWeights":[{"count":1,"weight":100}],"worldMapPos":{"xPct":13.29,"yPct":85.66},"worldMapRect":{"xPct":11.17,"yPct":82.81,"wPct":4.25,"hPct":5.69}},
  cmd_fild01: {"id":"cmd_fild01","name":"Papuchicha Forest","subtitle":"Floresta de Papuchicha","isTown":false,"bgUrl":"./src/assets/images/ro_bg_pay_fild.jpg","minimapUrl":"./src/assets/maps/minimap_cmd_fild01.png","explorationGoal":460,"adjacentMaps":[{"id":"comodo","name":"Comodo","explorationCost":0},{"id":"cmd_fild02","name":"Kokomo Beach","explorationCost":100},{"id":"cmd_fild03","name":"Zenhai Marsh","explorationCost":100}],"spawns":[{"mobId":1271,"weight":32},{"mobId":1118,"weight":24},{"mobId":1030,"weight":22},{"mobId":1119,"weight":22}],"countWeights":[{"count":1,"weight":30},{"count":2,"weight":42},{"count":3,"weight":23},{"count":4,"weight":5}],"worldMapPos":{"xPct":17.55,"yPct":85.66},"worldMapRect":{"xPct":15.42,"yPct":82.81,"wPct":4.25,"hPct":5.69}},
  cmd_fild02: {"id":"cmd_fild02","name":"Kokomo Beach","subtitle":"Praia de Kokomo","isTown":false,"bgUrl":"./src/assets/images/ro_bg_comodo.jpg","minimapUrl":"./src/assets/maps/minimap_cmd_fild02.png","explorationGoal":500,"adjacentMaps":[{"id":"cmd_fild01","name":"Papuchicha Forest","explorationCost":90},{"id":"cmd_fild04","name":"Kokomo Beach East","explorationCost":100}],"spawns":[{"mobId":1317,"weight":36},{"mobId":1271,"weight":28},{"mobId":1066,"weight":18},{"mobId":1068,"weight":18}],"countWeights":[{"count":1,"weight":30},{"count":2,"weight":42},{"count":3,"weight":23},{"count":4,"weight":5}],"worldMapPos":{"xPct":17.55,"yPct":91.34},"worldMapRect":{"xPct":15.42,"yPct":88.5,"wPct":4.25,"hPct":5.69}},
  cmd_fild03: {"id":"cmd_fild03","name":"Zenhai Marsh","subtitle":"Pântano de Zenhai","isTown":false,"bgUrl":"./src/assets/images/ro_bg_gef_lake.jpg","minimapUrl":"./src/assets/maps/minimap_cmd_fild03.png","explorationGoal":500,"adjacentMaps":[{"id":"cmd_fild01","name":"Papuchicha Forest","explorationCost":90},{"id":"cmd_fild04","name":"Kokomo Beach East","explorationCost":100}],"spawns":[{"mobId":1271,"weight":32},{"mobId":1206,"weight":28},{"mobId":1037,"weight":22},{"mobId":1118,"weight":18}],"countWeights":[{"count":1,"weight":30},{"count":2,"weight":42},{"count":3,"weight":23},{"count":4,"weight":5}],"worldMapPos":{"xPct":21.8,"yPct":85.66},"worldMapRect":{"xPct":19.67,"yPct":82.81,"wPct":4.25,"hPct":5.69}},
  cmd_fild04: {"id":"cmd_fild04","name":"Kokomo Beach East","subtitle":"Praia de Kokomo — Leste","isTown":false,"bgUrl":"./src/assets/images/ro_bg_comodo.jpg","minimapUrl":"./src/assets/maps/minimap_cmd_fild04.png","explorationGoal":500,"adjacentMaps":[{"id":"cmd_fild02","name":"Kokomo Beach","explorationCost":100},{"id":"cmd_fild03","name":"Zenhai Marsh","explorationCost":100},{"id":"cmd_fild05","name":"Border of Papuchicha","explorationCost":90},{"id":"cmd_fild07","name":"Pharos Beacon Island","explorationCost":100}],"spawns":[{"mobId":1317,"weight":34},{"mobId":1271,"weight":28},{"mobId":1069,"weight":20},{"mobId":1044,"weight":18}],"countWeights":[{"count":1,"weight":30},{"count":2,"weight":42},{"count":3,"weight":23},{"count":4,"weight":5}],"worldMapPos":{"xPct":21.8,"yPct":91.34},"worldMapRect":{"xPct":19.67,"yPct":88.5,"wPct":4.25,"hPct":5.69}},
  cmd_fild05: {"id":"cmd_fild05","name":"Border of Papuchicha","subtitle":"Fronteira de Papuchicha","isTown":false,"bgUrl":"./src/assets/images/ro_bg_pay_fild.jpg","minimapUrl":"./src/assets/maps/minimap_cmd_fild05.png","explorationGoal":460,"adjacentMaps":[{"id":"cmd_fild04","name":"Kokomo Beach East","explorationCost":100},{"id":"cmd_fild06","name":"Fortress Saint Darmain West","explorationCost":90},{"id":"cmd_fild09","name":"Fortress Saint Darmain South","explorationCost":90}],"spawns":[{"mobId":1271,"weight":28},{"mobId":1118,"weight":24},{"mobId":1037,"weight":24},{"mobId":1030,"weight":24}],"countWeights":[{"count":1,"weight":30},{"count":2,"weight":42},{"count":3,"weight":23},{"count":4,"weight":5}],"worldMapPos":{"xPct":26.05,"yPct":91.34},"worldMapRect":{"xPct":23.92,"yPct":88.5,"wPct":4.25,"hPct":5.69}},
  cmd_fild06: {"id":"cmd_fild06","name":"Fortress Saint Darmain West","subtitle":"Fortaleza de Saint Darmain — Oeste","isTown":false,"bgUrl":"./src/assets/images/ro_bg_sograt_desert.jpg","minimapUrl":"./src/assets/maps/minimap_cmd_fild06.png","explorationGoal":460,"adjacentMaps":[{"id":"cmd_fild05","name":"Border of Papuchicha","explorationCost":90},{"id":"cmd_fild07","name":"Pharos Beacon Island","explorationCost":100},{"id":"cmd_fild08","name":"Fortress Saint Darmain East","explorationCost":90}],"spawns":[{"mobId":1040,"weight":26},{"mobId":1165,"weight":24},{"mobId":1037,"weight":26},{"mobId":1119,"weight":24}],"countWeights":[{"count":1,"weight":30},{"count":2,"weight":42},{"count":3,"weight":23},{"count":4,"weight":5}],"worldMapPos":{"xPct":26.05,"yPct":97.05},"worldMapRect":{"xPct":23.92,"yPct":94.2,"wPct":4.25,"hPct":5.69}},
  cmd_fild07: {"id":"cmd_fild07","name":"Pharos Beacon Island","subtitle":"Ilha do Farol de Pharos","isTown":false,"bgUrl":"./src/assets/images/ro_bg_izlu2dun.jpg","minimapUrl":"./src/assets/maps/minimap_cmd_fild07.png","explorationGoal":480,"adjacentMaps":[{"id":"cmd_fild04","name":"Kokomo Beach East","explorationCost":100},{"id":"cmd_fild06","name":"Fortress Saint Darmain West","explorationCost":90}],"spawns":[{"mobId":1066,"weight":26},{"mobId":1067,"weight":24},{"mobId":1070,"weight":22},{"mobId":1317,"weight":28}],"countWeights":[{"count":1,"weight":30},{"count":2,"weight":42},{"count":3,"weight":23},{"count":4,"weight":5}],"worldMapPos":{"xPct":21.8,"yPct":97.05},"worldMapRect":{"xPct":19.67,"yPct":94.2,"wPct":4.25,"hPct":5.69}},
  cmd_fild08: {"id":"cmd_fild08","name":"Fortress Saint Darmain East","subtitle":"Fortaleza de Saint Darmain — Leste","isTown":false,"bgUrl":"./src/assets/images/ro_bg_sograt_desert.jpg","minimapUrl":"./src/assets/maps/minimap_cmd_fild08.png","explorationGoal":460,"adjacentMaps":[{"id":"cmd_fild06","name":"Fortress Saint Darmain West","explorationCost":90},{"id":"cmd_fild09","name":"Fortress Saint Darmain South","explorationCost":90},{"id":"moc_fild18","name":"Sograt Desert 18","explorationCost":0}],"spawns":[{"mobId":1040,"weight":26},{"mobId":1127,"weight":26},{"mobId":1165,"weight":24},{"mobId":1001,"weight":24}],"countWeights":[{"count":1,"weight":30},{"count":2,"weight":42},{"count":3,"weight":23},{"count":4,"weight":5}],"worldMapPos":{"xPct":30.3,"yPct":97.05},"worldMapRect":{"xPct":28.17,"yPct":94.2,"wPct":4.25,"hPct":5.69}},
  cmd_fild09: {"id":"cmd_fild09","name":"Fortress Saint Darmain South","subtitle":"Fortaleza de Saint Darmain — Sul","isTown":false,"bgUrl":"./src/assets/images/ro_bg_sograt_desert.jpg","minimapUrl":"./src/assets/maps/minimap_cmd_fild09.png","explorationGoal":460,"adjacentMaps":[{"id":"cmd_fild05","name":"Border of Papuchicha","explorationCost":90},{"id":"cmd_fild08","name":"Fortress Saint Darmain East","explorationCost":90},{"id":"moc_fild12","name":"Sograt Desert 12","explorationCost":0}],"spawns":[{"mobId":1127,"weight":28},{"mobId":1165,"weight":24},{"mobId":1055,"weight":24},{"mobId":1040,"weight":24}],"countWeights":[{"count":1,"weight":30},{"count":2,"weight":42},{"count":3,"weight":23},{"count":4,"weight":5}],"worldMapPos":{"xPct":30.3,"yPct":91.34},"worldMapRect":{"xPct":28.17,"yPct":88.5,"wPct":4.25,"hPct":5.69}},
  beach_dun: {"id":"beach_dun","name":"Karu West Cave","subtitle":"Caverna Oeste de Comodo (Medusa)","isTown":false,"isDungeon":true,"parentMapId":"comodo","bgUrl":"./src/assets/images/ro_bg_orcsdun02.jpg","minimapUrl":"./src/assets/maps/minimap_beach_dun.png","explorationGoal":480,"adjacentMaps":[{"id":"comodo","name":"Comodo","explorationCost":0}],"spawns":[{"mobId":1148,"weight":44},{"mobId":1278,"weight":22},{"mobId":1037,"weight":20},{"mobId":1111,"weight":14}],"countWeights":[{"count":1,"weight":35},{"count":2,"weight":40},{"count":3,"weight":25}],"worldMapPos":{"xPct":13.29,"yPct":85.66},"worldMapRect":{"xPct":11.17,"yPct":82.81,"wPct":4.25,"hPct":5.69}},
  beach_dun2: {"id":"beach_dun2","name":"Ruande North Cave","subtitle":"Caverna Norte de Comodo (Stalactic Golem)","isTown":false,"isDungeon":true,"parentMapId":"comodo","bgUrl":"./src/assets/images/ro_bg_orcsdun02.jpg","minimapUrl":"./src/assets/maps/minimap_beach_dun2.png","explorationGoal":540,"adjacentMaps":[{"id":"comodo","name":"Comodo","explorationCost":0}],"spawns":[{"mobId":1278,"weight":42},{"mobId":1148,"weight":26},{"mobId":1037,"weight":18},{"mobId":1206,"weight":14}],"countWeights":[{"count":1,"weight":35},{"count":2,"weight":40},{"count":3,"weight":25}],"worldMapPos":{"xPct":13.29,"yPct":85.66},"worldMapRect":{"xPct":11.17,"yPct":82.81,"wPct":4.25,"hPct":5.69}},
  beach_dun3: {"id":"beach_dun3","name":"Mao East Cave","subtitle":"Caverna Leste de Comodo (Thara/Hydra)","isTown":false,"isDungeon":true,"parentMapId":"comodo","bgUrl":"./src/assets/images/ro_bg_iz_dun04.jpg","minimapUrl":"./src/assets/maps/minimap_beach_dun3.png","explorationGoal":500,"adjacentMaps":[{"id":"comodo","name":"Comodo","explorationCost":0}],"spawns":[{"mobId":1068,"weight":28},{"mobId":1044,"weight":24},{"mobId":1045,"weight":24},{"mobId":1206,"weight":24}],"countWeights":[{"count":1,"weight":35},{"count":2,"weight":40},{"count":3,"weight":25}],"worldMapPos":{"xPct":13.29,"yPct":85.66},"worldMapRect":{"xPct":11.17,"yPct":82.81,"wPct":4.25,"hPct":5.69}},
  umbala: {"id":"umbala","name":"Umbala","subtitle":"Vila Tribal da Floresta Utan","isTown":true,"bgUrl":"./src/assets/images/ro_bg_umbala.jpg","minimapUrl":"./src/assets/maps/minimap_umbala.png","explorationGoal":0,"adjacentMaps":[{"id":"um_fild01","name":"Luluka Forest","explorationCost":110},{"id":"um_dun01","name":"Carpenter's Shop in the Tree","explorationCost":110},{"id":"niflheim","name":"Niflheim","explorationCost":0}],"spawns":[],"countWeights":[{"count":1,"weight":100}],"worldMapPos":{"xPct":13.29,"yPct":68.58},"worldMapRect":{"xPct":11.17,"yPct":65.74,"wPct":4.25,"hPct":5.69}},
  um_fild01: {"id":"um_fild01","name":"Luluka Forest","subtitle":"Floresta de Luluka","isTown":false,"bgUrl":"./src/assets/images/ro_bg_umbala.jpg","minimapUrl":"./src/assets/maps/minimap_um_fild01.png","explorationGoal":520,"adjacentMaps":[{"id":"umbala","name":"Umbala","explorationCost":0},{"id":"um_fild02","name":"Hoomga Forest","explorationCost":110}],"spawns":[{"mobId":1497,"weight":32},{"mobId":1498,"weight":28},{"mobId":1493,"weight":24},{"mobId":1215,"weight":16}],"countWeights":[{"count":1,"weight":30},{"count":2,"weight":42},{"count":3,"weight":23},{"count":4,"weight":5}],"worldMapPos":{"xPct":13.29,"yPct":74.28},"worldMapRect":{"xPct":11.17,"yPct":71.43,"wPct":4.25,"hPct":5.69}},
  um_fild02: {"id":"um_fild02","name":"Hoomga Forest","subtitle":"Floresta de Hoomga","isTown":false,"bgUrl":"./src/assets/images/ro_bg_umbala.jpg","minimapUrl":"./src/assets/maps/minimap_um_fild02.png","explorationGoal":520,"adjacentMaps":[{"id":"um_fild01","name":"Luluka Forest","explorationCost":110},{"id":"um_fild03","name":"Kalala Swamp","explorationCost":120},{"id":"um_fild04","name":"Hoomga Jungle","explorationCost":110},{"id":"comodo","name":"Comodo","explorationCost":0}],"spawns":[{"mobId":1497,"weight":30},{"mobId":1498,"weight":28},{"mobId":1493,"weight":26},{"mobId":1037,"weight":16}],"countWeights":[{"count":1,"weight":30},{"count":2,"weight":42},{"count":3,"weight":23},{"count":4,"weight":5}],"worldMapPos":{"xPct":13.29,"yPct":79.97},"worldMapRect":{"xPct":11.17,"yPct":77.12,"wPct":4.25,"hPct":5.69}},
  um_fild03: {"id":"um_fild03","name":"Kalala Swamp","subtitle":"Pântano de Kalala","isTown":false,"bgUrl":"./src/assets/images/ro_bg_gef_lake.jpg","minimapUrl":"./src/assets/maps/minimap_um_fild03.png","explorationGoal":560,"adjacentMaps":[{"id":"um_fild02","name":"Hoomga Forest","explorationCost":110}],"spawns":[{"mobId":1493,"weight":30},{"mobId":1271,"weight":26},{"mobId":1206,"weight":24},{"mobId":1498,"weight":20}],"countWeights":[{"count":1,"weight":30},{"count":2,"weight":42},{"count":3,"weight":23},{"count":4,"weight":5}],"worldMapPos":{"xPct":17.55,"yPct":79.97},"worldMapRect":{"xPct":15.42,"yPct":77.12,"wPct":4.25,"hPct":5.69}},
  um_fild04: {"id":"um_fild04","name":"Hoomga Jungle","subtitle":"Selva de Hoomga","isTown":false,"bgUrl":"./src/assets/images/ro_bg_umbala.jpg","minimapUrl":"./src/assets/maps/minimap_um_fild04.png","explorationGoal":520,"adjacentMaps":[{"id":"um_fild02","name":"Hoomga Forest","explorationCost":110}],"spawns":[{"mobId":1497,"weight":34},{"mobId":1498,"weight":30},{"mobId":1493,"weight":22},{"mobId":1214,"weight":14}],"countWeights":[{"count":1,"weight":30},{"count":2,"weight":42},{"count":3,"weight":23},{"count":4,"weight":5}],"worldMapPos":{"xPct":9.04,"yPct":79.97},"worldMapRect":{"xPct":6.92,"yPct":77.12,"wPct":4.25,"hPct":5.69}},
  um_dun01: {"id":"um_dun01","name":"Carpenter's Shop in the Tree","subtitle":"Interior da Árvore de Umbala F1","isTown":false,"isDungeon":true,"parentMapId":"umbala","bgUrl":"./src/assets/images/ro_bg_gef_woods.jpg","minimapUrl":"./src/assets/maps/minimap_um_dun01.png","explorationGoal":540,"adjacentMaps":[{"id":"umbala","name":"Umbala","explorationCost":0},{"id":"um_dun02","name":"Passage to a Foreign World","explorationCost":120}],"spawns":[{"mobId":1497,"weight":30},{"mobId":1498,"weight":28},{"mobId":1493,"weight":26},{"mobId":1199,"weight":16}],"countWeights":[{"count":1,"weight":35},{"count":2,"weight":40},{"count":3,"weight":25}],"worldMapPos":{"xPct":13.29,"yPct":68.58},"worldMapRect":{"xPct":11.17,"yPct":65.74,"wPct":4.25,"hPct":5.69}},
  um_dun02: {"id":"um_dun02","name":"Passage to a Foreign World","subtitle":"Passagem de Yggdrasil para Niflheim","isTown":false,"isDungeon":true,"parentMapId":"umbala","bgUrl":"./src/assets/images/ro_bg_nameless.jpg","minimapUrl":"./src/assets/maps/minimap_um_dun02.png","explorationGoal":600,"adjacentMaps":[{"id":"um_dun01","name":"Carpenter's Shop in the Tree","explorationCost":110},{"id":"nif_fild01","name":"Skellington","explorationCost":130}],"spawns":[{"mobId":1508,"weight":28},{"mobId":1506,"weight":26},{"mobId":1493,"weight":24},{"mobId":1503,"weight":22}],"countWeights":[{"count":1,"weight":35},{"count":2,"weight":40},{"count":3,"weight":25}],"worldMapPos":{"xPct":13.29,"yPct":68.58},"worldMapRect":{"xPct":11.17,"yPct":65.74,"wPct":4.25,"hPct":5.69}},
  niflheim: {"id":"niflheim","name":"Niflheim","subtitle":"A Cidade Sombria dos Mortos","isTown":true,"bgUrl":"./src/assets/images/ro_bg_nameless.jpg","minimapUrl":"./src/assets/maps/minimap_niflheim.png","explorationGoal":0,"adjacentMaps":[{"id":"umbala","name":"Umbala","explorationCost":0},{"id":"nif_fild01","name":"Skellington","explorationCost":130}],"spawns":[],"countWeights":[{"count":1,"weight":100}],"worldMapPos":{"xPct":12.63,"yPct":57.3},"worldMapRect":{"xPct":10.5,"yPct":54.46,"wPct":4.25,"hPct":5.69}},
  nif_fild01: {"id":"nif_fild01","name":"Skellington","subtitle":"Vila Solitária de Skellington","isTown":false,"bgUrl":"./src/assets/images/ro_bg_nameless.jpg","minimapUrl":"./src/assets/maps/minimap_nif_fild01.png","explorationGoal":620,"adjacentMaps":[{"id":"niflheim","name":"Niflheim","explorationCost":0},{"id":"nif_fild02","name":"Valley of Gyoll","explorationCost":140},{"id":"um_dun02","name":"Passage to a Foreign World","explorationCost":120}],"spawns":[{"mobId":1503,"weight":28},{"mobId":1504,"weight":26},{"mobId":1506,"weight":24},{"mobId":1508,"weight":22}],"countWeights":[{"count":1,"weight":30},{"count":2,"weight":42},{"count":3,"weight":23},{"count":4,"weight":5}],"worldMapPos":{"xPct":16.88,"yPct":57.3},"worldMapRect":{"xPct":14.75,"yPct":54.46,"wPct":4.25,"hPct":5.69}},
  nif_fild02: {"id":"nif_fild02","name":"Valley of Gyoll","subtitle":"Vale de Gyoll — Domínio do Senhor dos Mortos","isTown":false,"bgUrl":"./src/assets/images/ro_bg_nameless.jpg","minimapUrl":"./src/assets/maps/minimap_nif_fild02.png","explorationGoal":700,"adjacentMaps":[{"id":"nif_fild01","name":"Skellington","explorationCost":130}],"spawns":[{"mobId":1505,"weight":32},{"mobId":1504,"weight":28},{"mobId":1503,"weight":20},{"mobId":1506,"weight":16},{"mobId":1373,"weight":4}],"countWeights":[{"count":1,"weight":30},{"count":2,"weight":42},{"count":3,"weight":23},{"count":4,"weight":5}],"worldMapPos":{"xPct":21.13,"yPct":57.3},"worldMapRect":{"xPct":19,"yPct":54.46,"wPct":4.25,"hPct":5.69}},
  yuno: {"id":"yuno","name":"Juno (Yuno)","subtitle":"Capital Flutuante da República de Schwaltzvalt","isTown":true,"bgUrl":"./src/assets/images/ro_bg_yuno.jpg","minimapUrl":"./src/assets/maps/minimap_yuno.png","explorationGoal":0,"adjacentMaps":[{"id":"yuno_fild05","name":"El Mes Plateau North","explorationCost":120},{"id":"yuno_fild03","name":"El Mes Plateau","explorationCost":120},{"id":"yuno_fild07","name":"El Mes Gorge","explorationCost":120},{"id":"einbroch","name":"Einbroch","explorationCost":0},{"id":"lighthalzen","name":"Lighthalzen","explorationCost":0},{"id":"hugel","name":"Hugel","explorationCost":0},{"id":"rachel","name":"Rachel","explorationCost":0},{"id":"izlude","name":"Izlude Town","explorationCost":0}],"spawns":[],"countWeights":[{"count":1,"weight":100}],"worldMapPos":{"xPct":38.3,"yPct":8.54},"worldMapRect":{"xPct":36.17,"yPct":5.69,"wPct":4.25,"hPct":5.69}},
  yuno_fild01: {"id":"yuno_fild01","name":"Border Checkpoint","subtitle":"Posto de Fronteira de Al De Baran","isTown":false,"bgUrl":"./src/assets/images/ro_bg_mt_mjolnir.jpg","minimapUrl":"./src/assets/maps/minimap_yuno_fild01.png","explorationGoal":560,"adjacentMaps":[{"id":"aldebaran","name":"Al De Baran","explorationCost":0},{"id":"yuno_fild12","name":"Border Checkpoint West","explorationCost":120},{"id":"yuno_fild11","name":"Yuno Field 11","explorationCost":120}],"spawns":[{"mobId":1369,"weight":30},{"mobId":1372,"weight":28},{"mobId":1376,"weight":22},{"mobId":1156,"weight":20}],"countWeights":[{"count":1,"weight":30},{"count":2,"weight":42},{"count":3,"weight":23},{"count":4,"weight":5}],"worldMapPos":{"xPct":51.05,"yPct":25.61},"worldMapRect":{"xPct":48.92,"yPct":22.77,"wPct":4.25,"hPct":5.69}},
  yuno_fild02: {"id":"yuno_fild02","name":"Kiel Hyre's Cottage","subtitle":"Chalé de Kiel Hyre","isTown":false,"bgUrl":"./src/assets/images/ro_bg_mt_mjolnir.jpg","minimapUrl":"./src/assets/maps/minimap_yuno_fild02.png","explorationGoal":600,"adjacentMaps":[{"id":"yuno_fild06","name":"El Mes Plateau Central","explorationCost":120},{"id":"yuno_fild10","name":"Yuno Field 10","explorationCost":120},{"id":"hu_fild04","name":"Hugel Field 04","explorationCost":130},{"id":"hu_fild07","name":"Hugel Field 07","explorationCost":130}],"spawns":[{"mobId":1376,"weight":30},{"mobId":1369,"weight":28},{"mobId":1386,"weight":24},{"mobId":1372,"weight":18}],"countWeights":[{"count":1,"weight":30},{"count":2,"weight":42},{"count":3,"weight":23},{"count":4,"weight":5}],"worldMapPos":{"xPct":46.8,"yPct":14.23},"worldMapRect":{"xPct":44.67,"yPct":11.38,"wPct":4.25,"hPct":5.69}},
  yuno_fild03: {"id":"yuno_fild03","name":"El Mes Plateau","subtitle":"Planalto de El Mes — Entrada de Magma","isTown":false,"bgUrl":"./src/assets/images/ro_bg_mt_mjolnir.jpg","minimapUrl":"./src/assets/maps/minimap_yuno_fild03.png","explorationGoal":560,"adjacentMaps":[{"id":"yuno","name":"Juno (Yuno)","explorationCost":0},{"id":"yuno_fild06","name":"El Mes Plateau Central","explorationCost":120},{"id":"hu_fild01","name":"Thanatos Tower Entrance","explorationCost":130},{"id":"hu_fild07","name":"Hugel Field 07","explorationCost":130},{"id":"mag_dun01","name":"Nogg Road F1 (Magma)","explorationCost":130}],"spawns":[{"mobId":1376,"weight":32},{"mobId":1372,"weight":28},{"mobId":1369,"weight":22},{"mobId":1366,"weight":18}],"countWeights":[{"count":1,"weight":30},{"count":2,"weight":42},{"count":3,"weight":23},{"count":4,"weight":5}],"worldMapPos":{"xPct":42.55,"yPct":8.54},"worldMapRect":{"xPct":40.42,"yPct":5.69,"wPct":4.25,"hPct":5.69}},
  yuno_fild04: {"id":"yuno_fild04","name":"El Mes Plateau West","subtitle":"Planalto de El Mes — Oeste","isTown":false,"bgUrl":"./src/assets/images/ro_bg_mt_mjolnir.jpg","minimapUrl":"./src/assets/maps/minimap_yuno_fild04.png","explorationGoal":600,"adjacentMaps":[{"id":"yuno_fild05","name":"El Mes Plateau North","explorationCost":120},{"id":"yuno_fild07","name":"El Mes Gorge","explorationCost":120},{"id":"ein_fild06","name":"Einbroch Field 06","explorationCost":120}],"spawns":[{"mobId":1376,"weight":30},{"mobId":1369,"weight":28},{"mobId":1372,"weight":24},{"mobId":1386,"weight":18}],"countWeights":[{"count":1,"weight":30},{"count":2,"weight":42},{"count":3,"weight":23},{"count":4,"weight":5}],"worldMapPos":{"xPct":34.05,"yPct":14.23},"worldMapRect":{"xPct":31.92,"yPct":11.38,"wPct":4.25,"hPct":5.69}},
  yuno_fild05: {"id":"yuno_fild05","name":"El Mes Plateau North","subtitle":"Planalto de El Mes — Norte","isTown":false,"bgUrl":"./src/assets/images/ro_bg_mt_mjolnir.jpg","minimapUrl":"./src/assets/maps/minimap_yuno_fild05.png","explorationGoal":600,"adjacentMaps":[{"id":"yuno","name":"Juno (Yuno)","explorationCost":0},{"id":"yuno_fild04","name":"El Mes Plateau West","explorationCost":120}],"spawns":[{"mobId":1372,"weight":30},{"mobId":1369,"weight":28},{"mobId":1376,"weight":24},{"mobId":1386,"weight":18}],"countWeights":[{"count":1,"weight":30},{"count":2,"weight":42},{"count":3,"weight":23},{"count":4,"weight":5}],"worldMapPos":{"xPct":34.05,"yPct":8.54},"worldMapRect":{"xPct":31.92,"yPct":5.69,"wPct":4.25,"hPct":5.69}},
  yuno_fild06: {"id":"yuno_fild06","name":"El Mes Plateau Central","subtitle":"Planalto de El Mes — Central","isTown":false,"bgUrl":"./src/assets/images/ro_bg_mt_mjolnir.jpg","minimapUrl":"./src/assets/maps/minimap_yuno_fild06.png","explorationGoal":600,"adjacentMaps":[{"id":"yuno_fild03","name":"El Mes Plateau","explorationCost":120},{"id":"yuno_fild07","name":"El Mes Gorge","explorationCost":120},{"id":"yuno_fild02","name":"Kiel Hyre's Cottage","explorationCost":120},{"id":"yuno_fild09","name":"Schwaltzvalt Guards Camp","explorationCost":120}],"spawns":[{"mobId":1386,"weight":36},{"mobId":1372,"weight":26},{"mobId":1376,"weight":22},{"mobId":1369,"weight":16}],"countWeights":[{"count":1,"weight":30},{"count":2,"weight":42},{"count":3,"weight":23},{"count":4,"weight":5}],"worldMapPos":{"xPct":42.55,"yPct":14.23},"worldMapRect":{"xPct":40.42,"yPct":11.38,"wPct":4.25,"hPct":5.69}},
  yuno_fild07: {"id":"yuno_fild07","name":"El Mes Gorge","subtitle":"Desfiladeiro de El Mes — Ruínas de Juperos","isTown":false,"bgUrl":"./src/assets/images/ro_bg_mt_mjolnir.jpg","minimapUrl":"./src/assets/maps/minimap_yuno_fild07.png","explorationGoal":600,"adjacentMaps":[{"id":"yuno","name":"Juno (Yuno)","explorationCost":0},{"id":"yuno_fild04","name":"El Mes Plateau West","explorationCost":120},{"id":"yuno_fild06","name":"El Mes Plateau Central","explorationCost":120},{"id":"yuno_fild08","name":"Kiel Hyre's Academy","explorationCost":120},{"id":"juperos_01","name":"Juperos Ruins F1","explorationCost":120}],"spawns":[{"mobId":1376,"weight":30},{"mobId":1372,"weight":28},{"mobId":1386,"weight":24},{"mobId":1369,"weight":18}],"countWeights":[{"count":1,"weight":30},{"count":2,"weight":42},{"count":3,"weight":23},{"count":4,"weight":5}],"worldMapPos":{"xPct":38.3,"yPct":14.23},"worldMapRect":{"xPct":36.17,"yPct":11.38,"wPct":4.25,"hPct":5.69}},
  yuno_fild08: {"id":"yuno_fild08","name":"Kiel Hyre's Academy","subtitle":"Academia de Kiel Hyre","isTown":false,"bgUrl":"./src/assets/images/ro_bg_mt_mjolnir.jpg","minimapUrl":"./src/assets/maps/minimap_yuno_fild08.png","explorationGoal":600,"adjacentMaps":[{"id":"yuno_fild07","name":"El Mes Gorge","explorationCost":120},{"id":"yuno_fild09","name":"Schwaltzvalt Guards Camp","explorationCost":120},{"id":"ein_fild06","name":"Einbroch Field 06","explorationCost":120},{"id":"ein_fild09","name":"Einbroch Field 09","explorationCost":110},{"id":"kh_dun01","name":"Robot Factory F1","explorationCost":120}],"spawns":[{"mobId":1369,"weight":32},{"mobId":1372,"weight":28},{"mobId":1376,"weight":22},{"mobId":1386,"weight":18}],"countWeights":[{"count":1,"weight":30},{"count":2,"weight":42},{"count":3,"weight":23},{"count":4,"weight":5}],"worldMapPos":{"xPct":37.88,"yPct":19.92},"worldMapRect":{"xPct":35.75,"yPct":17.08,"wPct":4.25,"hPct":5.69}},
  yuno_fild09: {"id":"yuno_fild09","name":"Schwaltzvalt Guards Camp","subtitle":"Acampamento da Guarda de Schwaltzvalt","isTown":false,"bgUrl":"./src/assets/images/ro_bg_mt_mjolnir.jpg","minimapUrl":"./src/assets/maps/minimap_yuno_fild09.png","explorationGoal":600,"adjacentMaps":[{"id":"yuno_fild06","name":"El Mes Plateau Central","explorationCost":120},{"id":"yuno_fild08","name":"Kiel Hyre's Academy","explorationCost":120},{"id":"yuno_fild10","name":"Yuno Field 10","explorationCost":120},{"id":"ein_fild10","name":"Einbroch Field 10","explorationCost":120}],"spawns":[{"mobId":1369,"weight":30},{"mobId":1386,"weight":28},{"mobId":1372,"weight":22},{"mobId":1376,"weight":20}],"countWeights":[{"count":1,"weight":30},{"count":2,"weight":42},{"count":3,"weight":23},{"count":4,"weight":5}],"worldMapPos":{"xPct":42.13,"yPct":19.92},"worldMapRect":{"xPct":40,"yPct":17.08,"wPct":4.25,"hPct":5.69}},
  yuno_fild10: {"id":"yuno_fild10","name":"Yuno Field 10","subtitle":"Fronteira Leste de Yuno","isTown":false,"bgUrl":"./src/assets/images/ro_bg_mt_mjolnir.jpg","minimapUrl":"./src/assets/maps/minimap_yuno_fild10.png","explorationGoal":600,"adjacentMaps":[{"id":"yuno_fild02","name":"Kiel Hyre's Cottage","explorationCost":120},{"id":"yuno_fild09","name":"Schwaltzvalt Guards Camp","explorationCost":120},{"id":"yuno_fild11","name":"Yuno Field 11","explorationCost":120},{"id":"yuno_fild12","name":"Border Checkpoint West","explorationCost":120}],"spawns":[{"mobId":1376,"weight":30},{"mobId":1386,"weight":28},{"mobId":1372,"weight":22},{"mobId":1369,"weight":20}],"countWeights":[{"count":1,"weight":30},{"count":2,"weight":42},{"count":3,"weight":23},{"count":4,"weight":5}],"worldMapPos":{"xPct":46.38,"yPct":19.92},"worldMapRect":{"xPct":44.25,"yPct":17.08,"wPct":4.25,"hPct":5.69}},
  yuno_fild11: {"id":"yuno_fild11","name":"Yuno Field 11","subtitle":"Encosta de El Mes — Sudeste","isTown":false,"bgUrl":"./src/assets/images/ro_bg_mt_mjolnir.jpg","minimapUrl":"./src/assets/maps/minimap_yuno_fild11.png","explorationGoal":600,"adjacentMaps":[{"id":"yuno_fild10","name":"Yuno Field 10","explorationCost":120},{"id":"yuno_fild01","name":"Border Checkpoint","explorationCost":120},{"id":"hu_fild04","name":"Hugel Field 04","explorationCost":130}],"spawns":[{"mobId":1372,"weight":34},{"mobId":1376,"weight":26},{"mobId":1369,"weight":22},{"mobId":1386,"weight":18}],"countWeights":[{"count":1,"weight":30},{"count":2,"weight":42},{"count":3,"weight":23},{"count":4,"weight":5}],"worldMapPos":{"xPct":50.63,"yPct":19.92},"worldMapRect":{"xPct":48.5,"yPct":17.08,"wPct":4.25,"hPct":5.69}},
  yuno_fild12: {"id":"yuno_fild12","name":"Border Checkpoint West","subtitle":"Estrada de Fronteira de Schwaltzvalt","isTown":false,"bgUrl":"./src/assets/images/ro_bg_mt_mjolnir.jpg","minimapUrl":"./src/assets/maps/minimap_yuno_fild12.png","explorationGoal":580,"adjacentMaps":[{"id":"yuno_fild01","name":"Border Checkpoint","explorationCost":120},{"id":"yuno_fild10","name":"Yuno Field 10","explorationCost":120},{"id":"ein_fild10","name":"Einbroch Field 10","explorationCost":120}],"spawns":[{"mobId":1369,"weight":30},{"mobId":1372,"weight":26},{"mobId":1386,"weight":24},{"mobId":1619,"weight":20}],"countWeights":[{"count":1,"weight":30},{"count":2,"weight":42},{"count":3,"weight":23},{"count":4,"weight":5}],"worldMapPos":{"xPct":46.38,"yPct":25.61},"worldMapRect":{"xPct":44.25,"yPct":22.77,"wPct":4.25,"hPct":5.69}},
  mag_dun01: {"id":"mag_dun01","name":"Nogg Road F1 (Magma)","subtitle":"Calabouço de Magma — 1º Andar","isTown":false,"isDungeon":true,"parentMapId":"yuno_fild03","bgUrl":"./src/assets/images/ro_bg_orcsdun02.jpg","minimapUrl":"./src/assets/maps/minimap_mag_dun01.png","explorationGoal":620,"adjacentMaps":[{"id":"yuno_fild03","name":"El Mes Plateau","explorationCost":0},{"id":"mag_dun02","name":"Nogg Road F2 (Magma)","explorationCost":130}],"spawns":[{"mobId":1366,"weight":28},{"mobId":1383,"weight":28},{"mobId":1367,"weight":26},{"mobId":1379,"weight":18}],"countWeights":[{"count":1,"weight":35},{"count":2,"weight":40},{"count":3,"weight":25}],"worldMapPos":{"xPct":42.55,"yPct":8.54},"worldMapRect":{"xPct":40.42,"yPct":5.69,"wPct":4.25,"hPct":5.69}},
  mag_dun02: {"id":"mag_dun02","name":"Nogg Road F2 (Magma)","subtitle":"Calabouço de Magma — 2º Andar","isTown":false,"isDungeon":true,"parentMapId":"yuno_fild03","bgUrl":"./src/assets/images/ro_bg_orcsdun02.jpg","minimapUrl":"./src/assets/maps/minimap_mag_dun02.png","explorationGoal":620,"adjacentMaps":[{"id":"mag_dun01","name":"Nogg Road F1 (Magma)","explorationCost":130}],"spawns":[{"mobId":1379,"weight":34},{"mobId":1367,"weight":26},{"mobId":1383,"weight":22},{"mobId":1366,"weight":18}],"countWeights":[{"count":1,"weight":35},{"count":2,"weight":40},{"count":3,"weight":25}],"worldMapPos":{"xPct":42.55,"yPct":8.54},"worldMapRect":{"xPct":40.42,"yPct":5.69,"wPct":4.25,"hPct":5.69}},
  juperos_01: {"id":"juperos_01","name":"Juperos Ruins F1","subtitle":"Ruínas Antigas de Juperos — Exterior","isTown":false,"isDungeon":true,"parentMapId":"yuno_fild07","bgUrl":"./src/assets/images/ro_bg_prt_sewb3_iso.jpg","minimapUrl":"./src/assets/maps/minimap_juperos_01.png","explorationGoal":580,"adjacentMaps":[{"id":"yuno_fild07","name":"El Mes Gorge","explorationCost":0},{"id":"juperos_02","name":"Juperos Ruins Core","explorationCost":140}],"spawns":[{"mobId":1613,"weight":26},{"mobId":1614,"weight":28},{"mobId":1622,"weight":24},{"mobId":1682,"weight":22}],"countWeights":[{"count":1,"weight":35},{"count":2,"weight":40},{"count":3,"weight":25}],"worldMapPos":{"xPct":38.3,"yPct":14.23},"worldMapRect":{"xPct":36.17,"yPct":11.38,"wPct":4.25,"hPct":5.69}},
  juperos_02: {"id":"juperos_02","name":"Juperos Ruins Core","subtitle":"Núcleo de Juperos","isTown":false,"isDungeon":true,"parentMapId":"yuno_fild07","bgUrl":"./src/assets/images/ro_bg_prt_sewb3_iso.jpg","minimapUrl":"./src/assets/maps/minimap_juperos_02.png","explorationGoal":680,"adjacentMaps":[{"id":"juperos_01","name":"Juperos Ruins F1","explorationCost":120}],"spawns":[{"mobId":1614,"weight":32},{"mobId":1682,"weight":28},{"mobId":1616,"weight":22},{"mobId":1634,"weight":18}],"countWeights":[{"count":1,"weight":35},{"count":2,"weight":40},{"count":3,"weight":25}],"worldMapPos":{"xPct":38.3,"yPct":14.23},"worldMapRect":{"xPct":36.17,"yPct":11.38,"wPct":4.25,"hPct":5.69}},
  kh_dun01: {"id":"kh_dun01","name":"Robot Factory F1","subtitle":"Fábrica de Bonecos de Kiel Hyre — 1º Andar","isTown":false,"isDungeon":true,"parentMapId":"yuno_fild08","bgUrl":"./src/assets/images/ro_bg_prt_sewb3_iso.jpg","minimapUrl":"./src/assets/maps/minimap_kh_dun01.png","explorationGoal":580,"adjacentMaps":[{"id":"yuno_fild08","name":"Kiel Hyre's Academy","explorationCost":0},{"id":"kh_dun02","name":"Robot Factory F2","explorationCost":140}],"spawns":[{"mobId":1622,"weight":32},{"mobId":1613,"weight":26},{"mobId":1682,"weight":24},{"mobId":1191,"weight":18}],"countWeights":[{"count":1,"weight":35},{"count":2,"weight":40},{"count":3,"weight":25}],"worldMapPos":{"xPct":37.88,"yPct":19.92},"worldMapRect":{"xPct":35.75,"yPct":17.08,"wPct":4.25,"hPct":5.69}},
  kh_dun02: {"id":"kh_dun02","name":"Robot Factory F2","subtitle":"Fábrica de Bonecos de Kiel Hyre — 2º Andar","isTown":false,"isDungeon":true,"parentMapId":"yuno_fild08","bgUrl":"./src/assets/images/ro_bg_prt_sewb3_iso.jpg","minimapUrl":"./src/assets/maps/minimap_kh_dun02.png","explorationGoal":680,"adjacentMaps":[{"id":"kh_dun01","name":"Robot Factory F1","explorationCost":120}],"spawns":[{"mobId":1622,"weight":28},{"mobId":1682,"weight":28},{"mobId":1614,"weight":24},{"mobId":1639,"weight":20}],"countWeights":[{"count":1,"weight":35},{"count":2,"weight":40},{"count":3,"weight":25}],"worldMapPos":{"xPct":37.88,"yPct":19.92},"worldMapRect":{"xPct":35.75,"yPct":17.08,"wPct":4.25,"hPct":5.69}},
  einbroch: {"id":"einbroch","name":"Einbroch","subtitle":"A Cidade do Aço & Poluição","isTown":true,"bgUrl":"./src/assets/images/ro_bg_aldebaran.jpg","minimapUrl":"./src/assets/maps/minimap_einbroch.png","explorationGoal":0,"adjacentMaps":[{"id":"ein_fild05","name":"Einbroch Field 05","explorationCost":110},{"id":"ein_fild08","name":"Einbroch Field 08","explorationCost":110},{"id":"einbech","name":"Einbech","explorationCost":0},{"id":"yuno","name":"Juno (Yuno)","explorationCost":0},{"id":"lighthalzen","name":"Lighthalzen","explorationCost":0}],"spawns":[],"countWeights":[{"count":1,"weight":100}],"worldMapPos":{"xPct":29.38,"yPct":25.61},"worldMapRect":{"xPct":27.25,"yPct":22.77,"wPct":4.25,"hPct":5.69}},
  einbech: {"id":"einbech","name":"Einbech","subtitle":"Vila Mineradora de Schwaltzvalt","isTown":true,"bgUrl":"./src/assets/images/ro_bg_aldebaran.jpg","minimapUrl":"./src/assets/maps/minimap_einbech.png","explorationGoal":0,"adjacentMaps":[{"id":"einbroch","name":"Einbroch","explorationCost":0},{"id":"ein_fild06","name":"Einbroch Field 06","explorationCost":120},{"id":"ein_fild09","name":"Einbroch Field 09","explorationCost":110},{"id":"ein_dun01","name":"Einbech Mine F1","explorationCost":120}],"spawns":[],"countWeights":[{"count":1,"weight":100}],"worldMapPos":{"xPct":33.63,"yPct":25.61},"worldMapRect":{"xPct":31.5,"yPct":22.77,"wPct":4.25,"hPct":5.69}},
  ein_fild01: {"id":"ein_fild01","name":"Einbroch Field 01","subtitle":"Campos do Norte de Einbroch","isTown":false,"bgUrl":"./src/assets/images/ro_bg_mt_mjolnir.jpg","minimapUrl":"./src/assets/maps/minimap_ein_fild01.png","explorationGoal":540,"adjacentMaps":[{"id":"lhz_fild02","name":"Grim Reaper's Valley","explorationCost":120},{"id":"ein_fild02","name":"Einbroch Field 02","explorationCost":110}],"spawns":[{"mobId":1613,"weight":30},{"mobId":1619,"weight":28},{"mobId":1629,"weight":24},{"mobId":1622,"weight":18}],"countWeights":[{"count":1,"weight":30},{"count":2,"weight":42},{"count":3,"weight":23},{"count":4,"weight":5}],"worldMapPos":{"xPct":12.38,"yPct":19.92},"worldMapRect":{"xPct":10.25,"yPct":17.08,"wPct":4.25,"hPct":5.69}},
  ein_fild02: {"id":"ein_fild02","name":"Einbroch Field 02","subtitle":"Planície Industrial Oeste","isTown":false,"bgUrl":"./src/assets/images/ro_bg_mt_mjolnir.jpg","minimapUrl":"./src/assets/maps/minimap_ein_fild02.png","explorationGoal":540,"adjacentMaps":[{"id":"ein_fild01","name":"Einbroch Field 01","explorationCost":110},{"id":"ein_fild03","name":"Einbroch Field 03","explorationCost":110}],"spawns":[{"mobId":1613,"weight":28},{"mobId":1619,"weight":28},{"mobId":1622,"weight":24},{"mobId":1629,"weight":20}],"countWeights":[{"count":1,"weight":30},{"count":2,"weight":42},{"count":3,"weight":23},{"count":4,"weight":5}],"worldMapPos":{"xPct":16.63,"yPct":19.92},"worldMapRect":{"xPct":14.5,"yPct":17.08,"wPct":4.25,"hPct":5.69}},
  ein_fild03: {"id":"ein_fild03","name":"Einbroch Field 03","subtitle":"Estrada de Ferro de Einbroch","isTown":false,"bgUrl":"./src/assets/images/ro_bg_mt_mjolnir.jpg","minimapUrl":"./src/assets/maps/minimap_ein_fild03.png","explorationGoal":540,"adjacentMaps":[{"id":"ein_fild02","name":"Einbroch Field 02","explorationCost":110},{"id":"ein_fild04","name":"Einbroch Field 04","explorationCost":110},{"id":"ein_fild07","name":"Einbroch Field 07","explorationCost":110}],"spawns":[{"mobId":1619,"weight":30},{"mobId":1613,"weight":28},{"mobId":1622,"weight":24},{"mobId":1629,"weight":18}],"countWeights":[{"count":1,"weight":30},{"count":2,"weight":42},{"count":3,"weight":23},{"count":4,"weight":5}],"worldMapPos":{"xPct":20.88,"yPct":19.92},"worldMapRect":{"xPct":18.75,"yPct":17.08,"wPct":4.25,"hPct":5.69}},
  ein_fild04: {"id":"ein_fild04","name":"Einbroch Field 04","subtitle":"Planalto de Metaling","isTown":false,"bgUrl":"./src/assets/images/ro_bg_mt_mjolnir.jpg","minimapUrl":"./src/assets/maps/minimap_ein_fild04.png","explorationGoal":540,"adjacentMaps":[{"id":"ein_fild03","name":"Einbroch Field 03","explorationCost":110},{"id":"ein_fild05","name":"Einbroch Field 05","explorationCost":110}],"spawns":[{"mobId":1613,"weight":34},{"mobId":1619,"weight":26},{"mobId":1622,"weight":22},{"mobId":1629,"weight":18}],"countWeights":[{"count":1,"weight":30},{"count":2,"weight":42},{"count":3,"weight":23},{"count":4,"weight":5}],"worldMapPos":{"xPct":25.13,"yPct":19.92},"worldMapRect":{"xPct":23,"yPct":17.08,"wPct":4.25,"hPct":5.69}},
  ein_fild05: {"id":"ein_fild05","name":"Einbroch Field 05","subtitle":"Arredores Norte de Einbroch","isTown":false,"bgUrl":"./src/assets/images/ro_bg_mt_mjolnir.jpg","minimapUrl":"./src/assets/maps/minimap_ein_fild05.png","explorationGoal":560,"adjacentMaps":[{"id":"ein_fild04","name":"Einbroch Field 04","explorationCost":110},{"id":"ein_fild06","name":"Einbroch Field 06","explorationCost":120},{"id":"einbroch","name":"Einbroch","explorationCost":0}],"spawns":[{"mobId":1613,"weight":32},{"mobId":1619,"weight":28},{"mobId":1622,"weight":22},{"mobId":1616,"weight":18}],"countWeights":[{"count":1,"weight":30},{"count":2,"weight":42},{"count":3,"weight":23},{"count":4,"weight":5}],"worldMapPos":{"xPct":29.38,"yPct":19.92},"worldMapRect":{"xPct":27.25,"yPct":17.08,"wPct":4.25,"hPct":5.69}},
  ein_fild06: {"id":"ein_fild06","name":"Einbroch Field 06","subtitle":"Colinas entre Einbech e Yuno","isTown":false,"bgUrl":"./src/assets/images/ro_bg_mt_mjolnir.jpg","minimapUrl":"./src/assets/maps/minimap_ein_fild06.png","explorationGoal":580,"adjacentMaps":[{"id":"ein_fild05","name":"Einbroch Field 05","explorationCost":110},{"id":"einbech","name":"Einbech","explorationCost":0},{"id":"yuno_fild04","name":"El Mes Plateau West","explorationCost":120},{"id":"yuno_fild08","name":"Kiel Hyre's Academy","explorationCost":120}],"spawns":[{"mobId":1619,"weight":30},{"mobId":1622,"weight":28},{"mobId":1372,"weight":22},{"mobId":1616,"weight":20}],"countWeights":[{"count":1,"weight":30},{"count":2,"weight":42},{"count":3,"weight":23},{"count":4,"weight":5}],"worldMapPos":{"xPct":33.63,"yPct":19.92},"worldMapRect":{"xPct":31.5,"yPct":17.08,"wPct":4.25,"hPct":5.69}},
  ein_fild07: {"id":"ein_fild07","name":"Einbroch Field 07","subtitle":"Fronteria Sudoeste de Einbroch","isTown":false,"bgUrl":"./src/assets/images/ro_bg_mt_mjolnir.jpg","minimapUrl":"./src/assets/maps/minimap_ein_fild07.png","explorationGoal":540,"adjacentMaps":[{"id":"ein_fild03","name":"Einbroch Field 03","explorationCost":110},{"id":"ein_fild08","name":"Einbroch Field 08","explorationCost":110},{"id":"lhz_fild03","name":"Lighthalzen Field 03","explorationCost":110}],"spawns":[{"mobId":1613,"weight":30},{"mobId":1619,"weight":30},{"mobId":1622,"weight":22},{"mobId":1629,"weight":18}],"countWeights":[{"count":1,"weight":30},{"count":2,"weight":42},{"count":3,"weight":23},{"count":4,"weight":5}],"worldMapPos":{"xPct":20.88,"yPct":25.61},"worldMapRect":{"xPct":18.75,"yPct":22.77,"wPct":4.25,"hPct":5.69}},
  ein_fild08: {"id":"ein_fild08","name":"Einbroch Field 08","subtitle":"Campos Sul de Einbroch","isTown":false,"bgUrl":"./src/assets/images/ro_bg_mt_mjolnir.jpg","minimapUrl":"./src/assets/maps/minimap_ein_fild08.png","explorationGoal":560,"adjacentMaps":[{"id":"einbroch","name":"Einbroch","explorationCost":0},{"id":"ein_fild07","name":"Einbroch Field 07","explorationCost":110},{"id":"ein_fild09","name":"Einbroch Field 09","explorationCost":110}],"spawns":[{"mobId":1613,"weight":30},{"mobId":1619,"weight":30},{"mobId":1622,"weight":24},{"mobId":1614,"weight":16}],"countWeights":[{"count":1,"weight":30},{"count":2,"weight":42},{"count":3,"weight":23},{"count":4,"weight":5}],"worldMapPos":{"xPct":25.13,"yPct":31.3},"worldMapRect":{"xPct":23,"yPct":28.46,"wPct":4.25,"hPct":5.69}},
  ein_fild09: {"id":"ein_fild09","name":"Einbroch Field 09","subtitle":"Vale de Porcellio","isTown":false,"bgUrl":"./src/assets/images/ro_bg_mt_mjolnir.jpg","minimapUrl":"./src/assets/maps/minimap_ein_fild09.png","explorationGoal":560,"adjacentMaps":[{"id":"einbech","name":"Einbech","explorationCost":0},{"id":"ein_fild08","name":"Einbroch Field 08","explorationCost":110},{"id":"ein_fild10","name":"Einbroch Field 10","explorationCost":120},{"id":"yuno_fild08","name":"Kiel Hyre's Academy","explorationCost":120}],"spawns":[{"mobId":1619,"weight":38},{"mobId":1613,"weight":24},{"mobId":1622,"weight":22},{"mobId":1616,"weight":16}],"countWeights":[{"count":1,"weight":30},{"count":2,"weight":42},{"count":3,"weight":23},{"count":4,"weight":5}],"worldMapPos":{"xPct":33.63,"yPct":31.3},"worldMapRect":{"xPct":31.5,"yPct":28.46,"wPct":4.25,"hPct":5.69}},
  ein_fild10: {"id":"ein_fild10","name":"Einbroch Field 10","subtitle":"Desfiladeiro de Einbech","isTown":false,"bgUrl":"./src/assets/images/ro_bg_mt_mjolnir.jpg","minimapUrl":"./src/assets/maps/minimap_ein_fild10.png","explorationGoal":580,"adjacentMaps":[{"id":"ein_fild09","name":"Einbroch Field 09","explorationCost":110},{"id":"yuno_fild09","name":"Schwaltzvalt Guards Camp","explorationCost":120},{"id":"yuno_fild12","name":"Border Checkpoint West","explorationCost":120}],"spawns":[{"mobId":1619,"weight":30},{"mobId":1622,"weight":28},{"mobId":1614,"weight":22},{"mobId":1386,"weight":20}],"countWeights":[{"count":1,"weight":30},{"count":2,"weight":42},{"count":3,"weight":23},{"count":4,"weight":5}],"worldMapPos":{"xPct":42.13,"yPct":25.61},"worldMapRect":{"xPct":40,"yPct":22.77,"wPct":4.25,"hPct":5.69}},
  ein_dun01: {"id":"ein_dun01","name":"Einbech Mine F1","subtitle":"Mina de Einbech — 1º Andar","isTown":false,"isDungeon":true,"parentMapId":"einbech","bgUrl":"./src/assets/images/ro_bg_orcsdun01.jpg","minimapUrl":"./src/assets/maps/minimap_ein_dun01.png","explorationGoal":580,"adjacentMaps":[{"id":"einbech","name":"Einbech","explorationCost":0},{"id":"ein_dun02","name":"Einbech Mine F2","explorationCost":130}],"spawns":[{"mobId":1616,"weight":34},{"mobId":1614,"weight":30},{"mobId":1622,"weight":20},{"mobId":1613,"weight":16}],"countWeights":[{"count":1,"weight":35},{"count":2,"weight":40},{"count":3,"weight":25}],"worldMapPos":{"xPct":33.63,"yPct":25.61},"worldMapRect":{"xPct":31.5,"yPct":22.77,"wPct":4.25,"hPct":5.69}},
  ein_dun02: {"id":"ein_dun02","name":"Einbech Mine F2","subtitle":"Mina de Einbech — 2º Andar (Teddy Bear/Obsidian)","isTown":false,"isDungeon":true,"parentMapId":"einbech","bgUrl":"./src/assets/images/ro_bg_orcsdun02.jpg","minimapUrl":"./src/assets/maps/minimap_ein_dun02.png","explorationGoal":620,"adjacentMaps":[{"id":"ein_dun01","name":"Einbech Mine F1","explorationCost":120}],"spawns":[{"mobId":1614,"weight":34},{"mobId":1616,"weight":28},{"mobId":1622,"weight":24},{"mobId":1682,"weight":14}],"countWeights":[{"count":1,"weight":35},{"count":2,"weight":40},{"count":3,"weight":25}],"worldMapPos":{"xPct":33.63,"yPct":25.61},"worldMapRect":{"xPct":31.5,"yPct":22.77,"wPct":4.25,"hPct":5.69}},
  lighthalzen: {"id":"lighthalzen","name":"Lighthalzen","subtitle":"A Cidade-Estado da Corporação Rekenber","isTown":true,"bgUrl":"./src/assets/images/ro_bg_yuno.jpg","minimapUrl":"./src/assets/maps/minimap_lighthalzen.png","explorationGoal":0,"adjacentMaps":[{"id":"lhz_fild01","name":"Lighthalzen Field 01","explorationCost":110},{"id":"lhz_fild02","name":"Grim Reaper's Valley","explorationCost":120},{"id":"lhz_dun01","name":"Somatology Lab F1","explorationCost":130},{"id":"einbroch","name":"Einbroch","explorationCost":0},{"id":"yuno","name":"Juno (Yuno)","explorationCost":0}],"spawns":[],"countWeights":[{"count":1,"weight":100}],"worldMapPos":{"xPct":8.13,"yPct":31.3},"worldMapRect":{"xPct":6,"yPct":28.46,"wPct":4.25,"hPct":5.69}},
  lhz_fild01: {"id":"lhz_fild01","name":"Lighthalzen Field 01","subtitle":"Pradaria Dourada de Lighthalzen","isTown":false,"bgUrl":"./src/assets/images/ro_bg_prt_fild01.jpg","minimapUrl":"./src/assets/maps/minimap_lhz_fild01.png","explorationGoal":520,"adjacentMaps":[{"id":"lighthalzen","name":"Lighthalzen","explorationCost":0},{"id":"lhz_fild03","name":"Lighthalzen Field 03","explorationCost":110}],"spawns":[{"mobId":1613,"weight":30},{"mobId":1619,"weight":28},{"mobId":1629,"weight":24},{"mobId":1784,"weight":18}],"countWeights":[{"count":1,"weight":30},{"count":2,"weight":42},{"count":3,"weight":23},{"count":4,"weight":5}],"worldMapPos":{"xPct":12.38,"yPct":31.3},"worldMapRect":{"xPct":10.25,"yPct":28.46,"wPct":4.25,"hPct":5.69}},
  lhz_fild02: {"id":"lhz_fild02","name":"Grim Reaper's Valley","subtitle":"Vale do Ceifador","isTown":false,"bgUrl":"./src/assets/images/ro_bg_prt_fild01.jpg","minimapUrl":"./src/assets/maps/minimap_lhz_fild02.png","explorationGoal":600,"adjacentMaps":[{"id":"lighthalzen","name":"Lighthalzen","explorationCost":0},{"id":"lhz_fild03","name":"Lighthalzen Field 03","explorationCost":110},{"id":"ein_fild01","name":"Einbroch Field 01","explorationCost":110}],"spawns":[{"mobId":1629,"weight":30},{"mobId":1622,"weight":26},{"mobId":1682,"weight":24},{"mobId":1614,"weight":20}],"countWeights":[{"count":1,"weight":30},{"count":2,"weight":42},{"count":3,"weight":23},{"count":4,"weight":5}],"worldMapPos":{"xPct":8.13,"yPct":19.92},"worldMapRect":{"xPct":6,"yPct":17.08,"wPct":4.25,"hPct":5.69}},
  lhz_fild03: {"id":"lhz_fild03","name":"Lighthalzen Field 03","subtitle":"Campos Leste de Lighthalzen","isTown":false,"bgUrl":"./src/assets/images/ro_bg_prt_fild01.jpg","minimapUrl":"./src/assets/maps/minimap_lhz_fild03.png","explorationGoal":540,"adjacentMaps":[{"id":"lhz_fild01","name":"Lighthalzen Field 01","explorationCost":110},{"id":"lhz_fild02","name":"Grim Reaper's Valley","explorationCost":120},{"id":"ein_fild07","name":"Einbroch Field 07","explorationCost":110}],"spawns":[{"mobId":1619,"weight":28},{"mobId":1629,"weight":28},{"mobId":1613,"weight":24},{"mobId":1622,"weight":20}],"countWeights":[{"count":1,"weight":30},{"count":2,"weight":42},{"count":3,"weight":23},{"count":4,"weight":5}],"worldMapPos":{"xPct":12.38,"yPct":25.61},"worldMapRect":{"xPct":10.25,"yPct":22.77,"wPct":4.25,"hPct":5.69}},
  lhz_dun01: {"id":"lhz_dun01","name":"Somatology Lab F1","subtitle":"Laboratório de Somatologia (Biolabs 1F)","isTown":false,"isDungeon":true,"parentMapId":"lighthalzen","bgUrl":"./src/assets/images/ro_bg_prt_sewb3_iso.jpg","minimapUrl":"./src/assets/maps/minimap_lhz_dun01.png","explorationGoal":620,"adjacentMaps":[{"id":"lighthalzen","name":"Lighthalzen","explorationCost":0},{"id":"lhz_dun02","name":"Somatology Lab F2","explorationCost":140}],"spawns":[{"mobId":1682,"weight":42},{"mobId":1616,"weight":22},{"mobId":1614,"weight":20},{"mobId":1191,"weight":16}],"countWeights":[{"count":1,"weight":35},{"count":2,"weight":40},{"count":3,"weight":25}],"worldMapPos":{"xPct":8.13,"yPct":31.3},"worldMapRect":{"xPct":6,"yPct":28.46,"wPct":4.25,"hPct":5.69}},
  lhz_dun02: {"id":"lhz_dun02","name":"Somatology Lab F2","subtitle":"Laboratório de Somatologia (Biolabs 2F)","isTown":false,"isDungeon":true,"parentMapId":"lighthalzen","bgUrl":"./src/assets/images/ro_bg_prt_sewb3_iso.jpg","minimapUrl":"./src/assets/maps/minimap_lhz_dun02.png","explorationGoal":700,"adjacentMaps":[{"id":"lhz_dun01","name":"Somatology Lab F1","explorationCost":130},{"id":"lhz_dun03","name":"Somatology Lab F3","explorationCost":160}],"spawns":[{"mobId":1682,"weight":36},{"mobId":1771,"weight":24},{"mobId":1772,"weight":22},{"mobId":1773,"weight":18}],"countWeights":[{"count":1,"weight":35},{"count":2,"weight":40},{"count":3,"weight":25}],"worldMapPos":{"xPct":8.13,"yPct":31.3},"worldMapRect":{"xPct":6,"yPct":28.46,"wPct":4.25,"hPct":5.69}},
  lhz_dun03: {"id":"lhz_dun03","name":"Somatology Lab F3","subtitle":"Laboratório de Somatologia (Biolabs 3F — End-Game)","isTown":false,"isDungeon":true,"parentMapId":"lighthalzen","bgUrl":"./src/assets/images/ro_bg_prt_sewb3_iso.jpg","minimapUrl":"./src/assets/maps/minimap_lhz_dun03.png","explorationGoal":760,"adjacentMaps":[{"id":"lhz_dun02","name":"Somatology Lab F2","explorationCost":140}],"spawns":[{"mobId":1634,"weight":36},{"mobId":1639,"weight":34},{"mobId":1773,"weight":18},{"mobId":1682,"weight":12}],"countWeights":[{"count":1,"weight":35},{"count":2,"weight":40},{"count":3,"weight":25}],"worldMapPos":{"xPct":8.13,"yPct":31.3},"worldMapRect":{"xPct":6,"yPct":28.46,"wPct":4.25,"hPct":5.69}},
  hugel: {"id":"hugel","name":"Hugel","subtitle":"Vila Litorânea da República — Porto de Odin","isTown":true,"bgUrl":"./src/assets/images/ro_bg_alberta.jpg","minimapUrl":"./src/assets/maps/minimap_hugel.png","explorationGoal":0,"adjacentMaps":[{"id":"hu_fild03","name":"Hugel Field 03","explorationCost":120},{"id":"hu_fild06","name":"Hugel Field 06","explorationCost":120},{"id":"odin_tem01","name":"Odin's Temple West","explorationCost":160},{"id":"yuno","name":"Juno (Yuno)","explorationCost":0}],"spawns":[],"countWeights":[{"count":1,"weight":100}],"worldMapPos":{"xPct":55.3,"yPct":2.85},"worldMapRect":{"xPct":53.17,"yPct":0,"wPct":4.25,"hPct":5.69}},
  hu_fild01: {"id":"hu_fild01","name":"Thanatos Tower Entrance","subtitle":"Entrada da Torre de Thanatos","isTown":false,"bgUrl":"./src/assets/images/ro_bg_gef_lake.jpg","minimapUrl":"./src/assets/maps/minimap_hu_fild01.png","explorationGoal":640,"adjacentMaps":[{"id":"hu_fild02","name":"Hugel Field 02","explorationCost":120},{"id":"yuno_fild03","name":"El Mes Plateau","explorationCost":120},{"id":"tha_t01","name":"Thanatos Tower F1","explorationCost":130}],"spawns":[{"mobId":1715,"weight":32},{"mobId":1376,"weight":26},{"mobId":1714,"weight":24},{"mobId":1369,"weight":18}],"countWeights":[{"count":1,"weight":30},{"count":2,"weight":42},{"count":3,"weight":23},{"count":4,"weight":5}],"worldMapPos":{"xPct":42.55,"yPct":2.85},"worldMapRect":{"xPct":40.42,"yPct":0,"wPct":4.25,"hPct":5.69}},
  hu_fild02: {"id":"hu_fild02","name":"Hugel Field 02","subtitle":"Planície Norte de Hugel","isTown":false,"bgUrl":"./src/assets/images/ro_bg_prt_fild05.jpg","minimapUrl":"./src/assets/maps/minimap_hu_fild02.png","explorationGoal":600,"adjacentMaps":[{"id":"hu_fild01","name":"Thanatos Tower Entrance","explorationCost":130},{"id":"hu_fild03","name":"Hugel Field 03","explorationCost":120},{"id":"hu_fild07","name":"Hugel Field 07","explorationCost":130}],"spawns":[{"mobId":1715,"weight":32},{"mobId":1369,"weight":26},{"mobId":1376,"weight":24},{"mobId":1629,"weight":18}],"countWeights":[{"count":1,"weight":30},{"count":2,"weight":42},{"count":3,"weight":23},{"count":4,"weight":5}],"worldMapPos":{"xPct":46.8,"yPct":2.85},"worldMapRect":{"xPct":44.67,"yPct":0,"wPct":4.25,"hPct":5.69}},
  hu_fild03: {"id":"hu_fild03","name":"Hugel Field 03","subtitle":"Campos Oeste de Hugel","isTown":false,"bgUrl":"./src/assets/images/ro_bg_prt_fild05.jpg","minimapUrl":"./src/assets/maps/minimap_hu_fild03.png","explorationGoal":600,"adjacentMaps":[{"id":"hugel","name":"Hugel","explorationCost":0},{"id":"hu_fild02","name":"Hugel Field 02","explorationCost":120},{"id":"hu_fild05","name":"Abyss Lake","explorationCost":140}],"spawns":[{"mobId":1715,"weight":30},{"mobId":1369,"weight":28},{"mobId":1629,"weight":24},{"mobId":1372,"weight":18}],"countWeights":[{"count":1,"weight":30},{"count":2,"weight":42},{"count":3,"weight":23},{"count":4,"weight":5}],"worldMapPos":{"xPct":51.05,"yPct":2.85},"worldMapRect":{"xPct":48.92,"yPct":0,"wPct":4.25,"hPct":5.69}},
  hu_fild04: {"id":"hu_fild04","name":"Hugel Field 04","subtitle":"Pradaria Sul de Hugel","isTown":false,"bgUrl":"./src/assets/images/ro_bg_prt_fild05.jpg","minimapUrl":"./src/assets/maps/minimap_hu_fild04.png","explorationGoal":620,"adjacentMaps":[{"id":"hu_fild05","name":"Abyss Lake","explorationCost":140},{"id":"hu_fild06","name":"Hugel Field 06","explorationCost":120},{"id":"yuno_fild02","name":"Kiel Hyre's Cottage","explorationCost":120},{"id":"yuno_fild11","name":"Yuno Field 11","explorationCost":120}],"spawns":[{"mobId":1715,"weight":34},{"mobId":1376,"weight":26},{"mobId":1369,"weight":22},{"mobId":1372,"weight":18}],"countWeights":[{"count":1,"weight":30},{"count":2,"weight":42},{"count":3,"weight":23},{"count":4,"weight":5}],"worldMapPos":{"xPct":51.05,"yPct":14.23},"worldMapRect":{"xPct":48.92,"yPct":11.38,"wPct":4.25,"hPct":5.69}},
  hu_fild05: {"id":"hu_fild05","name":"Abyss Lake","subtitle":"Lago do Abismo — Caverna dos Dragões","isTown":false,"bgUrl":"./src/assets/images/ro_bg_prt_fild05.jpg","minimapUrl":"./src/assets/maps/minimap_hu_fild05.png","explorationGoal":680,"adjacentMaps":[{"id":"hu_fild03","name":"Hugel Field 03","explorationCost":120},{"id":"hu_fild04","name":"Hugel Field 04","explorationCost":130},{"id":"hu_fild06","name":"Hugel Field 06","explorationCost":120},{"id":"hu_fild07","name":"Hugel Field 07","explorationCost":130},{"id":"abyss_01","name":"Abyss Lake Cave F1","explorationCost":130}],"spawns":[{"mobId":1715,"weight":38},{"mobId":1714,"weight":32},{"mobId":1716,"weight":18},{"mobId":1376,"weight":12}],"countWeights":[{"count":1,"weight":30},{"count":2,"weight":42},{"count":3,"weight":23},{"count":4,"weight":5}],"worldMapPos":{"xPct":51.05,"yPct":8.54},"worldMapRect":{"xPct":48.92,"yPct":5.69,"wPct":4.25,"hPct":5.69}},
  hu_fild06: {"id":"hu_fild06","name":"Hugel Field 06","subtitle":"Costa de Hugel","isTown":false,"bgUrl":"./src/assets/images/ro_bg_prt_fild05.jpg","minimapUrl":"./src/assets/maps/minimap_hu_fild06.png","explorationGoal":600,"adjacentMaps":[{"id":"hugel","name":"Hugel","explorationCost":0},{"id":"hu_fild05","name":"Abyss Lake","explorationCost":140},{"id":"hu_fild04","name":"Hugel Field 04","explorationCost":130}],"spawns":[{"mobId":1369,"weight":30},{"mobId":1715,"weight":28},{"mobId":1372,"weight":22},{"mobId":1629,"weight":20}],"countWeights":[{"count":1,"weight":30},{"count":2,"weight":42},{"count":3,"weight":23},{"count":4,"weight":5}],"worldMapPos":{"xPct":55.3,"yPct":8.54},"worldMapRect":{"xPct":53.17,"yPct":5.69,"wPct":4.25,"hPct":5.69}},
  hu_fild07: {"id":"hu_fild07","name":"Hugel Field 07","subtitle":"Colinas de Hugel","isTown":false,"bgUrl":"./src/assets/images/ro_bg_prt_fild05.jpg","minimapUrl":"./src/assets/maps/minimap_hu_fild07.png","explorationGoal":620,"adjacentMaps":[{"id":"hu_fild02","name":"Hugel Field 02","explorationCost":120},{"id":"hu_fild05","name":"Abyss Lake","explorationCost":140},{"id":"yuno_fild03","name":"El Mes Plateau","explorationCost":120},{"id":"yuno_fild02","name":"Kiel Hyre's Cottage","explorationCost":120}],"spawns":[{"mobId":1715,"weight":30},{"mobId":1376,"weight":26},{"mobId":1369,"weight":24},{"mobId":1372,"weight":20}],"countWeights":[{"count":1,"weight":30},{"count":2,"weight":42},{"count":3,"weight":23},{"count":4,"weight":5}],"worldMapPos":{"xPct":46.8,"yPct":8.54},"worldMapRect":{"xPct":44.67,"yPct":5.69,"wPct":4.25,"hPct":5.69}},
  tha_t01: {"id":"tha_t01","name":"Thanatos Tower F1","subtitle":"Torre de Thanatos — Museu Inferior","isTown":false,"isDungeon":true,"parentMapId":"hu_fild01","bgUrl":"./src/assets/images/ro_bg_abbey.jpg","minimapUrl":"./src/assets/maps/minimap_tha_t01.png","explorationGoal":640,"adjacentMaps":[{"id":"hu_fild01","name":"Thanatos Tower Entrance","explorationCost":0},{"id":"tha_t02","name":"Thanatos Tower F2","explorationCost":160}],"spawns":[{"mobId":1191,"weight":26},{"mobId":1195,"weight":24},{"mobId":1208,"weight":26},{"mobId":1716,"weight":24}],"countWeights":[{"count":1,"weight":35},{"count":2,"weight":40},{"count":3,"weight":25}],"worldMapPos":{"xPct":42.55,"yPct":2.85},"worldMapRect":{"xPct":40.42,"yPct":0,"wPct":4.25,"hPct":5.69}},
  tha_t02: {"id":"tha_t02","name":"Thanatos Tower F2","subtitle":"Torre de Thanatos — Salão dos Demônios","isTown":false,"isDungeon":true,"parentMapId":"hu_fild01","bgUrl":"./src/assets/images/ro_bg_abbey.jpg","minimapUrl":"./src/assets/maps/minimap_tha_t02.png","explorationGoal":760,"adjacentMaps":[{"id":"tha_t01","name":"Thanatos Tower F1","explorationCost":130},{"id":"tha_t03","name":"Thanatos Tower Upper","explorationCost":160}],"spawns":[{"mobId":1752,"weight":30},{"mobId":1753,"weight":30},{"mobId":1219,"weight":22},{"mobId":1716,"weight":18}],"countWeights":[{"count":1,"weight":35},{"count":2,"weight":40},{"count":3,"weight":25}],"worldMapPos":{"xPct":42.55,"yPct":2.85},"worldMapRect":{"xPct":40.42,"yPct":0,"wPct":4.25,"hPct":5.69}},
  tha_t03: {"id":"tha_t03","name":"Thanatos Tower Upper","subtitle":"Torre de Thanatos — Andares Superiores","isTown":false,"isDungeon":true,"parentMapId":"hu_fild01","bgUrl":"./src/assets/images/ro_bg_abbey.jpg","minimapUrl":"./src/assets/maps/minimap_tha_t03.png","explorationGoal":760,"adjacentMaps":[{"id":"tha_t02","name":"Thanatos Tower F2","explorationCost":160}],"spawns":[{"mobId":1752,"weight":32},{"mobId":1753,"weight":32},{"mobId":1716,"weight":20},{"mobId":1867,"weight":16}],"countWeights":[{"count":1,"weight":35},{"count":2,"weight":40},{"count":3,"weight":25}],"worldMapPos":{"xPct":42.55,"yPct":2.85},"worldMapRect":{"xPct":40.42,"yPct":0,"wPct":4.25,"hPct":5.69}},
  abyss_01: {"id":"abyss_01","name":"Abyss Lake Cave F1","subtitle":"Lago do Abismo — 1º Andar","isTown":false,"isDungeon":true,"parentMapId":"hu_fild05","bgUrl":"./src/assets/images/ro_bg_iz_dun04.jpg","minimapUrl":"./src/assets/maps/minimap_abyss_01.png","explorationGoal":640,"adjacentMaps":[{"id":"hu_fild05","name":"Abyss Lake","explorationCost":0},{"id":"abyss_02","name":"Abyss Lake Cave F2","explorationCost":150}],"spawns":[{"mobId":1715,"weight":36},{"mobId":1714,"weight":34},{"mobId":1716,"weight":20},{"mobId":1156,"weight":10}],"countWeights":[{"count":1,"weight":35},{"count":2,"weight":40},{"count":3,"weight":25}],"worldMapPos":{"xPct":51.05,"yPct":8.54},"worldMapRect":{"xPct":48.92,"yPct":5.69,"wPct":4.25,"hPct":5.69}},
  abyss_02: {"id":"abyss_02","name":"Abyss Lake Cave F2","subtitle":"Lago do Abismo — 2º Andar","isTown":false,"isDungeon":true,"parentMapId":"hu_fild05","bgUrl":"./src/assets/images/ro_bg_iz_dun04.jpg","minimapUrl":"./src/assets/maps/minimap_abyss_02.png","explorationGoal":740,"adjacentMaps":[{"id":"abyss_01","name":"Abyss Lake Cave F1","explorationCost":130},{"id":"abyss_03","name":"Abyss Lake Cave F3","explorationCost":160}],"spawns":[{"mobId":1714,"weight":36},{"mobId":1716,"weight":34},{"mobId":1715,"weight":20},{"mobId":1831,"weight":10}],"countWeights":[{"count":1,"weight":35},{"count":2,"weight":40},{"count":3,"weight":25}],"worldMapPos":{"xPct":51.05,"yPct":8.54},"worldMapRect":{"xPct":48.92,"yPct":5.69,"wPct":4.25,"hPct":5.69}},
  abyss_03: {"id":"abyss_03","name":"Abyss Lake Cave F3","subtitle":"Lago do Abismo — Covil dos Dragões Dourados","isTown":false,"isDungeon":true,"parentMapId":"hu_fild05","bgUrl":"./src/assets/images/ro_bg_prt_sewb3_iso.jpg","minimapUrl":"./src/assets/maps/minimap_abyss_03.png","explorationGoal":780,"adjacentMaps":[{"id":"abyss_02","name":"Abyss Lake Cave F2","explorationCost":150}],"spawns":[{"mobId":1716,"weight":42},{"mobId":1714,"weight":32},{"mobId":1831,"weight":18},{"mobId":1833,"weight":8}],"countWeights":[{"count":1,"weight":35},{"count":2,"weight":40},{"count":3,"weight":25}],"worldMapPos":{"xPct":51.05,"yPct":8.54},"worldMapRect":{"xPct":48.92,"yPct":5.69,"wPct":4.25,"hPct":5.69}},
  odin_tem01: {"id":"odin_tem01","name":"Odin's Temple West","subtitle":"Santuário de Odin — Ilha Oeste","isTown":false,"bgUrl":"./src/assets/images/ro_bg_nameless.jpg","minimapUrl":"./src/assets/maps/minimap_odin_tem01.png","explorationGoal":760,"adjacentMaps":[{"id":"hugel","name":"Hugel","explorationCost":0},{"id":"odin_tem02","name":"Odin's Temple South","explorationCost":160}],"spawns":[{"mobId":1752,"weight":36},{"mobId":1753,"weight":34},{"mobId":1716,"weight":18},{"mobId":1219,"weight":12}],"countWeights":[{"count":1,"weight":30},{"count":2,"weight":42},{"count":3,"weight":23},{"count":4,"weight":5}],"worldMapPos":{"xPct":65.88,"yPct":19.36},"worldMapRect":{"xPct":63.75,"yPct":16.52,"wPct":4.25,"hPct":5.69}},
  odin_tem02: {"id":"odin_tem02","name":"Odin's Temple South","subtitle":"Santuário de Odin — Ilha Central","isTown":false,"bgUrl":"./src/assets/images/ro_bg_nameless.jpg","minimapUrl":"./src/assets/maps/minimap_odin_tem02.png","explorationGoal":760,"adjacentMaps":[{"id":"odin_tem01","name":"Odin's Temple West","explorationCost":160},{"id":"odin_tem03","name":"Odin's Temple North","explorationCost":160}],"spawns":[{"mobId":1752,"weight":38},{"mobId":1753,"weight":38},{"mobId":1716,"weight":14},{"mobId":1867,"weight":10}],"countWeights":[{"count":1,"weight":30},{"count":2,"weight":42},{"count":3,"weight":23},{"count":4,"weight":5}],"worldMapPos":{"xPct":69.2,"yPct":14.23},"worldMapRect":{"xPct":67.08,"yPct":11.38,"wPct":4.25,"hPct":5.69}},
  odin_tem03: {"id":"odin_tem03","name":"Odin's Temple North","subtitle":"Santuário de Odin — Altar de Valquíria Randgris","isTown":false,"bgUrl":"./src/assets/images/ro_bg_nameless.jpg","minimapUrl":"./src/assets/maps/minimap_odin_tem03.png","explorationGoal":780,"adjacentMaps":[{"id":"odin_tem02","name":"Odin's Temple South","explorationCost":160}],"spawns":[{"mobId":1752,"weight":36},{"mobId":1753,"weight":36},{"mobId":1716,"weight":16},{"mobId":1773,"weight":8},{"mobId":1751,"weight":4}],"countWeights":[{"count":1,"weight":30},{"count":2,"weight":42},{"count":3,"weight":23},{"count":4,"weight":5}],"worldMapPos":{"xPct":69.2,"yPct":19.92},"worldMapRect":{"xPct":67.08,"yPct":17.08,"wPct":4.25,"hPct":5.69}},
  amatsu: {"id":"amatsu","name":"Amatsu","subtitle":"Ilha das Cerejeiras & Castelo Feudal","isTown":true,"bgUrl":"./src/assets/images/ro_bg_payon.jpg","minimapUrl":"./src/assets/maps/minimap_amatsu.png","explorationGoal":0,"adjacentMaps":[{"id":"alberta","name":"Alberta","explorationCost":0},{"id":"ama_fild01","name":"Amatsu Field","explorationCost":120},{"id":"ama_dun01","name":"Tatami Maze","explorationCost":120}],"spawns":[],"countWeights":[{"count":1,"weight":100}],"worldMapPos":{"xPct":79.05,"yPct":23.49},"worldMapRect":{"xPct":76.92,"yPct":20.65,"wPct":4.25,"hPct":5.69}},
  ama_fild01: {"id":"ama_fild01","name":"Amatsu Field","subtitle":"Campos Floridos de Amatsu","isTown":false,"bgUrl":"./src/assets/images/ro_bg_pay_fild.jpg","minimapUrl":"./src/assets/maps/minimap_ama_fild01.png","explorationGoal":560,"adjacentMaps":[{"id":"amatsu","name":"Amatsu","explorationCost":0}],"spawns":[{"mobId":1400,"weight":32},{"mobId":1404,"weight":28},{"mobId":1403,"weight":22},{"mobId":1401,"weight":18}],"countWeights":[{"count":1,"weight":30},{"count":2,"weight":42},{"count":3,"weight":23},{"count":4,"weight":5}],"worldMapPos":{"xPct":83.3,"yPct":18.36},"worldMapRect":{"xPct":81.17,"yPct":15.51,"wPct":4.25,"hPct":5.69}},
  ama_dun01: {"id":"ama_dun01","name":"Tatami Maze","subtitle":"Labirinto de Tatami (Amatsu 1F)","isTown":false,"isDungeon":true,"parentMapId":"amatsu","bgUrl":"./src/assets/images/ro_bg_prt_sewb2_iso.jpg","minimapUrl":"./src/assets/maps/minimap_ama_dun01.png","explorationGoal":560,"adjacentMaps":[{"id":"amatsu","name":"Amatsu","explorationCost":0},{"id":"ama_dun02","name":"Underground Forest","explorationCost":120}],"spawns":[{"mobId":1400,"weight":30},{"mobId":1404,"weight":32},{"mobId":1403,"weight":24},{"mobId":1401,"weight":14}],"countWeights":[{"count":1,"weight":35},{"count":2,"weight":40},{"count":3,"weight":25}],"worldMapPos":{"xPct":79.05,"yPct":23.49},"worldMapRect":{"xPct":76.92,"yPct":20.65,"wPct":4.25,"hPct":5.69}},
  ama_dun02: {"id":"ama_dun02","name":"Underground Forest","subtitle":"Floresta Subterrânea de Amatsu (2F)","isTown":false,"isDungeon":true,"parentMapId":"amatsu","bgUrl":"./src/assets/images/ro_bg_prt_sewb2_iso.jpg","minimapUrl":"./src/assets/maps/minimap_ama_dun02.png","explorationGoal":560,"adjacentMaps":[{"id":"ama_dun01","name":"Tatami Maze","explorationCost":120},{"id":"ama_dun03","name":"Amatsu Underground Shrine","explorationCost":120}],"spawns":[{"mobId":1403,"weight":32},{"mobId":1401,"weight":30},{"mobId":1404,"weight":24},{"mobId":1400,"weight":14}],"countWeights":[{"count":1,"weight":35},{"count":2,"weight":40},{"count":3,"weight":25}],"worldMapPos":{"xPct":79.05,"yPct":23.49},"worldMapRect":{"xPct":76.92,"yPct":20.65,"wPct":4.25,"hPct":5.69}},
  ama_dun03: {"id":"ama_dun03","name":"Amatsu Underground Shrine","subtitle":"Santuário Subterrâneo de Amatsu (3F)","isTown":false,"isDungeon":true,"parentMapId":"amatsu","bgUrl":"./src/assets/images/ro_bg_prt_sewb2_iso.jpg","minimapUrl":"./src/assets/maps/minimap_ama_dun03.png","explorationGoal":600,"adjacentMaps":[{"id":"ama_dun02","name":"Underground Forest","explorationCost":120}],"spawns":[{"mobId":1401,"weight":38},{"mobId":1403,"weight":30},{"mobId":1404,"weight":20},{"mobId":1504,"weight":12}],"countWeights":[{"count":1,"weight":35},{"count":2,"weight":40},{"count":3,"weight":25}],"worldMapPos":{"xPct":79.05,"yPct":23.49},"worldMapRect":{"xPct":76.92,"yPct":20.65,"wPct":4.25,"hPct":5.69}},
  gonryun: {"id":"gonryun","name":"Gonryun (Kunlun)","subtitle":"A Ilha Flutuante dos Imortais","isTown":true,"bgUrl":"./src/assets/images/ro_bg_gonryun.jpg","minimapUrl":"./src/assets/maps/minimap_gonryun.png","explorationGoal":0,"adjacentMaps":[{"id":"alberta","name":"Alberta","explorationCost":0},{"id":"gon_fild01","name":"Gonryun Field","explorationCost":120},{"id":"gon_dun01","name":"Shrine of Gonryun Queen","explorationCost":120}],"spawns":[],"countWeights":[{"count":1,"weight":100}],"worldMapPos":{"xPct":93.95,"yPct":30.74},"worldMapRect":{"xPct":91.83,"yPct":27.9,"wPct":4.25,"hPct":5.69}},
  gon_fild01: {"id":"gon_fild01","name":"Gonryun Field","subtitle":"Planície Celeste de Kunlun","isTown":false,"bgUrl":"./src/assets/images/ro_bg_gonryun.jpg","minimapUrl":"./src/assets/maps/minimap_gon_fild01.png","explorationGoal":560,"adjacentMaps":[{"id":"gonryun","name":"Gonryun (Kunlun)","explorationCost":0}],"spawns":[{"mobId":1410,"weight":36},{"mobId":1416,"weight":26},{"mobId":1516,"weight":20},{"mobId":1400,"weight":18}],"countWeights":[{"count":1,"weight":30},{"count":2,"weight":42},{"count":3,"weight":23},{"count":4,"weight":5}],"worldMapPos":{"xPct":93.95,"yPct":36.44},"worldMapRect":{"xPct":91.83,"yPct":33.59,"wPct":4.25,"hPct":5.69}},
  gon_dun01: {"id":"gon_dun01","name":"Shrine of Gonryun Queen","subtitle":"Santuário de Kunlun — 1º Andar","isTown":false,"isDungeon":true,"parentMapId":"gonryun","bgUrl":"./src/assets/images/ro_bg_gonryun.jpg","minimapUrl":"./src/assets/maps/minimap_gon_dun01.png","explorationGoal":580,"adjacentMaps":[{"id":"gonryun","name":"Gonryun (Kunlun)","explorationCost":0},{"id":"gon_dun02","name":"Hermit's Checkers","explorationCost":120}],"spawns":[{"mobId":1410,"weight":38},{"mobId":1416,"weight":28},{"mobId":1513,"weight":20},{"mobId":1516,"weight":14}],"countWeights":[{"count":1,"weight":35},{"count":2,"weight":40},{"count":3,"weight":25}],"worldMapPos":{"xPct":93.95,"yPct":30.74},"worldMapRect":{"xPct":91.83,"yPct":27.9,"wPct":4.25,"hPct":5.69}},
  gon_dun02: {"id":"gon_dun02","name":"Hermit's Checkers","subtitle":"Tabuleiro do Eremita (Kunlun 2F)","isTown":false,"isDungeon":true,"parentMapId":"gonryun","bgUrl":"./src/assets/images/ro_bg_gonryun.jpg","minimapUrl":"./src/assets/maps/minimap_gon_dun02.png","explorationGoal":600,"adjacentMaps":[{"id":"gon_dun01","name":"Shrine of Gonryun Queen","explorationCost":120},{"id":"gon_dun03","name":"Arcadia","explorationCost":130}],"spawns":[{"mobId":1416,"weight":36},{"mobId":1410,"weight":28},{"mobId":1513,"weight":22},{"mobId":1401,"weight":14}],"countWeights":[{"count":1,"weight":35},{"count":2,"weight":40},{"count":3,"weight":25}],"worldMapPos":{"xPct":93.95,"yPct":30.74},"worldMapRect":{"xPct":91.83,"yPct":27.9,"wPct":4.25,"hPct":5.69}},
  gon_dun03: {"id":"gon_dun03","name":"Arcadia","subtitle":"Arcadia — Santuário Oculto (Kunlun 3F)","isTown":false,"isDungeon":true,"parentMapId":"gonryun","bgUrl":"./src/assets/images/ro_bg_gonryun.jpg","minimapUrl":"./src/assets/maps/minimap_gon_dun03.png","explorationGoal":620,"adjacentMaps":[{"id":"gon_dun02","name":"Hermit's Checkers","explorationCost":120}],"spawns":[{"mobId":1416,"weight":42},{"mobId":1513,"weight":28},{"mobId":1410,"weight":18},{"mobId":1505,"weight":12}],"countWeights":[{"count":1,"weight":35},{"count":2,"weight":40},{"count":3,"weight":25}],"worldMapPos":{"xPct":93.95,"yPct":30.74},"worldMapRect":{"xPct":91.83,"yPct":27.9,"wPct":4.25,"hPct":5.69}},
  louyang: {"id":"louyang","name":"Louyang","subtitle":"A Cidade Imperial das Terras Altas","isTown":true,"bgUrl":"./src/assets/images/ro_bg_louyang.jpg","minimapUrl":"./src/assets/maps/minimap_louyang.png","explorationGoal":0,"adjacentMaps":[{"id":"alberta","name":"Alberta","explorationCost":0},{"id":"lou_fild01","name":"Louyang Field","explorationCost":110},{"id":"lou_dun01","name":"The Royal Tomb","explorationCost":100}],"spawns":[],"countWeights":[{"count":1,"weight":100}],"worldMapPos":{"xPct":86.7,"yPct":32.65},"worldMapRect":{"xPct":84.58,"yPct":29.8,"wPct":4.25,"hPct":5.69}},
  lou_fild01: {"id":"lou_fild01","name":"Louyang Field","subtitle":"Planalto Imperial de Louyang (Mi Gao)","isTown":false,"bgUrl":"./src/assets/images/ro_bg_louyang.jpg","minimapUrl":"./src/assets/maps/minimap_lou_fild01.png","explorationGoal":540,"adjacentMaps":[{"id":"louyang","name":"Louyang","explorationCost":0}],"spawns":[{"mobId":1516,"weight":42},{"mobId":1513,"weight":24},{"mobId":1037,"weight":18},{"mobId":1410,"weight":16}],"countWeights":[{"count":1,"weight":30},{"count":2,"weight":42},{"count":3,"weight":23},{"count":4,"weight":5}],"worldMapPos":{"xPct":85.7,"yPct":38.34},"worldMapRect":{"xPct":83.58,"yPct":35.49,"wPct":4.25,"hPct":5.69}},
  lou_dun01: {"id":"lou_dun01","name":"The Royal Tomb","subtitle":"Tumba Real de Louyang (1F)","isTown":false,"isDungeon":true,"parentMapId":"louyang","bgUrl":"./src/assets/images/ro_bg_orcsdun01.jpg","minimapUrl":"./src/assets/maps/minimap_lou_dun01.png","explorationGoal":480,"adjacentMaps":[{"id":"louyang","name":"Louyang","explorationCost":0},{"id":"lou_dun02","name":"Inside the Royal Tomb","explorationCost":110}],"spawns":[{"mobId":1516,"weight":36},{"mobId":1513,"weight":34},{"mobId":1026,"weight":16},{"mobId":1188,"weight":14}],"countWeights":[{"count":1,"weight":35},{"count":2,"weight":40},{"count":3,"weight":25}],"worldMapPos":{"xPct":86.7,"yPct":32.65},"worldMapRect":{"xPct":84.58,"yPct":29.8,"wPct":4.25,"hPct":5.69}},
  lou_dun02: {"id":"lou_dun02","name":"Inside the Royal Tomb","subtitle":"Interior da Tumba Real (2F)","isTown":false,"isDungeon":true,"parentMapId":"louyang","bgUrl":"./src/assets/images/ro_bg_orcsdun02.jpg","minimapUrl":"./src/assets/maps/minimap_lou_dun02.png","explorationGoal":540,"adjacentMaps":[{"id":"lou_dun01","name":"The Royal Tomb","explorationCost":100},{"id":"lou_dun03","name":"Suei Long Gon","explorationCost":130}],"spawns":[{"mobId":1513,"weight":40},{"mobId":1516,"weight":28},{"mobId":1416,"weight":18},{"mobId":1170,"weight":14}],"countWeights":[{"count":1,"weight":35},{"count":2,"weight":40},{"count":3,"weight":25}],"worldMapPos":{"xPct":86.7,"yPct":32.65},"worldMapRect":{"xPct":84.58,"yPct":29.8,"wPct":4.25,"hPct":5.69}},
  lou_dun03: {"id":"lou_dun03","name":"Suei Long Gon","subtitle":"Palácio de Suei Long Gon (3F)","isTown":false,"isDungeon":true,"parentMapId":"louyang","bgUrl":"./src/assets/images/ro_bg_orcsdun02.jpg","minimapUrl":"./src/assets/maps/minimap_lou_dun03.png","explorationGoal":620,"adjacentMaps":[{"id":"lou_dun02","name":"Inside the Royal Tomb","explorationCost":110}],"spawns":[{"mobId":1513,"weight":36},{"mobId":1416,"weight":28},{"mobId":1516,"weight":20},{"mobId":1504,"weight":16}],"countWeights":[{"count":1,"weight":35},{"count":2,"weight":40},{"count":3,"weight":25}],"worldMapPos":{"xPct":86.7,"yPct":32.65},"worldMapRect":{"xPct":84.58,"yPct":29.8,"wPct":4.25,"hPct":5.69}},
  ayothaya: {"id":"ayothaya","name":"Ayothaya","subtitle":"Vila Tropical dos Templos Antigos","isTown":true,"bgUrl":"./src/assets/images/ro_bg_umbala.jpg","minimapUrl":"./src/assets/maps/minimap_ayothaya.png","explorationGoal":0,"adjacentMaps":[{"id":"alberta","name":"Alberta","explorationCost":0},{"id":"ayo_fild01","name":"Ayothaya Field 01","explorationCost":100}],"spawns":[],"countWeights":[{"count":1,"weight":100}],"worldMapPos":{"xPct":88.05,"yPct":60.21},"worldMapRect":{"xPct":85.92,"yPct":57.37,"wPct":4.25,"hPct":5.69}},
  ayo_fild01: {"id":"ayo_fild01","name":"Ayothaya Field 01","subtitle":"Selva de Ayothaya (Leaf Cat)","isTown":false,"bgUrl":"./src/assets/images/ro_bg_umbala.jpg","minimapUrl":"./src/assets/maps/minimap_ayo_fild01.png","explorationGoal":500,"adjacentMaps":[{"id":"ayothaya","name":"Ayothaya","explorationCost":0},{"id":"ayo_fild02","name":"Ayothaya Field 02","explorationCost":110}],"spawns":[{"mobId":1586,"weight":44},{"mobId":1025,"weight":20},{"mobId":1037,"weight":18},{"mobId":1493,"weight":18}],"countWeights":[{"count":1,"weight":30},{"count":2,"weight":42},{"count":3,"weight":23},{"count":4,"weight":5}],"worldMapPos":{"xPct":89.45,"yPct":54.52},"worldMapRect":{"xPct":87.33,"yPct":51.67,"wPct":4.25,"hPct":5.69}},
  ayo_fild02: {"id":"ayo_fild02","name":"Ayothaya Field 02","subtitle":"Entrada do Santuário Antigo","isTown":false,"isDungeon":true,"parentMapId":"ayo_fild01","bgUrl":"./src/assets/images/ro_bg_umbala.jpg","minimapUrl":"./src/assets/maps/minimap_ayo_fild02.png","explorationGoal":540,"adjacentMaps":[{"id":"ayo_fild01","name":"Ayothaya Field 01","explorationCost":0},{"id":"ayo_dun01","name":"Ancient Shrine Maze","explorationCost":100}],"spawns":[{"mobId":1586,"weight":34},{"mobId":1584,"weight":30},{"mobId":1493,"weight":20},{"mobId":1037,"weight":16}],"countWeights":[{"count":1,"weight":35},{"count":2,"weight":40},{"count":3,"weight":25}],"worldMapPos":{"xPct":89.45,"yPct":54.52},"worldMapRect":{"xPct":87.33,"yPct":51.67,"wPct":4.25,"hPct":5.69}},
  ayo_dun01: {"id":"ayo_dun01","name":"Ancient Shrine Maze","subtitle":"Labirinto do Santuário Antigo (1F)","isTown":false,"isDungeon":true,"parentMapId":"ayo_fild01","bgUrl":"./src/assets/images/ro_bg_orcsdun01.jpg","minimapUrl":"./src/assets/maps/minimap_ayo_dun01.png","explorationGoal":500,"adjacentMaps":[{"id":"ayo_fild02","name":"Ayothaya Field 02","explorationCost":110},{"id":"ayo_dun02","name":"Inside Ancient Shrine","explorationCost":130}],"spawns":[{"mobId":1586,"weight":34},{"mobId":1584,"weight":34},{"mobId":1179,"weight":18},{"mobId":1036,"weight":14}],"countWeights":[{"count":1,"weight":35},{"count":2,"weight":40},{"count":3,"weight":25}],"worldMapPos":{"xPct":89.45,"yPct":54.52},"worldMapRect":{"xPct":87.33,"yPct":51.67,"wPct":4.25,"hPct":5.69}},
  ayo_dun02: {"id":"ayo_dun02","name":"Inside Ancient Shrine","subtitle":"Câmara do Santuário Antigo (2F)","isTown":false,"isDungeon":true,"parentMapId":"ayo_fild01","bgUrl":"./src/assets/images/ro_bg_orcsdun02.jpg","minimapUrl":"./src/assets/maps/minimap_ayo_dun02.png","explorationGoal":620,"adjacentMaps":[{"id":"ayo_dun01","name":"Ancient Shrine Maze","explorationCost":100}],"spawns":[{"mobId":1584,"weight":46},{"mobId":1586,"weight":24},{"mobId":1504,"weight":18},{"mobId":1505,"weight":12}],"countWeights":[{"count":1,"weight":35},{"count":2,"weight":40},{"count":3,"weight":25}],"worldMapPos":{"xPct":89.45,"yPct":54.52},"worldMapRect":{"xPct":87.33,"yPct":51.67,"wPct":4.25,"hPct":5.69}},
  rachel: {"id":"rachel","name":"Rachel","subtitle":"Capital de Arunafeltz — Santuário de Freya","isTown":true,"bgUrl":"./src/assets/images/ro_bg_morocc.jpg","minimapUrl":"./src/assets/maps/minimap_rachel.png","explorationGoal":0,"adjacentMaps":[{"id":"yuno","name":"Juno (Yuno)","explorationCost":0},{"id":"ra_fild01","name":"Audhumbla Grassland","explorationCost":120},{"id":"ra_fild08","name":"Plains of Ida","explorationCost":120},{"id":"ra_fild12","name":"Plains of Ida East","explorationCost":120},{"id":"ra_san01","name":"Rachel Sanctuary F1","explorationCost":140},{"id":"veins","name":"Veins","explorationCost":0}],"spawns":[],"countWeights":[{"count":1,"weight":100}],"worldMapPos":{"xPct":6.88,"yPct":42.8},"worldMapRect":{"xPct":4.75,"yPct":39.96,"wPct":4.25,"hPct":5.69}},
  ra_fild01: {"id":"ra_fild01","name":"Audhumbla Grassland","subtitle":"Pradaria de Audhumbla — Entrada da Caverna de Gelo","isTown":false,"bgUrl":"./src/assets/images/ro_bg_sograt_desert.jpg","minimapUrl":"./src/assets/maps/minimap_ra_fild01.png","explorationGoal":600,"adjacentMaps":[{"id":"rachel","name":"Rachel","explorationCost":0},{"id":"ra_fild03","name":"Plains of Ida North","explorationCost":120},{"id":"ice_dun01","name":"Ice Cave F1","explorationCost":120}],"spawns":[{"mobId":1782,"weight":32},{"mobId":1781,"weight":26},{"mobId":1780,"weight":22},{"mobId":1629,"weight":20}],"countWeights":[{"count":1,"weight":30},{"count":2,"weight":42},{"count":3,"weight":23},{"count":4,"weight":5}],"worldMapPos":{"xPct":2.63,"yPct":42.8},"worldMapRect":{"xPct":0.5,"yPct":39.96,"wPct":4.25,"hPct":5.69}},
  ra_fild03: {"id":"ra_fild03","name":"Plains of Ida North","subtitle":"Planícies de Ida — Norte","isTown":false,"bgUrl":"./src/assets/images/ro_bg_sograt_desert.jpg","minimapUrl":"./src/assets/maps/minimap_ra_fild03.png","explorationGoal":600,"adjacentMaps":[{"id":"ra_fild01","name":"Audhumbla Grassland","explorationCost":120},{"id":"ra_fild04","name":"Audhumbla Grassland South","explorationCost":120},{"id":"ra_fild08","name":"Plains of Ida","explorationCost":120}],"spawns":[{"mobId":1782,"weight":36},{"mobId":1629,"weight":24},{"mobId":1781,"weight":22},{"mobId":1780,"weight":18}],"countWeights":[{"count":1,"weight":30},{"count":2,"weight":42},{"count":3,"weight":23},{"count":4,"weight":5}],"worldMapPos":{"xPct":2.63,"yPct":48.49},"worldMapRect":{"xPct":0.5,"yPct":45.65,"wPct":4.25,"hPct":5.69}},
  ra_fild04: {"id":"ra_fild04","name":"Audhumbla Grassland South","subtitle":"Planícies de Audhumbla — Sul","isTown":false,"bgUrl":"./src/assets/images/ro_bg_sograt_desert.jpg","minimapUrl":"./src/assets/maps/minimap_ra_fild04.png","explorationGoal":600,"adjacentMaps":[{"id":"ra_fild03","name":"Plains of Ida North","explorationCost":120},{"id":"ra_fild05","name":"Audhumbla Grassland West","explorationCost":120},{"id":"ve_fild01","name":"Veins Field 01","explorationCost":120}],"spawns":[{"mobId":1782,"weight":34},{"mobId":1781,"weight":26},{"mobId":1780,"weight":22},{"mobId":1784,"weight":18}],"countWeights":[{"count":1,"weight":30},{"count":2,"weight":42},{"count":3,"weight":23},{"count":4,"weight":5}],"worldMapPos":{"xPct":2.63,"yPct":54.19},"worldMapRect":{"xPct":0.5,"yPct":51.34,"wPct":4.25,"hPct":5.69}},
  ra_fild05: {"id":"ra_fild05","name":"Audhumbla Grassland West","subtitle":"Encosta de Freya","isTown":false,"bgUrl":"./src/assets/images/ro_bg_sograt_desert.jpg","minimapUrl":"./src/assets/maps/minimap_ra_fild05.png","explorationGoal":600,"adjacentMaps":[{"id":"ra_fild04","name":"Audhumbla Grassland South","explorationCost":120},{"id":"ra_fild08","name":"Plains of Ida","explorationCost":120},{"id":"ra_fild12","name":"Plains of Ida East","explorationCost":120},{"id":"ve_fild03","name":"Thor Volcano Foothills","explorationCost":130}],"spawns":[{"mobId":1781,"weight":30},{"mobId":1780,"weight":28},{"mobId":1782,"weight":24},{"mobId":1784,"weight":18}],"countWeights":[{"count":1,"weight":30},{"count":2,"weight":42},{"count":3,"weight":23},{"count":4,"weight":5}],"worldMapPos":{"xPct":6.88,"yPct":54.19},"worldMapRect":{"xPct":4.75,"yPct":51.34,"wPct":4.25,"hPct":5.69}},
  ra_fild08: {"id":"ra_fild08","name":"Plains of Ida","subtitle":"Planícies de Ida — Estrada de Rachel","isTown":false,"bgUrl":"./src/assets/images/ro_bg_sograt_desert.jpg","minimapUrl":"./src/assets/maps/minimap_ra_fild08.png","explorationGoal":600,"adjacentMaps":[{"id":"rachel","name":"Rachel","explorationCost":0},{"id":"ra_fild03","name":"Plains of Ida North","explorationCost":120},{"id":"ra_fild05","name":"Audhumbla Grassland West","explorationCost":120}],"spawns":[{"mobId":1782,"weight":30},{"mobId":1781,"weight":28},{"mobId":1780,"weight":22},{"mobId":1629,"weight":20}],"countWeights":[{"count":1,"weight":30},{"count":2,"weight":42},{"count":3,"weight":23},{"count":4,"weight":5}],"worldMapPos":{"xPct":6.88,"yPct":48.49},"worldMapRect":{"xPct":4.75,"yPct":45.65,"wPct":4.25,"hPct":5.69}},
  ra_fild12: {"id":"ra_fild12","name":"Plains of Ida East","subtitle":"Planícies de Ida — Leste (Roween)","isTown":false,"bgUrl":"./src/assets/images/ro_bg_sograt_desert.jpg","minimapUrl":"./src/assets/maps/minimap_ra_fild12.png","explorationGoal":600,"adjacentMaps":[{"id":"rachel","name":"Rachel","explorationCost":0},{"id":"ra_fild05","name":"Audhumbla Grassland West","explorationCost":120}],"spawns":[{"mobId":1782,"weight":42},{"mobId":1781,"weight":22},{"mobId":1780,"weight":20},{"mobId":1629,"weight":16}],"countWeights":[{"count":1,"weight":30},{"count":2,"weight":42},{"count":3,"weight":23},{"count":4,"weight":5}],"worldMapPos":{"xPct":11.13,"yPct":42.8},"worldMapRect":{"xPct":9,"yPct":39.96,"wPct":4.25,"hPct":5.69}},
  ice_dun01: {"id":"ice_dun01","name":"Ice Cave F1","subtitle":"Caverna de Gelo — 1º Andar (Siroma)","isTown":false,"isDungeon":true,"parentMapId":"ra_fild01","bgUrl":"./src/assets/images/ro_bg_lutie.jpg","minimapUrl":"./src/assets/maps/minimap_ice_dun01.png","explorationGoal":600,"adjacentMaps":[{"id":"ra_fild01","name":"Audhumbla Grassland","explorationCost":0},{"id":"ice_dun02","name":"Ice Cave F2","explorationCost":140}],"spawns":[{"mobId":1776,"weight":46},{"mobId":1775,"weight":24},{"mobId":1778,"weight":18},{"mobId":1242,"weight":12}],"countWeights":[{"count":1,"weight":35},{"count":2,"weight":40},{"count":3,"weight":25}],"worldMapPos":{"xPct":2.63,"yPct":42.8},"worldMapRect":{"xPct":0.5,"yPct":39.96,"wPct":4.25,"hPct":5.69}},
  ice_dun02: {"id":"ice_dun02","name":"Ice Cave F2","subtitle":"Caverna de Gelo — 2º Andar (Snowier/Gazeti)","isTown":false,"isDungeon":true,"parentMapId":"ra_fild01","bgUrl":"./src/assets/images/ro_bg_lutie.jpg","minimapUrl":"./src/assets/maps/minimap_ice_dun02.png","explorationGoal":660,"adjacentMaps":[{"id":"ice_dun01","name":"Ice Cave F1","explorationCost":120},{"id":"ice_dun03","name":"Ice Cave F3","explorationCost":150}],"spawns":[{"mobId":1775,"weight":38},{"mobId":1778,"weight":32},{"mobId":1776,"weight":18},{"mobId":1777,"weight":12}],"countWeights":[{"count":1,"weight":35},{"count":2,"weight":40},{"count":3,"weight":25}],"worldMapPos":{"xPct":2.63,"yPct":42.8},"worldMapRect":{"xPct":0.5,"yPct":39.96,"wPct":4.25,"hPct":5.69}},
  ice_dun03: {"id":"ice_dun03","name":"Ice Cave F3","subtitle":"Caverna de Gelo — 3º Andar (Ice Titan)","isTown":false,"isDungeon":true,"parentMapId":"ra_fild01","bgUrl":"./src/assets/images/ro_bg_lutie.jpg","minimapUrl":"./src/assets/maps/minimap_ice_dun03.png","explorationGoal":700,"adjacentMaps":[{"id":"ice_dun02","name":"Ice Cave F2","explorationCost":140}],"spawns":[{"mobId":1777,"weight":44},{"mobId":1778,"weight":30},{"mobId":1775,"weight":26}],"countWeights":[{"count":1,"weight":35},{"count":2,"weight":40},{"count":3,"weight":25}],"worldMapPos":{"xPct":2.63,"yPct":42.8},"worldMapRect":{"xPct":0.5,"yPct":39.96,"wPct":4.25,"hPct":5.69}},
  ra_san01: {"id":"ra_san01","name":"Rachel Sanctuary F1","subtitle":"Santuário de Rachel — 1º Andar (Vanberk/Isilla)","isTown":false,"isDungeon":true,"parentMapId":"rachel","bgUrl":"./src/assets/images/ro_bg_abbey.jpg","minimapUrl":"./src/assets/maps/minimap_ra_san01.png","explorationGoal":700,"adjacentMaps":[{"id":"rachel","name":"Rachel","explorationCost":0},{"id":"ra_san02","name":"Rachel Sanctuary F2","explorationCost":150}],"spawns":[{"mobId":1771,"weight":36},{"mobId":1772,"weight":34},{"mobId":1773,"weight":20},{"mobId":1782,"weight":10}],"countWeights":[{"count":1,"weight":35},{"count":2,"weight":40},{"count":3,"weight":25}],"worldMapPos":{"xPct":6.88,"yPct":42.8},"worldMapRect":{"xPct":4.75,"yPct":39.96,"wPct":4.25,"hPct":5.69}},
  ra_san02: {"id":"ra_san02","name":"Rachel Sanctuary F2","subtitle":"Santuário de Rachel — 2º Andar (Hodremlin)","isTown":false,"isDungeon":true,"parentMapId":"rachel","bgUrl":"./src/assets/images/ro_bg_abbey.jpg","minimapUrl":"./src/assets/maps/minimap_ra_san02.png","explorationGoal":720,"adjacentMaps":[{"id":"ra_san01","name":"Rachel Sanctuary F1","explorationCost":140}],"spawns":[{"mobId":1773,"weight":38},{"mobId":1771,"weight":32},{"mobId":1772,"weight":30}],"countWeights":[{"count":1,"weight":35},{"count":2,"weight":40},{"count":3,"weight":25}],"worldMapPos":{"xPct":6.88,"yPct":42.8},"worldMapRect":{"xPct":4.75,"yPct":39.96,"wPct":4.25,"hPct":5.69}},
  veins: {"id":"veins","name":"Veins","subtitle":"Cidade do Cânion — Portal do Vulcão de Thor","isTown":true,"bgUrl":"./src/assets/images/ro_bg_morocc.jpg","minimapUrl":"./src/assets/maps/minimap_veins.png","explorationGoal":0,"adjacentMaps":[{"id":"ve_fild03","name":"Thor Volcano Foothills","explorationCost":130},{"id":"ve_fild07","name":"Veins Field 07","explorationCost":120},{"id":"rachel","name":"Rachel","explorationCost":0}],"spawns":[],"countWeights":[{"count":1,"weight":100}],"worldMapPos":{"xPct":6.88,"yPct":65.56},"worldMapRect":{"xPct":4.75,"yPct":62.72,"wPct":4.25,"hPct":5.69}},
  ve_fild01: {"id":"ve_fild01","name":"Veins Field 01","subtitle":"Desfiladeiro Norte de Veins","isTown":false,"bgUrl":"./src/assets/images/ro_bg_sograt_desert.jpg","minimapUrl":"./src/assets/maps/minimap_ve_fild01.png","explorationGoal":600,"adjacentMaps":[{"id":"ra_fild04","name":"Audhumbla Grassland South","explorationCost":120},{"id":"ve_fild03","name":"Thor Volcano Foothills","explorationCost":130},{"id":"ve_fild04","name":"Veins Field 04","explorationCost":120}],"spawns":[{"mobId":1781,"weight":32},{"mobId":1780,"weight":30},{"mobId":1784,"weight":22},{"mobId":1782,"weight":16}],"countWeights":[{"count":1,"weight":30},{"count":2,"weight":42},{"count":3,"weight":23},{"count":4,"weight":5}],"worldMapPos":{"xPct":2.63,"yPct":59.88},"worldMapRect":{"xPct":0.5,"yPct":57.03,"wPct":4.25,"hPct":5.69}},
  ve_fild03: {"id":"ve_fild03","name":"Thor Volcano Foothills","subtitle":"Encosta do Vulcão de Thor","isTown":false,"bgUrl":"./src/assets/images/ro_bg_sograt_desert.jpg","minimapUrl":"./src/assets/maps/minimap_ve_fild03.png","explorationGoal":620,"adjacentMaps":[{"id":"veins","name":"Veins","explorationCost":0},{"id":"ve_fild01","name":"Veins Field 01","explorationCost":120},{"id":"ra_fild05","name":"Audhumbla Grassland West","explorationCost":120},{"id":"thor_v01","name":"Thor Volcano F1","explorationCost":170}],"spawns":[{"mobId":1781,"weight":28},{"mobId":1780,"weight":26},{"mobId":1366,"weight":24},{"mobId":1837,"weight":22}],"countWeights":[{"count":1,"weight":30},{"count":2,"weight":42},{"count":3,"weight":23},{"count":4,"weight":5}],"worldMapPos":{"xPct":6.88,"yPct":59.88},"worldMapRect":{"xPct":4.75,"yPct":57.03,"wPct":4.25,"hPct":5.69}},
  ve_fild04: {"id":"ve_fild04","name":"Veins Field 04","subtitle":"Cânion Oeste de Veins (Drosera/Muscipular)","isTown":false,"bgUrl":"./src/assets/images/ro_bg_sograt_desert.jpg","minimapUrl":"./src/assets/maps/minimap_ve_fild04.png","explorationGoal":580,"adjacentMaps":[{"id":"ve_fild01","name":"Veins Field 01","explorationCost":120},{"id":"ve_fild07","name":"Veins Field 07","explorationCost":120}],"spawns":[{"mobId":1781,"weight":34},{"mobId":1780,"weight":32},{"mobId":1784,"weight":20},{"mobId":1629,"weight":14}],"countWeights":[{"count":1,"weight":30},{"count":2,"weight":42},{"count":3,"weight":23},{"count":4,"weight":5}],"worldMapPos":{"xPct":2.63,"yPct":65.56},"worldMapRect":{"xPct":0.5,"yPct":62.72,"wPct":4.25,"hPct":5.69}},
  ve_fild07: {"id":"ve_fild07","name":"Veins Field 07","subtitle":"Praia de Veins — Barco para Ilha Esquecida","isTown":false,"bgUrl":"./src/assets/images/ro_bg_sograt_desert.jpg","minimapUrl":"./src/assets/maps/minimap_ve_fild07.png","explorationGoal":580,"adjacentMaps":[{"id":"veins","name":"Veins","explorationCost":0},{"id":"ve_fild04","name":"Veins Field 04","explorationCost":120},{"id":"nameless_n","name":"Nameless Island","explorationCost":150}],"spawns":[{"mobId":1784,"weight":40},{"mobId":1781,"weight":24},{"mobId":1780,"weight":20},{"mobId":1629,"weight":16}],"countWeights":[{"count":1,"weight":30},{"count":2,"weight":42},{"count":3,"weight":23},{"count":4,"weight":5}],"worldMapPos":{"xPct":2.63,"yPct":71.27},"worldMapRect":{"xPct":0.5,"yPct":68.42,"wPct":4.25,"hPct":5.69}},
  thor_v01: {"id":"thor_v01","name":"Thor Volcano F1","subtitle":"Vulcão de Thor — 1º Andar (Kasa/Imp)","isTown":false,"isDungeon":true,"parentMapId":"ve_fild03","bgUrl":"./src/assets/images/ro_bg_orcsdun02.jpg","minimapUrl":"./src/assets/maps/minimap_thor_v01.png","explorationGoal":800,"adjacentMaps":[{"id":"ve_fild03","name":"Thor Volcano Foothills","explorationCost":0},{"id":"thor_v02","name":"Thor Volcano F2","explorationCost":170}],"spawns":[{"mobId":1833,"weight":40},{"mobId":1837,"weight":38},{"mobId":1831,"weight":22}],"countWeights":[{"count":1,"weight":35},{"count":2,"weight":40},{"count":3,"weight":25}],"worldMapPos":{"xPct":6.88,"yPct":59.88},"worldMapRect":{"xPct":4.75,"yPct":57.03,"wPct":4.25,"hPct":5.69}},
  thor_v02: {"id":"thor_v02","name":"Thor Volcano F2","subtitle":"Vulcão de Thor — 2º Andar","isTown":false,"isDungeon":true,"parentMapId":"ve_fild03","bgUrl":"./src/assets/images/ro_bg_orcsdun02.jpg","minimapUrl":"./src/assets/maps/minimap_thor_v02.png","explorationGoal":800,"adjacentMaps":[{"id":"thor_v01","name":"Thor Volcano F1","explorationCost":170},{"id":"thor_v03","name":"Thor Volcano F3","explorationCost":170}],"spawns":[{"mobId":1837,"weight":38},{"mobId":1833,"weight":36},{"mobId":1831,"weight":26}],"countWeights":[{"count":1,"weight":35},{"count":2,"weight":40},{"count":3,"weight":25}],"worldMapPos":{"xPct":6.88,"yPct":59.88},"worldMapRect":{"xPct":4.75,"yPct":57.03,"wPct":4.25,"hPct":5.69}},
  thor_v03: {"id":"thor_v03","name":"Thor Volcano F3","subtitle":"Vulcão de Thor — Cratera (Salamander)","isTown":false,"isDungeon":true,"parentMapId":"ve_fild03","bgUrl":"./src/assets/images/ro_bg_orcsdun02.jpg","minimapUrl":"./src/assets/maps/minimap_thor_v03.png","explorationGoal":800,"adjacentMaps":[{"id":"thor_v02","name":"Thor Volcano F2","explorationCost":170}],"spawns":[{"mobId":1831,"weight":42},{"mobId":1833,"weight":34},{"mobId":1837,"weight":24}],"countWeights":[{"count":1,"weight":35},{"count":2,"weight":40},{"count":3,"weight":25}],"worldMapPos":{"xPct":6.88,"yPct":59.88},"worldMapRect":{"xPct":4.75,"yPct":57.03,"wPct":4.25,"hPct":5.69}},
  nameless_n: {"id":"nameless_n","name":"Nameless Island","subtitle":"Ilha Esquecida — Noite Eterna (Ep 11.3)","isTown":false,"bgUrl":"./src/assets/images/ro_bg_nameless.jpg","minimapUrl":"./src/assets/maps/minimap_nameless_n.png","explorationGoal":720,"adjacentMaps":[{"id":"ve_fild07","name":"Veins Field 07","explorationCost":120},{"id":"abbey01","name":"Cursed Abbey F1","explorationCost":150}],"spawns":[{"mobId":1865,"weight":40},{"mobId":1867,"weight":34},{"mobId":1504,"weight":16},{"mobId":1505,"weight":10}],"countWeights":[{"count":1,"weight":30},{"count":2,"weight":42},{"count":3,"weight":23},{"count":4,"weight":5}],"worldMapPos":{"xPct":6.88,"yPct":71.27},"worldMapRect":{"xPct":4.75,"yPct":68.42,"wPct":4.25,"hPct":5.69}},
  abbey01: {"id":"abbey01","name":"Cursed Abbey F1","subtitle":"Monastério Amaldiçoado — 1º Andar","isTown":false,"isDungeon":true,"parentMapId":"nameless_n","bgUrl":"./src/assets/images/ro_bg_abbey.jpg","minimapUrl":"./src/assets/maps/minimap_abbey01.png","explorationGoal":740,"adjacentMaps":[{"id":"nameless_n","name":"Nameless Island","explorationCost":0},{"id":"abbey02","name":"Cursed Abbey F2","explorationCost":170}],"spawns":[{"mobId":1865,"weight":42},{"mobId":1867,"weight":38},{"mobId":1505,"weight":20}],"countWeights":[{"count":1,"weight":35},{"count":2,"weight":40},{"count":3,"weight":25}],"worldMapPos":{"xPct":6.88,"yPct":71.27},"worldMapRect":{"xPct":4.75,"yPct":68.42,"wPct":4.25,"hPct":5.69}},
  abbey02: {"id":"abbey02","name":"Cursed Abbey F2","subtitle":"Monastério Amaldiçoado — 2º Andar (Bispo Decadente)","isTown":false,"isDungeon":true,"parentMapId":"nameless_n","bgUrl":"./src/assets/images/ro_bg_abbey.jpg","minimapUrl":"./src/assets/maps/minimap_abbey02.png","explorationGoal":820,"adjacentMaps":[{"id":"abbey01","name":"Cursed Abbey F1","explorationCost":150},{"id":"abbey03","name":"Cursed Abbey F3","explorationCost":160}],"spawns":[{"mobId":1865,"weight":32},{"mobId":1867,"weight":34},{"mobId":1870,"weight":30},{"mobId":1871,"weight":4}],"countWeights":[{"count":1,"weight":35},{"count":2,"weight":40},{"count":3,"weight":25}],"worldMapPos":{"xPct":6.88,"yPct":71.27},"worldMapRect":{"xPct":4.75,"yPct":68.42,"wPct":4.25,"hPct":5.69}},
  abbey03: {"id":"abbey03","name":"Cursed Abbey F3","subtitle":"Monastério Amaldiçoado — 3º Andar (Necromancer)","isTown":false,"isDungeon":true,"parentMapId":"nameless_n","bgUrl":"./src/assets/images/ro_bg_abbey.jpg","minimapUrl":"./src/assets/maps/minimap_abbey03.png","explorationGoal":780,"adjacentMaps":[{"id":"abbey02","name":"Cursed Abbey F2","explorationCost":170}],"spawns":[{"mobId":1870,"weight":46},{"mobId":1867,"weight":34},{"mobId":1865,"weight":20}],"countWeights":[{"count":1,"weight":35},{"count":2,"weight":40},{"count":3,"weight":25}],"worldMapPos":{"xPct":6.88,"yPct":71.27},"worldMapRect":{"xPct":4.75,"yPct":68.42,"wPct":4.25,"hPct":5.69}},
};

export const EP11_ADJACENCY_PATCHES: Record<string, { id: string; name: string; explorationCost: number }[]> = {
  "prt_fild01": [
    {
      "id": "prt_maze01",
      "name": "Labyrinth Forest F1",
      "explorationCost": 90
    }
  ],
  "mjolnir_02": [
    {
      "id": "mjo_dun01",
      "name": "Mjolnir Dead Pit F1",
      "explorationCost": 60
    }
  ],
  "geffen": [
    {
      "id": "gef_dun00",
      "name": "Geffen Dungeon F1",
      "explorationCost": 60
    }
  ],
  "gef_fild06": [
    {
      "id": "glast_01",
      "name": "Glast Heim",
      "explorationCost": 120
    }
  ],
  "morocc": [
    {
      "id": "moc_ruins",
      "name": "Morroc Ruins",
      "explorationCost": 90
    }
  ],
  "moc_fild07": [
    {
      "id": "moc_ruins",
      "name": "Morroc Ruins",
      "explorationCost": 90
    }
  ],
  "moc_fild19": [
    {
      "id": "moc_ruins",
      "name": "Morroc Ruins",
      "explorationCost": 90
    },
    {
      "id": "in_sphinx1",
      "name": "Sphinx F1",
      "explorationCost": 90
    }
  ],
  "moc_fild15": [
    {
      "id": "anthell01",
      "name": "Ant Hell F1",
      "explorationCost": 70
    }
  ],
  "payon": [
    {
      "id": "pay_arche",
      "name": "Payon Archer Village",
      "explorationCost": 0
    }
  ],
  "pay_fild03": [
    {
      "id": "alberta",
      "name": "Alberta",
      "explorationCost": 0
    }
  ],
  "izlude": [
    {
      "id": "jawaii",
      "name": "Jawaii",
      "explorationCost": 0
    },
    {
      "id": "yuno",
      "name": "Juno (Yuno)",
      "explorationCost": 0
    }
  ],
  "mjolnir_12": [
    {
      "id": "aldebaran",
      "name": "Al De Baran",
      "explorationCost": 0
    }
  ],
  "moc_fild18": [
    {
      "id": "cmd_fild08",
      "name": "Fortress Saint Darmain East",
      "explorationCost": 90
    }
  ],
  "moc_fild12": [
    {
      "id": "cmd_fild09",
      "name": "Fortress Saint Darmain South",
      "explorationCost": 90
    }
  ]
};

export const EP11_KAFRA_TELEPORTS: Record<string, KafraTeleportDest[]> = {
  "pay_arche": [
    {
      "mapId": "payon",
      "name": "Payon",
      "subtitle": "Vila da Montanha",
      "zenyCost": 600
    },
    {
      "mapId": "prontera",
      "name": "Prontera",
      "subtitle": "Capital de Rune-Midgarts",
      "zenyCost": 1200
    },
    {
      "mapId": "alberta",
      "name": "Alberta",
      "subtitle": "Cidade Portuária",
      "zenyCost": 1200
    },
    {
      "mapId": "morocc",
      "name": "Morroc",
      "subtitle": "Oásis do Deserto",
      "zenyCost": 1200
    }
  ],
  "alberta": [
    {
      "mapId": "prontera",
      "name": "Prontera",
      "subtitle": "Capital de Rune-Midgarts",
      "zenyCost": 1800
    },
    {
      "mapId": "payon",
      "name": "Payon",
      "subtitle": "Vila dos Arqueiros",
      "zenyCost": 1200
    },
    {
      "mapId": "morocc",
      "name": "Morroc",
      "subtitle": "Oásis do Deserto",
      "zenyCost": 1800
    },
    {
      "mapId": "izlude",
      "name": "Izlude",
      "subtitle": "Porto de Rune-Midgarts",
      "zenyCost": 1800
    },
    {
      "mapId": "amatsu",
      "name": "Amatsu (Navio)",
      "subtitle": "Ilha das Cerejeiras",
      "zenyCost": 5000
    },
    {
      "mapId": "gonryun",
      "name": "Gonryun (Navio)",
      "subtitle": "Ilha Flutuante de Kunlun",
      "zenyCost": 5000
    },
    {
      "mapId": "louyang",
      "name": "Louyang (Navio)",
      "subtitle": "Cidade Imperial",
      "zenyCost": 5000
    },
    {
      "mapId": "ayothaya",
      "name": "Ayothaya (Navio)",
      "subtitle": "Vila dos Templos",
      "zenyCost": 5000
    }
  ],
  "jawaii": [
    {
      "mapId": "izlude",
      "name": "Izlude",
      "subtitle": "Retorno ao Continente",
      "zenyCost": 1200
    },
    {
      "mapId": "alberta",
      "name": "Alberta",
      "subtitle": "Cidade Portuária",
      "zenyCost": 1800
    },
    {
      "mapId": "prontera",
      "name": "Prontera",
      "subtitle": "Capital de Rune-Midgarts",
      "zenyCost": 1800
    }
  ],
  "aldebaran": [
    {
      "mapId": "prontera",
      "name": "Prontera",
      "subtitle": "Capital de Rune-Midgarts",
      "zenyCost": 1800
    },
    {
      "mapId": "geffen",
      "name": "Geffen",
      "subtitle": "Cidade da Magia",
      "zenyCost": 1200
    },
    {
      "mapId": "yuno",
      "name": "Juno (Yuno)",
      "subtitle": "Capital de Schwaltzvalt",
      "zenyCost": 1200
    },
    {
      "mapId": "xmas",
      "name": "Lutie",
      "subtitle": "Vila da Neve",
      "zenyCost": 1200
    },
    {
      "mapId": "izlude",
      "name": "Izlude",
      "subtitle": "Cidade Satélite",
      "zenyCost": 1800
    }
  ],
  "xmas": [
    {
      "mapId": "aldebaran",
      "name": "Al De Baran",
      "subtitle": "Cidade dos Canais",
      "zenyCost": 1200
    },
    {
      "mapId": "prontera",
      "name": "Prontera",
      "subtitle": "Capital de Rune-Midgarts",
      "zenyCost": 2200
    },
    {
      "mapId": "yuno",
      "name": "Juno (Yuno)",
      "subtitle": "Capital de Schwaltzvalt",
      "zenyCost": 1800
    }
  ],
  "comodo": [
    {
      "mapId": "morocc",
      "name": "Morroc",
      "subtitle": "Deserto de Sograt",
      "zenyCost": 1800
    },
    {
      "mapId": "umbala",
      "name": "Umbala",
      "subtitle": "Vila da Floresta",
      "zenyCost": 1800
    },
    {
      "mapId": "prontera",
      "name": "Prontera",
      "subtitle": "Capital de Rune-Midgarts",
      "zenyCost": 2400
    },
    {
      "mapId": "alberta",
      "name": "Alberta",
      "subtitle": "Cidade Portuária",
      "zenyCost": 1800
    }
  ],
  "umbala": [
    {
      "mapId": "comodo",
      "name": "Comodo",
      "subtitle": "Cidade Tropical",
      "zenyCost": 1800
    },
    {
      "mapId": "niflheim",
      "name": "Niflheim",
      "subtitle": "Cidade dos Mortos",
      "zenyCost": 2400
    },
    {
      "mapId": "morocc",
      "name": "Morroc",
      "subtitle": "Deserto de Sograt",
      "zenyCost": 2400
    }
  ],
  "niflheim": [
    {
      "mapId": "umbala",
      "name": "Umbala",
      "subtitle": "Vila da Floresta",
      "zenyCost": 1800
    },
    {
      "mapId": "prontera",
      "name": "Prontera",
      "subtitle": "Capital de Rune-Midgarts",
      "zenyCost": 3000
    },
    {
      "mapId": "geffen",
      "name": "Geffen",
      "subtitle": "Cidade da Magia",
      "zenyCost": 2400
    }
  ],
  "yuno": [
    {
      "mapId": "aldebaran",
      "name": "Al De Baran",
      "subtitle": "Cidade dos Canais",
      "zenyCost": 1200
    },
    {
      "mapId": "einbroch",
      "name": "Einbroch (Aeroplano)",
      "subtitle": "Cidade do Aço",
      "zenyCost": 1200
    },
    {
      "mapId": "lighthalzen",
      "name": "Lighthalzen (Aeroplano)",
      "subtitle": "Cidade da Rekenber",
      "zenyCost": 1200
    },
    {
      "mapId": "hugel",
      "name": "Hugel (Aeroplano)",
      "subtitle": "Vila Litorânea",
      "zenyCost": 1200
    },
    {
      "mapId": "rachel",
      "name": "Rachel (Aeroplano)",
      "subtitle": "Capital de Arunafeltz",
      "zenyCost": 1800
    },
    {
      "mapId": "izlude",
      "name": "Izlude (Aeroplano)",
      "subtitle": "Reino de Rune-Midgarts",
      "zenyCost": 1800
    }
  ],
  "einbroch": [
    {
      "mapId": "yuno",
      "name": "Juno (Aeroplano)",
      "subtitle": "Capital de Schwaltzvalt",
      "zenyCost": 1200
    },
    {
      "mapId": "einbech",
      "name": "Einbech (Trem)",
      "subtitle": "Vila Mineradora",
      "zenyCost": 600
    },
    {
      "mapId": "lighthalzen",
      "name": "Lighthalzen (Aeroplano)",
      "subtitle": "Cidade da Rekenber",
      "zenyCost": 1200
    },
    {
      "mapId": "hugel",
      "name": "Hugel (Aeroplano)",
      "subtitle": "Vila Litorânea",
      "zenyCost": 1800
    }
  ],
  "einbech": [
    {
      "mapId": "einbroch",
      "name": "Einbroch (Trem)",
      "subtitle": "Cidade do Aço",
      "zenyCost": 600
    },
    {
      "mapId": "yuno",
      "name": "Juno (Yuno)",
      "subtitle": "Capital de Schwaltzvalt",
      "zenyCost": 1800
    },
    {
      "mapId": "lighthalzen",
      "name": "Lighthalzen",
      "subtitle": "Cidade da Rekenber",
      "zenyCost": 1800
    }
  ],
  "lighthalzen": [
    {
      "mapId": "yuno",
      "name": "Juno (Aeroplano)",
      "subtitle": "Capital de Schwaltzvalt",
      "zenyCost": 1200
    },
    {
      "mapId": "einbroch",
      "name": "Einbroch (Aeroplano)",
      "subtitle": "Cidade do Aço",
      "zenyCost": 1200
    },
    {
      "mapId": "rachel",
      "name": "Rachel (Aeroplano)",
      "subtitle": "Capital de Arunafeltz",
      "zenyCost": 1800
    },
    {
      "mapId": "hugel",
      "name": "Hugel (Aeroplano)",
      "subtitle": "Vila Litorânea",
      "zenyCost": 1800
    }
  ],
  "hugel": [
    {
      "mapId": "yuno",
      "name": "Juno (Aeroplano)",
      "subtitle": "Capital de Schwaltzvalt",
      "zenyCost": 1200
    },
    {
      "mapId": "einbroch",
      "name": "Einbroch (Aeroplano)",
      "subtitle": "Cidade do Aço",
      "zenyCost": 1800
    },
    {
      "mapId": "lighthalzen",
      "name": "Lighthalzen (Aeroplano)",
      "subtitle": "Cidade da Rekenber",
      "zenyCost": 1800
    },
    {
      "mapId": "aldebaran",
      "name": "Al De Baran",
      "subtitle": "Cidade dos Canais",
      "zenyCost": 2200
    }
  ],
  "amatsu": [
    {
      "mapId": "alberta",
      "name": "Alberta (Navio)",
      "subtitle": "Retorno a Rune-Midgarts",
      "zenyCost": 1800
    },
    {
      "mapId": "gonryun",
      "name": "Gonryun",
      "subtitle": "Ilha de Kunlun",
      "zenyCost": 2400
    },
    {
      "mapId": "louyang",
      "name": "Louyang",
      "subtitle": "Cidade Imperial",
      "zenyCost": 2400
    },
    {
      "mapId": "ayothaya",
      "name": "Ayothaya",
      "subtitle": "Vila dos Templos",
      "zenyCost": 2400
    }
  ],
  "gonryun": [
    {
      "mapId": "alberta",
      "name": "Alberta (Navio)",
      "subtitle": "Retorno a Rune-Midgarts",
      "zenyCost": 1800
    },
    {
      "mapId": "amatsu",
      "name": "Amatsu",
      "subtitle": "Ilha das Cerejeiras",
      "zenyCost": 2400
    },
    {
      "mapId": "louyang",
      "name": "Louyang",
      "subtitle": "Cidade Imperial",
      "zenyCost": 2400
    },
    {
      "mapId": "ayothaya",
      "name": "Ayothaya",
      "subtitle": "Vila dos Templos",
      "zenyCost": 2400
    }
  ],
  "louyang": [
    {
      "mapId": "alberta",
      "name": "Alberta (Navio)",
      "subtitle": "Retorno a Rune-Midgarts",
      "zenyCost": 1800
    },
    {
      "mapId": "amatsu",
      "name": "Amatsu",
      "subtitle": "Ilha das Cerejeiras",
      "zenyCost": 2400
    },
    {
      "mapId": "gonryun",
      "name": "Gonryun",
      "subtitle": "Ilha de Kunlun",
      "zenyCost": 2400
    },
    {
      "mapId": "ayothaya",
      "name": "Ayothaya",
      "subtitle": "Vila dos Templos",
      "zenyCost": 2400
    }
  ],
  "ayothaya": [
    {
      "mapId": "alberta",
      "name": "Alberta (Navio)",
      "subtitle": "Retorno a Rune-Midgarts",
      "zenyCost": 1800
    },
    {
      "mapId": "amatsu",
      "name": "Amatsu",
      "subtitle": "Ilha das Cerejeiras",
      "zenyCost": 2400
    },
    {
      "mapId": "louyang",
      "name": "Louyang",
      "subtitle": "Cidade Imperial",
      "zenyCost": 2400
    },
    {
      "mapId": "gonryun",
      "name": "Gonryun",
      "subtitle": "Ilha de Kunlun",
      "zenyCost": 2400
    }
  ],
  "rachel": [
    {
      "mapId": "yuno",
      "name": "Juno (Aeroplano)",
      "subtitle": "Capital de Schwaltzvalt",
      "zenyCost": 1800
    },
    {
      "mapId": "veins",
      "name": "Veins",
      "subtitle": "Cidade do Cânion",
      "zenyCost": 1200
    },
    {
      "mapId": "lighthalzen",
      "name": "Lighthalzen (Aeroplano)",
      "subtitle": "Cidade da Rekenber",
      "zenyCost": 1800
    },
    {
      "mapId": "prontera",
      "name": "Prontera",
      "subtitle": "Capital de Rune-Midgarts",
      "zenyCost": 3000
    }
  ],
  "veins": [
    {
      "mapId": "rachel",
      "name": "Rachel",
      "subtitle": "Capital de Arunafeltz",
      "zenyCost": 1200
    },
    {
      "mapId": "yuno",
      "name": "Juno (Aeroplano)",
      "subtitle": "Capital de Schwaltzvalt",
      "zenyCost": 2200
    },
    {
      "mapId": "prontera",
      "name": "Prontera",
      "subtitle": "Capital de Rune-Midgarts",
      "zenyCost": 3200
    }
  ]
};

export function buildEp11TownNpcs(mapId: string, townName: string): TownNpcDef[] {
  const isHighTier = ['yuno','einbroch','einbech','lighthalzen','hugel','rachel','veins','niflheim'].includes(mapId);

  let weaponRole = 'Armas Regionais, Flechas, Espadas, Machados, Cajados e Arcos';
  let weaponGreeting = `Forjaria local de ${townName}! Confira nosso arsenal clássico pré-renewal.`;
  let weaponShopItemIds: number[];

  if (mapId === 'alberta') {
    weaponRole = 'Linha Completa de Machados de Mercador, Maças, Espadas e Adagas';
    weaponGreeting =
      'Bem-vindo à Forjaria Portuária de Alberta, lar da Guilda dos Mercadores! Vendemos a linha completa de Machados (Axe, Battle Axe, Hammer, Buster e Two-Handed Axe) e Maças!';
    weaponShopItemIds = [
      1301, 1351, 1355, 1358, 1360,
      1501, 1504, 1508, 1511, 1517,
      1101, 1104, 1107,
      1201, 1204, 1207,
      1750, 1770, 1751,
    ];
  } else if (mapId === 'pay_arche') {
    weaponRole = 'Linha Completa de Arcos e Flechas Elementais';
    weaponGreeting =
      'Vila dos Arqueiros de Payon! Todos os arcos clássicos (até Gakkung e Hunter Bow) e flechas para caçar nas cavernas.';
    weaponShopItemIds = [
      1750, 1770, 1751, 1752, 1753, 1755, 1756,
      1701, 1704, 1707, 1710, 1713, 1714, 1718,
      1201, 1204, 1207,
    ];
  } else if (mapId === 'comodo') {
    weaponRole = 'Instrumentos de Bardo, Chicotes de Odalisca, Katars, Adagas e Arcos';
    weaponGreeting =
      'Comodo, a cidade da música e da dança! Confira Violinos, Alaúdes, Chicotes, Katars e Adagas do litoral.';
    weaponShopItemIds = [
      1901, 1905, 1950, 1954,
      1251, 1253, 1213, 1216, 1219,
      1707, 1710, 1713, 1714,
      1750, 1770, 1751, 1752, 1753,
    ];
  } else if (mapId === 'aldebaran') {
    weaponRole = 'Machados de Alquimista/Mercador, Maças, Livros, Soqueiras e Espadas';
    weaponGreeting =
      'Forjaria dos Canais de Al De Baran! Machados, maças, livros arcanos, soqueiras de monge e espadas de alta qualidade.';
    weaponShopItemIds = [
      1301, 1351, 1355, 1358, 1360,
      1508, 1511, 1517, 1520,
      1550, 1551, 1607, 1610,
      1801, 1803, 1807,
      1107, 1120, 1154,
      1750, 1770, 1751,
    ];
  } else if (mapId === 'einbroch' || mapId === 'einbech') {
    weaponRole = 'Forja Industrial: Machados Pesados, Espadas 2M, Lanças e Maças';
    weaponGreeting =
      `Aço forjado na República de Schwaltzvalt! Em ${townName}, sede dos Ferreiros, você encontra todos os Machados, Espadas de 2 Mãos, Lanças e Maças pesadas.`;
    weaponShopItemIds = [
      1301, 1351, 1355, 1358, 1360,
      1120, 1154, 1157, 1160, 1163,
      1451, 1455, 1460, 1410,
      1508, 1511, 1517, 1520,
      1216, 1219, 1222,
      1750, 1770, 1751, 1752, 1753,
    ];
  } else if (mapId === 'yuno') {
    weaponRole = 'Arsenal da Capital: Livros, Cajados, Espadas 2M, Machados, Katars e Arcos';
    weaponGreeting =
      'Forjaria da Capital Flutuante de Juno! Equipamentos de alto nível para Sábios, Bruxos, Cavaleiros, Ferreiros e Caçadores.';
    weaponShopItemIds = [
      1550, 1551, 1607, 1610, 1611, 1616,
      1120, 1157, 1160, 1163,
      1455, 1460, 1410,
      1358, 1360,
      1219, 1222, 1251, 1253,
      1713, 1714, 1718,
      1803, 1807,
      1750, 1770, 1751, 1752, 1753,
    ];
  } else if (isHighTier) {
    weaponShopItemIds = [
      1750, 1770, 1751, 1752, 1753,
      1120, 1157, 1160, 1163,
      1216, 1219, 1222, 1251, 1253,
      1355, 1358, 1360,
      1455, 1460, 1410,
      1517, 1520, 1550, 1551,
      1610, 1616,
      1713, 1714, 1718,
      1807, 1905, 1954,
    ];
  } else {
    weaponShopItemIds = [
      1750, 1770, 1751, 1752,
      1107, 1116, 1120, 1151, 1154,
      1207, 1213, 1216,
      1301, 1351, 1355,
      1407, 1451, 1455,
      1504, 1508, 1511,
      1604, 1607,
      1704, 1707, 1710,
      1803,
    ];
  }

  return [
    {
      id: 'kafra',
      name: ['yuno','einbroch','einbech','lighthalzen','hugel','rachel','veins'].includes(mapId) ? 'Cool Event / Kafra' : 'Kafra Employee',
      role: 'Save Point • Armazém (40z) • Teleporte / Aeroplano',
      greeting: `Bem-vindo a ${townName}! Guarde seus itens no Armazém, salve seu ponto de retorno ou viaje para outras cidades de Midgard.`,
      spriteUrl: './src/assets/npcs/npc_kafra.png',
    },
    {
      id: 'tool_dealer',
      name: 'Tool Dealer',
      role: 'Poções, Gemas, Concentração, Despertar, Berserk e Asas',
      greeting: `Suprimentos essenciais de ${townName}! Abasteça poções, asas, gemas e poções de velocidade de ataque.`,
      spriteUrl: './src/assets/npcs/npc_tool_dealer.png',
      shopItemIds: isHighTier ? [502,503,504,505,506,717,720,645,656,657,601,602,611,1750,1770,1751,1752] : [501,502,503,504,505,506,717,720,645,656,601,602,611,1750,1770,1751],
    },
    {
      id: 'weapon_dealer',
      name: 'Weapon Dealer',
      role: weaponRole,
      greeting: weaponGreeting,
      spriteUrl: './src/assets/npcs/npc_weapon_dealer.png',
      shopItemIds: weaponShopItemIds,
    },
    {
      id: 'armor_dealer',
      name: 'Armor Dealer',
      role: 'Armaduras, Escudos, Capas, Botas e Equipamentos',
      greeting: `Proteção de qualidade em ${townName}! Armaduras, escudos, botas e capas para enfrentar dungeons difíceis.`,
      spriteUrl: './src/assets/npcs/npc_armor_dealer.png',
      shopItemIds: isHighTier ? [2103,2105,2107,2228,2232,2309,2312,2314,2316,2321,2328,2330,2332,2335,2403,2405,2503,2505,2606,2628] : [2101,2103,2211,2212,2218,2226,2303,2305,2307,2309,2321,2328,2401,2403,2501,2503,2606,2628],
    },
    {
      id: 'refiner',
      name: `Ferreiro de ${townName}`,
      role: 'Refino de Equipamentos (+1~+10) • Minérios & Purificação',
      greeting: `Forjaria oficial de ${townName}! Aprimore suas armas e armaduras até +10 ou purifique Oridecon e Elunium.`,
      spriteUrl: './src/assets/npcs/npc_refiner.png',
    },
  ];
}
