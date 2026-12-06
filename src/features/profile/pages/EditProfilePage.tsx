import { Camera, CheckCircle, Lock, Lightbulb, Check } from "lucide-react"
import AppButton from "../../../Shared/components/Button"
import AppInput from "../../../Shared/components/AppInput"
import TextArea from "../../../Shared/components/TextArea"
import { useEffect, useRef, useState } from "react"
import { uploadImageDirect } from "../../../Shared/api"
import { toast } from "react-toastify"
import { getUserProfileAPI, UpdateUserProfileAPI, listSearchTagsAPI, getMyTagsAPI, setMyTagsAPI, MAX_INTERESTS_PER_USER, MAX_SKILLS_PER_USER, type UpdateProfileReq, type UserProfile, type SearchTag } from "../api"
import TagPicker from "../../../Shared/components/TagPicker"
import BackNav from "../../../Shared/components/BackNav"
import PageLoad from "../../../Shared/components/PageLoad"

const profileImage = (await import("../../../assets/profile2.png")).default

const EditProfilePage: React.FC = () => {
    const [previewUrl, setPreviewUrl] = useState<string | null>(null);
    const [uploadProgress, setUploadProgress] = useState<number | null>(null);
    const [uploadedUrl, setUploadedUrl] = useState<string | null>(null);
    const [_selectedImage, setSelectedImage] = useState<File | null>(null);
    const [uploadStatus, setUploadStatus] = useState<'idle' | 'uploading' | 'success' | 'error'>('idle');
    const [_isUploading, setIsUploading] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
    const [name, setName] = useState<string>("");
    const [bio, setBio] = useState<string>("");
    const [isSaving, setIsSaving] = useState<boolean>(false);
    const [getProfileLoading, setGetProfileLoading] = useState<boolean>(true);
    const [allSkills, setAllSkills] = useState<SearchTag[]>([]);
    const [allInterests, setAllInterests] = useState<SearchTag[]>([]);
    const [myTagIds, setMyTagIds] = useState<string[]>([]);

    const handleImageClick = () => {
        fileInputRef.current?.click();
    };

    const handleImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            setSelectedImage(file);
            setPreviewUrl(URL.createObjectURL(file));
            setUploadProgress(0);
            setUploadStatus('uploading');
            setIsUploading(true);

            try {
                const url = await uploadImageDirect(file, "profile", (percent) => {
                    setUploadProgress(percent);
                });
                setUploadedUrl(url);
                setUploadStatus('success');
                //toast.success("Image uploaded successfully!");
            } catch (err) {
                console.error('Upload error', err);
                setUploadStatus('error');
                toast.error("Error uploading image");
            } finally {
                setIsUploading(false);
            }
        }
    };

    const getUserProfile = async () => {
        setGetProfileLoading(true);
        try {
            const resp = await getUserProfileAPI();
            console.log("User profile fetched successfully", resp);
            setUserProfile(resp.data.profile);
            setName(resp.data.profile.name ?? "");
            setBio(resp.data.profile.bio ?? "");
            try {
                const [tagsRes, myTagsRes] = await Promise.all([
                    listSearchTagsAPI(),
                    getMyTagsAPI(),
                ]);
                const tags = tagsRes.data ?? [];
                setAllSkills(tags.filter((t) => t.kind === "skill"));
                setAllInterests(tags.filter((t) => t.kind === "interest"));
                setMyTagIds(myTagsRes.data?.tag_ids ?? []);
            } catch {
                // Tags are optional — profile editing still works without them.
            }
            setGetProfileLoading(false);
        } catch (err) {
            console.error("Error fetching user profile", err);
            toast.error("Error fetching user profile");
            setGetProfileLoading(false);
        }
    }

    const skillIdSet = new Set(allSkills.map((t) => t.id));
    const interestIdSet = new Set(allInterests.map((t) => t.id));
    const mySkillIds = myTagIds.filter((id) => skillIdSet.has(id));
    const myInterestIds = myTagIds.filter((id) => interestIdSet.has(id));

    const setMySkillIds = (ids: string[]) => {
        if (ids.length > MAX_SKILLS_PER_USER) {
            toast.info(`Pick at most ${MAX_SKILLS_PER_USER} skills`);
            return;
        }
        setMyTagIds((prev) => [...prev.filter((id) => !skillIdSet.has(id)), ...ids]);
    };

    const setMyInterestIds = (ids: string[]) => {
        if (ids.length > MAX_INTERESTS_PER_USER) {
            toast.info(`Pick at most ${MAX_INTERESTS_PER_USER} interests`);
            return;
        }
        setMyTagIds((prev) => [...prev.filter((id) => !interestIdSet.has(id)), ...ids]);
    };

    const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setName(e.target.value);
    };

    const handleBioChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
        setBio(e.target.value);
    };

    const handleSaveChanges = async () => {
        setIsSaving(true);
        try {
            const data: UpdateProfileReq = {
                name: name,
                bio: bio,
                image: uploadedUrl || undefined
            }
            await UpdateUserProfileAPI(data);
            try {
                await setMyTagsAPI(myTagIds);
            } catch (tagErr) {
                console.error("Error updating skills/interests", tagErr);
                toast.error("Profile saved, but skills/interests failed to save");
                setIsSaving(false);
                return;
            }
            console.log("Profile updated successfully");
            toast.success("Profile updated successfully!");
            setIsSaving(false);
        } catch (err) {
            console.error("Error updating profile", err);
            toast.error("Error updating profile");
            setIsSaving(false);
        }
    }

    useEffect(() => {
        getUserProfile();
    }, []);

    const card = "rounded-[24px] border border-[#e9e9ec] bg-white p-5 sm:p-6";

    return (
        <div className="min-h-screen">
            <PageLoad loading={getProfileLoading} />
            <div className="mx-auto flex max-w-[984px] items-start justify-center gap-8">
                <main className="w-full min-w-0 max-w-[640px] pb-24 lg:pb-10">
                    <BackNav
                        title="Edit Profile"
                        right={
                            <span className="lg:hidden">
                                <AppButton size="md" loading={isSaving} onClick={handleSaveChanges}>
                                    Save
                                </AppButton>
                            </span>
                        }
                    />

                    <div className="flex flex-col gap-5">
                        {/* Photo */}
                        <section className={card}>
                            <div className="flex items-center gap-4 sm:gap-5">
                                <div className="relative shrink-0">
                                    <img
                                        className="h-20 w-20 rounded-full object-cover sm:h-24 sm:w-24"
                                        src={previewUrl || userProfile?.image || profileImage}
                                        alt="Profile"
                                    />
                                    <button
                                        type="button"
                                        onClick={handleImageClick}
                                        aria-label="Change photo"
                                        className="absolute -bottom-0.5 -right-0.5 grid h-8 w-8 place-items-center rounded-full border-[3px] border-white bg-[#120a16] text-white"
                                    >
                                        <Camera className="h-3.5 w-3.5" />
                                    </button>
                                </div>
                                <div className="min-w-0 flex-1">
                                    <p className="text-[16px] font-bold">Profile picture</p>
                                    <p className="text-[14px] text-[#8e8496]">Use a clear, friendly profile picture.</p>
                                    <div className="mt-2.5 flex items-center gap-3">
                                        <button
                                            type="button"
                                            onClick={handleImageClick}
                                            disabled={uploadStatus === 'uploading'}
                                            className="inline-flex items-center gap-2 rounded-full border border-[#e9e9ec] bg-white px-3.5 py-2 text-[14px] font-semibold hover:border-[#120a16] disabled:opacity-60"
                                        >
                                            <Camera className="h-4 w-4" />
                                            {uploadStatus === 'uploading' ? `Uploading ${uploadProgress ?? 0}%` : 'Change photo'}
                                        </button>
                                        {uploadStatus === 'success' && (
                                            <span className="inline-flex items-center gap-1 text-[13px] font-medium text-[#1f8a5b]">
                                                <CheckCircle className="h-4 w-4" /> Uploaded
                                            </span>
                                        )}
                                    </div>
                                </div>
                                <input type="file" accept="image/*" className="hidden" ref={fileInputRef} onChange={handleImageChange} />
                            </div>
                        </section>

                        {/* Info */}
                        <section className={card}>
                            <h2 className="text-[18px] font-bold tracking-[-0.01em]">Profile Information</h2>
                            <p className="text-[14px] text-[#8e8496]">Update your personal details</p>
                            <div className="mt-5 space-y-5">
                                <div>
                                    <AppInput label="Full Name" placeholder="Enter your full name" value={name} onChange={handleNameChange} name="name" />
                                    <p className="mt-2 text-[13px] text-[#8e8496]">This name will be displayed on your profile</p>
                                </div>
                                <div>
                                    <p className="mb-2 text-[14px] font-semibold">Username</p>
                                    <div className="flex h-[52px] items-center justify-between rounded-[14px] bg-[#f5f5f7] px-4 text-[15px] text-[#5e5668]">
                                        @{userProfile?.user_name}
                                        <Lock className="h-4 w-4 text-[#8e8496]" />
                                    </div>
                                </div>
                                <div>
                                    <div className="mb-1 flex items-center justify-between">
                                        <label className="text-[14px] font-semibold">Bio</label>
                                        <span className="text-[12px] text-[#8e8496]">{(bio ?? "").length}/150</span>
                                    </div>
                                    <TextArea
                                        label=""
                                        placeholder="Tell us something about yourself..."
                                        value={bio}
                                        onChange={handleBioChange}
                                        name="bio"
                                        rows={4}
                                        className="min-h-[110px] max-h-none text-[15px]"
                                    />
                                </div>
                            </div>
                        </section>

                        {/* Skills & interests */}
                        <section className={card}>
                            <h2 className="text-[18px] font-bold tracking-[-0.01em]">Skills &amp; Interests</h2>
                            <p className="text-[14px] text-[#8e8496]">Help friends find you by what you do and what you love.</p>
                            <div className="mt-5">
                                <div className="mb-1 flex items-center justify-between">
                                    <p className="text-[14px] font-semibold">Skills</p>
                                    <span className="text-[12px] text-[#8e8496]">
                                        {mySkillIds.length} / {MAX_SKILLS_PER_USER}
                                    </span>
                                </div>
                                <p className="mb-2.5 text-[13px] text-[#8e8496]">What are you good at? Friends can find you by these.</p>
                                <TagPicker
                                    tags={allSkills}
                                    selectedIds={mySkillIds}
                                    onChange={setMySkillIds}
                                    maxSelected={MAX_SKILLS_PER_USER}
                                    placeholder="Search skills…"
                                    emptyText="No skills available yet."
                                    onLimitReached={() => toast.info(`Pick at most ${MAX_SKILLS_PER_USER} skills`)}
                                />
                            </div>
                            <div className="my-5 h-px bg-[#efeff1]" />
                            <div>
                                <div className="mb-1 flex items-center justify-between">
                                    <p className="text-[14px] font-semibold">Interests</p>
                                    <span className="text-[12px] text-[#8e8496]">
                                        {myInterestIds.length} / {MAX_INTERESTS_PER_USER}
                                    </span>
                                </div>
                                <p className="mb-2.5 text-[13px] text-[#8e8496]">What do you enjoy? Friends with the same interests can find you.</p>
                                <TagPicker
                                    tags={allInterests}
                                    selectedIds={myInterestIds}
                                    onChange={setMyInterestIds}
                                    maxSelected={MAX_INTERESTS_PER_USER}
                                    placeholder="Search interests…"
                                    pill
                                    emptyText="No interests available yet."
                                    onLimitReached={() => toast.info(`Pick at most ${MAX_INTERESTS_PER_USER} interests`)}
                                />
                            </div>
                        </section>

                        {/* Additional */}
                        <section className={card}>
                            <h2 className="text-[18px] font-bold tracking-[-0.01em]">Additional Information</h2>
                            <p className="mb-2 mt-4 text-[14px] font-semibold">Member Since</p>
                            <div className="flex h-[52px] items-center justify-between rounded-[14px] bg-[#f5f5f7] px-4 text-[15px] text-[#5e5668]">
                                {userProfile?.created_at
                                    ? new Date(userProfile.created_at).toLocaleDateString(undefined, { month: 'long', year: 'numeric' })
                                    : 'N/A'}
                                <Lock className="h-4 w-4 text-[#8e8496]" />
                            </div>
                        </section>

                        <div className="hidden justify-end gap-3 lg:flex">
                            <AppButton variant="secondary" onClick={() => window.history.back()}>
                                Cancel
                            </AppButton>
                            <AppButton loading={isSaving} onClick={handleSaveChanges}>
                                {isSaving ? 'Saving...' : 'Save changes'}
                            </AppButton>
                        </div>
                    </div>
                </main>

                <aside className="sticky top-6 hidden w-[300px] shrink-0 xl:block">
                    <div className="rounded-[24px] border border-[#e9e9ec] bg-white p-5">
                        <div className="flex items-center gap-2.5">
                            <span className="grid h-9 w-9 place-items-center rounded-[10px] bg-[#fff4d6]">
                                <Lightbulb className="h-[18px] w-[18px] text-[#b07800]" />
                            </span>
                            <p className="text-[16px] font-bold">Profile tips</p>
                        </div>
                        <ul className="mt-3.5 space-y-2.5">
                            {['Use a clear, friendly profile picture', 'Keep your name recognizable to friends', 'Write a bio that reflects your personality'].map((t) => (
                                <li key={t} className="flex items-start gap-2.5 text-[14px] leading-[1.45] text-[#5e5668]">
                                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#1f8a5b]" />
                                    {t}
                                </li>
                            ))}
                        </ul>
                    </div>
                </aside>
            </div>
        </div>
    )
}

export default EditProfilePage