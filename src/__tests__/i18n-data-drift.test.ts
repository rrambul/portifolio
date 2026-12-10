import { describe, it, expect } from "vitest";
import en from "@/messages/en/index.json";
import pt from "@/messages/pt/index.json";
import { projects } from "@/data/projects";
import { experiences } from "@/data/experiences";
import { skillCategories } from "@/data/skills";
import { positions, changedMyMind } from "@/data/interests";
import { education } from "@/data/education";

/**
 * Guards the coupling between the data files (whose `id`s double as message
 * keys) and the message files. Without this, adding a project/experience/skill
 * and forgetting its translation would silently render the raw key at runtime,
 * with no type error and no other failing test.
 */
const locales = { en, pt };

function resolve(obj: unknown, path: string): unknown {
  return path
    .split(".")
    .reduce<unknown>(
      (acc, key) =>
        acc && typeof acc === "object"
          ? (acc as Record<string, unknown>)[key]
          : undefined,
      obj
    );
}

describe.each(Object.entries(locales))("%s message keys", (_name, m) => {
  it("resolves every project's title and description", () => {
    for (const p of projects) {
      expect(resolve(m.projects, `${p.id}.title`), `projects.${p.id}.title`).toBeTypeOf("string");
      expect(resolve(m.projects, `${p.id}.description`), `projects.${p.id}.description`).toBeTypeOf("string");
    }
  });

  it("resolves every experience's company copy (title, summary + arrays)", () => {
    for (const e of experiences) {
      const company = resolve(m.experience.companies, e.id) as
        | Record<string, unknown>
        | undefined;
      expect(company, `experience.companies.${e.id}`).toBeTruthy();
      expect(company?.title).toBeTypeOf("string");
      expect(company?.summary, `experience.companies.${e.id}.summary`).toBeTypeOf("string");
      expect(Array.isArray(company?.responsibilities)).toBe(true);
      expect(Array.isArray(company?.skills)).toBe(true);
    }
  });

  it("resolves every education entry (degree + note)", () => {
    for (const entry of education) {
      const copy = resolve(m.education.entries, entry.id) as
        | Record<string, unknown>
        | undefined;
      expect(copy, `education.entries.${entry.id}`).toBeTruthy();
      expect(copy?.degree).toBeTypeOf("string");
      expect(copy?.note).toBeTypeOf("string");
    }
  });

  it("resolves every skill category label", () => {
    for (const cat of skillCategories) {
      expect(resolve(m.skills, cat.id), `skills.${cat.id}`).toBeTypeOf("string");
    }
  });

  it("resolves every position and changed-my-mind key", () => {
    for (const key of positions) {
      expect(
        resolve(m, `interests.positions.${key}`),
        `interests.positions.${key}`
      ).toBeTypeOf("string");
    }
    for (const key of changedMyMind) {
      expect(
        resolve(m, `interests.changedMyMind.${key}`),
        `interests.changedMyMind.${key}`
      ).toBeTypeOf("string");
    }
  });
});

/**
 * Structural parity between the two message trees. The data-key tests above
 * only cover copy referenced from data files; this catches component-literal
 * keys (the Hero changelog, contact validation, nav, etc.) and per-locale
 * array-length drift (e.g. a responsibilities bullet added to one locale only).
 */
describe("message tree parity (en <-> pt)", () => {
  function leafPaths(value: unknown, prefix = ""): string[] {
    if (Array.isArray(value)) {
      // Encode the length so arrays of differing size are caught as drift.
      return [`${prefix}[len=${value.length}]`];
    }
    if (value && typeof value === "object") {
      return Object.entries(value as Record<string, unknown>)
        .flatMap(([key, v]) =>
          leafPaths(v, prefix ? `${prefix}.${key}` : key)
        );
    }
    return [prefix];
  }

  it("en and pt expose the same key paths and array lengths", () => {
    expect(leafPaths(en).sort()).toEqual(leafPaths(pt).sort());
  });
});
