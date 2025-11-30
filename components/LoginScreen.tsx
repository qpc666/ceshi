
import React, { useState } from 'react';
import { Shield, User, Lock, ArrowRight, Loader2 } from 'lucide-react';

interface LoginScreenProps {
  onLogin: () => void;
}

export const LoginScreen: React.FC<LoginScreenProps> = ({ onLogin }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    // Simulate verification delay for better UX
    setTimeout(() => {
      if (username === 'admin' && password === 'hbxfzjc1') {
        onLogin();
      } else {
        setError('账号或密码错误，请检查后重试');
        setIsLoading(false);
      }
    }, 800);
  };

  return (
    <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4 font-sans select-none draggable">
      {/* Background decoration */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none no-drag">
        <div className="absolute -top-[20%] -left-[10%] w-[50%] h-[50%] rounded-full bg-blue-200/20 blur-3xl"></div>
        <div className="absolute top-[40%] -right-[10%] w-[40%] h-[60%] rounded-full bg-indigo-200/20 blur-3xl"></div>
      </div>

      <div className="w-full max-w-md bg-white rounded-2xl shadow-2xl overflow-hidden relative z-10 animate-in fade-in zoom-in-95 duration-500 border border-white/50 no-drag">
        {/* Header Section */}
        <div className="bg-gradient-to-r from-party-700 to-party-600 p-10 text-center relative overflow-hidden">
             {/* Decorative circles */}
             <div className="absolute top-0 left-0 w-full h-full opacity-10 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-white to-transparent"></div>
             
             <div className="relative z-10 flex flex-col items-center">
                 <div className="w-20 h-20 bg-white/10 backdrop-blur-md rounded-2xl flex items-center justify-center mb-5 shadow-inner border border-white/20 transform hover:scale-105 transition-transform duration-500">
                     <Shield size={40} className="text-white drop-shadow-md" />
                 </div>
                 <h1 className="text-2xl font-bold text-white tracking-widest drop-shadow-sm">湖北总队组教处</h1>
                 <div className="w-12 h-1 bg-white/30 rounded-full my-3"></div>
                 <p className="text-red-50 text-sm opacity-90 font-medium tracking-wide">数字化档案管理系统</p>
             </div>
        </div>

        {/* Form Section */}
        <div className="p-8 bg-white">
            <form onSubmit={handleSubmit} className="space-y-5">
                <div className="space-y-1.5">
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider ml-1">管理账号</label>
                    <div className="relative group">
                        <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-party-700 transition-colors">
                            <User size={18} />
                        </div>
                        <input 
                            type="text" 
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3.5 pl-11 pr-4 text-slate-700 focus:outline-none focus:ring-2 focus:ring-party-600/10 focus:border-party-600 transition-all placeholder:text-slate-400 text-sm font-medium"
                            placeholder="请输入管理员账号"
                            autoComplete="off"
                        />
                    </div>
                </div>

                <div className="space-y-1.5">
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider ml-1">安全密码</label>
                    <div className="relative group">
                        <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-party-700 transition-colors">
                            <Lock size={18} />
                        </div>
                        <input 
                            type="password" 
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3.5 pl-11 pr-4 text-slate-700 focus:outline-none focus:ring-2 focus:ring-party-600/10 focus:border-party-600 transition-all placeholder:text-slate-400 text-sm font-medium"
                            placeholder="请输入访问密码"
                        />
                    </div>
                </div>

                {error && (
                    <div className="bg-red-50 border border-red-100 text-red-600 text-xs font-medium py-3 px-4 rounded-xl flex items-center gap-2 animate-in slide-in-from-top-1">
                        <div className="w-1.5 h-1.5 rounded-full bg-red-500 shrink-0"></div>
                        {error}
                    </div>
                )}

                <button 
                    type="submit" 
                    disabled={isLoading}
                    className="w-full bg-gradient-to-r from-party-700 to-party-600 hover:from-party-800 hover:to-party-700 text-white font-bold py-3.5 rounded-xl shadow-lg shadow-red-200 transition-all transform active:scale-[0.98] flex items-center justify-center gap-2 mt-4"
                >
                    {isLoading ? (
                        <>
                            <Loader2 size={18} className="animate-spin" />
                            <span>安全验证中...</span>
                        </>
                    ) : (
                        <>
                            <span>登录系统</span>
                            <ArrowRight size={18} />
                        </>
                    )}
                </button>
            </form>
            
            <div className="mt-8 text-center border-t border-slate-50 pt-6">
                <div className="flex items-center justify-center gap-2 text-[10px] text-slate-400 font-medium">
                    <Shield size={10} />
                    <span>内部保密系统 · 未经授权严禁访问</span>
                </div>
            </div>
        </div>
      </div>
    </div>
  );
};
