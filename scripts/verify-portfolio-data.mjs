import { readdir, readFile, stat } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { PROJECTS_REGISTRY } from "../src/registry/projects.config.js";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const dataRoot = path.join(root, "public", "data");
const MAX_FILE_SIZE = 5 * 1024 * 1024;
const requiredKeys = [
  "id", "title", "section", "rendererType", "description", "problemImpact",
  "engineeringTradeoff", "tags", "repoUrl", "rolePriority",
];
const errors = [];

function checkCoordinates(value, file, key = "") {
  if (!value || typeof value !== "object") return;
  if (!Array.isArray(value) && Number.isFinite(value.lat) && Number.isFinite(value.lon)) {
    if (value.lat < -90 || value.lat > 90 || value.lon < -180 || value.lon > 180) {
      errors.push(`${file}: coordinate out of WGS84 bounds (${value.lat}, ${value.lon})`);
    }
  }
  if (Array.isArray(value) && key === "coordinates" && value.length >= 2 && value.every(Number.isFinite)) {
    const [lon, lat] = value;
    if (lon < -180 || lon > 180 || lat < -90 || lat > 90) {
      errors.push(`${file}: GeoJSON coordinate out of WGS84 bounds (${lon}, ${lat})`);
    }
    return;
  }
  if (Array.isArray(value)) {
    for (const child of value) checkCoordinates(child, file, key);
  } else {
    for (const [childKey, child] of Object.entries(value)) checkCoordinates(child, file, childKey);
  }
}

async function validateProjectFiles(project) {
  const folder = path.join(dataRoot, project.id);
  let entries;
  try {
    entries = await readdir(folder, { withFileTypes: true });
  } catch (error) {
    if (error.code === "ENOENT") return;
    throw error;
  }

  for (const entry of entries) {
    if (!entry.isFile() || !/\.(json|geojson)$/i.test(entry.name)) continue;
    const file = path.join(folder, entry.name);
    const fileStat = await stat(file);
    const relative = path.relative(root, file);
    if (fileStat.size >= MAX_FILE_SIZE) {
      errors.push(`${relative}: file must be smaller than 5 MB`);
      continue;
    }
    let parsed;
    try {
      parsed = JSON.parse(await readFile(file, "utf8"));
    } catch (error) {
      errors.push(`${relative}: invalid JSON (${error.message})`);
      continue;
    }
    checkCoordinates(parsed, relative);
  }
}

for (const project of PROJECTS_REGISTRY.filter((item) => item.enabled)) {
  for (const key of requiredKeys) {
    if (!(key in project) || project[key] == null || project[key] === "") {
      errors.push(`${project.id || "project"}: missing required metadata "${key}"`);
    }
  }
  if (!["interactive-lab", "engineering-grid"].includes(project.section)) {
    errors.push(`${project.id}: section must be "interactive-lab" or "engineering-grid"`);
  }
  if (!Array.isArray(project.tags) || project.tags.length === 0) {
    errors.push(`${project.id}: tags must be a non-empty array`);
  }
  if (project.rendererType.startsWith("map-") && (!project.dataAssets || typeof project.dataAssets !== "object")) {
    errors.push(`${project.id}: map renderers require a dataAssets object`);
  }
  if (project.rendererType === "architecture-card" && (!project.heroMetric || !Array.isArray(project.dagNodes))) {
    errors.push(`${project.id}: architecture-card projects require heroMetric and dagNodes`);
  }
  await validateProjectFiles(project);
}

if (errors.length) {
  console.error(`Portfolio data validation failed (${errors.length} issue${errors.length === 1 ? "" : "s"}):`);
  errors.forEach((error) => console.error(`- ${error}`));
  process.exitCode = 1;
} else {
  console.log(`Portfolio data validation passed for ${PROJECTS_REGISTRY.filter((item) => item.enabled).length} enabled projects.`);
}
