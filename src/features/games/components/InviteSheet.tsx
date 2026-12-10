import { useEffect, useRef, useState } from 'react'
import { Check, Copy, Link2, Share2, X } from 'lucide-react'
import { toast } from 'react-toastify'
import { INVITE_DAYS } from '../referral'

/** Bottom sheet (centered dialog on wider screens) with the player's tournament invite link. */
export default function InviteSheet({
  link,
  tournamentTitle,
  onClose,
}: {
  link: string
  tournamentTitle: string
  onClose: () => void
}) {
  const [copied, setCopied] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)
  const closeRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    closeRef.current?.focus()
  }, [])

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(link)
    } catch {
      // older browsers: select the text and use the legacy copy command
      inputRef.current?.select()
      document.execCommand('copy')
    }
    setCopied(true)
    setTimeout(() => setCopied(false), 2500)
  }

  const share = async () => {
    const data = { title: tournamentTitle, text: `Join me in ${tournamentTitle} on Vhennus`, url: link }
    if (navigator.share) {
      try {
        await navigator.share(data)
      } catch {
        // dismissed: nothing to do
      }
      return
    }
    await copy()
    toast.success('Link copied. Paste it anywhere to share.')
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#120a16]/55 sm:items-center sm:p-4"
      onClick={onClose}
      onKeyDown={(e) => e.key === 'Escape' && onClose()}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="invite-title"
        className="flex w-full max-w-[440px] flex-col gap-[18px] rounded-t-[28px] bg-white px-5 pb-8 pt-3 text-[#120a16] sm:rounded-[28px] sm:pt-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mx-auto h-[5px] w-10 rounded-full bg-[#dcdce0] sm:hidden" />
        <div className="flex items-start gap-3">
          <div className="flex-1">
            <h2 id="invite-title" className="text-[22px] font-bold tracking-[-0.02em]">
              Invite friends
            </h2>
            <p className="mt-1.5 text-[14px] leading-[1.45] text-[#4f4659]">
              Send this link to friends so they can join {tournamentTitle}.
            </p>
          </div>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-[#f5f5f7] hover:bg-[#ececef]"
          >
            <X className="h-[18px] w-[18px]" />
          </button>
        </div>

        <div>
          <label htmlFor="invite-link" className="mb-1.5 block text-[13px] font-semibold">
            Your invite link
          </label>
          <div className="flex items-center gap-2 rounded-[14px] border border-[#e9e9ec] py-1.5 pl-3.5 pr-1.5">
            <Link2 className="h-4 w-4 shrink-0 text-[#6b6275]" aria-hidden="true" />
            <input
              id="invite-link"
              ref={inputRef}
              readOnly
              value={link}
              onFocus={(e) => e.currentTarget.select()}
              className="min-w-0 flex-1 truncate bg-transparent text-[14px] outline-none"
            />
            <button
              type="button"
              onClick={copy}
              className={`flex h-11 shrink-0 items-center gap-1.5 rounded-[10px] px-3.5 text-[14px] font-semibold ${
                copied ? 'bg-[#e8f6ef] text-[#1f8a5b]' : 'bg-[#120a16] text-white'
              }`}
            >
              {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
              {copied ? 'Copied' : 'Copy'}
            </button>
          </div>
        </div>

        <button
          type="button"
          onClick={share}
          className="flex h-[52px] items-center justify-center gap-2 rounded-full bg-[#6e1fa3] text-[15px] font-semibold text-white hover:bg-[#5b1a8a]"
        >
          <Share2 className="h-[17px] w-[17px]" /> Share
        </button>

        <div className="flex flex-col gap-2.5 rounded-[18px] bg-[#f5f5f7] px-4 py-3.5">
          <p className="text-[13px] font-bold">How invites count</p>
          {[
            'Your friend opens your link and joins this tournament.',
            'They play at least one run. Then they count as your invite.',
            `Your link is remembered for ${INVITE_DAYS} days after they open it, even if they sign up first.`,
          ].map((text, i) => (
            <div key={i} className="flex gap-2.5 text-[13px] leading-[1.45] text-[#4f4659]">
              <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-[#e9dcf6] text-[11px] font-bold text-[#6e1fa3]">
                {i + 1}
              </span>
              <span>{text}</span>
            </div>
          ))}
        </div>
        <p className="text-center text-[12px] leading-[1.45] text-[#6b6275]">
          New and existing Vhennus members both count. The Vhennus team announces any rewards.
        </p>
      </div>
    </div>
  )
}
