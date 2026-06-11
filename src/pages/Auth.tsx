import { useState, useEffect } from 'react';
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
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setReady(true), 300);
    return () => clearTimeout(timer);
  }, []);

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
      <div className="min-h-screen text-[#f0f4fa] overflow-hidden relative">
        {/* Background layers */}
        <div className="absolute inset-0">
          <div className="absolute inset-0" style={{
            background: 'radial-gradient(ellipse at 35% 35%, #4a5568 0%, #3a3f4a 60%, #353a44 100%)',
          }} />
          {/* Light effects */}
          <div
            className="absolute inset-0 transition-opacity duration-[2000ms]"
            style={{ opacity: ready ? 1 : 0 }}
          >
            <div className="absolute top-[5%] left-[5%] w-[600px] h-[600px] rounded-full animate-breathe"
              style={{ background: 'radial-gradient(circle, rgba(255,107,157,0.12) 0%, transparent 70%)' }} />
            <div className="absolute top-[30%] left-[40%] w-[500px] h-[500px] rounded-full animate-breathe"
              style={{ background: 'radial-gradient(circle, rgba(124,92,191,0.1) 0%, transparent 70%)', animationDelay: '1.5s' }} />
            <div className="absolute bottom-[10%] right-[30%] w-[400px] h-[400px] rounded-full animate-breathe"
              style={{ background: 'radial-gradient(circle, rgba(96,165,250,0.08) 0%, transparent 70%)', animationDelay: '3s' }} />
          </div>
          {/* Particles */}
          <div className="absolute inset-0 overflow-hidden pointer-events-none">
            {Array.from({ length: 50 }).map((_, i) => (
              <div
                key={i}
                className="absolute animate-float"
                style={{
                  width: `${1 + Math.random() * 4}px`,
                  height: `${1 + Math.random() * 4}px`,
                  left: `${Math.random() * 100}%`,
                  top: `${100 + Math.random() * 20}%`,
                  animationDelay: `${Math.random() * 12}s`,
                  animationDuration: `${8 + Math.random() * 18}s`,
                  backgroundColor: ['#ff6b9d', '#7c5cbf', '#60a5fa', '#4ade80', '#fbbf24', '#f87171'][i % 6],
                  borderRadius: i % 4 === 0 ? '50%' : i % 4 === 1 ? '1px' : i % 4 === 2 ? '30%' : '0',
                  opacity: 0.3,
                }}
              />
            ))}
          </div>
          {/* Background image */}
          <div
            className="absolute inset-0 transition-opacity duration-[2000ms]"
            style={{
              opacity: ready ? 0.35 : 0,
              backgroundImage: `url('/images/Phigros_Resource-main/Phigros_Resource-main/ILLUSTRATION/雪降り雪が降っている.AiSSw夜輪ft結月ゆかり.png')`,
              backgroundSize: 'cover',
              backgroundPosition: 'center',
              filter: 'blur(5px)',
            }}
          />
        </div>
        
        <div className="relative min-h-screen flex items-center justify-center px-6">
          <div className="max-w-md w-full text-center">
            <div className="w-20 h-20 rounded-2xl mx-auto mb-6 flex items-center justify-center"
              style={{ background: 'rgba(255,107,157,0.15)', border: '1px solid rgba(255,107,157,0.3)' }}
            >
              <AlertCircle size={40} style={{ color: '#ff6b9d' }} />
            </div>
            <h1 className="text-3xl font-black tracking-wider mb-3">离线模式</h1>
            <p className="text-base leading-relaxed mb-6" style={{ color: 'rgba(255,255,255,0.7)' }}>
              Supabase 尚未配置，当前以离线模式运行。<br />
              游戏数据仅保存在本地浏览器中。
            </p>
            <div className="text-left rounded-xl p-5 mb-6" style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)' }}>
              <p className="text-sm font-bold mb-2" style={{ color: 'rgba(255,255,255,0.8)' }}>配置步骤：</p>
              <ol className="text-sm space-y-2" style={{ color: 'rgba(255,255,255,0.6)' }}>
                <li>1. 在 <span style={{ color: '#ff6b9d' }}>supabase.com</span> 创建项目</li>
                <li>2. 复制 Project URL 和 anon public key</li>
                <li>3. 填入项目根目录 <span style={{ color: '#ff6b9d' }}>.env</span> 文件</li>
                <li>4. 重启开发服务器</li>
              </ol>
            </div>
            <button
              onClick={() => navigate('/')}
              className="w-full py-4 rounded-xl font-bold text-base tracking-wider transition-all duration-200 hover:scale-[1.01] active:scale-[0.99]"
              style={{ background: '#ff6b9d', color: '#fff', minHeight: '52px' }}
            >
              进入离线模式
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen text-[#f0f4fa] overflow-hidden relative">
      {/* Background layers */}
      <div className="absolute inset-0">
        <div className="absolute inset-0" style={{
          background: 'radial-gradient(ellipse at 35% 35%, #4a5568 0%, #3a3f4a 60%, #353a44 100%)',
        }} />
        {/* Light effects */}
        <div
          className="absolute inset-0 transition-opacity duration-[2000ms]"
          style={{ opacity: ready ? 1 : 0 }}
        >
          <div className="absolute top-[5%] left-[5%] w-[600px] h-[600px] rounded-full animate-breathe"
            style={{ background: 'radial-gradient(circle, rgba(255,107,157,0.12) 0%, transparent 70%)' }} />
          <div className="absolute top-[30%] left-[40%] w-[500px] h-[500px] rounded-full animate-breathe"
            style={{ background: 'radial-gradient(circle, rgba(124,92,191,0.1) 0%, transparent 70%)', animationDelay: '1.5s' }} />
          <div className="absolute bottom-[10%] right-[30%] w-[400px] h-[400px] rounded-full animate-breathe"
            style={{ background: 'radial-gradient(circle, rgba(96,165,250,0.08) 0%, transparent 70%)', animationDelay: '3s' }} />
        </div>
        {/* Particles */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          {Array.from({ length: 50 }).map((_, i) => (
            <div
              key={i}
              className="absolute animate-float"
              style={{
                width: `${1 + Math.random() * 4}px`,
                height: `${1 + Math.random() * 4}px`,
                left: `${Math.random() * 100}%`,
                top: `${100 + Math.random() * 20}%`,
                animationDelay: `${Math.random() * 12}s`,
                animationDuration: `${8 + Math.random() * 18}s`,
                backgroundColor: ['#ff6b9d', '#7c5cbf', '#60a5fa', '#4ade80', '#fbbf24', '#f87171'][i % 6],
                borderRadius: i % 4 === 0 ? '50%' : i % 4 === 1 ? '1px' : i % 4 === 2 ? '30%' : '0',
                opacity: 0.3,
              }}
            />
          ))}
        </div>
        {/* Background image */}
        <div
          className="absolute inset-0 transition-opacity duration-[2000ms]"
          style={{
            opacity: ready ? 0.35 : 0,
            backgroundImage: `url('/images/Phigros_Resource-main/Phigros_Resource-main/ILLUSTRATION/黄金之城GOLDTOWN.Memme.png')`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            filter: 'blur(5px)',
          }}
        />
      </div>

      <div className="relative min-h-screen flex items-center justify-center px-6">
        <div className="max-w-md w-full">
          {/* Logo / Title */}
          <div className="text-center mb-10">
            <h1 className="text-4xl font-black tracking-wider mb-3" style={{ color: '#ff6b9d' }}>
              MELODY
            </h1>
            <p className="text-base font-medium" style={{ color: 'rgba(255,255,255,0.6)' }}>
              {mode === 'login' ? '登录你的账号' : mode === 'register' ? '创建新账号' : '重置密码'}
            </p>
          </div>

          {/* Form container */}
          <div
            className="rounded-2xl p-6"
            style={{
              background: 'rgba(255,255,255,0.08)',
              border: '1px solid rgba(255,255,255,0.08)',
            }}
          >
            <form onSubmit={handleSubmit} className="space-y-5">
              {/* Username (register only) */}
              {mode === 'register' && (
                <div className="relative">
                  <User size={18} className="absolute left-5 top-1/2 -translate-y-1/2" style={{ color: 'rgba(255,255,255,0.4)' }} />
                  <input
                    type="text"
                    placeholder="用户名"
                    value={username}
                    onChange={e => setUsername(e.target.value)}
                    autoComplete="username"
                    autoCapitalize="none"
                    autoCorrect="off"
                    spellCheck={false}
                    enterKeyHint="next"
                    className="w-full pl-12 pr-5 py-4 rounded-xl font-medium outline-none transition-all duration-200"
                    style={{
                      background: 'rgba(255,255,255,0.06)',
                      border: '1px solid rgba(255,255,255,0.12)',
                      color: '#fff',
                      fontSize: '16px',
                      minHeight: '52px',
                      userSelect: 'text',
                      WebkitUserSelect: 'text',
                    }}
                  />
                </div>
              )}

              {/* Email */}
              <div className="relative">
                <Mail size={18} className="absolute left-5 top-1/2 -translate-y-1/2" style={{ color: 'rgba(255,255,255,0.4)' }} />
                <input
                  type="email"
                  placeholder="邮箱"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  autoComplete="email"
                  autoCapitalize="none"
                  autoCorrect="off"
                  spellCheck={false}
                  enterKeyHint="next"
                  required
                  className="w-full pl-12 pr-5 py-4 rounded-xl font-medium outline-none transition-all duration-200"
                  style={{
                    background: 'rgba(255,255,255,0.06)',
                    border: '1px solid rgba(255,255,255,0.12)',
                    color: '#fff',
                    fontSize: '16px',
                    minHeight: '52px',
                    userSelect: 'text',
                    WebkitUserSelect: 'text',
                  }}
                />
              </div>

              {/* Password (not reset mode) */}
              {mode !== 'reset' && (
                <div className="relative">
                  <Lock size={18} className="absolute left-5 top-1/2 -translate-y-1/2" style={{ color: 'rgba(255,255,255,0.4)' }} />
                  <input
                    type="password"
                    placeholder="密码"
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                    autoCapitalize="none"
                    autoCorrect="off"
                    spellCheck={false}
                    enterKeyHint="go"
                    required
                    className="w-full pl-12 pr-5 py-4 rounded-xl font-medium outline-none transition-all duration-200"
                    style={{
                      background: 'rgba(255,255,255,0.06)',
                      border: '1px solid rgba(255,255,255,0.12)',
                      color: '#fff',
                      fontSize: '16px',
                      minHeight: '52px',
                      userSelect: 'text',
                      WebkitUserSelect: 'text',
                    }}
                  />
                </div>
              )}

              {/* Error message */}
              {error && (
                <div className="flex items-center gap-3 px-4 py-3.5 rounded-xl" style={{ background: 'rgba(239,68,68,0.12)', border: '1px solid rgba(239,68,68,0.25)' }}>
                  <AlertCircle size={16} style={{ color: '#ef4444' }} />
                  <span className="text-sm font-medium" style={{ color: '#ef4444' }}>{error}</span>
                </div>
              )}

              {/* Success message */}
              {success && (
                <div className="flex items-center gap-3 px-4 py-3.5 rounded-xl" style={{ background: 'rgba(34,197,94,0.12)', border: '1px solid rgba(34,197,94,0.25)' }}>
                  <CheckCircle size={16} style={{ color: '#22c55e' }} />
                  <span className="text-sm font-medium" style={{ color: '#22c55e' }}>{success}</span>
                </div>
              )}

              {/* Submit button */}
              <button
                type="submit"
                disabled={loading}
                className="w-full flex items-center justify-center gap-2 py-4 rounded-xl font-bold text-base tracking-wider transition-all duration-200 hover:scale-[1.01] active:scale-[0.99] disabled:opacity-50"
                style={{ background: '#ff6b9d', color: '#fff', minHeight: '52px' }}
              >
                {loading ? (
                  <div className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <>
                    {mode === 'login' ? '登录' : mode === 'register' ? '注册' : '发送重置邮件'}
                    <ArrowRight size={18} />
                  </>
                )}
              </button>
            </form>

            {/* Mode switch */}
            <div className="mt-6 text-center space-y-2">
              {mode === 'login' && (
                <>
                  <button
                    onClick={() => { setMode('register'); setError(''); setSuccess(''); }}
                    className="text-sm font-medium transition-colors"
                    style={{ color: 'rgba(255,255,255,0.6)' }}
                  >
                    没有账号？<span style={{ color: '#ff6b9d' }}>注册</span>
                  </button>
                  <br />
                  <button
                    onClick={() => { setMode('reset'); setError(''); setSuccess(''); }}
                    className="text-sm font-medium transition-colors"
                    style={{ color: 'rgba(255,255,255,0.5)' }}
                  >
                    忘记密码？
                  </button>
                </>
              )}
              {mode === 'register' && (
                <button
                  onClick={() => { setMode('login'); setError(''); setSuccess(''); }}
                  className="text-sm font-medium transition-colors"
                  style={{ color: 'rgba(255,255,255,0.6)' }}
                >
                  已有账号？<span style={{ color: '#ff6b9d' }}>登录</span>
                </button>
              )}
              {mode === 'reset' && (
                <button
                  onClick={() => { setMode('login'); setError(''); setSuccess(''); }}
                  className="text-sm font-medium transition-colors"
                  style={{ color: 'rgba(255,255,255,0.6)' }}
                >
                  <span style={{ color: '#ff6b9d' }}>返回登录</span>
                </button>
              )}
            </div>
          </div>

          {/* Offline entry */}
          <div className="mt-6 text-center">
            <button
              onClick={() => navigate('/')}
              className="text-sm font-medium transition-colors"
              style={{ color: 'rgba(255,255,255,0.4)' }}
            >
              跳过，以离线模式进入 →
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
