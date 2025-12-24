import React, { useState } from 'react';
import { User } from '../types';
import { findUserByNickname, saveUser, setCurrentUser } from '../utils/storage';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Logo } from './Logo';

interface LoginProps {
  onLogin: (user: User) => void;
}

export function Login({ onLogin }: LoginProps) {
  const [nickname, setNickname] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [isAdminMode, setIsAdminMode] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!nickname.trim()) {
      setError('닉네임을 입력해주세요.');
      return;
    }

    if (nickname.trim().length < 2) {
      setError('닉네임은 최소 2글자 이상이어야 합니다.');
      return;
    }

    // 관리자 모드일 때 비밀번호 확인
    if (isAdminMode) {
      if (password !== 'misqbest') {
        setError('관리자 비밀번호가 올바르지 않습니다.');
        return;
      }
    }

    setLoading(true);

    try {
      // 기존 유저 찾기 또는 새로 생성
      let user = await findUserByNickname(nickname.trim());
      
      if (!user) {
        // 새 유저 생성
        user = {
          id: `user_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
          nickname: nickname.trim(),
          interestedTags: [],
          createdAt: new Date().toISOString(),
          isAdmin: isAdminMode, // 관리자 모드일 때만 true
        };
        await saveUser(user);
      } else {
        // 기존 유저 - isAdmin 상태 업데이트
        if (isAdminMode) {
          // 관리자 모드로 로그인 시 관리자로 업데이트
          user = { ...user, isAdmin: true };
          await saveUser(user);
        } else {
          // 일반 모드로 로그인 시 일반 유저로 유지 (isAdmin이 이미 false이거나 undefined면 그대로)
          // 명시적으로 false 설정하지 않음 (이미 관리자인 유저가 일반 모드로 로그인할 수 없도록)
          if (user.isAdmin) {
            setError('이 계정은 관리자 모드로만 로그인할 수 있습니다.');
            setLoading(false);
            return;
          }
        }
      }

      setCurrentUser(user);
      onLogin(user);
    } catch (err) {
      setError('로그인 중 오류가 발생했습니다.');
      console.error('Login error:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-100 via-indigo-50 to-blue-100 p-4">
      <Card className="w-full max-w-md shadow-xl border-indigo-100">
        <CardHeader className="text-center space-y-4">
          <div className="flex justify-center">
            <Logo size={64} />
          </div>
          <CardTitle className="text-indigo-900">MeetHub</CardTitle>
          <CardDescription>
            익명으로 질문하고 답변하며 서로 성장하는 공간
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleLogin} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="nickname">닉네임</Label>
              <Input
                id="nickname"
                type="text"
                placeholder="닉네임을 입력하세요"
                value={nickname}
                onChange={(e) => {
                  setNickname(e.target.value);
                  setError('');
                }}
                className="w-full border-indigo-200 focus:ring-indigo-500"
              />
            </div>

            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="adminMode"
                checked={isAdminMode}
                onChange={(e) => {
                  setIsAdminMode(e.target.checked);
                  setError('');
                  setPassword('');
                }}
                className="w-4 h-4 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500"
              />
              <Label htmlFor="adminMode" className="cursor-pointer">관리자 모드</Label>
            </div>

            {isAdminMode && (
              <div className="space-y-2">
                <Label htmlFor="password">관리자 비밀번호</Label>
                <Input
                  id="password"
                  type="password"
                  placeholder="관리자 비밀번호를 입력하세요"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    setError('');
                  }}
                  className="w-full border-indigo-200 focus:ring-indigo-500"
                />
              </div>
            )}

            {error && (
              <p className="text-red-500 text-sm">{error}</p>
            )}

            <Button type="submit" className="w-full bg-indigo-600 hover:bg-indigo-700" disabled={loading}>
              {loading ? '로그인 중...' : '로그인'}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}