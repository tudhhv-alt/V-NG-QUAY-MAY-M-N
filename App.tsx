
import React, { useState, useMemo, useCallback, useEffect } from 'react';
import { Student, Question, Score, OperationMode } from './types';
import { initialStudents, initialQuestions, wheelColors } from './constants';
import { SpinningWheel } from './components/SpinningWheel';
import { QuestionIcon, UserIcon, TrophyIcon, CogIcon, SoundOnIcon, EffectOnIcon, SaveIcon, UploadIcon, TrashIcon, PlusIcon } from './components/icons';

const Fireworks: React.FC = () => {
    const sparkCount = 80;
    const sparks = useMemo(() => {
        return Array.from({ length: sparkCount }).map((_, i) => {
            const angle = (i / sparkCount) * (360 * (Math.PI / 180)); // angle in radians
            const radius = 120 + Math.random() * 100;
            const x = Math.cos(angle) * radius;
            const y = Math.sin(angle) * radius;
            const color = `hsl(${Math.random() * 360}, 100%, 70%)`;
            const delay = Math.random() * 0.3;
            const duration = 0.6 + Math.random() * 0.6;

            return (
                <div
                    key={i}
                    className="spark"
                    style={{
                        backgroundColor: color,
                        animationDelay: `${delay}s`,
                        animationDuration: `${duration}s`,
                        '--x': `${x}px`,
                        '--y': `${y}px`,
                    } as React.CSSProperties}
                />
            );
        });
    }, []);

    return <div className="fireworks">{sparks}</div>;
};

const App: React.FC = () => {
  const [isFullscreen, setIsFullscreen] = useState(!!document.fullscreenElement);
  const [students, setStudents] = useState<Student[]>(initialStudents);
  const [questions, setQuestions] = useState<Question[]>(initialQuestions);
  const [scores, setScores] = useState<Score[]>(
    initialStudents.map(s => ({ studentId: s.id, name: s.name, score: 0 }))
  );
  const [studentInput, setStudentInput] = useState<string>(initialStudents.map(s => s.name).join('\n'));
  
  const [mode, setMode] = useState<OperationMode>(OperationMode.CALL_STUDENT);
  const [spinDuration, setSpinDuration] = useState<number>(5);
  const [removeAfterCall, setRemoveAfterCall] = useState<boolean>(false);
  const [removeUsedQuestion, setRemoveUsedQuestion] = useState<boolean>(false);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [effectsEnabled, setEffectsEnabled] = useState<boolean>(true);

  const [rotation, setRotation] = useState<number>(0);
  const [isSpinning, setIsSpinning] = useState<boolean>(false);
  const [winnerText, setWinnerText] = useState<string | null>(null);
  const [interactionData, setInteractionData] = useState<{ student: Student; question: Question } | null>(null);
  const [isAddQuestionModalOpen, setIsAddQuestionModalOpen] = useState(false);
  
  const spinningSound = useMemo(() => new Audio('https://actions.google.com/sounds/v1/household/clock_ticking.ogg'), []);
  const winnerSound = useMemo(() => new Audio('https://actions.google.com/sounds/v1/cartoon/magic_chime.ogg'), []);

  useEffect(() => {
    spinningSound.loop = true;
    return () => {
        spinningSound.pause();
        winnerSound.pause();
    };
  }, [spinningSound, winnerSound]);

  const handleEnterFullscreen = useCallback(() => {
    const element = document.documentElement;
    if (element.requestFullscreen) {
      element.requestFullscreen().catch(err => {
        console.warn(`Error attempting to enable full-screen mode: ${err.message} (${err.name})`);
        setIsFullscreen(true); // Proceed into the app anyway if fullscreen fails
      });
    } else if ((element as any).webkitRequestFullscreen) { // Safari
      (element as any).webkitRequestFullscreen();
    } else {
        setIsFullscreen(true); // For browsers that don't support it
    }
  }, []);

  useEffect(() => {
    const onFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };
    document.addEventListener('fullscreenchange', onFullscreenChange);
    document.addEventListener('webkitfullscreenchange', onFullscreenChange); // Safari
    return () => {
      document.removeEventListener('fullscreenchange', onFullscreenChange);
      document.removeEventListener('webkitfullscreenchange', onFullscreenChange);
    };
  }, []);

  const wheelItems = useMemo(() => {
    switch (mode) {
      case OperationMode.CALL_STUDENT:
        return students.map(s => ({ id: s.id.toString(), label: s.name }));
      case OperationMode.ANSWER_QUESTION:
        return questions.map(q => ({ id: q.id.toString(), label: q.text }));
      default:
        return [];
    }
  }, [mode, students, questions]);

  const handleUpdateStudents = () => {
    const names = studentInput.split('\n').map(name => name.trim()).filter(name => name.length > 0);
    if (names.length === 0) {
        setStudents([]);
        setScores([]);
        return;
    }
    const newStudents = names.map((name, index) => ({ id: Date.now() + index, name }));
    setStudents(newStudents);
    setScores(newStudents.map(s => ({ studentId: s.id, name: s.name, score: 0 })));
  };

  const handleAddQuestion = (question: Omit<Question, 'id'>) => {
    setQuestions(prev => [...prev, { ...question, id: prev.length > 0 ? Math.max(...prev.map(q => q.id)) + 1 : 1 }]);
    setIsAddQuestionModalOpen(false);
  };

  const handleDeleteQuestion = (idToDelete: number) => {
    setQuestions(prev => prev.filter(q => q.id !== idToDelete));
  };

  const handleClearAllQuestions = () => {
    setQuestions([]);
  };


  const handleSpinEnd = useCallback((winner: { id: string, label: string }) => {
    if (mode === OperationMode.ANSWER_QUESTION) {
        if (students.length === 0) {
            alert("Không có học sinh nào để trả lời câu hỏi!");
            setIsSpinning(false);
            return;
        }
        const questionId = parseInt(winner.id);
        const question = questions.find(q => q.id === questionId);
        const student = students[Math.floor(Math.random() * students.length)];
        
        if (student && question) {
            setInteractionData({ student, question });
        }
    } else { // OperationMode.CALL_STUDENT
        setWinnerText(winner.label);

        // After 3 seconds, hide winner modal and show a random question
        setTimeout(() => {
            setWinnerText(null);

            if (questions.length === 0) {
                alert("Không có câu hỏi nào trong ngân hàng!");
                return;
            }

            const student = students.find(s => s.id === parseInt(winner.id));
            const question = questions[Math.floor(Math.random() * questions.length)];

            if (student && question) {
                setInteractionData({ student, question });
            }
        }, 3000);

        if (removeAfterCall) {
            const studentIdToRemove = parseInt(winner.id);
            setTimeout(() => {
                setStudents(prev => prev.filter(s => s.id !== studentIdToRemove));
                setScores(prev => prev.filter(s => s.studentId !== studentIdToRemove));
            }, 1000);
        }
    }
    
    setTimeout(() => {
        setIsSpinning(false);
    }, 500); // A small delay to allow the winner sound to play
  }, [mode, removeAfterCall, questions, students]);

  const spinWheel = () => {
    if (isSpinning || wheelItems.length === 0) return;
    setIsSpinning(true);
    setWinnerText(null);
    setInteractionData(null);

    if (soundEnabled) {
      spinningSound.play().catch(e => console.error("Error playing spinning sound:", e));
    }

    const winningIndex = Math.floor(Math.random() * wheelItems.length);
    const segmentAngle = 360 / wheelItems.length;
    
    // Add a random offset within the segment to make it less predictable
    const randomOffset = (Math.random() - 0.5) * segmentAngle * 0.8;

    // The middle angle of the winning segment
    const winnerMiddleAngle = (winningIndex * segmentAngle) + (segmentAngle / 2) + randomOffset;

    // The final angle position (mod 360) should align the winner with the top pointer.
    const targetAngle = 360 - winnerMiddleAngle;

    const baseRotations = 5 + Math.floor(spinDuration / 2);
    
    // Normalize current rotation to get the starting position
    const currentPosition = rotation % 360;

    // Calculate the amount to rotate. Add base rotations and the adjustment to land on the target.
    const rotationAmount = (baseRotations * 360) + (targetAngle - currentPosition + 360) % 360;

    const finalAngle = rotation + rotationAmount;
    
    setRotation(finalAngle);
    
    setTimeout(() => {
      if (soundEnabled) {
        spinningSound.pause();
        spinningSound.currentTime = 0;
        winnerSound.play().catch(e => console.error("Error playing winner sound:", e));
      }
      handleSpinEnd(wheelItems[winningIndex]);
    }, spinDuration * 1000);
  };
  
  const handleClearScores = () => {
    setScores(prevScores => prevScores.map(s => ({ ...s, score: 0 })));
  };

  const handleAnswerResult = (isCorrect: boolean) => {
      if (!interactionData) return;
      const { student } = interactionData;
      const points = isCorrect ? 5 : -2;

      setScores(prevScores => 
          prevScores.map(s => 
              s.studentId === student.id ? { ...s, score: Math.max(0, s.score + points) } : s
          )
      );
  };

  const handleCloseInteractionModal = () => {
    if (interactionData && removeUsedQuestion) {
        setQuestions(prev => prev.filter(q => q.id !== interactionData.question.id));
    }
    setInteractionData(null);
  };

  const sortedScores = [...scores].sort((a, b) => b.score - a.score);
  const playersWithScores = sortedScores.filter(player => player.score > 0);

  const getRankIcon = (index: number) => {
    if (index === 0) return <TrophyIcon className="w-5 h-5 text-yellow-400" />;
    if (index === 1) return <TrophyIcon className="w-5 h-5 text-gray-400" />;
    if (index === 2) return <TrophyIcon className="w-5 h-5 text-yellow-700" />;
    return <span className="font-mono">{index + 1}</span>;
  };

  if (!isFullscreen) {
    return (
      <div
        style={{
            backgroundImage: `url('https://img4.thuthuatphanmem.vn/uploads/2020/06/05/anh-nen-cong-nghe-cho-pc_103227164.jpg')`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
        }}
        className="min-h-screen flex flex-col items-center justify-center text-gray-800 p-4 text-center"
      >
        <div className="bg-white/60 backdrop-blur-sm rounded-lg p-8 shadow-2xl">
          <h1 className="text-5xl font-black mb-2 tracking-wider">VÒNG QUAY HỌC TẬP</h1>
          <p className="text-xl mb-8 font-medium">GV: HÀ DUY TƯ</p>
          <button
            onClick={handleEnterFullscreen}
            className="px-12 py-4 bg-gradient-to-r from-red-500 to-green-500 text-white font-black text-2xl rounded-full shadow-lg transform hover:scale-105 transition-transform animate-pulse"
          >
            BẮT ĐẦU
          </button>
          <p className="text-sm mt-6 text-gray-600">Nhấn để vào chế độ toàn màn hình và bắt đầu trò chơi.</p>
        </div>
      </div>
    );
  }

  return (
    <div 
        style={{
            backgroundImage: `url('https://img4.thuthuatphanmem.vn/uploads/2020/06/05/anh-nen-cong-nghe-cho-pc_103227164.jpg')`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
        }}
        className="min-h-screen text-gray-800 p-4 overflow-hidden"
    >
      <header className="bg-white/20 backdrop-blur-sm rounded-lg p-2 mb-4">
        <div className="flex justify-between items-center text-white font-bold">
          <h1 className="text-2xl uppercase tracking-wider">Vòng Quay Học Tập</h1>
          <div className="text-sm text-right">
            <p>Lớp: 3, 4, 5 | Môn học: TIN HỌC | GV: HÀ DUY TƯ</p>
            <p>Copyright @2025</p>
          </div>
        </div>
      </header>

      <main className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Left Sidebar */}
        <div className="lg:col-span-3 bg-white/80 backdrop-blur-sm rounded-xl shadow-lg p-4 flex flex-col gap-4 h-fit">
          <Card title="Chế độ hoạt động">
            <Button active={mode === OperationMode.CALL_STUDENT} onClick={() => setMode(OperationMode.CALL_STUDENT)} color="red" icon={<UserIcon />}>GỌI TÊN HỌC SINH</Button>
          </Card>
          
          <Card title="Danh sách học sinh" icon={<UserIcon className="w-5 h-5"/>}>
            <textarea
              className="w-full h-24 p-2 border rounded-md text-sm bg-gray-50 focus:ring-blue-500 focus:border-blue-500"
              placeholder="Nhập tên học sinh, mỗi tên một dòng..."
              value={studentInput}
              onChange={(e) => setStudentInput(e.target.value)}
            />
            <div className="flex justify-between items-center mt-2">
              <span className="text-xs text-gray-600">Có: {students.length} học sinh</span>
              <button 
                onClick={handleUpdateStudents}
                className="text-xs bg-green-500 text-white px-3 py-1 rounded-md hover:bg-green-600 transition-colors">
                Cập nhật
              </button>
            </div>
          </Card>

          {!isSpinning && !interactionData && (
            <Card title="Ngân hàng câu hỏi" icon={<QuestionIcon className="w-5 h-5"/>}>
              <div className="bg-gray-100 rounded-md p-2 h-24 overflow-y-auto text-sm border space-y-2">
                  {questions.length > 0 ? questions.map(q => (
                    <div key={q.id} className="group relative pr-6">
                      <p className="font-semibold truncate">{q.id}. {q.text}</p>
                      <div className="flex flex-wrap gap-x-2 pl-2 text-xs text-gray-600">
                         {q.options.map((opt, idx) => <span key={idx} className={`${idx === q.correctAnswerIndex ? 'text-green-700 font-bold' : ''}`}>{String.fromCharCode(65+idx)}. {opt}</span>)}
                      </div>
                      <button 
                        onClick={() => handleDeleteQuestion(q.id)}
                        className="absolute right-0 top-1/2 -translate-y-1/2 p-1 text-gray-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
                        aria-label={`Xóa câu hỏi ${q.id}`}
                      >
                        <TrashIcon className="w-4 h-4"/>
                      </button>
                    </div>
                  )) : (
                    <p className="text-center text-gray-500 h-full flex items-center justify-center">Chưa có câu hỏi nào.</p>
                  )}
              </div>
              <div className="flex justify-between items-center mt-2">
                  <span className="text-xs text-gray-600">Đã có {questions.length} câu hỏi</span>
                  <div className="flex gap-2">
                      <button onClick={() => setIsAddQuestionModalOpen(true)} className="text-xs bg-blue-500 text-white px-3 py-1 rounded-md hover:bg-blue-600 transition-colors">Thêm câu hỏi</button>
                      <button onClick={handleClearAllQuestions} className="text-xs bg-red-500 text-white px-3 py-1 rounded-md hover:bg-red-600 transition-colors">Xóa tất cả</button>
                  </div>
              </div>
            </Card>
          )}

          <Card title="Tùy chọn nâng cao" icon={<CogIcon className="w-5 h-5"/>}>
            <div className="space-y-3 text-sm">
                <Checkbox label="Xóa học sinh sau khi gọi" checked={removeAfterCall} onChange={e => setRemoveAfterCall(e.target.checked)} />
                <Checkbox label="Xóa câu hỏi đã dùng" checked={removeUsedQuestion} onChange={e => setRemoveUsedQuestion(e.target.checked)} />
                <div>
                    <label className="block mb-1 text-gray-700">Thời gian quay: {spinDuration}s</label>
                    <input type="range" min="2" max="15" value={spinDuration} onChange={e => setSpinDuration(parseInt(e.target.value))} className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-blue-500" />
                </div>
            </div>
          </Card>
        </div>

        {/* Center Content */}
        <div className="lg:col-span-6 flex flex-col items-center justify-center relative">
          <div className="absolute -top-2 z-20">
            <div className="w-0 h-0 border-l-[15px] border-l-transparent border-r-[15px] border-r-transparent border-t-[25px] border-t-red-500 drop-shadow-md"></div>
          </div>

          <SpinningWheel
            items={wheelItems}
            colors={wheelColors}
            rotation={rotation}
            isSpinning={isSpinning}
            spinDuration={spinDuration}
          />
            
          <button 
            onClick={spinWheel} 
            disabled={isSpinning}
            className="mt-8 px-12 py-4 bg-gradient-to-r from-red-500 to-green-500 text-white font-black text-2xl rounded-full shadow-lg transform hover:scale-105 transition-transform disabled:opacity-50 disabled:cursor-not-allowed">
            QUAY NGAY!
          </button>
          
          {winnerText && (
            <div className="absolute inset-0 bg-black/50 flex items-center justify-center z-30 backdrop-blur-sm">
                <div className="relative bg-white p-8 rounded-xl shadow-2xl text-center max-w-md overflow-hidden">
                    {effectsEnabled && <Fireworks />}
                    <p className="text-xl font-medium mb-2 relative z-10">Chúc mừng!</p>
                    <div className="text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-purple-600 to-pink-600 relative z-10 animate-pulse">{winnerText}</div>
                </div>
            </div>
          )}
        </div>

        {/* Right Sidebar */}
        <div className="lg:col-span-3 bg-white/80 backdrop-blur-sm rounded-xl shadow-lg p-4 flex flex-col gap-4 h-fit">
            <Card title="Bảng Điểm" icon={<TrophyIcon className="w-5 h-5 text-yellow-500" />}>
                <div className="bg-yellow-100/50 border border-yellow-300 rounded-lg p-2 mb-2">
                    <h3 className="font-bold text-center text-yellow-700">🏆 BẢNG XẾP HẠNG 🏆</h3>
                </div>
                <div className="space-y-2 h-40 overflow-y-auto pr-2">
                  {playersWithScores.length > 0 ? (
                    playersWithScores.map((player, index) => (
                      <div key={player.studentId} className="flex items-center justify-between bg-white p-2 rounded-md shadow-sm">
                        <div className="flex items-center gap-2">
                          <span className="w-6 text-center">{getRankIcon(index)}</span>
                          <span className="font-medium">{player.name}</span>
                        </div>
                        <span className="bg-red-500 text-white text-xs font-bold px-2 py-1 rounded-full">{player.score} điểm</span>
                      </div>
                    ))
                  ) : (
                    <p className="text-center text-gray-500 h-full flex items-center justify-center">Chưa có học sinh nào có điểm.</p>
                  )}
                </div>
                <button onClick={handleClearScores} className="w-full mt-2 text-sm bg-red-500 text-white px-3 py-2 rounded-md hover:bg-red-600 transition-colors">Xóa điểm số</button>
            </Card>

            <Card title="Âm thanh & Hiệu ứng" icon={<SoundOnIcon className="w-5 h-5"/>}>
              <div className="space-y-3 text-sm flex flex-col">
                  <Checkbox label="Bật âm thanh" checked={soundEnabled} onChange={e => setSoundEnabled(e.target.checked)} />
                  <Checkbox label="Bật hiệu ứng" checked={effectsEnabled} onChange={e => setEffectsEnabled(e.target.checked)} />
              </div>
            </Card>

            <Card title="Lưu trữ dữ liệu" icon={<SaveIcon className="w-5 h-5"/>}>
                <div className="grid grid-cols-2 gap-2">
                    <button className="text-sm bg-green-500 text-white px-3 py-2 rounded-md hover:bg-green-600 transition-colors">Lưu dữ liệu</button>
                    <button className="text-sm bg-blue-500 text-white px-3 py-2 rounded-md hover:bg-blue-600 transition-colors">Tải dữ liệu</button>
                </div>
                <button className="w-full mt-2 text-sm bg-red-500 text-white px-3 py-2 rounded-md hover:bg-red-600 transition-colors">Xóa lịch sử trả lời</button>
            </Card>
        </div>
      </main>

      <AddQuestionModal 
        isOpen={isAddQuestionModalOpen}
        onClose={() => setIsAddQuestionModalOpen(false)}
        onSave={handleAddQuestion}
      />
      
      <QuestionInteractionModal
        isOpen={!!interactionData}
        student={interactionData?.student}
        question={interactionData?.question}
        onAnswer={handleAnswerResult}
        onClose={handleCloseInteractionModal}
      />
    </div>
  );
};

// --- Sub-components ---
interface CardProps {
    title: string;
    icon?: React.ReactNode;
    children: React.ReactNode;
}
const Card: React.FC<CardProps> = ({ title, icon, children }) => (
    <div className="bg-white/60 p-3 rounded-lg shadow-sm">
        <h2 className="font-bold text-md mb-2 flex items-center gap-2">
            {icon}
            {title}
        </h2>
        <div className="space-y-2">{children}</div>
    </div>
);

interface ButtonProps {
    active: boolean;
    onClick: () => void;
    children: React.ReactNode;
    color: 'red' | 'blue';
    icon: React.ReactNode;
}
const Button: React.FC<ButtonProps> = ({ active, onClick, children, color, icon }) => {
    const baseClasses = "w-full flex items-center justify-center gap-2 text-white font-bold py-2 rounded-md transition-all shadow-md";
    const colorClasses = color === 'red' ? "bg-red-500 hover:bg-red-600" : "bg-blue-500 hover:bg-blue-600";
    const activeClasses = active ? "ring-2 ring-offset-2 ring-yellow-400" : "opacity-80 hover:opacity-100";
    return (
        <button className={`${baseClasses} ${colorClasses} ${activeClasses}`} onClick={onClick}>
            {icon}
            {children}
        </button>
    )
};

interface CheckboxProps {
    label: string;
    checked: boolean;
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
}
const Checkbox: React.FC<CheckboxProps> = ({ label, checked, onChange }) => (
    <label className="flex items-center gap-2 cursor-pointer">
        <input type="checkbox" checked={checked} onChange={onChange} className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500" />
        <span className="text-gray-700">{label}</span>
    </label>
);


interface AddQuestionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (question: Omit<Question, 'id'>) => void;
}

const AddQuestionModal: React.FC<AddQuestionModalProps> = ({ isOpen, onClose, onSave }) => {
  const [text, setText] = useState('');
  const [options, setOptions] = useState(['', '', '', '']);
  const [correctAnswerIndex, setCorrectAnswerIndex] = useState(0);

  if (!isOpen) return null;

  const handleOptionChange = (index: number, value: string) => {
    const newOptions = [...options];
    newOptions[index] = value;
    setOptions(newOptions);
  };

  const handleSubmit = () => {
    if (text.trim() && options.every(opt => opt.trim())) {
      onSave({ text, options, correctAnswerIndex });
      // Reset form
      setText('');
      setOptions(['', '', '', '']);
      setCorrectAnswerIndex(0);
    } else {
      alert("Vui lòng điền đầy đủ thông tin câu hỏi và các đáp án.");
    }
  };

  return (
    <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-lg p-6 animate-fade-in-up">
        <h2 className="text-xl font-bold mb-4">Thêm câu hỏi trắc nghiệm mới</h2>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Nội dung câu hỏi</label>
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              className="w-full p-2 border rounded-md bg-gray-50 focus:ring-blue-500 focus:border-blue-500"
              rows={3}
              placeholder="Ví dụ: Ai là tác giả của 'Truyện Kiều'?"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Các lựa chọn & Đáp án đúng</label>
            <div className="space-y-2">
              {options.map((option, index) => (
                <div key={index} className="flex items-center gap-2">
                  <input
                    type="radio"
                    name="correctAnswer"
                    checked={correctAnswerIndex === index}
                    onChange={() => setCorrectAnswerIndex(index)}
                    className="h-4 w-4 text-green-600 focus:ring-green-500 border-gray-300"
                  />
                  <span className="font-mono">{String.fromCharCode(65 + index)}:</span>
                  <input
                    type="text"
                    value={option}
                    onChange={(e) => handleOptionChange(index, e.target.value)}
                    className="w-full p-2 border rounded-md text-sm bg-gray-50 focus:ring-blue-500 focus:border-blue-500"
                    placeholder={`Đáp án ${String.fromCharCode(65 + index)}`}
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
        <div className="flex justify-end gap-3 mt-6">
          <button onClick={onClose} className="px-4 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300 transition-colors">Hủy</button>
          <button onClick={handleSubmit} className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors">Lưu câu hỏi</button>
        </div>
      </div>
    </div>
  );
};

interface QuestionInteractionModalProps {
  isOpen: boolean;
  student: Student | null;
  question: Question | null;
  onAnswer: (isCorrect: boolean) => void;
  onClose: () => void;
}

const QuestionInteractionModal: React.FC<QuestionInteractionModalProps> = ({ isOpen, student, question, onAnswer, onClose }) => {
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [isAnswered, setIsAnswered] = useState(false);

  useEffect(() => {
    // Reset state when modal opens for a new question
    if (isOpen) {
      setSelectedAnswer(null);
      setIsAnswered(false);
    }
  }, [isOpen]);

  if (!isOpen || !question || !student) return null;

  const handleAnswerSelect = (index: number) => {
    if (isAnswered) return;
    const isCorrect = index === question.correctAnswerIndex;
    setIsAnswered(true);
    setSelectedAnswer(index);
    onAnswer(isCorrect);
  };

  const isCorrect = selectedAnswer === question.correctAnswerIndex;

  return (
    <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl p-6 transform transition-all animate-fade-in-up">
        <h3 className="text-lg font-medium mb-2 text-center">
          <span className="font-bold text-blue-600">{student.name}</span> trả lời câu hỏi:
        </h3>
        <h2 className="text-xl font-bold mb-4 text-center">{question.text}</h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {question.options.map((option, index) => {
            let buttonClass = "w-full text-left p-3 rounded-lg transition-all font-medium border-2 ";
            if (isAnswered) {
              if (index === question.correctAnswerIndex) {
                buttonClass += "bg-green-100 border-green-500 text-green-800 ring-2 ring-green-500";
              } else if (index === selectedAnswer) {
                buttonClass += "bg-red-100 border-red-500 text-red-800";
              } else {
                buttonClass += "bg-gray-100 border-gray-300 text-gray-500 opacity-70";
              }
            } else {
              buttonClass += "bg-blue-100 border-blue-300 hover:bg-blue-200 hover:border-blue-500 cursor-pointer";
            }
            return (
              <button key={index} onClick={() => handleAnswerSelect(index)} disabled={isAnswered} className={buttonClass}>
                <span className="font-bold mr-2">{String.fromCharCode(65 + index)}.</span>
                {option}
              </button>
            );
          })}
        </div>
        
        {isAnswered && (
          <div className="mt-4 text-center p-3 rounded-lg bg-gray-50">
            <h4 className={`text-2xl font-bold ${isCorrect ? 'text-green-600' : 'text-red-600'}`}>
              {isCorrect ? 'Chính xác! +5 điểm' : 'Chưa đúng! -2 điểm'}
            </h4>
          </div>
        )}

        <div className="flex justify-end mt-6">
          <button onClick={onClose} className="px-6 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300 transition-colors font-semibold">
            Đóng
          </button>
        </div>
      </div>
    </div>
  );
};


export default App;