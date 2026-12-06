import type React from "react";
import { MessageSquare, Check, UserPlus, Lock, Loader2 } from "lucide-react";
import ProfileHeader from "../components/ProfileHeader";
import FriendsPreview from "../components/FriendsPreview";
import Post from "../../Feed/Components/Post";
import { getAllUserMyPosts, type PostFeed } from "../../Feed/api";
import { toast } from "react-toastify";
import { getOtherUserProfileAPI, sendFriendRequest, type Friend, type UserProfile } from "../api";
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import BackNav from "../../../Shared/components/BackNav";
import PageLoad from "../../../Shared/components/PageLoad";
import axios from "axios";

import { useAuthStore } from "../../auth/useAuthStore";


const UserProfilePage: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
    const [userFriends, setUserFriends] = useState<Friend[]>([]);
    const [userPosts, setUserPosts] = useState<PostFeed[]>([]);
    const navigate = useNavigate();
    const [getProfileLoading, setGetProfileLoading] = useState<boolean>(false)
    const [isSendFriendReuqestLoading, setIsSendFriendRequestLoading] = useState<boolean>(false)
    const [myUserName, setMyUserName] = useState<string>("")
    const [isFriends, setIsFriends] = useState<boolean>(false)

    const authState = useAuthStore()


    const getUserProfile = async () => {
        setGetProfileLoading(true)
        try {
            if (id == undefined) throw ("Error getting user")
            const resp = await getOtherUserProfileAPI(id);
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
            if (id == undefined) throw ("Error getting user posts")
            const resp = await getAllUserMyPosts(id);
            console.log("User profile fetched successfully", resp);
            setUserPosts(resp.data);
        } catch (err) {
            console.error("Error fetching user profile", err);
            toast.error("Error fetching user profile");
        }
    }

    const handleSendFriendRequest = async () => {
        setIsSendFriendRequestLoading(true);
        try {
            const resp = await sendFriendRequest(userProfile!.user_name);
            console.log("Friend request sent successfully", resp);
            toast.success("Friend request sent successfully");
            setIsSendFriendRequestLoading(false);
        } catch (err) {
            if (axios.isAxiosError(err)) {
                console.error("Error sending friend request", err.response?.data?.message);
                toast.error(err.response?.data?.message || "Error sending friend request");
            } else {
                console.error("Error sending friend request", err);
                toast.error("Error sending friend request");
            }
            setIsSendFriendRequestLoading(false);
        }
    }

    useEffect(() => {
        const user = authState.authUserName
        if (user) {
            setMyUserName(user)
           
        }
        getUserProfile();
        getMyPosts();
    }, []);

    // Fix: Check if current user is in the other user's friends list
    useEffect(() => {
        if (userFriends.length > 0 && myUserName) {
            const isFriend = userFriends.some(friend => friend.user_name === myUserName);
            console.log("Checking friendship:", {
                myUserName,
                userFriends,
                isFriend
            });
            setIsFriends(isFriend);
        } else {
            setIsFriends(false);
        }
    }, [userFriends, myUserName]);

    const isMe = userProfile?.user_name === myUserName;

    return (
        <div className="min-h-screen">
            <PageLoad loading={getProfileLoading} />
            <div className="mx-auto flex max-w-[984px] items-start justify-center gap-8">
                <main className="w-full min-w-0 max-w-[640px] pb-24 lg:pb-10">
                    <BackNav title="Profile" />

                    <ProfileHeader
                        name={userProfile?.name}
                        userName={userProfile?.user_name}
                        bio={userProfile?.bio}
                        image={userProfile?.image}
                        location={userProfile?.current_country}
                        memberSince={userProfile?.created_at}
                        emptyBio="This user hasn't added a bio yet."
                        stats={[
                            { value: userFriends.length, label: "Friends" },
                            { value: userPosts.length, label: "Posts" },
                        ]}
                        badge={
                            isFriends ? (
                                <span className="inline-flex items-center gap-1 rounded-full bg-[#e8f6ef] px-2.5 py-1 text-[12px] font-semibold text-[#1f8a5b]">
                                    <Check className="h-3 w-3" strokeWidth={3} /> Friends
                                </span>
                            ) : null
                        }
                        note={!isFriends && !isMe ? "Add friend first to send a message" : null}
                        actions={
                            isMe ? (
                                <button
                                    type="button"
                                    onClick={() => navigate("/editprofile")}
                                    className="inline-flex items-center gap-2 rounded-full border border-[#e9e9ec] bg-white px-4 py-2.5 text-[14px] font-semibold hover:border-[#120a16]"
                                >
                                    Your profile
                                </button>
                            ) : (
                                <>
                                    {!isFriends && (
                                        <button
                                            type="button"
                                            onClick={handleSendFriendRequest}
                                            disabled={isSendFriendReuqestLoading}
                                            className="inline-flex items-center gap-2 rounded-full bg-[#120a16] px-4 py-2.5 text-[14px] font-semibold text-white transition-colors hover:bg-[#2b2530] disabled:opacity-60"
                                        >
                                            {isSendFriendReuqestLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <UserPlus className="h-4 w-4" />}
                                            Add friend
                                        </button>
                                    )}
                                    <button
                                        type="button"
                                        disabled={!isFriends}
                                        onClick={() => {
                                            if (isFriends && userProfile?.user_name) {
                                                navigate(`/chat/single_chat/${userProfile.user_name}`)
                                            }
                                        }}
                                        className={
                                            isFriends
                                                ? "inline-flex items-center gap-2 rounded-full bg-[#6e1fa3] px-4 py-2.5 text-[14px] font-semibold text-white hover:bg-[#5b1a8a]"
                                                : "inline-flex cursor-not-allowed items-center gap-2 rounded-full bg-[#f2f2f4] px-4 py-2.5 text-[14px] font-semibold text-[#8e8496]"
                                        }
                                    >
                                        {isFriends ? <MessageSquare className="h-4 w-4" /> : <Lock className="h-4 w-4" />}
                                        Message
                                    </button>
                                </>
                            )
                        }
                    />

                    <div className="mb-3 mt-7 flex items-center justify-between">
                        <h2 className="text-[20px] font-bold tracking-[-0.01em]">Posts</h2>
                        <span className="text-[14px] text-[#8e8496]">
                            {userPosts.length} post{userPosts.length === 1 ? "" : "s"}
                        </span>
                    </div>
                    {userPosts.length > 0 ? (
                        userPosts.map((val) => <Post key={val.id} mpost={val} />)
                    ) : (
                        <div className="rounded-[24px] border border-dashed border-[#dcdce1] bg-white px-6 py-12 text-center">
                            <h3 className="text-[18px] font-bold">No posts yet</h3>
                            <p className="mt-1 text-[#8e8496]">This user hasn't shared any posts.</p>
                        </div>
                    )}
                </main>

                <aside className="sticky top-6 hidden w-[300px] shrink-0 xl:block">
                    <FriendsPreview friends={userFriends} onOpen={(u) => navigate(`/user_profile/${u}`)} />
                </aside>
            </div>
        </div>
    )
}

export default UserProfilePage;