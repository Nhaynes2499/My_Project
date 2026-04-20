const PRODUCTS = [
  {
    category: 'Cleanser',
    name: 'CeraVe Foaming Facial Cleanser',
    usage: 'AM + PM',
    icon: '🫧',
  },
  {
    category: 'Niacinamide',
    name: 'The Ordinary Niacinamide 10% + Zinc 1%',
    usage: 'AM only',
    icon: '💧',
  },
  {
    category: 'Moisturiser',
    name: 'Neutrogena Hydro Boost Water Gel',
    usage: 'AM + PM',
    icon: '✨',
  },
  {
    category: 'Sunscreen',
    name: 'La Roche-Posay Anthelios SPF 50',
    usage: 'AM only',
    icon: '☀️',
  },
  {
    category: 'Retinol',
    name: 'The Ordinary Retinol 0.2% in Squalane',
    usage: '3× per week PM',
    icon: '✦',
  },
  {
    category: 'Exfoliant',
    name: 'The Ordinary Salicylic Acid 2% Solution',
    usage: '1× per week PM',
    icon: '◈',
  },
]

export default function ProductList() {
  return (
    <div className="glass-card p-5">
      <h2 className="text-sm font-semibold text-slate-400 uppercase tracking-widest mb-4">
        Your Products
      </h2>
      <ul className="space-y-2">
        {PRODUCTS.map((p) => (
          <li
            key={p.name}
            className="flex items-center gap-3 rounded-xl px-3 py-2.5 bg-white/[0.025] border border-white/[0.04]"
          >
            <span className="text-base w-6 text-center" aria-hidden>{p.icon}</span>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-medium text-slate-200 truncate">{p.name}</p>
              <p className="text-[10px] text-slate-500">{p.category}</p>
            </div>
            <span className="text-[10px] text-slate-500 flex-shrink-0">{p.usage}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}
