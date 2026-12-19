/** 화면 상단 토스트 알림 데이터 */
export interface ToastMessage {
  id: number;
  text: string;
  tone: "info" | "success" | "automa" | "error";
}

let toastSeq = 1;

export function createToast(text: string, tone: ToastMessage["tone"] = "info"): ToastMessage {
  return {
    id: toastSeq++,
    text,
    tone,
  };
}
