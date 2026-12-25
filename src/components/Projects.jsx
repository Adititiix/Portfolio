import { useCallback, useEffect, useRef, useState } from 'react';
import { useMotionAllowed } from '../lib/motionMode.js';
import ProjectModal from './ProjectModal.jsx';
import ProjectsCarousel from './ProjectsCarousel.jsx';
import ProjectsScroll from './ProjectsScroll.jsx';

// Owns the details dialog; the layout underneath depends on the visitor's motion preference.
export default function Projects() {
  const Layout = useMotionAllowed() ? ProjectsScroll : ProjectsCarousel;
  const [selected, setSelected] = useState(null);
  const returnFocus = useRef(null);

  const open = useCallback((project, trigger) => {
    returnFocus.current = trigger;
    setSelected(project);
  }, []);

  const close = useCallback(() => setSelected(null), []);

  // Return focus to the control that opened the dialog once it has unmounted.
  useEffect(() => {
    if (selected || !returnFocus.current) return;
    returnFocus.current.focus({ preventScroll: true });
    returnFocus.current = null;
  }, [selected]);

  return (
    <>
      <Layout onOpen={open} />
      {selected && <ProjectModal key={selected.id} project={selected} onClose={close} />}
    </>
  );
}
