import { useEffect, useState } from "react";
import BackNav from "../../../Shared/components/BackNav";

import { Search, UserPlus, Users, Check, X, Mail, Loader2 } from "lucide-react";
import PersonRow, { btn } from "../components/PersonRow";
import RailCard from "../components/RailCard";
import AppButton from "../../../Shared/components/Button";
import {
    type FriendRequestResp,
    getMyFriendRequestsAPI,
    searchFriendsAPI,
    listSearchTagsAPI,
    sendFriendRequest,
    MAX_INTERESTS_PER_USER,
    MAX_SKILLS_PER_USER,
    type FriendSearchHit,
    type SearchTag,
} from "../api";
import TagPicker from "../../../Shared/components/TagPicker";
import axios from "axios";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";


const FindFriendsPage = () => {
    const navigate = useNavigate()
    const [searchData, setSearchData] = useState<string>("");
    const [friendSearchResults, setfriendSearchResults] = useState<FriendSearchHit[]>([])
    const [friendRequests, setFriendRequests] = useState<FriendRequestResp[]>([])
    const [isLoadingsearch, setIsLoadingsearch] = useState<boolean>(false)
    // (pending requests are linked from the rail / shortcut card)
    const [hasSearched, setHasSearched] = useState<boolean>(false)

    const [allSkills, setAllSkills] = useState<SearchTag[]>([])
    const [allInterests, setAllInterests] = useState<SearchTag[]>([])
    const [selectedSkills, setSelectedSkills] = useState<string[]>([])
    const [selectedInterests, setSelectedInterests] = useState<string[]>([])
    const [showFilters, setShowFilters] = useState<boolean>(false)

    const handleChangeSearchData = (e: React.ChangeEvent<HTMLInputElement>) => {
        setSearchData(e.target.value);
        if (e.target.value === "") {
            setfriendSearchResults([]);
            setHasSearched(false);
        }
    }

    const loadTags = async () => {
        try {
            const res = await listSearchTagsAPI()
            const tags = res.data ?? []
            setAllSkills(tags.filter((t) => t.kind === "skill"))
            setAllInterests(tags.filter((t) => t.kind === "interest"))
        } catch {
            // Tags are optional — text search still works without them.
        }
    }

    const applySkillFilter = (next: string[]) => {
        if (next.length > MAX_SKILLS_PER_USER) {
            toast.info(`Pick at most ${MAX_SKILLS_PER_USER} skills`);
            return;
        }
        setSelectedSkills(next)
        if (searchData.trim() || next.length > 0 || selectedInterests.length > 0) {
            getFriend({ skills: next })
        }
    }

    const applyInterestFilter = (next: string[]) => {
        if (next.length > MAX_INTERESTS_PER_USER) {
            toast.info(`Pick at most ${MAX_INTERESTS_PER_USER} interests`);
            return;
        }
        setSelectedInterests(next)
        if (searchData.trim() || selectedSkills.length > 0 || next.length > 0) {
            getFriend({ interests: next })
        }
    }

    const getFriend = async (opts?: { skills?: string[]; interests?: string[] }) => {
        const skills = opts?.skills ?? selectedSkills
        const interests = opts?.interests ?? selectedInterests
        if (searchData.trim() === "" && skills.length === 0 && interests.length === 0) {
            toast.info("Type a name, or pick a skill / interest to filter by");
            return;
        }
        setIsLoadingsearch(true);
        setHasSearched(true);
        try {
            const res = await searchFriendsAPI({
                query: searchData.trim() || undefined,
                skill_ids: skills.length > 0 ? skills : undefined,
                interest_ids: interests.length > 0 ? interests : undefined,
            })
            setfriendSearchResults(res.data ?? [])
        } catch (err) {
            if (axios.isAxiosError(err)) {
                console.error("Error searching", err.response?.data?.message);
                toast.error(err.response?.data?.message || "Error searching");
            } else {
                console.error("Error searching", err);
                toast.error("Error searching");
            }
            setfriendSearchResults([]);
        } finally {
            setIsLoadingsearch(false);
        }
    }

    const getFriendRequests = async () => {
        try {
            const res = await getMyFriendRequestsAPI()
            console.log("my friend requests", res)
            setFriendRequests(res.data)
        } catch (err) {
            if (axios.isAxiosError(err)) {
                console.error("Error getting friend requests", err.response?.data?.message);
            } else {
                console.error("Error getting friend requests", err);
            }
        }
    }

    useEffect(() => {
        getFriendRequests()
        loadTags()
    }, [])

    const clearSearch = () => {
        setSearchData("");
        setfriendSearchResults([]);
        setHasSearched(false);
        setSelectedSkills([]);
        setSelectedInterests([]);
    }

    const activeFilterCount = selectedSkills.length + selectedInterests.length

    const steps = [
        { n: '1', title: 'Search', text: 'Name, username, or bio' },
        { n: '2', title: 'Filter', text: 'By skills & interests' },
        { n: '3', title: 'Connect', text: 'Send requests & chat' },
    ];

    return (
        <div className="min-h-screen">
            <div className="mx-auto flex max-w-[984px] items-start justify-center gap-8">
                <main className="w-full min-w-0 max-w-[640px] pb-24 lg:pb-10">
                    <BackNav title="Find Friends" />

                    {/* Search card */}
                    <section className="rounded-[24px] border border-[#e9e9ec] bg-white p-4 sm:p-5">
                        <h2 className="hidden text-[18px] font-bold tracking-[-0.01em] sm:block">Search Friends</h2>
                        <div className="flex items-center gap-2.5 sm:mt-4">
                            <div className="flex min-w-0 flex-1 items-center gap-2.5 rounded-[14px] border-[1.5px] border-[#120a16] bg-white px-4">
                                <Search className="h-[18px] w-[18px] shrink-0 text-[#8e8496]" />
                                <input
                                    name="Search"
                                    value={searchData}
                                    onChange={handleChangeSearchData}
                                    onKeyDown={(e) => { if (e.key === "Enter") getFriend() }}
                                    placeholder="Search name, username, or bio..."
                                    aria-label="Search people"
                                    className="h-[50px] min-w-0 flex-1 bg-transparent text-[15px] text-[#120a16] placeholder:text-[#8e8496] focus:outline-none"
                                />
                                {searchData && (
                                    <button type="button" onClick={clearSearch} aria-label="Clear search" className="text-[#8e8496] hover:text-[#120a16]">
                                        <X className="h-4 w-4" />
                                    </button>
                                )}
                            </div>
                            <button
                                type="button"
                                onClick={() => getFriend()}
                                disabled={isLoadingsearch}
                                aria-label="Search"
                                className="inline-flex h-[52px] items-center gap-2 rounded-full bg-[#6e1fa3] px-4 text-[15px] font-semibold text-white hover:bg-[#5b1a8a] disabled:opacity-70 sm:px-5"
                            >
                                {isLoadingsearch ? <Loader2 className="h-5 w-5 animate-spin" /> : <Search className="h-5 w-5 sm:hidden" />}
                                <span className="hidden sm:inline">Search</span>
                            </button>
                        </div>

                        <div className="mt-3 flex items-center justify-between">
                            <p className="text-[13px] text-[#8e8496]">Search by name, username, or bio</p>
                            <button type="button" onClick={() => setShowFilters((v) => !v)} className="text-[14px] font-semibold text-[#6e1fa3]">
                                {showFilters ? "Hide filters" : `Filters${activeFilterCount > 0 ? ` (${activeFilterCount})` : ""}`}
                            </button>
                        </div>

                        {showFilters && (
                            <div className="mt-4 space-y-4 border-t border-[#efeff1] pt-4">
                                <div>
                                    <p className="mb-2 text-[13px] font-semibold uppercase tracking-[0.06em] text-[#8e8496]">Skills</p>
                                    <TagPicker
                                        tags={allSkills}
                                        selectedIds={selectedSkills}
                                        onChange={applySkillFilter}
                                        maxSelected={MAX_SKILLS_PER_USER}
                                        placeholder="Search skills…"
                                        emptyText="No skills yet — check back soon."
                                        onLimitReached={() => toast.info(`Pick at most ${MAX_SKILLS_PER_USER} skills`)}
                                    />
                                </div>
                                <div>
                                    <p className="mb-2 text-[13px] font-semibold uppercase tracking-[0.06em] text-[#8e8496]">Interests</p>
                                    <TagPicker
                                        tags={allInterests}
                                        selectedIds={selectedInterests}
                                        onChange={applyInterestFilter}
                                        maxSelected={MAX_INTERESTS_PER_USER}
                                        placeholder="Search interests…"
                                        pill
                                        emptyText="No interests yet — check back soon."
                                        onLimitReached={() => toast.info(`Pick at most ${MAX_INTERESTS_PER_USER} interests`)}
                                    />
                                </div>
                                {activeFilterCount > 0 && (
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setSelectedSkills([])
                                            setSelectedInterests([])
                                        }}
                                        className="text-[13px] font-medium text-[#5e5668] hover:text-[#120a16]"
                                    >
                                        Clear filters
                                    </button>
                                )}
                            </div>
                        )}
                    </section>

                    {/* Pending requests shortcut (mobile) */}
                    {friendRequests.length > 0 && (
                        <button
                            type="button"
                            onClick={() => navigate('/my_friend_requests')}
                            className="mt-3 flex w-full items-center gap-3 rounded-[18px] border border-[#e9e9ec] bg-white p-4 text-left xl:hidden"
                        >
                            <span className="grid h-10 w-10 place-items-center rounded-xl bg-[#f5f5f7]">
                                <Mail className="h-[18px] w-[18px]" />
                            </span>
                            <span className="flex-1 text-[15px] font-semibold">Friend Requests</span>
                            <span className="rounded-full bg-[#ff5a36] px-2 py-0.5 text-[12px] font-bold text-white">{friendRequests.length}</span>
                        </button>
                    )}

                    {/* How it works */}
                    {!hasSearched && (
                        <div className="mt-4 grid gap-2.5 sm:grid-cols-3">
                            {steps.map((st) => (
                                <div key={st.n} className="flex items-center gap-3 rounded-2xl bg-[#f5f5f7] p-3.5">
                                    <span className="grid h-[30px] w-[30px] shrink-0 place-items-center rounded-full bg-[#120a16] text-[13px] font-bold text-white">{st.n}</span>
                                    <span>
                                        <span className="block text-[14px] font-semibold">{st.title}</span>
                                        <span className="block text-[12px] text-[#8e8496]">{st.text}</span>
                                    </span>
                                </div>
                            ))}
                        </div>
                    )}

                    {/* Results */}
                    {hasSearched && (
                        <>
                            <div className="mb-3 mt-6 flex items-center justify-between">
                                <h3 className="text-[18px] font-bold tracking-[-0.01em]">Search Results</h3>
                                <span className="text-[14px] text-[#8e8496]">
                                    {friendSearchResults.length} {friendSearchResults.length === 1 ? 'person' : 'people'}
                                </span>
                            </div>
                            {friendSearchResults.length > 0 ? (
                                <div className="space-y-3">
                                    {friendSearchResults.map((friend) => (
                                        <FriendSearchResult key={friend.user_name} friend={friend} friendRequests={friendRequests} />
                                    ))}
                                </div>
                            ) : (
                                <div className="rounded-[24px] border border-dashed border-[#dcdce1] bg-white px-6 py-12 text-center">
                                    <div className="mx-auto mb-4 grid h-16 w-16 place-items-center rounded-full bg-[#f5f5f7]">
                                        <Users className="h-8 w-8 text-[#6e1fa3]" />
                                    </div>
                                    <h3 className="mb-1 text-[18px] font-bold">No users found</h3>
                                    <p className="mb-5 text-[#8e8496]">Try a different name or fewer filters</p>
                                    <AppButton variant="secondary" size="sm" onClick={clearSearch}>
                                        Clear search
                                    </AppButton>
                                </div>
                            )}
                        </>
                    )}
                </main>

                <aside className="sticky top-6 hidden w-[300px] shrink-0 xl:block">
                    <RailCard
                        icon={<Mail className="h-[18px] w-[18px]" />}
                        title="Friend Requests"
                        text={friendRequests.length > 0 ? `${friendRequests.length} ${friendRequests.length === 1 ? 'person wants' : 'people want'} to connect with you.` : 'No pending requests right now.'}
                        cta="View requests"
                        onClick={() => navigate('/my_friend_requests')}
                        extra={friendRequests.length > 0 ? <span className="rounded-full bg-[#ff5a36] px-2 py-0.5 text-[12px] font-bold text-white">{friendRequests.length}</span> : undefined}
                    />
                </aside>
            </div>
        </div>
    )
}

interface FriendSearchProps {
    friend: FriendSearchHit,
    friendRequests: FriendRequestResp[],
}

const FriendSearchResult: React.FC<FriendSearchProps> = ({ friend, friendRequests }) => {
    const [isSendFriendReuqestLoading, setIsSendFriendRequestLoading] = useState<boolean>(false)
    const navigate = useNavigate()
    const hasPendingRequest = friendRequests.some((fr) => fr.user_name == friend.user_name || fr.requester == friend.user_name)

    const handleSendFriendRequest = async () => {
        setIsSendFriendRequestLoading(true);
        try {
            const resp = await sendFriendRequest(friend.user_name);
            console.log("Friend request sent successfully", resp);
            toast.success("Friend request sent");
            setIsSendFriendRequestLoading(false);
        } catch (err) {
            if (axios.isAxiosError(err)) {
                toast.error(err.response?.data?.message || "Error sending friend request");
            } else {
                toast.error("Error sending friend request");
            }
            setIsSendFriendRequestLoading(false);
        }
    }

    return (
        <PersonRow
            name={friend.name}
            userName={friend.user_name}
            bio={friend.bio}
            image={friend.image}
            onOpen={() => navigate(`/user_profile/${friend.user_name}`)}
            actions={
                hasPendingRequest ? (
                    <span className={btn.soft}>
                        <Check className="h-4 w-4" /> <span className="hidden sm:inline">Request sent</span>
                    </span>
                ) : (
                    <button type="button" onClick={handleSendFriendRequest} disabled={isSendFriendReuqestLoading} className={btn.dark}>
                        {isSendFriendReuqestLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <UserPlus className="h-4 w-4" />}
                        <span className="hidden sm:inline">Add friend</span>
                    </button>
                )
            }
        />
    )
}

export default FindFriendsPage;
