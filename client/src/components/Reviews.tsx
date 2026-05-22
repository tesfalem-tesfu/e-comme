import React, { useState } from 'react'
import { Star, ThumbsUp, ThumbsDown, Flag } from 'lucide-react'

interface Review {
  id: number
  user_id: number
  user_name?: string
  rating: number
  title: string
  content: string
  verified_purchase: boolean
  status: string
  created_at: string
  helpful_count?: number
}

interface ReviewsProps {
  reviews: Review[]
  onAddReview: (review: Omit<Review, 'id' | 'user_id' | 'created_at' | 'status'>) => void
  canReview: boolean
}

const ReviewCard: React.FC<{ review: Review }> = ({ review }) => {
  const [helpful, setHelpful] = useState<'yes' | 'no' | null>(null)

  const renderStars = (rating: number) => {
    return Array.from({ length: 5 }, (_, i) => (
      <Star
        key={i}
        className={`w-4 h-4 ${i < rating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}`}
      />
    ))
  }

  return (
    <div className="bg-white border border-gray-200 rounded-lg p-4 space-y-3">
      {/* Review Header */}
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-2">
          <div className="flex">{renderStars(review.rating)}</div>
          <span className="text-sm font-medium text-gray-900">{review.title}</span>
        </div>
        {review.verified_purchase && (
          <span className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded-full">
            ✓ Verified Purchase
          </span>
        )}
      </div>

      {/* Review Content */}
      <p className="text-gray-700 text-sm leading-relaxed">{review.content}</p>

      {/* Review Footer */}
      <div className="flex items-center justify-between pt-2 border-t border-gray-100">
        <div className="flex items-center gap-2">
          <span className="text-xs text-gray-500">
            {review.user_name || 'Anonymous'} • {new Date(review.created_at).toLocaleDateString()}
          </span>
        </div>
        
        {/* Helpful Buttons */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => setHelpful(helpful === 'yes' ? null : 'yes')}
            className={`flex items-center gap-1 text-xs px-2 py-1 rounded transition-colors ${
              helpful === 'yes' 
                ? 'bg-green-100 text-green-700' 
                : 'text-gray-500 hover:text-green-600 hover:bg-green-50'
            }`}
          >
            <ThumbsUp className="w-3 h-3" />
            Helpful ({review.helpful_count || 0})
          </button>
          <button
            onClick={() => setHelpful(helpful === 'no' ? null : 'no')}
            className={`flex items-center gap-1 text-xs px-2 py-1 rounded transition-colors ${
              helpful === 'no' 
                ? 'bg-red-100 text-red-700' 
                : 'text-gray-500 hover:text-red-600 hover:bg-red-50'
            }`}
          >
            <ThumbsDown className="w-3 h-3" />
            Not Helpful
          </button>
          <button className="text-gray-400 hover:text-gray-600 transition-colors">
            <Flag className="w-3 h-3" />
          </button>
        </div>
      </div>
    </div>
  )
}

const ReviewForm: React.FC<{ onSubmit: (data: any) => void; onCancel: () => void }> = ({ onSubmit, onCancel }) => {
  const [rating, setRating] = useState(0)
  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!rating || !title || !content) return

    setSubmitting(true)
    try {
      await onSubmit({ rating, title, content })
      setRating(0)
      setTitle('')
      setContent('')
    } catch (error) {
      console.error('Failed to submit review:', error)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="bg-white border border-gray-200 rounded-lg p-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">Write a Review</h3>
      
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Rating */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Rating *</label>
          <div className="flex gap-1">
            {Array.from({ length: 5 }, (_, i) => (
              <button
                key={i}
                type="button"
                onClick={() => setRating(i + 1)}
                className={`p-1 transition-colors ${
                  i < rating ? 'text-yellow-400' : 'text-gray-300 hover:text-yellow-400'
                }`}
              >
                <Star className={`w-6 h-6 ${i < rating ? 'fill-current' : ''}`} />
              </button>
            ))}
          </div>
        </div>

        {/* Title */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Title *</label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            placeholder="Summarize your experience"
            maxLength={200}
            required
          />
        </div>

        {/* Content */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Review *</label>
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent resize-none"
            rows={4}
            placeholder="Share your thoughts about the product"
            required
          />
        </div>

        {/* Actions */}
        <div className="flex gap-3">
          <button
            type="submit"
            disabled={submitting || !rating || !title || !content}
            className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {submitting ? 'Submitting...' : 'Submit Review'}
          </button>
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  )
}

const Reviews: React.FC<ReviewsProps> = ({ reviews, onAddReview, canReview }) => {
  const [showForm, setShowForm] = useState(false)
  const [sortBy, setSortBy] = useState<'recent' | 'helpful' | 'rating'>('recent')

  const sortedReviews = [...reviews].sort((a, b) => {
    switch (sortBy) {
      case 'recent':
        return new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      case 'helpful':
        return (b.helpful_count || 0) - (a.helpful_count || 0)
      case 'rating':
        return b.rating - a.rating
      default:
        return 0
    }
  })

  const approvedReviews = sortedReviews.filter(r => r.status === 'approved')

  return (
    <div className="space-y-6">
      {/* Reviews Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-gray-900">Customer Reviews</h2>
          <p className="text-sm text-gray-600">
            {approvedReviews.length} review{approvedReviews.length !== 1 ? 's' : ''}
          </p>
        </div>
        
        {/* Sort Options */}
        <div className="flex items-center gap-2">
          <span className="text-sm text-gray-600">Sort by:</span>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as any)}
            className="px-3 py-1 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-purple-500"
          >
            <option value="recent">Most Recent</option>
            <option value="helpful">Most Helpful</option>
            <option value="rating">Highest Rating</option>
          </select>
        </div>
      </div>

      {/* Add Review Button */}
      {canReview && (
        <button
          onClick={() => setShowForm(!showForm)}
          className="w-full px-4 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors font-medium"
        >
          {showForm ? 'Cancel Review' : 'Write a Review'}
        </button>
      )}

      {/* Review Form */}
      {showForm && canReview && (
        <ReviewForm
          onSubmit={onAddReview}
          onCancel={() => setShowForm(false)}
        />
      )}

      {/* Reviews List */}
      <div className="space-y-4">
        {approvedReviews.length > 0 ? (
          approvedReviews.map((review) => (
            <ReviewCard key={review.id} review={review} />
          ))
        ) : (
          <div className="text-center py-8 text-gray-500">
            <Star className="w-12 h-12 mx-auto mb-2 text-gray-300" />
            <p>No reviews yet. Be the first to review this product!</p>
          </div>
        )}
      </div>
    </div>
  )
}

export default Reviews
