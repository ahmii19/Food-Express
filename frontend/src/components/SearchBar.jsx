import { useState } from 'react'
import { HiOutlineMagnifyingGlass, HiOutlineFunnel, HiOutlineChevronDown } from 'react-icons/hi2'

export default function SearchBar({
  value,
  onChange,
  placeholder = 'Search...',
  onFilterChange,
  filterOptions = [],
  filterValue,
  className = '',
}) {
  const [filterOpen, setFilterOpen] = useState(false)

  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <div className="relative flex-1">
        <HiOutlineMagnifyingGlass className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="w-full pl-11 pr-4 py-2.5 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-orange-400 focus:border-transparent transition-all"
        />
      </div>

      {filterOptions.length > 0 && (
        <div className="relative">
          <button
            onClick={() => setFilterOpen(!filterOpen)}
            className="flex items-center gap-2 px-3.5 py-2.5 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors text-sm text-gray-600 dark:text-gray-300"
          >
            <HiOutlineFunnel className="w-4 h-4" />
            <span className="hidden sm:inline">{filterValue || 'Filter'}</span>
            <HiOutlineChevronDown className="w-3.5 h-3.5" />
          </button>

          {filterOpen && (
            <>
              <div className="fixed inset-0 z-10" onClick={() => setFilterOpen(false)} />
              <div className="absolute right-0 mt-1 w-44 bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 overflow-hidden z-20">
                {filterOptions.map((opt) => (
                  <button
                    key={opt.value}
                    onClick={() => {
                      onFilterChange?.(opt.value)
                      setFilterOpen(false)
                    }}
                    className={`w-full px-4 py-2.5 text-left text-sm transition-colors ${
                      filterValue === opt.value
                        ? 'bg-orange-50 dark:bg-orange-900/20 text-orange-600 dark:text-orange-400 font-medium'
                        : 'text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </>
          )}
        </div>
      )}
    </div>
  )
}
