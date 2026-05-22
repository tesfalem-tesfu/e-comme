import React from 'react'

export const SkeletonCard: React.FC = () => (
  <div className="bg-white border border-gray-200 rounded-lg overflow-hidden animate-pulse">
    <div className="aspect-square bg-gray-200" />
    <div className="p-4 space-y-3">
      <div className="h-3 bg-gray-200 rounded w-1/3" />
      <div className="h-4 bg-gray-200 rounded w-full" />
      <div className="h-4 bg-gray-200 rounded w-3/4" />
      <div className="flex gap-1 mt-2">
        {Array.from({ length: 5 }, (_, i) => <div key={i} className="w-3 h-3 bg-gray-200 rounded-full" />)}
      </div>
      <div className="h-6 bg-gray-200 rounded w-1/2 mt-2" />
    </div>
  </div>
)

export const SkeletonRow: React.FC = () => (
  <div className="flex gap-4 p-4 border border-gray-200 rounded-lg animate-pulse">
    <div className="w-20 h-20 bg-gray-200 rounded-lg shrink-0" />
    <div className="flex-1 space-y-2">
      <div className="h-4 bg-gray-200 rounded w-3/4" />
      <div className="h-3 bg-gray-200 rounded w-1/2" />
      <div className="h-3 bg-gray-200 rounded w-1/4" />
    </div>
    <div className="w-16 h-6 bg-gray-200 rounded" />
  </div>
)

export const SkeletonText: React.FC<{ lines?: number }> = ({ lines = 3 }) => (
  <div className="space-y-2 animate-pulse">
    {Array.from({ length: lines }, (_, i) => (
      <div key={i} className={`h-4 bg-gray-200 rounded ${i === lines - 1 ? 'w-2/3' : 'w-full'}`} />
    ))}
  </div>
)

export default SkeletonCard
