import { useMemo, useState } from "react";
import { ROLE_LENSES } from "../registry/projects.config.js";
import ArchitectureCardRenderer from "./renderers/ArchitectureCardRenderer.jsx";
import SectionHeading from "./SectionHeading.jsx";

export default function EngineeringGridSection({ projects }) {
  const [role, setRole] = useState("de");
  const sortedProjects = useMemo(() => [...projects].sort((a, b) => (
    (a.rolePriority?.[role] ?? Number.MAX_SAFE_INTEGER) - (b.rolePriority?.[role] ?? Number.MAX_SAFE_INTEGER)
  )), [projects, role]);

  return (
    <section className="content-section" id="engineering">
      <SectionHeading eyebrow="02 / Engineering" title="Systems, not just screens" copy="A selection of pipelines, platforms, and workflow tools — ordered by the lens you care about." />
      <div className="role-picker">
        <span>Prioritize for</span>
        {Object.entries(ROLE_LENSES).map(([key, lens]) => (
          <button key={key} className={role === key ? "active" : ""} onClick={() => setRole(key)} aria-pressed={role === key}>{lens.label}</button>
        ))}
      </div>
      <div className="engineering-grid">
        {sortedProjects.map((project, index) => (
          <ArchitectureCardRenderer key={project.id} project={project} featured={index === 0} />
        ))}
      </div>
    </section>
  );
}
