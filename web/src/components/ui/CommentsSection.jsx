import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { MessageSquare, Heart, Send, CornerDownRight } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { addComment, toggleLikeComment, subscribeToComments } from '../../firebase/social';
import toast from 'react-hot-toast';

export default function CommentsSection({ movieId, moviePath }) {
  const { user } = useAuth();
  const [comments, setComments] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [replyingTo, setReplyingTo] = useState(null);

  useEffect(() => {
    setLoading(true);
    const unsubscribe = subscribeToComments(movieId, (data) => {
      setComments(data);
      setLoading(false);
    });
    return () => unsubscribe();
  }, [movieId]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!user) return toast.error('You must be logged in to comment');
    if (!input.trim()) return;

    setSubmitting(true);
    try {
      await addComment(movieId, input, replyingTo);
      setInput('');
      setReplyingTo(null);
      toast.success(replyingTo ? 'Reply posted' : 'Comment posted');
    } catch (e) {
      toast.error('Failed to post comment');
    } finally {
      setSubmitting(false);
    }
  };

  const handleLike = async (commentId) => {
    if (!user) return toast.error('You must be logged in to like');
    
    // Optimistic UI
    setComments(comments.map(c => {
      if (c.id === commentId) {
        const hasLiked = c.likes?.includes(user.uid);
        return {
          ...c,
          likes: hasLiked ? c.likes.filter(id => id !== user.uid) : [...(c.likes || []), user.uid]
        };
      }
      return c;
    }));

    try {
      await toggleLikeComment(commentId, moviePath);
    } catch (e) {
      toast.error('Failed to toggle like');
    }
  };

  const mainComments = comments.filter(c => !c.parentId);
  
  return (
    <div style={{ marginTop: 40, marginBottom: 40 }}>
      <h3 style={{ fontFamily: 'var(--font-heading)', fontSize: 20, fontWeight: 700, marginBottom: 24, display: 'flex', alignItems: 'center', gap: 8 }}>
        <MessageSquare size={20} color="var(--color-gold)" /> Community Discussions
      </h3>

      {/* Input */}
      {user ? (
        <form onSubmit={handleSubmit} style={{ marginBottom: 32 }}>
          {replyingTo && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, color: 'var(--color-gold)', marginBottom: 8 }}>
              <CornerDownRight size={14} /> Replying... 
              <button type="button" onClick={() => setReplyingTo(null)} style={{ background: 'none', border: 'none', color: 'var(--color-text-muted)', cursor: 'pointer', textDecoration: 'underline' }}>Cancel</button>
            </div>
          )}
          <div style={{ display: 'flex', gap: 12 }}>
            <div style={{ width: 44, height: 44, borderRadius: '50%', overflow: 'hidden', flexShrink: 0, background: 'var(--color-bg-card)', border: '2px solid var(--color-border)' }}>
              {user.photoURL ? (
                <img src={user.photoURL} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              ) : (
                <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold' }}>
                  {(user.displayName || user.email)[0].toUpperCase()}
                </div>
              )}
            </div>
            <div style={{ flex: 1, position: 'relative' }}>
              <input
                value={input}
                onChange={e => setInput(e.target.value)}
                placeholder="Share your thoughts on this..."
                className="input-dark"
                disabled={submitting}
                style={{ width: '100%', padding: '14px 20px', borderRadius: 20, fontSize: 14 }}
              />
              <button 
                type="submit" 
                disabled={!input.trim() || submitting}
                style={{ 
                  position: 'absolute', right: 8, top: '50%', transform: 'translateY(-50%)',
                  background: 'var(--color-gold)', width: 32, height: 32, borderRadius: '50%',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', border: 'none',
                  cursor: input.trim() && !submitting ? 'pointer' : 'default', opacity: input.trim() && !submitting ? 1 : 0.5
                }}
              >
                <Send size={14} color="#0B0B0B" />
              </button>
            </div>
          </div>
        </form>
      ) : (
        <div style={{ padding: '20px', textAlign: 'center', background: 'rgba(255,255,255,0.03)', borderRadius: 16, marginBottom: 32 }}>
          <p style={{ color: 'var(--color-text-muted)', fontSize: 14, margin: '0 0 12px 0' }}>Join the CINEXA community to share your thoughts.</p>
          <a href="/login" className="btn-gold" style={{ display: 'inline-block', textDecoration: 'none', padding: '8px 24px', borderRadius: 20, fontSize: 13, fontWeight: 600 }}>Sign In to Comment</a>
        </div>
      )}

      {/* List */}
      <div>
        {loading ? (
          <p style={{ color: 'var(--color-text-muted)' }}>Loading comments...</p>
        ) : mainComments.length === 0 ? (
          <p style={{ color: 'var(--color-text-muted)', fontSize: 14, textAlign: 'center', padding: '40px 0' }}>No comments yet. Be the first to share your thoughts!</p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            {mainComments.map(comment => {
              const replies = comments.filter(c => c.parentId === comment.id);
              const hasLiked = user && comment.likes?.includes(user.uid);
              
              return (
                <div key={comment.id} style={{ display: 'flex', gap: 16 }}>
                   <div style={{ width: 44, height: 44, borderRadius: '50%', overflow: 'hidden', flexShrink: 0, background: 'var(--color-bg-card)' }}>
                      {comment.userAvatar ? (
                        <img src={comment.userAvatar} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                      ) : (
                        <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold' }}>
                          {comment.userName[0].toUpperCase()}
                        </div>
                      )}
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid var(--color-border)', borderRadius: '0 16px 16px 16px', padding: 16 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                          <span style={{ fontWeight: 600, fontSize: 14 }}>{comment.userName}</span>
                          <span style={{ fontSize: 12, color: 'var(--color-text-dim)' }}>
                            {comment.createdAt?.toDate ? new Date(comment.createdAt.toDate()).toLocaleDateString() : 'Just now'}
                          </span>
                        </div>
                        <p style={{ margin: 0, fontSize: 14, lineHeight: 1.6, color: 'var(--color-text-primary)' }}>{comment.text}</p>
                      </div>
                      <div style={{ display: 'flex', gap: 16, marginTop: 8, paddingLeft: 8 }}>
                        <button 
                          onClick={() => handleLike(comment.id)}
                          style={{ background: 'none', border: 'none', display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: hasLiked ? 'var(--color-gold)' : 'var(--color-text-muted)', cursor: 'pointer' }}
                        >
                          <Heart size={14} fill={hasLiked ? 'var(--color-gold)' : 'none'} /> {comment.likes?.length || 0}
                        </button>
                        <button 
                          onClick={() => setReplyingTo(comment.id)}
                          style={{ background: 'none', border: 'none', fontSize: 12, color: 'var(--color-text-muted)', cursor: 'pointer' }}
                        >
                          Reply
                        </button>
                      </div>

                      {/* Replies */}
                      {replies.length > 0 && (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 16, marginTop: 16 }}>
                          {replies.map(reply => (
                            <div key={reply.id} style={{ display: 'flex', gap: 12 }}>
                              <div style={{ width: 32, height: 32, borderRadius: '50%', overflow: 'hidden', flexShrink: 0, background: 'var(--color-bg-card)' }}>
                                {reply.userAvatar ? (
                                  <img src={reply.userAvatar} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                ) : (
                                  <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', fontSize: 12 }}>
                                    {reply.userName[0].toUpperCase()}
                                  </div>
                                )}
                              </div>
                              <div style={{ flex: 1 }}>
                                <div style={{ background: 'rgba(255,255,255,0.02)', borderRadius: '0 12px 12px 12px', padding: 12 }}>
                                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                                    <span style={{ fontWeight: 600, fontSize: 13 }}>{reply.userName}</span>
                                  </div>
                                  <p style={{ margin: 0, fontSize: 13, lineHeight: 1.5, color: 'var(--color-text-primary)' }}>{reply.text}</p>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
