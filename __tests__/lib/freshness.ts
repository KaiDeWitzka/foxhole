import { execSync } from "node:child_process"

export const COMMIT_GRACE_MS = 10 * 60 * 1000

// Prueft, ob updated_at mit dem letzten Versions-Bump einer config.json gesetzt wurde.
// null = keine git-History (z. B. shallow clone) -> Pruefung nicht moeglich.
export function updatedAtFreshForVersion(cwd: string, file: string, updatedAt: number): boolean | null {
  const git = (args: string) => execSync(`git ${args}`, { cwd, encoding: "utf-8" }).trim()
  let out = ""
  try {
    out = git(`log -1 --format='%H %ct' -G'"version": "' -- ${file}`)
  } catch {
    return null
  }
  if (!out) return null
  const [hash, ct] = out.split(" ")
  // Hat der Versions-Commit selbst die updated_at-Zeile geaendert? Spaetere Commits, die nur
  // updated_at erneut setzen (z. B. doppelter Release-PR #61/#62), sind unschaedlich; die
  // Untergrenze "nicht kleiner als created_at, nicht in der Zukunft" prueft der Aufrufer.
  let versionCommitBumpedUpdatedAt = false
  try {
    const diff = git(`show --format= ${hash} -- ${file}`)
    versionCommitBumpedUpdatedAt = /^\+\s*"updated_at"\s*:/m.test(diff)
  } catch {
    versionCommitBumpedUpdatedAt = false
  }
  const freshEnough = updatedAt >= Number(ct) * 1000 - COMMIT_GRACE_MS
  return versionCommitBumpedUpdatedAt || freshEnough
}
