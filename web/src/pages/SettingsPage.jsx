import { useState, useRef } from 'react';
import { motion } from 'framer-motion';
import { Settings, User, Bell, Shield, Moon, Sun, ArrowLeft, Save, Upload } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { uploadAvatar, updateDisplayName } from '../firebase/social';
import toast from 'react-hot-toast';

export default function SettingsPage() {
  const { user } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const navigate = useNavigate();
  
  const [name, setName] = useState(user?.displayName || '');
  const [email] = useState(user?.email || '');
  const [avatarPreview, setAvatarPreview] = useState(user?.photoURL || '');
  const [isUploading, setIsUploading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const fileInputRef = useRef(null);

  const handleAvatarChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 2 * 1024 * 1024) {
      return toast.error('Image must be less than 2MB');
    }

    try {
      setIsUploading(true);
      // Create a local preview immediately
      const reader = new FileReader();
      reader.onloadend = () => setAvatarPreview(reader.result);
      reader.readAsDataURL(file);

      toast.loading('Uploading avatar...', { id: 'avatarUpload' });
      const newUrl = await uploadAvatar(file);
      setAvatarPreview(newUrl);
      toast.success('Avatar updated!', { id: 'avatarUpload' });
    } catch (err) {
      console.error(err);
      toast.error('Failed to upload avatar', { id: 'avatarUpload' });
    } finally {
      setIsUploading(false);
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!name.trim()) return toast.error('Name cannot be empty');
    
    setIsSaving(true);
    try {
      if (name !== user?.displayName) {
        toast.loading('Saving profile...', { id: 'profileSave' });
        await updateDisplayName(name);
        toast.success('Profile updated successfully!', { id: 'profileSave' });
      } else {
         toast.success('No changes to save.');
      }
    } catch (err) {
       console.error(err);
       toast.error('Failed to update profile', { id: 'profileSave' });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, x: 20 }} 
      animate={{ opacity: 1, x: 0 }} 
      transition={{ duration: 0.4 }}
      style={{ maxWidth: 800, margin: '0 auto', padding: '20px 0' }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 32 }}>
        <button 
          onClick={() => navigate(-1)}
          style={{ 
            background: 'rgba(255,255,255,0.05)', 
            border: '1px solid var(--color-border)',
            borderRadius: '50%',
            width: 40,
            height: 40,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            color: 'var(--color-text-primary)'
          }}
        >
          <ArrowLeft size={20} />
        </button>
        <h1 style={{ fontFamily: 'var(--font-heading)', fontSize: 32, fontWeight: 700, margin: 0 }}>Account Settings</h1>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '240px 1fr', gap: 40 }}>
        {/* Sidebar Nav */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <button style={{ 
            display: 'flex', alignItems: 'center', gap: 12, padding: '12px 16px', borderRadius: 12,
            background: 'var(--color-gold-opacity)', color: 'var(--color-gold)', border: 'none',
            fontSize: 14, fontWeight: 600, cursor: 'pointer'
          }}>
            <User size={18} /> Profile Details
          </button>
          <button style={{ 
            display: 'flex', alignItems: 'center', gap: 12, padding: '12px 16px', borderRadius: 12,
            background: 'transparent', color: 'var(--color-text-muted)', border: 'none',
            fontSize: 14, fontWeight: 500, cursor: 'default'
          }}>
            <Bell size={18} /> Notifications
          </button>
          <button style={{ 
            display: 'flex', alignItems: 'center', gap: 12, padding: '12px 16px', borderRadius: 12,
            background: 'transparent', color: 'var(--color-text-muted)', border: 'none',
            fontSize: 14, fontWeight: 500, cursor: 'default'
          }}>
            <Shield size={18} /> Security
          </button>
        </div>

        {/* Form Content */}
        <div style={{ 
          background: 'var(--color-bg-card)', 
          border: '1px solid var(--color-border)',
          borderRadius: 24,
          padding: 32
        }}>
          <form onSubmit={handleSave}>
            <div style={{ marginBottom: 32, textAlign: 'center', position: 'relative' }}>
              <div style={{ 
                width: 100, height: 100, borderRadius: '50%',
                background: 'linear-gradient(135deg, #D4AF37, #F5D76E)',
                margin: '0 auto 16px', display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 40, fontWeight: 800, color: '#0B0B0B', border: '4px solid var(--color-bg-primary)',
                overflow: 'hidden'
              }}>
                {avatarPreview ? (
                  <img src={avatarPreview} alt="Avatar" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                ) : (
                  (user?.displayName || user?.email || 'U')[0].toUpperCase()
                )}
              </div>
              <input 
                type="file" 
                accept="image/*" 
                ref={fileInputRef} 
                onChange={handleAvatarChange} 
                style={{ display: 'none' }}
              />
              <button 
                type="button" 
                onClick={() => fileInputRef.current?.click()}
                disabled={isUploading}
                style={{ 
                  background: 'none', border: 'none', color: 'var(--color-gold)', 
                  fontSize: 13, fontWeight: 600, cursor: 'pointer',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, margin: '0 auto',
                  opacity: isUploading ? 0.5 : 1
                }}>
                <Upload size={14} /> {isUploading ? 'Uploading...' : 'Change Avatar'}
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
              <div>
                <label style={{ display: 'block', fontSize: 13, color: 'var(--color-text-muted)', marginBottom: 8 }}>Display Name</label>
                <input 
                  type="text" 
                  value={name}
                  onChange={e => setName(e.target.value)}
                  className="input-dark"
                  style={{ width: '100%', padding: '12px 16px', borderRadius: 12 }}
                />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: 13, color: 'var(--color-text-muted)', marginBottom: 8 }}>Email Address</label>
                <input 
                  type="email" 
                  value={email}
                  readOnly
                  className="input-dark"
                  style={{ width: '100%', padding: '12px 16px', borderRadius: 12, opacity: 0.6, cursor: 'not-allowed' }}
                />
              </div>

              <div style={{ 
                marginTop: 20, paddingTop: 20, borderTop: '1px solid var(--color-border)',
                display: 'flex', alignItems: 'center', justifyContent: 'space-between'
              }}>
                <div>
                  <h4 style={{ margin: 0, fontSize: 15 }}>Appearance</h4>
                  <p style={{ margin: '4px 0 0', fontSize: 12, color: 'var(--color-text-muted)' }}>Switch between light and dark themes</p>
                </div>
                <button 
                  type="button"
                  onClick={toggleTheme}
                  style={{ 
                    width: 48, height: 48, borderRadius: '50%', 
                    background: 'rgba(255,255,255,0.05)', border: '1px solid var(--color-border)',
                    cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
                    color: isDark ? '#F5D76E' : '#D4AF37'
                  }}
                >
                  {isDark ? <Sun size={20} /> : <Moon size={20} />}
                </button>
              </div>

              <button 
                type="submit"
                disabled={isSaving}
                className="btn-gold"
                style={{ 
                  marginTop: 32, padding: '14px', borderRadius: 16, width: '100%',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
                  fontWeight: 700, opacity: isSaving ? 0.7 : 1
                }}
              >
                <Save size={18} /> {isSaving ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </motion.div>
  );
}
