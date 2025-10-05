import { motion, AnimatePresence } from 'motion/react';
import { useState, useEffect, useRef } from 'react';
import { Brain, Zap, AlertTriangle, CheckCircle, Send, Sparkles } from 'lucide-react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { ScrollArea } from './ui/scroll-area';

// OpenAI Integration
const OPENAI_API_KEY = import.meta.env.VITE_GPT_API_KEY

async function callOpenAI(messages: any[]) {
  try {
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${OPENAI_API_KEY}`,
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        messages: messages,
        max_tokens: 300,
        temperature: 0.7,
        presence_penalty: 0.1,
        frequency_penalty: 0.1,
      }),
    });

    if (!response.ok) {
      throw new Error(`OpenAI API error: ${response.status}`);
    }

    const data = await response.json();
    return data.choices[0].message.content;
  } catch (error) {
    console.error('OpenAI API error:', error);
    throw error;
  }
}

interface AIAssistantProps {
  currentAnalysis: {
    type: 'confirmed' | 'candidate' | 'false-positive' | 'unknown';
    confidence: number;
    planetType?: string;
    explanation: string;
  };
}

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  lines?: string[];
  visibleLines?: number;
  isTyping?: boolean;
}

const quickQuestions = [
  "What makes this detection so reliable?",
  "Could this planet support life?",
  "How does our detection method work?",
  "What are the next research steps?",
  "Compare this to Earth-like planets",
];

export function AIAssistant({ currentAnalysis }: AIAssistantProps) {
  const [isThinking, setIsThinking] = useState(false);
  const [displayText, setDisplayText] = useState('');
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isResponding, setIsResponding] = useState(false);
  const scrollAreaRef = useRef<HTMLDivElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const typingTimerRef = useRef<NodeJS.Timeout | null>(null);

  // Helper function to split text into lines/sentences
  const splitIntoLines = (text: string): string[] => {
    // Split by sentences (periods, exclamation marks, question marks) but keep punctuation
    const sentences = text.match(/[^.!?]+[.!?]+/g) || [text];
    return sentences.map(s => s.trim()).filter(s => s.length > 0);
  };

  useEffect(() => {
    setIsThinking(true);
    setDisplayText('');
    
    const timer = setTimeout(async () => {
      setIsThinking(false);
      
      // Try to generate a more dynamic explanation using AI
      let explanationText = currentAnalysis.explanation;
      
      try {
        const enhancedExplanation = await generateAIResponse(
          `Provide a brief scientific summary of this ${currentAnalysis.type} exoplanet with ${Math.round(currentAnalysis.confidence * 100)}% confidence. Include key detection details and what makes this ${currentAnalysis.planetType} interesting.`
        );
        explanationText = enhancedExplanation;
      } catch (error) {
        console.log('Using fallback explanation');
        // Use the original explanation if AI fails
      }
      
      // Simulate typing effect
      let i = 0;
      const typeTimer = setInterval(() => {
        if (i < explanationText.length) {
          setDisplayText(explanationText.slice(0, i + 1));
          i++;
        } else {
          clearInterval(typeTimer);
        }
      }, 30);
      
      return () => clearInterval(typeTimer);
    }, 1500);

    return () => clearTimeout(timer);
  }, [currentAnalysis]);

  useEffect(() => {
    // Auto-scroll to bottom when new messages arrive
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Cleanup timer on unmount
  useEffect(() => {
    return () => {
      if (typingTimerRef.current) {
        clearTimeout(typingTimerRef.current);
      }
    };
  }, []);

  const getStatusIcon = () => {
    switch (currentAnalysis.type) {
      case 'confirmed':
        return <CheckCircle className="w-5 h-5 text-crimson-orbit" />;
      case 'candidate':
        return <Zap className="w-5 h-5 text-dusty-rose" />;
      case 'false-positive':
        return <AlertTriangle className="w-5 h-5 text-mars-burgundy" />;
      case 'unknown':
        return <Brain className="w-5 h-5 text-space-blue" />;
    }
  };

  const getStatusColor = () => {
    switch (currentAnalysis.type) {
      case 'confirmed':
        return 'border-crimson-orbit/50 shadow-crimson-orbit/20';
      case 'candidate':
        return 'border-dusty-rose/50 shadow-dusty-rose/20';
      case 'false-positive':
        return 'border-mars-burgundy/50 shadow-mars-burgundy/20';
      case 'unknown':
        return 'border-space-blue/50 shadow-space-blue/20';
    }
  };

  const generateAIResponse = async (question: string): Promise<string> => {
    try {
      // Build context about the current analysis
      const systemContext = `You are ASTRA AI, an advanced exoplanet analysis assistant from NASA's 3050 research terminal. You are helping scientists analyze exoplanet data with cutting-edge AI technology.

Current Analysis Context:
- Classification: ${currentAnalysis.type} (${Math.round(currentAnalysis.confidence * 100)}% confidence)
- Planet Type: ${currentAnalysis.planetType || 'Unknown'}
- Explanation: ${currentAnalysis.explanation}

Your personality:
- Scientific yet accessible
- Futuristic but grounded in real astrophysics
- Helpful and encouraging
- Use technical terms but explain them
- Reference real exoplanet detection methods and concepts
- Maintain the year 3050 setting with advanced technology
- Be concise but informative (2-3 sentences max)

Guidelines:
- Always relate responses to the current analysis data
- Use actual scientific principles from exoplanet research
- Reference methods like transit photometry, radial velocity, direct imaging
- Mention real concepts like habitable zones, atmospheric spectroscopy, etc.
- Keep responses under 250 words
- Maintain the futuristic NASA 3050 setting`;

      const messages = [
        {
          role: 'system',
          content: systemContext
        },
        {
          role: 'user',
          content: question
        }
      ];

      const response = await callOpenAI(messages);
      return response;
    } catch (error) {
      console.error('AI response generation failed:', error);
      // Fallback to simple response if OpenAI fails
      return `I'm experiencing connectivity issues with the neural analysis network. Based on the current ${currentAnalysis.type} classification with ${Math.round(currentAnalysis.confidence * 100)}% confidence, this ${currentAnalysis.planetType || 'object'} shows interesting characteristics. Please try your question again, or ask about specific aspects of the analysis.`;
    }
  };

  const handleSendMessage = async (content: string) => {
    if (!content.trim() || isResponding) return;

    // Add user message
    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: content.trim(),
      timestamp: new Date(),
    };
    setMessages(prev => [...prev, userMessage]);
    setInputValue('');
    setIsResponding(true);

    try {
      // Generate AI response using OpenAI
      const response = await generateAIResponse(content);
      
      // Split response into lines for typing effect
      const lines = splitIntoLines(response);
      
      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: response,
        timestamp: new Date(),
        lines: lines,
        visibleLines: 0,
        isTyping: true,
      };
      setMessages(prev => [...prev, assistantMessage]);
      
      // Start line-by-line typing animation
      animateMessageLines(assistantMessage.id, lines.length);
      
    } catch (error) {
      console.error('Failed to generate AI response:', error);
      
      // Fallback message on error
      const errorText = 'Neural analysis network temporarily unavailable. Systems are automatically recalibrating. Please try again shortly.';
      const lines = splitIntoLines(errorText);
      
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: errorText,
        timestamp: new Date(),
        lines: lines,
        visibleLines: 0,
        isTyping: true,
      };
      setMessages(prev => [...prev, errorMessage]);
      
      // Start line-by-line typing animation
      animateMessageLines(errorMessage.id, lines.length);
    } finally {
      setIsResponding(false);
    }
  };

  // Animate message lines appearing one by one
  const animateMessageLines = (messageId: string, totalLines: number) => {
    let currentLine = 0;
    
    const showNextLine = () => {
      if (currentLine < totalLines) {
        currentLine++;
        setMessages(prev => 
          prev.map(msg => 
            msg.id === messageId 
              ? { ...msg, visibleLines: currentLine }
              : msg
          )
        );
        
        if (currentLine < totalLines) {
          typingTimerRef.current = setTimeout(showNextLine, 1200); // 1.2s delay between lines
        } else {
          // All lines shown, mark as no longer typing
          setMessages(prev => 
            prev.map(msg => 
              msg.id === messageId 
                ? { ...msg, isTyping: false }
                : msg
            )
          );
        }
      }
    };
    
    // Start showing lines after a brief delay
    typingTimerRef.current = setTimeout(showNextLine, 600);
  };

  const handleQuickQuestion = async (question: string) => {
    await handleSendMessage(question);
  };

  const handleKeyPress = async (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      await handleSendMessage(inputValue);
    }
  };

  return (
    <motion.div
      className={`glass-panel flex flex-col hologram-effect float-animation ${getStatusColor()}`}
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5 }}
      style={{
        boxShadow: '0 0 30px rgba(0, 255, 255, 0.2), inset 0 0 30px rgba(0, 255, 255, 0.1)',
        height: '600px',
      }}
    >
      {/* Fixed Header Section */}
      <div className="p-6 pb-4 flex-shrink-0">
        {/* AI Hologram Header */}
        <div className="flex items-center gap-3 mb-4">
          <motion.div
            className="relative"
            animate={{ rotate: isThinking || isResponding ? 360 : 0 }}
            transition={{ duration: 2, repeat: (isThinking || isResponding) ? Infinity : 0, ease: "linear" }}
          >
            <div className="w-10 h-10 rounded-full bg-gradient-to-r from-crimson-orbit to-mars-burgundy flex items-center justify-center">
              <Brain className="w-5 h-5 text-stellar-gray" />
            </div>
            <div className="absolute inset-0 rounded-full border-2 border-crimson-orbit/40 animate-ping" />
          </motion.div>
          <div>
            <h3 className="text-lg font-medium text-crimson-orbit">Lumen</h3>
          </div>
        </div>

        {/* Status Indicator */}
        <div className="flex items-center gap-2 mb-4 p-3 rounded-lg bg-space-blue/30">
          {getStatusIcon()}
          <span className="text-sm font-medium uppercase tracking-wide text-stellar-gray">
            {currentAnalysis.type.replace('-', ' ')}
          </span>
          <div className="ml-auto">
            <span className="text-sm text-dusty-rose">
              {Math.round(currentAnalysis.confidence * 100)}% confidence
            </span>
          </div>
        </div>

        {/* Planet Type Badge */}
        {currentAnalysis.planetType && (
          <div className="mb-4">
            <span className="inline-block px-3 py-1 rounded-full bg-gradient-to-r from-mars-burgundy/30 to-crimson-orbit/20 border border-crimson-orbit/40 text-dusty-rose text-sm font-medium">
              {currentAnalysis.planetType}
            </span>
          </div>
        )}
      </div>

      {/* Scrollable Content Area */}
      <div className="flex-1 overflow-hidden flex flex-col px-6">

        {/* Scrollable Analysis Content */}
        <ScrollArea className="flex-1 pr-4 max-h-full overflow-y-auto">
          <div className="space-y-4">
            {/* AI Explanation */}
            <div className="relative">
              <div className="absolute -left-2 top-0 w-1 h-full bg-gradient-to-b from-crimson-orbit to-transparent rounded-full" />
              <div className="pl-4">
                {isThinking ? (
                  <div className="flex items-center gap-2 text-crimson-orbit">
                    <motion.div
                      className="flex gap-1"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                    >
                      {[0, 1, 2].map((i) => (
                        <motion.div
                          key={i}
                          className="w-2 h-2 bg-crimson-orbit rounded-full"
                          animate={{ opacity: [0.3, 1, 0.3] }}
                          transition={{ duration: 1, repeat: Infinity, delay: i * 0.2 }}
                        />
                      ))}
                    </motion.div>
                    <span className="text-sm">Analyzing stellar data...</span>
                  </div>
                ) : (
                  <motion.p 
                    className="text-sm text-stellar-gray leading-relaxed"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.1 }}
                  >
                    {displayText}
                  </motion.p>
                )}
              </div>
            </div>

            {/* Confidence Bars */}
            {!isThinking && (
              <motion.div 
                className="space-y-2"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.8 }}
              >
                <div className="flex justify-between text-xs text-dusty-rose">
                  <span>Transit Depth</span>
                  <span>Signal Strength</span>
                  <span>Periodicity</span>
                </div>
                <div className="flex gap-2">
                  {[0.8, 0.9, 0.75].map((value, i) => (
                    <div key={i} className="flex-1">
                      <div className="h-2 bg-space-blue/40 rounded-full overflow-hidden">
                        <motion.div
                          className="h-full bg-gradient-to-r from-crimson-orbit to-mars-burgundy"
                          initial={{ width: 0 }}
                          animate={{ width: `${value * 100}%` }}
                          transition={{ delay: 1 + i * 0.1, duration: 0.8 }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}

            {/* Divider */}
            <div className="h-px bg-gradient-to-r from-transparent via-dusty-rose/40 to-transparent" />

            {/* Quick Questions */}
            {messages.length === 0 && !isThinking && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 1.2 }}
              >
                <div className="flex items-center gap-2 mb-2">
                  <Sparkles className="w-4 h-4 text-crimson-orbit" />
                  <span className="text-xs text-crimson-orbit font-medium">ASK ME ANYTHING</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {quickQuestions.map((question, index) => (
                    <Button
                      key={index}
                      variant="outline"
                      size="sm"
                      onClick={() => handleQuickQuestion(question)}
                      className="text-xs border-dusty-rose/40 text-dusty-rose hover:bg-crimson-orbit/10 hover:border-crimson-orbit/50 hover:text-crimson-orbit"
                    >
                      {question}
                    </Button>
                  ))}
                </div>
              </motion.div>
            )}

            {/* Chat Messages */}
            {messages.length > 0 && (
              <div className="space-y-3">
                <AnimatePresence>
                  {messages.map((message) => (
                    <motion.div
                      key={message.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
                    >
                      <div
                        className={`max-w-[85%] p-3 rounded-lg ${
                          message.role === 'user'
                            ? 'bg-gradient-to-r from-crimson-orbit/20 to-mars-burgundy/15 border border-crimson-orbit/40'
                            : 'bg-space-blue/30 border border-dusty-rose/20'
                        }`}
                      >
                        {message.role === 'user' ? (
                          // User messages display normally
                          <p className="text-sm text-stellar-gray">{message.content}</p>
                        ) : (
                          // AI messages display line by line
                          <div className="space-y-2">
                            {message.lines && message.lines.map((line, index) => (
                              <AnimatePresence key={index}>
                                {(message.visibleLines || 0) > index && (
                                  <motion.p
                                    initial={{ opacity: 0, x: -10 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    transition={{ duration: 0.5, ease: "easeOut" }}
                                    className="text-sm text-stellar-gray"
                                  >
                                    {line}
                                  </motion.p>
                                )}
                              </AnimatePresence>
                            ))}
                            {/* Show typing indicator for next line */}
                            {message.isTyping && message.visibleLines !== undefined && 
                             message.lines && message.visibleLines < message.lines.length && (
                              <motion.div
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                className="flex gap-1 mt-2"
                              >
                                {[0, 1, 2].map((i) => (
                                  <motion.div
                                    key={i}
                                    className="w-1.5 h-1.5 bg-crimson-orbit rounded-full"
                                    animate={{ opacity: [0.3, 1, 0.3] }}
                                    transition={{ duration: 0.8, repeat: Infinity, delay: i * 0.15 }}
                                  />
                                ))}
                                <span className="text-xs text-crimson-orbit ml-2 opacity-70">
                                  composing response...
                                </span>
                              </motion.div>
                            )}
                          </div>
                        )}
                        <span className="text-xs text-dusty-rose/70 mt-2 block">
                          {message.timestamp.toLocaleTimeString()}
                        </span>
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>
                
                {/* AI Typing Indicator (while waiting for response) */}
                {isResponding && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="flex justify-start"
                  >
                    <div className="bg-space-blue/30 border border-dusty-rose/20 p-3 rounded-lg">
                      <div className="flex gap-1 items-center">
                        {[0, 1, 2].map((i) => (
                          <motion.div
                            key={i}
                            className="w-2 h-2 bg-crimson-orbit rounded-full"
                            animate={{ opacity: [0.3, 1, 0.3] }}
                            transition={{ duration: 1, repeat: Infinity, delay: i * 0.2 }}
                          />
                        ))}
                        <span className="text-xs text-crimson-orbit ml-2 opacity-70">
                          analyzing query...
                        </span>
                      </div>
                    </div>
                  </motion.div>
                )}
                <div ref={messagesEndRef} />
              </div>
            )}
          </div>
        </ScrollArea>
      </div>

      {/* Fixed Chat Input */}
      <div className="p-6 pt-4 flex-shrink-0">
        <div className="flex gap-2">
          <Input
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Ask about the analysis..."
            disabled={isResponding || isThinking}
            className="flex-1 bg-space-blue/40 border-dusty-rose/30 text-stellar-gray placeholder:text-dusty-rose/60 focus:border-crimson-orbit focus:ring-crimson-orbit/20"
          />
          <Button
            onClick={() => handleSendMessage(inputValue)}
            disabled={!inputValue.trim() || isResponding || isThinking}
            className="bg-gradient-to-r from-crimson-orbit to-mars-burgundy hover:from-crimson-orbit/80 hover:to-mars-burgundy/80"
          >
            <Send className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </motion.div>
  );
}