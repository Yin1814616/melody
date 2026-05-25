import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/lib/auth';
import { Mail, Lock, User, ArrowRight, AlertCircle, CheckCircle } from 'lucide-react';

type AuthMode = 'login' | 'register' | 'reset';

export default function Auth() {
  const navigate = useNavigate();
  const { signIn, signUp, resetPassword, isConfigured } = useAuth();
  const [mode, setMode] = useState<AuthMode>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [username, setUsername] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      if (mode === 'login') {
        const { error } = await signIn(email, password);
        if (error) {
          setError(error.message);
        } else {
          navigate('/');
        }
      } else if (mode === 'register') {
        if (!username.trim()) {
          setError('请输入用户名');
          setLoading(false);
          return;
        }
        if (password.length < 6) {
          setError('密码至少6位');
          setLoading(false);
          return;
        }
        const { error } = await signUp(email, password, username);
        if (error) {
          setError(error.message);
        } else {
          setSuccess('注册成功！请查收邮箱验证链接');
        }
      } else if (mode === 'reset') {
        const { error } = await resetPassword(email);
        if (error) {
          setError(error.message);
        } else {
          setSuccess('重置密码邮件已发送，请查收邮箱');
        }
      }
    } catch {
      setError('网络错误，请稍后重试');
    } finally {
      setLoading(false);
    }
  };

  // Supabase未配置时显示提示
  if (!isConfigured) {
    return (
      <div className="h-screen bg-[#0d0f14] text-[#f0f4fa] flex items-center justify-center px-6">
        <div className="max-w-md w-full text-center">
          <div className="w-16 h-16 rounded-2xl mx-auto mb-6 flex items-center justify-center"
            style={{ background: 'rgba(255,107,157,0.15)', border: '1px solid rgba(255,107,157,0.3)' }}
          >
            <AlertCircle size={32} style={{ color: '#ff6b9d' }} />
          </div>
          <h1 className="text-2xl font-black tracking-wider mb-3">离线模式</h1>
          <p className="text-sm leading-relaxed mb-6" style={{ color: 'rgba(255,255,255,0.6)' }}>
            Supabase 尚未配置，当前以离线模式运行。<br />
            游戏数据仅保存在本地浏览器中。
          </p>
          <div className="text-left rounded-xl p-4 mb-6" style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}>
            <p className="text-xs font-bold mb-2" style={{ color: 'rgba(255,255,255,0.7)' }}>配置步骤：</p>
            <ol className="text-xs space-y-1.5" style={{ color: 'rgba(255,255,255,0.5)' }}>
              <li>1. 在 <span style={{ color: '#ff6b9d' }}>supabase.com</span> 创建项目</li>
              <li>2. 复制 Project URL 和 anon public key</li>
              <li>3. 填入项目根目录 <span style={{ color: '#ff6b9d' }}>.env</span> 文件</li>
              <li>4. 重启开发服务器</li>
            </ol>
          </div>
          <button
            onClick={() => navigate('/')}
            className="w-full py-3.5 rounded-xl font-bold text-sm tracking-wider transition-all duration-200 hover:scale-[1.01] active:scale-[0.99]"
            style={{ background: '#ff6b9d', color: '#fff', minHeight: '48px' }}
          >
            进入离线模式
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen bg-[#0d0f14] text-[#f0f4fa] flex items-center justify-center px-6">
      <div className="max-w-md w-full">
        {/* Logo / 标题 */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-black tracking-wider mb-2" style={{ color: '#ff6b9d' }}>
            MELODY
          </h1>
          <p className="text-sm font-medium" style={{ color: 'rgba(255,255,255,0.5)' }}>
            {mode === 'login' ? '登录你的账号' : mode === 'register' ? '创建新账号' : '重置密码'}
          </p>
        </div>

        {/* 表单 */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* 用户名（仅注册） */}
          {mode === 'register' && (
            <div className="relative">
              <User size={16} className="absolute left-4 top-1/2 -translate-y-1/2" style={{ color: 'rgba(255,255,255,0.3)' }} />
              <input
                type="text"
                placeholder="用户名"
                value={username}
                onChange={e => setUsername(e.target.value)}
                className="w-full pl-11 pr-4 py-3.5 rounded-xl text-sm font-medium outline-none transition-all duration-200"
                style={{
                  background: 'rgba(255,255,255,0.06)',
                  border: '1px solid rgba(255,255,255,0.1)',
                  color: '#fff',
                  minHeight: '48px',
                }}
              />
            </div>
          )}

          {/* 邮箱 */}
          <div className="relative">
            <Mail size={16} className="absolute left-4 top-1/2 -translate-y-1/2" style={{ color: 'rgba(255,255,255,0.3)' }} />
            <input
              type="email"
              placeholder="邮箱"
              value={email}
              onChange={e => setEmail(e.target.value)}
              required
              className="w-full pl-11 pr-4 py-3.5 rounded-xl text-sm font-medium outline-none transition-all duration-200"
              style={{
                background: 'rgba(255,255,255,0.06)',
                border: '1px solid rgba(255,255,255,0.1)',
                color: '#fff',
                minHeight: '48px',
              }}
            />
          </div>

          {/* 密码（非重置模式） */}
          {mode !== 'reset' && (
            <div className="relative">
              <Lock size={16} className="absolute left-4 top-1/2 -translate-y-1/2" style={{ color: 'rgba(255,255,255,0.3)' }} />
              <input
                type="password"
                placeholder="密码"
                value={password}
                onChange={e => setPassword(e.target.value)}
                required
                className="w-full pl-11 pr-4 py-3.5 rounded-xl text-sm font-medium outline-none transition-all duration-200"
                style={{
                  background: 'rgba(255,255,255,0.06)',
                  border: '1px solid rgba(255,255,255,0.1)',
                  color: '#fff',
                  minHeight: '48px',
                }}
              />
            </div>
          )}

          {/* 错误提示 */}
          {error && (
            <div className="flex items-center gap-2 px-4 py-3 rounded-xl" style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.2)' }}>
              <AlertCircle size={14} style={{ color: '#ef4444' }} />
              <span className="text-xs font-medium" style={{ color: '#ef4444' }}>{error}</span>
            </div>
          )}

          {/* 成功提示 */}
          {success && (
            <div className="flex items-center gap-2 px-4 py-3 rounded-xl" style={{ background: 'rgba(34,197,94,0.1)', border: '1px solid rgba(34,197,94,0.2)' }}>
              <CheckCircle size={14} style={{ color: '#22c55e' }} />
              <span className="text-xs font-medium" style={{ color: '#22c55e' }}>{success}</span>
            </div>
          )}

          {/* 提交按钮 */}
          <button
            type="submit"
            disabled={loading}
            className="w-full flex items-center justify-center gap-2 py-3.5 rounded-xl font-bold text-sm tracking-wider transition-all duration-200 hover:scale-[1.01] active:scale-[0.99] disabled:opacity-50"
            style={{ background: '#ff6b9d', color: '#fff', minHeight: '48px' }}
          >
            {loading ? (
              <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              <>
                {mode === 'login' ? '登录' : mode === 'register' ? '注册' : '发送重置邮件'}
                <ArrowRight size={16} />
              </>
            )}
          </button>
        </form>

        {/* 切换模式 */}
        <div className="mt-6 text-center space-y-2">
          {mode === 'login' && (
            <>
              <button
                onClick={() => { setMode('register'); setError(''); setSuccess(''); }}
                className="text-xs font-medium transition-colors"
                style={{ color: 'rgba(255,255,255,0.5)' }}
              >
                没有账号？<span style={{ color: '#ff6b9d' }}>注册</span>
              </button>
              <br />
              <button
                onClick={() => { setMode('reset'); setError(''); setSuccess(''); }}
                className="text-xs font-medium transition-colors"
                style={{ color: 'rgba(255,255,255,0.4)' }}
              >
                忘记密码？
              </button>
            </>
          )}
          {mode === 'register' && (
            <button
              onClick={() => { setMode('login'); setError(''); setSuccess(''); }}
              className="text-xs font-medium transition-colors"
              style={{ color: 'rgba(255,255,255,0.5)' }}
            >
              已有账号？<span style={{ color: '#ff6b9d' }}>登录</span>
            </button>
          )}
          {mode === 'reset' && (
            <button
              onClick={() => { setMode('login'); setError(''); setSuccess(''); }}
              className="text-xs font-medium transition-colors"
              style={{ color: 'rgba(255,255,255,0.5)' }}
            >
              <span style={{ color: '#ff6b9d' }}>返回登录</span>
            </button>
          )}
        </div>

        {/* 离线入口 */}
        <div className="mt-8 text-center">
          <button
            onClick={() => navigate('/')}
            className="text-xs font-medium transition-colors"
            style={{ color: 'rgba(255,255,255,0.3)' }}
          >
            跳过，以离线模式进入 →
          </button>
        </div>
      </div>
    </div>
  );
}
