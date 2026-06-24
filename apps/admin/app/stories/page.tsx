'use client'
import { useEffect, useState } from 'react'
import { Plus, Trash2, Play, Image as ImageIcon } from 'lucide-react'
import Sidebar from '@/components/Sidebar'
import AuthGuard from '@/components/AuthGuard'
import { useAuthStore } from '@/store/authStore'
import {
  getStories, createStory, deleteStory,
  getFeedVideos, createFeedVideo, deleteFeedVideo,
  uploadFile,
} from '@/lib/api'
import type { Story, FeedVideo } from '@restaurant/shared'

export default function StoriesPage() {
  const user = useAuthStore((s) => s.user)
  const [stories, setStories] = useState<Story[]>([])
  const [feedVideos, setFeedVideos] = useState<FeedVideo[]>([])
  const [loading, setLoading] = useState(true)
  const [uploading, setUploading] = useState<'story' | 'feed' | null>(null)
  const [storyCaption, setStoryCaption] = useState('')
  const [feedCaption, setFeedCaption] = useState('')

  const restaurantId = user?.restaurantId ?? ''

  const load = async () => {
    if (!restaurantId) return
    const [s, f] = await Promise.all([getStories(restaurantId), getFeedVideos(restaurantId)])
    setStories(s)
    setFeedVideos(f)
    setLoading(false)
  }

  useEffect(() => { load() }, [restaurantId])

  const handleUploadStory = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setUploading('story')
    try {
      const isVideo = file.type.startsWith('video/')
      const uploaded = await uploadFile(file, isVideo ? 'video' : 'image')
      await createStory({
        mediaUrl: uploaded.url,
        type: isVideo ? 'video' : 'image',
        caption: storyCaption || undefined,
        expiresInHours: 24,
      })
      setStoryCaption('')
      await load()
    } finally {
      setUploading(null)
      e.target.value = ''
    }
  }

  const handleUploadFeed = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setUploading('feed')
    try {
      const uploaded = await uploadFile(file, 'video')
      await createFeedVideo({
        url: uploaded.url,
        thumbnailUrl: uploaded.thumbnailUrl,
        caption: feedCaption || undefined,
      })
      setFeedCaption('')
      await load()
    } finally {
      setUploading(null)
      e.target.value = ''
    }
  }

  const handleDeleteStory = async (id: string) => {
    await deleteStory(id)
    setStories((prev) => prev.filter((s) => s.id !== id))
  }

  const handleDeleteFeed = async (id: string) => {
    await deleteFeedVideo(id)
    setFeedVideos((prev) => prev.filter((v) => v.id !== id))
  }

  const hoursLeft = (expiresAt: string) => {
    const diff = new Date(expiresAt).getTime() - Date.now()
    const hrs = Math.max(0, Math.floor(diff / 3600000))
    return `${hrs}h left`
  }

  return (
    <AuthGuard>
      <div className="flex h-screen overflow-hidden">
        <Sidebar />
        <main className="flex-1 overflow-y-auto p-6">
          <h1 className="text-2xl font-bold text-white mb-6">Stories & Reels</h1>

          {/* Stories section */}
          <section className="mb-10">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-white font-semibold">Stories</h2>
                <p className="text-neutral-500 text-xs mt-0.5">Visible in the customer app stories bar · expires in 24h</p>
              </div>
            </div>

            {/* Upload story */}
            <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-4 mb-4 flex gap-3 flex-wrap items-center">
              <input
                value={storyCaption}
                onChange={(e) => setStoryCaption(e.target.value)}
                placeholder="Story caption (optional)…"
                className="flex-1 min-w-48 bg-neutral-800 border border-neutral-700 text-white text-sm rounded-xl px-3 py-2.5 placeholder-neutral-600 focus:outline-none focus:border-orange-500"
              />
              <label className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold cursor-pointer transition-colors ${uploading === 'story' ? 'bg-neutral-700 text-neutral-400' : 'bg-orange-500 hover:bg-orange-400 text-white'}`}>
                {uploading === 'story' ? (
                  <span>Uploading…</span>
                ) : (
                  <>
                    <Plus size={16} />
                    Upload Story
                  </>
                )}
                <input type="file" accept="image/*,video/*" className="hidden" onChange={handleUploadStory} disabled={!!uploading} />
              </label>
            </div>

            {loading ? (
              <div className="h-24 flex items-center justify-center">
                <div className="animate-spin rounded-full h-6 w-6 border-2 border-orange-500 border-t-transparent" />
              </div>
            ) : stories.length === 0 ? (
              <div className="border-2 border-dashed border-neutral-800 rounded-2xl p-8 text-center">
                <ImageIcon className="mx-auto text-neutral-600 mb-2" size={32} />
                <p className="text-neutral-600 text-sm">No active stories</p>
              </div>
            ) : (
              <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8 gap-3">
                {stories.map((story) => (
                  <div key={story.id} className="relative group aspect-[9/16] rounded-xl overflow-hidden bg-neutral-800">
                    {story.type === 'video' ? (
                      <div className="w-full h-full flex items-center justify-center bg-neutral-800">
                        <Play className="text-white/60" size={24} />
                      </div>
                    ) : (
                      <img src={story.mediaUrl} alt="" className="w-full h-full object-cover" />
                    )}
                    <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-between p-2">
                      <span className="text-white text-xs font-medium">{hoursLeft(story.expiresAt)}</span>
                      <button onClick={() => handleDeleteStory(story.id)} className="p-1.5 bg-red-500 rounded-lg">
                        <Trash2 size={12} className="text-white" />
                      </button>
                    </div>
                    {story.caption && (
                      <div className="absolute bottom-0 left-0 right-0 p-2 bg-gradient-to-t from-black/80 to-transparent">
                        <p className="text-white text-xs truncate">{story.caption}</p>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Feed / Reels section */}
          <section>
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-white font-semibold">Reels Feed</h2>
                <p className="text-neutral-500 text-xs mt-0.5">Full-screen videos shown in the Reels tab · video only</p>
              </div>
            </div>

            <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-4 mb-4 flex gap-3 flex-wrap items-center">
              <input
                value={feedCaption}
                onChange={(e) => setFeedCaption(e.target.value)}
                placeholder="Reel caption (optional)…"
                className="flex-1 min-w-48 bg-neutral-800 border border-neutral-700 text-white text-sm rounded-xl px-3 py-2.5 placeholder-neutral-600 focus:outline-none focus:border-orange-500"
              />
              <label className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold cursor-pointer transition-colors ${uploading === 'feed' ? 'bg-neutral-700 text-neutral-400' : 'bg-orange-500 hover:bg-orange-400 text-white'}`}>
                {uploading === 'feed' ? <span>Uploading…</span> : <><Plus size={16} />Upload Reel</>}
                <input type="file" accept="video/*" className="hidden" onChange={handleUploadFeed} disabled={!!uploading} />
              </label>
            </div>

            {!loading && feedVideos.length === 0 ? (
              <div className="border-2 border-dashed border-neutral-800 rounded-2xl p-8 text-center">
                <Play className="mx-auto text-neutral-600 mb-2" size={32} />
                <p className="text-neutral-600 text-sm">No reel videos yet</p>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
                {feedVideos.map((video) => (
                  <div key={video.id} className="relative group aspect-[9/16] rounded-xl overflow-hidden bg-neutral-800">
                    {video.thumbnailUrl ? (
                      <img src={video.thumbnailUrl} alt="" className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <Play className="text-white/40" size={32} />
                      </div>
                    )}
                    <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-end justify-between p-2">
                      <p className="text-white text-xs truncate flex-1 mr-2">{video.caption}</p>
                      <button onClick={() => handleDeleteFeed(video.id)} className="p-1.5 bg-red-500 rounded-lg flex-shrink-0">
                        <Trash2 size={12} className="text-white" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </main>
      </div>
    </AuthGuard>
  )
}
