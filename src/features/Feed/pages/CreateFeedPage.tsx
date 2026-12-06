import React, { useState, useRef } from 'react'
import Avatar from '../../../Shared/components/Avatar'
import { useMySummary } from '../../../Shared/useMySummary'
import AppButton from '../../../Shared/components/Button'
import {
  X,
  ImagePlus,
  BarChart3,
  Plus,
  ArrowLeft,
  Globe,
  Check,
} from 'lucide-react'
import { type CreatePostData, createPost } from '../api'
import { toast } from 'react-toastify'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { uploadImageDirect } from '../../../Shared/api'
import { useAuthStore } from '../../auth/useAuthStore'

const MAX_POLL_OPTIONS = 5
const MIN_POLL_OPTIONS = 2
const MAX_POST_LENGTH = 500
const OPTION_LETTERS = ['A', 'B', 'C', 'D', 'E']

const CreateFeedPage = () => {
  const [postTextValue, setTextValue] = useState('')
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const [uploadProgress, setUploadProgress] = useState<number | null>(null)
  const [uploadedUrl, setUploadedUrl] = useState<string | null>(null)
  const [iscreatePostLoading, setIsCreatePostLoading] = useState(false)
  const [uploadStatus, setUploadStatus] = useState<
    'idle' | 'uploading' | 'success' | 'error'
  >('idle')
  const [searchParams] = useSearchParams()
  const [showPoll, setShowPoll] = useState(searchParams.get('poll') === '1')
  const [pollOptions, setPollOptions] = useState<string[]>(['', ''])
  const fileInputRef = useRef<HTMLInputElement>(null)
  const navigate = useNavigate()
  const authUserName = useAuthStore((s) => s.authUserName)
  const me = useMySummary()

  const displayName = authUserName ? `@${authUserName}` : 'You'
  const trimmedLength = postTextValue.trim().length
  const isUploadingImage = uploadStatus === 'uploading'
  const isPublishDisabled =
    trimmedLength === 0 || iscreatePostLoading || isUploadingImage
  const countColor =
    postTextValue.length >= MAX_POST_LENGTH
      ? 'text-red-500'
      : postTextValue.length > 400
        ? 'text-amber-600'
        : 'text-[#8e8496]'

  const validatePost = (): boolean => {
    if (postTextValue.trim() === '') {
      toast.error('Write something first')
      return false
    }
    if (showPoll) {
      const cleaned = pollOptions.map((o) => o.trim()).filter((o) => o !== '')
      if (cleaned.length < MIN_POLL_OPTIONS) {
        toast.error('Poll needs at least 2 options')
        return false
      }
      if (cleaned.length > MAX_POLL_OPTIONS) {
        toast.error(`Poll can have at most ${MAX_POLL_OPTIONS} options`)
        return false
      }
      if (cleaned.some((o) => o.length > 280)) {
        toast.error('Each poll option must be 280 characters or fewer')
        return false
      }
    }
    return true
  }

  const handleCreatePost = async () => {
    if (!validatePost()) return
    setIsCreatePostLoading(true)
    try {
      const postData: CreatePostData = {
        text: postTextValue.trim(),
        image: uploadedUrl,
      }
      if (showPoll) {
        postData.poll_options = pollOptions
          .map((o) => o.trim())
          .filter((o) => o !== '')
      }
      await createPost(postData)
      toast.success('Post published')
      navigate('/home/feeds')
    } catch (err) {
      console.error('Error creating post:', err)
      const serverMessage = (
        err as { response?: { data?: { message?: string } } }
      )?.response?.data?.message
      toast.error(
        serverMessage && serverMessage.trim() !== ''
          ? serverMessage
          : 'Error creating post',
      )
      setIsCreatePostLoading(false)
    }
  }

  const handleAddPollOption = () => {
    if (pollOptions.length >= MAX_POLL_OPTIONS) {
      toast.info(`Maximum ${MAX_POLL_OPTIONS} options`)
      return
    }
    setPollOptions((prev) => [...prev, ''])
  }

  const handleRemovePollOption = (index: number) => {
    if (pollOptions.length <= MIN_POLL_OPTIONS) return
    setPollOptions((prev) => prev.filter((_, i) => i !== index))
  }

  const handlePollOptionChange = (index: number, value: string) => {
    setPollOptions((prev) => prev.map((opt, i) => (i === index ? value : opt)))
  }

  const handleTogglePoll = () => {
    if (showPoll) {
      setShowPoll(false)
      setPollOptions(['', ''])
    } else {
      setShowPoll(true)
    }
  }

  const handleImageClick = () => {
    fileInputRef.current?.click()
  }

  const handleImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0]
      setPreviewUrl(URL.createObjectURL(file))
      setUploadProgress(0)
      setUploadStatus('uploading')
      try {
        const url = await uploadImageDirect(file, 'posts', (percent) => {
          setUploadProgress(percent)
        })
        setUploadedUrl(url)
        setUploadStatus('success')
      } catch (err) {
        console.error('Upload error', err)
        setUploadStatus('error')
        toast.error('Error uploading image')
      }
    }
  }

  const handleClearImage = () => {
    if (fileInputRef.current) fileInputRef.current.value = ''
    setPreviewUrl(null)
    setUploadProgress(null)
    setUploadedUrl(null)
    setUploadStatus('idle')
  }

  const chipCls = (on: boolean) =>
    [
      'inline-flex items-center gap-2 rounded-full px-3.5 py-2 text-[14px] font-medium transition-colors',
      on ? 'bg-[#120a16] text-white' : 'bg-[#f5f5f7] text-[#120a16] hover:bg-[#efeff1]',
    ].join(' ')

  return (
    <div className="min-h-screen">
      {/* Mobile top bar */}
      <nav className="sticky top-0 z-40 -mx-4 flex h-16 items-center gap-3 bg-white/95 px-4 backdrop-blur-md sm:-mx-6 sm:px-6 lg:hidden">
        <button
          type="button"
          onClick={() => navigate(-1)}
          aria-label="Close"
          className="grid h-10 w-10 place-items-center rounded-full border border-[#e9e9ec] bg-white"
        >
          <X className="h-5 w-5" />
        </button>
        <h1 className="flex-1 text-[18px] font-bold tracking-[-0.01em]">Create post</h1>
        <AppButton loading={iscreatePostLoading} size="md" disabled={isPublishDisabled} onClick={handleCreatePost}>
          Publish
        </AppButton>
      </nav>

      <main className="mx-auto w-full max-w-[680px] pb-28 pt-2 lg:pb-14 lg:pt-2">
        {/* Desktop title */}
        <div className="mb-5 hidden items-center gap-3 lg:flex">
          <button
            type="button"
            onClick={() => navigate(-1)}
            aria-label="Go back"
            className="grid h-10 w-10 place-items-center rounded-full border border-[#e9e9ec] bg-white hover:border-[#120a16]"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
          <div>
            <h1 className="text-[24px] font-bold leading-tight tracking-[-0.02em]">Create post</h1>
            <p className="text-[14px] text-[#8e8496]">Share something with the community</p>
          </div>
        </div>

        <section className="rounded-[24px] border border-[#e9e9ec] bg-white p-4 sm:p-6">
          {/* Author */}
          <div className="flex items-center gap-3">
            <Avatar src={me.image} name={me.name || authUserName} size={44} />
            <div className="min-w-0">
              <p className="truncate text-[15px] font-bold text-[#120a16]">{me.name || displayName}</p>
              <span className="mt-0.5 inline-flex items-center gap-1.5 rounded-full bg-[#f2f2f4] px-2 py-0.5 text-[12px] font-semibold text-[#120a16]">
                <Globe className="h-3 w-3" />
                Community feed
              </span>
            </div>
          </div>

          {/* Text */}
          <label htmlFor="post-text" className="sr-only">
            Post text
          </label>
          <textarea
            id="post-text"
            value={postTextValue}
            onChange={(e) => setTextValue(e.target.value)}
            placeholder="What's on your mind?"
            rows={4}
            maxLength={MAX_POST_LENGTH}
            className="mt-4 min-h-[110px] w-full resize-none bg-transparent text-[17px] leading-[1.55] text-[#120a16] placeholder:text-[#8e8496] focus:outline-none sm:text-[19px]"
          />

          {/* Photo preview */}
          <input type="file" accept="image/*" className="hidden" ref={fileInputRef} onChange={handleImageChange} />
          {previewUrl && (
            <div className="relative mt-2 overflow-hidden rounded-[18px] bg-[#f5f5f7]">
              <img src={previewUrl} alt="Upload preview" className="max-h-[320px] w-full object-cover" />
              {isUploadingImage && (
                <div className="absolute inset-x-0 bottom-0 bg-black/55 p-3">
                  <div className="mb-1.5 flex items-center justify-between text-xs font-medium text-white">
                    <span>Uploading…</span>
                    <span className="tabular-nums">{uploadProgress}%</span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/25">
                    <div className="h-full rounded-full bg-white transition-all duration-300" style={{ width: `${uploadProgress || 0}%` }} />
                  </div>
                </div>
              )}
              {uploadStatus === 'success' && (
                <span className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-[#120a16]/70 px-2.5 py-1 text-[11px] font-semibold text-white">
                  <Check className="h-3 w-3" /> Uploaded
                </span>
              )}
              <button
                type="button"
                onClick={handleClearImage}
                aria-label="Remove photo"
                className="absolute right-3 top-3 grid h-8 w-8 place-items-center rounded-full bg-[#120a16]/60 text-white transition-colors hover:bg-[#120a16]/80"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          )}

          {/* Poll builder */}
          {showPoll && (
            <div className="mt-4 rounded-[18px] bg-[#f5f5f7] p-4">
              <div className="mb-3 flex items-center gap-2">
                <BarChart3 className="h-4 w-4 text-[#120a16]" />
                <p className="flex-1 text-[14px] font-semibold text-[#120a16]">Poll options</p>
                <span className="text-[12px] text-[#8e8496]">
                  {pollOptions.length}/{MAX_POLL_OPTIONS}
                </span>
                <button type="button" onClick={handleTogglePoll} className="ml-2 text-[13px] font-medium text-[#5e5668] hover:text-[#120a16]">
                  Remove poll
                </button>
              </div>
              <div className="space-y-2.5">
                {pollOptions.map((opt, idx) => (
                  <div
                    key={idx}
                    className="flex items-center gap-2.5 rounded-xl border border-[#e9e9ec] bg-white px-3 focus-within:border-[#120a16]"
                  >
                    <span className="text-[12px] font-bold text-[#a8a1ae]">{OPTION_LETTERS[idx] ?? idx + 1}</span>
                    <input
                      type="text"
                      value={opt}
                      onChange={(e) => handlePollOptionChange(idx, e.target.value)}
                      placeholder={`Option ${idx + 1}`}
                      maxLength={280}
                      aria-label={`Poll option ${idx + 1}`}
                      className="h-12 min-w-0 flex-1 bg-transparent text-[15px] text-[#120a16] placeholder:text-[#8e8496] focus:outline-none"
                    />
                    {opt.length > 0 && <span className="text-[12px] tabular-nums text-[#8e8496]">{opt.length} / 280</span>}
                    {pollOptions.length > MIN_POLL_OPTIONS && (
                      <button
                        type="button"
                        onClick={() => handleRemovePollOption(idx)}
                        aria-label={`Remove option ${idx + 1}`}
                        className="grid h-8 w-8 shrink-0 place-items-center rounded-full text-[#8e8496] hover:bg-[#f5f5f7] hover:text-[#120a16]"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
              {pollOptions.length < MAX_POLL_OPTIONS && (
                <button
                  type="button"
                  onClick={handleAddPollOption}
                  className="mt-3 inline-flex items-center gap-2 text-[14px] font-semibold text-[#6e1fa3]"
                >
                  <Plus className="h-4 w-4" />
                  Add option
                </button>
              )}
            </div>
          )}

          {/* Toolbar */}
          <div className="mt-4 flex items-center gap-2 border-t border-[#efeff1] pt-4">
            <button type="button" onClick={handleImageClick} className={chipCls(!!previewUrl)}>
              <ImagePlus className="h-[18px] w-[18px]" />
              Photo
            </button>
            <button type="button" onClick={handleTogglePoll} aria-pressed={showPoll} className={chipCls(showPoll)}>
              <BarChart3 className="h-[18px] w-[18px]" />
              Poll
            </button>
            <span className={`ml-auto whitespace-nowrap text-[13px] tabular-nums ${countColor}`}>
              {postTextValue.length} / {MAX_POST_LENGTH}
            </span>
            <span className="hidden lg:block">
              <AppButton loading={iscreatePostLoading} size="md" disabled={isPublishDisabled} onClick={handleCreatePost}>
                Publish
              </AppButton>
            </span>
          </div>
        </section>
      </main>
    </div>
  )
}

export default CreateFeedPage
