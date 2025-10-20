import React, { useState, useCallback, useEffect } from 'react';
import type { ReportData, SubmissionStatus, Submission } from './types';
import { addVideo, getVideo, clearVideos as clearVideosFromDb, deleteVideo } from './services/db';
import { ReportForm } from './components/ReportForm';
import { CheckCircleIcon, ShieldCheckIcon, UploadIcon, UserGroupIcon, PencilAltIcon, TrashIcon, ChevronDownIcon, XIcon, PlayIcon, DownloadIcon } from './components/icons';

type ViewMode = 'student' | 'instructor';

// --- VideoModal Component ---
interface VideoModalProps {
    isOpen: boolean;
    url: string | null;
    onClose: () => void;
}

const VideoModal: React.FC<VideoModalProps> = ({ isOpen, url, onClose }) => {
    useEffect(() => {
        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'Escape') {
                onClose();
            }
        };
        if (isOpen) {
            window.addEventListener('keydown', handleKeyDown);
        }
        return () => {
            window.removeEventListener('keydown', handleKeyDown);
        };
    }, [isOpen, onClose]);

    if (!isOpen || !url) return null;

    return (
        <div className="fixed inset-0 bg-black bg-opacity-80 z-[100] flex justify-center items-center p-4 transition-opacity duration-300 animate-fade-in" onClick={onClose}>
            <div className="bg-black rounded-lg shadow-xl w-full max-w-5xl relative animate-zoom-in" onClick={(e) => e.stopPropagation()}>
                <video src={url} controls autoPlay className="w-full max-h-[90vh] rounded" aria-label="提出動画の再生">
                    お使いのブラウザは動画の再生に対応していません。
                </video>
                <button 
                    onClick={onClose} 
                    className="absolute -top-3 -right-3 text-white bg-slate-700 rounded-full p-2 hover:bg-slate-800 transition-colors focus:outline-none focus:ring-2 focus:ring-white"
                    aria-label="閉じる"
                >
                    <XIcon className="w-6 h-6" />
                </button>
            </div>
            <style>{`
                @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
                .animate-fade-in { animation: fadeIn 0.2s ease-out forwards; }
                @keyframes zoomIn { from { transform: scale(0.9); } to { transform: scale(1); } }
                .animate-zoom-in { animation: zoomIn 0.2s ease-out forwards; }
            `}</style>
        </div>
    );
};


// --- Password Modal Component ---
interface PasswordModalProps {
    isOpen: boolean;
    onClose: () => void;
    onAuthenticate: (password: string) => void;
    error: string | null;
}
  
const PasswordModal: React.FC<PasswordModalProps> = ({ isOpen, onClose, onAuthenticate, error }) => {
    const [password, setPassword] = useState('');
  
    if (!isOpen) {
      return null;
    }
  
    const handleSubmit = (e: React.FormEvent) => {
      e.preventDefault();
      onAuthenticate(password);
    };
  
    return (
      <div className="fixed inset-0 bg-white bg-opacity-75 z-50 flex justify-center items-center transition-opacity duration-300" onClick={onClose}>
        <div className="bg-white rounded-2xl shadow-xl p-8 w-full max-w-sm m-4 transform transition-all duration-300 scale-95 opacity-0 animate-fade-in-scale" onClick={(e) => e.stopPropagation()}>
          <div className="flex justify-between items-start mb-6">
            <h2 className="text-xl font-bold text-slate-800">管理者認証</h2>
            <button onClick={onClose} className="text-slate-400 hover:text-slate-600 transition-colors">
              <XIcon className="w-6 h-6" />
            </button>
          </div>
          <form onSubmit={handleSubmit}>
            <p className="text-sm text-slate-600 mb-4">レポート一覧を閲覧するにはパスワードを入力してください。</p>
            <div>
              <label htmlFor="admin-password" className="sr-only">Password</label>
              <input
                id="admin-password"
                name="password"
                type="password"
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className={`appearance-none rounded-md relative block w-full px-3 py-2 border border-slate-300 placeholder-slate-500 text-slate-900 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm ${error ? 'border-red-500' : ''}`}
                placeholder="パスワード"
                autoFocus
              />
            </div>
            {error && <p className="text-sm text-red-600 mt-2">{error}</p>}
            <div className="mt-6">
              <button
                type="submit"
                className="group relative w-full flex justify-center py-2 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-colors"
              >
                認証
              </button>
            </div>
          </form>
        </div>
        <style>{`
            @keyframes fadeInScale {
                from { opacity: 0; transform: scale(0.95); }
                to { opacity: 1; transform: scale(1); }
            }
            .animate-fade-in-scale {
                animation: fadeInScale 0.3s forwards cubic-bezier(0.16, 1, 0.3, 1);
            }
        `}</style>
      </div>
    );
};

const ViewToggle: React.FC<{ viewMode: ViewMode; setViewMode: (mode: ViewMode) => void; onInstructorClick: () => void; }> = ({ viewMode, setViewMode, onInstructorClick }) => (
    <div className="absolute top-4 right-4 z-10">
        <div className="flex items-center p-1 bg-slate-200 rounded-full">
            <button 
                onClick={() => setViewMode('student')}
                className={`flex items-center justify-center w-32 py-2 text-sm font-semibold rounded-full transition-colors ${viewMode === 'student' ? 'bg-white text-indigo-600 shadow' : 'text-slate-600 hover:bg-slate-300/50'}`}
                aria-pressed={viewMode === 'student'}
            >
                <PencilAltIcon className="w-5 h-5 mr-2" />
                提出フォーム
            </button>
            <button 
                onClick={onInstructorClick}
                className={`flex items-center justify-center w-32 py-2 text-sm font-semibold rounded-full transition-colors ${viewMode === 'instructor' ? 'bg-white text-indigo-600 shadow' : 'text-slate-600 hover:bg-slate-300/50'}`}
                aria-pressed={viewMode === 'instructor'}
            >
                <UserGroupIcon className="w-5 h-5 mr-2" />
                レポート一覧
            </button>
        </div>
    </div>
);

const Header: React.FC<{ children?: React.ReactNode }> = ({ children }) => (
    <header className="text-center py-10 bg-white shadow-md relative">
        <h1 className="text-4xl font-bold text-slate-900">歩行分析アプリフィードバックレポート</h1>
        {children}
    </header>
);

const Rules: React.FC = () => (
    <div className="bg-slate-100 p-8 rounded-2xl w-full max-w-3xl mx-auto border border-slate-200">
        <h2 className="text-xl font-bold text-slate-800 mb-4">提出ルール（テスト配布の条件）</h2>
        <ul className="space-y-3 text-slate-700">
            <li className="flex items-start">
                <CheckCircleIcon className="h-6 w-6 text-indigo-500 mr-3 flex-shrink-0 mt-0.5" />
                <span><span className="font-semibold">必須1：</span>本アプリで1症例を分析（インソール挿入前と後それぞれ分析）</span>
            </li>
            <li className="flex items-start">
                <UploadIcon className="h-6 w-6 text-indigo-500 mr-3 flex-shrink-0 mt-0.5" />
                <span><span className="font-semibold">必須2：</span>分析した結果動画（挿入前後）を本フォームでアップロード</span>
            </li>
            <li className="flex items-start">
                <CheckCircleIcon className="h-6 w-6 text-indigo-500 mr-3 flex-shrink-0 mt-0.5" />
                <span><span className="font-semibold">必須3：</span>下記の感想・改善点レポートを提出</span>
            </li>
        </ul>
        <div className="mt-6 bg-blue-50 border-l-4 border-blue-400 p-4 rounded-md">
            <div className="flex items-center">
                <ShieldCheckIcon className="h-6 w-6 text-blue-600 mr-3" />
                <p className="text-sm text-blue-800">
                    患者さんの個人情報は外部に絶対に漏洩しません。SNSにも掲載しません。
                </p>
            </div>
        </div>
    </div>
);

const SuccessDisplay: React.FC<{ onReset: () => void }> = ({ onReset }) => (
    <div className="bg-white p-8 rounded-2xl shadow-lg w-full max-w-3xl mx-auto text-center">
        <CheckCircleIcon className="h-16 w-16 text-green-500 mx-auto mb-4" />
        <h2 className="text-2xl font-bold text-slate-800 mb-4">レポートと動画のご提出ありがとうございます！</h2>
        <p className="text-slate-600 mb-6">皆様からのフィードバックが、アプリの品質向上に繋がります。</p>
        <button
            onClick={onReset}
            className="mt-8 w-full py-3 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-colors"
        >
            別のレポートを提出する
        </button>
    </div>
);

const AdminView: React.FC<{ submissions: Submission[]; onClearSubmissions: () => void; onDeleteSubmission: (id: string) => void; }> = ({ submissions, onClearSubmissions, onDeleteSubmission }) => {
    const [expandedId, setExpandedId] = useState<string | null>(null);
    const [videoUrl, setVideoUrl] = useState<string | null>(null);

    const toggleExpand = (id: string) => {
      setExpandedId(expandedId === id ? null : id);
    };

    const playVideo = async (dbKey: IDBValidKey) => {
        try {
            const videoFile = await getVideo(dbKey);
            if(videoFile){
                const url = URL.createObjectURL(videoFile);
                setVideoUrl(url);
            } else {
                alert('データベースから動画が見つかりませんでした。');
            }
        } catch (error) {
            console.error("Error playing video:", error);
            alert('動画の再生に失敗しました。');
        }
    };

    const downloadVideo = async (dbKey: IDBValidKey, filename: string) => {
        try {
            const videoFile = await getVideo(dbKey);
            if(videoFile){
                const url = URL.createObjectURL(videoFile);
                const a = document.createElement('a');
                a.href = url;
                a.download = filename;
                document.body.appendChild(a);
                a.click();
                document.body.removeChild(a);
                URL.revokeObjectURL(url);
            } else {
                alert('データベースから動画が見つかりませんでした。');
            }
        } catch (error) {
            console.error("Error downloading video:", error);
            alert('動画のダウンロードに失敗しました。');
        }
    };

    const handleExportCSV = () => {
        if (submissions.length === 0) {
            alert('エクスポートするデータがありません。');
            return;
        }
    
        const escapeCsvCell = (cell: any): string => {
            // Ensure the value is a string, handling null/undefined.
            const str = String(cell ?? '');
            // Escape double quotes by replacing them with two double quotes.
            const escapedStr = str.replace(/"/g, '""');
            // Always wrap the cell content in double quotes for better Excel compatibility.
            return `"${escapedStr}"`;
        };
    
        const headers = [
            '提出日時', '提出者', '患者年齢', '主訴',
            '患者の反応', '撮影で苦労したこと', 'こんな機能があったらもっと良かった',
            'アプリに関するポジティブな感想', 'アプリに関するネガティブな感想',
            '動画ファイル名（挿入前）', '動画ファイルサイズ（挿入前、バイト）',
            '動画ファイル名（挿入後）', '動画ファイルサイズ（挿入後、バイト）',
        ];
    
        const rows = submissions.slice().reverse().map(sub => [
            new Date(sub.timestamp).toLocaleString('ja-JP'),
            sub.report.submitterName,
            sub.report.patientAge,
            sub.report.chiefComplaint,
            sub.report.patientReaction,
            sub.report.filmingDifficulties,
            sub.report.suggestedFeatures,
            sub.report.positiveFeedback,
            sub.report.negativeFeedback,
            sub.videoBefore.name,
            sub.videoBefore.size,
            sub.videoAfter.name,
            sub.videoAfter.size,
        ].map(escapeCsvCell));
    
        const csvContent = [
            headers.map(escapeCsvCell).join(','),
            ...rows.map(row => row.join(','))
        ].join('\r\n'); // Use CRLF for better Windows/Excel compatibility
    
        const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        const timestamp = new Date().toISOString().slice(0, 19).replace(/[-:T]/g, '');
        link.setAttribute('href', url);
        link.setAttribute('download', `gait_analysis_reports_${timestamp}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
    };

    const closeVideo = () => {
        if(videoUrl){
            URL.revokeObjectURL(videoUrl);
        }
        setVideoUrl(null);
    };

    const DetailRow: React.FC<{ label: string; value: React.ReactNode; }> = ({ label, value }) => (
        <div className="py-3 sm:grid sm:grid-cols-3 sm:gap-4">
          <dt className="text-sm font-medium text-slate-500">{label}</dt>
          <dd className="mt-1 text-sm text-slate-900 sm:mt-0 sm:col-span-2 whitespace-pre-wrap break-words">{value}</dd>
        </div>
      );
  
    return (
      <>
      <div className="bg-white p-8 rounded-2xl shadow-lg w-full max-w-4xl mx-auto">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-slate-800">提出済みレポート一覧</h2>
          {submissions.length > 0 && (
            <div className="flex items-center space-x-2">
                <button
                    onClick={handleExportCSV}
                    className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
                >
                    <DownloadIcon className="-ml-1 mr-2 h-5 w-5" />
                    CSVエクスポート
                </button>
                <button
                    onClick={() => {
                        if (window.confirm('本当にすべての提出データを削除しますか？この操作は元に戻せません。')) {
                        onClearSubmissions();
                        }
                    }}
                    className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
                    >
                    <TrashIcon className="-ml-1 mr-2 h-5 w-5" />
                    全件削除
                </button>
            </div>
          )}
        </div>
  
        {submissions.length === 0 ? (
          <p className="text-slate-500 text-center py-10">まだ提出されたレポートはありません。</p>
        ) : (
          <div className="space-y-4">
            {submissions.slice().reverse().map((sub) => (
              <div key={sub.id} className="border border-slate-200 rounded-lg overflow-hidden transition-shadow hover:shadow-md">
                <div className="w-full text-left p-4 bg-slate-50 flex justify-between items-center">
                    <button
                        onClick={() => toggleExpand(sub.id)}
                        className="flex-grow text-left flex justify-between items-center pr-4 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-indigo-500 rounded"
                        aria-expanded={expandedId === sub.id}
                    >
                        <div>
                        <p className="font-semibold text-indigo-600">提出者: {sub.report.submitterName}</p>
                        <p className="text-sm text-slate-600">患者年齢: {sub.report.patientAge}</p>
                        <p className="text-sm text-slate-500 mt-1">
                            提出日時: {new Date(sub.timestamp).toLocaleString('ja-JP')}
                        </p>
                        </div>
                        <ChevronDownIcon
                        className={`h-6 w-6 text-slate-400 transform transition-transform ${
                            expandedId === sub.id ? 'rotate-180' : ''
                        }`}
                        />
                    </button>
                    <button
                        onClick={() => {
                            if (window.confirm(`提出者「${sub.report.submitterName}」さんのレポートを本当に削除しますか？この操作は元に戻せません。`)) {
                                onDeleteSubmission(sub.id);
                            }
                        }}
                        className="ml-2 p-2 text-slate-500 hover:text-red-600 hover:bg-red-100 rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 flex-shrink-0"
                        aria-label={`Delete report from ${sub.report.submitterName}`}
                    >
                        <TrashIcon className="h-5 w-5" />
                    </button>
                </div>
                {expandedId === sub.id && (
                  <div className="p-4 border-t border-slate-200 bg-white">
                    <dl className="divide-y divide-slate-200">
                      <DetailRow label="提出者" value={sub.report.submitterName} />
                      <DetailRow label="主訴" value={sub.report.chiefComplaint} />
                      <DetailRow label="患者の反応" value={sub.report.patientReaction} />
                      <DetailRow label="撮影の困難" value={sub.report.filmingDifficulties} />
                      <DetailRow label="機能提案" value={sub.report.suggestedFeatures} />
                      <DetailRow label="ポジティブな感想" value={sub.report.positiveFeedback} />
                      <DetailRow label="ネガティブな感想" value={sub.report.negativeFeedback} />
                      <DetailRow 
                        label="動画（挿入前）" 
                        value={
                          <div className="flex items-center justify-between">
                            <span className="truncate pr-2">{`${sub.videoBefore.name} (${(sub.videoBefore.size / 1024 / 1024).toFixed(2)} MB)`}</span>
                            <div className="flex-shrink-0 flex items-center space-x-2">
                                <button
                                    onClick={() => playVideo(sub.videoBeforeDbKey)}
                                    className="inline-flex items-center px-3 py-1 border border-transparent text-xs font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                                >
                                    <PlayIcon className="h-4 w-4 mr-1" />
                                    再生
                                </button>
                                <button
                                    onClick={() => downloadVideo(sub.videoBeforeDbKey, sub.videoBefore.name)}
                                    className="inline-flex items-center px-3 py-1 border border-transparent text-xs font-medium rounded-md shadow-sm text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
                                >
                                    <DownloadIcon className="h-4 w-4 mr-1" />
                                    DL
                                </button>
                            </div>
                          </div>
                        }
                      />
                      <DetailRow 
                        label="動画（挿入後）" 
                        value={
                          <div className="flex items-center justify-between">
                            <span className="truncate pr-2">{`${sub.videoAfter.name} (${(sub.videoAfter.size / 1024 / 1024).toFixed(2)} MB)`}</span>
                            <div className="flex-shrink-0 flex items-center space-x-2">
                                <button
                                    onClick={() => playVideo(sub.videoAfterDbKey)}
                                    className="inline-flex items-center px-3 py-1 border border-transparent text-xs font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                                >
                                    <PlayIcon className="h-4 w-4 mr-1" />
                                    再生
                                </button>
                                <button
                                    onClick={() => downloadVideo(sub.videoAfterDbKey, sub.videoAfter.name)}
                                    className="inline-flex items-center px-3 py-1 border border-transparent text-xs font-medium rounded-md shadow-sm text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
                                >
                                    <DownloadIcon className="h-4 w-4 mr-1" />
                                    DL
                                </button>
                            </div>
                          </div>
                        }
                      />
                    </dl>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
      <VideoModal isOpen={!!videoUrl} url={videoUrl} onClose={closeVideo} />
      </>
    );
  };

export default function App() {
    const [status, setStatus] = useState<SubmissionStatus>('idle');
    const [error, setError] = useState<string>('');
    const [viewMode, setViewMode] = useState<ViewMode>('student');
    const [submissions, setSubmissions] = useState<Submission[]>([]);

    const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
    const [showPasswordModal, setShowPasswordModal] = useState<boolean>(false);
    const [authError, setAuthError] = useState<string | null>(null);

    useEffect(() => {
        // Load submissions from localStorage
        try {
          const storedSubmissions = localStorage.getItem('gait-analysis-submissions');
          if (storedSubmissions) {
            setSubmissions(JSON.parse(storedSubmissions));
          }
        } catch (error) {
          console.error("Failed to load submissions from localStorage", error);
          localStorage.removeItem('gait-analysis-submissions');
        }

        // Check authentication status from sessionStorage
        if (sessionStorage.getItem('instructorAuthenticated') === 'true') {
            setIsAuthenticated(true);
        }
    }, []);
    
    const handleFormSubmit = useCallback(async (data: ReportData, videoBefore: File, videoAfter: File) => {
        setStatus('submitting');
        setError('');
        
        try {
            const videoBeforeDbKey = await addVideo(videoBefore);
            const videoAfterDbKey = await addVideo(videoAfter);
    
            const newSubmission: Submission = {
                id: Date.now().toString(),
                timestamp: new Date().toISOString(),
                report: data,
                videoBefore: { name: videoBefore.name, size: videoBefore.size, type: videoBefore.type },
                videoAfter: { name: videoAfter.name, size: videoAfter.size, type: videoAfter.type },
                videoBeforeDbKey,
                videoAfterDbKey,
            };
    
            setSubmissions(prevSubmissions => {
                const updatedSubmissions = [...prevSubmissions, newSubmission];
                try {
                    localStorage.setItem('gait-analysis-submissions', JSON.stringify(updatedSubmissions));
                } catch (error) {
                    console.error("Failed to save submissions to localStorage", error);
                }
                return updatedSubmissions;
            });
    
            setStatus('success');
        } catch (err) {
            setStatus('error');
            setError(err instanceof Error ? err.message : '不明なエラーが発生しました。動画の保存に失敗した可能性があります。');
        }
    }, []);

    const resetForm = () => {
        setStatus('idle');
        setError('');
    };

    const clearSubmissions = () => {
        setSubmissions([]);
        localStorage.removeItem('gait-analysis-submissions');
        clearVideosFromDb().catch(err => console.error("Failed to clear videos from DB", err));
    };

    const deleteSubmission = (id: string) => {
        const submissionToDelete = submissions.find(sub => sub.id === id);
        if (!submissionToDelete) return;
    
        // Optimistically update UI and localStorage first for a responsive user experience.
        const updatedSubmissions = submissions.filter(sub => sub.id !== id);
        setSubmissions(updatedSubmissions);
        try {
            localStorage.setItem('gait-analysis-submissions', JSON.stringify(updatedSubmissions));
        } catch (error) {
            console.error("Failed to update localStorage after deletion:", error);
            // If localStorage fails, the UI is still updated for the current session.
        }
    
        // Perform database cleanup in the background. We don't need to wait for it,
        // and if it fails, it won't block the user.
        deleteVideo(submissionToDelete.videoBeforeDbKey)
            .catch(err => console.error(`Failed to delete 'before' video from DB for submission ${id}:`, err));
        deleteVideo(submissionToDelete.videoAfterDbKey)
            .catch(err => console.error(`Failed to delete 'after' video from DB for submission ${id}:`, err));
    };

    const handleInstructorClick = () => {
        if (isAuthenticated) {
            setViewMode('instructor');
        } else {
            setShowPasswordModal(true);
        }
    };

    const handleAuthenticate = (password: string) => {
        // In a real app, this would be a secure check against a server.
        const ADMIN_PASSWORD = 'naoki1201';
        if (password === ADMIN_PASSWORD) {
            setIsAuthenticated(true);
            sessionStorage.setItem('instructorAuthenticated', 'true');
            setViewMode('instructor');
            setShowPasswordModal(false);
            setAuthError(null);
        } else {
            setAuthError('パスワードが正しくありません。');
        }
    };

    const renderStudentView = () => (
        <div className="space-y-8">
            {status !== 'success' && <Rules />}
            
            {status === 'idle' || status === 'submitting' ? (
                <ReportForm onSubmit={handleFormSubmit} status={status} />
            ) : status === 'success' ? (
                <SuccessDisplay onReset={resetForm} />
            ) : ( // status === 'error'
                <div className="bg-white p-8 rounded-2xl shadow-lg w-full max-w-3xl mx-auto text-center">
                    <h2 className="text-2xl font-bold text-red-600 mb-4">送信エラー</h2>
                    <p className="text-slate-600 mb-6">{error}</p>
                    <button
                        onClick={resetForm}
                        className="mt-4 w-full py-3 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                    >
                        再度試す
                    </button>
                </div>
            )}
        </div>
    );

    const renderInstructorView = () => {
        if (!isAuthenticated) {
            // This should not happen if logic is correct, but as a fallback
            return renderStudentView();
        }
        return <AdminView submissions={submissions} onClearSubmissions={clearSubmissions} onDeleteSubmission={deleteSubmission} />;
    }

    return (
        <div className="min-h-screen bg-slate-50">
            <Header>
                <ViewToggle 
                    viewMode={viewMode} 
                    setViewMode={setViewMode}
                    onInstructorClick={handleInstructorClick}
                />
            </Header>
            <main className="container mx-auto px-4 py-12">
                {viewMode === 'student' ? renderStudentView() : renderInstructorView()}
            </main>
            <footer className="text-center py-6 text-slate-500 text-sm">
                <p>&copy; {new Date().getFullYear()} Gait Analysis Workshop. All rights reserved.</p>
            </footer>
            <PasswordModal
                isOpen={showPasswordModal}
                onClose={() => {
                    setShowPasswordModal(false);
                    setAuthError(null);
                }}
                onAuthenticate={handleAuthenticate}
                error={authError}
            />
        </div>
    );
}