import { ArrowUpRight, GitBranch } from "lucide-react";

export default function ArchitectureCardRenderer({ project, featured = false }) {
  return (
    <article className={`architecture-card${featured ? " architecture-card-featured" : ""}`}>
      <div className="architecture-topline">
        <span className="card-index">{project.id.split("-").map((part) => part[0]).join("").slice(0, 3).toUpperCase()}</span>
        <GitBranch size={16} aria-hidden="true" />
      </div>
      <h3>{project.title}</h3>
      <p className="architecture-description">{project.description}</p>
      <p className="hero-metric">{project.heroMetric}</p>
      <div className="pipeline" aria-label="Project pipeline">
        {project.dagNodes?.map((node, index) => (
          <span className="pipeline-node" key={`${node}-${index}`}>
            {node}
          </span>
        ))}
      </div>
      <div className="impact-copy">
        <strong>Impact</strong>
        <p>{project.problemImpact}</p>
      </div>
      <div className="tradeoff-callout">
        <span>Engineering tradeoff</span>
        <p>{project.engineeringTradeoff}</p>
      </div>
      <div className="tag-list">
        {project.tags?.map((tag) => <span className="tag" key={tag}>{tag}</span>)}
      </div>
      <div className="card-links">
        <a href={project.repoUrl} target="_blank" rel="noreferrer">Repository <ArrowUpRight size={14} /></a>
        {project.liveUrl && <a href={project.liveUrl} target="_blank" rel="noreferrer">Live project <ArrowUpRight size={14} /></a>}
      </div>
    </article>
  );
}
