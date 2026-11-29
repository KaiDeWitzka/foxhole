import { expect, test, describe } from "bun:test";
import { appInfoSchema, dynamicComposeSchema } from '@runtipi/common/schemas'
import { fromError } from 'zod-validation-error';
import fs from 'node:fs'
import path from 'node:path'
import { type } from "arktype";
import { execSync } from "node:child_process"

const getApps = async () => {
  const appsDir = await fs.promises.readdir(path.join(process.cwd(), 'apps'))

  const appDirs = appsDir.filter((app) => {
    const stat = fs.statSync(path.join(process.cwd(), 'apps', app))
    return stat.isDirectory()
  })

  return appDirs
};

const getFile = async (app: string, file: string) => {
  const filePath = path.join(process.cwd(), 'apps', app, file)
  try {
    const file = await fs.promises.readFile(filePath, 'utf-8')
    return file
  } catch (err) {
    return null
  }
}

describe("each app should have the required files", async () => {
  const apps = await getApps()

  for (const app of apps) {
    const files = ['config.json', 'docker-compose.yml', 'metadata/logo.jpg', 'metadata/description.md']

    for (const file of files) {
      test(`app ${app} should have ${file}`, async () => {
        const fileContent = await getFile(app, file)
        expect(fileContent).not.toBeNull()
      })
    }
  }
})

describe("each app should have a valid config.json", async () => {
  const apps = await getApps()

  for (const app of apps) {
    test(`app ${app} should have a valid config.json`, async () => {
      const fileContent = await getFile(app, 'config.json')
      const parsed = appInfoSchema.omit('urn')(JSON.parse(fileContent || '{}'))

      if (parsed instanceof type.errors) {
        const validationError = fromError(parsed);
        console.error(`Error parsing config.json for app ${app}:`, validationError.toString());
      }

      expect(parsed instanceof type.errors).toBe(false)
    })
  }
})

describe("each app should have a valid docker-compose.yml", async () => {
  const apps = await getApps()

  for (const app of apps) {
    test(`app ${app} should have a valid docker-compose.yml`, async () => {
      const fileContent = await getFile(app, 'docker-compose.yml')
      expect(fileContent).not.toBeNull()

      const compose = Bun.YAML.parse(fileContent || '') as any

      // Top-level Runtipi extension
      expect(compose?.['x-runtipi']?.schema_version).toBe(2)

      // At least one service
      const services = Object.entries(compose?.services ?? {}) as [string, any][]
      expect(services.length).toBeGreaterThan(0)

      // Every service needs an image
      for (const [name, service] of services) {
        if (!service?.image) console.error(`Service ${name} in app ${app} has no image`)
        expect(service?.image).toBeTruthy()
      }

      // Exactly one main service with an internal port
      const mainServices = services.filter(([, s]) => s?.['x-runtipi']?.is_main === true)
      expect(mainServices.length).toBe(1)
      expect(mainServices[0][1]['x-runtipi'].internal_port).toBeDefined()
    })
  }
});

describe("each app should keep tipi_version/updated_at fresh (Runtipi-Update-Erkennung laeuft ueber tipi_version)", async () => {
  const apps = await getApps()

  for (const app of apps) {
    test(`app ${app}: updated_at ist aktuell (>= letzter Commit der config.json, nicht in der Zukunft) und tipi_version ist positiver Integer`, async () => {
      const fileContent = await getFile(app, 'config.json')
      const parsed = JSON.parse(fileContent || '{}')

      expect(typeof parsed.updated_at).toBe('number')
      expect(Number.isFinite(parsed.updated_at)).toBe(true)
      expect(parsed.updated_at).toBeLessThanOrEqual(Date.now())
      expect(parsed.updated_at).toBeGreaterThanOrEqual(parsed.created_at ?? 0)

      // Runtipi-Update-Erkennung laeuft ueber tipi_version: installiert wird app.version = tipi_version,
      // das Update-Badge erscheint, wenn store-tipi_version > installiert. Deshalb MUSS tipi_version bei
      // jeder Aenderung mit gebumpt werden (scripts/update-config.ts macht tipi_version+1 automatisch).
      expect(Number.isInteger(parsed.tipi_version)).toBe(true)
      expect(parsed.tipi_version).toBeGreaterThanOrEqual(1)

      // updated_at muss mindestens so neu sein wie der letzte Commit, der die Versions-Zeile
      // der config.json geaendert hat (-G pickt nur Diff-Hunks mit '"version": "...')
      let lastCommitMs: number | null = null
      try {
        const out = execSync(`git log -1 --format=%ct -G'"version": "' -- apps/${app}/config.json`, { encoding: 'utf-8' }).trim()
        if (out) lastCommitMs = Number(out) * 1000
      } catch {
        lastCommitMs = null // kein git-History (z. B. shallow clone) -> nur Basis-Checks oben
      }
      if (lastCommitMs !== null) {
        expect(parsed.updated_at).toBeGreaterThanOrEqual(lastCommitMs)
      }
    })
  }
})
