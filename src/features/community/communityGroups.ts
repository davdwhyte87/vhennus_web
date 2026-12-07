import {
  Bell,
  CircleHelp,
  MessageCircle,
  Newspaper,
  PlayCircle,
  Trophy,
  type LucideIcon,
} from 'lucide-react'

/**
 * Vhennus Games community groups on outside platforms.
 * To change an invite link, edit `url` here; every community page reads it from this file.
 */
export type CommunityPlatform = 'whatsapp' | 'facebook'

export interface CommunityGroup {
  platform: CommunityPlatform
  /** Platform name as shown to users. */
  name: string
  /** Group name on that platform. */
  groupName: string
  url: string
  /** Path of this group's page on vhennus.org. */
  path: string
  color: string
  /** Darker shade for the button so white text keeps its contrast. */
  buttonColor: string
  buttonHover: string
  tint: string
  headline: string
  intro: string
  /** Short pitch for cards that list both groups. */
  summary: string
  perks: string[]
  benefits: { icon: LucideIcon; title: string; text: string }[]
  steps: { title: string; text: string }[]
}

export const COMMUNITY_GROUPS: Record<CommunityPlatform, CommunityGroup> = {
  whatsapp: {
    platform: 'whatsapp',
    name: 'WhatsApp',
    groupName: 'Vhennus Games Community',
    url: 'https://chat.whatsapp.com/E0DiORzuZabK6qynh5IqPx',
    path: '/community/whatsapp',
    color: '#1a9e4b',
    buttonColor: '#168a42',
    buttonHover: '#127436',
    tint: '#e7f7ed',
    headline: 'Vhennus Games on WhatsApp',
    intro:
      'The fastest way to hear about tournaments. Get an alert the moment one opens, chat with other players and see the winners first.',
    summary:
      'Our fast-moving group chat for players. Get pinged when a tournament opens and chat with the community.',
    perks: ['Tournament alerts the moment they open', 'Quick chat with other players', 'Winners announced here first'],
    benefits: [
      { icon: Bell, title: 'Instant tournament alerts', text: 'Know the second a tournament opens, so you never miss a cup.' },
      { icon: MessageCircle, title: 'Chat with players', text: 'Swap tips, talk scores and find people to compete with.' },
      { icon: Trophy, title: 'Winners first', text: 'Results and prize news land in the group before anywhere else.' },
    ],
    steps: [
      { title: 'Tap “Join the WhatsApp group”', text: 'The button on this page opens our invite link.' },
      { title: 'WhatsApp opens', text: 'On your phone, or on WhatsApp Web on your computer.' },
      { title: 'Tap “Join group”', text: 'You’re in. Say hi and tell us your best score.' },
    ],
  },
  facebook: {
    platform: 'facebook',
    name: 'Facebook',
    groupName: 'Vhennus Games Community',
    url: 'https://www.facebook.com/share/g/1GzHpzLJe9/',
    path: '/community/facebook',
    color: '#1877f2',
    buttonColor: '#1668d6',
    buttonHover: '#1257b3',
    tint: '#e8f1fe',
    headline: 'Vhennus Games on Facebook',
    intro:
      'Our home for highlights, results and longer conversations. Ask questions, share your best runs and keep up with community news.',
    summary: 'Our community group for longer posts, highlights and discussion around Vhennus games.',
    perks: ['Highlights, clips and leaderboard posts', 'Ask questions and get tips', 'Event photos and community news'],
    benefits: [
      { icon: PlayCircle, title: 'Highlights and results', text: 'Leaderboards, winner shout-outs and the best runs from every cup.' },
      { icon: CircleHelp, title: 'Questions and tips', text: 'Ask anything about Vhennus games and get answers from players and admins.' },
      { icon: Newspaper, title: 'Community news', text: 'New games, upcoming tournaments and events, all in one place.' },
    ],
    steps: [
      { title: 'Tap “Join the Facebook group”', text: 'The button on this page opens our group.' },
      { title: 'Log in to Facebook', text: 'Only if you’re not logged in already.' },
      { title: 'Tap “Join group”', text: 'If the group asks a few questions, answer them so an admin can let you in.' },
    ],
  },
}

export const COMMUNITY_GROUP_LIST: CommunityGroup[] = [COMMUNITY_GROUPS.whatsapp, COMMUNITY_GROUPS.facebook]
