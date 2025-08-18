
import React, { useState } from 'react';
import { Sparkles, Copy, RefreshCw, Send, X } from 'lucide-react';

interface AIContentGeneratorProps {
  onClose?: () => void;
  onGenerate?: (content: string) => void;
}

const AIContentGenerator: React.FC<AIContentGeneratorProps> = ({ onClose, onGenerate }) => {
  const [prompt, setPrompt] = useState('');
  const [platform, setPlatform] = useState('linkedin');
  const [tone, setTone] = useState('professional');
  const [contentType, setContentType] = useState('post');
  const [generatedContent, setGeneratedContent] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);

  const platforms = [
    { value: 'linkedin', label: 'LinkedIn' },
    { value: 'twitter', label: 'Twitter/X' },
    { value: 'facebook', label: 'Facebook' },
    { value: 'instagram', label: 'Instagram' },
  ];

  const tones = [
    { value: 'professional', label: 'Professional' },
    { value: 'casual', label: 'Casual' },
    { value: 'friendly', label: 'Friendly' },
    { value: 'humorous', label: 'Humorous' },
    { value: 'authoritative', label: 'Authoritative' },
  ];

  const contentTypes = [
    { value: 'post', label: 'Social Post' },
    { value: 'caption', label: 'Image Caption' },
    { value: 'thread', label: 'Thread/Carousel' },
    { value: 'story', label: 'Story Text' },
  ];

  const handleGenerate = async () => {
    if (!prompt.trim()) return;
    
    setIsGenerating(true);
    
    // Simulate AI generation
    setTimeout(() => {
      const mockContent = generateMockContent(prompt, platform, tone, contentType);
      setGeneratedContent(mockContent);
      setIsGenerating(false);
    }, 2000);
  };

  const generateMockContent = (prompt: string, platform: string, tone: string, type: string) => {
    const baseContent = `Based on your prompt about "${prompt}", here's ${tone} content for ${platform}:

🚀 ${prompt.charAt(0).toUpperCase() + prompt.slice(1)} is transforming how we work!

Key insights:
• Innovation drives progress
• Collaboration fuels creativity  
• Technology empowers teams

What's your experience with this? Share your thoughts below! 👇

#Innovation #Technology #FutureOfWork ${platform === 'linkedin' ? '#LinkedIn' : platform === 'twitter' ? '#Twitter' : '#SocialMedia'}`;

    return baseContent;
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(generatedContent);
  };

  const useContent = () => {
    if (onGenerate) {
      onGenerate(generatedContent);
    }
    if (onClose) {
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 bg-black/20 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl p-6 w-full max-w-4xl shadow-xl border border-neutral-200 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-blue-500 rounded-xl flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <h2 className="text-xl font-semibold text-neutral-900">AI Content Generator</h2>
          </div>
          {onClose && (
            <button
              onClick={onClose}
              className="p-2 hover:bg-neutral-100 rounded-lg transition-colors duration-200"
            >
              <X className="w-5 h-5 text-neutral-500" />
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Input Section */}
          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-neutral-700 mb-2">
                Content Prompt
              </label>
              <textarea
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="Describe what you want to create content about..."
                rows={4}
                className="w-full px-4 py-3 border border-neutral-200 rounded-xl focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 transition-all duration-200 resize-none"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-2">
                  Platform
                </label>
                <select
                  value={platform}
                  onChange={(e) => setPlatform(e.target.value)}
                  className="w-full px-4 py-3 border border-neutral-200 rounded-xl focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 transition-all duration-200"
                >
                  {platforms.map((p) => (
                    <option key={p.value} value={p.value}>{p.label}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-2">
                  Tone
                </label>
                <select
                  value={tone}
                  onChange={(e) => setTone(e.target.value)}
                  className="w-full px-4 py-3 border border-neutral-200 rounded-xl focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 transition-all duration-200"
                >
                  {tones.map((t) => (
                    <option key={t.value} value={t.value}>{t.label}</option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-neutral-700 mb-2">
                Content Type
              </label>
              <select
                value={contentType}
                onChange={(e) => setContentType(e.target.value)}
                className="w-full px-4 py-3 border border-neutral-200 rounded-xl focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 transition-all duration-200"
              >
                {contentTypes.map((type) => (
                  <option key={type.value} value={type.value}>{type.label}</option>
                ))}
              </select>
            </div>

            <button
              onClick={handleGenerate}
              disabled={!prompt.trim() || isGenerating}
              className="w-full bg-gradient-to-r from-purple-500 to-blue-500 text-white px-6 py-3 rounded-xl font-medium hover:from-purple-600 hover:to-blue-600 transition-all duration-200 flex items-center justify-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isGenerating ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>Generating...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  <span>Generate Content</span>
                </>
              )}
            </button>
          </div>

          {/* Output Section */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <label className="block text-sm font-medium text-neutral-700">
                Generated Content
              </label>
              {generatedContent && (
                <div className="flex items-center space-x-2">
                  <button
                    onClick={copyToClipboard}
                    className="p-2 hover:bg-neutral-100 rounded-lg transition-colors duration-200"
                    title="Copy to clipboard"
                  >
                    <Copy className="w-4 h-4 text-neutral-500" />
                  </button>
                  <button
                    onClick={handleGenerate}
                    className="p-2 hover:bg-neutral-100 rounded-lg transition-colors duration-200"
                    title="Regenerate"
                  >
                    <RefreshCw className="w-4 h-4 text-neutral-500" />
                  </button>
                </div>
              )}
            </div>

            <div className="bg-neutral-50 border border-neutral-200 rounded-xl p-4 min-h-[300px]">
              {generatedContent ? (
                <div className="whitespace-pre-wrap text-neutral-700">
                  {generatedContent}
                </div>
              ) : (
                <div className="flex items-center justify-center h-full text-neutral-400">
                  Generated content will appear here...
                </div>
              )}
            </div>

            {generatedContent && (
              <button
                onClick={useContent}
                className="w-full bg-sage text-white px-6 py-3 rounded-xl font-medium hover:bg-sage/90 transition-colors duration-200 flex items-center justify-center space-x-2"
              >
                <Send className="w-4 h-4" />
                <span>Use This Content</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AIContentGenerator;
