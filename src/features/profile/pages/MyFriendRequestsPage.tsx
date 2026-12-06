import type React from "react"
import BackNav from "../../../Shared/components/BackNav"
import { acceptFriendRequestsAPI, getMyFriendRequestsAPI, rejectFriendRequestsAPI, type FriendRequestResp } from "../api"
import { useNavigate } from "react-router-dom"
import { useEffect, useState } from "react"
import AppButton from "../../../Shared/components/Button"
import { X, Check, Mail, Search, Loader2 } from "lucide-react"
import PersonRow, { btn } from "../components/PersonRow"
import RailCard from "../components/RailCard"
import { toast } from "react-toastify"
import axios from "axios"
import PageLoad from "../../../Shared/components/PageLoad"


const MyFriendRequestsPage = () => {
    const navigate = useNavigate()
    const [friendRequests, setFriendRequests] = useState<FriendRequestResp[]>([])
    const [isGetMyFriendRequestsLoading, setIsGetMyFriendRequestsLoading] = useState<boolean>(false)

    const getFriendRequests = async () => {
        setIsGetMyFriendRequestsLoading(true)
        try {
            const res = await getMyFriendRequestsAPI()
            console.log("my friend requests", res)
            setFriendRequests(res.data)
            setIsGetMyFriendRequestsLoading(false)
        } catch (err) {
            if (axios.isAxiosError(err)) {
                console.error("Error getting friend requests", err.response?.data?.message);
            } else {
                console.error("Error getting friend requests", err);
            }
            setIsGetMyFriendRequestsLoading(false)
        }
    }

    useEffect(() => {
        getFriendRequests()
    }, [])

    return (
        <div className="min-h-screen">
            <div className="mx-auto flex max-w-[984px] items-start justify-center gap-8">
                <main className="w-full min-w-0 max-w-[640px] pb-24 lg:pb-10">
                    <BackNav
                        title="Friend Requests"
                        right={
                            friendRequests.length > 0 ? (
                                <span className="rounded-full bg-[#ff5a36] px-2.5 py-0.5 text-[12px] font-bold text-white">{friendRequests.length}</span>
                            ) : null
                        }
                    />
                    <p className="-mt-2 mb-4 text-[15px] text-[#8e8496]">Manage your incoming requests</p>

                    <PageLoad loading={isGetMyFriendRequestsLoading} />

                    {friendRequests.length > 0 ? (
                        <div className="space-y-3">
                            {friendRequests.map((req) => (
                                <FriendRequestComponent key={req.id} friendRequest={req} onReset={getFriendRequests} />
                            ))}
                        </div>
                    ) : (
                        <div className="rounded-[24px] border border-dashed border-[#dcdce1] bg-white px-6 py-12 text-center">
                            <div className="mx-auto mb-4 grid h-16 w-16 place-items-center rounded-full bg-[#f5f5f7]">
                                <Mail className="h-8 w-8 text-[#6e1fa3]" />
                            </div>
                            <h3 className="mb-1 text-[18px] font-bold">No friend requests</h3>
                            <p className="mb-6 text-[#8e8496]">When someone sends you a friend request, it will appear here</p>
                            <AppButton variant="outline" onClick={() => window.history.back()}>
                                Go Back
                            </AppButton>
                        </div>
                    )}
                </main>

                <aside className="sticky top-6 hidden w-[300px] shrink-0 xl:block">
                    <RailCard
                        icon={<Search className="h-[18px] w-[18px]" />}
                        title="Find Friends"
                        text="Search by name, username or bio, then filter by skills and interests."
                        cta="Find Friends"
                        onClick={() => navigate('/find_friends')}
                    />
                </aside>
            </div>
        </div>
    )
}

interface FriendRequestComponentProps {
    friendRequest: FriendRequestResp,
    onReset: () => void,
}

const FriendRequestComponent: React.FC<FriendRequestComponentProps> = ({ friendRequest, onReset }) => {
    const navigate = useNavigate()
    const [isAcceptFriendRequestLoading, setIsAcceptFriendRequestLoading] = useState<boolean>(false)
    const [isRejectFriendRequestLoading, setIsRejectFriendRequestLoading] = useState<boolean>(false)

    const handleAcceptFriendRequest = async () => {
        setIsAcceptFriendRequestLoading(true);
        try {
            const resp = await acceptFriendRequestsAPI(friendRequest.id);
            console.log("Friend request accepted successfully", resp);
            toast.success("Friend request accepted");
            setIsAcceptFriendRequestLoading(false);
        } catch (err) {
            if (axios.isAxiosError(err)) {
                console.error("Error accepting friend request", err.response?.data?.message);
                toast.error(err.response?.data?.message || "Error accepting friend request");
            } else {
                console.error("Error accepting friend request", err);
                toast.error("Error accepting friend request");
            }
            setIsAcceptFriendRequestLoading(false);
        }
        onReset()
    }

    const handleCancelFriendRequest = async () => {
        setIsRejectFriendRequestLoading(true);
        try {
            const resp = await rejectFriendRequestsAPI(friendRequest.id);
            console.log("Friend request rejected successfully", resp);
            toast.success("Friend request removed");
            setIsRejectFriendRequestLoading(false);
        } catch (err) {
            if (axios.isAxiosError(err)) {
                console.error("Error rejecting friend request", err.response?.data?.message);
                toast.error(err.response?.data?.message || "Error rejecting friend request");
            } else {
                console.error("Error rejecting friend request", err);
                toast.error("Error rejecting friend request");
            }
            setIsRejectFriendRequestLoading(false);
        }
        onReset()
    }

    // Format date for display
    const formatRequestDate = (dateString?: string) => {
        if (!dateString) return "Recently";
        const date = new Date(dateString);
        const now = new Date();
        const diffTime = Math.abs(now.getTime() - date.getTime());
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        
        if (diffDays === 1) return "Yesterday";
        if (diffDays < 7) return `${diffDays} days ago`;
        if (diffDays < 30) return `${Math.floor(diffDays / 7)} weeks ago`;
        return date.toLocaleDateString();
    }

    return (
        <PersonRow
            name={friendRequest.name}
            userName={friendRequest.requester}
            bio={formatRequestDate(friendRequest.created_at)}
            image={friendRequest.image}
            onOpen={() => navigate(`/user_profile/${friendRequest.requester}`)}
            stackActions
            actions={
                <>
                    <button type="button" onClick={handleAcceptFriendRequest} disabled={isAcceptFriendRequestLoading} className={btn.primary}>
                        {isAcceptFriendRequestLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />}
                        Accept
                    </button>
                    <button type="button" onClick={handleCancelFriendRequest} disabled={isRejectFriendRequestLoading} className={btn.outline}>
                        {isRejectFriendRequestLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <X className="h-4 w-4" />}
                        Decline
                    </button>
                </>
            }
        />
    )
}

export default MyFriendRequestsPage