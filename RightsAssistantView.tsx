import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ExternalLink,
  Loader2,
  Mic,
  MicOff,
  Phone,
  Send,
  ShieldCheck,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  OFFICIAL_LABOUR_RESOURCES,
  RIGHTS_TOPICS,
  WORKER_HELPLINES,
} from '../data/rightsContent';
import { useVoiceEngine } from '../hooks/useVoiceEngine';
import { UIStrings } from '../i18n/translations';
import { LanguageCode } from '../types';
import { getFriendlyApiErrorMessage, parseJsonApiResponse } from '../utils/api';

interface RightsAssistantViewProps {
  t: UIStrings;
  language: LanguageCode;
  isOnline?: boolean;
}

export const RightsAssistantView: React.FC<RightsAssistantViewProps> = ({
  t,
  language,
  isOnline = true,
}) => {
  const voice = useVoiceEngine(language);
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState<string | null>(null);
  const [isAsking, setIsAsking] = useState(false);
  const [askError, setAskError] = useState<string | null>(null);
  const [speakingTopicId, setSpeakingTopicId] = useState<string | null>(null);
  const [selectedTopicId, setSelectedTopicId] = useState<string>('all');

  const visibleTopics = useMemo(
    () =>
      selectedTopicId === 'all'
        ? RIGHTS_TOPICS
        : RIGHTS_TOPICS.filter((topic) => topic.id === selectedTopicId),
    [selectedTopicId]
  );

  const submitQuestion = async (qText: string) => {
    const clean = qText.trim();
    if (!clean) return;
    if (!isOnline) {
      setAskError(t.errors.networkError);
      return;
    }
    setIsAsking(true);
    setAskError(null);
    setAnswer(null);
    try {
      const res = await fetch('/api/rights/ask', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({ question: clean, language }),
      });
      const data = await parseJsonApiResponse<{ answer: string }>(res, t.errors.networkError);
      setAnswer(data.answer);
    } catch (err) {
      setAskError(getFriendlyApiErrorMessage(err, t.errors.networkError));
    } finally {
      setIsAsking(false);
    }
  };

  const handleVoiceQuestion = () => {
    if (voice.isListening) {
      voice.stopLiveSpeech();
      return;
    }
    voice.startLiveSpeech((captured) => {
      setQuestion(captured);
      void submitQuestion(captured);
    });
  };

  const handleToggleTopicAudio = (topicId: string, fullText: string) => {
    if (voice.isSpeaking && speakingTopicId === topicId) {
      voice.stopSpeaking();
      setSpeakingTopicId(null);
      return;
    }
    setSpeakingTopicId(topicId);
    void voice.speak(fullText, language);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#172B4D]">
          {t.rights.title}
        </h1>
        <p className="mt-1 text-base text-[#5A677D]">{t.rights.subtitle}</p>
      </div>

      {/* Clear Distinction: General Information vs Verified Legal Advice */}
      <div className="p-4 rounded-xl bg-[#FFF8EB] border border-[#E9A23B]/45 flex items-start gap-3">
        <AlertTriangle className="w-5 h-5 text-[#B87314] shrink-0 mt-0.5" />
        <div className="text-sm text-[#172B4D]">
          <p className="font-semibold">{t.rights.disclaimerTitle}</p>
          <p className="mt-0.5 text-[#5A677D]">{t.rights.disclaimerBody}</p>
        </div>
      </div>

      {/* Interactive Voice / Text Rights Q&A */}
      <section className="bg-white rounded-2xl border border-[#E3E1D8] p-6 space-y-4 shadow-xs">
        <h2 className="font-display text-lg font-bold text-[#172B4D]">
          {t.rights.askTitle}
        </h2>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            void submitQuestion(question);
          }}
          className="flex flex-col sm:flex-row gap-3"
        >
          <input
            type="text"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder={t.rights.askPlaceholder}
            className="flex-1 min-h-[48px] rounded-xl border border-[#D4D2C7] bg-white px-4 py-2.5 text-sm text-[#172B4D] placeholder:text-[#848E9F] focus:border-[#167D78] focus:outline-none focus:ring-2 focus:ring-[#167D78]/20"
          />

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleVoiceQuestion}
              className={`min-h-[48px] px-4 py-2.5 rounded-xl font-semibold text-sm inline-flex items-center gap-2 border transition-colors ${
                voice.isListening
                  ? 'bg-red-600 border-red-600 text-white'
                  : 'bg-[#F3F5F8] hover:bg-[#EAEEF4] border-[#E3E1D8] text-[#172B4D]'
              }`}
            >
              {voice.isListening ? (
                <>
                  <MicOff className="w-4 h-4" />
                  <span>{t.diary.stopMicBtn}</span>
                </>
              ) : (
                <>
                  <Mic className="w-4 h-4 text-[#167D78]" />
                  <span>{t.rights.askVoiceBtn}</span>
                </>
              )}
            </button>

            <button
              type="submit"
              disabled={isAsking || !question.trim()}
              className="min-h-[48px] px-5 py-2.5 rounded-xl bg-[#172B4D] hover:bg-[#0F1E38] disabled:opacity-50 text-white font-semibold text-sm inline-flex items-center gap-2 transition-colors"
            >
              {isAsking ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Send className="w-4 h-4" />
              )}
              <span>{t.rights.askSubmitBtn}</span>
            </button>
          </div>
        </form>

        {voice.voiceError && (
          <p className="text-sm text-[#945A0A] bg-[#FFF8EB] border border-[#E9A23B]/50 rounded-xl p-3">
            {voice.voiceError}
          </p>
        )}

        {isAsking && (
          <p className="text-sm text-[#172B4D] flex items-center gap-2">
            <Loader2 className="w-4 h-4 animate-spin text-[#167D78]" />
            <span>{t.rights.askingStatus}</span>
          </p>
        )}

        {askError && (
          <p role="alert" className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-xl p-3">
            {askError}
          </p>
        )}

        {answer && (
          <div className="p-5 rounded-xl bg-[#F5F2E9] border border-[#E3E1D8] space-y-3">
            <div className="flex items-center justify-between gap-3">
              <span className="text-xs font-semibold text-[#167D78] uppercase tracking-wide">
                {t.rights.answerLabel}
              </span>
              <button
                type="button"
                onClick={() => handleToggleTopicAudio('ai-answer', answer)}
                className="inline-flex items-center gap-1.5 min-h-[36px] px-3 py-1 rounded-lg bg-white border border-[#E3E1D8] text-xs font-semibold text-[#172B4D] hover:bg-[#F3F5F8]"
              >
                {voice.isSpeaking && speakingTopicId === 'ai-answer' ? (
                  <>
                    <VolumeX className="w-3.5 h-3.5" />
                    <span>{t.rights.stopListenBtn}</span>
                  </>
                ) : (
                  <>
                    <Volume2 className="w-3.5 h-3.5 text-[#167D78]" />
                    <span>{t.rights.listenBtn}</span>
                  </>
                )}
              </button>
            </div>
            <div className="text-sm text-[#172B4D] whitespace-pre-line leading-relaxed">
              {answer}
            </div>
          </div>
        )}
      </section>

      {/* Topic Filter Tabs */}
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setSelectedTopicId('all')}
          className={`min-h-[38px] px-3.5 py-1.5 rounded-xl text-xs font-semibold border transition-colors ${
            selectedTopicId === 'all'
              ? 'bg-[#172B4D] border-[#172B4D] text-white'
              : 'bg-white border-[#E3E1D8] text-[#172B4D] hover:bg-[#F3F5F8]'
          }`}
        >
          {t.history.filterAll} ({RIGHTS_TOPICS.length})
        </button>
        {RIGHTS_TOPICS.map((topic) => (
          <button
            key={topic.id}
            type="button"
            onClick={() => setSelectedTopicId(topic.id)}
            className={`min-h-[38px] px-3.5 py-1.5 rounded-xl text-xs font-semibold border transition-colors ${
              selectedTopicId === topic.id
                ? 'bg-[#172B4D] border-[#172B4D] text-white'
                : 'bg-white border-[#E3E1D8] text-[#172B4D] hover:bg-[#F3F5F8]'
            }`}
          >
            {topic.title[language]}
          </button>
        ))}
      </div>

      {/* Core Rights Topics */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {visibleTopics.map((topic) => {
          const title = topic.title[language];
          const summary = topic.summary[language];
          const points = topic.keyPoints[language];
          const speakText = `${title}. ${summary} ${points.join('. ')}`;
          const isTopicPlaying = voice.isSpeaking && speakingTopicId === topic.id;

          return (
            <article
              key={topic.id}
              className="bg-white rounded-2xl border border-[#E3E1D8] p-6 flex flex-col justify-between gap-4 shadow-xs"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold text-[#167D78]">
                      {topic.lawReference}
                    </p>
                    <h3 className="font-display text-lg font-bold text-[#172B4D] mt-1">
                      {title}
                    </h3>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleToggleTopicAudio(topic.id, speakText)}
                    className="min-h-[40px] px-3 py-1.5 rounded-lg bg-[#167D78]/10 hover:bg-[#167D78]/15 text-[#167D78] text-xs font-semibold inline-flex items-center gap-1.5 shrink-0 transition-colors"
                  >
                    {isTopicPlaying ? (
                      <>
                        <VolumeX className="w-3.5 h-3.5" />
                        <span>{t.rights.stopListenBtn}</span>
                      </>
                    ) : (
                      <>
                        <Volume2 className="w-3.5 h-3.5" />
                        <span>{t.rights.listenBtn}</span>
                      </>
                    )}
                  </button>
                </div>

                <p className="text-sm text-[#172B4D] leading-relaxed">{summary}</p>

                <ul className="space-y-2 pt-1 text-sm text-[#5A677D] list-disc pl-5">
                  {points.map((pt, idx) => (
                    <li key={idx} className="leading-relaxed">
                      {pt}
                    </li>
                  ))}
                </ul>
              </div>
            </article>
          );
        })}
      </section>

      {/* Official Verified Labour Department & Grievance Resources */}
      <section className="bg-white rounded-2xl border border-[#E3E1D8] p-6 space-y-5 shadow-xs">
        <div className="flex items-start gap-3 pb-4 border-b border-[#F3F5F8]">
          <span className="w-10 h-10 rounded-xl bg-[#167D78]/10 text-[#167D78] flex items-center justify-center shrink-0">
            <ShieldCheck className="w-5 h-5" />
          </span>
          <div>
            <h2 className="font-display text-lg font-bold text-[#172B4D]">
              {t.resources.sectionTitle}
            </h2>
            <p className="text-sm text-[#5A677D] mt-0.5">{t.resources.sectionSubtitle}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {OFFICIAL_LABOUR_RESOURCES.map((res) => (
            <article
              key={res.id}
              className="p-5 rounded-xl bg-[#F3F5F8] border border-[#E3E1D8] flex flex-col justify-between gap-4"
            >
              <div className="space-y-2.5">
                <p className="text-xs font-semibold text-[#167D78]">{res.authority}</p>
                <h3 className="font-display text-base font-bold text-[#172B4D]">
                  {res.title[language]}
                </h3>
                <p className="text-sm text-[#5A677D] leading-relaxed">
                  {res.description[language]}
                </p>
                <div className="pt-1">
                  <p className="text-xs font-semibold text-[#172B4D] mb-1.5">
                    {t.resources.stepsLabel}:
                  </p>
                  <ol className="list-decimal pl-5 space-y-1 text-xs text-[#5A677D]">
                    {res.steps[language].map((step, idx) => (
                      <li key={idx} className="leading-relaxed">
                        {step}
                      </li>
                    ))}
                  </ol>
                </div>
              </div>

              <div>
                <a
                  href={res.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 min-h-[42px] px-4 py-2 rounded-xl bg-white hover:bg-[#172B4D] border border-[#E3E1D8] hover:border-[#172B4D] text-[#172B4D] hover:text-white text-xs font-semibold transition-colors"
                >
                  <span>{t.resources.visitPortalBtn}</span>
                  <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                </a>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Verified Helplines */}
      <section className="bg-white rounded-2xl border border-[#E3E1D8] p-6 shadow-xs">
        <h2 className="font-display text-lg font-bold text-[#172B4D] pb-4 border-b border-[#F3F5F8]">
          {t.rights.helplinesTitle}
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-4">
          {WORKER_HELPLINES.map((help) => (
            <div
              key={help.number}
              className="p-4 rounded-xl bg-[#F3F5F8] border border-[#E3E1D8] flex items-center justify-between gap-3"
            >
              <div>
                <p className="font-semibold text-sm text-[#172B4D]">{help.name}</p>
                <p className="text-xs text-[#5A677D] mt-0.5">{help.note}</p>
              </div>
              <a
                href={`tel:${help.number}`}
                className="min-h-[40px] px-3 py-1.5 rounded-lg bg-[#167D78] hover:bg-[#126863] text-white font-mono-tabular text-sm font-bold inline-flex items-center gap-1.5 shrink-0 transition-colors"
              >
                <Phone className="w-3.5 h-3.5" />
                <span>{help.number}</span>
              </a>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
