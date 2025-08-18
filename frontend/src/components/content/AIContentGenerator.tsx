
import React, { useState } from 'react';
import { X, Sparkles, Copy, RefreshCw, Download, Settings, Wand2, Target, Palette } from 'lucide-react';
import { useApi } from '../../hooks/useApi';
import { useToast } from '../../hooks/useToast';
import LoadingSpinner from '../LoadingSpinner';

interface AIContentGeneratorProps {
  onClose: () => void;
  onGenerate: (content: any) => void;
}

const AIContentGenerator: React.FC<AIContentGeneratorProps> = ({ onClose, onGenerate }) => {
  const [prompt, setPrompt] = useState('');
  const [contentType, setContentType] = useState('social-post');
  const [platform, setPlatform] = useState('general');
  const [tone, setTone] = useState('professional');
  const [length, setLength] = useState('medium');
  const [targetAudience, setTargetAudience] = useState('general');
  const [brandVoice, setBrandVoice] = useState({
    personality: '',
    values: '',
    doNots: ''
  });
  const [generatedContent, setGeneratedContent] = useState<any>(null);
  const [variations, setVariations] = useState<any[]>([]);
  const [hashtags, setHashtags] = useState<any[]>([]);
  const [activeTab, setActiveTab] = useState('generate');
  const [showAdvanced, setShowAdvanced] = useState(false);

  const { post, loading } = useApi();
  const { showToast } = useToast();

  const contentTypes = [
    { value: 'social-post', label: 'Social Media Post' },
    { value: 'blog-post', label: 'Blog Post' },
    { value: 'email', label: 'Email Content' },
    { value: 'ad-copy', label: 'Ad Copy' },
    { value: 'video-script', label: 'Video Script' }
  ];

  const platforms = [
    { value: 'general', label: 'General' },
    { value: 'twitter', label: 'Twitter/X' },
    { value: 'linkedin', label: 'LinkedIn' },
    { value: 'instagram', label: 'Instagram' },
    { value: 'facebook', label: 'Facebook' },
    { value: 'tiktok', label: 'TikTok' }
  ];

  const tones = [
    { value: 'professional', label: 'Professional' },
    { value: 'casual', label: 'Casual' },
    { value: 'humorous', label: 'Humorous' },
    { value: 'authoritative', label: 'Authoritative' },
    { value: 'empathetic', label: 'Empathetic' },
    { value: 'enthusiastic', label: 'Enthusiastic' }
  ];

  const handleGenerate = async () => {
    if (!prompt.trim()) {
      showToast('Please enter a prompt', 'error');
      return;
    }

    try {
      const options = {
        contentType,
        platform,
        tone,
        length,
        targetAudience,
        brandVoice: showAdvanced ? brandVoice : {}
      };

      const response = await post('/ai/generate', { prompt, options });
      setGeneratedContent(response);
      setActiveTab('content');
      onGenerate(response);
      showToast('Content generated successfully!', 'success');
    } catch (error) {
      showToast('Failed to generate content', 'error');
    }
  };

  const handleGenerateVariations = async () => {
    if (!generatedContent) return;

    try {
      const options = { platform, tone, count: 3 };
      const response = await post('/ai/variations', { 
        content: generatedContent.content, 
        options 
      });
      setVariations(response);
      setActiveTab('variations');
      showToast('Variations generated successfully!', 'success');
    } catch (error) {
      showToast('Failed to generate variations', 'error');
    }
  };

  const handleGenerateHashtags = async () => {
    if (!generatedContent) return;

    try {
      const options = { platform, industry: 'general', count: 10 };
      const response = await post('/ai/hashtags', { 
        content: generatedContent.content, 
        options 
      });
      setHashtags(response);
      setActiveTab('hashtags');
      showToast('Hashtags generated successfully!', 'success');
    } catch (error) {
      showToast('Failed to generate hashtags', 'error');
    }
  };

  const handleOptimizeForPlatform = async (targetPlatform: string) => {
    if (!generatedContent) return;

    try {
      const response = await post('/ai/optimize', { 
        content: generatedContent.content, 
        platform: targetPlatform 
      });
      setGeneratedContent(response);
      showToast(`Content optimized for ${targetPlatform}!`, 'success');
    } catch (error) {
      showToast('Failed to optimize content', 'error');
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    showToast('Copied to clipboard!', 'success');
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden">
        <div className="flex items-center justify-between p-6 border-b border-neutral-200">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-gradient-to-r from-purple-500 to-blue-500 rounded-xl flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <h2 className="text-xl font-semibold text-neutral-900">AI Content Generator</h2>
          </div>
          <button
            onClick={onClose}
            className="text-neutral-400 hover:text-neutral-600 transition-colors duration-200"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="flex h-[calc(90vh-100px)]">
          {/* Input Panel */}
          <div className="w-1/2 p-6 border-r border-neutral-200 overflow-y-auto">
            <div className="space-y-6">
              {/* Prompt */}
              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-2">
                  Content Prompt
                </label>
                <textarea
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  placeholder="Describe what you want to create..."
                  className="w-full h-24 px-3 py-2 border border-neutral-200 rounded-xl resize-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 transition-all duration-200"
                />
              </div>

              {/* Content Type */}
              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-2">
                  Content Type
                </label>
                <select
                  value={contentType}
                  onChange={(e) => setContentType(e.target.value)}
                  className="w-full px-3 py-2 border border-neutral-200 rounded-xl focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 transition-all duration-200"
                >
                  {contentTypes.map(type => (
                    <option key={type.value} value={type.value}>{type.label}</option>
                  ))}
                </select>
              </div>

              {/* Platform & Tone */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-2">
                    Platform
                  </label>
                  <select
                    value={platform}
                    onChange={(e) => setPlatform(e.target.value)}
                    className="w-full px-3 py-2 border border-neutral-200 rounded-xl focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 transition-all duration-200"
                  >
                    {platforms.map(p => (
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
                    className="w-full px-3 py-2 border border-neutral-200 rounded-xl focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 transition-all duration-200"
                  >
                    {tones.map(t => (
                      <option key={t.value} value={t.value}>{t.label}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Length & Audience */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-2">
                    Length
                  </label>
                  <select
                    value={length}
                    onChange={(e) => setLength(e.target.value)}
                    className="w-full px-3 py-2 border border-neutral-200 rounded-xl focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 transition-all duration-200"
                  >
                    <option value="short">Short</option>
                    <option value="medium">Medium</option>
                    <option value="long">Long</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-2">
                    Target Audience
                  </label>
                  <input
                    type="text"
                    value={targetAudience}
                    onChange={(e) => setTargetAudience(e.target.value)}
                    placeholder="e.g., professionals, millennials"
                    className="w-full px-3 py-2 border border-neutral-200 rounded-xl focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 transition-all duration-200"
                  />
                </div>
              </div>

              {/* Advanced Settings */}
              <div>
                <button
                  onClick={() => setShowAdvanced(!showAdvanced)}
                  className="flex items-center space-x-2 text-sm text-purple-600 hover:text-purple-700 transition-colors duration-200"
                >
                  <Settings className="w-4 h-4" />
                  <span>Advanced Brand Voice Settings</span>
                </button>

                {showAdvanced && (
                  <div className="mt-4 space-y-4 p-4 bg-neutral-50 rounded-xl">
                    <div>
                      <label className="block text-sm font-medium text-neutral-700 mb-2">
                        Brand Personality
                      </label>
                      <input
                        type="text"
                        value={brandVoice.personality}
                        onChange={(e) => setBrandVoice(prev => ({ ...prev, personality: e.target.value }))}
                        placeholder="e.g., friendly, innovative, trustworthy"
                        className="w-full px-3 py-2 border border-neutral-200 rounded-lg focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 transition-all duration-200"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-neutral-700 mb-2">
                        Brand Values
                      </label>
                      <input
                        type="text"
                        value={brandVoice.values}
                        onChange={(e) => setBrandVoice(prev => ({ ...prev, values: e.target.value }))}
                        placeholder="e.g., sustainability, innovation, customer-first"
                        className="w-full px-3 py-2 border border-neutral-200 rounded-lg focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 transition-all duration-200"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-neutral-700 mb-2">
                        Avoid/Don'ts
                      </label>
                      <input
                        type="text"
                        value={brandVoice.doNots}
                        onChange={(e) => setBrandVoice(prev => ({ ...prev, doNots: e.target.value }))}
                        placeholder="e.g., jargon, aggressive language, controversial topics"
                        className="w-full px-3 py-2 border border-neutral-200 rounded-lg focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 transition-all duration-200"
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* Generate Button */}
              <button
                onClick={handleGenerate}
                disabled={loading || !prompt.trim()}
                className="w-full bg-gradient-to-r from-purple-500 to-blue-500 text-white py-3 rounded-xl font-medium hover:from-purple-600 hover:to-blue-600 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 flex items-center justify-center space-x-2"
              >
                {loading ? (
                  <LoadingSpinner size="sm" />
                ) : (
                  <>
                    <Wand2 className="w-5 h-5" />
                    <span>Generate Content</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Output Panel */}
          <div className="w-1/2 flex flex-col">
            {/* Tabs */}
            <div className="flex border-b border-neutral-200">
              <button
                onClick={() => setActiveTab('generate')}
                className={`px-4 py-3 text-sm font-medium border-b-2 transition-colors duration-200 ${
                  activeTab === 'generate'
                    ? 'border-purple-500 text-purple-600'
                    : 'border-transparent text-neutral-500 hover:text-neutral-700'
                }`}
              >
                Generate
              </button>
              <button
                onClick={() => setActiveTab('content')}
                className={`px-4 py-3 text-sm font-medium border-b-2 transition-colors duration-200 ${
                  activeTab === 'content'
                    ? 'border-purple-500 text-purple-600'
                    : 'border-transparent text-neutral-500 hover:text-neutral-700'
                }`}
              >
                Content
              </button>
              <button
                onClick={() => setActiveTab('variations')}
                className={`px-4 py-3 text-sm font-medium border-b-2 transition-colors duration-200 ${
                  activeTab === 'variations'
                    ? 'border-purple-500 text-purple-600'
                    : 'border-transparent text-neutral-500 hover:text-neutral-700'
                }`}
              >
                Variations
              </button>
              <button
                onClick={() => setActiveTab('hashtags')}
                className={`px-4 py-3 text-sm font-medium border-b-2 transition-colors duration-200 ${
                  activeTab === 'hashtags'
                    ? 'border-purple-500 text-purple-600'
                    : 'border-transparent text-neutral-500 hover:text-neutral-700'
                }`}
              >
                Hashtags
              </button>
            </div>

            {/* Tab Content */}
            <div className="flex-1 p-6 overflow-y-auto">
              {activeTab === 'generate' && (
                <div className="text-center text-neutral-400 py-12">
                  <Sparkles className="w-12 h-12 mx-auto mb-4 opacity-50" />
                  <p>Generate content to see results here</p>
                </div>
              )}

              {activeTab === 'content' && generatedContent && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="font-medium text-neutral-900">Generated Content</h3>
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => copyToClipboard(generatedContent.content)}
                        className="text-neutral-500 hover:text-neutral-700 transition-colors duration-200"
                      >
                        <Copy className="w-4 h-4" />
                      </button>
                      <button
                        onClick={handleGenerate}
                        className="text-neutral-500 hover:text-neutral-700 transition-colors duration-200"
                      >
                        <RefreshCw className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  <div className="bg-neutral-50 rounded-xl p-4">
                    <pre className="whitespace-pre-wrap text-sm text-neutral-700 font-medium">
                      {generatedContent.content}
                    </pre>
                  </div>

                  {/* Content Stats */}
                  <div className="grid grid-cols-3 gap-4 text-center">
                    <div className="bg-white rounded-lg p-3 border border-neutral-200">
                      <div className="text-lg font-semibold text-neutral-900">
                        {generatedContent.wordCount}
                      </div>
                      <div className="text-xs text-neutral-500">Words</div>
                    </div>
                    <div className="bg-white rounded-lg p-3 border border-neutral-200">
                      <div className="text-lg font-semibold text-neutral-900">
                        {generatedContent.characterCount}
                      </div>
                      <div className="text-xs text-neutral-500">Characters</div>
                    </div>
                    <div className="bg-white rounded-lg p-3 border border-neutral-200">
                      <div className="text-lg font-semibold text-neutral-900">
                        {generatedContent.estimatedReadTime}m
                      </div>
                      <div className="text-xs text-neutral-500">Read Time</div>
                    </div>
                  </div>

                  {/* Platform Optimization */}
                  <div>
                    <h4 className="font-medium text-neutral-900 mb-2">Optimize for Platform</h4>
                    <div className="flex flex-wrap gap-2">
                      {platforms.filter(p => p.value !== 'general').map(p => (
                        <button
                          key={p.value}
                          onClick={() => handleOptimizeForPlatform(p.value)}
                          className="px-3 py-1 text-xs bg-neutral-100 text-neutral-700 rounded-lg hover:bg-neutral-200 transition-colors duration-200"
                        >
                          {p.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex space-x-2">
                    <button
                      onClick={handleGenerateVariations}
                      className="flex-1 bg-sage text-white py-2 rounded-xl font-medium hover:bg-sage/90 transition-colors duration-200 flex items-center justify-center space-x-2"
                    >
                      <RefreshCw className="w-4 h-4" />
                      <span>Generate Variations</span>
                    </button>
                    <button
                      onClick={handleGenerateHashtags}
                      className="flex-1 bg-warm-blue text-white py-2 rounded-xl font-medium hover:bg-warm-blue/90 transition-colors duration-200 flex items-center justify-center space-x-2"
                    >
                      <Target className="w-4 h-4" />
                      <span>Generate Hashtags</span>
                    </button>
                  </div>
                </div>
              )}

              {activeTab === 'variations' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="font-medium text-neutral-900">Content Variations</h3>
                    <button
                      onClick={handleGenerateVariations}
                      className="text-purple-600 hover:text-purple-700 transition-colors duration-200"
                    >
                      <RefreshCw className="w-4 h-4" />
                    </button>
                  </div>

                  {variations.length > 0 ? (
                    <div className="space-y-3">
                      {variations.map((variation) => (
                        <div key={variation.id} className="bg-neutral-50 rounded-xl p-4">
                          <div className="flex items-center justify-between mb-2">
                            <span className="text-xs font-medium text-neutral-500">
                              Variation {variation.id}
                            </span>
                            <button
                              onClick={() => copyToClipboard(variation.content)}
                              className="text-neutral-500 hover:text-neutral-700 transition-colors duration-200"
                            >
                              <Copy className="w-4 h-4" />
                            </button>
                          </div>
                          <p className="text-sm text-neutral-700">{variation.content}</p>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center text-neutral-400 py-8">
                      <p>Generate content first, then create variations</p>
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'hashtags' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="font-medium text-neutral-900">Suggested Hashtags</h3>
                    <button
                      onClick={handleGenerateHashtags}
                      className="text-purple-600 hover:text-purple-700 transition-colors duration-200"
                    >
                      <RefreshCw className="w-4 h-4" />
                    </button>
                  </div>

                  {hashtags.length > 0 ? (
                    <div className="space-y-3">
                      <div className="flex flex-wrap gap-2">
                        {hashtags.map((hashtag) => (
                          <div
                            key={hashtag.id}
                            className={`px-3 py-1 rounded-lg text-sm cursor-pointer transition-colors duration-200 ${
                              hashtag.trending
                                ? 'bg-sage/10 text-sage border border-sage/20'
                                : 'bg-neutral-100 text-neutral-700 hover:bg-neutral-200'
                            }`}
                            onClick={() => copyToClipboard(hashtag.tag)}
                          >
                            {hashtag.tag}
                            {hashtag.trending && (
                              <span className="ml-1 text-xs">🔥</span>
                            )}
                          </div>
                        ))}
                      </div>

                      <button
                        onClick={() => copyToClipboard(hashtags.map(h => h.tag).join(' '))}
                        className="w-full bg-neutral-100 text-neutral-700 py-2 rounded-xl font-medium hover:bg-neutral-200 transition-colors duration-200"
                      >
                        Copy All Hashtags
                      </button>
                    </div>
                  ) : (
                    <div className="text-center text-neutral-400 py-8">
                      <p>Generate content first, then create hashtags</p>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AIContentGenerator;
