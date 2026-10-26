export default function ApproverSymbol({role}) {
 const secretary=role==='secretary'||role==='assistantSecretary'
 const assistant=role==='assistantSecretary'
 const vice=role==='internalVicePresident'
 return <svg className="approver-symbol" viewBox="0 0 200 175" aria-hidden="true" fill="none">
  <path d="M100 17 157 43v54c0 28-25 48-57 61-32-13-57-33-57-61V43Z" fill="var(--surface)" stroke="var(--brand-900)" strokeWidth="3"/>
  <path d="M53 49 100 28l47 21" stroke="var(--accent)" strokeWidth="6"/>
  {secretary?<>
   {assistant&&<path d="M63 58h56v64H63Z" fill="var(--brand-100)" stroke="var(--brand-900)" strokeWidth="3"/>}
   <path d="M72 52h47l12 12v63H72Z" fill="var(--surface)" stroke="var(--brand-900)" strokeWidth="3"/>
   <path d="M119 52v14h12M82 78h27M82 89h20M82 100h14" stroke="var(--brand-900)" strokeWidth="3"/>
   <path d="m102 119 5-21 27-35 10 8-27 35Z" fill="var(--accent)" stroke="var(--brand-900)" strokeWidth="3" strokeLinejoin="round"/>
   <path d="m107 98 10 8" stroke="var(--brand-900)" strokeWidth="3"/>
  </>:<>
   <path d="M100 45v9m-28 3 6 7m-19 19h10m59-26-6 7m19 19h-10" stroke="var(--accent)" strokeWidth="4" strokeLinecap="square"/>
   <circle cx="100" cy="83" r="22" fill="var(--accent)"/>
   <path d="m72 100 28-14 28 14v9H72Z" fill="var(--brand-900)"/>
   {vice?<path d="M83 109v22m34-22v22" stroke="var(--brand-900)" strokeWidth="9"/>:<path d="M83 109v22m17-22v22m17-22v22" stroke="var(--brand-900)" strokeWidth="7"/>}
   <path d="M71 134h58" stroke="var(--brand-900)" strokeWidth="4"/>
  </>}
  <path d="M90 145h20" stroke="var(--accent)" strokeWidth="4"/>
 </svg>
}
