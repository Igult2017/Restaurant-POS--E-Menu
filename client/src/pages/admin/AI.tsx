import { useState, useEffect } from 'react';
import { api } from '@/services/api';
import { toast } from 'react-hot-toast';
import { Upload, Image as ImageIcon, Camera, Sparkles, Mail, Settings } from 'lucide-react';

interface AIConfig {
  provider: string;
  apiKey: string;
  model?: string;
}

interface AIMessage {
  role: 'user' | 'assistant';
  content: string;
}

interface Message {
  role: 'user' | 'assistant';
  content: string;
}

interface MessageInput {
  to: string;
  message: string;
}

interface MessageResponse {
  success: boolean;
  message?: string;
  error?: string;
}

interface AIResponse {
  content: string;
  usage?: {
    promptTokens: number;
    completionTokens: number;
    totalTokens: number;
  };
  model: string;
}

interface AIMenuItem {
  id: string;
  name: string;
  description: string;
  price_kes: number;
  category_id: string;
  is_available: boolean;
}

interface AIInventoryItem {
  name: string;
  quantity: number;
  unit: string;
  unit_cost: number;
  category: string;
  expiry_date?: string;
}

interface AIReceiptExtraction {
  merchant_name: string;
  date: string;
  items: Array<{
    name: string;
    quantity: number;
    unit_price: number;
    total: number;
    category?: string;
  }>;
  subtotal: number;
  tax: number;
  total: number;
  payment_method?: string;
}

export default function AI() {
  const [providers, setProviders] = useState<any[]>([]);
  const [configs, setConfigs] = useState<Record<string, any>>({});
  const [activeTab, setActiveTab] = useState<'config' | 'test'>('config');
  const [isLoading, setIsLoading] = useState(false);
  const [chatMessages, setChatMessages] = useState<Message[]>([]);
  const [inputMessage, setInputMessage] = useState('');
  const [uploadedImage, setUploadedImage] = useState<{ file: File; preview: string } | null>(null);
  const [isSending, setIsSending] = useState(false);

  const providerOptions: any[] = [
    {
      id: 'gemini',
      name: 'Google Gemini',
      description: 'Google Gemini 1.5 Flash/Pro - Fast, multimodal AI',
      icon: <Sparkles size={20} className="text-yellow-500" />,
    },
    {
      id: 'claude',
      name: 'Anthropic Claude',
      description: 'Claude 3.5 Sonnet/Haiku - Powerful reasoning',
      icon: <Sparkles size={20} className="text-blue-500" />,
    },
  ];

  useEffect(() => {
    loadProviders();
  }, []);

  const loadProviders = async () => {
    setProviders(providerOptions);
  };

  const handleProviderChange = (provider: string) => {
    setConfigs((prev: any) => ({
      ...prev,
      [provider]: prev[provider] || { provider, apiKey: '', model: '' },
    }));
  };

  const handleApiKeyChange = (provider: string, e: React.ChangeEvent<HTMLInputElement>) => {
    setConfigs((prev: any) => ({
      ...prev,
      [provider]: { ...prev[provider], apiKey: e.target.value },
    }));
  };

  const handleModelChange = (provider: string, e: React.ChangeEvent<HTMLInputElement>) => {
    setConfigs((prev: any) => ({
      ...prev,
      [provider]: { ...prev[provider], model: e.target.value },
    }));
  };

  const handleSave = async () => {
    setIsLoading(true);
    try {
      const formData = new FormData();
      for (const [provider, config] of Object.entries(configs)) {
        if (config.apiKey) {
          formData.append('provider', provider);
          formData.append('apiKey', config.apiKey);
          if (config.model) {
            formData.append('model', config.model);
          }
          const res = await fetch(`${api.getBaseURL()}/ai/settings`, {
            method: 'POST',
            body: formData,
            credentials: 'include',
          });
          if (!res.ok) {
            const err = await res.json().catch(() => ({}));
            throw new Error(err.error || 'Failed to save settings');
          }
        }
      }
      toast.success('AI settings saved successfully');
    } catch (err: any) {
      toast.error(err.response?.data?.error || 'Failed to save settings');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputMessage.trim() && !uploadedImage) return;

    const userMessage: Message = { role: 'user', content: inputMessage || '' };
    setChatMessages([...chatMessages, userMessage]);
    setInputMessage('');

    setIsSending(true);
    try {
      const formData = new FormData();
      if (uploadedImage) {
        formData.append('image', uploadedImage.file);
      }
      formData.append('message', inputMessage);
      formData.append('provider', configs.activeProvider || 'gemini');

      const res = await fetch(`${api.getBaseURL()}/ai/analyze`, {
        method: 'POST',
        body: formData,
        credentials: 'include',
      });
      const data = await res.json();
      if (!res.ok || data.error) {
        toast.error(data.error || 'Failed to send message');
        return;
      }

      setChatMessages([...chatMessages, { role: 'assistant', content: data.response || data.message || 'No response' }]);
    } catch (err: any) {
      toast.error(err.response?.data?.error || 'Failed to send message');
    } finally {
      setIsSending(false);
      setUploadedImage(null);
    }
  };

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      toast.error('Please select an image file');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setUploadedImage({ file, preview: reader.result as string });
    };
    reader.readAsDataURL(file);
  };

  const handleRemoveImage = () => {
    setUploadedImage(null);
    setInputMessage('');
  };

  return (
    <div className="p-8">
      <div className="flex flex-col lg:flex-row justify-between items-center mb-8">
        <div>
          <h1 className="font-display text-3xl font-bold text-stone-900 mb-2">AI Configuration</h1>
          <p className="text-stone-600 text-sm">Configure AI providers and use AI to generate menu items from images</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setActiveTab('config')}
            className={`px-4 py-2 rounded-lg border text-sm font-medium transition-colors ${activeTab === 'config' ? 'bg-dala-600 text-white' : 'bg-stone-100 text-stone-600 hover:bg-stone-200'}`}
          >
            Configuration
          </button>
          <button
            onClick={() => setActiveTab('test')}
            className={`px-4 py-2 rounded-lg border text-sm font-medium transition-colors ${activeTab === 'test' ? 'bg-dala-600 text-white' : 'bg-stone-100 text-stone-600 hover:bg-stone-200'}`}
          >
            AI Tester
          </button>
        </div>
      </div>

      {activeTab === 'config' && (
        <div className="bg-white border border-stone-200 rounded-xl p-6">
          <h2 className="text-lg font-bold text-stone-900 mb-4">AI Provider Configuration</h2>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {providerOptions.map((provider) => {
              const config = configs[provider.id] || { provider: provider.id, apiKey: '', model: '' };
              return (
                <div key={provider.id} className="border border-stone-200 rounded-xl p-6">
                  <div className="flex items-center gap-3 mb-4">
                    {provider.icon}
                    <h3 className="font-bold text-stone-900">{provider.name}</h3>
                  </div>
                  <p className="text-sm text-stone-600 mb-4">{provider.description}</p>
                  <div className="space-y-3">
                    <div>
                      <label className="block text-sm font-medium text-stone-700 mb-1">API Key</label>
                      <input
                        type="password"
                        value={config.apiKey}
                        onChange={(e) => handleApiKeyChange(provider.id, e)}
                        className="w-full px-4 py-2 rounded-lg border border-stone-300 bg-stone-50 focus:ring-2 focus:ring-dala-500 outline-none"
                        placeholder="Enter your API key"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-stone-700 mb-1">Model</label>
                      <input
                        type="text"
                        value={config.model}
                        onChange={(e) => handleModelChange(provider.id, e)}
                        placeholder="e.g., gemini-1.5-flash"
                        className="w-full px-4 py-2 rounded-lg border border-stone-300 bg-stone-50 focus:ring-2 focus:ring-dala-500 outline-none"
                      />
                    </div>
                  </div>
                  <button
                    onClick={() => handleApiKeyChange(provider.id, { target: { value: '' } } as any)}
                    className="text-xs text-dala-600 hover:text-dala-700"
                  >
                    Clear
                  </button>
                </div>
              );
            })}
          </div>
          <div className="mt-8">
            <button
              onClick={handleSave}
              disabled={isLoading}
              className="w-full py-4 rounded-lg bg-stone-900 text-white font-medium transition-all duration-300 hover:bg-dala-600 disabled:opacity-60"
            >
              {isLoading ? 'Saving...' : 'Create Configuration'}
            </button>
          </div>
        </div>
      )}
      {activeTab === 'test' && (
        <div className="bg-white border border-stone-200 rounded-xl p-6">
          <h2 className="text-lg font-bold text-stone-900 mb-4">AI Tester</h2>
          <div className="flex flex-col lg:flex-row gap-6">
            <div className="lg:w-1/2">
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-stone-700 mb-1">Prompt</label>
                  <textarea
                    value={inputMessage}
                    onChange={(e) => setInputMessage(e.target.value)}
                    rows={4}
                    placeholder="Ask me anything about your menu, inventory, or restaurant operations..."
                    className="w-full px-4 py-2 rounded-lg border border-stone-300 bg-stone-50 focus:ring-2 focus:ring-dala-500 outline-none"
                  />
                </div>
                <div className="flex items-center gap-2">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageSelect}
                    className="w-full px-4 py-2 rounded-lg border border-stone-300 bg-stone-50 focus:ring-2 focus:ring-dala-500 outline-none"
                  />
                  {uploadedImage && (
                    <div className="mt-2 flex items-center gap-2">
                      <img src={uploadedImage.preview} className="w-16 h-16 rounded-lg" alt="preview" />
                      <button
                        onClick={handleRemoveImage}
                        className="text-stone-400 hover:text-stone-700"
                      >
                        <span className="text-xs">&times;</span>
                      </button>
                    </div>
                  )}
                </div>
                <button
                  onClick={handleSendMessage}
                  disabled={isSending || (!inputMessage.trim() && !uploadedImage)}
                  className="w-full py-3 rounded-lg bg-stone-900 text-white font-medium transition-all duration-300 hover:bg-dala-700 disabled:opacity-60"
                >
                  {isSending ? 'Sending...' : 'Send Message'}
                </button>
              </div>
            </div>
            <div className="lg:w-1/2 border-t lg:border-t-0 lg:border-l border-stone-200 lg:pt-6 lg:pl-6">
              <h3 className="text-lg font-bold text-stone-900 mb-4">Conversation</h3>
              <div className="h-[400px] overflow-y-auto border border-stone-200 rounded-lg p-4 space-y-4 bg-stone-50">
                {chatMessages.length === 0 ? (
                  <div className="text-center py-8 text-stone-500 text-sm">
                    No messages yet. Start a conversation by typing a message below.
                  </div>
                ) : (
                  chatMessages.map((msg: Message, i: number) => (
                    <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                      <div className={`max-w-[80%] rounded-lg p-3 ${msg.role === 'user' ? 'bg-dala-600 text-white' : 'bg-stone-200 text-stone-900'}`}>
                        {msg.content}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}