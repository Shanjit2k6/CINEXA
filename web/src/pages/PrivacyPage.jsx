import { motion } from 'framer-motion';
import { Shield, Lock, Eye, FileText, ArrowLeft, CheckCircle2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function PrivacyPage() {
  const navigate = useNavigate();

  const sections = [
    {
      icon: <Lock size={24} color="#4ADE80" />,
      title: "Data Protection",
      content: "Your personal data is encrypted and stored securely. we use industry-standard protocols to ensure your information remains private and protected from unauthorized access."
    },
    {
      icon: <Eye size={24} color="#60A5FA" />,
      title: "Privacy Preferences",
      content: "You have full control over what data you share. From your watch history to search patterns, you can manage your visibility settings anytime in your profile."
    },
    {
      icon: <FileText size={24} color="#A78BFA" />,
      title: "Transparency",
      content: "We are clear about what data we collect and why. Our goal is to provide a personalized experience while respecting your boundaries and adhering to global privacy standards."
    }
  ];

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }} 
      animate={{ opacity: 1, y: 0 }} 
      transition={{ duration: 0.5 }}
      style={{ maxWidth: 800, margin: '0 auto', padding: '20px 0' }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 40 }}>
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
        <h1 style={{ fontFamily: 'var(--font-heading)', fontSize: 32, fontWeight: 700, margin: 0 }}>Privacy & Security</h1>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 32 }}>
        {/* Banner */}
        <div style={{ 
          background: 'linear-gradient(135deg, rgba(212,175,55,0.1), rgba(212,175,55,0.02))',
          border: '1px solid rgba(212,175,55,0.15)',
          borderRadius: 32,
          padding: '40px 32px',
          textAlign: 'center',
          position: 'relative',
          overflow: 'hidden'
        }}>
          <Shield size={80} color="var(--color-gold)" style={{ opacity: 0.1, position: 'absolute', right: -20, bottom: -20 }} />
          <h2 style={{ fontSize: 24, marginBottom: 12, color: 'var(--color-gold)' }}>Your Privacy is our Priority</h2>
          <p style={{ color: 'var(--color-text-muted)', maxWidth: 500, margin: '0 auto', lineHeight: 1.6 }}>
            At CINEXA, we believe that entertainment should not come at the cost of your privacy. Here's how we protect you.
          </p>
        </div>

        {/* Content Sections */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: 20 }}>
          {sections.map((s, i) => (
            <div key={i} style={{ 
              background: 'var(--color-bg-card)', 
              border: '1px solid var(--color-border)',
              borderRadius: 24,
              padding: 28,
              display: 'flex',
              gap: 20
            }}>
              <div style={{ 
                width: 56, height: 56, borderRadius: 16, 
                background: 'rgba(255,255,255,0.03)',
                display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0
              }}>
                {s.icon}
              </div>
              <div>
                <h3 style={{ margin: '0 0 8px', fontSize: 18, fontWeight: 600 }}>{s.title}</h3>
                <p style={{ margin: 0, color: 'var(--color-text-muted)', fontSize: 14, lineHeight: 1.6 }}>{s.content}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Toggles (Mocked) */}
        <div style={{ 
          background: 'var(--color-bg-card)', 
          border: '1px solid var(--color-border)',
          borderRadius: 24,
          padding: 28
        }}>
          <h3 style={{ margin: '0 0 24px', fontSize: 18, fontWeight: 600 }}>Security Settings</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            {[
              "Two-Factor Authentication",
              "Biometric Login (Mobile)",
              "Personalized Ad Tracking",
              "Public Watch History"
            ].map((label, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span style={{ fontSize: 14, color: 'var(--color-text-primary)' }}>{label}</span>
                <div style={{ 
                  width: 44, height: 22, borderRadius: 20, 
                  background: i < 2 ? 'var(--color-gold)' : 'rgba(255,255,255,0.1)',
                  padding: 2, position: 'relative', cursor: 'pointer'
                }}>
                  <div style={{ 
                    width: 18, height: 18, borderRadius: '50%', background: '#fff',
                    position: 'absolute', right: i < 2 ? 2 : 'auto', left: i >= 2 ? 2 : 'auto'
                  }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </motion.div>
  );
}
