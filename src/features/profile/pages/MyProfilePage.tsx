import type React from "react";
import AppButton from "../../../Shared/components/Button";
import { UserPlus, Edit3, Users, Heart, Search, ChevronRight } from "lucide-react";
import ProfileHeader from "../components/ProfileHeader";
import FriendsPreview from "../components/FriendsPreview";
import Tag from "../../../Shared/components/Tag";
import Post from "../../Feed/Components/Post";
import { getAllMyPosts, type PostFeed } from "../../Feed/api";
import { toast } from "react-toastify";
import { getUserProfileAPI, getMyFriendRequestsAPI, getMyTagsAPI, type Friend, type SearchTag, type UserProfile } from "../api";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import BackNav from "../../../Shared/components/BackNav";
import PageLoad from "../../../Shared/components/PageLoad";


const MyProfilePage: React.FC = () => {
    const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
    const [userFriends, setUserFriends] = useState<Friend[]>([]);
    const [userPosts, setUserPosts] = useState<PostFeed[]>([]);
    const navigate = useNavigate();
    const [getProfileLoading, setGetProfileLoading] = useState<boolean>(false);
    const [pendingRequests, setPendingRequests] = useState<number>(0);
    const [myTags, setMyTags] = useState<SearchTag[]>([]);

    const getUserProfile = async () => {
        setGetProfileLoading(true)
        try {
            const resp = await getUserProfileAPI();
            console.log("User profile fetched successfully", resp);
            setUserProfile(resp.data.profile);
            setUserFriends(resp.data.friends);
            setGetProfileLoading(false)
        } catch (err) {
            console.error("Error fetching user profile", err);
            toast.error("Error fetching user profile");
            setGetProfileLoading(false)
        }
    }

    const getMyPosts = async () => {
        try {
            const resp = await getAllMyPosts();
            console.log("User profile fetched successfully", resp);
            setUserPosts(resp.data);
        } catch (err) {
            console.error("Error fetching user profile", err);
            toast.error("Error fetching user profile");
        }
    }

    useEffect(() => {
        getUserProfile();
        getMyPosts();
        getMyFriendRequestsAPI()
            .then((resp) => setPendingRequests(resp.data?.length ?? 0))
            .catch(() => setPendingRequests(0));
        getMyTagsAPI()
            .then((resp) => setMyTags(resp.data?.tags ?? []))
            .catch(() => setMyTags([]));
    }, []);

    const skills = myTags.filter((t) => t.kind === "skill");
    const interests = myTags.filter((t) => t.kind !== "skill");

    const tiles = [
        { icon: Search, title: "Find Friends", text: "Connect with people", to: "/find_friends", badge: 0 },
        {
            icon: UserPlus,
            title: "Friend Requests",
            text: pendingRequests > 0 ? `${pendingRequests} pending` : "No pending requests",
            to: "/my_friend_requests",
            badge: pendingRequests,
        },
        { icon: Users, title: "My Friends", text: `${userFriends.length} friend${userFriends.length === 1 ? "" : "s"}`, to: "/my_friends", badge: 0 },
    ];

    return (
        <div className="min-h-screen">
            <PageLoad loading={getProfileLoading} />
            <div className="mx-auto flex max-w-[984px] items-start justify-center gap-8">
                <main className="w-full min-w-0 max-w-[640px] pb-24 lg:pb-10">
                    <BackNav title="My Profile" className="lg:hidden" />

                    <ProfileHeader
                        name={userProfile?.name}
                        userName={userProfile?.user_name}
                        bio={userProfile?.bio}
                        image={userProfile?.image}
                        location={userProfile?.current_country}
                        memberSince={userProfile?.created_at}
                        emptyBio="You haven't added a bio yet. Tell people about yourself!"
                        stats={[
                            { value: userFriends.length, label: "Friends" },
                            { value: userPosts.length, label: "Posts" },
                        ]}
                        actions={
                            <button
                                type="button"
                                onClick={() => navigate("/editprofile")}
                                className="inline-flex items-center gap-2 rounded-full border border-[#e9e9ec] bg-white px-4 py-2.5 text-[14px] font-semibold text-[#120a16] transition-colors hover:border-[#120a16]"
                            >
                                <Edit3 className="h-4 w-4" />
                                Edit Profile
                            </button>
                        }
                    />

                    {/* Quick actions */}
                    <div className="mt-5 grid gap-3 sm:grid-cols-3">
                        {tiles.map(({ icon: Icon, title, text, to, badge }) => (
                            <button
                                key={title}
                                type="button"
                                onClick={() => navigate(to)}
                                className="relative flex items-center gap-3 rounded-[18px] border border-[#e9e9ec] bg-white p-4 text-left transition-colors hover:border-[#120a16] sm:flex-col sm:items-start"
                            >
                                <span className="grid h-10 w-10 place-items-center rounded-xl bg-[#f5f5f7]">
                                    <Icon className="h-[18px] w-[18px] text-[#120a16]" />
                                </span>
                                <span className="min-w-0 flex-1">
                                    <span className="block text-[15px] font-semibold text-[#120a16]">{title}</span>
                                    <span className="block text-[13px] text-[#8e8496]">{text}</span>
                                </span>
                                {badge > 0 && (
                                    <span className="rounded-full bg-[#ff5a36] px-2 py-0.5 text-[12px] font-bold text-white sm:absolute sm:right-4 sm:top-4">
                                        {badge}
                                    </span>
                                )}
                                <ChevronRight className="h-[18px] w-[18px] text-[#c4c0c8] sm:hidden" />
                            </button>
                        ))}
                    </div>

                    {/* Skills & interests */}
                    <section className="mt-5 rounded-[24px] border border-[#e9e9ec] bg-white p-5 sm:p-6">
                        <div className="flex items-center justify-between">
                            <h2 className="text-[18px] font-bold tracking-[-0.01em]">Skills &amp; Interests</h2>
                            <button
                                type="button"
                                onClick={() => navigate("/editprofile")}
                                className="inline-flex items-center gap-1.5 text-[14px] font-semibold text-[#6e1fa3]"
                            >
                                <Edit3 className="h-3.5 w-3.5" /> Edit
                            </button>
                        </div>
                        {myTags.length === 0 ? (
                            <p className="mt-3 text-[14px] text-[#8e8496]">Add skills and interests so friends can find you.</p>
                        ) : (
                            <div className="mt-4 space-y-4">
                                {[
                                    { label: "Skills", items: skills },
                                    { label: "Interests", items: interests },
                                ]
                                    .filter((g) => g.items.length > 0)
                                    .map((g) => (
                                        <div key={g.label}>
                                            <p className="text-[13px] font-semibold uppercase tracking-[0.06em] text-[#8e8496]">{g.label}</p>
                                            <div className="mt-2 flex flex-wrap gap-2">
                                                {g.items.map((t) => (
                                                    <Tag key={t.id}>{t.name}</Tag>
                                                ))}
                                            </div>
                                        </div>
                                    ))}
                            </div>
                        )}
                    </section>

                    {/* Posts */}
                    <div className="mb-3 mt-7 flex items-center justify-between">
                        <h2 className="text-[20px] font-bold tracking-[-0.01em]">My Posts</h2>
                        <span className="text-[14px] text-[#8e8496]">
                            {userPosts.length} post{userPosts.length === 1 ? "" : "s"}
                        </span>
                    </div>
                    {userPosts.length > 0 ? (
                        userPosts.map((val) => <Post key={val.id} mpost={val} />)
                    ) : (
                        <div className="rounded-[24px] border border-dashed border-[#dcdce1] bg-white px-6 py-12 text-center">
                            <div className="mx-auto mb-4 grid h-16 w-16 place-items-center rounded-full bg-[#f5f5f7]">
                                <Heart className="h-8 w-8 text-[#6e1fa3]" />
                            </div>
                            <h3 className="text-[18px] font-bold">No posts yet</h3>
                            <p className="mb-6 mt-1 text-[#8e8496]">Share your first post with the community!</p>
                            <AppButton onClick={() => navigate("/home/feeds/create-post")}>Create First Post</AppButton>
                        </div>
                    )}
                </main>

                {/* Right rail */}
                <aside className="sticky top-6 hidden w-[300px] shrink-0 xl:block">
                    <FriendsPreview friends={userFriends} onSeeAll={() => navigate("/my_friends")} onOpen={(u) => navigate(`/user_profile/${u}`)} />
                </aside>
            </div>
        </div>
    )
}

export default MyProfilePage;