import { expect, test, describe } from "bun:test"
import { execSync } from "node:child_process"
import fs from "node:fs"
import os from "node:os"
import path from "node:path"
import { tipiBumpedForImageChange, updatedAtFreshForVersion } from "./lib/freshness"

// Wegwerf-Repo: jeder Commit schreibt config.json mit festem Commit-Datum (Squash-Merge Stunden nach dem Bump).
function makeRepo(commits: { version: string; updated_at: number; tipi: number; date: string }[]): string {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "foxhole-freshness-"))
  const run = (cmd: string, env: Record<string, string> = {}) =>
    execSync(cmd, { cwd: dir, env: { ...process.env, ...env }, encoding: "utf-8" })
  run("git init -q -b main")
  run("git config user.email test@example.invalid")
  run("git config user.name test")
  fs.mkdirSync(path.join(dir, "apps/demo"), { recursive: true })
  for (const c of commits) {
    const cfg = { id: "demo", tipi_version: c.tipi, version: c.version, updated_at: c.updated_at }
    fs.writeFileSync(path.join(dir, "apps/demo/config.json"), JSON.stringify(cfg, null, 2) + "\n")
    run("git add apps/demo/config.json")
    run(`git commit -q -m "update ${c.version}"`, { GIT_AUTHOR_DATE: c.date, GIT_COMMITTER_DATE: c.date })
  }
  return dir
}

const H = 60 * 60 * 1000
const MERGE = Date.parse("2026-12-01T07:08:19Z")

describe("updated_at-Frische (Regression foxhole #61/#62)", () => {
  test("zweiter Merge nach dem Versions-Bump, der nur updated_at aendert, ist kein Fehler", () => {
    const dir = makeRepo([
      { version: "1.0.0", updated_at: MERGE - 48 * H, tipi: 1, date: "2026-11-29T07:00:00Z" },
      // Release-PR (#61): Version + updated_at gebumpt, Squash-Merge ~10 h nach dem Bump
      { version: "1.1.0", updated_at: MERGE - 10 * H, tipi: 2, date: "2026-12-01T07:08:19Z" },
      // doppelter PR (#62): gleiche Version, nur updated_at neu
      { version: "1.1.0", updated_at: MERGE - 10 * H + 60_000, tipi: 2, date: "2026-12-01T07:09:57Z" },
    ])
    expect(updatedAtFreshForVersion(dir, "apps/demo/config.json", MERGE - 10 * H + 60_000)).toBe(true)
  })

  test("Versions-Bump ohne neues updated_at bleibt ein Fehler", () => {
    const dir = makeRepo([
      { version: "1.0.0", updated_at: MERGE - 48 * H, tipi: 1, date: "2026-11-29T07:00:00Z" },
      { version: "1.1.0", updated_at: MERGE - 48 * H, tipi: 2, date: "2026-12-01T07:08:19Z" },
    ])
    expect(updatedAtFreshForVersion(dir, "apps/demo/config.json", MERGE - 48 * H)).toBe(false)
  })

  test("Versions-Bump mit updated_at im selben Commit ist ok, auch lange vor dem Merge", () => {
    const dir = makeRepo([
      { version: "1.0.0", updated_at: MERGE - 48 * H, tipi: 1, date: "2026-11-29T07:00:00Z" },
      { version: "1.1.0", updated_at: MERGE - 10 * H, tipi: 2, date: "2026-12-01T07:08:19Z" },
    ])
    expect(updatedAtFreshForVersion(dir, "apps/demo/config.json", MERGE - 10 * H)).toBe(true)
  })

  test("ohne Versions-Commit (keine History) liefert null", () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "foxhole-freshness-"))
    execSync("git init -q -b main", { cwd: dir })
    expect(updatedAtFreshForVersion(dir, "apps/demo/config.json", 0)).toBeNull()
  })
})

// Wegwerf-Repo mit config.json + docker-compose.yml; jeder Schritt ist ein Commit.
function makeAppRepo(steps: { image: string; tipi: number }[]): string {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "foxhole-tipi-"))
  const run = (cmd: string) => execSync(cmd, { cwd: dir, encoding: "utf-8" })
  run("git init -q -b main")
  run("git config user.email test@example.invalid")
  run("git config user.name test")
  fs.mkdirSync(path.join(dir, "apps/demo"), { recursive: true })
  for (const s of steps) {
    fs.writeFileSync(path.join(dir, "apps/demo/config.json"), JSON.stringify({ id: "demo", tipi_version: s.tipi }, null, 2) + "\n")
    fs.writeFileSync(path.join(dir, "apps/demo/docker-compose.yml"), `services:\n  demo:\n    image: ${s.image}\n`)
    run("git add apps/demo")
    run(`git commit -q --allow-empty -m step`)
  }
  return dir
}

const D1 = "example/demo:1.0.0@sha256:" + "1".repeat(64)
const D2 = "example/demo:1.0.0@sha256:" + "2".repeat(64)

describe("tipi_version folgt jeder Image-Aenderung (Regression Renovate-Digest-Update filezilla)", () => {
  test("Digest-Update ohne tipi_version-Bump ist ein Fehler", () => {
    const dir = makeAppRepo([{ image: D1, tipi: 1 }, { image: D2, tipi: 1 }])
    expect(tipiBumpedForImageChange(dir, "demo")).toBe(false)
  })
  test("Digest-Update mit tipi_version-Bump im selben Commit ist ok", () => {
    const dir = makeAppRepo([{ image: D1, tipi: 1 }, { image: D2, tipi: 2 }])
    expect(tipiBumpedForImageChange(dir, "demo")).toBe(true)
  })
  test("tipi_version-Bump in einem spaeteren Commit ist ok", () => {
    const dir = makeAppRepo([{ image: D1, tipi: 1 }, { image: D2, tipi: 1 }, { image: D2, tipi: 2 }])
    expect(tipiBumpedForImageChange(dir, "demo")).toBe(true)
  })
  test("ohne History liefert null", () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "foxhole-tipi-"))
    execSync("git init -q -b main", { cwd: dir })
    expect(tipiBumpedForImageChange(dir, "demo")).toBeNull()
  })
})
