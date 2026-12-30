import { expect, test, describe } from "bun:test"
import fs from "node:fs"
import path from "node:path"

describe("Dependabot-Konfiguration", () => {
  test("GitHub Actions monatlich gruppiert, getrennt von Renovate", () => {
    const root = process.cwd()
    const cfg = Bun.YAML.parse(fs.readFileSync(path.join(root, ".github", "dependabot.yml"), "utf-8")) as any
    const updates = cfg.updates.filter((update: any) => update["package-ecosystem"] === "github-actions")
    expect(updates).toHaveLength(1)
    expect(updates[0].directory).toBe("/")
    expect(updates[0].schedule.interval).toBe("monthly")
    expect(updates[0].groups["github-actions"].patterns).toEqual(["*"])
    expect(updates[0]["commit-message"].prefix).toBe("ci")

    const renovate = JSON.parse(fs.readFileSync(path.join(root, "renovate.json"), "utf-8"))
    expect(renovate.enabledManagers).toEqual(["custom.regex"])
  })
})
