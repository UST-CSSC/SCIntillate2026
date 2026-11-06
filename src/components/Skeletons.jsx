// Skeleton placeholders that mirror the structure of the real dashboard and project-details components.
export function Bone({ w = '100%', h = 14, r, className = '' }) {
  return <span className={`skeleton-bone ${className}`} style={{ width: w, height: h, borderRadius: r }} />
}

function SkeletonSection({ title = '40%', rows = 4, children, className = '' }) {
  return <section className={`detail-section skeleton-section ${className}`}>
    <div className="skeleton-section-head"><Bone w={title} h={14} /></div>
    <div className="section-content">{children || Array.from({ length: rows }, (_, i) => <div className="skeleton-row" key={i}><Bone w="28%" h={12} /><Bone w={`${55 + (i * 13) % 35}%`} h={12} /></div>)}</div>
  </section>
}

export function StatsSkeleton() {
  return <div className="stats" aria-hidden="true">{[0, 1, 2, 3].map(i => <div key={i} className="skeleton-stat"><Bone w="55%" h={12} /><Bone w="30%" h={34} /><Bone w="45%" h={10} /></div>)}</div>
}

export function ProjectCardSkeleton() {
  return <article className="project-card timeline-project-card skeleton-card" aria-hidden="true">
    <header className="project-card-heading"><div className="project-card-identity"><Bone w={110} h={11} /><Bone w="70%" h={22} /><Bone w={140} h={11} /></div><div className="project-card-actions"><Bone w={92} h={30} r={999} /><Bone w={150} h={36} /></div></header>
    <div className="skeleton-meta">{[0, 1, 2].map(i => <div key={i}><Bone w={90} h={10} /><Bone w={130} h={14} /></div>)}</div>
    <div className="skeleton-stations"><Bone h={6} r={999} /><div>{Array.from({ length: 9 }, (_, i) => <Bone key={i} w={26} h={26} r={999} />)}</div></div>
  </article>
}

export function ReviewerCardSkeleton() {
  return <article className="reviewer-project-card skeleton-card" aria-hidden="true">
    <header><Bone w={120} h={11} /><Bone w={86} h={28} r={999} /></header>
    <Bone w="75%" h={20} /><Bone w={140} h={11} />
    <div className="skeleton-meta">{[0, 1, 2].map(i => <div key={i}><Bone w={80} h={10} /><Bone w={100} h={14} /></div>)}</div>
    <footer><Bone w={110} h={11} /><Bone w={170} h={40} /></footer>
  </article>
}

export function DashboardSkeleton({ cards = 3, reviewer = false }) {
  return <div className="skeleton-dashboard" role="status" aria-label="Loading projects">
    <StatsSkeleton />
    <div className="skeleton-filter-bar" aria-hidden="true"><div>{[70, 90, 100, 96].map((w, i) => <Bone key={i} w={w} h={40} />)}</div><Bone w={260} h={44} /></div>
    <div className={reviewer ? 'reviewer-project-grid' : 'project-list'}>{Array.from({ length: cards }, (_, i) => reviewer ? <ReviewerCardSkeleton key={i} /> : <ProjectCardSkeleton key={i} />)}</div>
  </div>
}

export function PipelineSkeleton({ nodes = 5 }) {
  return <ol className="pipeline skeleton-pipeline" aria-hidden="true">{Array.from({ length: nodes }, (_, i) => <li key={i}><span className="pipeline-dot" /><div className="pipeline-title"><Bone w={90} h={13} /><Bone w={76} h={22} r={999} /></div><Bone w="60%" h={10} /><Bone w="48%" h={10} /><Bone w={88} h={12} className="skeleton-right" /></li>)}</ol>
}

export function ProjectDetailsSkeleton() {
  return <div className="detail-content detail-grid skeleton-details" role="status" aria-label="Loading project details">
    <SkeletonSection title="30%" rows={6} className="project-info" />
    <div className="detail-stack">
      <SkeletonSection title="45%" rows={4} className="venue-section" />
      <SkeletonSection title="55%" className="sdg-section"><div className="skeleton-tags">{[96, 120, 84, 140, 104].map((w, i) => <Bone key={i} w={w} h={24} r={999} />)}</div></SkeletonSection>
      <SkeletonSection title="50%" rows={4} className="financial-section" />
      <SkeletonSection title="45%" rows={5} className="requests-section" />
    </div>
    <SkeletonSection title="40%" className="pipeline-section"><PipelineSkeleton /></SkeletonSection>
  </div>
}
