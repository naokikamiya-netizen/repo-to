export interface ReportData {
  submitterName: string;
  patientAge: string;
  chiefComplaint: string;
  patientReaction:string;
  filmingDifficulties: string;
  suggestedFeatures: string;
  positiveFeedback: string;
  negativeFeedback: string;
}

export type SubmissionStatus = 'idle' | 'submitting' | 'success' | 'error';

export interface VideoMetadata {
    name: string;
    size: number;
    type: string;
}

export interface Submission {
    id: string;
    timestamp: string;
    report: ReportData;
    videoBefore: VideoMetadata;
    videoAfter: VideoMetadata;
    videoBeforeDbKey: IDBValidKey;
    videoAfterDbKey: IDBValidKey;
}