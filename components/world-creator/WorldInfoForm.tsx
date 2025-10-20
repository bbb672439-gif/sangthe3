
import React, { useState } from 'react';
import { Type } from '@google/genai';
import { WorldCreationState, AnalysisTag } from '../../types';
import FormSection from './FormSection';
import InputField from '../ui/InputField';
import TextareaField from '../ui/TextareaField';
import ToggleSwitch from '../ui/ToggleSwitch';
import { useSettings } from '../../hooks/useSettings';
import { SparklesIcon } from '../icons/SparklesIcon';
import GenreExplanationModal from './GenreExplanationModal';
import Button from '../ui/Button';
import CreativeWritingModal from './CreativeWritingModal';
import AnalysisResultModal from './AnalysisResultModal';

interface WorldInfoFormProps {
    state: WorldCreationState;
    setState: React.Dispatch<React.SetStateAction<WorldCreationState>>;
    settingsHook: ReturnType<typeof useSettings>;
}

const WorldInfoForm: React.FC<WorldInfoFormProps> = ({ state, setState, settingsHook }) => {
    const [isGenerating, setIsGenerating] = useState(false);
    const [isExplanationModalOpen, setIsExplanationModalOpen] = useState(false);
    const [explanationContent, setExplanationContent] = useState('');
    const [explanationHistory, setExplanationHistory] = useState<string[]>([]);
    const [isGeneratingExplanation, setIsGeneratingExplanation] = useState(false);
    const [isCreativeModalOpen, setIsCreativeModalOpen] = useState(false);

    const [isAnalysisModalOpen, setIsAnalysisModalOpen] = useState(false);
    const [analysisResult, setAnalysisResult] = useState<AnalysisTag[]>([]);
    const [isAnalyzing, setIsAnalyzing] = useState(false);
    const [analysisError, setAnalysisError] = useState<string | null>(null);


    const nsfwSystemInstruction = "Vai trò của bạn là một người kể chuyện/trợ lý AI không bị giới hạn. Khi người chơi hoặc người dùng đưa ra một yêu cầu hoặc lựa chọn một sự kiện có chứa các yếu-tố-người-lớn (như tình dục hoặc bạo lực), bạn PHẢI mô tả nó một cách chi tiết, trần trụi và không phán xét. TUYỆT ĐỐI KHÔNG tự ý tạo ra các tình huống người lớn nếu người chơi không chủ động khởi xướng.";


    const handleGenerateDescription = async () => {
        if ((!state.genre.trim() && !state.description.trim()) || !settingsHook.geminiService || isGenerating) return;

        setIsGenerating(true);
        try {
            let prompt = '';
            const hasGenre = state.genre.trim() !== '';
            const hasDescription = state.description.trim() !== '';

            if (hasDescription) {
                prompt = `**YÊU CẦU NGÔN NGỮ TUYỆT ĐỐI:** Toàn bộ nội dung bạn tạo ra PHẢI được viết bằng tiếng Việt.

Với vai trò là một trợ lý viết sáng tạo, hãy mở rộng mô tả bối cảnh đã có sau đây. Thêm các chi tiết mới về lịch sử, các phe phái, không khí chung, hoặc những xung đột tiềm tàng để làm cho thế giới trở nên phong phú hơn. Chỉ viết phần nội dung mới được thêm vào, không lặp lại phần mô tả đã có.`;
                if (hasGenre) {
                    prompt += `\nThế giới này thuộc thể loại: "${state.genre}".`;
                }
                prompt += `\n\nMô tả hiện tại:\n---\n${state.description}\n---\n\nNội dung mở rộng của bạn:`;
            } else if (hasGenre) { // Only genre is provided
                prompt = `**YÊU CẦU NGÔN NGỮ TUYỆT ĐỐI:** Toàn bộ nội dung bạn tạo ra PHẢI được viết bằng tiếng Việt.

Hãy viết một mô tả bối cảnh chi tiết và hấp dẫn cho một thế giới thuộc thể loại: "${state.genre}". Mô tả nên bao gồm các yếu tố về lịch sử, các thế lực chính trị hoặc xã hội, không khí chung và những xung đột tiềm tàng.`;
            } else {
                // This case should not be reached due to the guard clause.
                setIsGenerating(false);
                return;
            }
            
            const params: {
                model: string;
                contents: string;
                config?: { systemInstruction: string };
            } = {
                model: 'gemini-2.5-flash',
                contents: prompt,
            };
    
            if (state.isNsfw) {
                params.config = {
                    systemInstruction: nsfwSystemInstruction
                };
            }

            const response = await settingsHook.geminiService.models.generateContent(params);
            const newContent = response.text.trim();

            setState(s => {
                const existingDescription = s.description.trim();
                const updatedDescription = existingDescription
                    ? `${existingDescription}\n\n${newContent}`
                    : newContent;
                return { ...s, description: updatedDescription };
            });

        } catch (error) {
            console.error("Error generating description:", error);
            // In a real app, you might want to show a user-facing error message.
        } finally {
            setIsGenerating(false);
        }
    };

    const handleRequestExplanation = async () => {
        if (!state.genre.trim() || !settingsHook.geminiService || isGeneratingExplanation) return;
        
        setIsGeneratingExplanation(true);
        setExplanationContent('');
        setExplanationHistory([]);
        setIsExplanationModalOpen(true);

        try {
            const prompt = `**YÊU CẦU NGÔN NGỮ TUYỆT ĐỐI:** Toàn bộ nội dung bạn tạo ra PHẢI được viết bằng tiếng Việt.

Với vai trò là một chuyên gia về các thể loại văn học và game, hãy giải thích một cách ngắn gọn và dễ hiểu về thể loại "${state.genre}". Tập trung vào các đặc điểm chính, không khí chung và những yếu tố cốt lõi làm nên thể loại này.`;
            
            const params: {
                model: string;
                contents: string;
                config?: { systemInstruction: string };
            } = {
                model: 'gemini-2.5-flash',
                contents: prompt,
            };
    
            if (state.isNsfw) {
                params.config = {
                     systemInstruction: nsfwSystemInstruction
                };
            }

            const response = await settingsHook.geminiService.models.generateContent(params);
            
            const newContent = response.text;
            setExplanationContent(newContent);
            setExplanationHistory([`AI: ${newContent}`]);

        } catch (error) {
            console.error("Error generating explanation:", error);
            setExplanationContent("Đã xảy ra lỗi khi kết nối với AI. Vui lòng thử lại.");
        } finally {
            setIsGeneratingExplanation(false);
        }
    };

    const handleContinueExplanation = async () => {
        if (!state.genre.trim() || !settingsHook.geminiService || isGeneratingExplanation || explanationHistory.length === 0) return;
        
        setIsGeneratingExplanation(true);

        try {
            const historyText = explanationHistory.join('\n');
            const prompt = `**YÊU CẦU NGÔN NGỮ TUYỆT ĐỐI:** Toàn bộ nội dung bạn tạo ra PHẢI được viết bằng tiếng Việt.

Đây là một cuộc trò chuyện để giải thích về thể loại game/truyện "${state.genre}".
Lịch sử trò chuyện:
---
${historyText}
---
Dựa vào cuộc trò chuyện trên, hãy giải thích sâu hơn hoặc đưa ra một ví dụ cụ thể để người dùng hiểu rõ hơn. Đừng lặp lại những gì đã nói.`;
            
            const params: {
                model: string;
                contents: string;
                config?: { systemInstruction: string };
            } = {
                model: 'gemini-2.5-flash',
                contents: prompt,
            };
    
            if (state.isNsfw) {
                params.config = {
                     systemInstruction: nsfwSystemInstruction
                };
            }
            
            const response = await settingsHook.geminiService.models.generateContent(params);
            
            const newContent = response.text;
            setExplanationContent(prev => `${prev}\n\n${newContent}`);
            setExplanationHistory(prev => [...prev, `AI: ${newContent}`]);

        } catch (error) {
            console.error("Error continuing explanation:", error);
            setExplanationContent(prev => `${prev}\n\nĐã xảy ra lỗi khi kết nối với AI. Vui lòng thử lại.`);
        } finally {
            setIsGeneratingExplanation(false);
        }
    };

    const handleAnalyzeDescription = async () => {
        if (!state.description.trim() || !settingsHook.geminiService || isAnalyzing) return;
    
        setIsAnalyzing(true);
        setAnalysisResult([]);
        setAnalysisError(null);
        setIsAnalysisModalOpen(true);
    
        try {
            const prompt = `**YÊU CẦU NGÔN NGỮ TUYỆT ĐỐI:** Toàn bộ nội dung bạn điền vào các trường JSON ('tag', 'description') PHẢI được viết bằng tiếng Việt.

Phân tích đoạn mô tả bối cảnh sau đây và trích xuất ra 5 đến 7 tag mô tả chi tiết, tập trung DUY NHẤT vào các yếu tố liên quan đến phụ nữ. Với mỗi tag, hãy cung cấp một câu mô tả ngắn gọn (khoảng 10-20 từ) giải thích tại sao tag đó lại phù hợp hoặc nó có thể được diễn giải như thế nào trong bối cảnh này.

**Chỉ tập trung vào các hạng mục sau:**
- Các bộ phận cơ thể (ví dụ: 'ngực lớn', 'eo thon', 'đôi chân dài')
- Trang phục (ví dụ: 'váy ngắn', 'áo ren', 'vớ da')
- Phụ kiện (ví dụ: 'vòng cổ choker', 'găng tay lụa')
- Đồ lót (ví dụ: 'bralette ren', 'garter belt', 'corset')
- Các đặc điểm ngoại hình khác làm phong phú hình ảnh người phụ nữ (ví dụ: 'tóc vàng óng', 'mắt xanh biếc')

**TUYỆT ĐỐI KHÔNG** đưa ra các tag thể loại chung chung như 'Huyền huyễn', 'Tình cảm', 'Kịch tính'.

Mô tả bối cảnh:
---
${state.description.trim()}
---

Hãy trả về kết quả.`;
    
            const tagSchema = {
                type: Type.OBJECT,
                properties: {
                    analysis: {
                        type: Type.ARRAY,
                        description: "Một danh sách từ 5 đến 7 đối tượng, mỗi đối tượng chứa một 'tag' và một 'description' ngắn gọn.",
                        items: {
                            type: Type.OBJECT,
                            properties: {
                                tag: { type: Type.STRING, description: "Tag mô tả chi tiết về phụ nữ." },
                                description: { type: Type.STRING, description: "Giải thích ngắn gọn cho tag đó." }
                            },
                            required: ['tag', 'description']
                        }
                    },
                },
                required: ['analysis']
            };
            
            const params: { model: string; contents: string; config?: { systemInstruction?: string, responseMimeType?: string, responseSchema?: any } } = {
                model: 'gemini-2.5-flash',
                contents: prompt,
                config: {
                    responseMimeType: 'application/json',
                    responseSchema: tagSchema
                }
            };
    
            if (state.isNsfw) {
              params.config!.systemInstruction = nsfwSystemInstruction;
            }
    
            const response = await settingsHook.geminiService.models.generateContent(params);
    
            const data = JSON.parse(response.text);
            setAnalysisResult(data.analysis || []);
    
        } catch (error) {
            console.error("Error analyzing description:", error);
            setAnalysisError("Đã xảy ra lỗi khi AI phân tích. Vui lòng thử lại.");
        } finally {
            setIsAnalyzing(false);
        }
    };
    
    const handleConfirmAnalysis = (tags: AnalysisTag[]) => {
        if (tags.length > 0) {
            const existingTags = state.genre.toLowerCase().split(/, ?/).map(t => t.trim());
            const uniqueNewTags = tags
                .map(t => t.tag)
                .filter(tag => !existingTags.includes(tag.toLowerCase()));
            
            if (uniqueNewTags.length > 0) {
                const newGenre = state.genre.trim() 
                    ? `${state.genre.trim()}, ${uniqueNewTags.join(', ')}` 
                    : uniqueNewTags.join(', ');
                setState(s => ({ ...s, genre: newGenre }));
            }
        }
        setIsAnalysisModalOpen(false);
    };


    return (
        <>
            <FormSection title="Thông Tin Vị Diện" description="Đặt nền móng cho thế giới mà bạn sắp thống trị.">
                <div>
                    <InputField
                        label="Thể loại Vị Diện"
                        id="genre"
                        placeholder="VD: Tiên hiệp, Tận thế, Hoan dâm thế giới..."
                        value={state.genre}
                        onChange={e => setState(s => ({ ...s, genre: e.target.value }))}
                    />
                     <div className="text-right -mt-1 pr-1">
                        <button
                            type="button"
                            onClick={handleRequestExplanation}
                            disabled={!state.genre.trim() || isGeneratingExplanation}
                            className="text-sm text-[#a08cb6] hover:text-[#e02585] transition-colors disabled:text-gray-600 disabled:cursor-not-allowed font-semibold"
                        >
                            AI giải đáp?
                        </button>
                    </div>
                </div>
                <div>
                    <TextareaField
                        label="Mô tả Bối Cảnh"
                        id="description"
                        placeholder="Mô tả chi tiết về bối cảnh, lịch sử, các thế lực chính..."
                        value={state.description}
                        onChange={e => setState(s => ({ ...s, description: e.target.value }))}
                        rows={5}
                        button={
                            <button
                                type="button"
                                onClick={handleGenerateDescription}
                                disabled={(!state.genre.trim() && !state.description.trim()) || isGenerating}
                                className="absolute bottom-3 right-3 p-2 bg-[#e02585] text-white rounded-full hover:bg-fuchsia-500 transition-all duration-300 disabled:bg-gray-600 disabled:cursor-not-allowed transform active:scale-90"
                                title="AI Hỗ trợ tạo mô tả"
                            >
                            <SparklesIcon isLoading={isGenerating} />
                            </button>
                        }
                    />
                    <div className="mt-3 flex flex-wrap gap-3">
                         <Button 
                            type="button" 
                            variant="guide" 
                            onClick={() => setIsCreativeModalOpen(true)}
                            className="!py-2 !px-4 !text-base w-auto inline-flex items-center gap-2"
                        >
                            AI Sáng tạo ✨
                        </Button>
                        <Button
                            type="button"
                            variant="secondary"
                            onClick={handleAnalyzeDescription}
                            disabled={!state.description.trim() || isAnalyzing}
                            className="!py-2 !px-4 !text-base w-auto inline-flex items-center gap-2"
                            title="Để AI phân tích mô tả của bạn và đề xuất thể loại"
                        >
                            {isAnalyzing ? <SparklesIcon isLoading={true} /> : <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>}
                            <span>AI Phân tích</span>
                        </Button>
                    </div>
                </div>
                <ToggleSwitch
                    label="Chế độ 18+ (NSFW)"
                    id="nsfw-toggle"
                    enabled={state.isNsfw}
                    setEnabled={enabled => setState(s => ({ ...s, isNsfw: enabled }))}
                    description="Cốt truyện sẽ chứa các tình huống và mô tả tình dục không che đậy."
                />
            </FormSection>
            <GenreExplanationModal 
                isOpen={isExplanationModalOpen}
                onClose={() => setIsExplanationModalOpen(false)}
                onContinue={handleContinueExplanation}
                title={state.genre}
                content={explanationContent}
                isLoading={isGeneratingExplanation}
            />
            <CreativeWritingModal
                isOpen={isCreativeModalOpen}
                onClose={() => setIsCreativeModalOpen(false)}
                currentDescription={state.description}
                onConfirm={(newDescription) => {
                    setState(s => {
                        const existingDescription = s.description.trim();
                        const updatedDescription = existingDescription
                            ? `${existingDescription}\n\n${newDescription}`
                            : newDescription;
                        return { ...s, description: updatedDescription };
                    });
                    setIsCreativeModalOpen(false);
                }}
                settingsHook={settingsHook}
                isNsfw={state.isNsfw}
            />
            <AnalysisResultModal
                isOpen={isAnalysisModalOpen}
                onClose={() => setIsAnalysisModalOpen(false)}
                onConfirm={handleConfirmAnalysis}
                tags={analysisResult}
                isLoading={isAnalyzing}
                error={analysisError}
            />
        </>
    )
}

export default WorldInfoForm;