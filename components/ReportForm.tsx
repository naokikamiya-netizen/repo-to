import React, { useState, useRef } from 'react';
import type { ReportData, SubmissionStatus } from '../types';
import { SpinnerIcon, UploadIcon } from './icons';

interface ReportFormProps {
  onSubmit: (data: ReportData, videoBefore: File, videoAfter: File) => void;
  status: SubmissionStatus;
}

interface FormErrors {
  [key: string]: string | null;
}

const FormTextarea: React.FC<{
  id: keyof ReportData;
  label: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLTextAreaElement>) => void;
  placeholder: string;
  required: boolean;
  error?: string | null;
}> = ({ id, label, value, onChange, placeholder, required, error }) => (
  <div>
    <label htmlFor={id} className="block text-sm font-medium text-slate-700">
      {label} {required && <span className="text-red-500">*</span>}
    </label>
    <textarea
      id={id}
      name={id}
      rows={4}
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      required={required}
      className={`mt-1 block w-full rounded-md border-slate-300 bg-white shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm transition duration-150 ease-in-out ${error ? 'border-red-500 ring-red-500' : ''}`}
    />
    {error && <p className="mt-1 text-sm text-red-600">{error}</p>}
  </div>
);


export const ReportForm: React.FC<ReportFormProps> = ({ onSubmit, status }) => {
  const [formData, setFormData] = useState<ReportData>({
    submitterName: '',
    patientAge: '',
    chiefComplaint: '',
    patientReaction: '',
    filmingDifficulties: '',
    suggestedFeatures: '',
    positiveFeedback: '',
    negativeFeedback: '',
  });
  const [videoBefore, setVideoBefore] = useState<File | null>(null);
  const [videoAfter, setVideoAfter] = useState<File | null>(null);
  const [errors, setErrors] = useState<FormErrors>({});
  const fileInputBeforeRef = useRef<HTMLInputElement>(null);
  const fileInputAfterRef = useRef<HTMLInputElement>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if(value.trim() !== '') {
        setErrors(prev => ({...prev, [name]: null}));
    }
  };

  const handleFileChangeBefore = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setVideoBefore(e.target.files[0]);
      setErrors(prev => ({ ...prev, videoBefore: null }));
    }
  };
  
  const handleFileChangeAfter = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setVideoAfter(e.target.files[0]);
      setErrors(prev => ({ ...prev, videoAfter: null }));
    }
  };

  const validateForm = (): boolean => {
    const newErrors: FormErrors = {};
    let isValid = true;

    (Object.keys(formData) as Array<keyof ReportData>).forEach(key => {
        if(formData[key].trim() === '') {
            newErrors[key] = 'この項目は必須です。';
            isValid = false;
        }
    });
    
    if (!videoBefore) {
      newErrors.videoBefore = '「挿入前」の動画ファイルを選択してください。';
      isValid = false;
    }

    if (!videoAfter) {
        newErrors.videoAfter = '「挿入後」の動画ファイルを選択してください。';
        isValid = false;
    }

    setErrors(newErrors);
    return isValid;
  }

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if(validateForm()){
        onSubmit(formData, videoBefore!, videoAfter!);
    }
  };

  const formFields = [
    { id: "chiefComplaint", label: "主訴", placeholder: "例：歩行時の膝の痛み、長距離歩行後の足裏の疲れなど", required: true },
    { id: "patientReaction", label: "アプリでフィードバックされた時の患者さんの反応", placeholder: "例：驚いていた、納得していた、自分の歩き方を客観的に見て改善点がわかったと言っていたなど", required: true },
    { id: "filmingDifficulties", label: "撮影で苦労したこと", placeholder: "例：適切な撮影距離の確保、背景の選定、患者さんへの指示の出し方など", required: true },
    { id: "suggestedFeatures", label: "こんな機能があったらもっと良かった", placeholder: "例：スロー再生機能、左右比較機能、過去のデータとの比較機能など", required: true },
    { id: "positiveFeedback", label: "アプリに関するポジティブな感想", placeholder: "例：操作が直感的で使いやすい、データが視覚的にわかりやすい、患者さんへの説明に役立つなど", required: true },
    { id: "negativeFeedback", label: "アプリに関するネガティブな感想（忖度不要です）", placeholder: "例：分析に時間がかかる、特定の環境下だと認識精度が落ちる、専門用語が多くて分かりにくいなど", required: true },
  ];

  return (
    <div className="bg-white p-8 rounded-2xl shadow-lg w-full max-w-3xl mx-auto">
      <h2 className="text-2xl font-bold text-center text-slate-800 mb-6">感想・改善点レポート</h2>
      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label htmlFor="submitterName" className="block text-sm font-medium text-slate-700">
            提出者のお名前 <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            id="submitterName"
            name="submitterName"
            value={formData.submitterName}
            onChange={handleChange}
            placeholder="例：山田 太郎"
            required
            className={`mt-1 block w-full rounded-md border-slate-300 bg-white shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm transition duration-150 ease-in-out ${errors.submitterName ? 'border-red-500 ring-red-500' : ''}`}
          />
          {errors.submitterName && <p className="mt-1 text-sm text-red-600">{errors.submitterName}</p>}
        </div>

        <div>
          <label htmlFor="patientAge" className="block text-sm font-medium text-slate-700">
            患者さんの年齢 <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            id="patientAge"
            name="patientAge"
            value={formData.patientAge}
            onChange={handleChange}
            placeholder="例：50代"
            required
            className={`mt-1 block w-full rounded-md border-slate-300 bg-white shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm transition duration-150 ease-in-out ${errors.patientAge ? 'border-red-500 ring-red-500' : ''}`}
          />
          {errors.patientAge && <p className="mt-1 text-sm text-red-600">{errors.patientAge}</p>}
        </div>

        <div>
            <label className="block text-sm font-medium text-slate-700">
                インソール挿入前の分析結果動画 <span className="text-red-500">*</span>
            </label>
            <div className="mt-1">
                <input
                    id="video-before-upload"
                    name="video-before-upload"
                    type="file"
                    className="sr-only"
                    accept="video/*"
                    onChange={handleFileChangeBefore}
                    ref={fileInputBeforeRef}
                />
                <label
                    htmlFor="video-before-upload"
                    className="cursor-pointer inline-flex items-center px-4 py-2 border border-slate-300 rounded-md shadow-sm text-sm font-medium text-slate-700 bg-white hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                >
                    <UploadIcon className="-ml-1 mr-2 h-5 w-5 text-slate-400" />
                    ファイルを選択...
                </label>
            </div>
            {videoBefore && (
                <div className="mt-2 text-sm text-slate-700 flex items-center">
                    <span className="font-medium">選択中のファイル:</span>
                    <span className="ml-2 truncate max-w-xs">{videoBefore.name}</span>
                    <button 
                      type="button" 
                      onClick={() => {
                        setVideoBefore(null);
                        if (fileInputBeforeRef.current) {
                          fileInputBeforeRef.current.value = '';
                        }
                      }} 
                      className="ml-4 text-sm font-medium text-red-600 hover:text-red-500"
                      aria-label="Remove selected file"
                    >
                      削除
                    </button>
                </div>
            )}
            {errors.videoBefore && <p className="mt-1 text-sm text-red-600">{errors.videoBefore}</p>}
        </div>

        <div>
            <label className="block text-sm font-medium text-slate-700">
            インソール挿入後の分析結果動画 <span className="text-red-500">*</span>
            </label>
            <div className="mt-1">
                <input
                    id="video-after-upload"
                    name="video-after-upload"
                    type="file"
                    className="sr-only"
                    accept="video/*"
                    onChange={handleFileChangeAfter}
                    ref={fileInputAfterRef}
                />
                <label
                    htmlFor="video-after-upload"
                    className="cursor-pointer inline-flex items-center px-4 py-2 border border-slate-300 rounded-md shadow-sm text-sm font-medium text-slate-700 bg-white hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                >
                    <UploadIcon className="-ml-1 mr-2 h-5 w-5 text-slate-400" />
                    ファイルを選択...
                </label>
            </div>
            {videoAfter && (
                <div className="mt-2 text-sm text-slate-700 flex items-center">
                    <span className="font-medium">選択中のファイル:</span>
                    <span className="ml-2 truncate max-w-xs">{videoAfter.name}</span>
                    <button 
                      type="button" 
                      onClick={() => {
                        setVideoAfter(null);
                        if (fileInputAfterRef.current) {
                          fileInputAfterRef.current.value = '';
                        }
                      }} 
                      className="ml-4 text-sm font-medium text-red-600 hover:text-red-500"
                      aria-label="Remove selected file"
                    >
                      削除
                    </button>
                </div>
            )}
            {errors.videoAfter && <p className="mt-1 text-sm text-red-600">{errors.videoAfter}</p>}
        </div>


        {formFields.map(field => (
            <FormTextarea 
                key={field.id}
                id={field.id as keyof ReportData}
                label={field.label}
                value={formData[field.id as keyof ReportData]}
                onChange={handleChange}
                placeholder={field.placeholder}
                required={field.required}
                error={errors[field.id]}
            />
        ))}

        <div className="pt-4">
          <button
            type="submit"
            disabled={status === 'submitting'}
            className="w-full flex justify-center items-center gap-2 py-3 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:bg-indigo-300 disabled:cursor-not-allowed transition-colors duration-200"
          >
            {status === 'submitting' && <SpinnerIcon className="animate-spin h-5 w-5 text-white" />}
            {status === 'submitting' ? '提出中...' : 'レポートを提出する'}
          </button>
        </div>
      </form>
    </div>
  );
};