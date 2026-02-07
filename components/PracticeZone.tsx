
import React, { useState } from 'react';
import { GoogleGenAI, Type } from '@google/genai';

interface Exercise {
  id: string;
  question: string;
  options: string[];
  correctAnswer: string;
  explanation: string;
}

const PracticeZone: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [showResult, setShowResult] = useState(false);
  const [score, setScore] = useState(0);

  const generateExercises = async (topic: string) => {
    setLoading(true);
    setExercises([]);
    setSelectedAnswer(null);
    setShowResult(false);
    setCurrentIdx(0);
    setScore(0);

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: `Generate 5 multiple-choice English grammar/vocabulary exercises about "${topic}". For each question, provide 4 options, the correct answer, and a brief explanation. Return as JSON.`,
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                id: { type: Type.STRING },
                question: { type: Type.STRING },
                options: { type: Type.ARRAY, items: { type: Type.STRING } },
                correctAnswer: { type: Type.STRING },
                explanation: { type: Type.STRING }
              },
              required: ['id', 'question', 'options', 'correctAnswer', 'explanation']
            }
          }
        }
      });

      const data = JSON.parse(response.text);
      setExercises(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleAnswer = (option: string) => {
    if (showResult) return;
    setSelectedAnswer(option);
    setShowResult(true);
    if (option === exercises[currentIdx].correctAnswer) {
      setScore(prev => prev + 1);
    }
  };

  const nextQuestion = () => {
    setSelectedAnswer(null);
    setShowResult(false);
    setCurrentIdx(prev => prev + 1);
  };

  return (
    <div className="max-w-4xl mx-auto py-12 px-4">
      <div className="text-center mb-12">
        <h2 className="text-3xl font-serif text-slate-900 mb-4">The Practice Zone</h2>
        <p className="text-slate-600">Choose a topic and sharpen your skills with interactive quizzes.</p>
      </div>

      {exercises.length === 0 && !loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {['Tenses', 'Prepositions', 'Phrasal Verbs', 'Business English', 'Travel Vocabulary', 'Collocations'].map(topic => (
            <button
              key={topic}
              onClick={() => generateExercises(topic)}
              className="p-6 bg-white border border-slate-200 rounded-2xl hover:border-blue-500 hover:shadow-md transition-all text-left group"
            >
              <h4 className="font-bold text-slate-800 group-hover:text-blue-600 mb-1">{topic}</h4>
              <p className="text-xs text-slate-500">Practice 5 questions about {topic.toLowerCase()}.</p>
            </button>
          ))}
        </div>
      ) : loading ? (
        <div className="text-center py-20 bg-white rounded-3xl border border-slate-200 shadow-sm">
          <div className="animate-spin w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full mx-auto mb-4"></div>
          <p className="text-slate-600">Generating your personalized exercises...</p>
        </div>
      ) : (
        <div className="bg-white rounded-3xl border border-slate-200 shadow-xl overflow-hidden animate-fade-in">
          <div className="bg-slate-50 border-b border-slate-200 px-8 py-4 flex justify-between items-center">
            <span className="text-sm font-bold text-blue-600 uppercase tracking-wider">Question {currentIdx + 1} of {exercises.length}</span>
            <span className="text-sm font-medium text-slate-500">Score: {score}/{exercises.length}</span>
          </div>

          <div className="p-8">
            {currentIdx < exercises.length ? (
              <>
                <h3 className="text-xl font-medium text-slate-900 mb-8">{exercises[currentIdx].question}</h3>
                <div className="grid grid-cols-1 gap-4 mb-8">
                  {exercises[currentIdx].options.map((opt, i) => (
                    <button
                      key={i}
                      disabled={showResult}
                      onClick={() => handleAnswer(opt)}
                      className={`p-4 rounded-xl border-2 text-left transition-all ${
                        showResult
                          ? opt === exercises[currentIdx].correctAnswer
                            ? 'bg-emerald-50 border-emerald-500 text-emerald-800'
                            : opt === selectedAnswer
                            ? 'bg-red-50 border-red-500 text-red-800'
                            : 'border-slate-100 text-slate-400'
                          : 'border-slate-200 hover:border-blue-400 hover:bg-blue-50 text-slate-700'
                      }`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>

                {showResult && (
                  <div className="bg-slate-50 rounded-xl p-6 mb-8 border border-slate-200 animate-slide-up">
                    <p className="font-bold mb-2">
                      {selectedAnswer === exercises[currentIdx].correctAnswer 
                        ? '✅ Correct!' 
                        : `❌ Oops! The correct answer was "${exercises[currentIdx].correctAnswer}"`}
                    </p>
                    <p className="text-slate-600 text-sm">{exercises[currentIdx].explanation}</p>
                  </div>
                )}

                {showResult && (
                  <button
                    onClick={currentIdx === exercises.length - 1 ? () => setExercises([]) : nextQuestion}
                    className="w-full py-4 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700 transition-all shadow-md"
                  >
                    {currentIdx === exercises.length - 1 ? 'Finish & Back to Topics' : 'Next Question'}
                  </button>
                )}
              </>
            ) : (
              <div className="text-center py-8">
                <div className="text-5xl mb-6">🎉</div>
                <h3 className="text-2xl font-serif mb-2">Great job!</h3>
                <p className="text-slate-600 mb-8">You scored {score} out of {exercises.length}. Keep it up!</p>
                <button
                  onClick={() => setExercises([])}
                  className="px-8 py-3 bg-blue-600 text-white rounded-full font-bold"
                >
                  Choose New Topic
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default PracticeZone;
