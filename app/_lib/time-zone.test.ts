import assert from "node:assert/strict"
import { afterEach, test } from "node:test"
import { buildDaySlots, findDayHours, withDefaults } from "./opening-hours"
import {
  formatDay,
  formatInBarbershop,
  getBarbershopDay,
  getDayRange,
  isDay,
  shiftDay,
  toBarbershopDate,
} from "./time-zone"

const SERVER_TIME_ZONES = ["UTC", "America/Sao_Paulo", "Asia/Tokyo"]
const originalTimeZone = process.env.TZ

afterEach(() => {
  if (originalTimeZone === undefined) {
    delete process.env.TZ
    return
  }
  process.env.TZ = originalTimeZone
})

for (const timeZone of SERVER_TIME_ZONES) {
  test(`mantém o horário da barbearia com o servidor em ${timeZone}`, () => {
    process.env.TZ = timeZone

    const date = toBarbershopDate("2026-12-30", "18:00")

    assert.equal(date.toISOString(), "2026-12-30T21:00:00.000Z")
    assert.equal(
      formatInBarbershop(date, "dd/MM/yyyy HH:mm"),
      "30/12/2026 18:00",
    )
    assert.equal(getBarbershopDay(date), "2026-12-30")
  })

  test(`usa o dia da barbearia perto da meia-noite em ${timeZone}`, () => {
    process.env.TZ = timeZone

    const lateNight = new Date("2026-12-31T01:30:00.000Z")

    assert.equal(getBarbershopDay(lateNight), "2026-12-30")
    assert.deepEqual(getDayRange("2026-12-30"), {
      from: new Date("2026-12-30T03:00:00.000Z"),
      to: new Date("2026-12-31T03:00:00.000Z"),
    })
  })

  test(`encontra o expediente do dia da semana em ${timeZone}`, () => {
    process.env.TZ = timeZone

    const hours = withDefaults([])

    assert.equal(findDayHours(hours, "2027-01-03")?.isClosed, true)
    assert.equal(
      buildDaySlots(findDayHours(hours, "2026-12-30"), 45).at(-1),
      "18:00",
    )
    assert.equal(formatDay("2026-12-30", "EEEE"), "quarta-feira")
  })
}

test("avança e recua dias na virada do ano", () => {
  assert.equal(shiftDay("2026-12-31", 1), "2027-01-01")
  assert.equal(shiftDay("2027-01-01", -1), "2026-12-31")
})

test("rejeita dias inválidos", () => {
  assert.equal(isDay("2026-02-30"), false)
  assert.equal(isDay("30/12/2026"), false)
  assert.equal(isDay(undefined), false)
  assert.equal(isDay("2026-12-30"), true)
})
