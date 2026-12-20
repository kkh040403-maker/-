import React, { useState, useEffect } from 'react';
import { PageTab } from '../types';
import { useLanguage } from '../lib/i18n';
import { ArrowUp } from 'lucide-react';

interface FooterProps {
  onSelectTab: (tab: PageTab) => void;
  isAdmin: boolean;
}

export const Footer: React.FC<FooterProps> = ({ onSelectTab, isAdmin }) => {
  const [timeStr, setTimeStr] = useState('');
  const { t } = useLanguage();

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setTimeStr(
        now.toLocaleTimeString('en-US', {
          hour12: false,
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
          timeZone: 'Asia/Seoul',
        }) + ' KST'
      );
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="border-t border-[#E5E5E5] bg-[#FAFAFA] text-[#52525B] transition-colors">
      <div className="mx-auto max-w-7xl px-6 py-16 lg:px-12">
        <div className="grid grid-cols-1 gap-12 md:grid-cols-4 lg:gap-16">
          {/* Col 1: Identity */}
          <div className="md:col-span-2">
            <h3 className="text-sm font-bold tracking-[0.25em] text-[#111111]">
              PORTFOLIO
            </h3>
            <p className="mt-4 max-w-md text-xs leading-relaxed text-[#52525B]">
              {t.footer.archiveDesc}
            </p>
            <div className="mt-6 flex items-center gap-4 text-xs font-medium text-[#71717A]">
              <span>SEOUL 37°33&apos;N 126°58&apos;E</span>
              <span>•</span>
              <span>{timeStr || 'LIVE ARCHIVE'}</span>
            </div>
          </div>

          {/* Col 2: Navigation Index */}
          <div>
            <h4 className="text-xs uppercase tracking-wider font-semibold text-[#111111]">
              Index
            </h4>
            <ul className="mt-4 space-y-2.5 text-xs">
              <li>
                <button
                  onClick={() => onSelectTab('HOME')}
                  className="hover:text-[#111111] transition-colors"
                >
                  01 / {t.nav.home}
                </button>
              </li>
              <li>
                <button
                  onClick={() => onSelectTab('VIDEO')}
                  className="hover:text-[#111111] transition-colors"
                >
                  02 / {t.nav.video}
                </button>
              </li>
              <li>
                <button
                  onClick={() => onSelectTab('PLANNING')}
                  className="hover:text-[#111111] transition-colors"
                >
                  03 / {t.nav.planning}
                </button>
              </li>
              <li>
                <button
                  onClick={() => onSelectTab('PHOTO')}
                  className="hover:text-[#111111] transition-colors"
                >
                  04 / {t.nav.photo}
                </button>
              </li>
              <li>
                <button
                  onClick={() => onSelectTab('ABOUT')}
                  className="hover:text-[#111111] transition-colors"
                >
                  05 / {t.nav.about}
                </button>
              </li>
            </ul>
          </div>

          {/* Col 3: System & Admin */}
          <div>
            <h4 className="text-xs uppercase tracking-wider font-semibold text-[#111111]">
              System
            </h4>
            <ul className="mt-4 space-y-2.5 text-xs">
              <li>
                <button
                  onClick={() => onSelectTab('ADMIN')}
                  className="hover:text-[#111111] transition-colors flex items-center gap-1.5"
                >
                  <span>{isAdmin ? t.nav.adminActive : t.nav.adminAccess}</span>
                </button>
              </li>
              <li className="text-[#71717A]">
                ENCODING: 4K DCI / RAW
              </li>
              <li className="text-[#71717A]">
                STORAGE: FIRESTORE &amp; STORAGE
              </li>
              <li>
                <button
                  onClick={scrollToTop}
                  className="mt-2 flex items-center gap-1.5 text-xs font-medium text-[#111111] hover:opacity-70 transition-opacity"
                >
                  <ArrowUp className="h-3.5 w-3.5" />
                  <span>{t.nav.home === '홈' ? '맨 위로 이동' : 'BACK TO TOP'}</span>
                </button>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom copyright */}
        <div className="mt-16 flex flex-col items-center justify-between gap-4 border-t border-[#E5E5E5] pt-8 text-[11px] font-medium text-[#71717A] sm:flex-row">
          <div>© {new Date().getFullYear()} PORTFOLIO ARCHIVE. ALL RIGHTS RESERVED.</div>
          <div>MINIMALIST DIGITAL ARCHIVE PLATFORM</div>
        </div>
      </div>
    </footer>
  );
};
