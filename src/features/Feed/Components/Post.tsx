import { MessageSquare, Heart, Share2 } from "lucide-react";
import { likePost, type PostFeed } from "../api";
import RelativeTime from "../../../Shared/components/RelativeTime";
import { useLikedPosts } from "./LikedPostContext";
import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";
import Avatar from "../../../Shared/components/Avatar";
import LinkifiedText from "../../../Shared/components/LinkifiedText";
import LinkPreview from "../../../Shared/components/LinkPreview";
import Poll from "./Poll";

export interface PostProps {
    mpost: PostFeed;
    isSingle?: boolean;
}

const Post: React.FC<PostProps> = ({
    mpost,
    isSingle = false
}) => {
    const post = mpost;
    const { isLiked, toggleLike } = useLikedPosts();
    const [likeCount, setLikeCount] = useState<number>(post.like_count);
    const [isAnimating, setIsAnimating] = useState<boolean>(false);
    const navigate = useNavigate();

    // Stay in sync when the feed data refreshes underneath us.
    useEffect(() => {
        setLikeCount(post.like_count);
    }, [post.like_count]);

    const handleLikeClick = async () => {
        if (!post) return;
        const wasLiked = isLiked(post.id);
        // Optimistic update with rollback on failure.
        toggleLike(post.id);
        setLikeCount((count) => (wasLiked ? Math.max(0, count - 1) : count + 1));
        if (!wasLiked) {
            setIsAnimating(true);
            setTimeout(() => setIsAnimating(false), 600);
        }
        try {
            await likePost(post.id);
        } catch (error) {
            toggleLike(post.id);
            setLikeCount(post.like_count);
            console.error("Error liking post:", error);
            toast.error("Failed to like the post. Please try again.");
        }
    };

    const handlePostClick = () => {
        if (post == null || post.id == "") return;
        navigate(`/home/post/${post.id}`);
    };

    const openUserProfile = () => {
        if (post == null || post.id == "") return;
        navigate(`/user_profile/${post.user_name}`);
    };

    const handleShare = async () => {
        const postUrl = `${window.location.origin}/home/post/${post.id}`;
        if (navigator.share) {
            try {
                await navigator.share({
                    title: post.name,
                    text: post.text,
                    url: postUrl,
                });
            } catch {
                // User dismissed the share sheet; nothing to do.
            }
        } else {
            try {
                await navigator.clipboard.writeText(postUrl);
                toast.success("Link copied to clipboard!");
            } catch {
                toast.error("Unable to copy the link.");
            }
        }
    };

    const liked = isLiked(post.id);

    return (
        <article className="mb-4 rounded-[24px] border border-[#e9e9ec] bg-white px-5 pb-3 pt-5">
            {/* Header */}
            <div className="flex items-center gap-3">
                <button type="button" onClick={openUserProfile} className="flex min-w-0 flex-1 items-center gap-3 text-left">
                    <Avatar src={post?.profile_image} name={post?.name || post?.user_name} size={44} />
                    <span className="min-w-0">
                        <span className="block truncate text-[15px] font-bold text-[#120a16]">{post?.name || post?.user_name}</span>
                        <span className="block truncate text-[13px] text-[#8e8496]">
                            @{post?.user_name} · <RelativeTime date={post?.created_at} />
                        </span>
                    </span>
                </button>
            </div>

            {/* Content */}
            <div
                onClick={() => !isSingle && handlePostClick()}
                className={`mt-3.5 ${!isSingle ? 'cursor-pointer' : ''}`}
            >
                <p className="whitespace-pre-line text-start text-[16px] leading-[1.55] text-[#120a16]">
                    <LinkifiedText text={post?.text} />
                </p>
                <LinkPreview text={post?.text} variant="post" />

                {post?.image && (
                    <div className="mt-3.5 overflow-hidden rounded-2xl bg-[#f5f5f7]">
                        <img
                            className="h-auto max-h-[480px] w-full object-cover"
                            src={post.image}
                            alt="Post content"
                            loading="lazy"
                            onError={(e) => {
                                (e.target as HTMLImageElement).style.display = 'none';
                            }}
                        />
                    </div>
                )}

                {post?.poll && post.poll.has_poll !== false && post.poll.options?.length > 0 && (
                    <div onClick={(e) => e.stopPropagation()}>
                        <Poll key={`${post.id}-${post.poll.user_voted_option_id ?? 'novote'}-${post.poll.total_votes}`} postId={post.id} initialPoll={post.poll} />
                    </div>
                )}
            </div>

            {/* Actions */}
            <div className="mt-3.5 flex items-center gap-1.5 border-t border-[#efeff1] pt-2.5">
                <button
                    type="button"
                    onClick={handleLikeClick}
                    aria-pressed={liked}
                    className={[
                        'inline-flex items-center gap-2 rounded-full px-3 py-2 text-[14px] font-medium transition-colors',
                        liked ? 'bg-[#ffede6] text-[#ff5a36]' : 'text-[#5e5668] hover:bg-[#f5f5f7]',
                    ].join(' ')}
                >
                    <Heart
                        className={`h-5 w-5 transition-transform duration-300 ${isAnimating ? 'scale-125' : ''}`}
                        fill={liked ? '#ff5a36' : 'none'}
                        stroke={liked ? '#ff5a36' : 'currentColor'}
                    />
                    {likeCount}
                </button>
                <button
                    type="button"
                    onClick={() => !isSingle && handlePostClick()}
                    className="inline-flex items-center gap-2 rounded-full px-3 py-2 text-[14px] font-medium text-[#5e5668] transition-colors hover:bg-[#f5f5f7]"
                >
                    <MessageSquare className="h-5 w-5" />
                    {post?.comment_count} {post?.comment_count === 1 ? 'comment' : 'comments'}
                </button>
                <button
                    type="button"
                    onClick={handleShare}
                    className="ml-auto grid h-9 w-9 place-items-center rounded-full text-[#5e5668] transition-colors hover:bg-[#f5f5f7]"
                    title="Share"
                    aria-label="Share post"
                >
                    <Share2 className="h-5 w-5" />
                </button>
            </div>
        </article>
    );
};

export default Post;