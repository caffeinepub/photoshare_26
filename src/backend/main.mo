import AccessControl "authorization/access-control";
import MixinAuthorization "authorization/MixinAuthorization";
import MixinStorage "blob-storage/Mixin";
import Storage "blob-storage/Storage";
import Principal "mo:core/Principal";
import Array "mo:core/Array";
import Iter "mo:core/Iter";
import Time "mo:core/Time";
import Map "mo:core/Map";
import Runtime "mo:core/Runtime";
import Text "mo:core/Text";
import Nat "mo:core/Nat";
import Order "mo:core/Order";
import List "mo:core/List";
import Set "mo:core/Set";

actor {
  type PostId = Nat;

  type CommentId = Nat;

  module Post {
    public func compare(p1 : Post, p2 : Post) : Order.Order {
      if (p1.timestamp > p2.timestamp) {
        #less
      } else if (p1.timestamp < p2.timestamp) {
        #greater;
      } else {
        Nat.compare(p1.id, p2.id);
      };
    };
  };

  module Comment {
    public func compare(c1 : Comment, c2 : Comment) : Order.Order {
      Nat.compare(c1.id, c2.id);
    };
  };

  let posts = Map.empty<PostId, Post>();
  let usernameMap = Map.empty<Principal, Text>();
  var nextPostId = 0;
  var nextCommentId = 0;

  type Post = {
    id : PostId;
    author : Principal;
    username : Text;
    image : Storage.ExternalBlob;
    caption : Text;
    timestamp : Int;
    likes : Set.Set<Principal>;
    comments : List.List<Comment>;
  };

  type PostDTO = {
    id : PostId;
    author : Principal;
    username : Text;
    image : Storage.ExternalBlob;
    caption : Text;
    timestamp : Int;
    likes : [Principal];
    comments : [Comment];
  };

  func convertToDTO(post : Post) : PostDTO {
    {
      post with
      likes = post.likes.toArray();
      comments = post.comments.toArray().sort();
    };
  };

  type Comment = {
    id : CommentId;
    author : Principal;
    username : Text;
    text : Text;
    timestamp : Int;
  };

  type UserProfile = {
    username : Text;
  };

  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);
  include MixinStorage();

  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view profiles");
    };
    switch (usernameMap.get(caller)) {
      case (null) { null };
      case (?username) { ?{ username } };
    };
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    switch (usernameMap.get(user)) {
      case (null) { null };
      case (?username) { ?{ username } };
    };
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    usernameMap.add(caller, profile.username);
  };

  public shared ({ caller }) func createPost(image : Storage.ExternalBlob, caption : Text) : async PostId {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can create posts");
    };
    let author = caller;
    let username = switch (usernameMap.get(author)) {
      case (null) { Runtime.trap("Username not set for principal " # author.toText()) };
      case (?name) { name };
    };
    let postId = nextPostId;
    nextPostId += 1;
    let post : Post = {
      id = postId;
      author;
      username;
      image;
      caption;
      timestamp = Time.now();
      likes = Set.empty<Principal>();
      comments = List.empty<Comment>();
    };
    posts.add(postId, post);
    postId;
  };

  public query ({ caller }) func getAllPosts() : async [PostDTO] {
    posts.values().toArray().sort().map(func(post) { convertToDTO(post) });
  };

  public query ({ caller }) func getPostsByAuthor(author : Principal) : async [PostDTO] {
    posts.values().toArray().filter(
      func(post) { post.author == author }
    ).sort().map(func(post) { convertToDTO(post) });
  };

  public shared ({ caller }) func likePost(postId : PostId) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can like posts");
    };
    let user = caller;
    switch (posts.get(postId)) {
      case (null) { Runtime.trap("Post with id " # postId.toText() # " does not exist") };
      case (?post) {
        if (not post.likes.contains(user)) {
          post.likes.add(user);
        };
      };
    };
  };

  public shared ({ caller }) func unlikePost(postId : PostId) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can unlike posts");
    };
    let user = caller;
    switch (posts.get(postId)) {
      case (null) { Runtime.trap("Post with id " # postId.toText() # " does not exist") };
      case (?post) {
        if (post.likes.contains(user)) {
          post.likes.remove(user);
        };
      };
    };
  };

  public shared ({ caller }) func addComment(postId : PostId, text : Text) : async CommentId {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can add comments");
    };
    let author = caller;
    let username = switch (usernameMap.get(author)) {
      case (null) { Runtime.trap("Username not set for principal " # author.toText()) };
      case (?name) { name };
    };
    let commentId = nextCommentId;
    nextCommentId += 1;
    let comment : Comment = {
      id = commentId;
      author;
      username;
      text;
      timestamp = Time.now();
    };
    switch (posts.get(postId)) {
      case (null) { Runtime.trap("Post with id " # postId.toText() # " does not exist") };
      case (?post) {
        post.comments.add(comment);
      };
    };
    commentId;
  };

  public shared ({ caller }) func deletePost(postId : PostId) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can delete posts");
    };
    switch (posts.get(postId)) {
      case (null) { Runtime.trap("Post with id " # postId.toText() # " does not exist") };
      case (?post) {
        if (post.author != caller) {
          Runtime.trap("You are not authorized to delete this post");
        };
        posts.remove(postId);
      };
    };
  };

  public shared ({ caller }) func setUsername(username : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can set username");
    };
    usernameMap.add(caller, username);
  };

  public query ({ caller }) func getUsername(principal : Principal) : async ?Text {
    usernameMap.get(principal);
  };
};
