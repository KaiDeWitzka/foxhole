import { expect, test, describe } from "bun:test"
import fs from "node:fs"
import path from "node:path"

// CodeQL actions/missing-workflow-permissions (Alert #1): jeder Workflow muss die Rechte des
// GITHUB_TOKEN ausdruecklich begrenzen, ein top-level "permissions:"-Block ist Pflicht.
const dir = path.join(process.cwd(), ".github", "workflows")
const workflows = fs.readdirSync(dir).filter((f) => /\.ya?ml$/.test(f))

describe("Workflows begrenzen GITHUB_TOKEN-Rechte", () => {
  test("es gibt Workflows", () => {
    expect(workflows.length).toBeGreaterThan(0)
  })
  for (const wf of workflows) {
    test(`${wf}: hat einen top-level permissions-Block`, () => {
      const src = fs.readFileSync(path.join(dir, wf), "utf-8")
      expect(/^permissions:/m.test(src)).toBe(true)
    })
  }

  for (const wf of workflows) {
    test(`${wf}: alle Actions per Commit-SHA gepinnt (wie gitleaks.yml)`, () => {
      const src = fs.readFileSync(path.join(dir, wf), "utf-8")
      const uses = [...src.matchAll(/^\s*(?:-\s*)?uses:\s*(\S+)/gm)].map((m) => m[1])
      for (const u of uses) {
        expect(u).toMatch(/^[\w.-]+\/[\w.-]+@[0-9a-f]{40}$/)
      }
    })
  }
})

