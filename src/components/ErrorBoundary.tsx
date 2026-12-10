import React from 'react';
import { AlertTriangle, RefreshCw, ShieldAlert } from 'lucide-react';
import { CloudErrorInfo } from '../firebase';

interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
  parsedCloudError: CloudErrorInfo | null;
}

interface ErrorBoundaryProps {
  children: React.ReactNode;
  onReset?: () => void;
}

export class ErrorBoundary extends React.Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
      parsedCloudError: null
    };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    let parsed: CloudErrorInfo | null = null;
    try {
      const maybe = JSON.parse(error.message);
      if (maybe && typeof maybe.error === 'string' && typeof maybe.operationType === 'string') {
        parsed = maybe as CloudErrorInfo;
      }
    } catch {
      parsed = null;
    }

    return {
      hasError: true,
      error,
      parsedCloudError: parsed
    };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error('ErrorBoundary caught error:', error, info.componentStack);
  }

  handleReload = () => {
    window.location.reload();
  };

  handleContinue = () => {
    this.props.onReset?.();
    this.setState({ hasError: false, error: null, parsedCloudError: null });
  };

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    const dbErr = this.state.parsedCloudError;
    const rawMsg = dbErr?.error || this.state.error?.message || 'Đã xảy ra lỗi không xác định.';
    const lowerMsg = rawMsg.toLowerCase();
    const isConstraintError =
      lowerMsg.includes('foreign key') ||
      lowerMsg.includes('duplicate key') ||
      lowerMsg.includes('violates') ||
      lowerMsg.includes('value too long');
    const isPermissionError =
      lowerMsg.includes('permission') ||
      lowerMsg.includes('insufficient') ||
      lowerMsg.includes('row-level security') ||
      lowerMsg.includes('rls');

    return (
      <div className="min-h-screen bg-[#f8fafc] flex items-center justify-center p-4">
        <div className="w-full max-w-lg bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-5">
          <div className="flex items-start gap-3.5">
            <div className="w-11 h-11 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center shrink-0">
              {isPermissionError ? (
                <ShieldAlert className="w-6 h-6" />
              ) : (
                <AlertTriangle className="w-6 h-6" />
              )}
            </div>
            <div className="space-y-1">
              <h2 className="text-lg font-bold text-slate-900">
                {isConstraintError
                  ? 'Ràng buộc dữ liệu PostgreSQL chưa hợp lệ'
                  : isPermissionError
                  ? 'Không đủ quyền truy cập bảng Supabase'
                  : 'Đã xảy ra sự cố khi đồng bộ Supabase'}
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed">
                {isConstraintError
                  ? 'Bản ghi vừa gửi chưa khớp ràng buộc khóa ngoại, độ dài cột hoặc trùng mã khóa chính trên Supabase PostgreSQL.'
                  : isPermissionError
                  ? 'Bảng trên Supabase có thể đang bật Row Level Security (RLS) chưa cấp quyền đọc/ghi cho khóa hiện tại. Hãy kiểm tra RLS Policy trên Supabase.'
                  : 'Dữ liệu của bạn vẫn an toàn trên Supabase PostgreSQL. Hãy bấm thử tiếp tục hoặc tải lại trang.'}
              </p>
            </div>
          </div>

          <div className="rounded-xl bg-slate-50 border border-slate-200/80 p-3.5 text-xs text-slate-600 font-mono break-all">
            {dbErr ? `${dbErr.operationType.toUpperCase()} ${dbErr.path || ''}: ${dbErr.error}` : rawMsg}
          </div>

          <div className="flex items-center justify-end gap-3 pt-1">
            <button
              type="button"
              onClick={this.handleContinue}
              className="px-4 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-sm font-medium transition-colors cursor-pointer"
            >
              Thử tiếp tục
            </button>
            <button
              type="button"
              onClick={this.handleReload}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#2563eb] hover:bg-[#1d4ed8] text-white text-sm font-semibold transition-colors cursor-pointer"
            >
              <RefreshCw className="w-4 h-4" />
              <span>Tải lại trang</span>
            </button>
          </div>
        </div>
      </div>
    );
  }
}
