import { useState, useRef } from 'react';
import { useStore } from '../store';
import { X, Send, Image as ImageIcon, MapPin } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export function DetailsPopup() {
  const { selectedMountain, setSelectedMountain, comments, addComment } = useStore();
  const [content, setContent] = useState('');
  const [imageUrl, setImageUrl] = useState<string | undefined>();
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!selectedMountain) return null;

  const mountainComments = comments.filter(c => c.mountainId === selectedMountain.id);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim() && !imageUrl) return;

    addComment({
      mountainId: selectedMountain.id,
      username: '探险者_' + Math.floor(Math.random() * 1000), // Random username for demo
      content,
      imageUrl,
    });

    setContent('');
    setImageUrl(undefined);
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImageUrl(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: 50, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 50, scale: 0.95 }}
        transition={{ type: 'spring', damping: 25, stiffness: 300 }}
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-11/12 max-w-2xl h-[85vh] bg-[#0F172A]/80 backdrop-blur-xl border border-white/10 rounded-2xl shadow-2xl overflow-hidden flex flex-col z-50 pointer-events-auto"
      >
        {/* Header Image */}
        <div className="relative h-64 shrink-0">
          <img 
            src={selectedMountain.coverImage} 
            alt={selectedMountain.name} 
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0F172A] via-transparent to-transparent" />
          
          <button
            onClick={() => setSelectedMountain(null)}
            className="absolute top-4 right-4 p-2 bg-black/40 hover:bg-black/60 rounded-full text-white backdrop-blur transition-colors"
          >
            <X size={20} />
          </button>
          
          <div className="absolute bottom-4 left-6 right-6">
            <div className="flex items-center gap-2 text-emerald-400 mb-1">
              <MapPin size={16} />
              <span className="text-sm font-medium tracking-wider">{selectedMountain.altitude}m</span>
            </div>
            <h2 className="text-3xl font-bold text-white mb-2 drop-shadow-md">{selectedMountain.name}</h2>
            <p className="text-white/80 text-sm line-clamp-2">{selectedMountain.description}</p>
          </div>
        </div>

        {/* Comments Section */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6 scrollbar-thin scrollbar-thumb-white/10 scrollbar-track-transparent">
          <h3 className="text-lg font-semibold text-white/90 sticky top-0 bg-[#0F172A]/90 backdrop-blur py-2 z-10 border-b border-white/5">
            探险者日记 ({mountainComments.length})
          </h3>
          
          <div className="space-y-4">
            {mountainComments.length === 0 ? (
              <p className="text-white/40 text-center py-8 text-sm">还没有人留下足迹，成为第一个评论的人吧！</p>
            ) : (
              mountainComments.map((comment) => (
                <div key={comment.id} className="bg-white/5 rounded-xl p-4 border border-white/5">
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-medium text-emerald-400 text-sm">{comment.username}</span>
                    <span className="text-xs text-white/40">
                      {new Date(comment.timestamp).toLocaleDateString()}
                    </span>
                  </div>
                  <p className="text-white/80 text-sm mb-3 leading-relaxed">{comment.content}</p>
                  {comment.imageUrl && (
                    <img 
                      src={comment.imageUrl} 
                      alt="User upload" 
                      className="rounded-lg max-h-48 object-cover border border-white/10"
                    />
                  )}
                </div>
              ))
            )}
          </div>
        </div>

        {/* Input Area */}
        <div className="p-4 bg-white/5 border-t border-white/10 backdrop-blur-md">
          <form onSubmit={handleSubmit} className="flex gap-2 items-end">
            <div className="flex-1 bg-black/40 rounded-xl border border-white/10 focus-within:border-emerald-500/50 transition-colors overflow-hidden flex flex-col">
              <textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="分享你的探险故事..."
                className="w-full bg-transparent text-white placeholder:text-white/30 p-3 text-sm resize-none focus:outline-none min-h-[60px]"
                rows={2}
              />
              
              {imageUrl && (
                <div className="relative p-2 w-fit">
                  <img src={imageUrl} alt="Preview" className="h-16 rounded object-cover border border-white/20" />
                  <button
                    type="button"
                    onClick={() => setImageUrl(undefined)}
                    className="absolute -top-1 -right-1 bg-red-500 rounded-full p-0.5 text-white"
                  >
                    <X size={12} />
                  </button>
                </div>
              )}
              
              <div className="px-3 py-2 flex items-center justify-between bg-white/5 border-t border-white/5">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="text-white/50 hover:text-emerald-400 transition-colors p-1"
                >
                  <ImageIcon size={18} />
                </button>
                <input 
                  type="file" 
                  ref={fileInputRef} 
                  onChange={handleImageUpload} 
                  accept="image/*" 
                  className="hidden" 
                />
              </div>
            </div>
            
            <button
              type="submit"
              disabled={!content.trim() && !imageUrl}
              className="bg-emerald-500 hover:bg-emerald-400 disabled:bg-white/10 disabled:text-white/30 text-white p-4 rounded-xl transition-colors flex items-center justify-center"
            >
              <Send size={20} className={content.trim() || imageUrl ? "translate-x-0.5 -translate-y-0.5" : ""} />
            </button>
          </form>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}