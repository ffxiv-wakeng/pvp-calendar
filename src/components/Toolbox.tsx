import { useState } from 'react';
import { Package, Calculator, Swords, Share2, Loader2, Trophy, Download } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { useSettingsContext } from '@/contexts/useSettingsContext';
import { MapCalculator } from '@/components/MapCalculator';
import { AdjustmentLookup } from '@/components/AdjustmentLookup';
import { MalmstoneCalculator } from '@/components/MalmstoneCalculator';
import { WeeklyExport } from '@/components/WeeklyExport';
import * as htmlToImage from 'html-to-image';
import { toast } from 'sonner';

export function Toolbox() {
  const { t } = useSettingsContext();

  // 弹窗状态
  const [calculatorOpen, setCalculatorOpen] = useState(false);
  const [lookupOpen, setLookupOpen] = useState(false);
  const [malmstoneOpen, setMalmstoneOpen] = useState(false);

  // 导出相关状态
  const [isExporting, setIsExporting] = useState(false);
  const [exportImageUrl, setExportImageUrl] = useState<string | null>(null);
  const [isExportDialogOpen, setIsExportDialogOpen] = useState(false);

  // 执行周报导出（等待内部图片解码完成再截图）
  const handleExport = async () => {
    setIsExporting(true);
    try {
      const node = document.getElementById('toolbox-weekly-export-node');
      if (!node) throw new Error('Export node not found');

      const imgs = Array.from(node.querySelectorAll('img'));
      await Promise.all(
        imgs.map((img) => {
          if (img.complete) return Promise.resolve();
          return new Promise<void>((resolve) => {
            img.addEventListener('load', () => resolve(), { once: true });
            img.addEventListener('error', () => resolve(), { once: true });
          });
        })
      );
      await new Promise((resolve) => requestAnimationFrame(() => setTimeout(resolve, 100)));

      const dataUrl = await htmlToImage.toPng(node, {
        quality: 0.95,
        pixelRatio: 2,
      });

      setExportImageUrl(dataUrl);
      setIsExportDialogOpen(true);
      toast.success(t.exportSuccess);
    } catch (error) {
      console.error('Export failed:', error);
      toast.error(t.exportFailed);
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant="ghost"
            size="icon"
            className="h-11 w-11 sm:h-10 sm:w-10 relative"
            title={t.toolbox}
          >
            <Package className="h-5 w-5" aria-hidden="true" />
            <span className="sr-only">{t.toolbox}</span>
          </Button>
        </DropdownMenuTrigger>

        <DropdownMenuContent align="end" className="min-w-[13rem] w-auto max-w-[calc(100vw-1.5rem)]">
          <DropdownMenuLabel>{t.toolbox}</DropdownMenuLabel>
          <DropdownMenuSeparator />

          {/* 1. 地图计算器 */}
          <DropdownMenuItem
            className="cursor-pointer gap-2.5 py-2.5 sm:py-2"
            onSelect={() => setCalculatorOpen(true)}
          >
            <Calculator className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{t.calculator}</span>
          </DropdownMenuItem>

          {/* 2. 导出本周战场图 */}
          <DropdownMenuItem
            className="cursor-pointer gap-2.5 py-2.5 sm:py-2"
            disabled={isExporting}
            onSelect={(e) => {
              e.preventDefault();
              handleExport();
            }}
          >
            {isExporting ? (
              <Loader2 className="h-4 w-4 shrink-0 animate-spin motion-reduce:animate-none" aria-hidden="true" />
            ) : (
              <Share2 className="h-4 w-4 shrink-0" aria-hidden="true" />
            )}
            <span>{t.exportWeekly}</span>
          </DropdownMenuItem>

          {/* 3. 补正速查 */}
          <DropdownMenuItem
            className="cursor-pointer gap-2.5 py-2.5 sm:py-2"
            onSelect={() => setLookupOpen(true)}
          >
            <Swords className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{t.adjustmentLookup}</span>
          </DropdownMenuItem>

          {/* 4. 星里路标计算器 */}
          <DropdownMenuItem
            className="cursor-pointer gap-2.5 py-2.5 sm:py-2"
            onSelect={() => setMalmstoneOpen(true)}
          >
            <Trophy className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{t.malmstoneCalc}</span>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      {/* 补正速查弹窗 */}
      <AdjustmentLookup open={lookupOpen} onOpenChange={setLookupOpen} />

      {/* 星里路标计算器弹窗 */}
      <MalmstoneCalculator open={malmstoneOpen} onOpenChange={setMalmstoneOpen} />

      {/* 地图计算器弹窗 */}
      <MapCalculator
        open={calculatorOpen}
        onOpenChange={setCalculatorOpen}
        trigger={null}
      />

      {/* 隐藏的周报导出节点 */}
      <div className="fixed -left-[9999px] top-0 pointer-events-none opacity-0" aria-hidden="true">
        <WeeklyExport id="toolbox-weekly-export-node" />
      </div>

      {/* 导出结果弹窗 */}
      <Dialog open={isExportDialogOpen} onOpenChange={setIsExportDialogOpen}>
        <DialogContent className="max-w-[96%] sm:max-w-md md:max-w-lg p-0 gap-0 overflow-hidden rounded-xl bg-background border-border">
          <DialogHeader className="bg-muted/30">
            <DialogTitle>{t.exportWeekly}</DialogTitle>
          </DialogHeader>
          <div className="relative aspect-[3/5] max-h-[68dvh] w-full overflow-hidden flex items-center justify-center p-4 sm:p-6 bg-muted/10">
            {exportImageUrl && (
              <img
                src={exportImageUrl}
                alt={t.weeklyRotation}
                className="max-w-full max-h-full rounded-lg shadow-xl border border-border"
              />
            )}
          </div>
          <div className="px-4 sm:px-5 py-3.5 border-t border-border/50 flex flex-wrap items-center justify-end gap-2">
            {exportImageUrl && (
              <Button asChild size="sm" className="min-h-9">
                <a href={exportImageUrl} download="ffxiv-pvp-weekly.png">
                  <Download className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{t.downloadImage}</span>
                </a>
              </Button>
            )}
            <Button
              variant="outline"
              size="sm"
              className="min-h-9"
              onClick={() => setIsExportDialogOpen(false)}
            >
              {t.close}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
