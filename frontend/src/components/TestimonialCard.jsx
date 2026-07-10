export default function TestimonialCard({ name, text, avatar }) {
  return (
    <div className="card p-6 text-center">
      <img src={avatar} alt={name} className="w-16 h-16 rounded-full mx-auto mb-4 object-cover" />
      <p className="text-gray-600 dark:text-gray-400 mb-3 italic">&quot;{text}&quot;</p>
      <h4 className="font-semibold">{name}</h4>
    </div>
  )
}
