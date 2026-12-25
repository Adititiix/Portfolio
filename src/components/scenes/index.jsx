import ProjectVisual from '../ProjectVisual.jsx';
import causora from './causora.jsx';
import posesense from './posesense.jsx';
import pulsestream from './pulsestream.jsx';
import screenshots from './screenshots.jsx';
import trustvault from './trustvault.jsx';

// Each scene is { Visual, animate(tl, q, units), field }. A project plays its drawn scene until
// it has real images that load; then the screenshot scene takes over automatically.
const DRAWN = { causora, posesense, pulsestream, trustvault };


// For projects without a drawn scene, the existing illustration holds the frame meanwhile.
const still = {};
const getStill = (name) =>
  (still[name] ??= {
    Visual: () => <div className="pscene__still"><ProjectVisual name={name} bare /></div>,
    animate() {},
    field: 'orbit',
  });

export const getScene = (project, shots) =>
  shots.length ? screenshots : DRAWN[project.visual] ?? getStill(project.visual);
