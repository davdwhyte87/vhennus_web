import { useParams } from "react-router-dom";
import Post from "../Components/Post.tsx";
import { toast } from "react-toastify";
import { useEffect, useState, useRef } from "react";
import { addComment, getSinglePost, type Comment, type PostFeed } from "../api.ts";
import RelativeTime from "../../../Shared/components/RelativeTime.tsx";
import BackNav from "../../../Shared/components/BackNav.tsx";
import LinkifiedText from "../../../Shared/components/LinkifiedText.tsx";
import LinkPreview from "../../../Shared/components/LinkPreview.tsx";
import { Send, MessageCircle, Share2, Flag, Users, Loader2 } from "lucide-react";
import { useNavigate } from "react-router-dom";
import Avatar from "../../../Shared/components/Avatar.tsx";
import { useMySummary } from "../../../Shared/useMySummary.ts";
import { useAuthStore } from "../../auth/useAuthStore.ts";

const SinglePostPage: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const me = useMySummary();
    const [post, setPost] = useState<PostFeed | null>(null);
    const [comments, setComments] = useState<Comment[]>([]);
    const [newComment, setNewComment] = useState<string>("");
    const [isCommentLoading, setIsCommentLoading] = useState<boolean>(false);
    const [_viewCount, setViewCount] = useState<number>(0);
    const [_isBookmarked, _setIsBookmarked] = useState<boolean>(false);
    // const [isFollowing, setIsFollowing] = useState<boolean>(false);
    const commentsEndRef = useRef<HTMLDivElement>(null);

    const authState = useAuthStore()
    const getFeeds = async () => {
        try {
            if (!id) {
                toast.error("Post ID is missing");
                return;
            }
            const result = await getSinglePost(id);
            console.log("Post fetched successfully", result);
            setPost(result.data.post);
            setComments(result.data.comments);
            setViewCount(Math.floor(Math.random() * 1000) + 100); // Mock view count
        } catch (err) {
            console.error("Error fetching post", err);
            toast.error("Error fetching post");
        }
    };

    const handleAddComment = async () => {
        if (newComment.trim() === "") {
            toast.error("Comment cannot be empty");
            return;
        }

        setIsCommentLoading(true);
        try {
            let result = await addComment({ text: newComment }, id!);
            console.log("Comment added successfully", result);
            toast.success("Comment added");
            
            // Add new comment to the list immediately
            const newCommentObj: Comment = {
                id: Date.now().toString(),
                text: newComment,
                user_name: authState.authUserName,
                post_id:id? id:'',
                created_at: new Date().toISOString(),
            };
            
            setComments(prev => [newCommentObj, ...prev]);
            setNewComment("");
            
            // Scroll to the new comment
            setTimeout(() => {
                commentsEndRef.current?.scrollIntoView({ behavior: 'smooth' });
            }, 100);
            
        } catch (err) {
            console.error("Error adding comment", err);
            toast.error("Error adding comment");
        } finally {
            setIsCommentLoading(false);
        }
    };

    const handleShare = () => {
        const postUrl = window.location.href;
        if (navigator.share) {
            navigator.share({
                title: post?.text.substring(0, 50) + '...' || 'Check out this post',
                text: post?.text || '',
                url: postUrl,
            });
        } else {
            navigator.clipboard.writeText(postUrl);
            toast.success("Link copied to clipboard");
        }
    };

    // const handleCopyLink = () => {
    //     navigator.clipboard.writeText(window.location.href);
    //     toast.success("🔗 Link copied!");
    // };

    const handleReport = () => {
        toast.info("Report submitted. Our team will review this post.");
    };

    // const handleFollowUser = () => {
    //     setIsFollowing(!isFollowing);
    //     toast.success(isFollowing ? "👋 Unfollowed user" : "✅ Now following user");
    // };

    useEffect(() => {
        getFeeds();
    }, []);

    const composer = (
        <div className="flex items-center gap-2.5">
            <Avatar src={me.image} name={me.name || authState.authUserName} size={40} />
            <div className="flex flex-1 items-center gap-2 rounded-full border border-[#e9e9ec] bg-[#f5f5f7] py-1.5 pl-4 pr-1.5 focus-within:border-[#120a16]">
                <input
                    value={newComment}
                    onChange={(e) => setNewComment(e.target.value)}
                    onKeyDown={(e) => {
                        if (e.key === "Enter" && !e.shiftKey) {
                            e.preventDefault();
                            if (!isCommentLoading) handleAddComment();
                        }
                    }}
                    placeholder="Share your thoughts..."
                    maxLength={500}
                    aria-label="Write a comment"
                    className="min-w-0 flex-1 bg-transparent py-1.5 text-[15px] text-[#120a16] placeholder:text-[#8e8496] focus:outline-none"
                />
                <button
                    type="button"
                    onClick={handleAddComment}
                    disabled={isCommentLoading || newComment.trim() === ""}
                    aria-label="Send comment"
                    className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[#6e1fa3] text-white transition-colors hover:bg-[#5b1a8a] disabled:opacity-50"
                >
                    {isCommentLoading ? <Loader2 className="h-[18px] w-[18px] animate-spin" /> : <Send className="h-[18px] w-[18px]" />}
                </button>
            </div>
        </div>
    );

    return (
        <div className="min-h-screen">
            <div className="mx-auto flex max-w-[984px] items-start justify-center gap-8">
                <main className="w-full min-w-0 max-w-[620px] pb-32 lg:pb-10">
                    <BackNav
                        title="Post details"
                        right={
                            <>
                                <button onClick={handleShare} aria-label="Share post" className="grid h-10 w-10 place-items-center rounded-full border border-[#e9e9ec] bg-white text-[#5e5668] hover:border-[#120a16]">
                                    <Share2 className="h-5 w-5" />
                                </button>
                                <button onClick={handleReport} aria-label="Report post" title="Report" className="hidden h-10 w-10 place-items-center rounded-full border border-[#e9e9ec] bg-white text-[#5e5668] hover:border-[#120a16] sm:grid">
                                    <Flag className="h-5 w-5" />
                                </button>
                            </>
                        }
                    />

                    {post ? (
                        <Post key={post.id} mpost={post} isSingle={true} />
                    ) : (
                        <div className="rounded-[24px] border border-[#e9e9ec] bg-white p-8 text-center">
                            <div className="mx-auto mb-4 grid h-16 w-16 place-items-center rounded-full bg-[#f5f5f7]">
                                <MessageCircle className="h-8 w-8 text-[#8e8496]" />
                            </div>
                            <h3 className="text-[18px] font-bold text-[#120a16]">Loading post...</h3>
                            <p className="text-[#8e8496]">Fetching the latest content</p>
                        </div>
                    )}

                    {/* Comments */}
                    <section className="rounded-[24px] border border-[#e9e9ec] bg-white p-4 sm:p-5">
                        <div className="flex items-center gap-2.5">
                            <MessageCircle className="h-5 w-5 text-[#120a16]" />
                            <h2 className="text-[19px] font-bold tracking-[-0.01em] text-[#120a16]">Comments</h2>
                            <span className="rounded-full bg-[#f2f2f4] px-2.5 py-0.5 text-[12px] font-semibold text-[#120a16]">{comments.length}</span>
                        </div>

                        <div className="mt-4 hidden lg:block">{composer}</div>

                        {comments.length === 0 ? (
                            <div className="py-12 text-center">
                                <div className="mx-auto mb-4 grid h-16 w-16 place-items-center rounded-full bg-[#f5f5f7]">
                                    <Users className="h-8 w-8 text-[#8e8496]" />
                                </div>
                                <h3 className="text-[17px] font-bold text-[#120a16]">No comments yet</h3>
                                <p className="mt-1 text-[#8e8496]">Be the first to share your thoughts!</p>
                            </div>
                        ) : (
                            <div className="mt-4 space-y-3.5">
                                {comments.map((comment) => (
                                    <Comment key={comment.id} comment={comment} />
                                ))}
                                <div ref={commentsEndRef} />
                            </div>
                        )}
                    </section>
                </main>

                {/* Right rail: author */}
                {post && (
                    <aside className="sticky top-6 hidden w-[300px] shrink-0 xl:block">
                        <div className="flex flex-col items-center rounded-[24px] border border-[#e9e9ec] bg-white p-6 text-center">
                            <Avatar src={post.profile_image} name={post.name || post.user_name} size={72} />
                            <p className="mt-3 text-[18px] font-bold tracking-[-0.01em]">{post.name || post.user_name}</p>
                            <p className="text-[14px] text-[#8e8496]">@{post.user_name}</p>
                            <button
                                type="button"
                                onClick={() => navigate(`/user_profile/${post.user_name}`)}
                                className="mt-4 w-full rounded-full border border-[#120a16] py-3 text-[15px] font-semibold transition-colors hover:bg-[#f5f5f7]"
                            >
                                View profile
                            </button>
                        </div>
                    </aside>
                )}
            </div>

            {/* Mobile sticky composer (sits above the bottom tab bar) */}
            <div className="fixed inset-x-0 bottom-[72px] z-30 border-t border-[#e9e9ec] bg-white px-3 py-3 lg:hidden">{composer}</div>
        </div>
    );
};

interface CommentProps {
    comment: Comment;
}

const Comment: React.FC<CommentProps> = ({ comment }) => {
    return (
        <div className="flex items-start gap-3">
            <Avatar name={comment.user_name} size={36} />
            <div className="min-w-0 flex-1 rounded-[18px] rounded-tl-md bg-[#f5f5f7] px-4 py-3">
                <div className="flex items-center gap-2">
                    <h4 className="truncate text-[14px] font-bold text-[#120a16]">@{comment.user_name}</h4>
                    <span className="shrink-0 text-[13px] text-[#8e8496]">
                        · <RelativeTime date={comment.created_at} />
                    </span>
                </div>
                <p className="mt-1 whitespace-pre-line text-[15px] leading-[1.5] text-[#120a16]">
                    <LinkifiedText text={comment.text} />
                </p>
                <LinkPreview text={comment.text} variant="comment" />
            </div>
        </div>
    );
};

export default SinglePostPage;