import React, { useState } from 'react';
import { PageTab } from '../types';
import { useLanguage } from '../lib/i18n';
import { Lock, Unlock, Menu, X, ArrowUpRight, LogOut, Globe } from 'lucide-react';

interface HeaderProps {
  currentTab: PageTab;
  onSelectTab: (tab: PageTab) => void;
  isAdmin: boolean;
  totalItems?: number;
  onLogout?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentTab,
  onSelectTab,
  isAdmin,
  onLogout,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { language, setLanguage, t } = useLanguage();

  // 5 primary public navigation tabs
  const navItems: { tab: PageTab; label: string }[] = [
    { tab: 'HOME', label: t.nav.home },
    { tab: 'VIDEO', label: t.nav.video },
    { tab: 'PLANNING', label: t.nav.planning },
    { tab: 'PHOTO', label: t.nav.photo },
    { tab: 'ABOUT', label: t.nav.about },
  ];

  const handleNav = (tab: PageTab) => {
    onSelectTab(tab);
    setMobileMenuOpen(false);
  };

  const handleLogoutClick = () => {
    if (onLogout) {
      onLogout();
    }
    if (currentTab === 'ADMIN') {
      handleNav('HOME');
    }
    setMobileMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 w-full border-b border-[#E5E5E5] bg-white/95 backdrop-blur-md transition-colors">
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-6 lg:px-12">
        {/* Brand Logo */}
        <button
          onClick={() => handleNav('HOME')}
          className="group flex items-center text-left focus:outline-none"
        >
          <span className="text-xl font-bold font-display tracking-widest text-[#111111] transition-opacity group-hover:opacity-70">
            PORTFOLIO
          </span>
        </button>

        {/* Desktop Primary Navigation */}
        <nav className="hidden items-center gap-10 md:flex">
          {navItems.map((item) => {
            const isActive = currentTab === item.tab;
            return (
              <button
                key={item.tab}
                onClick={() => handleNav(item.tab)}
                className={`relative py-1 text-xs font-semibold tracking-wide transition-colors ${
                  isActive ? 'text-[#111111]' : 'text-[#666666] hover:text-[#111111]'
                }`}
              >
                {item.label}
                {isActive && (
                  <span className="absolute bottom-0 left-0 h-[1.5px] w-full bg-[#111111] transition-all" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Desktop Admin & Logout Controls */}
        <div className="hidden items-center gap-3.5 md:flex">
          {/* Minimalist Language Switcher */}
          <div className="flex items-center rounded-xs border border-[#E4E4E7] bg-[#F4F4F5] p-0.5 text-[11px] font-medium">
            <button
              onClick={() => setLanguage('ko')}
              className={`px-2.5 py-1 rounded-xs transition-all ${
                language === 'ko'
                  ? 'bg-[#111111] text-white font-semibold'
                  : 'text-[#666666] hover:text-[#111111]'
              }`}
              title="한국어로 변경"
            >
              KR
            </button>
            <button
              onClick={() => setLanguage('en')}
              className={`px-2.5 py-1 rounded-xs transition-all ${
                language === 'en'
                  ? 'bg-[#111111] text-white font-semibold'
                  : 'text-[#666666] hover:text-[#111111]'
              }`}
              title="Switch to English"
            >
              EN
            </button>
          </div>

          <button
            onClick={() => handleNav('ADMIN')}
            className={`flex items-center gap-2 rounded-xs border px-3.5 py-1.5 text-xs font-medium tracking-wide transition-all ${
              currentTab === 'ADMIN'
                ? 'border-[#111111] bg-[#111111] text-white font-semibold'
                : isAdmin
                ? 'border-[#D4D4D8] bg-[#F4F4F5] text-[#111111] hover:border-[#111111]'
                : 'border-[#E4E4E7] bg-white text-[#52525B] hover:border-[#111111] hover:text-[#111111]'
            }`}
            title="관리자 콘솔"
          >
            {isAdmin ? (
              <>
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-600" />
                <Unlock className="h-3.5 w-3.5 text-emerald-600" />
                <span>{t.nav.admin}</span>
              </>
            ) : (
              <>
                <Lock className="h-3.5 w-3.5 text-[#71717A]" />
                <span>{t.nav.admin}</span>
              </>
            )}
          </button>

          {/* Quick Logout Button when logged in */}
          {isAdmin && (
            <button
              onClick={handleLogoutClick}
              className="flex items-center gap-1.5 rounded-xs border border-[#E4E4E7] bg-white px-3 py-1.5 text-xs font-mono-archive text-[#52525B] hover:border-red-300 hover:bg-red-50 hover:text-red-700 transition-colors"
              title="관리자 로그아웃"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>{t.nav.logout}</span>
            </button>
          )}
        </div>

        {/* Mobile View Toggle and Admin/Logout Buttons */}
        <div className="flex items-center gap-2 md:hidden">
          {/* Mobile Quick Language Toggle */}
          <button
            onClick={() => setLanguage(language === 'ko' ? 'en' : 'ko')}
            className="flex items-center gap-1 rounded-xs border border-[#E4E4E7] bg-[#F4F4F5] px-2.5 py-1 text-[11px] font-mono-archive text-[#52525B]"
            title="언어 변경 (Switch Language)"
          >
            <Globe className="h-3 w-3 text-[#71717A]" />
            <span className="font-semibold text-[#111111]">{language.toUpperCase()}</span>
          </button>

          <button
            onClick={() => handleNav('ADMIN')}
            className={`p-2 transition-colors ${
              currentTab === 'ADMIN'
                ? 'text-[#111111]'
                : isAdmin
                ? 'text-emerald-600'
                : 'text-[#666666]'
            }`}
            aria-label="Admin"
            title="관리자 콘솔"
          >
            {isAdmin ? <Unlock className="h-4 w-4" /> : <Lock className="h-4 w-4" />}
          </button>

          {isAdmin && (
            <button
              onClick={handleLogoutClick}
              className="p-2 text-[#666666] hover:text-red-600 transition-colors"
              aria-label="Logout"
              title="관리자 로그아웃"
            >
              <LogOut className="h-4 w-4" />
            </button>
          )}

          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 text-[#111111] hover:opacity-70"
            aria-label="Toggle Navigation"
          >
            {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="border-b border-[#E5E5E5] bg-[#FAFAFA] px-6 py-6 md:hidden">
          <div className="flex flex-col gap-5">
            {navItems.map((item) => (
              <button
                key={item.tab}
                onClick={() => handleNav(item.tab)}
                className={`flex items-center justify-between text-left text-sm font-semibold tracking-wide ${
                  currentTab === item.tab ? 'text-[#111111]' : 'text-[#666666]'
                }`}
              >
                <span>{item.label}</span>
                <ArrowUpRight className="h-4 w-4 opacity-50" />
              </button>
            ))}

            {/* Mobile Language Switcher Row */}
            <div className="pt-4 border-t border-[#E5E5E5] flex items-center justify-between">
              <span className="text-xs font-medium text-[#666666] flex items-center gap-2">
                <Globe className="h-3.5 w-3.5" />
                LANGUAGE / 언어
              </span>
              <div className="flex items-center rounded-xs border border-[#E4E4E7] bg-white p-0.5 text-xs font-medium">
                <button
                  onClick={() => setLanguage('ko')}
                  className={`px-3 py-1 rounded-xs transition-all ${
                    language === 'ko'
                      ? 'bg-[#111111] text-white font-semibold'
                      : 'text-[#666666]'
                  }`}
                >
                  한국어
                </button>
                <button
                  onClick={() => setLanguage('en')}
                  className={`px-3 py-1 rounded-xs transition-all ${
                    language === 'en'
                      ? 'bg-[#111111] text-white font-semibold'
                      : 'text-[#666666]'
                  }`}
                >
                  English
                </button>
              </div>
            </div>

            {/* Mobile Admin & Logout Entries */}
            <div className="pt-2 border-t border-[#E5E5E5] space-y-3">
              <button
                onClick={() => handleNav('ADMIN')}
                className={`flex w-full items-center justify-between rounded-xs border px-4 py-3 text-xs font-medium tracking-wide ${
                  currentTab === 'ADMIN'
                    ? 'border-[#111111] bg-[#111111] text-white font-semibold'
                    : 'border-[#D4D4D8] bg-white text-[#111111]'
                }`}
              >
                <span className="flex items-center gap-2">
                  {isAdmin ? (
                    <>
                      <span className="h-2 w-2 rounded-full bg-emerald-600" />
                      <span>{t.nav.adminActive}</span>
                    </>
                  ) : (
                    <>
                      <Lock className="h-3.5 w-3.5 text-[#71717A]" />
                      <span>{t.nav.adminAccess}</span>
                    </>
                  )}
                </span>
                <ArrowUpRight className="h-4 w-4 opacity-50" />
              </button>

              {isAdmin && (
                <button
                  onClick={handleLogoutClick}
                  className="flex w-full items-center justify-center gap-2 rounded-xs border border-red-200 bg-red-50 px-4 py-2.5 text-xs font-medium tracking-wide text-red-700 hover:bg-red-100 transition-colors"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span>{t.nav.logout}</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
};
