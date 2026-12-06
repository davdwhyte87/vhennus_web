import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { toast } from 'react-toastify'
import axios from 'axios'
import { ImagePlus, Loader2, Plus, Search, Users, X } from 'lucide-react'
import PageHeader from '../../../Shared/components/PageHeader.tsx'
import { uploadImageDirect } from '../../../Shared/api.ts'
import AppButton from '../../../Shared/components/Button.tsx'
import GroupListItem from '../components/GroupListItem.tsx'
import Avatar from '../../../Shared/components/Avatar.tsx'
import {
  createGroupAPI,
  getCallAPI,
  getMyGroupsAPI,
  listGroupCategoriesAPI,
  searchGroupsAPI,
  type GroupDetail,
  type MyGroupItem,
} from '../api.ts'
import { useGroupStore } from '../useGroupStore.ts'
import { useGroupCallStore } from '../useGroupCallStore.ts'
import { useAuthStore } from '../../auth/useAuthStore.ts'

export const GroupsListPage = () => {
  const navigate = useNavigate()
  const [tab, setTab] = useState<'mine' | 'discover'>('mine')
  const [groups, setGroups] = useState<MyGroupItem[]>([])
  const [results, setResults] = useState<GroupDetail[]>([])
  const [searchTerm, setSearchTerm] = useState('')
  const [category, setCategory] = useState('')
  const [categories, setCategories] = useState<string[]>([])
  const [loading, setLoading] = useState(true)
  const [searching, setSearching] = useState(false)
  const [showCreate, setShowCreate] = useState(false)
  const unreadByGroup = useGroupStore((s) => s.unreadByGroup)
  const unreadTotal = useGroupStore((s) => s.unreadTotal)
  const setGroupsStore = useGroupStore((s) => s.setGroups)
  const refreshUnread = useGroupStore((s) => s.refreshUnread)
  const callsByGroup = useGroupCallStore((s) => s.callsByGroup)
  const myName = useAuthStore((s) => s.authUserName ?? '')

  const loadMine = async () => {
    setLoading(true)
    try {
      const resp = await getMyGroupsAPI()
      setGroups(resp.data ?? [])
      setGroupsStore(resp.data ?? [])
      // One-off sweep so calls that started before this tab opened still show
      // as LIVE. WS broadcasts cover every change after this. Only active
      // states are stored to avoid a slow response clobbering fresh WS state.
      void Promise.allSettled(
        (resp.data ?? []).map((g) =>
          getCallAPI(g.id).then((r) => {
            if (r.data?.active) useGroupCallStore.getState().setCall(r.data)
          }),
        ),
      ).catch(() => {})
    } catch (err) {
      if (axios.isAxiosError(err)) toast.error(err.response?.data?.message || 'Error loading groups')
      else toast.error('Error loading groups')
    } finally {
      setLoading(false)
    }
  }

  const runSearch = async () => {
    setSearching(true)
    try {
      const resp = await searchGroupsAPI({
        q: searchTerm.trim() || undefined,
        category: category || undefined,
        limit: 30,
      })
      setResults(resp.data ?? [])
    } catch (err) {
      if (axios.isAxiosError(err)) toast.error(err.response?.data?.message || 'Search failed')
    } finally {
      setSearching(false)
    }
  }

  useEffect(() => {
    loadMine()
    refreshUnread()
    listGroupCategoriesAPI()
      .then((r) => setCategories((r.data ?? []).map((c) => c.name)))
      .catch(() => {})
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    if (tab === 'discover') runSearch()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tab])

  const countOf = (g: (typeof groups)[number]) => unreadByGroup[g.id] ?? g.unread_count ?? 0
  const liveGroups = groups.filter((g) => callsByGroup[g.id]?.active)
  const rest = groups.filter((g) => !callsByGroup[g.id]?.active)
  const unreadGroups = rest.filter((g) => countOf(g) > 0)
  const readGroups = rest.filter((g) => countOf(g) === 0)
  const liveCountOf = (id: string) => callsByGroup[id]?.participants?.length ?? 0

  return (
    <div className="mx-auto min-h-screen w-full max-w-[680px] px-4 lg:px-6">
      <header className="sticky top-0 z-30 bg-white/95 pb-3 pt-5 backdrop-blur-md lg:pt-7">
        <div className="mb-4 flex items-center justify-between">
          <PageHeader eyebrow={`${groups.length} group${groups.length === 1 ? '' : 's'}`} title="Groups" />
          <button
            type="button"
            onClick={() => setShowCreate(true)}
            aria-label="Create group"
            className="flex h-10 items-center gap-1.5 rounded-full bg-[#6e1fa3] px-4 text-[14px] font-semibold text-white hover:bg-[#5b1a8a]"
          >
            <Plus className="h-[18px] w-[18px]" /> <span className="hidden sm:inline">New group</span>
          </button>
        </div>
        <div className="flex gap-1 rounded-full bg-[#f2f2f4] p-1">
          {(['mine', 'discover'] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTab(t)}
              className={`flex-1 rounded-full py-2 text-[14px] font-semibold capitalize transition-colors ${
                tab === t ? 'bg-white text-[#120a16] shadow-[0_1px_3px_rgba(18,10,22,0.08)]' : 'text-[#5e5668] hover:text-[#120a16]'
              }`}
            >
              {t === 'mine' ? `My groups${unreadTotal > 0 ? ` (${unreadTotal})` : ''}` : 'Discover'}
            </button>
          ))}
        </div>
        {tab === 'discover' && (
          <div className="mt-3 flex flex-col gap-2 sm:flex-row">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-[#8e8496]" />
              <input
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && runSearch()}
                placeholder="Search by name..."
                className="h-12 w-full rounded-[14px] bg-[#f5f5f7] pl-11 pr-4 outline-none placeholder:text-[#8e8496] focus:ring-2 focus:ring-[#120a16]/10"
              />
            </div>
            <div className="flex gap-2">
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="h-12 rounded-[14px] border border-[#e9e9ec] bg-white px-3 text-[14px] outline-none"
              >
                <option value="">All categories</option>
                {categories.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
              <AppButton onClick={runSearch}>Search</AppButton>
            </div>
          </div>
        )}
      </header>

      <main className="pb-20">
        {tab === 'mine' ? (
          loading ? (
            <div className="flex items-center justify-center gap-2 py-20 text-[#5e5668]">
              <Loader2 className="h-5 w-5 animate-spin" /> Loading groups…
            </div>
          ) : groups.length === 0 ? (
            <div className="flex flex-col items-center px-4 py-24">
              <div className="mb-6 grid h-24 w-24 place-items-center rounded-full bg-[#f5f5f7]">
                <Users className="h-12 w-12 text-[#6e1fa3]" />
              </div>
              <h3 className="mb-2 text-[20px] font-bold text-[#120a16]">No groups yet</h3>
              <p className="mb-6 max-w-sm text-center text-[#5e5668]">
                Create one or discover public groups to join.
              </p>
              <AppButton onClick={() => setShowCreate(true)}>Create group</AppButton>
            </div>
          ) : (
            <div className="space-y-1 pt-2">
              {liveGroups.length > 0 && (
                <>
                  <div className="flex items-center justify-between px-2">
                    <h2 className="flex items-center gap-1.5 text-[13px] font-bold uppercase tracking-[0.06em] text-[#1f8a5b]">
                      <span className="h-2 w-2 animate-pulse rounded-full bg-[#1f8a5b]" />
                      Live now
                    </h2>
                    <span className="text-xs text-[#5e5668]">
                      {liveGroups.length} call{liveGroups.length === 1 ? '' : 's'}
                    </span>
                  </div>
                  {liveGroups.map((g) => (
                    <GroupListItem key={g.id} group={g} unreadCount={countOf(g)} live liveCount={liveCountOf(g.id)} />
                  ))}
                </>
              )}
              {unreadGroups.length > 0 && (
                <>
                  <div className="flex items-center justify-between px-2">
                    <h2 className="text-[13px] font-bold uppercase tracking-[0.06em] text-[#8e8496]">Recent</h2>
                    <span className="text-xs text-[#5e5668]">
                      {unreadGroups.length} unread group{unreadGroups.length === 1 ? '' : 's'}
                    </span>
                  </div>
                  {unreadGroups.map((g) => (
                    <GroupListItem key={g.id} group={g} unreadCount={countOf(g)} />
                  ))}
                  <h2 className="px-2 pt-4 text-[13px] font-bold uppercase tracking-[0.06em] text-[#8e8496]">All groups</h2>
                </>
              )}
              {readGroups.map((g) => (
                <GroupListItem key={g.id} group={g} unreadCount={0} />
              ))}
            </div>
          )
        ) : searching ? (
          <div className="flex items-center justify-center gap-2 py-20 text-[#5e5668]">
            <Loader2 className="h-5 w-5 animate-spin" /> Searching…
          </div>
        ) : results.length === 0 ? (
          <p className="py-20 text-center text-[#5e5668]">No public groups found. Try another search.</p>
        ) : (
          <div className="space-y-2 pt-4">
            {results.map((g) => (
              <button
                key={g.id}
                type="button"
                onClick={() => navigate(g.is_member ? `/home/groups/${g.id}` : `/home/groups/join/${g.invite_code}`)}
                className="flex w-full items-center gap-3 rounded-2xl bg-white p-3 text-left hover:bg-[#f5f5f7]"
              >
                <Avatar src={g.image} name={g.name} size={52} className="!rounded-[16px]" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[15px] font-semibold text-[#120a16]">{g.name}</p>
                  <p className="truncate text-sm text-[#5e5668]">{g.about || 'No description'}</p>
                  <p className="text-xs text-[#8e8496]">
                    {g.member_count} members{g.is_member ? ' · Joined' : ''}
                  </p>
                </div>
              </button>
            ))}
          </div>
        )}
      </main>

      {showCreate && (
        <CreateGroupModal
          categories={categories}
          ownerName={myName}
          onClose={() => setShowCreate(false)}
          onCreated={(id) => {
            setShowCreate(false)
            loadMine()
            navigate(`/home/groups/${id}`)
          }}
        />
      )}
    </div>
  )
}

function CreateGroupModal({
  categories,
  ownerName,
  onClose,
  onCreated,
}: {
  categories: string[]
  ownerName: string
  onClose: () => void
  onCreated: (id: string) => void
}) {
  const [name, setName] = useState('')
  const [about, setAbout] = useState('')
  const [isPrivate, setIsPrivate] = useState(false)
  const [picked, setPicked] = useState<string[]>([])
  const [categoryQuery, setCategoryQuery] = useState('')
  const [imageUrl, setImageUrl] = useState<string | null>(null)
  const [uploading, setUploading] = useState(false)
  const [saving, setSaving] = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)
  void ownerName

  const filteredCategories = categories
    .filter((c) => c.toLowerCase().includes(categoryQuery.trim().toLowerCase()))
    .sort((a, b) => Number(picked.includes(b)) - Number(picked.includes(a)))

  const toggle = (c: string) => setPicked((p) => (p.includes(c) ? p.filter((x) => x !== c) : [...p, c]))

  const submit = async () => {
    if (!name.trim()) {
      toast.error('Group name is required')
      return
    }
    setSaving(true)
    try {
      const resp = await createGroupAPI({
        name: name.trim(),
        about: about.trim() || undefined,
        image: imageUrl ?? undefined,
        is_private: isPrivate,
        categories: picked,
      })
      toast.success('Group created')
      onCreated(resp.data.id)
    } catch (err) {
      if (axios.isAxiosError(err)) toast.error(err.response?.data?.message || 'Failed to create group')
      else toast.error('Failed to create group')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-[#120a16]/50 px-4" onClick={onClose}>
      <div className="max-h-[92vh] w-full max-w-md overflow-y-auto rounded-[24px] bg-white p-6" onClick={(e) => e.stopPropagation()}>
        <h2 className="text-[22px] font-bold tracking-[-0.02em] text-[#120a16]">New group</h2>
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Group name"
          maxLength={100}
          className="mt-4 h-[52px] w-full rounded-[14px] border border-[#e9e9ec] px-4 outline-none focus:border-[#120a16]"
        />
        <textarea
          value={about}
          onChange={(e) => setAbout(e.target.value)}
          placeholder="About this group..."
          rows={3}
          maxLength={500}
          className="mt-2 w-full rounded-[14px] border border-[#e9e9ec] px-4 py-3 outline-none focus:border-[#120a16]"
        />
        <label className="mt-3 flex cursor-pointer items-center gap-2 text-sm text-[#120a16]">
          <input type="checkbox" className="accent-[#6e1fa3]" checked={isPrivate} onChange={(e) => setIsPrivate(e.target.checked)} />
          Private group (join by request, hidden from search)
        </label>
        <div className="mt-3 flex items-center gap-3">
          <div className="grid h-14 w-14 shrink-0 place-items-center overflow-hidden rounded-[16px] bg-[#f2f2f4] text-xl font-bold">
            {imageUrl ? (
              <img src={imageUrl} alt="" className="h-full w-full object-cover" />
            ) : (
              (name.trim() || '?').slice(0, 1).toUpperCase()
            )}
          </div>
          <div className="min-w-0 flex-1">
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={async (e) => {
                const file = e.target.files?.[0]
                if (!file) return
                setUploading(true)
                try {
                  const url = await uploadImageDirect(file, 'group_images')
                  setImageUrl(url)
                } catch {
                  toast.error('Image upload failed')
                } finally {
                  setUploading(false)
                  if (fileRef.current) fileRef.current.value = ''
                }
              }}
            />
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                disabled={uploading}
                className="flex items-center gap-1.5 rounded-full border border-[#e9e9ec] px-3 py-1.5 text-xs font-semibold text-[#120a16] disabled:opacity-50"
              >
                <ImagePlus className="h-4 w-4" /> {uploading ? 'Uploading…' : imageUrl ? 'Change image' : 'Add image'}
              </button>
              {imageUrl && (
                <button
                  type="button"
                  onClick={() => setImageUrl(null)}
                  className="flex items-center gap-1 px-2 py-1.5 text-xs text-[#6e1fa3] hover:underline"
                >
                  <X className="h-3.5 w-3.5" /> Remove
                </button>
              )}
            </div>
          </div>
        </div>
        <p className="mb-1.5 mt-4 text-[14px] font-semibold text-[#120a16]">Categories</p>
        {categories.length > 0 && (
          <div className="relative mb-2">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8e8496]" />
            <input
              value={categoryQuery}
              onChange={(e) => setCategoryQuery(e.target.value)}
              placeholder="Search categories..."
              className="h-10 w-full rounded-[12px] bg-[#f5f5f7] pl-9 pr-3 text-sm outline-none placeholder:text-[#8e8496]"
            />
          </div>
        )}
        <div className="flex max-h-32 flex-wrap gap-1.5 overflow-y-auto">
          {filteredCategories.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => toggle(c)}
              className={`rounded-full px-3 py-1 text-xs ${
                picked.includes(c) ? 'bg-[#120a16] text-white' : 'border border-[#e9e9ec] bg-white text-[#120a16]'
              }`}
            >
              {c}
            </button>
          ))}
          {categories.length === 0 && <span className="text-xs text-[#8e8496]">No categories yet.</span>}
          {categories.length > 0 && filteredCategories.length === 0 && (
            <span className="text-xs text-[#8e8496]">No categories match “{categoryQuery.trim()}”.</span>
          )}
        </div>
        <div className="mt-6 flex gap-2">
          <button type="button" onClick={onClose} className="flex-1 rounded-full border border-[#e9e9ec] py-2.5 text-sm font-semibold hover:border-[#120a16]">
            Cancel
          </button>
          <AppButton onClick={submit} className="flex-1">
            {saving ? <Loader2 className="mx-auto h-5 w-5 animate-spin" /> : 'Create'}
          </AppButton>
        </div>
      </div>
    </div>
  )
}
