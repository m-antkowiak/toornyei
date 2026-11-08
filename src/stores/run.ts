import { reactive, ref, computed } from 'vue'
import { defineStore, acceptHMRUpdate } from 'pinia'
import {
  createFight,
  advanceFight,
  predictFightOutcome,
  regeneratedHp,
  type FightState,
  type FightCombatant,
  type FightOutcome,
  type CombatantStats,
} from '@/domain/fight'
import { applyTraits } from '@/domain/trait'
import {
  createBracket,
  liveMatches,
  didResolveMatch,
  CHAMPION_SLOT,
  type Bracket,
  type BracketCombatant,
} from '@/domain/ecosystem'
import { ENEMY_CATALOG } from '@/domain/catalog'
import { experienceReward } from '@/domain/experience'
import { goldReward } from '@/domain/gold'
import { applyChampionUpgrades } from '@/domain/championUpgrade'
import { applyPassiveGrowth } from '@/domain/passiveGrowth'
import { ladderLevelStats } from '@/domain/ladderLevel'
import { modifyCombatStats, rewardScale } from '@/domain/matchModifier'
import { useMatchModifierStore } from '@/stores/matchModifier'
import { useProgressionStore } from '@/stores/progression'
import { useSetupStore, BRACKET_LEVELS } from '@/stores/setup'

const TICK_INTERVAL_MS = 20
const FIGHT_COOLDOWN_MS = 1000

const CHAMPION_BASE_STATS: CombatantStats = { attackSpeed: 1, damage: 20, hp: 200, regen: 0 }

export type RunStatus = 'setup' | 'active' | 'defeated' | 'victorious'

function createChampion(): BracketCombatant {
  return reactive({
    baseStats: { ...CHAMPION_BASE_STATS },
    traits: [],
    experienceValue: 0,
    goldValue: 0,
  })
}

function combatantStats(combatant: BracketCombatant): CombatantStats {
  return applyTraits(combatant.baseStats, combatant.traits)
}

export const useRunStore = defineStore('run', () => {
  const progression = useProgressionStore()
  const setup = useSetupStore()
  const modifiers = useMatchModifierStore()

  const champion = createChampion()
  const bracket = ref<Bracket | undefined>(undefined)
  const roundIndex = ref(0)
  const runStatus = ref<RunStatus>('setup')

  const fight = ref<FightState | undefined>(undefined)
  const outcome = ref<FightOutcome | undefined>(undefined)
  const carriedChampionHp = ref<number>()

  const isRunning = ref(false)
  const cooldownRemainingMs = ref(0)
  let intervalId: ReturnType<typeof setInterval> | undefined
  let lastTickAt = 0

  function catalogIndexOfSlot(slot: number): number {
    return ENEMY_CATALOG.findIndex((type) => type.id === setup.placement[slot - 1])
  }

  function createEnemies(): BracketCombatant[] | undefined {
    const built = setup.buildCombatants()
    if (!built) return undefined
    return built.map((combatant, index) => {
      const persisted = progression.enemyProgress[catalogIndexOfSlot(index + 1)]!
      return reactive({
        baseStats: ladderLevelStats(persisted.baseStats, progression.ladderLevel),
        traits: combatant.traits,
        experienceValue: persisted.experienceValue,
        goldValue: persisted.goldValue,
      })
    })
  }

  const championMatch = computed(() =>
    bracket.value
      ? liveMatches(bracket.value).find((match) => match.first === CHAMPION_SLOT)
      : undefined,
  )
  const championMatchEffects = computed(() =>
    championMatch.value ? modifiers.effectsAt(championMatch.value) : [],
  )
  const championGrownStats = computed(() => {
    const bought = applyChampionUpgrades(combatantStats(champion), progression.championUpgrades)
    return applyPassiveGrowth(bought, progression.passiveGrowth)
  })
  const championStats = computed(() =>
    modifyCombatStats(championGrownStats.value, championMatchEffects.value, true),
  )
  const currentEnemy = computed(() =>
    championMatch.value ? bracket.value!.combatants[championMatch.value.second] : undefined,
  )
  const currentEnemyStats = computed(() =>
    currentEnemy.value
      ? modifyCombatStats(combatantStats(currentEnemy.value), championMatchEffects.value, false)
      : undefined,
  )
  const rewardLevel = computed(() => roundIndex.value + progression.ladderLevel)
  const currentEnemyRewards = computed(() =>
    currentEnemy.value
      ? {
          experience: experienceReward(
            currentEnemy.value.experienceValue *
              rewardScale(championMatchEffects.value, 'experienceValue', false),
            rewardLevel.value,
          ),
          gold: goldReward(
            currentEnemy.value.goldValue *
              rewardScale(championMatchEffects.value, 'goldValue', false),
            rewardLevel.value,
          ),
        }
      : undefined,
  )

  function stopTicking() {
    if (intervalId === undefined) return
    clearInterval(intervalId)
    intervalId = undefined
    isRunning.value = false
  }

  function resolveEnemyDuels() {
    if (!bracket.value) return
    for (;;) {
      const match = liveMatches(bracket.value).find(
        (candidate) => candidate.first !== CHAMPION_SLOT,
      )
      if (!match) return
      const effects = modifiers.effectsAt(match)
      const outcome = predictFightOutcome(
        modifyCombatStats(combatantStats(bracket.value.combatants[match.first]!), effects, false),
        modifyCombatStats(combatantStats(bracket.value.combatants[match.second]!), effects, false),
      )
      didResolveMatch(bracket.value, match.round, match.index, outcome, effects)
    }
  }

  function endRun(status: 'defeated' | 'victorious') {
    runStatus.value = status
    stopTicking()
    if (status === 'defeated') modifiers.drawOffer()
  }

  function resolveFightOutcome(result: FightOutcome) {
    outcome.value = result

    if (result === 'enemy') {
      endRun('defeated')
      return
    }

    const match = championMatch.value!
    const defeatedEnemy = bracket.value!.combatants[match.second]!
    const effects = championMatchEffects.value
    progression.recordEnemyDefeat(catalogIndexOfSlot(match.second))
    progression.grantExperience(
      experienceReward(
        defeatedEnemy.experienceValue * rewardScale(effects, 'experienceValue', false),
        rewardLevel.value,
      ),
    )
    progression.grantGold(
      goldReward(
        defeatedEnemy.goldValue * rewardScale(effects, 'goldValue', false),
        rewardLevel.value,
      ),
    )
    carriedChampionHp.value = fight.value!.champion.currentHp
    didResolveMatch(bracket.value!, match.round, match.index, 'champion', effects)

    if (roundIndex.value < BRACKET_LEVELS - 1) {
      roundIndex.value += 1
      cooldownRemainingMs.value = FIGHT_COOLDOWN_MS
    } else {
      endRun('victorious')
    }
  }

  function didBeginFight(): boolean {
    if (!currentEnemyStats.value) return false
    outcome.value = undefined
    fight.value = createFight(
      championStats.value,
      currentEnemyStats.value,
      carriedChampionHp.value ?? championStats.value.hp,
    )
    return true
  }

  function regenerateBetweenFights(elapsedMs: number) {
    const current = carriedChampionHp.value ?? championStats.value.hp
    const gained = regeneratedHp(championStats.value, current, elapsedMs)
    if (gained <= 0) return
    carriedChampionHp.value = current + gained
    progression.grantPassiveActions({ damageDealt: 0, damageTaken: 0, hpRegenerated: gained })
  }

  function tick() {
    const now = Date.now()
    const elapsedMs = now - lastTickAt
    lastTickAt = now

    if (cooldownRemainingMs.value > 0) {
      regenerateBetweenFights(elapsedMs)
      cooldownRemainingMs.value -= elapsedMs
      if (cooldownRemainingMs.value <= 0) {
        cooldownRemainingMs.value = 0
        fight.value = undefined
        didBeginFight()
      }
      return
    }

    if (!fight.value) {
      didBeginFight()
      return
    }
    const talliedBefore = { ...fight.value.tally }
    advanceFight(fight.value, elapsedMs)
    const talliedAfter = fight.value.tally
    progression.grantPassiveActions({
      damageDealt: talliedAfter.damageDealt - talliedBefore.damageDealt,
      damageTaken: talliedAfter.damageTaken - talliedBefore.damageTaken,
      hpRegenerated: talliedAfter.hpRegenerated - talliedBefore.hpRegenerated,
    })
    if (fight.value.outcome !== undefined) {
      resolveFightOutcome(fight.value.outcome)
    }
  }

  function didBeginRun(): boolean {
    const enemies = createEnemies()
    if (!enemies) return false

    stopTicking()
    modifiers.clearOffer()
    bracket.value = createBracket([champion, ...enemies])
    resolveEnemyDuels()
    carriedChampionHp.value = undefined
    roundIndex.value = 0
    cooldownRemainingMs.value = 0
    fight.value = undefined
    outcome.value = undefined
    setup.lockPlacement()
    runStatus.value = 'active'

    didBeginFight()
    lastTickAt = Date.now()
    isRunning.value = true
    intervalId = setInterval(tick, TICK_INTERVAL_MS)
    return true
  }

  function resetToSetup() {
    stopTicking()
    Object.assign(champion, createChampion())
    bracket.value = undefined
    carriedChampionHp.value = undefined
    roundIndex.value = 0
    cooldownRemainingMs.value = 0
    fight.value = undefined
    outcome.value = undefined
    setup.unlockPlacement()
    runStatus.value = 'setup'
  }

  const isRunOver = computed(
    () => runStatus.value === 'defeated' || runStatus.value === 'victorious',
  )

  function commitToFight() {
    if (runStatus.value !== 'setup' || isRunning.value) return
    didBeginRun()
  }

  function restart() {
    if (!isRunOver.value) return
    Object.assign(champion, createChampion())
    didBeginRun()
  }

  function edit() {
    if (!isRunOver.value) return
    resetToSetup()
  }

  function prestige() {
    if (runStatus.value !== 'victorious') return
    progression.didPrestige()
    modifiers.clearPlaced()
    modifiers.drawOffer()
    resetToSetup()
  }

  function upgradeCostOf(index: number): number {
    return progression.upgradeCostOf(index)
  }

  function didPurchaseEnemyUpgrade(index: number): boolean {
    return progression.didPurchaseEnemyUpgrade(index)
  }

  const championHp = computed(() => {
    if (fight.value && cooldownRemainingMs.value <= 0) return fight.value.champion.currentHp
    return Math.min(carriedChampionHp.value ?? championStats.value.hp, championStats.value.hp)
  })
  const enemyHp = computed(() => fight.value?.enemy.currentHp ?? currentEnemyStats.value?.hp ?? 0)
  const cooldownProgress = computed(() =>
    cooldownRemainingMs.value > 0 ? 1 - cooldownRemainingMs.value / FIGHT_COOLDOWN_MS : 0,
  )
  const isFighting = computed(() => fight.value !== undefined && fight.value.outcome === undefined)

  function attackProgressOf(getCombatant: () => FightCombatant | undefined) {
    return computed(() => {
      const combatant = getCombatant()
      if (!combatant) return 0
      const intervalMs = 1000 / combatant.attackSpeed
      return 1 - combatant.timeUntilNextAttackMs / intervalMs
    })
  }

  const championAttackProgress = attackProgressOf(() => fight.value?.champion)
  const enemyAttackProgress = attackProgressOf(() => fight.value?.enemy)

  return {
    champion,
    championStats,
    bracket,
    roundIndex,
    runStatus,
    isRunOver,
    currentEnemy,
    currentEnemyStats,
    currentEnemyRewards,
    outcome,
    championHp,
    enemyHp,
    isFighting,
    isRunning,
    cooldownProgress,
    championAttackProgress,
    enemyAttackProgress,
    commitToFight,
    restart,
    edit,
    prestige,
    upgradeCostOf,
    didPurchaseEnemyUpgrade,
  }
})

if (import.meta.hot) {
  import.meta.hot.accept(acceptHMRUpdate(useRunStore, import.meta.hot))
}
