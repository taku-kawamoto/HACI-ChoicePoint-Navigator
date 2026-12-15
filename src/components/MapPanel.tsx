import { lazy, Suspense, useState } from 'react';
import type { DemoNode, Horizon } from '../demo/trajectoryModel';
import { horizons, stageLabels } from '../demo/trajectoryModel';
import { roleColors, scenarioRoles } from '../demo/scenarios';
import { roleLabels, type Language, type ScenarioRole } from '../services/questions';
import type { TrajectoryNode, TrajectoryShape } from '../visualization/TrajectoryCanvas';

const TrajectoryCanvas = lazy(() => import('../visualization/TrajectoryCanvas').then(module => ({default: module.TrajectoryCanvas})));
const filters = {
  planned: { ja: '本人の計画', en: 'Personal plan' },
  organization: { ja: '部署提案', en: 'Department proposal' },
  negotiated: { ja: '合意', en: 'Negotiated' },
  observed: { ja: '観測', en: 'Observed' },
  conditional: { ja: '条件付き', en: 'Conditional' },
};

export function MapPanel({ lang, roles, active, filter, selectRole, nodes, horizon, selectHorizon, selected, selectNode, availability }: {
  lang: Language; roles: ScenarioRole[]; active: ScenarioRole; filter: (role: ScenarioRole) => void;
  selectRole: (role: ScenarioRole) => void; nodes: DemoNode[]; horizon: Horizon; selectHorizon: (horizon: Horizon) => void;
  selected: string; selectNode: (id: string) => void; availability: (webgl: boolean) => void;
}) {
  const ja = lang === 'ja';
  const [shapes, setShapes] = useState<TrajectoryShape[]>(['planned', 'organization', 'negotiated', 'observed', 'conditional']);
  const phase = horizons.indexOf(horizon);
  const plotted: TrajectoryNode[] = nodes.flatMap(node => {
    if (!node.view.coordinate || horizons.indexOf(node.horizon) > phase) return [];
    const stage = node.context.stage;
    const label = stageLabels[stage][lang];
    const shape = stage === 'negotiated-after' ? 'negotiated' : stage === 'organizational-after' ? 'organization' : node.context.valueKind;
    if (!shapes.includes(shape)) return [];
    const fromId = stage === 'before' ? undefined :
      stage === 'negotiated-after' || stage === 'foothold' ? `${node.role}-personal-after` : 'before';
    return [{ id: node.id, label: stage === 'before' ? label : `${roleLabels[node.role][lang]} · ${label}`,
      coordinate: node.view.coordinate, color: stage === 'before' ? '#ecf5ff' : roleColors[node.role], shape, fromId }];
  });
  return <section className="surface map-surface" aria-label={ja ? '3D軌道マップ' : '3D trajectory map'}>
    <div className="map-filters" aria-label={ja ? '3職種フィルタ' : 'Role filters'}>
      {scenarioRoles.map(role => <button aria-pressed={roles.includes(role)} onClick={() => filter(role)} type="button" key={role}>
        <span className="role-marker" style={{ color: roleColors[role] }} aria-hidden="true" />{roleLabels[role][lang]}
      </button>)}
    </div>
    <label className="field">
      {ja ? '比較・折衝する職種' : 'Scenario to negotiate and inspect'}
      <select value={active} onChange={event => selectRole(event.target.value as ScenarioRole)}>
        {scenarioRoles.map(role => <option value={role} key={role}>{roleLabels[role][lang]}</option>)}
      </select>
    </label>
    <div className="map-filters trajectory-filters" role="group" aria-label={ja ? '軌道の種類' : 'Trajectory types'}>
      {(Object.keys(filters) as TrajectoryShape[]).map(shape => <button type="button" key={shape} aria-pressed={shapes.includes(shape)}
        onClick={() => setShapes(current => current.includes(shape) ? current.filter(item => item !== shape) : [...current, shape])}>
        {filters[shape][lang]}
      </button>)}
    </div>
    <nav className="timeline" aria-label={ja ? '時間軸' : 'Timeline'}>
      {horizons.map(time => <button type="button" key={time} aria-pressed={time === horizon} data-demo-target={`horizon-${time}`}
        onClick={() => selectHorizon(time)}>{time === 'now' ? (ja ? '現在' : 'Now') : time === 'beyond' ? 'Beyond' : time}</button>)}
    </nav>
    <Suspense fallback={<p className="well" role="status">{ja ? '3Dを準備中' : 'Loading 3D'}</p>}>
      <TrajectoryCanvas nodes={plotted} selectedId={selected} onSelect={selectNode} locale={lang} onAvailability={availability} />
    </Suspense>
    <div className="map-footer"><span>X Learning Capital · Y Wellbeing Alignment · Z Career Opportunity</span>
      <span>{plotted.length} {ja ? '表示点' : 'nodes'} · {roles.length} {ja ? '職種' : 'roles'} · {ja ? '暫定指標' : 'provisional'}</span>
    </div>
  </section>;
}
