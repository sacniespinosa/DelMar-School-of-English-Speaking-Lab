
import React, { useState } from 'react';
import { GoogleGenAI } from '@google/genai';

const ImageDescriber: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [userDescription, setUserDescription] = useState('');
  const [feedback, setFeedback] = useState<string | null>(null);
  const [analyzing, setAnalyzing] = useState(false);

  const generateNewImage = async () => {
    setLoading(true);
    setImageUrl(null);
    setFeedback(null);
    setUserDescription('');
    
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const prompt = `A clear, vivid scene for an English student to describe. Could be a busy cafe, a park in autumn, or a beach scene. High detail, no text in image.`;
      
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash-image',
        contents: { parts: [{ text: prompt }] },
        config: { imageConfig: { aspectRatio: '16:9' } }
      });

      for (const part of response.candidates[0].content.parts) {
        if (part.inlineData) {
          setImageUrl(`data:image/png;base64,${part.inlineData.data}`);
        }
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const analyzeDescription = async () => {
    if (!userDescription.trim()) return;
    setAnalyzing(true);
    
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const prompt = `I am an English student. I described this image as: "${userDescription}". Please analyze my description. Correct any grammar mistakes, suggest 3 more advanced vocabulary words I could have used for this scene, and give me a score out of 10 for my description. Use a friendly, encouraging tone.`;
      
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: { 
          parts: [
            { text: prompt },
            { inlineData: { data: imageUrl!.split(',')[1], mimeType: 'image/png' } }
          ] 
        }
      });

      setFeedback(response.text);
    } catch (err) {
      console.error(err);
    } finally {
      setAnalyzing(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto py-12 px-4">
      <div className="text-center mb-12">
        <h2 className="text-3xl font-serif text-slate-900 mb-4">Visual Describer</h2>
        <p className="text-slate-600">Improve your descriptive language. Look at the image and describe what you see.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
        {/* Image Display */}
        <div className="bg-white p-4 rounded-3xl border border-slate-200 shadow-sm">
          {!imageUrl && !loading ? (
            <div className="aspect-video bg-slate-100 rounded-2xl flex flex-col items-center justify-center text-slate-400 border-2 border-dashed border-slate-200">
              <span className="text-6xl mb-4">🖼️</span>
              <p className="mb-6 font-medium">Ready to start?</p>
              <button 
                onClick={generateNewImage}
                className="px-6 py-2 bg-blue-600 text-white rounded-full font-bold"
              >
                Generate Scene
              </button>
            </div>
          ) : loading ? (
            <div className="aspect-video bg-slate-100 rounded-2xl flex items-center justify-center">
              <div className="animate-pulse flex flex-col items-center">
                <div className="w-12 h-12 bg-slate-200 rounded-full mb-4"></div>
                <p className="text-slate-400 text-sm">Painting a new scene...</p>
              </div>
            </div>
          ) : (
            <>
              <img src={imageUrl!} alt="Practice Scene" className="w-full rounded-2xl shadow-inner mb-4" />
              <button 
                onClick={generateNewImage}
                className="text-sm text-blue-600 font-bold hover:underline"
              >
                Try a different image
              </button>
            </>
          )}
        </div>

        {/* Input & Feedback */}
        <div className="space-y-6">
          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
            <label className="block text-slate-700 font-bold mb-3">Your Description:</label>
            <textarea 
              value={userDescription}
              onChange={(e) => setUserDescription(e.target.value)}
              placeholder="What do you see in the image? Try to describe the colors, actions, and objects..."
              className="w-full h-40 p-4 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none resize-none"
              disabled={!imageUrl || analyzing}
            />
            <button 
              onClick={analyzeDescription}
              disabled={!imageUrl || !userDescription.trim() || analyzing}
              className={`w-full mt-4 py-3 rounded-xl font-bold transition-all shadow-md ${
                !imageUrl || !userDescription.trim() || analyzing
                ? 'bg-slate-200 text-slate-400 cursor-not-allowed'
                : 'bg-emerald-600 text-white hover:bg-emerald-700'
              }`}
            >
              {analyzing ? 'Analyzing...' : 'Submit Description'}
            </button>
          </div>

          {feedback && (
            <div className="bg-blue-50 p-6 rounded-3xl border border-blue-100 shadow-sm animate-fade-in">
              <h4 className="font-bold text-blue-900 mb-4 flex items-center">
                <span className="mr-2">📝</span> Professor's Feedback
              </h4>
              <div className="text-slate-800 text-sm leading-relaxed whitespace-pre-wrap">
                {feedback}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ImageDescriber;
