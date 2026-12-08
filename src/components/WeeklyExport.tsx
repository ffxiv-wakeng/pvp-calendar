import { useMemo } from 'react';
import { format, startOfWeek, addDays } from 'date-fns';
import { QRCodeSVG } from 'qrcode.react';
import { getFrontlineMapForDate } from '@/lib/rotation';
import { getDateFnsLocale, isCjkLanguage } from '@/lib/i18n';
import { useSettingsContext } from '@/contexts/useSettingsContext';
import { MapCard } from '@/components/MapCard';
import { cn } from '@/lib/utils';

interface WeeklyExportProps {
  id?: string;
  className?: string;
}

export function WeeklyExport({ id, className }: WeeklyExportProps) {
  const { language, t, timezone, activeTime } = useSettingsContext();
  const locale = getDateFnsLocale(language);

  const weekData = useMemo(() => {
    const today = new Date();
    const monday = startOfWeek(today, { weekStartsOn: 1 });

    return Array.from({ length: 7 }).map((_, i) => {
      const date = addDays(monday, i);
      const { snapshotMap } = getFrontlineMapForDate(date, timezone, activeTime);

      // 按各语言习惯格式化月日，避免不必要的前导零
      let dateStr = '';
      if (isCjkLanguage(language)) {
        dateStr = `${date.getMonth() + 1}月${date.getDate()}日`;
      } else if (language === 'de') {
        dateStr = format(date, 'd. MMM', { locale });
      } else if (language === 'fr') {
        dateStr = format(date, 'd MMM', { locale });
      } else {
        dateStr = format(date, 'MMM d', { locale });
      }

      return {
        date,
        mapId: snapshotMap,
        dayName: format(date, 'EEE', { locale }),
        dateStr,
      };
    });
  }, [language, timezone, activeTime, locale]);

  const weekRange = `${format(weekData[0].date, 'yyyy.MM.dd')} - ${format(weekData[6].date, 'MM.dd')}`;

  return (
    <div
      id={id}
      className={cn(
        "w-[500px] bg-background text-foreground p-6 flex flex-col gap-4 font-sans relative overflow-hidden border border-border shadow-2xl",
        className
      )}
      style={{
        minHeight: '800px',
      }}
    >
      {/* Decorative backgrounds - adjusted for theme visibility */}
      <div className="absolute top-0 right-0 w-48 h-48 bg-primary/10 rounded-full blur-[80px] -mr-24 -mt-24" />
      <div className="absolute bottom-0 left-0 w-48 h-48 bg-accent/10 rounded-full blur-[80px] -ml-24 -mb-24" />

      {/* Header */}
      <div className="relative z-10 flex flex-col gap-1 border-b border-border pb-4">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg flex items-center justify-center shadow-md overflow-hidden">
            <img src="./logo.png" alt="Logo" className="w-full h-full object-contain" />
          </div>
          <div className="min-w-0">
            <h1 className="text-xl font-bold tracking-tight leading-tight">
              {t.weeklyRotation}
            </h1>
            <p className="text-[10px] text-muted-foreground font-semibold tracking-widest uppercase mt-0.5">
              {weekRange}
            </p>
          </div>
        </div>
      </div>

      {/* Content Grid (Unified Table) */}
      <div className="relative z-10 flex flex-col border border-border bg-card rounded-xl overflow-hidden shadow-sm divide-y divide-border/50">
        {weekData.map((item, idx) => (
          <div
            key={idx}
            className="flex items-stretch gap-3 p-3"
          >
            {/* Left: Date info */}
            <div className="flex flex-col justify-center w-24 shrink-0 border-r border-border/50 pr-3">
              <span className="text-[10px] font-bold uppercase tracking-wider text-primary whitespace-nowrap">
                {item.dayName}
              </span>
              <span className="text-base font-bold tabular-nums leading-none mt-0.5 whitespace-nowrap">
                {item.dateStr}
              </span>
            </div>

            {/* Middle: Map Image */}
            <div className="flex-1 min-w-0 rounded-lg overflow-hidden h-14 shadow-sm relative border border-border/30">
              <MapCard
                size="sm"
                mapId={item.mapId}
                eager
                className="w-full h-full max-w-none border-0 rounded-none"
                showName={false}
              />
              <div className="absolute inset-0 bg-gradient-to-r from-black/75 via-black/40 to-transparent" />
              <div className="absolute inset-y-0 left-3 right-3 flex items-center">
                <span className="text-white font-semibold text-sm drop-shadow-md line-clamp-2 leading-snug">
                  {t.maps[item.mapId]}
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Footer */}
      <div className="relative z-10 mt-auto pt-4 border-t border-border flex items-center justify-between">
        <div className="flex flex-col gap-0.5">
          <div className="flex items-center gap-1.5 text-foreground">
            <span className="text-base font-bold tracking-tight">{t.appTitle}</span>
          </div>
          <p className="text-[10px] text-muted-foreground max-w-[320px] leading-snug mt-0.5">
            {t.appDescription}
          </p>
          <p className="text-[9px] text-primary font-medium mt-1.5 opacity-80">
            pvpc.nbb.fan
          </p>
        </div>
        <div className="bg-white p-1.5 rounded-lg border border-border shadow-md">
          <QRCodeSVG value="https://pvpc.nbb.fan" size={60} level="H" />
        </div>
      </div>
    </div>
  );
}
