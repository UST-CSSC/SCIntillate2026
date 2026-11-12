import { sdgs } from '../data/sdgs'
export default function SdgLabel({ id }) {
 const goal = sdgs.find(item => item.id === id)
 return <span className="sdg-label">{goal && <img src={goal.icon} alt="" width="28" height="28" />}<span>{goal ? `${goal.id}: ${goal.name}` : id}</span></span>
}
