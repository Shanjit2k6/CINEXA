import { useState } from 'react';
import YouTube from 'react-youtube';
import { motion, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';

export default function TrailerModal({ videoKey, onClose }) {
  if (!videoKey) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        style={{
          position: 'fixed',
          inset: 0,
          background: 'rgba(0, 0, 0, 0.9)',
          backdropFilter: 'blur(10px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 9999,
          padding: 20,
        }}
      >
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.9, opacity: 0 }}
          onClick={(e) => e.stopPropagation()}
          style={{
            width: '100%',
            maxWidth: 900,
            aspectRatio: '16/9',
            borderRadius: 16,
            overflow: 'hidden',
            position: 'relative',
            border: '1px solid rgba(212, 175, 55, 0.2)',
            boxShadow: '0 0 60px rgba(212, 175, 55, 0.1)',
          }}
        >
          <YouTube
            videoId={videoKey}
            opts={{
              width: '100%',
              height: '100%',
              playerVars: { autoplay: 1, modestbranding: 1, rel: 0 },
            }}
            style={{ width: '100%', height: '100%' }}
            iframeClassName="youtube-iframe"
          />
          <button
            onClick={onClose}
            style={{
              position: 'absolute',
              top: 12,
              right: 12,
              width: 40,
              height: 40,
              borderRadius: '50%',
              background: 'rgba(0,0,0,0.8)',
              border: '1px solid rgba(255,255,255,0.1)',
              color: '#fff',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              zIndex: 10,
            }}
          >
            <X size={20} />
          </button>
        </motion.div>
        <style>{`
          .youtube-iframe {
            width: 100% !important;
            height: 100% !important;
            position: absolute;
            top: 0;
            left: 0;
          }
        `}</style>
      </motion.div>
    </AnimatePresence>
  );
}
