import { api, type GenericResponse } from '../../Shared/api'

export type TournamentStatus = 'UPCOMING' | 'LIVE' | 'ENDED' | 'CANCELLED'

export interface Game {
  id: string
  slug: string
  title: string
  genre: string
  description: string
  cover_url: string
  banner_url: string
  build_url: string
  is_active: boolean
  position: number
}

export interface GameMedia {
  id: string
  url: string
  position: number
}

export interface Tournament {
  id: string
  game_id: string
  title: string
  description: string
  banner_url: string
  starts_at: string
  ends_at: string
  max_attempts: number
  max_players: number
  is_cancelled: boolean
  created_by: string
  created_at: string
  player_count: number
  status: TournamentStatus
}

export interface GameListItem extends Game {
  live_tournament: Tournament | null
}

export interface GameDetail {
  game: Game
  media: GameMedia[]
  tournaments: Tournament[]
  my_best_practice: number
}

export interface TournamentEntry {
  tournament_id: string
  user_name: string
  best_score: number
  best_at: string | null
  attempts_used: number
  joined_at: string
}

export interface LeaderboardRow {
  rank: number
  user_name: string
  name: string | null
  image: string | null
  best_score: number
  attempts_used: number
  best_at: string | null
}

export interface TournamentDetail {
  tournament: Tournament
  game: Game
  my_entry: TournamentEntry | null
  my_rank: number | null
  attempts_left: number | null
  podium: LeaderboardRow[]
  /** Blue teddy bears in this tournament (absent when it has none). */
  bears?: BearInfo | null
}

export interface StartRunResp {
  run_id: string
  run_token: string
  build_url: string
  expires_at: string
  tournament_id: string | null
}

export interface SubmitRunResp {
  score: number
  best_score: number
  is_new_best: boolean
  rank: number | null
  counted: boolean
  message: string
}

export interface ActivityItem {
  tournament_id: string
  title: string
  game_slug: string
  game_title: string
  cover_url: string
  starts_at: string
  ends_at: string
  is_cancelled: boolean
  best_score: number
  attempts_used: number
  rank: number | null
  player_count: number
  status: TournamentStatus
}

export interface ActivityResp {
  tournaments_played: number
  podiums: number
  wins: number
  best_score: number
  items: ActivityItem[]
}

export interface UpsertTournamentReq {
  game_slug: string
  title: string
  description?: string
  banner_url?: string
  starts_at: string
  ends_at: string
  max_attempts?: number
  max_players?: number
  is_cancelled?: boolean
}

const BASE = '/api/v1/auth/games'

export const listGamesAPI = async (): Promise<GenericResponse<GameListItem[]>> =>
  (await api.get(`${BASE}/list`)).data

export const getGameAPI = async (slug: string): Promise<GenericResponse<GameDetail>> =>
  (await api.get(`${BASE}/detail/${encodeURIComponent(slug)}`)).data

/** Same game page data for signed-out visitors (no login; my_best_practice is always 0). */
export const getPublicGameAPI = async (slug: string): Promise<GenericResponse<GameDetail>> =>
  (await api.get(`/api/v1/games/detail/${encodeURIComponent(slug)}`)).data

export const getTournamentAPI = async (id: string): Promise<GenericResponse<TournamentDetail>> =>
  (await api.get(`${BASE}/tournament/${encodeURIComponent(id)}`)).data

/** `ref`: username from the invite link the player came from (the server checks it). */
export const joinTournamentAPI = async (id: string, ref?: string | null): Promise<GenericResponse<TournamentEntry>> =>
  (await api.post(`${BASE}/tournament/${encodeURIComponent(id)}/join`, ref ? { ref } : {})).data

export const getLeaderboardAPI = async (
  id: string,
  limit = 100,
): Promise<GenericResponse<LeaderboardRow[]>> =>
  (await api.get(`${BASE}/tournament/${encodeURIComponent(id)}/leaderboard`, { params: { limit } })).data

export const startRunAPI = async (
  slug: string,
  tournamentId?: string | null,
): Promise<GenericResponse<StartRunResp>> =>
  (await api.post(`${BASE}/run/start`, { slug, tournament_id: tournamentId ?? null })).data

export const submitRunAPI = async (
  runId: string,
  body: { run_token: string; score: number; duration_ms?: number },
): Promise<GenericResponse<SubmitRunResp>> =>
  (await api.post(`${BASE}/run/${encodeURIComponent(runId)}/submit`, body)).data

/** Progress report sent every ~15 s while a run is in play (anti-cheat). */
export const checkpointRunAPI = async (
  runId: string,
  body: { run_token: string; seq: number; distance: number; coins: number; state: string },
): Promise<GenericResponse<CheckpointResp>> =>
  (await api.post(`${BASE}/run/${encodeURIComponent(runId)}/checkpoint`, body)).data

/** Blue teddy bear the server has decided to show in this run. */
export type BearOffer = { offer_id: string; prize: number }
export type CheckpointResp = { bear?: BearOffer | null } | boolean

/** The player caught the bear. */
export const claimBearAPI = async (
  runId: string,
  body: { run_token: string; offer_id: string },
): Promise<GenericResponse<{ won: boolean; prize: number }>> =>
  (await api.post(`${BASE}/run/${encodeURIComponent(runId)}/bear/claim`, body)).data

/** Blue teddy bears in a tournament, as players see them (never how many: that's admin only). */
export type BearInfo = { prize: number; available: boolean; my_wins: number; my_prize: number }

export type BearWinner = {
  id: string
  user_name: string
  name?: string | null
  image?: string | null
  prize: number
  won_at?: string | null
  paid_at?: string | null
  paid_by?: string | null
}
export type AdminBears = {
  bear_total: number
  bear_prize: number
  won: number
  active: number
  missed: number
  left: number
  chance_now: number
  winners: BearWinner[]
}

export const adminGetBearsAPI = async (tournamentId: string): Promise<GenericResponse<AdminBears>> =>
  (await api.get(`${BASE}/admin/tournaments/${encodeURIComponent(tournamentId)}/bears`)).data

export const adminSetBearsAPI = async (
  tournamentId: string,
  body: { bear_total: number; bear_prize: number },
): Promise<GenericResponse<boolean>> =>
  (await api.patch(`${BASE}/admin/tournaments/${encodeURIComponent(tournamentId)}/bears`, body)).data

export const adminMarkBearPaidAPI = async (bearId: string, paid: boolean): Promise<GenericResponse<boolean>> =>
  (await api.post(`${BASE}/admin/bears/${encodeURIComponent(bearId)}/paid`, { paid })).data

export const getActivityAPI = async (): Promise<GenericResponse<ActivityResp>> =>
  (await api.get(`${BASE}/activity`)).data

/** Admin anti-cheat review: a leaderboard place with its best run's details. */
export interface ReviewRow {
  rank: number
  user_name: string
  name?: string | null
  best_score: number
  attempts_used: number
  run_id?: string | null
  took_ms?: number | null
  /** Run time reported by the game; should match took_ms within seconds. */
  game_ms?: number | null
  fastest_possible_ms: number
  too_fast: boolean
  checkpoints?: number | null
  review_flag?: string | null
  flagged_runs: number
}

export interface RunLogEntry {
  seq: number
  at_ms: number
  distance: number
  coins: number
  state: string
  note?: string
}

export interface RunDetail {
  id: string
  user_name: string
  tournament_id?: string | null
  status: string
  score?: number | null
  duration_ms?: number | null
  issued_at: string
  submitted_at?: string | null
  took_ms?: number | null
  fastest_possible_ms: number
  too_fast: boolean
  checkpoints: number
  review_flag?: string | null
  log: RunLogEntry[]
}

/** Admin referrals: one friend who joined through an invite link. */
export interface ReferredFriend {
  user_name: string
  name?: string | null
  image?: string | null
  joined_at: string
  runs: number
  best_score?: number | null
  /** Account created within 3 days before joining. */
  is_new: boolean
  /** Played at least one run. */
  counts: boolean
}

export interface Referrer {
  user_name: string
  name?: string | null
  image?: string | null
  rank?: number | null
  best_score?: number | null
  joined: number
  played: number
  new_accounts: number
  existing_accounts: number
  latest_invite_at: string
  friends: ReferredFriend[]
}

export interface ReferralsResp {
  summary: { referrers: number; joined: number; played: number; new_accounts: number }
  referrers: Referrer[]
}

export const adminTournamentReferralsAPI = async (id: string): Promise<GenericResponse<ReferralsResp>> =>
  (await api.get(`${BASE}/admin/tournaments/${encodeURIComponent(id)}/referrals`)).data

export const adminTournamentReviewAPI = async (id: string, limit = 10): Promise<GenericResponse<ReviewRow[]>> =>
  (await api.get(`${BASE}/admin/tournaments/${encodeURIComponent(id)}/review`, { params: { limit } })).data

export const adminRunDetailAPI = async (runId: string): Promise<GenericResponse<RunDetail>> =>
  (await api.get(`${BASE}/admin/runs/${encodeURIComponent(runId)}`)).data

export const adminListTournamentsAPI = async (): Promise<GenericResponse<Tournament[]>> =>
  (await api.get(`${BASE}/admin/tournaments`)).data

export const adminCreateTournamentAPI = async (
  body: UpsertTournamentReq,
): Promise<GenericResponse<Tournament>> => (await api.post(`${BASE}/admin/tournaments`, body)).data

export const adminUpdateTournamentAPI = async (
  id: string,
  body: UpsertTournamentReq,
): Promise<GenericResponse<Tournament>> =>
  (await api.patch(`${BASE}/admin/tournaments/${encodeURIComponent(id)}`, body)).data

/** Pulls the server's message out of an axios error, or falls back. */
export function apiError(err: unknown, fallback = 'Something went wrong'): string {
  const e = err as { response?: { data?: { message?: string } } }
  return e?.response?.data?.message || fallback
}
