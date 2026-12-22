# Adding a project

Projects are discovered from `src/registry/projects.config.js`; the app filters enabled entries and routes them by `section` and `rendererType`.

1. **Add project data (if needed).** Put JSON, GeoJSON, or related static assets in `public/data/<project-id>/`, then reference them from `dataAssets`. JSON/GeoJSON files are checked for valid syntax, size, and WGS84 coordinates during verification.
2. **Register the project.** Add an entry to `PROJECTS_REGISTRY` with its metadata, `section`, renderer, role priorities, tags, impact/tradeoff copy, and repository link. Choose `interactive-lab` with `map-points` or `map-layers`, or `engineering-grid` with `architecture-card`. Set `enabled: true` when ready to publish.
3. **Verify and build.** Run `npm run verify:data` and `npm run build`. The `prebuild` hook runs the data validator automatically before each production build.

For an architecture card, provide `heroMetric` and `dagNodes`. Map renderers use their data assets directly and display a clear notice if the expected files are missing.
