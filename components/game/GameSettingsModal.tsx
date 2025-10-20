import React from 'react';
import Modal from '../ui/Modal';
import ToggleSwitch from '../ui/ToggleSwitch';
import Button from '../ui/Button';
import { NarrativePerspective, NpcTalkativeness, GenreFrequency, DescriptionFrequency, ProtagonistPresence } from '../../types';

interface GameSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  autoHideActionPanel: boolean;
  setAutoHideActionPanel: (enabled: boolean) => void;
  narrativePerspective: NarrativePerspective | undefined;
  onNarrativePerspectiveChange: (perspective: NarrativePerspective) => void;
  wordCountTarget: number;
  onWordCountChange: (count: number) => void;
  protagonistPresence: ProtagonistPresence;
  onProtagonistPresenceChange: (presence: ProtagonistPresence) => void;
  npcTalkativeness: NpcTalkativeness;
  onNpcTalkativenessChange: (talkativeness: NpcTalkativeness) => void;
  onOpenAdditionalDescriptionModal: () => void;
  worldGenre: string;
  genreFrequency: GenreFrequency;
  onGenreFrequencyChange: (frequency: GenreFrequency) => void;
  descriptionFrequency: DescriptionFrequency;
  onDescriptionFrequencyChange: (frequency: DescriptionFrequency) => void;
}

const perspectiveDescriptions: Record<NarrativePerspective, { title: string; text: string; special?: string }> = {
  'Nhãn Quan Toàn Tri': {
    title: 'Nhãn Quan Toàn Tri (Khuyến khích)',
    text: 'Bạn sẽ theo chân nhân vật chính (ngôi thứ ba giới hạn), nhưng đôi khi, AI sẽ hé lộ những "cảnh cắt" đặc biệt về các sự kiện, suy nghĩ và bí mật mà nhân vật của bạn không hề hay biết, tạo ra sự kịch tính và chiều sâu cho cốt truyện.',
    special: 'Các "cảnh cắt" này sẽ được hiển thị trong một khung riêng biệt với biểu tượng con mắt (👁️) để bạn dễ dàng nhận ra.',
  },
  'Ngôi thứ ba Giới hạn': {
    title: 'Ngôi thứ ba Giới hạn',
    text: 'Câu chuyện được kể qua góc nhìn của nhân vật chính. Bạn chỉ biết những gì nhân vật của bạn biết, thấy, và cảm nhận. Một trải nghiệm nhập vai cổ điển.',
  },
  'Ngôi thứ hai': {
    title: 'Ngôi thứ hai',
    text: 'AI sẽ kể chuyện trực tiếp với bạn, sử dụng đại từ "Bạn". Đây là lối kể chuyện nhập vai sâu, khiến bạn cảm thấy mình thực sự là nhân vật chính.',
  },
  'Ngôi thứ ba Toàn tri': {
    title: 'Ngôi thứ ba Toàn tri (Cũ)',
    text: 'Người kể chuyện biết mọi thứ. AI có thể mô tả suy nghĩ và hành động của bất kỳ nhân vật nào, ở bất kỳ đâu, và lồng ghép chúng trực tiếp vào dòng tự sự chính.',
  },
};

const talkativenessOptions: { level: NpcTalkativeness; label: string; description: string }[] = [
    { level: 'RESERVED', label: 'Ít nói', description: 'NPC sẽ rất kiệm lời, chỉ nói khi thực sự cần thiết.' },
    { level: 'NORMAL', label: 'Bình thường', description: 'AI sẽ tự quyết định tần suất nói chuyện của NPC một cách tự nhiên.' },
    { level: 'CHATTY', label: 'Nói nhiều', description: 'NPC sẽ hoạt ngôn hơn, thường xuyên bày tỏ suy nghĩ của mình.' },
    { level: 'VERBOSE', label: 'Ba hoa', description: 'NPC sẽ cực kỳ nói nhiều, lời thoại dài và đôi khi lan man.' },
];

const genreFrequencyOptions: { level: GenreFrequency; label: string; description: string }[] = [
    { level: 'SUBTLE', label: 'Tinh Tế', description: 'Yếu tố thể loại sẽ xuất hiện một cách nhẹ nhàng, không lấn át cốt truyện.' },
    { level: 'NORMAL', label: 'Bình Thường', description: 'AI sẽ cân bằng giữa cốt truyện và các yếu tố đặc trưng của thể loại.' },
    { level: 'PROMINENT', label: 'Nổi Bật', description: 'Thế giới sẽ liên tục nhấn mạnh các yếu tố đặc trưng của thể loại.' },
];

const descriptionFrequencyOptions: { level: DescriptionFrequency; label: string; description: string }[] = [
    { level: 'SUBTLE', label: 'Tinh Tế', description: 'Nội dung mô tả thêm sẽ xuất hiện thưa thớt, tinh tế.' },
    { level: 'NORMAL', label: 'Bình Thường', description: 'AI sẽ cân bằng giữa mô tả thêm và cốt truyện chính.' },
    { level: 'PROMINENT', label: 'Nổi Bật', description: 'AI sẽ thường xuyên nhấn mạnh vào nội dung mô tả thêm.' },
];

const protagonistPresenceOptions: { level: ProtagonistPresence; label: string; description: string }[] = [
    { level: 'PROMINENT', label: 'Nhiều', description: 'AI sẽ tập trung mô tả nhân vật chính, họ là trung tâm của mọi sự kiện.' },
    { level: 'NORMAL', label: 'Mặc định', description: 'AI sẽ cân bằng việc mô tả nhân vật chính và thế giới xung quanh một cách tự nhiên.' },
    { level: 'SUBTLE', label: 'Ít', description: 'AI sẽ hạn chế mô tả nhân vật chính, chỉ đề cập khi cần thiết.' },
    { level: 'NONE', label: 'Không mô tả', description: 'AI sẽ không mô tả trực tiếp nhân vật chính (hành động, suy nghĩ, lời nói). Sự hiện diện của họ sẽ được thể hiện gián tiếp qua phản ứng của các nhân vật khác và thế giới xung quanh.' },
];


const WORD_COUNT_OPTIONS = [100, 300, 500, 1000, 1500, 2000, 2500, 3000, 3500, 4000];

const GameSettingsModal: React.FC<GameSettingsModalProps> = ({ 
  isOpen, 
  onClose, 
  autoHideActionPanel, 
  setAutoHideActionPanel,
  narrativePerspective,
  onNarrativePerspectiveChange,
  wordCountTarget,
  onWordCountChange,
  protagonistPresence,
  onProtagonistPresenceChange,
  npcTalkativeness,
  onNpcTalkativenessChange,
  onOpenAdditionalDescriptionModal,
  worldGenre,
  genreFrequency,
  onGenreFrequencyChange,
  descriptionFrequency,
  onDescriptionFrequencyChange,
}) => {
  
  const handleOpenGuide = () => {
    const guideUrl = 'https://docs.google.com/document/d/1xqN7Qmy7XV3X7P0wNjHsZcN-6kxHnPXi-c-FXT5cfuM/edit?tab=t.0';
    window.open(guideUrl, '_blank', 'noopener,noreferrer');
  };

  const currentPerspectiveDescription = narrativePerspective ? perspectiveDescriptions[narrativePerspective] : null;
  const currentTalkativenessDescription = talkativenessOptions.find(opt => opt.level === npcTalkativeness)?.description;
  const currentGenreFrequencyDescription = genreFrequencyOptions.find(opt => opt.level === genreFrequency)?.description;
  const currentDescriptionFrequencyDescription = descriptionFrequencyOptions.find(opt => opt.level === descriptionFrequency)?.description;
  const currentProtagonistPresenceDescription = protagonistPresenceOptions.find(opt => opt.level === protagonistPresence)?.description;


  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Cài Đặt Trong Game" size="lg">
      <div className="space-y-8 max-h-[70vh] overflow-y-auto custom-scrollbar pr-3">
        
        <div>
            <h3 className="text-xl font-rajdhani uppercase tracking-wider font-bold text-white mb-4">Thông Tin Vị Diện</h3>
            <div className="p-4 bg-[#2a2135] rounded-lg space-y-4">
                <div>
                    <label className="block text-sm font-medium text-[#a08cb6] mb-1">Thể loại hiện tại</label>
                    <p className="px-4 py-2 bg-black/20 rounded-lg text-white font-semibold text-sm truncate" title={worldGenre}>{worldGenre || 'Không xác định'}</p>
                </div>
                <div>
                    <label className="block text-sm font-medium text-[#e8dff5] mb-2">Tần suất Nội dung Thể loại</label>
                    <div className="grid grid-cols-3 gap-2 bg-black/20 p-1 rounded-lg">
                        {genreFrequencyOptions.map(({ level, label }) => {
                            const isActive = genreFrequency === level;
                            return (
                                <button
                                    key={level}
                                    onClick={() => onGenreFrequencyChange(level)}
                                    className={`px-2 py-1.5 text-xs font-bold rounded-md transition-all duration-300 transform ${
                                        isActive ? 'bg-[#25e0a5]/90 text-black scale-105 shadow-lg' : 'bg-gray-700/50 text-gray-300 hover:bg-gray-600/50'
                                    }`}
                                >
                                    {label}
                                </button>
                            );
                        })}
                    </div>
                    {currentGenreFrequencyDescription && (
                        <p className="text-xs text-center text-[#a08cb6] mt-2 italic">{currentGenreFrequencyDescription}</p>
                    )}
                </div>
            </div>
        </div>

        <div>
            <h3 className="text-xl font-rajdhani uppercase tracking-wider font-bold text-white mb-4">Kiểm Soát Tường Thuật AI</h3>
            <div className="p-4 bg-[#2a2135] rounded-lg space-y-5">
                <div>
                    <label htmlFor="word-count-target" className="block text-sm font-medium text-[#e8dff5] mb-2">Độ dài Nội dung (Số từ mục tiêu)</label>
                    <select
                        id="word-count-target"
                        value={wordCountTarget}
                        onChange={e => onWordCountChange(Number(e.target.value))}
                        className="w-full px-4 py-3 bg-[#120c18] border-2 border-[#3a2d47] rounded-lg text-white placeholder:text-[#a08cb6]/50 focus:outline-none focus:ring-2 focus:ring-[#e02585] focus:border-[#e02585] transition-all"
                    >
                       {WORD_COUNT_OPTIONS.map(count => (
                         <option key={count} value={count}>{count} từ</option>
                       ))}
                    </select>
                    <p className="text-xs text-[#a08cb6] mt-2">AI sẽ cố gắng viết nội dung có độ dài gần với mức bạn chọn.</p>
                </div>
                 <div>
                    <label className="block text-sm font-medium text-[#e8dff5] mb-2">Tần suất Mô tả Nhân vật chính</label>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 bg-black/20 p-1 rounded-lg">
                        {protagonistPresenceOptions.map(({ level, label }) => {
                            const isActive = protagonistPresence === level;
                            return (
                                <button
                                    key={level}
                                    onClick={() => onProtagonistPresenceChange(level)}
                                    className={`px-2 py-1.5 text-xs font-bold rounded-md transition-all duration-300 transform ${
                                        isActive ? 'bg-[#e02585]/90 text-white scale-105 shadow-lg' : 'bg-gray-700/50 text-gray-300 hover:bg-gray-600/50'
                                    }`}
                                >
                                    {label}
                                </button>
                            );
                        })}
                    </div>
                    {currentProtagonistPresenceDescription && (
                        <p className="text-xs text-center text-[#a08cb6] mt-2 italic">{currentProtagonistPresenceDescription}</p>
                    )}
                </div>
                <div className="pt-4 mt-4 border-t border-[#3a2d47]/50">
                    <p className="text-sm text-[#a08cb6] mb-2">Yêu cầu AI tập trung mô tả thêm về một yếu tố cụ thể trong các lượt chơi tiếp theo (VD: quần áo, thời tiết, mùi hương...).</p>
                    <Button onClick={onOpenAdditionalDescriptionModal} variant="guide" className="w-full">
                        Chỉnh sửa Yêu cầu Mô tả Thêm
                    </Button>
                    <div className="mt-4">
                        <label className="block text-sm font-medium text-[#e8dff5] mb-2">Tần suất Mô tả Thêm</label>
                        <div className="grid grid-cols-3 gap-2 bg-black/20 p-1 rounded-lg">
                            {descriptionFrequencyOptions.map(({ level, label }) => {
                                const isActive = descriptionFrequency === level;
                                return (
                                    <button
                                        key={level}
                                        onClick={() => onDescriptionFrequencyChange(level)}
                                        className={`px-2 py-1.5 text-xs font-bold rounded-md transition-all duration-300 transform ${
                                            isActive ? 'bg-[#25e0a5]/90 text-black scale-105 shadow-lg' : 'bg-gray-700/50 text-gray-300 hover:bg-gray-600/50'
                                        }`}
                                    >
                                        {label}
                                    </button>
                                );
                            })}
                        </div>
                        {currentDescriptionFrequencyDescription && (
                            <p className="text-xs text-center text-[#a08cb6] mt-2 italic">{currentDescriptionFrequencyDescription}</p>
                        )}
                    </div>
                </div>
            </div>
        </div>
        
        <div>
            <h3 className="text-xl font-rajdhani uppercase tracking-wider font-bold text-white mb-4">Hành Vi NPC</h3>
            <div className="p-4 bg-[#2a2135] rounded-lg space-y-3">
                 <div>
                    <label className="block text-sm font-medium text-[#e8dff5] mb-2">Tần suất nói chuyện của NPC</label>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 bg-black/20 p-1 rounded-lg">
                        {talkativenessOptions.map(({ level, label }) => {
                            const isActive = npcTalkativeness === level;
                            return (
                                <button
                                    key={level}
                                    onClick={() => onNpcTalkativenessChange(level)}
                                    className={`px-2 py-1.5 text-xs font-bold rounded-md transition-all duration-300 transform ${
                                        isActive ? 'bg-[#e02585]/90 text-white scale-105 shadow-lg' : 'bg-gray-700/50 text-gray-300 hover:bg-gray-600/50'
                                    }`}
                                >
                                    {label}
                                </button>
                            );
                        })}
                    </div>
                    {currentTalkativenessDescription && (
                        <p className="text-xs text-center text-[#a08cb6] mt-2 italic">{currentTalkativenessDescription}</p>
                    )}
                </div>
            </div>
        </div>

        <div>
            <h3 className="text-xl font-rajdhani uppercase tracking-wider font-bold text-white mb-4">Giao Diện & Ngôi kể</h3>
            <div className="p-4 bg-[#2a2135] rounded-lg space-y-5">
                <ToggleSwitch
                    id="auto-hide-panel-toggle"
                    label="Tự động ẩn Bảng Sự kiện"
                    description="Tự động thu gọn bảng lựa chọn sau khi bạn chọn một sự kiện."
                    enabled={autoHideActionPanel}
                    setEnabled={setAutoHideActionPanel}
                />
                 <div>
                    <label htmlFor="narrative-perspective-ingame" className="block text-sm font-medium text-[#e8dff5] mb-2">Ngôi kể</label>
                    <select
                        id="narrative-perspective-ingame"
                        value={narrativePerspective}
                        onChange={e => onNarrativePerspectiveChange(e.target.value as NarrativePerspective)}
                        className="w-full px-4 py-3 bg-[#120c18] border-2 border-[#3a2d47] rounded-lg text-white placeholder:text-[#a08cb6]/50 focus:outline-none focus:ring-2 focus:ring-[#e02585] focus:border-[#e02585] transition-all"
                        disabled={!narrativePerspective}
                    >
                        <option value="Nhãn Quan Toàn Tri">Nhãn Quan Toàn Tri (Khuyến khích)</option>
                        <option value="Ngôi thứ ba Giới hạn">Ngôi thứ ba Giới hạn</option>
                        <option value="Ngôi thứ hai">Ngôi thứ hai</option>
                        <option value="Ngôi thứ ba Toàn tri">Ngôi thứ ba Toàn tri (Cũ)</option>
                    </select>
                    
                    {currentPerspectiveDescription && (
                      <div className="mt-3 p-3 bg-black/20 rounded-lg border border-[#e02585]/30 transition-all duration-300 animate-fade-in-fast">
                          <p className="text-sm font-semibold text-[#e02585]">{currentPerspectiveDescription.title}</p>
                          <p className="text-xs text-gray-300 mt-1">{currentPerspectiveDescription.text}</p>
                          {currentPerspectiveDescription.special && (
                              <p className="text-xs text-amber-300 mt-2 font-bold">[ĐIỂM ĐẶC BIỆT] {currentPerspectiveDescription.special}</p>
                          )}
                      </div>
                    )}
                    
                    <p className="text-xs text-[#a08cb6] mt-2">Thay đổi ngôi kể sẽ có hiệu lực từ lượt tiếp theo.</p>
                </div>
            </div>
        </div>

        <div>
            <h3 className="text-xl font-rajdhani uppercase tracking-wider font-bold text-white mb-4">Trợ Giúp</h3>
            <div className="p-4 bg-[#2a2135] rounded-lg space-y-3">
                <p className="text-sm text-[#a08cb6]">Truy cập tài liệu hướng dẫn chi tiết về cơ chế trò chơi, các mẹo và thủ thuật để có trải nghiệm tốt nhất.</p>
                <Button onClick={handleOpenGuide} variant="guide">
                    Mở Hướng dẫn
                </Button>
            </div>
        </div>
        
      </div>
      <div className="pt-6 mt-4 border-t border-[#e02585]/30">
           <Button onClick={onClose} variant="secondary" className="w-full">
             Đóng
           </Button>
        </div>
       <style>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 6px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background-color: #633aab;
          border-radius: 10px;
        }
        @keyframes fade-in-fast {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        .animate-fade-in-fast {
          animation: fade-in-fast 0.3s ease-out forwards;
        }
      `}</style>
    </Modal>
  );
};

export default GameSettingsModal;