import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export class ExternalBlob {
    getBytes(): Promise<Uint8Array<ArrayBuffer>>;
    getDirectURL(): string;
    static fromURL(url: string): ExternalBlob;
    static fromBytes(blob: Uint8Array<ArrayBuffer>): ExternalBlob;
    withUploadProgress(onProgress: (percentage: number) => void): ExternalBlob;
}
export interface PostDTO {
    id: PostId;
    username: string;
    author: Principal;
    likes: Array<Principal>;
    timestamp: bigint;
    caption: string;
    image: ExternalBlob;
    comments: Array<Comment>;
}
export type CommentId = bigint;
export interface Comment {
    id: CommentId;
    username: string;
    text: string;
    author: Principal;
    timestamp: bigint;
}
export type PostId = bigint;
export interface UserProfile {
    username: string;
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    addComment(postId: PostId, text: string): Promise<CommentId>;
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    createPost(image: ExternalBlob, caption: string): Promise<PostId>;
    deletePost(postId: PostId): Promise<void>;
    getAllPosts(): Promise<Array<PostDTO>>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getPostsByAuthor(author: Principal): Promise<Array<PostDTO>>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    getUsername(principal: Principal): Promise<string | null>;
    isCallerAdmin(): Promise<boolean>;
    likePost(postId: PostId): Promise<void>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    setUsername(username: string): Promise<void>;
    unlikePost(postId: PostId): Promise<void>;
}
