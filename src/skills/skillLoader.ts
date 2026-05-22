import { readFile } from "node:fs/promises";
import { join } from "node:path";

export interface LoadedSkill {
  name: string;
  description?: string;
  body: string;
  sourcePath: string;
}

export async function loadSkill(skillName: string, rootDir = process.cwd()): Promise<LoadedSkill> {
  const sourcePath = join(rootDir, "skills", skillName, "SKILL.md");
  const raw = await readFile(sourcePath, "utf8");
  const { frontmatter, body } = parseFrontmatter(raw);

  return {
    name: frontmatter.name ?? skillName,
    description: frontmatter.description,
    body: body.trim(),
    sourcePath
  };
}

export async function loadSkills(skillNames: string[], rootDir = process.cwd()): Promise<LoadedSkill[]> {
  return Promise.all(skillNames.map((skillName) => loadSkill(skillName, rootDir)));
}

export function renderSkillsForPrompt(skills: LoadedSkill[]): string {
  return skills
    .map((skill) => {
      const description = skill.description ? `\nDescription: ${skill.description}` : "";
      return `## Skill: ${skill.name}${description}\n\n${skill.body}`;
    })
    .join("\n\n---\n\n");
}

function parseFrontmatter(raw: string): { frontmatter: Record<string, string>; body: string } {
  if (!raw.startsWith("---")) {
    return { frontmatter: {}, body: raw };
  }

  const endIndex = raw.indexOf("\n---", 3);
  if (endIndex === -1) {
    return { frontmatter: {}, body: raw };
  }

  const frontmatterText = raw.slice(3, endIndex).trim();
  const body = raw.slice(endIndex + 4);
  const frontmatter: Record<string, string> = {};

  for (const line of frontmatterText.split("\n")) {
    const separatorIndex = line.indexOf(":");
    if (separatorIndex === -1) {
      continue;
    }
    const key = line.slice(0, separatorIndex).trim();
    const value = line.slice(separatorIndex + 1).trim().replace(/^"|"$/g, "");
    frontmatter[key] = value;
  }

  return { frontmatter, body };
}
