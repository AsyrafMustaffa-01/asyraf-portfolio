import { useState } from "react";
import { ArrowUpRight, FlaskConical } from "lucide-react";
import MapLayersRenderer from "./renderers/MapLayersRenderer.jsx";
import MapPointsRenderer from "./renderers/MapPointsRenderer.jsx";
import SectionHeading from "./SectionHeading.jsx";

const renderers = { "map-points": MapPointsRenderer, "map-layers": MapLayersRenderer };

export default function InteractiveLabSection({ projects }) {
  const [activeId, setActiveId] = useState(projects[0]?.id);
  const active = projects.find((project) => project.id === activeId) || projects[0];
  if (!active) return null;
  const Renderer = renderers[active.rendererType];

  return (
    <section className="content-section" id="lab">
      <SectionHeading eyebrow="01 / Interactive lab" title="Explore the work" copy="Real project data, made tangible. Pick a lab to inspect the signals and decisions behind it." />
      <div className="lab-shell">
        <div className="lab-toolbar">
          <div className="project-tabs" role="tablist" aria-label="Interactive projects">
            {projects.map((project, index) => (
              <button key={project.id} role="tab" aria-selected={active.id === project.id} className={active.id === project.id ? "active" : ""} onClick={() => setActiveId(project.id)}>
                <span>0{index + 1}</span>{project.shortTitle || project.title}
              </button>
            ))}
          </div>
          <span className="lab-status"><i /> Live data explorer</span>
        </div>
        <div className="lab-project-heading">
          <div><span className="eyebrow"><FlaskConical size={13} /> Interactive project</span><h3>{active.title}</h3><p>{active.description}</p></div>
          <a href={active.repoUrl} target="_blank" rel="noreferrer" className="text-link">View repository <ArrowUpRight size={15} /></a>
        </div>
        {Renderer && <Renderer key={active.id} project={active} />}
        <div className="case-study-strip">
          <div className="case-study-copy"><span>Problem → impact</span><p>{active.problemImpact}</p></div>
          <div className="case-study-copy"><span>Engineering tradeoff</span><p>{active.engineeringTradeoff}</p></div>
          <div className="case-study-meta"><div className="tag-list">{active.tags?.map((tag) => <span className="tag" key={tag}>{tag}</span>)}</div><a href={active.repoUrl} target="_blank" rel="noreferrer">Source <ArrowUpRight size={14} /></a></div>
        </div>
      </div>
    </section>
  );
}
