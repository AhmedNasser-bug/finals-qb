import test from 'node:test'
import assert from 'node:assert/strict'
import {
  PAPER_FIRE_SECRET_THEME_ID,
  PAPER_FIRE_SECRET_THRESHOLD,
  getPaperFireStage,
  getPaperFireStageLabel,
  hasUnlockedCharcoalStreak,
} from './paper-fire.ts'

test('paper-fire evolves every 5 streak from stage 0 to stage 8', () => {
  assert.equal(PAPER_FIRE_SECRET_THRESHOLD, 40)
  assert.equal(PAPER_FIRE_SECRET_THEME_ID, 'calm-charcoal')

  assert.equal(getPaperFireStage(-3), 0)
  assert.equal(getPaperFireStage(0), 0)
  assert.equal(getPaperFireStage(4), 0)
  assert.equal(getPaperFireStage(5), 1)
  assert.equal(getPaperFireStage(9), 1)
  assert.equal(getPaperFireStage(10), 2)
  assert.equal(getPaperFireStage(15), 3)
  assert.equal(getPaperFireStage(20), 4)
  assert.equal(getPaperFireStage(25), 5)
  assert.equal(getPaperFireStage(30), 6)
  assert.equal(getPaperFireStage(35), 7)
  assert.equal(getPaperFireStage(40), 8)
  assert.equal(getPaperFireStage(99), 8)
})

test('paper-fire stage labels and 40-streak unlock check stay accurate', () => {
  assert.equal(getPaperFireStageLabel(0), 'Spark')
  assert.equal(getPaperFireStageLabel(2), 'Torch')
  assert.equal(getPaperFireStageLabel(8), 'Ash')
  assert.equal(getPaperFireStageLabel(99), 'Ash')
  assert.equal(hasUnlockedCharcoalStreak(39), false)
  assert.equal(hasUnlockedCharcoalStreak(40), true)
  assert.equal(hasUnlockedCharcoalStreak(55), true)
})
