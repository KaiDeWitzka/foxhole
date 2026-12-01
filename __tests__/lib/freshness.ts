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

// Runtipi erkennt Updates nur ueber tipi_version. Jede Aenderung der image-Zeile in
// apps/<app>/docker-compose.yml (auch ein reines Digest-Update) muss deshalb im selben oder
// einem spaeteren Commit einen tipi_version-Bump in apps/<app>/config.json haben.
// null = keine git-History mit Image-Aenderung -> Pruefung nicht moeglich.
export function tipiBumpedForImageChange(cwd: string, app: string): boolean | null {
  const git = (args: string) => execSync(`git ${args}`, { cwd, encoding: "utf-8" }).trim()
  let imageCommit = ""
  try {
    imageCommit = git(`log -1 --format=%H -G'^\\s*image:' -- apps/${app}/docker-compose.yml`)
  } catch {
    return null
  }
  if (!imageCommit) return null
  let tipiCommit = ""
  try {
    tipiCommit = git(`log -1 --format=%H -G'"tipi_version"' -- apps/${app}/config.json`)
  } catch {
    return false
  }
  if (!tipiCommit) return false
  try {
    execSync(`git merge-base --is-ancestor ${imageCommit} ${tipiCommit}`, { cwd, stdio: "ignore" })
    return true
  } catch {
    return false
  }
}
