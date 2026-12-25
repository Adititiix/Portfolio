import { useMemo, useState } from 'react';
import { SKILL_GROUPS } from '../data/content.js';
import { useMotionAllowed } from '../lib/motionMode.js';
import SkillsGrid from './SkillsGrid.jsx';
import SkillsScroll from './SkillsScroll.jsx';

// Owns the selected skill; the layout underneath depends on the visitor's motion preference.
export default function Skills() {
  const Layout = useMotionAllowed() ? SkillsScroll : SkillsGrid;
  const [selected, setSelected] = useState({ group: 'languages', name: 'Python' });

  const detail = useMemo(() => {
    const group = SKILL_GROUPS.find((g) => g.id === selected.group);
    const skill = group?.skills.find((s) => s.name === selected.name);
    return skill ? { group, skill } : null;
  }, [selected]);

  return <Layout selected={selected} select={setSelected} detail={detail} />;
}
